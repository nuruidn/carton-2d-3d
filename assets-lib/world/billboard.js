// world/billboard.js — Karakter kartun 2D "kepala bulat" sebagai billboard 3D berbayangan nyata
import * as THREE from 'three';
import { drawCharacter } from '../characters/rig.js';
import { CLIPS, evalTrack, visemeFromRms } from '../characters/anim.js';
import { CHARACTERS } from '../characters/characters.js';

export class CharacterBillboard {
  /**
   * @param {string} id - ID tokoh dari CHARACTERS (mis. 'tukang', 'kuntilanak', 'detektif')
   * @param {object} opts - { height, variant, rimLight, facing, seed, clip, track }
   */
  constructor(id, opts = {}) {
    const base = CHARACTERS[id];
    if (!base) throw new Error(`Tokoh tidak dikenal: ${id}`);
    this.id = id;
    this.def = { ...base };
    if (opts.variant && base.variants) {
      this.def.color = base.variants[opts.variant % base.variants.length];
    }
    if (opts.color) this.def.color = opts.color;

    this.seed = opts.seed ?? 1;
    this.facing = opts.facing ?? 1; // 1 = hadap kanan, -1 = hadap kiri
    this.rimLight = opts.rimLight ?? false; // rim putih tipis agar kontras di latar gelap
    this.clip = opts.clip || this.def.idle || 'idle';
    this.clipOpts = opts.clipOpts || {};
    this.track = opts.track || null;

    // kanvas 2D untuk rig karakter
    this.cw = 512;
    this.ch = 680;
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.cw;
    this.canvas.height = this.ch;
    this.ctx = this.canvas.getContext('2d');

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.magFilter = THREE.LinearFilter;

    // tinggi karakter di dunia 3D (satuan meter, default ~2.1m untuk proporsi kartun jelas)
    const worldH = (opts.height ?? 2.25) * (this.def.scale ? Math.min(1.25, Math.max(0.85, this.def.scale)) : 1);
    const worldW = worldH * (this.cw / this.ch);

    const geom = new THREE.PlaneGeometry(worldW, worldH);
    // geser pivot ke dasar kaki (y = 0)
    geom.translate(0, worldH * 0.5 - (62 / this.ch) * worldH, 0);

    // MeshBasicMaterial menjaga garis & ekspresi kartun 2D tetap tajam (tidak meledak kena Bloom)
    // sambil tetap mendukung tint warna suasana & bayangan siluet nyata via customDepthMaterial.
    this.material = new THREE.MeshBasicMaterial({
      map: this.texture,
      color: new THREE.Color(opts.tint ?? 0xD8D8D8),
      alphaTest: 0.35,
      transparent: false,
      side: THREE.DoubleSide,
    });

    this.mesh = new THREE.Mesh(geom, this.material);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = false;
    // customDepthMaterial menjamin bayangan mengikuti siluet karakter (bukan kotak plane)
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: this.texture,
      alphaTest: 0.35,
    });

    this.group = new THREE.Group();
    this.group.name = `char_${id}`;
    this.group.add(this.mesh);
    this.update(0);
  }

  setPosition(x, y, z) {
    this.group.position.set(x, y, z);
    return this;
  }

  /** Putar billboard pada sumbu-Y saja agar selalu menghadap kamera & tetap tegak di lantai */
  faceCamera(camera) {
    if (!camera) return;
    const wp = new THREE.Vector3();
    this.group.getWorldPosition(wp);
    const cp = new THREE.Vector3();
    camera.getWorldPosition(cp);
    this.mesh.rotation.y = Math.atan2(cp.x - wp.x, cp.z - wp.z);
  }

  /** Render pose deterministik pada waktu t (detik) */
  update(t, camera = null, override = {}) {
    let pose;
    if (this.track) {
      pose = evalTrack(this.track, t);
    } else {
      const fn = CLIPS[override.clip || this.clip] || CLIPS.idle;
      pose = fn(t, { seed: this.seed, ...this.clipOpts, ...(override.clipOpts || {}) });
    }
    if (override.expr) pose.expr = override.expr;
    if (override.rms !== undefined) {
      const vis = visemeFromRms(override.rms);
      if (vis) pose.mouth = vis;
    }
    if (override.mouth) pose.mouth = override.mouth;
    if (override.holdL !== undefined) pose.holdL = override.holdL;
    if (override.holdR !== undefined) pose.holdR = override.holdR;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.cw, this.ch);
    ctx.save();
    // titik origin kaki di tengah-bawah kanvas (sisakan ruang bawah 62px untuk crawl/lompat)
    ctx.translate(this.cw * 0.5, this.ch - 62);
    const faceDir = override.facing ?? this.facing;
    ctx.scale(faceDir * 0.98, 0.98);
    if (this.rimLight) {
      ctx.shadowColor = typeof this.rimLight === 'string' ? this.rimLight : 'rgba(255,255,255,0.65)';
      ctx.shadowBlur = 10;
    }
    drawCharacter(ctx, this.def, pose);
    ctx.restore();

    this.texture.needsUpdate = true;
    if (camera) this.faceCamera(camera);
    return pose;
  }
}
