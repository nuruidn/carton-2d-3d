// world/vfx/vfx.js — Sistem VFX 3D deterministik (ber-seed, tanpa Math.random)
// Mencakup: ledakan, asap, debu, percikan, glitter, hujan, salju, light_trail, dan ikon reaksi (bintang, !, ?).
import * as THREE from 'three';

function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

export const VFX_DEFS = {
  ledakan:     { name: 'Ledakan Bola Api' },
  asap:        { name: 'Asap Mengepul' },
  debu:        { name: 'Debu Hentakan' },
  percikan:    { name: 'Percikan Api' },
  glitter:     { name: 'Kilau / Glitter' },
  hujan:       { name: 'Hujan Deras' },
  salju:       { name: 'Salju Turun' },
  light_trail: { name: 'Jejak Cahaya' },
  ikon:        { name: 'Ikon Bintang & !' },
  petir:       { name: 'Sambaran Petir' },
  portal:      { name: 'Portal Pusaran' },
  kabut_tanah: { name: 'Kabut Mistis' },
  aura_gelap:  { name: 'Aura Gelap' },
  gelembung:   { name: 'Gelembung Kimia' },
  konfeti:     { name: 'Hujan Konfeti' },
};

const BUILDERS = {
  ledakan({ seed = 1, duration = 1.4 } = {}) {
    const g = new THREE.Group();
    const coreMat = new THREE.MeshStandardMaterial({ color: 0xFFF3A0, emissive: 0xFF7B00, emissiveIntensity: 3.2, transparent: true, opacity: 1 });
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 1), coreMat);
    g.add(core);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xFFB74D, transparent: true, opacity: 0.9, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.55, 24), ringMat);
    ring.rotation.x = -Math.PI / 2; g.add(ring);

    const puffs = [];
    for (let i = 0; i < 16; i++) {
      const hot = i < 10;
      const mat = new THREE.MeshStandardMaterial({
        color: hot ? (i % 2 ? 0xFF5722 : 0xFFC107) : 0x3E3E44,
        emissive: hot ? 0xFF3D00 : 0x000000,
        emissiveIntensity: hot ? 2.0 : 0,
        flatShading: true, transparent: true, opacity: 1,
      });
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(hot ? 0.28 : 0.24, 0), mat);
      const a = hash(seed * 19 + i) * Math.PI * 2;
      const el = (hash(seed * 31 + i) - 0.15) * Math.PI * 0.7;
      const sp = 1.1 + hash(seed * 47 + i) * 1.6;
      g.add(m);
      puffs.push({ m, mat, vx: Math.cos(a) * Math.cos(el) * sp, vy: Math.abs(Math.sin(el)) * sp + 0.5, vz: Math.sin(a) * Math.cos(el) * sp, hot });
    }
    const pt = new THREE.PointLight(0xFF7A00, 8, 12); g.add(pt);

    return {
      group: g,
      update(t) {
        const k = Math.min(1, ((t % duration) + duration) % duration / duration);
        const s = Math.sin(Math.min(1, k * 2.2) * Math.PI * 0.5) * 2.1;
        core.scale.setScalar(Math.max(0.01, s * (1 - k * 0.7)));
        coreMat.opacity = Math.max(0, 1 - k * 1.35);
        ring.scale.setScalar(0.3 + k * 3.8);
        ringMat.opacity = Math.max(0, (1 - k) * 0.8);
        pt.intensity = Math.max(0, (1 - k * 1.4) * 9);
        puffs.forEach((p) => {
          p.m.position.set(p.vx * k, p.vy * k - 0.5 * k * k + (p.hot ? 0.2 : 0.6 * k), p.vz * k);
          p.m.scale.setScalar(Math.max(0.01, (0.5 + k * 1.4) * (1 - k * 0.85)));
          p.mat.opacity = Math.max(0, 1 - k * 1.1);
        });
      },
    };
  },

  asap({ seed = 2, color = 0x8E969E, count = 12 } = {}) {
    const g = new THREE.Group();
    const items = [];
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true, transparent: true, opacity: 0.65 });
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), mat);
      g.add(m);
      items.push({ m, mat, phase: i / count, driftX: (hash(seed * 13 + i) - 0.5) * 0.8, driftZ: (hash(seed * 29 + i) - 0.5) * 0.8 });
    }
    return {
      group: g,
      update(t) {
        items.forEach((p, i) => {
          const k = (t * 0.55 + p.phase) % 1;
          p.m.position.set(p.driftX * k + Math.sin(t * 2 + i) * 0.12, k * 2.6, p.driftZ * k);
          p.m.scale.setScalar(0.45 + k * 1.55);
          p.m.rotation.set(t + i, t * 0.7, 0);
          p.mat.opacity = Math.sin(k * Math.PI) * 0.65;
        });
      },
    };
  },

  debu({ seed = 3, color = 0xCBB592, count = 12 } = {}) {
    const g = new THREE.Group();
    const items = [];
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true, transparent: true, opacity: 0.7 });
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), mat);
      const a = (i / count) * Math.PI * 2 + hash(seed + i) * 0.4;
      g.add(m);
      items.push({ m, mat, dx: Math.cos(a), dz: Math.sin(a), r: 0.9 + hash(seed * 11 + i) * 0.9 });
    }
    return {
      group: g,
      update(t) {
        const k = (t * 0.9) % 1;
        items.forEach((p) => {
          const ease = 1 - Math.pow(1 - k, 3);
          p.m.position.set(p.dx * p.r * ease, 0.15 + Math.sin(k * Math.PI) * 0.45, p.dz * p.r * ease);
          p.m.scale.setScalar(0.4 + ease * 1.1);
          p.mat.opacity = (1 - k) * 0.75;
        });
      },
    };
  },

  percikan({ seed = 4, count = 24 } = {}) {
    const g = new THREE.Group();
    const items = [];
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: i % 2 ? 0xFFE57F : 0xFF9100, transparent: true, opacity: 1 });
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.24), mat);
      const a = hash(seed * 17 + i) * Math.PI * 2;
      const sp = 1.2 + hash(seed * 23 + i) * 2.2;
      const vy = 1.8 + hash(seed * 37 + i) * 2.2;
      g.add(m);
      items.push({ m, mat, vx: Math.cos(a) * sp, vy, vz: Math.sin(a) * sp, phase: hash(seed * 53 + i) });
    }
    return {
      group: g,
      update(t) {
        items.forEach((p) => {
          const k = (t * 1.2 + p.phase) % 1;
          const x = p.vx * k, y = Math.max(0.02, p.vy * k - 3.6 * k * k), z = p.vz * k;
          p.m.position.set(x, y, z);
          p.m.lookAt(x + p.vx, y + (p.vy - 7.2 * k), z + p.vz);
          p.mat.opacity = 1 - k;
        });
      },
    };
  },

  glitter({ seed = 5, count = 20 } = {}) {
    const g = new THREE.Group();
    const colors = [0xFFF176, 0x80DEEA, 0xFF80AB, 0xFFFFFF];
    const items = [];
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: colors[i % colors.length], transparent: true, opacity: 1 });
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mat);
      const bx = (hash(seed * 11 + i) - 0.5) * 2.2;
      const by = 0.25 + hash(seed * 23 + i) * 2.0;
      const bz = (hash(seed * 37 + i) - 0.5) * 1.4;
      g.add(m);
      items.push({ m, mat, bx, by, bz, ph: hash(seed * 41 + i) * Math.PI * 2 });
    }
    return {
      group: g,
      update(t) {
        items.forEach((p) => {
          const tw = Math.pow(0.5 + 0.5 * Math.sin(t * 6 + p.ph), 2);
          p.m.position.set(p.bx, p.by + Math.sin(t * 2 + p.ph) * 0.16, p.bz);
          p.m.scale.setScalar(0.2 + tw * 1.25);
          p.m.rotation.y = t * 3 + p.ph;
          p.mat.opacity = 0.35 + tw * 0.65;
        });
      },
    };
  },

  hujan({ seed = 6, count = 65, width = 3.2, height = 3.2 } = {}) {
    const g = new THREE.Group();
    const geo = new THREE.CylinderGeometry(0.012, 0.012, 0.48, 4);
    const mat = new THREE.MeshBasicMaterial({ color: 0x9ED2FF, transparent: true, opacity: 0.65 });
    const items = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      const x = (hash(seed * 7 + i) - 0.5) * width;
      const z = (hash(seed * 19 + i) - 0.5) * width * 0.7;
      const y0 = hash(seed * 31 + i) * height;
      g.add(m);
      items.push({ m, x, y0, z });
    }
    return {
      group: g,
      update(t) {
        items.forEach((p) => {
          const y = ((p.y0 - t * 6.5) % height + height) % height;
          p.m.position.set(p.x, y, p.z);
        });
      },
    };
  },

  salju({ seed = 7, count = 48, width = 3.2, height = 3.2 } = {}) {
    const g = new THREE.Group();
    const geo = new THREE.IcosahedronGeometry(0.065, 0);
    const mat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.9 });
    const items = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      const x = (hash(seed * 13 + i) - 0.5) * width;
      const z = (hash(seed * 29 + i) - 0.5) * width * 0.7;
      const y0 = hash(seed * 43 + i) * height;
      g.add(m);
      items.push({ m, x, y0, z, ph: i * 1.1 });
    }
    return {
      group: g,
      update(t) {
        items.forEach((p) => {
          const y = ((p.y0 - t * 1.1) % height + height) % height;
          p.m.position.set(p.x + Math.sin(t * 2 + p.ph) * 0.25, y, p.z + Math.cos(t * 1.5 + p.ph) * 0.15);
          p.m.rotation.set(t + p.ph, t * 1.3, 0);
        });
      },
    };
  },

  light_trail({ color = 0x00E5FF, count = 18 } = {}) {
    const g = new THREE.Group();
    const items = [];
    for (let i = 0; i < count; i++) {
      const k = 1 - i / count;
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: k * 0.9 });
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.14 * k + 0.02, 10, 8), mat);
      g.add(m);
      items.push({ m, lag: i * 0.032 });
    }
    return {
      group: g,
      update(t) {
        items.forEach(({ m, lag }) => {
          const tt = t - lag;
          m.position.set(Math.cos(tt * 3.4) * 1.1, 1.1 + Math.sin(tt * 6.8) * 0.42, Math.sin(tt * 3.4) * 0.65);
        });
      },
    };
  },

  ikon({ kind = 'both' } = {}) {
    const g = new THREE.Group();
    // tanda seru (!) merah-kuning
    const excl = new THREE.Group(); excl.position.set(-0.55, 1.0, 0);
    const eMat = new THREE.MeshStandardMaterial({ color: 0xFF3B30, emissive: 0xD50000, emissiveIntensity: 0.7, roughness: 0.3 });
    const bar = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.55, 6, 10), eMat); bar.position.y = 0.45; excl.add(bar);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), eMat); dot.position.y = -0.08; excl.add(dot);

    // bintang emas 5 sudut
    const starShape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 0.45 : 0.2;
      if (i === 0) starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    starShape.closePath();
    const sMat = new THREE.MeshStandardMaterial({ color: 0xFFD740, emissive: 0xFFA000, emissiveIntensity: 0.9, roughness: 0.25, metalness: 0.3 });
    const star = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 }), sMat);
    star.geometry.center();
    star.position.set(0.55, 1.25, 0);

    if (kind === 'exclaim') { excl.position.x = 0; g.add(excl); }
    else if (kind === 'star') { star.position.x = 0; g.add(star); }
    else g.add(excl, star);

    return {
      group: g,
      update(t) {
        const pop = 0.92 + Math.abs(Math.sin(t * 4.5)) * 0.22;
        excl.scale.setScalar(pop);
        excl.position.y = 1.0 + Math.sin(t * 4.5) * 0.12;
        star.rotation.y = Math.sin(t * 2.5) * 0.45;
        star.position.y = 1.25 + Math.cos(t * 3.8) * 0.14;
      },
    };
  },

  petir({ seed = 10 } = {}) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0xE0F7FA, emissive: 0x64D8FF, emissiveIntensity: 3.4, roughness: 0.2 });
    const segs = [];
    let x = 0, y = 2.7;
    for (let i = 0; i < 7; i++) {
      const nx = (hash(seed * 19 + i) - 0.5) * 0.75;
      const ny = y - 0.38;
      const dx = nx - x, dy = ny - y, len = Math.hypot(dx, dy);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.055 - i * 0.005, 0.045 - i * 0.004, len, 6), mat);
      m.position.set((x + nx) / 2, (y + ny) / 2, 0);
      m.rotation.z = Math.atan2(dx, -dy);
      g.add(m); segs.push(m);
      x = nx; y = ny;
    }
    const pt = new THREE.PointLight(0x80E5FF, 8, 10); pt.position.set(0, 1.4, 0.5); g.add(pt);
    return {
      group: g,
      update(t) {
        const pulse = 0.65 + 0.35 * Math.abs(Math.sin(t * 24));
        mat.emissiveIntensity = 2.6 * pulse + 1.0;
        pt.intensity = 7 * pulse;
        g.rotation.y = Math.sin(t * 8) * 0.18;
      },
    };
  },

  portal({ color1 = 0x7C4DFF, color2 = 0x00E5FF } = {}) {
    const g = new THREE.Group();
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.1, 12, 32), new THREE.MeshStandardMaterial({ color: color1, emissive: color1, emissiveIntensity: 2.4 }));
    const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.07, 10, 24), new THREE.MeshStandardMaterial({ color: color2, emissive: color2, emissiveIntensity: 2.8 }));
    const core = new THREE.Mesh(new THREE.CircleGeometry(0.64, 24), new THREE.MeshBasicMaterial({ color: 0x1A0B3B, transparent: true, opacity: 0.78, side: THREE.DoubleSide }));
    r1.position.y = r2.position.y = core.position.y = 1.15;
    g.add(r1, r2, core);
    return {
      group: g,
      update(t) {
        r1.rotation.z = t * 2.2;
        r2.rotation.z = -t * 3.4;
        const sc = 0.94 + Math.sin(t * 4) * 0.08;
        g.scale.setScalar(sc);
      },
    };
  },

  kabut_tanah({ seed = 12, count = 12 } = {}) {
    const g = new THREE.Group();
    const items = [];
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshStandardMaterial({ color: 0x8EA4AE, roughness: 1, transparent: true, opacity: 0.14, depthWrite: false });
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.4 + (i % 3) * 0.14, 10, 8), mat);
      m.scale.set(1.45, 0.16, 1.15);
      const bx = (hash(seed * 11 + i) - 0.5) * 2.6, bz = (hash(seed * 29 + i) - 0.5) * 1.8;
      m.position.set(bx, 0.08 + (i % 2) * 0.04, bz); g.add(m); items.push({ m, bx, bz, i });
    }
    return {
      group: g,
      update(t) {
        items.forEach(({ m, bx, bz, i }) => {
          m.position.x = bx + Math.sin(t * 0.9 + i) * 0.3;
          m.position.z = bz + Math.cos(t * 0.7 + i) * 0.18;
        });
      },
    };
  },

  aura_gelap({ seed = 13, color = 0x6A0DAD, count = 14 } = {}) {
    const g = new THREE.Group();
    const items = [];
    for (let i = 0; i < count; i++) {
      const isEmber = i % 3 === 0;
      const mat = isEmber
        ? new THREE.MeshStandardMaterial({ color: 0xFF1744, emissive: 0xB71C1C, emissiveIntensity: 1.6, transparent: true, opacity: 0.75, depthWrite: false })
        : new THREE.MeshStandardMaterial({ color: 0x160C1C, emissive: color, emissiveIntensity: 0.25, roughness: 1, transparent: true, opacity: 0.45, depthWrite: false });
      const m = new THREE.Mesh(
        isEmber ? new THREE.SphereGeometry(0.045, 6, 6) : new THREE.DodecahedronGeometry(0.14 + (i % 3) * 0.05, 0),
        mat
      );
      const a = (i / count) * Math.PI * 2;
      g.add(m); items.push({ m, mat, a, isEmber, ph: hash(seed * 17 + i) });
    }
    return {
      group: g,
      update(t) {
        items.forEach(({ m, mat, a, isEmber, ph }) => {
          const k = (t * 0.75 + ph) % 1;
          const r = 0.78 * (1 - k * 0.25);
          m.position.set(Math.cos(a + t * 1.1) * r, 0.18 + k * 1.85, Math.sin(a + t * 1.1) * r);
          m.rotation.set(t * 1.2, t * 0.8, 0);
          m.scale.setScalar(isEmber ? 1 - k * 0.4 : 0.7 + Math.sin(k * Math.PI) * 0.7);
          mat.opacity = Math.sin(k * Math.PI) * (isEmber ? 0.78 : 0.42);
        });
      },
    };
  },

  gelembung({ seed = 14, color = 0x69F0AE, count = 18 } = {}) {
    const g = new THREE.Group();
    const items = [];
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.2, transparent: true, opacity: 0.75, roughness: 0.1 });
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.08 + (i % 4) * 0.04, 12, 10), mat);
      const bx = (hash(seed * 13 + i) - 0.5) * 1.5, bz = (hash(seed * 31 + i) - 0.5) * 1.2;
      g.add(m); items.push({ m, bx, bz, ph: hash(seed * 41 + i) });
    }
    return {
      group: g,
      update(t) {
        items.forEach(({ m, bx, bz, ph }) => {
          const k = (t * 0.7 + ph) % 1;
          m.position.set(bx + Math.sin(t * 3 + ph * 10) * 0.15, 0.15 + k * 2.2, bz);
          m.scale.setScalar(0.5 + Math.sin(k * Math.PI) * 0.75);
        });
      },
    };
  },

  konfeti({ seed = 15, count = 42 } = {}) {
    const g = new THREE.Group();
    const colors = [0xFF5252, 0xFFD740, 0x40C4FF, 0x69F0AE, 0xFF80AB, 0xE040FB];
    const items = [];
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshStandardMaterial({ color: colors[i % colors.length], side: THREE.DoubleSide, roughness: 0.4 });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.1), mat);
      const bx = (hash(seed * 11 + i) - 0.5) * 2.8, bz = (hash(seed * 23 + i) - 0.5) * 1.6, y0 = hash(seed * 37 + i) * 2.8;
      g.add(m); items.push({ m, bx, bz, y0, i });
    }
    return {
      group: g,
      update(t) {
        items.forEach(({ m, bx, bz, y0, i }) => {
          const y = ((y0 - t * 1.25) % 2.8 + 2.8) % 2.8 + 0.15;
          m.position.set(bx + Math.sin(t * 3 + i) * 0.22, y, bz);
          m.rotation.set(t * 4 + i, t * 5 + i, t * 3);
        });
      },
    };
  },
};

export function createVFX(id, opts = {}) {
  const aliasMap = { sparks: 'percikan', gold_sparkle: 'glitter' };
  const resolved = aliasMap[id] || id;
  const fn = BUILDERS[resolved];
  if (!fn) throw new Error(`VFX tidak dikenal: ${id}`);
  const fx = fn(opts);
  fx.id = resolved;
  fx.group.name = `vfx_${resolved}`;
  if (opts.position) fx.group.position.set(...opts.position);
  if (opts.scale) fx.group.scale.setScalar(opts.scale);
  return fx;
}

export const VFX_IDS = Object.keys(VFX_DEFS);
