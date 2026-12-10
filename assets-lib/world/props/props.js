// world/props/props.js — 30 properti 3D stylized (16 umum + 14 horor/thriller)
// Semua objek berpivot di tanah (y = 0), bayangan aktif, sebagian beranimasi deterministik via userData.animate(t).
import * as THREE from 'three';
import {
  texWood, texMetal, texBrick, texChecker, texCautionStripe, texMonitor,
  texSign, texPoliceTape, texEvidenceBoard, texChalkboard, texTvStatic,
} from '../textures.js';
import { worldText } from '../../tools/i18n.js';

function shadow(obj, cast = true, recv = true) {
  obj.traverse((c) => {
    if (c.isMesh) { c.castShadow = cast; c.receiveShadow = recv; }
  });
  return obj;
}

function matStd(color, opts = {}) {
  // Jika memakai tekstur berwarna (map), jangan kalikan ulang dengan warna gelap agar detail tekstur tetap terbaca
  const finalColor = opts.map && opts.tint !== true ? 0xffffff : color;
  return new THREE.MeshStandardMaterial({ color: finalColor, roughness: opts.roughness ?? 0.72, metalness: opts.metalness ?? 0.08, ...opts });
}

function makeGearMesh(teeth, rOut, rIn, depth, material) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.48;
    const a3 = a0 + step * 0.72;
    const pts = [
      [Math.cos(a0) * rIn, Math.sin(a0) * rIn],
      [Math.cos(a1) * rOut, Math.sin(a1) * rOut],
      [Math.cos(a2) * rOut, Math.sin(a2) * rOut],
      [Math.cos(a3) * rIn, Math.sin(a3) * rIn],
    ];
    pts.forEach(([x, y], j) => (i === 0 && j === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
  }
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, rIn * 0.38, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 });
  geo.center();
  return new THREE.Mesh(geo, material);
}

export function makeLowPolyTree(scale = 1, leafColor = 0x3D9B40, trunkColor = 0x6D472B) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 1.35, 7), matStd(trunkColor, { flatShading: true }));
  trunk.position.y = 0.67;
  g.add(trunk);
  const crownMat = matStd(leafColor, { flatShading: true, roughness: 0.88 });
  const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), crownMat); c1.position.set(0, 1.75, 0);
  const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.72, 0), crownMat); c2.position.set(0.45, 2.25, 0.15);
  const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 0), crownMat); c3.position.set(-0.42, 2.1, -0.2);
  g.add(c1, c2, c3);
  g.scale.setScalar(scale);
  return shadow(g);
}

export const PROP_DEFS = {
  // ===== 16 PROPERTI UMUM =====
  tombol_besar: { pack: 'umum', name: 'Tombol Besar' },
  tuas:         { pack: 'umum', name: 'Tuas Kendali' },
  roda_gigi:    { pack: 'umum', name: 'Roda Gigi' },
  monitor:      { pack: 'umum', name: 'Monitor UI' },
  roket:        { pack: 'umum', name: 'Roket' },
  palu:         { pack: 'umum', name: 'Palu Kartun' },
  batu_bata:    { pack: 'umum', name: 'Tumpukan Bata' },
  crane:        { pack: 'umum', name: 'Crane Konstruksi' },
  meriam:       { pack: 'umum', name: 'Meriam' },
  panah:        { pack: 'umum', name: 'Anak Panah' },
  gerobak:      { pack: 'umum', name: 'Gerobak Kayu' },
  peti:         { pack: 'umum', name: 'Peti Kayu' },
  papan_nama:   { pack: 'umum', name: 'Papan Nama' },
  obor:         { pack: 'umum', name: 'Obor Menyala' },
  lampu_sorot:  { pack: 'umum', name: 'Lampu Sorot' },
  pohon_awan:   { pack: 'umum', name: 'Pohon & Awan' },

  // ===== 14 PROPERTI HOROR / THRILLER =====
  nisan:          { pack: 'horor', name: 'Batu Nisan' },
  keranda:        { pack: 'horor', name: 'Keranda' },
  sesajen:        { pack: 'horor', name: 'Sesajen + Dupa' },
  petromaks:      { pack: 'horor', name: 'Lampu Petromaks' },
  cermin_antik:   { pack: 'horor', name: 'Cermin Antik' },
  kursi_goyang:   { pack: 'horor', name: 'Kursi Goyang' },
  lilin:          { pack: 'horor', name: 'Lilin Antik' },
  peti_mati:      { pack: 'horor', name: 'Peti Mati' },
  labu:           { pack: 'horor', name: 'Labu Horor' },
  boneka_prop:    { pack: 'horor', name: 'Boneka Terkutuk' },
  senter:         { pack: 'horor', name: 'Senter Sorot' },
  papan_bukti:    { pack: 'horor', name: 'Papan Bukti' },
  pita_polisi:    { pack: 'horor', name: 'Garis Polisi' },
  pintu_berderit: { pack: 'horor', name: 'Pintu Berderit' },

  // ===== TAMBAHAN 12 PROPERTI UMUM =====
  meja_kursi:     { pack: 'umum', name: 'Meja & Kursi' },
  mobil_kartun:   { pack: 'umum', name: 'Mobil Kartun' },
  helikopter:     { pack: 'umum', name: 'Helikopter Mini' },
  komputer:       { pack: 'umum', name: 'Laptop Menyala' },
  tabung_kimia:   { pack: 'umum', name: 'Tabung Kimia' },
  papan_tulis:    { pack: 'umum', name: 'Papan Tulis' },
  jam_dinding:    { pack: 'umum', name: 'Jam Dinding' },
  piala:          { pack: 'umum', name: 'Piala Emas' },
  tas_uang:       { pack: 'umum', name: 'Karung Uang' },
  tenda:          { pack: 'umum', name: 'Tenda Kemah' },
  api_unggun:     { pack: 'umum', name: 'Api Unggun' },
  papan_target:   { pack: 'umum', name: 'Papan Target' },

  // ===== TAMBAHAN 12 PROPERTI HOROR / THRILLER =====
  kentongan:      { pack: 'horor', name: 'Kentongan Bambu' },
  sumur_tua:      { pack: 'horor', name: 'Sumur Tua' },
  keris_pajangan: { pack: 'horor', name: 'Keris Pusaka' },
  patung_batu:    { pack: 'horor', name: 'Patung Kuno' },
  kamera_cctv:    { pack: 'horor', name: 'Kamera CCTV' },
  telepon_jadul:  { pack: 'horor', name: 'Telepon Antik' },
  tv_statis:      { pack: 'horor', name: 'TV Statis' },
  brankas:        { pack: 'horor', name: 'Brankas Besi' },
  rambu_stop:     { pack: 'horor', name: 'Rambu Stop' },
  lampu_jalan:    { pack: 'horor', name: 'Lampu Jalan' },
  tangga_kayu:    { pack: 'horor', name: 'Tangga Kayu' },
  kotak_p3k:      { pack: 'horor', name: 'Kotak P3K' },

  // ===== TAMBAHAN 16 PROPERTI HOROR INDONESIA TEGANG =====
  kemenyan:        { pack: 'horor', name: 'Anglo & Kemenyan' },
  kain_kafan:      { pack: 'horor', name: 'Gulungan Kain Kafan' },
  payung_kuburan:  { pack: 'horor', name: 'Payung Kuburan' },
  lilin_pesugihan: { pack: 'horor', name: 'Lilin Pesugihan' },
  kursi_roda_tua:  { pack: 'horor', name: 'Kursi Roda Tua' },
  gerobak_malam:   { pack: 'horor', name: 'Gerobak Malam' },
  gamelan_saron:   { pack: 'horor', name: 'Gamelan Saron' },
  gong_jawa:       { pack: 'horor', name: 'Gong Ageng Jawa' },
  pohon_kamboja:   { pack: 'horor', name: 'Pohon Kamboja' },
  bambu_kuning:    { pack: 'horor', name: 'Rumpun Bambu' },
  ranjang_tua:     { pack: 'horor', name: 'Ranjang Besi Tua' },
  lemari_antik:    { pack: 'horor', name: 'Lemari Mengintip' },
  jam_bandul:      { pack: 'horor', name: 'Jam Bandul Tua' },
  tugu_desa:       { pack: 'horor', region: 'indonesia', name: 'Gapura Desa Tua' },
  topeng_barong:   { pack: 'horor', region: 'indonesia', name: 'Topeng Mistis' },
  tikar_gayung:    { pack: 'horor', region: 'indonesia', name: 'Tikar & Gayung' },

  // ===== TAMBAHAN 8 PROPERTI TKP LOKAL & HOROR INDONESIA =====
  motor_ojol:      { pack: 'umum', region: 'indonesia', name: 'Motor Ojol' },
  tumpukan_paket:  { pack: 'umum', region: 'indonesia', name: 'Tumpukan Paket' },
  gerobak_warung:  { pack: 'umum', region: 'indonesia', name: 'Etalase Warkop' },
  kasur_kos:       { pack: 'umum', region: 'indonesia', name: 'Kasur & Kipas Kos' },
  tiang_listrik:   { pack: 'horor', region: 'indonesia', name: 'Tiang Listrik Kampung' },
  gapura_kuburan:  { pack: 'horor', region: 'indonesia', name: 'Gerbang Makam TPU' },
  bak_mandi_tua:   { pack: 'horor', region: 'indonesia', name: 'Bak Mandi Tua' },
  spanduk_warung:  { pack: 'umum', region: 'indonesia', name: 'Spanduk Warkop' },
  perahu_nelayan:  { pack: 'umum', region: 'indonesia', name: 'Perahu Nelayan Cadik' },
  joran_pancing:   { pack: 'umum', region: 'indonesia', name: 'Joran Pancing & Ember' },

  // ===== TAMBAHAN 8 PROPERTI TKP HOROR & THRILLER LUAR NEGERI =====
  pompa_bensin:       { pack: 'horor', region: 'luar_negeri', name: 'Pompa Bensin Retro' },
  kotak_telepon:      { pack: 'horor', region: 'luar_negeri', name: 'Boks Telepon Malam' },
  kapsul_anomali:     { pack: 'horor', region: 'luar_negeri', name: 'Kapsul Anomali' },
  papan_ouija:        { pack: 'horor', region: 'luar_negeri', name: 'Papan Pemanggil Arwah' },
  balon_merah:        { pack: 'horor', region: 'luar_negeri', name: 'Balon Merah Melayang' },
  jeruji_penjara:     { pack: 'horor', region: 'luar_negeri', name: 'Jeruji Ruang Isolasi' },
  mesin_arcade_rusak: { pack: 'horor', region: 'luar_negeri', name: 'Arcade Glitch' },
  tanda_bahaya_bio:   { pack: 'horor', region: 'luar_negeri', name: 'Papan Karantina + Sirine' },
  perahu_dayung:      { pack: 'umum',  region: 'luar_negeri', name: 'Perahu Dayung Kayu' },
  perahu_motor:       { pack: 'umum',  region: 'luar_negeri', name: 'Perahu Motor / Mini Yacht' },
  // +2 Properti Mode Bahasa Inggris (US/EN)
  missing_poster:     { pack: 'horor', region: 'luar_negeri', name: 'Missing Person Poster' },
  neon_motel_sign:    { pack: 'horor', region: 'luar_negeri', name: 'Neon Motel Vacancy Sign' },
  // +3 Properti Sejarah & Western (Gaya Storytelling Edukasi)
  iron_bomb:          { pack: 'umum', region: 'luar_negeri', name: 'Iron Bomb & Glowing Fuse' },
  gold_pan:           { pack: 'umum', region: 'luar_negeri', name: 'Gold Panning Dish' },
  newspaper_prop:     { pack: 'umum', region: 'luar_negeri', name: 'Printed Newspaper Headline' },
};

const BUILDERS = {
  tombol_besar() {
    const g = new THREE.Group();
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 1.0, 12), matStd(0x4E5B6B, { map: texMetal(1), metalness: 0.35 }));
    ped.position.y = 0.5; g.add(ped);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.56, 0.14, 16), matStd(0xF5C400, { map: texCautionStripe([2, 1]) }));
    ring.position.y = 1.02; g.add(ring);
    const btnMat = matStd(0xE52424, { emissive: 0xB80F0F, emissiveIntensity: 0.7, roughness: 0.25 });
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.26, 20), btnMat);
    btn.position.y = 1.18; g.add(btn);
    g.userData.animate = (t) => {
      const press = Math.max(0, Math.sin(t * 3.2)) > 0.7 ? 1 : 0;
      btn.position.y = 1.18 - press * 0.12;
      btnMat.emissiveIntensity = 0.55 + press * 1.1;
    };
    return shadow(g);
  },

  tuas() {
    const g = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.75), matStd(0x525F6E, { map: texMetal(2), metalness: 0.4 }));
    box.position.y = 0.275; g.add(box);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.52), matStd(0x14171A));
    slot.position.y = 0.56; g.add(slot);
    const pivot = new THREE.Group(); pivot.position.y = 0.52;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.85, 10), matStd(0xCFD8DC, { metalness: 0.7, roughness: 0.25 }));
    rod.position.y = 0.42; pivot.add(rod);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), matStd(0xE53935, { roughness: 0.25 }));
    knob.position.y = 0.86; pivot.add(knob);
    g.add(pivot);
    g.userData.animate = (t) => { pivot.rotation.x = Math.sin(t * 2.4) * 0.55; };
    return shadow(g);
  },

  roda_gigi() {
    const g = new THREE.Group();
    const g1 = makeGearMesh(10, 0.65, 0.48, 0.16, matStd(0xD4A238, { metalness: 0.65, roughness: 0.35 }));
    g1.position.set(-0.36, 0.78, 0);
    const g2 = makeGearMesh(8, 0.48, 0.34, 0.16, matStd(0x8899AA, { metalness: 0.72, roughness: 0.3 }));
    g2.position.set(0.52, 1.12, 0.02);
    const stand = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.14, 0.45), matStd(0x3B444E));
    stand.position.y = 0.07;
    g.add(stand, g1, g2);
    g.userData.animate = (t) => {
      g1.rotation.z = t * 1.4;
      g2.rotation.z = -t * 1.4 * (10 / 8) + 0.22;
    };
    return shadow(g);
  },

  monitor(opts = {}) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.5), matStd(0x2B333E, { metalness: 0.4 }));
    base.position.y = 0.04;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.45, 10), matStd(0x3D4856, { metalness: 0.4 }));
    neck.position.y = 0.28;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.96, 0.14), matStd(0x252D38, { metalness: 0.35 }));
    frame.position.y = 0.92;
    const screenTex = texMonitor({ title: opts.title || 'LAUNCH CTRL', status: opts.status || 'GO!', accent: opts.accent || '#2BFF88' });
    const scrMat = new THREE.MeshStandardMaterial({ map: screenTex, emissiveMap: screenTex, emissive: 0xffffff, emissiveIntensity: 0.85, roughness: 0.2 });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.82), scrMat);
    scr.position.set(0, 0.92, 0.075);
    g.add(base, neck, frame, scr);
    g.userData.animate = (t) => {
      scrMat.emissiveIntensity = 0.78 + Math.sin(t * 6) * 0.12;
    };
    return shadow(g);
  },

  roket() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 1.45, 16), matStd(0xF5F7FA, { roughness: 0.35 }));
    body.position.y = 1.05; g.add(body);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.65, 16), matStd(0xE53935, { roughness: 0.35 }));
    nose.position.y = 2.1; g.add(nose);
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.41, 0.18, 16), matStd(0xE53935));
    stripe.position.y = 0.56; g.add(stripe);
    const winRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 10, 20), matStd(0x455A64, { metalness: 0.6 }));
    winRing.position.set(0, 1.32, 0.35); g.add(winRing);
    const win = new THREE.Mesh(new THREE.CircleGeometry(0.13, 18), matStd(0x4FC3F7, { emissive: 0x29B6F6, emissiveIntensity: 0.45, roughness: 0.15 }));
    win.position.set(0, 1.32, 0.36); g.add(win);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.58, 0.38), matStd(0xD32F2F));
      fin.position.set(Math.sin(a) * 0.46, 0.45, Math.cos(a) * 0.46);
      fin.rotation.y = a; fin.rotation.x = 0.25;
      g.add(fin);
    }
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.25, 12), matStd(0x37474F, { metalness: 0.7 }));
    nozzle.position.y = 0.24; g.add(nozzle);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.45, 10), matStd(0xFF9800, { emissive: 0xFF6D00, emissiveIntensity: 1.8, transparent: true, opacity: 0.9 }));
    flame.rotation.x = Math.PI; flame.position.y = -0.04; g.add(flame);
    g.userData.animate = (t) => {
      flame.scale.set(0.9 + Math.sin(t * 28) * 0.15, 0.85 + Math.cos(t * 34) * 0.3, 0.9 + Math.sin(t * 28) * 0.15);
    };
    return shadow(g);
  },

  palu() {
    const g = new THREE.Group();
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 1.35, 10), matStd(0x9C6B3B, { map: texWood(9) }));
    handle.position.y = 0.68; handle.rotation.z = -0.25; g.add(handle);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.32, 0.32), matStd(0x546E7A, { metalness: 0.65, roughness: 0.35 }));
    head.position.set(0.16, 1.24, 0); head.rotation.z = -0.25; g.add(head);
    return shadow(g);
  },

  batu_bata() {
    const g = new THREE.Group();
    const bMat = matStd(0xB94A38, { map: texBrick(12, '#B94A38', '#8F3224', 2, 2, [1, 1]) });
    const rows = [
      [[-0.45, 0.12, -0.18], [0, 0.12, -0.18], [0.45, 0.12, -0.18], [-0.45, 0.12, 0.22], [0, 0.12, 0.22], [0.45, 0.12, 0.22]],
      [[-0.24, 0.36, -0.16], [0.22, 0.36, -0.16], [-0.22, 0.36, 0.2], [0.24, 0.36, 0.2]],
      [[0, 0.6, 0.02]],
    ];
    rows.flat().forEach(([x, y, z], i) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.24), bMat);
      b.position.set(x, y, z); b.rotation.y = (i % 3 - 1) * 0.06;
      g.add(b);
    });
    return shadow(g);
  },

  crane() {
    const g = new THREE.Group();
    const yMat = matStd(0xF5B700, { roughness: 0.45, metalness: 0.25 });
    const dMat = matStd(0x2A3038, { metalness: 0.5 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.24, 1.1), dMat); base.position.y = 0.12; g.add(base);
    // menara 4 tiang
    for (const sx of [-0.22, 0.22]) for (const sz of [-0.22, 0.22]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.6, 0.07), yMat);
      col.position.set(sx, 1.4, sz); g.add(col);
    }
    for (let y = 0.6; y <= 2.4; y += 0.55) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.52), yMat);
      bar.position.y = y; g.add(bar);
    }
    const top = new THREE.Group(); top.position.y = 2.65;
    const jib = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 0.22), yMat); jib.position.x = 0.5; top.add(jib);
    const cwt = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.34, 0.38), dMat); cwt.position.set(-0.72, 0.02, 0); top.add(cwt);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.34), matStd(0x4FC3F7, { roughness: 0.2 })); cab.position.set(0.18, -0.22, 0.2); top.add(cab);
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.2, 6), dMat); cable.position.set(1.5, -0.65, 0); top.add(cable);
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.035, 8, 16, Math.PI * 1.4), dMat); hook.position.set(1.5, -1.32, 0); top.add(hook);
    g.add(top);
    g.userData.animate = (t) => { top.rotation.y = Math.sin(t * 0.7) * 0.45; };
    return shadow(g);
  },

  meriam() {
    const g = new THREE.Group();
    const wMat = matStd(0x6D4325, { map: texWood(15) });
    const iMat = matStd(0x282E35, { metalness: 0.75, roughness: 0.38 });
    const carr = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.24, 0.56), wMat); carr.position.y = 0.38; g.add(carr);
    for (const sz of [-0.36, 0.36]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.1, 16), wMat);
      wh.rotation.x = Math.PI / 2; wh.position.set(0.12, 0.36, sz); g.add(wh);
    }
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.35, 16), iMat);
    barrel.rotation.z = -Math.PI / 2 + 0.28; barrel.position.set(0.24, 0.76, 0); g.add(barrel);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), iMat); knob.position.set(-0.46, 0.58, 0); g.add(knob);
    return shadow(g);
  },

  panah() {
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 8), matStd(0xA47143));
    shaft.rotation.z = -Math.PI / 2; shaft.position.y = 0.75; g.add(shaft);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.34, 6), matStd(0xCFD8DC, { metalness: 0.8, roughness: 0.25 }));
    tip.rotation.z = -Math.PI / 2; tip.position.set(0.88, 0.75, 0); g.add(tip);
    const fMat = matStd(0xE53935);
    for (const r of [0, Math.PI / 2]) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.02), fMat);
      f.position.set(-0.62, 0.75, 0); f.rotation.x = r; g.add(f);
    }
    g.userData.animate = (t) => { g.position.y = Math.sin(t * 6) * 0.05; };
    return shadow(g);
  },

  gerobak() {
    const g = new THREE.Group();
    const wMat = matStd(0x8B5A2B, { map: texWood(19) });
    const tray = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.45, 0.75), wMat); tray.position.set(0, 0.62, 0); g.add(tray);
    for (const sz of [-0.32, 0.32]) {
      const h = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.07, 0.07), wMat); h.position.set(-0.82, 0.55, sz); g.add(h);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.08), wMat); leg.position.set(-0.42, 0.22, sz); g.add(leg);
    }
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 14), matStd(0x3B2A1E));
    wheel.rotation.x = Math.PI / 2; wheel.position.set(0.55, 0.28, 0); g.add(wheel);
    g.userData.animate = (t) => { wheel.rotation.y = t * 3; };
    return shadow(g);
  },

  peti() {
    const g = new THREE.Group();
    const wMat = matStd(0x7C4A22, { map: texWood(21) });
    const mMat = matStd(0xC9A23F, { metalness: 0.65, roughness: 0.35 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.62, 0.72), wMat); body.position.y = 0.31; g.add(body);
    const lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.62, -0.36);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.12, 12, 1, false, 0, Math.PI), wMat);
    lid.rotation.z = Math.PI / 2; lid.position.set(0, 0, 0.36); lidPivot.add(lid);
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.08), mMat); lock.position.set(0, -0.02, 0.72); lidPivot.add(lock);
    g.add(lidPivot);
    g.userData.animate = (t) => { lidPivot.rotation.x = -0.15 - Math.max(0, Math.sin(t * 2)) * 0.55; };
    return shadow(g);
  },

  papan_nama(opts = {}) {
    const g = new THREE.Group();
    const wMat = matStd(0x6D4526, { map: texWood(23) });
    for (const sx of [-0.55, 0.55]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.5, 0.1), wMat); p.position.set(sx, 0.75, 0); g.add(p);
    }
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.72, 0.08), wMat); board.position.set(0, 1.28, 0); g.add(board);
    const defaultTxt = opts.lang === 'en' ? 'DANGER!' : 'AWAS!';
    const faceTex = texSign(opts.text || defaultTxt, opts.bg || '#F5C400', opts.fg || '#1A1A1A');
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.64), matStd(0xffffff, { map: faceTex, roughness: 0.5 }));
    face.position.set(0, 1.28, 0.058); g.add(face); // di depan tiang (tiang z=0.05) agar tepi tulisan tidak tertutup
    return shadow(g);
  },

  obor() {
    const g = new THREE.Group();
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 1.25, 8), matStd(0x5C3A21));
    stick.position.y = 0.625; g.add(stick);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.09, 0.22, 8), matStd(0x2F353B, { metalness: 0.6 }));
    cup.position.y = 1.28; g.add(cup);
    const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.44, 7), matStd(0xFF7000, { emissive: 0xFF5500, emissiveIntensity: 2.2 }));
    f1.position.y = 1.56; g.add(f1);
    const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 7), matStd(0xFFEE58, { emissive: 0xFFEE58, emissiveIntensity: 2.5 }));
    f2.position.y = 1.52; g.add(f2);
    const pt = new THREE.PointLight(0xFF8C32, 3.2, 7.5); pt.position.y = 1.65; g.add(pt);
    g.userData.animate = (t) => {
      const fl = 0.9 + Math.sin(t * 17) * 0.12 + Math.cos(t * 23) * 0.08;
      f1.scale.set(fl, 0.85 + Math.sin(t * 21) * 0.22, fl);
      pt.intensity = 2.8 + Math.sin(t * 19) * 0.7;
    };
    return shadow(g);
  },

  lampu_sorot() {
    const g = new THREE.Group();
    const mMat = matStd(0x262C33, { metalness: 0.65, roughness: 0.35 });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6), mMat);
      leg.position.set(Math.sin(a) * 0.26, 0.56, Math.cos(a) * 0.26);
      leg.rotation.z = Math.sin(a) * 0.42; leg.rotation.x = -Math.cos(a) * 0.42;
      g.add(leg);
    }
    const head = new THREE.Group(); head.position.y = 1.15;
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.48, 14), mMat);
    housing.rotation.x = Math.PI / 2; head.add(housing);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), matStd(0xFFFDE7, { emissive: 0xFFF59D, emissiveIntensity: 2.5 }));
    lens.position.z = 0.245; head.add(lens);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.8, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xFFF5B8, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
    cone.rotation.x = -Math.PI / 2; cone.position.z = 1.15; head.add(cone);
    head.rotation.x = 0.18;
    g.add(head);
    g.userData.animate = (t) => { head.rotation.y = Math.sin(t * 1.4) * 0.4; };
    return shadow(g);
  },

  pohon_awan() {
    const g = new THREE.Group();
    const tree = makeLowPolyTree(0.85);
    tree.position.set(-0.28, 0, 0); g.add(tree);
    const cloud = new THREE.Group(); cloud.position.set(0.55, 2.35, -0.2);
    const cMat = matStd(0xFFFFFF, { flatShading: true, roughness: 0.95 });
    [[0, 0, 0, 0.34], [-0.28, -0.05, 0, 0.24], [0.28, -0.05, 0, 0.26], [0.06, 0.16, 0, 0.24]].forEach(([x, y, z, r]) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), cMat); m.position.set(x, y, z); cloud.add(m);
    });
    g.add(cloud);
    g.userData.animate = (t) => { cloud.position.x = 0.55 + Math.sin(t * 1.2) * 0.15; };
    return shadow(g);
  },

  // ===== 14 PROPERTI HOROR & THRILLER =====
  nisan() {
    const g = new THREE.Group();
    const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 0.18, 10), matStd(0x493D30, { flatShading: true }));
    mound.scale.set(1.2, 1, 0.75); mound.position.y = 0.09; g.add(mound);
    const sMat = matStd(0x747A78, { roughness: 0.92, flatShading: true });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.28), sMat); base.position.y = 0.22; g.add(base);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.85, 0.16), sMat); slab.position.y = 0.7; slab.rotation.z = 0.05; g.add(slab);
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.34, 4), sMat); top.rotation.y = Math.PI / 4; top.position.set(-0.02, 1.28, 0); g.add(top);
    return shadow(g);
  },

  keranda() {
    const g = new THREE.Group();
    const frameMat = matStd(0x6D4C2F);
    const clothMat = matStd(0x165336, { roughness: 0.92 });
    const goldMat = matStd(0xD4AF37, { metalness: 0.5 });
    for (const sz of [-0.36, 0.36]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8), frameMat);
      pole.rotation.z = Math.PI / 2; pole.position.set(0, 0.32, sz); g.add(pole);
      for (const sx of [-0.65, 0.65]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.32, 6), frameMat);
        leg.position.set(sx, 0.16, sz); g.add(leg);
      }
    }
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.32, 0.72), clothMat); base.position.y = 0.48; g.add(base);
    const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.48, 12, 1, false, 0, Math.PI), clothMat);
    dome.rotation.z = Math.PI / 2; dome.position.y = 0.64; g.add(dome);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.05, 0.74), goldMat); trim.position.y = 0.34; g.add(trim);
    return shadow(g);
  },

  sesajen() {
    const g = new THREE.Group();
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.48, 0.07, 16), matStd(0x8D6E48, { roughness: 0.9 }));
    tray.position.y = 0.04; g.add(tray);
    const leaf = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.02, 14), matStd(0x2E7D32));
    leaf.position.y = 0.08; g.add(leaf);
    // bunga tabur merah, putih, kuning
    const colors = [0xE53935, 0xFFF8E1, 0xFDD835, 0xEC407A];
    for (let i = 0; i < 14; i++) {
      const a = i * 2.39, r = 0.12 + (i % 4) * 0.09;
      const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055, 0), matStd(colors[i % 4]));
      fl.position.set(Math.cos(a) * r, 0.12, Math.sin(a) * r); g.add(fl);
    }
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.14, 12), matStd(0x5D4037));
    bowl.position.set(0.18, 0.15, -0.1); g.add(bowl);
    const sticks = [];
    for (let i = -1; i <= 1; i++) {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.42, 6), matStd(0x6D2E20));
      s.position.set(0.18 + i * 0.03, 0.36, -0.1); s.rotation.z = i * 0.12; g.add(s);
      const ember = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), matStd(0xFF4500, { emissive: 0xFF3D00, emissiveIntensity: 3 }));
      ember.position.set(0.18 + i * 0.055, 0.56, -0.1); g.add(ember);
      sticks.push(ember);
    }
    const wisps = [];
    for (let i = 0; i < 4; i++) {
      const w = new THREE.Mesh(new THREE.SphereGeometry(0.06 + i * 0.02, 8, 8), new THREE.MeshBasicMaterial({ color: 0xCFD8DC, transparent: true, opacity: 0.32 }));
      w.position.set(0.18, 0.65 + i * 0.22, -0.1); g.add(w); wisps.push(w);
    }
    g.userData.animate = (t) => {
      wisps.forEach((w, i) => {
        const p = (t * 0.6 + i * 0.25) % 1;
        w.position.y = 0.6 + p * 0.9;
        w.position.x = 0.18 + Math.sin(t * 2 + i) * 0.08 * p;
        w.material.opacity = (1 - p) * 0.38;
      });
    };
    return shadow(g);
  },

  petromaks() {
    const g = new THREE.Group();
    const brass = matStd(0xB88B36, { metalness: 0.72, roughness: 0.3 });
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.26, 16), brass); tank.position.y = 0.13; g.add(tank);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.42, 16), new THREE.MeshStandardMaterial({ color: 0xFFF8DC, transparent: true, opacity: 0.42, roughness: 0.1 }));
    glass.position.y = 0.47; g.add(glass);
    const mantle = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), matStd(0xFFFDE7, { emissive: 0xFFEE99, emissiveIntensity: 3.2 }));
    mantle.position.y = 0.5; g.add(mantle);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.18, 16), matStd(0x214A38, { metalness: 0.35 }));
    cap.position.y = 0.76; g.add(cap);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 6, 18, Math.PI), brass);
    handle.position.y = 0.8; g.add(handle);
    const pt = new THREE.PointLight(0xFFE082, 2.8, 7); pt.position.y = 0.5; g.add(pt);
    g.userData.animate = (t) => { pt.intensity = 2.5 + Math.sin(t * 14) * 0.35; };
    return shadow(g);
  },

  cermin_antik() {
    const g = new THREE.Group();
    const gold = matStd(0xA68338, { metalness: 0.72, roughness: 0.35 });
    const frame = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.085, 10, 24), gold);
    frame.scale.set(0.82, 1.38, 1); frame.position.y = 1.02; g.add(frame);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), matStd(0x7EA4B8, { metalness: 0.88, roughness: 0.12, emissive: 0x162630, emissiveIntensity: 0.4 }));
    glass.scale.set(0.8, 1.34, 1); glass.position.set(0, 1.02, 0.01); g.add(glass);
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.1, 0.45), matStd(0x4A311E));
    stand.position.y = 0.05; g.add(stand);
    for (const sx of [-0.38, 0.38]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.05, 8), matStd(0x4A311E));
      p.position.set(sx, 0.55, 0); g.add(p);
    }
    return shadow(g);
  },

  kursi_goyang() {
    const g = new THREE.Group();
    const rock = new THREE.Group(); rock.position.y = 0.15;
    const wMat = matStd(0x5A3720, { map: texWood(31, '#5A3720', '#382012') });
    for (const sz of [-0.34, 0.34]) {
      const runner = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.04, 8, 20, Math.PI * 0.42), wMat);
      runner.rotation.z = Math.PI * 1.29; runner.position.set(0, 0.72, sz); rock.add(runner);
      for (const sx of [-0.26, 0.26]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.48, 8), wMat);
        leg.position.set(sx, 0.24, sz); rock.add(leg);
      }
    }
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.76), wMat); seat.position.y = 0.48; rock.add(seat);
    for (let i = -2; i <= 2; i++) {
      const slat = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.85, 6), wMat);
      slat.position.set(-0.3, 0.9, i * 0.15); slat.rotation.z = 0.14; rock.add(slat);
    }
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 0.78), wMat); topRail.position.set(-0.36, 1.32, 0); rock.add(topRail);
    g.add(rock);
    g.userData.animate = (t) => { rock.rotation.z = Math.sin(t * 2.1) * 0.16; };
    return shadow(g);
  },

  lilin() {
    const g = new THREE.Group();
    const brass = matStd(0xB8933B, { metalness: 0.75, roughness: 0.32 });
    const wax = matStd(0xF5EFE0, { roughness: 0.85 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.28, 0.12, 14), brass); base.position.y = 0.06; g.add(base);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.55, 10), brass); stem.position.y = 0.38; g.add(stem);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.06), brass); bar.position.y = 0.62; g.add(bar);
    const flames = [];
    [[-0.28, 0.36], [0, 0.48], [0.28, 0.34]].forEach(([x, h]) => {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, h, 10), wax); c.position.set(x, 0.64 + h / 2, 0); g.add(c);
      const fl = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.15, 7), matStd(0xFFB300, { emissive: 0xFF8F00, emissiveIntensity: 2.8 }));
      fl.position.set(x, 0.7 + h, 0); g.add(fl); flames.push(fl);
    });
    const pt = new THREE.PointLight(0xFFA726, 2.2, 6); pt.position.y = 1.25; g.add(pt);
    g.userData.animate = (t) => {
      flames.forEach((f, i) => { f.scale.y = 0.85 + Math.sin(t * 16 + i * 2) * 0.22; });
      pt.intensity = 2.0 + Math.sin(t * 15) * 0.4;
    };
    return shadow(g);
  },

  peti_mati() {
    const g = new THREE.Group();
    const wMat = matStd(0xffffff, { map: texWood(35, '#6B4330', '#3E2318') });
    const shape = new THREE.Shape();
    shape.moveTo(-0.32, -0.85); shape.lineTo(0.32, -0.85);
    shape.lineTo(0.5, 0.25); shape.lineTo(0.28, 0.9);
    shape.lineTo(-0.28, 0.9); shape.lineTo(-0.5, 0.25); shape.closePath();
    const bodyGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03 });
    const body = new THREE.Mesh(bodyGeo, wMat); body.rotation.x = -Math.PI / 2; body.position.y = 0.03; g.add(body);
    const lidGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.09, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02 });
    const lid = new THREE.Mesh(lidGeo, wMat); lid.rotation.x = -Math.PI / 2; lid.position.set(0.05, 0.46, 0); lid.rotation.z = 0.06;
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.55), matStd(0xC9A23F, { metalness: 0.7 })); crossV.position.set(0, 0.58, -0.05);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.08), matStd(0xC9A23F, { metalness: 0.7 })); crossH.position.set(0, 0.58, -0.18);
    const lidGroup = new THREE.Group(); lidGroup.add(lid, crossV, crossH); g.add(lidGroup);
    g.userData.animate = (t) => { lidGroup.position.x = 0.06 + Math.sin(t * 1.4) * 0.06; };
    return shadow(g);
  },

  labu() {
    const g = new THREE.Group();
    const oMat = matStd(0xEA6A12, { roughness: 0.65 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI;
      const seg = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), oMat);
      seg.scale.set(0.7, 0.85, 1.05); seg.rotation.y = a; seg.position.y = 0.4; g.add(seg);
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.24, 7), matStd(0x2E5A28));
    stem.position.y = 0.85; stem.rotation.z = 0.18; g.add(stem);
    const glowMat = matStd(0xFFE066, { emissive: 0xFF9800, emissiveIntensity: 3.0 });
    for (const sx of [-0.16, 0.16]) {
      const eye = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.13, 3), glowMat);
      eye.position.set(sx, 0.5, 0.44); eye.rotation.x = 0.15; g.add(eye);
    }
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 0.06), glowMat); mouth.position.set(0, 0.28, 0.44); g.add(mouth);
    const pt = new THREE.PointLight(0xFF8F00, 2.2, 5.5); pt.position.set(0, 0.45, 0.55); g.add(pt);
    g.userData.animate = (t) => { pt.intensity = 2.0 + Math.sin(t * 13) * 0.45; };
    return shadow(g);
  },

  boneka_prop() {
    const g = new THREE.Group();
    const dress = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.62, 12), matStd(0x7A1E3B, { roughness: 0.85 }));
    dress.position.y = 0.31; g.add(dress);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), matStd(0xF5E6DC, { roughness: 0.55 }));
    head.position.set(0.02, 0.78, 0); g.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), matStd(0x231712));
    hair.position.set(0.02, 0.8, -0.02); g.add(hair);
    for (const sx of [-0.08, 0.08]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), matStd(0x111111, { roughness: 0.1 }));
      eye.position.set(0.02 + sx, 0.8, 0.22); g.add(eye);
    }
    const bow = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.07), matStd(0xD32F2F));
    bow.position.set(0.02, 1.04, 0.02); g.add(bow);
    g.userData.animate = (t) => { head.rotation.z = 0.18 + Math.sin(t * 1.5) * 0.08; };
    return shadow(g);
  },

  senter() {
    const g = new THREE.Group();
    const mMat = matStd(0x242A32, { metalness: 0.65, roughness: 0.35 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.085, 0.68, 14), mMat);
    body.rotation.z = Math.PI / 2; body.position.y = 0.14; g.add(body);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.1, 0.18, 14), mMat);
    head.rotation.z = -Math.PI / 2; head.position.set(0.38, 0.14, 0); g.add(head);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.14, 14), matStd(0xFFFDE7, { emissive: 0xFFF9C4, emissiveIntensity: 3.0 }));
    lens.rotation.y = Math.PI / 2; lens.position.set(0.475, 0.14, 0); g.add(lens);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.65, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xFFF9C4, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false }));
    cone.rotation.z = Math.PI / 2; cone.position.set(1.28, 0.14, 0); g.add(cone);
    return shadow(g);
  },

  papan_bukti(opts = {}) {
    const g = new THREE.Group();
    const wMat = matStd(0x5D3B22, { map: texWood(41) });
    for (const sx of [-0.72, 0.72]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.75, 0.08), wMat); leg.position.set(sx, 0.88, 0); g.add(leg);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.56), wMat); foot.position.set(sx, 0.04, 0); g.add(foot);
    }
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.12, 0.09), wMat); frame.position.set(0, 1.24, 0); g.add(frame);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.0), matStd(0xffffff, { map: texEvidenceBoard(opts.lang || 'id'), roughness: 0.88 }));
    face.position.set(0, 1.24, 0.05); g.add(face);
    return shadow(g);
  },

  pita_polisi(opts = {}) {
    const g = new THREE.Group();
    const pMat = matStd(0xE65100);
    const bMat = matStd(0x22262B);
    for (const sx of [-0.95, 0.95]) {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.1, 12), bMat); base.position.set(sx, 0.05, 0); g.add(base);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.1, 10), pMat); post.position.set(sx, 0.58, 0); g.add(post);
    }
    const tapeTex = texPoliceTape(opts.lang === 'en' ? 'en' : opts.text || 'id');
    const tape = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 0.14), matStd(0xffffff, { map: tapeTex, side: THREE.DoubleSide }));
    tape.position.set(0, 0.96, 0); g.add(tape);
    const tape2 = tape.clone(); tape2.position.y = 0.62; g.add(tape2);
    g.userData.animate = (t) => { tape.rotation.x = Math.sin(t * 3.5) * 0.14; tape2.rotation.x = Math.cos(t * 3.1) * 0.12; };
    return shadow(g);
  },

  pintu_berderit() {
    const g = new THREE.Group();
    const fMat = matStd(0xffffff, { map: texWood(45, '#5A3A26', '#331E12') });
    const dMat = matStd(0xffffff, { map: texWood(46, '#845638', '#4F301C', 4) });
    for (const sx of [-0.58, 0.58]) {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.05, 0.2), fMat); jamb.position.set(sx, 1.025, 0); g.add(jamb);
    }
    const header = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.14, 0.22), fMat); header.position.set(0, 2.05, 0); g.add(header);
    const hinge = new THREE.Group(); hinge.position.set(-0.5, 0, 0);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.96, 0.08), dMat); leaf.position.set(0.5, 0.98, 0); hinge.add(leaf);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), matStd(0xC9A23F, { metalness: 0.75 })); knob.position.set(0.86, 0.95, 0.07); hinge.add(knob);
    hinge.rotation.y = 0.45;
    g.add(hinge);
    g.userData.animate = (t) => { hinge.rotation.y = 0.35 + Math.sin(t * 1.4) * 0.32; };
    return shadow(g);
  },

  // ===== 12 PROPERTI UMUM BARU =====
  meja_kursi() {
    const g = new THREE.Group();
    const wMat = matStd(0xffffff, { map: texWood(61, '#9A6B42', '#6E4929') });
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.1, 0.85), wMat); top.position.y = 0.78; g.add(top);
    for (const [x, z] of [[-0.58, -0.34], [0.58, -0.34], [-0.58, 0.34], [0.58, 0.34]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), wMat); leg.position.set(x, 0.39, z); g.add(leg);
    }
    const ch = new THREE.Group(); ch.position.set(0, 0, 0.62);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.07, 0.5), wMat); seat.position.y = 0.44; ch.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.52, 0.07), wMat); back.position.set(0, 0.72, 0.22); ch.add(back);
    for (const [x, z] of [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 0.06), wMat); leg.position.set(x, 0.22, z); ch.add(leg);
    }
    g.add(ch);
    return shadow(g);
  },

  mobil_kartun(opts = {}) {
    const g = new THREE.Group();
    const col = opts.color || 0xE53935;
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.52, 1.05), matStd(col, { roughness: 0.35, metalness: 0.2 }));
    body.position.y = 0.52; g.add(body);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.44, 0.92), matStd(col, { roughness: 0.35 }));
    cabin.position.set(-0.08, 0.96, 0); g.add(cabin);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.3, 0.84), matStd(0x81D4FA, { roughness: 0.15, metalness: 0.3 }));
    glass.position.set(-0.08, 0.96, 0); g.add(glass);
    for (const sz of [-0.32, 0.32]) {
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), matStd(0xFFFDE7, { emissive: 0xFFF59D, emissiveIntensity: 2.2 }));
      hl.position.set(0.95, 0.56, sz); g.add(hl);
    }
    const wheels = [];
    for (const [x, z] of [[-0.58, -0.54], [0.58, -0.54], [-0.58, 0.54], [0.58, 0.54]]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 14), matStd(0x22262B, { roughness: 0.85 }));
      wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.24, z); g.add(wh); wheels.push(wh);
    }
    g.userData.animate = (t) => { wheels.forEach((w) => { w.rotation.y = t * 5; }); body.position.y = 0.52 + Math.sin(t * 14) * 0.015; };
    return shadow(g);
  },

  helikopter() {
    const g = new THREE.Group();
    const bMat = matStd(0x1E88E5, { roughness: 0.35, metalness: 0.25 });
    const dMat = matStd(0x263238, { metalness: 0.6 });
    const hull = new THREE.Mesh(new THREE.SphereGeometry(0.58, 16, 12), bMat); hull.scale.set(1.35, 0.9, 0.9); hull.position.y = 0.72; g.add(hull);
    const wind = new THREE.Mesh(new THREE.SphereGeometry(0.52, 14, 10), matStd(0x80DEEA, { roughness: 0.15 })); wind.scale.set(1.05, 0.7, 0.86); wind.position.set(0.24, 0.78, 0); g.add(wind);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 1.35, 8), bMat); tail.rotation.z = Math.PI / 2; tail.position.set(-1.15, 0.82, 0); g.add(tail);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.48, 0.06), matStd(0xFDD835)); fin.position.set(-1.76, 0.98, 0); g.add(fin);
    for (const sz of [-0.36, 0.36]) {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.3, 6), dMat); skid.rotation.z = Math.PI / 2; skid.position.set(0, 0.06, sz); g.add(skid);
    }
    const rotor = new THREE.Group(); rotor.position.set(0, 1.32, 0);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 8), dMat); rotor.add(mast);
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.03, 0.12), dMat); b1.position.y = 0.1;
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 2.3), dMat); b2.position.y = 0.1;
    rotor.add(b1, b2); g.add(rotor);
    g.userData.animate = (t) => { rotor.rotation.y = t * 18; };
    return shadow(g);
  },

  komputer() {
    const g = new THREE.Group();
    const mMat = matStd(0x37474F, { metalness: 0.6, roughness: 0.3 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.06, 0.62), mMat); base.position.y = 0.03; g.add(base);
    const keys = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.34), matStd(0x1D252C)); keys.rotation.x = -Math.PI / 2; keys.position.set(0, 0.065, 0.04); g.add(keys);
    const lid = new THREE.Group(); lid.position.set(0, 0.06, -0.3); lid.rotation.x = -0.25;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.58, 0.04), mMat); back.position.y = 0.29; lid.add(back);
    const st = texMonitor({ title: 'TERMINAL', status: 'HACK', accent: '#00E676', bg: '#06140C' });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.5), new THREE.MeshStandardMaterial({ map: st, emissiveMap: st, emissive: 0xffffff, emissiveIntensity: 0.9 }));
    scr.position.set(0, 0.29, 0.025); lid.add(scr); g.add(lid);
    return shadow(g);
  },

  tabung_kimia() {
    const g = new THREE.Group();
    const rack = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.1, 0.32), matStd(0xffffff, { map: texWood(63, '#8D633A', '#5E3E21') })); rack.position.y = 0.05; g.add(rack);
    const topBar = rack.clone(); topBar.position.y = 0.42; g.add(topBar);
    const cols = [0x00E676, 0x00E5FF, 0xE040FB, 0xFFD600];
    const liquids = [];
    cols.forEach((c, i) => {
      const x = -0.39 + i * 0.26;
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.85, 12), new THREE.MeshStandardMaterial({ color: 0xE0F7FA, transparent: true, opacity: 0.38, roughness: 0.1 }));
      glass.position.set(x, 0.5, 0); g.add(glass);
      const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.48, 12), matStd(c, { emissive: c, emissiveIntensity: 1.4 }));
      liq.position.set(x, 0.34, 0); g.add(liq); liquids.push(liq);
    });
    g.userData.animate = (t) => liquids.forEach((l, i) => { l.scale.y = 0.9 + Math.sin(t * 4 + i * 1.4) * 0.14; });
    return shadow(g);
  },

  papan_tulis(opts = {}) {
    const g = new THREE.Group();
    const wMat = matStd(0xffffff, { map: texWood(64, '#7E532E', '#52341B') });
    for (const sx of [-0.72, 0.72]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.75, 0.08), wMat); leg.position.set(sx, 0.88, 0); g.add(leg);
    }
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.05, 0.09), wMat); frame.position.y = 1.28; g.add(frame);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 0.92), matStd(0xffffff, { map: texChalkboard(opts.text) }));
    face.position.set(0, 1.28, 0.05); g.add(face);
    return shadow(g);
  },

  jam_dinding() {
    const g = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.08, 10, 24), matStd(0x4E342E, { roughness: 0.45 }));
    rim.position.y = 0.72; g.add(rim);
    const face = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.1, 24), matStd(0xFFFDF5, { roughness: 0.6 }));
    face.rotation.x = Math.PI / 2; face.position.y = 0.72; g.add(face);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.09, 0.02), matStd(0x1A1A1A));
      tick.position.set(Math.sin(a) * 0.45, 0.72 + Math.cos(a) * 0.45, 0.06); tick.rotation.z = -a; g.add(tick);
    }
    const hHand = new THREE.Group(); hHand.position.set(0, 0.72, 0.07);
    const hb = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.28, 0.02), matStd(0x111111)); hb.position.y = 0.12; hHand.add(hb);
    const mHand = new THREE.Group(); mHand.position.set(0, 0.72, 0.085);
    const mb = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.4, 0.02), matStd(0xD32F2F)); mb.position.y = 0.18; mHand.add(mb);
    g.add(hHand, mHand);
    g.userData.animate = (t) => { mHand.rotation.z = -t * 1.2; hHand.rotation.z = -t * 0.1 - 0.8; };
    return shadow(g);
  },

  piala() {
    const g = new THREE.Group();
    const gold = matStd(0xF5C400, { metalness: 0.82, roughness: 0.22 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.22, 0.52), matStd(0x3E2723)); base.position.y = 0.11; g.add(base);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.34, 12), gold); stem.position.y = 0.38; g.add(stem);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.18, 0.58, 16), gold); cup.position.y = 0.82; g.add(cup);
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.038, 8, 16, Math.PI), gold);
      ear.rotation.z = s * -Math.PI / 2; ear.position.set(s * 0.32, 0.86, 0); g.add(ear);
    }
    g.userData.animate = (t) => { g.rotation.y = Math.sin(t * 1.4) * 0.35; };
    return shadow(g);
  },

  tas_uang() {
    const g = new THREE.Group();
    const sack = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 12), matStd(0xC9A875, { roughness: 0.9 }));
    sack.scale.set(1, 0.92, 0.92); sack.position.y = 0.4; g.add(sack);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 8, 16), matStd(0x6D4C2F)); tie.rotation.x = Math.PI / 2; tie.position.y = 0.8; g.add(tie);
    const frill = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.24, 10), matStd(0xC9A875)); frill.rotation.x = Math.PI; frill.position.y = 0.94; g.add(frill);
    const badge = new THREE.Mesh(new THREE.CircleGeometry(0.25, 18), matStd(0xffffff, { map: texSign('$', '#2E7D32', '#FFF176', '#1B5E20') }));
    badge.position.set(0.14, 0.44, 0.42); badge.rotation.y = 0.35; g.add(badge);
    return shadow(g);
  },

  tenda() {
    const g = new THREE.Group();
    const sh = new THREE.Shape();
    sh.moveTo(-0.85, 0); sh.lineTo(0.85, 0); sh.lineTo(0, 1.25); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 1.7, bevelEnabled: false });
    geo.translate(0, 0, -0.85);
    const tent = new THREE.Mesh(geo, matStd(0xE67E22, { flatShading: true, roughness: 0.85 }));
    g.add(tent);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 1.76), matStd(0xFFF3C4));
    stripe.position.y = 1.24; g.add(stripe);
    const doorSh = new THREE.Shape();
    doorSh.moveTo(-0.38, 0); doorSh.lineTo(0.38, 0); doorSh.lineTo(0, 0.85); doorSh.closePath();
    const door = new THREE.Mesh(new THREE.ShapeGeometry(doorSh), matStd(0x181B22));
    door.position.set(0, 0.01, 0.86); g.add(door);
    return shadow(g);
  },

  api_unggun() {
    const g = new THREE.Group();
    const logMat = matStd(0x5C3A21, { roughness: 0.92 });
    for (let i = 0; i < 4; i++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.95, 7), logMat);
      log.rotation.z = Math.PI / 2 - 0.25; log.rotation.y = (i / 4) * Math.PI; log.position.y = 0.14; g.add(log);
    }
    const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 7), matStd(0xFF6D00, { emissive: 0xFF5500, emissiveIntensity: 2.4 })); f1.position.y = 0.5; g.add(f1);
    const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 7), matStd(0xFFEE58, { emissive: 0xFFEE58, emissiveIntensity: 2.8 })); f2.position.y = 0.42; g.add(f2);
    const pt = new THREE.PointLight(0xFF8A2B, 3.8, 9); pt.position.y = 0.8; g.add(pt);
    g.userData.animate = (t) => {
      f1.scale.set(0.9 + Math.sin(t * 16) * 0.15, 0.85 + Math.cos(t * 20) * 0.25, 0.9 + Math.sin(t * 16) * 0.15);
      pt.intensity = 3.4 + Math.sin(t * 18) * 0.8;
    };
    return shadow(g);
  },

  papan_target() {
    const g = new THREE.Group();
    const wMat = matStd(0x6D4C2F);
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.35, 6), wMat);
      leg.position.set(s * 0.34, 0.62, 0); leg.rotation.z = s * 0.18; g.add(leg);
    }
    const rings = [[0.58, 0xFFFFFF], [0.44, 0x1E88E5], [0.3, 0xE53935], [0.15, 0xFFD600]];
    rings.forEach(([r, col], i) => {
      const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.08, 22), matStd(col, { roughness: 0.7 }));
      d.rotation.x = Math.PI / 2; d.position.set(0, 1.02, i * 0.015); g.add(d);
    });
    return shadow(g);
  },

  // ===== 12 PROPERTI HOROR / THRILLER BARU =====
  kentongan() {
    const g = new THREE.Group();
    const frameMat = matStd(0xffffff, { map: texWood(70, '#7B5230', '#4A2F18') });
    for (const sx of [-0.46, 0.46]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.55, 0.09), frameMat); p.position.set(sx, 0.78, 0); g.add(p);
    }
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.09, 0.1), frameMat); bar.position.y = 1.52; g.add(bar);
    const piv = new THREE.Group(); piv.position.y = 1.48;
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.72, 12), matStd(0x9E7B48, { roughness: 0.75 })); tube.position.y = -0.5; piv.add(tube);
    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.31), matStd(0x1C140E)); slit.position.y = -0.5; piv.add(slit);
    g.add(piv);
    g.userData.animate = (t) => { piv.rotation.z = Math.sin(t * 2.5) * 0.12; };
    return shadow(g);
  },

  sumur_tua() {
    const g = new THREE.Group();
    const stMat = matStd(0xffffff, { map: texBrick(71, '#6C7270', '#3F4442', 5, 4, [2, 1]), roughness: 0.92 });
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.82, 0.82, 14, 1, true), stMat); ring.position.y = 0.41; g.add(ring);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.09, 8, 16), matStd(0x5E6462)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.82; g.add(rim);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.72, 16), matStd(0x05080A, { roughness: 1 })); hole.rotation.x = -Math.PI / 2; hole.position.y = 0.65; g.add(hole);
    const wMat = matStd(0x4E342E);
    for (const sx of [-0.75, 0.75]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.45, 0.1), wMat); p.position.set(sx, 1.15, 0); g.add(p);
    }
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.65, 4), matStd(0x4A2E20, { flatShading: true }));
    roof.rotation.y = Math.PI / 4; roof.position.y = 2.08; g.add(roof);
    return shadow(g);
  },

  keris_pajangan() {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.12, 0.32), matStd(0x3E2723)); base.position.y = 0.06; g.add(base);
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.42, 0.14), matStd(0x4E342E)); stand.position.y = 0.3; g.add(stand);
    const blade = new THREE.Group(); blade.position.y = 0.65;
    for (let i = 0; i < 6; i++) {
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.11 - i * 0.013, 0.18, 0.03), matStd(0xB0BEC5, { metalness: 0.85, roughness: 0.25, emissive: 0x00C853, emissiveIntensity: 0.25 }));
      seg.position.set((i % 2 ? 0.03 : -0.03), i * 0.14, 0); seg.rotation.z = (i % 2 ? -0.18 : 0.18); blade.add(seg);
    }
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.24, 8), matStd(0xC9A23F, { metalness: 0.7 })); hilt.position.y = -0.14; blade.add(hilt);
    g.add(blade);
    g.userData.animate = (t) => { blade.position.y = 0.65 + Math.sin(t * 2.4) * 0.06; blade.rotation.y = Math.sin(t * 1.6) * 0.2; };
    return shadow(g);
  },

  patung_batu() {
    const g = new THREE.Group();
    const st = matStd(0x757B7D, { flatShading: true, roughness: 0.92 });
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.65, 0.9), st); ped.position.y = 0.325; g.add(ped);
    const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), st); body.scale.set(0.9, 1.3, 0.8); body.position.y = 1.05; g.add(body);
    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), st); head.position.set(0, 1.56, 0.08); g.add(head);
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.08), st); wing.position.set(s * 0.42, 1.24, -0.18); wing.rotation.z = s * 0.45; g.add(wing);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.038, 6, 6), matStd(0xFF1744, { emissive: 0xFF1744, emissiveIntensity: 2.5 }));
      eye.position.set(s * 0.09, 1.58, 0.28); g.add(eye);
    }
    return shadow(g);
  },

  kamera_cctv() {
    const g = new THREE.Group();
    const mount = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.32, 0.1), matStd(0x455A64)); mount.position.set(0, 0.9, -0.35); g.add(mount);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.45, 8), matStd(0x607D8B)); arm.rotation.x = Math.PI / 2; arm.position.set(0, 0.9, -0.15); g.add(arm);
    const head = new THREE.Group(); head.position.set(0, 0.9, 0.05);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.65), matStd(0xCFD8DC, { metalness: 0.45 })); head.add(box);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.14, 14), matStd(0x111111, { metalness: 0.8 })); lens.rotation.x = Math.PI / 2; lens.position.z = 0.36; head.add(lens);
    const ledMat = matStd(0xFF1744, { emissive: 0xFF1744, emissiveIntensity: 3.0 });
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), ledMat); led.position.set(0.1, 0.08, 0.33); head.add(led);
    g.add(head);
    g.userData.animate = (t) => { head.rotation.y = Math.sin(t * 1.4) * 0.65; ledMat.emissiveIntensity = Math.sin(t * 7) > 0 ? 3.2 : 0.2; };
    return shadow(g);
  },

  telepon_jadul() {
    const g = new THREE.Group();
    const bMat = matStd(0x1E2228, { roughness: 0.32, metalness: 0.25 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.34, 0.6), bMat); base.position.y = 0.17; g.add(base);
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 16), matStd(0xECEFF1)); dial.rotation.x = Math.PI / 3; dial.position.set(0, 0.22, 0.31); g.add(dial);
    const hs = new THREE.Group(); hs.position.set(0, 0.44, -0.05);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.82, 10), bMat); bar.rotation.z = Math.PI / 2; hs.add(bar);
    for (const sx of [-0.38, 0.38]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 12), bMat); cup.position.set(sx, -0.06, 0); hs.add(cup);
    }
    g.add(hs);
    g.userData.animate = (t) => { hs.rotation.z = Math.sin(t * 36) * 0.1; hs.position.y = 0.44 + Math.abs(Math.sin(t * 18)) * 0.04; };
    return shadow(g);
  },

  tv_statis() {
    const g = new THREE.Group();
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.88, 0.72), matStd(0xffffff, { map: texWood(74, '#6A472A', '#3D2716') })); cab.position.y = 0.48; g.add(cab);
    const st = texTvStatic(3);
    const scrMat = new THREE.MeshStandardMaterial({ map: st, emissiveMap: st, emissive: 0xD0ECFF, emissiveIntensity: 1.3, roughness: 0.15 });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.62), scrMat); scr.position.set(-0.1, 0.5, 0.37); g.add(scr);
    for (const s of [-1, 1]) {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.65, 6), matStd(0xB0BEC5, { metalness: 0.8 }));
      ant.position.set(s * 0.18, 1.18, 0); ant.rotation.z = s * -0.42; g.add(ant);
    }
    g.userData.animate = (t) => { scrMat.emissiveIntensity = 1.0 + Math.sin(t * 31) * 0.45; };
    return shadow(g);
  },

  brankas() {
    const g = new THREE.Group();
    const mMat = matStd(0xffffff, { map: texMetal(76, '#485664'), metalness: 0.65, roughness: 0.4 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.15, 0.92), mMat); box.position.y = 0.58; g.add(box);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 8, 16), matStd(0xCFD8DC, { metalness: 0.85 })); wheel.position.set(0.1, 0.6, 0.48); g.add(wheel);
    g.userData.animate = (t) => { wheel.rotation.z = t * 1.8; };
    return shadow(g);
  },

  rambu_stop() {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.85, 8), matStd(0x90A4AE, { metalness: 0.6 })); pole.position.y = 0.925; g.add(pole);
    const border = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.04, 8), matStd(0xFFFFFF, { roughness: 0.4 })); border.rotation.x = Math.PI / 2; border.rotation.z = Math.PI / 8; border.position.y = 1.85; g.add(border);
    const oct = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.055, 8), matStd(0xD32F2F, { roughness: 0.45 })); oct.rotation.x = Math.PI / 2; oct.rotation.z = Math.PI / 8; oct.position.y = 1.85; g.add(oct);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.34), matStd(0xffffff, { map: texSign('STOP', '#D32F2F', '#FFFFFF', '#D32F2F') })); face.position.set(0, 1.85, 0.032); g.add(face);
    g.rotation.y = 0.35;
    return shadow(g);
  },

  lampu_jalan() {
    const g = new THREE.Group();
    const iron = matStd(0x263238, { metalness: 0.7, roughness: 0.35 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.09, 2.25, 10), iron); pole.position.y = 1.12; g.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.06, 0.06), iron); arm.position.set(0.35, 2.2, 0); g.add(arm);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), matStd(0xFFFDE7, { emissive: 0xFFE082, emissiveIntensity: 2.8 })); lamp.position.set(0.68, 2.08, 0); g.add(lamp);
    const pt = new THREE.PointLight(0xFFD57A, 2.8, 8); pt.position.set(0.68, 1.9, 0); g.add(pt);
    return shadow(g);
  },

  tangga_kayu() {
    const g = new THREE.Group();
    const wMat = matStd(0xffffff, { map: texWood(79, '#8D6038', '#5E3D21') });
    for (const sx of [-0.32, 0.32]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.1, 0.09), wMat); rail.position.set(sx, 1.0, 0); rail.rotation.x = -0.18; g.add(rail);
    }
    for (let i = 0; i < 6; i++) {
      const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.64, 8), wMat);
      rung.rotation.z = Math.PI / 2; rung.position.set(0, 0.28 + i * 0.32, 0.14 - i * 0.056); g.add(rung);
    }
    return shadow(g);
  },

  kotak_p3k() {
    const g = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.56, 0.34), matStd(0xF5F7FA, { roughness: 0.45 })); box.position.y = 0.28; g.add(box);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.032, 6, 12, Math.PI), matStd(0xD32F2F)); handle.position.y = 0.56; g.add(handle);
    const cMat = matStd(0xE53935);
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.03), cMat); v.position.set(0, 0.28, 0.18);
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.03), cMat); h.position.set(0, 0.28, 0.18);
    g.add(v, h);
    return shadow(g);
  },

  // ===== 16 PROPERTI HOROR INDONESIA TEGANG =====
  kemenyan() {
    const g = new THREE.Group();
    const clay = matStd(0x7B4631, { roughness: 0.92, flatShading: true });
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.28, 0.44, 12), clay); pot.position.y = 0.22; g.add(pot);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 8, 16), clay); rim.rotation.x = Math.PI / 2; rim.position.y = 0.44; g.add(rim);
    const coals = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 12), matStd(0x3E140A, { emissive: 0xFF3D00, emissiveIntensity: 2.2 })); coals.position.y = 0.42; g.add(coals);
    const wisps = [];
    for (let i = 0; i < 6; i++) {
      const w = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11 + i * 0.025, 0), new THREE.MeshBasicMaterial({ color: 0xE0ECEA, transparent: true, opacity: 0.42 }));
      w.position.set(0, 0.6 + i * 0.22, 0); g.add(w); wisps.push(w);
    }
    const pt = new THREE.PointLight(0xFF5722, 2.2, 5); pt.position.y = 0.6; g.add(pt);
    g.userData.animate = (t) => {
      wisps.forEach((w, i) => {
        const k = (t * 0.55 + i / 6) % 1;
        w.position.set(Math.sin(t * 2 + i) * 0.12 * k, 0.48 + k * 1.15, Math.cos(t * 1.6 + i) * 0.08 * k);
        w.scale.setScalar(0.6 + k * 1.2);
        w.material.opacity = (1 - k) * 0.48;
      });
      pt.intensity = 1.9 + Math.sin(t * 11) * 0.4;
    };
    return shadow(g);
  },

  kain_kafan() {
    const g = new THREE.Group();
    const cloth = matStd(0xEBE7DB, { roughness: 0.92 });
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.5, 14), cloth);
    roll.rotation.z = Math.PI / 2; roll.position.y = 0.24; g.add(roll);
    for (const sx of [-0.48, 0, 0.48]) {
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.028, 8, 16), matStd(0xB8B09C));
      tie.rotation.y = Math.PI / 2; tie.position.set(sx, 0.24, 0); g.add(tie);
    }
    const flap = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.04, 0.48), cloth);
    flap.position.set(0, 0.02, 0.34); flap.rotation.y = 0.12; g.add(flap);
    return shadow(g);
  },

  payung_kuburan() {
    const g = new THREE.Group();
    const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 0.16, 10), matStd(0x463B2E, { flatShading: true })); mound.position.y = 0.08; g.add(mound);
    const grp = new THREE.Group(); grp.position.y = 0.1; grp.rotation.z = 0.14;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 1.85, 8), matStd(0x8D6E48)); pole.position.y = 0.92; grp.add(pole);
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.38, 12), matStd(0xD4A828, { flatShading: true, roughness: 0.85 })); canopy.position.y = 1.78; grp.add(canopy);
    const trim = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.96, 0.12, 12, 1, true), matStd(0x2B2518, { side: THREE.DoubleSide })); trim.position.y = 1.54; grp.add(trim);
    g.add(grp);
    g.userData.animate = (t) => { grp.rotation.z = 0.14 + Math.sin(t * 1.8) * 0.05; };
    return shadow(g);
  },

  lilin_pesugihan() {
    const g = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.32, 0.07, 18), matStd(0xB8933B, { metalness: 0.72, roughness: 0.3 })); plate.position.y = 0.04; g.add(plate);
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.65, 12), matStd(0xB71C1C, { roughness: 0.75 })); candle.position.y = 0.38; g.add(candle);
    const flameOuter = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 8), matStd(0xFF6D00, { emissive: 0xFF5500, emissiveIntensity: 2.8 })); flameOuter.position.y = 0.84; g.add(flameOuter);
    const flameCore = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.15, 8), matStd(0x40C4FF, { emissive: 0x00B0FF, emissiveIntensity: 3.4 })); flameCore.position.y = 0.78; g.add(flameCore);
    const pt = new THREE.PointLight(0xFF7A24, 2.8, 7); pt.position.y = 0.9; g.add(pt);
    g.userData.animate = (t) => {
      const flick = 0.75 + Math.sin(t * 21) * 0.25 + Math.cos(t * 33) * 0.15;
      flameOuter.scale.set(0.85 + Math.sin(t * 17) * 0.15, flick, 0.85);
      pt.intensity = 2.4 * flick;
    };
    return shadow(g);
  },

  kursi_roda_tua() {
    const g = new THREE.Group();
    const mMat = matStd(0x5A6468, { metalness: 0.6, roughness: 0.55 });
    const lMat = matStd(0x3B2D26, { roughness: 0.88 });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.72), lMat); seat.position.y = 0.68; g.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.78, 0.08), lMat); back.position.set(0, 1.08, -0.34); g.add(back);
    const wheels = [];
    for (const sx of [-0.46, 0.46]) {
      const wh = new THREE.Group(); wh.position.set(sx, 0.48, -0.05);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.04, 8, 20), mMat); rim.rotation.y = Math.PI / 2; wh.add(rim);
      for (let i = 0; i < 4; i++) {
        const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.9, 5), mMat); sp.rotation.x = (i / 4) * Math.PI; wh.add(sp);
      }
      g.add(wh); wheels.push(wh);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.65), mMat); arm.position.set(sx * 0.86, 0.98, 0); g.add(arm);
      const fw = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 12), mMat); fw.rotation.z = Math.PI / 2; fw.position.set(sx * 0.82, 0.14, 0.42); g.add(fw);
    }
    g.userData.animate = (t) => wheels.forEach((w) => { w.rotation.x = t * 1.1; });
    return shadow(g);
  },

  gerobak_malam() {
    const g = new THREE.Group();
    const wMat = matStd(0xffffff, { map: texWood(110, '#6B4628', '#3F2715', 6) });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.75, 0.82), wMat); body.position.y = 0.78; g.add(body);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.72, 0.76), new THREE.MeshStandardMaterial({ color: 0xD8E8E6, transparent: true, opacity: 0.32, roughness: 0.2 })); cab.position.y = 1.5; g.add(cab);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.1, 0.96), matStd(0x3B2518)); roof.position.y = 1.9; g.add(roof);
    for (const [x, z] of [[-0.68, -0.35], [0.68, -0.35], [-0.68, 0.35], [0.68, 0.35]]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.78, 0.07), wMat); p.position.set(x, 1.5, z); g.add(p);
    }
    for (const sz of [-0.46, 0.46]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 16), matStd(0x2B221D)); wh.rotation.x = Math.PI / 2; wh.position.set(0.1, 0.36, sz); g.add(wh);
    }
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), matStd(0xFFF3C4, { emissive: 0xFFA726, emissiveIntensity: 2.8 })); bulb.position.set(0, 1.68, 0); g.add(bulb);
    const pt = new THREE.PointLight(0xFFB74D, 2.8, 7); pt.position.set(0, 1.5, 0.2); g.add(pt);
    g.userData.animate = (t) => { pt.intensity = 2.4 + Math.sin(t * 14) * 0.45; };
    return shadow(g);
  },

  gamelan_saron() {
    const g = new THREE.Group();
    const wood = matStd(0x6D1B1B, { roughness: 0.55 });
    const gold = matStd(0xD4AF37, { metalness: 0.78, roughness: 0.28 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.38, 0.52), wood); base.position.y = 0.22; g.add(base);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.08, 0.56), gold); trim.position.y = 0.06; g.add(trim);
    const keys = [];
    for (let i = 0; i < 7; i++) {
      const k = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.36 - i * 0.014), gold);
      k.position.set(-0.66 + i * 0.22, 0.46, 0); g.add(k); keys.push(k);
    }
    g.userData.animate = (t) => keys.forEach((k, i) => { k.position.y = 0.46 + (Math.floor(t * 3) % 7 === i ? Math.sin(t * 40) * 0.015 : 0); });
    return shadow(g);
  },

  gong_jawa() {
    const g = new THREE.Group();
    const wMat = matStd(0x5D1919, { roughness: 0.58 });
    const gold = matStd(0xC99B32, { metalness: 0.82, roughness: 0.28 });
    for (const sx of [-0.78, 0.78]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.85, 0.14), wMat); post.position.set(sx, 0.925, 0); g.add(post);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.65), wMat); foot.position.set(sx, 0.06, 0); g.add(foot);
    }
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.16, 0.16), wMat); topBar.position.y = 1.82; g.add(topBar);
    const piv = new THREE.Group(); piv.position.y = 1.75;
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.14, 24), gold); disc.rotation.x = Math.PI / 2; disc.position.y = -0.82; piv.add(disc);
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), gold); boss.position.set(0, -0.82, 0.09); piv.add(boss);
    g.add(piv);
    g.userData.animate = (t) => { piv.rotation.x = Math.sin(t * 1.5) * 0.08; };
    return shadow(g);
  },

  pohon_kamboja() {
    const g = new THREE.Group();
    const bark = matStd(0x7E786E, { flatShading: true, roughness: 0.9 });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 1.15, 7), bark); trunk.position.y = 0.58; g.add(trunk);
    const dirs = [[-0.45, 1.55, 0.2, 0.55], [0.48, 1.62, -0.15, -0.52], [0.05, 1.72, 0.42, 0.2]];
    dirs.forEach(([x, y, z, rz]) => {
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.95, 6), bark); br.position.set(x * 0.6, 1.25, z * 0.6); br.rotation.z = rz; g.add(br);
      const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), matStd(0x2D5A36, { flatShading: true })); leaf.scale.set(1.2, 0.65, 1.2); leaf.position.set(x, y, z); g.add(leaf);
      for (let f = 0; f < 3; f++) {
        const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.1, 0), matStd(0xFFFDF5, { emissive: 0xFFF9C4, emissiveIntensity: 0.35 }));
        fl.position.set(x + (f - 1) * 0.24, y + 0.22, z + (f % 2 ? 0.18 : -0.14)); g.add(fl);
      }
    });
    return shadow(g);
  },

  bambu_kuning() {
    const g = new THREE.Group();
    const bMat = matStd(0x8C9E42, { roughness: 0.65 });
    const lMat = matStd(0x2F5E2E, { roughness: 0.8 });
    const poles = [];
    [[-0.32, -0.15, 2.3], [0, 0.08, 2.6], [0.34, -0.08, 2.15], [-0.12, -0.32, 2.45], [0.22, 0.24, 2.0]].forEach(([x, z, h], i) => {
      const p = new THREE.Group(); p.position.set(x, 0, z);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, h, 8), bMat); st.position.y = h / 2; p.add(st);
      const lf = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.55, 5), lMat); lf.position.set(0.16, h - 0.2, 0); lf.rotation.z = -0.6; p.add(lf);
      g.add(p); poles.push({ p, i });
    });
    g.userData.animate = (t) => poles.forEach(({ p, i }) => { p.rotation.z = Math.sin(t * 1.9 + i) * 0.07; });
    return shadow(g);
  },

  ranjang_tua() {
    const g = new THREE.Group();
    const iron = matStd(0x4E423E, { metalness: 0.55, roughness: 0.65 });
    const mat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.24, 1.95), matStd(0xB8B5A8, { roughness: 0.92 })); mat.position.y = 0.62; g.add(mat);
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.14, 0.36), matStd(0xD8D4C8)); pil.position.set(0, 0.8, -0.68); g.add(pil);
    for (const [x, z] of [[-0.56, -0.96], [0.56, -0.96], [-0.56, 0.96], [0.56, 0.96]]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, z < 0 ? 1.35 : 0.95, 8), iron); post.position.set(x, z < 0 ? 0.675 : 0.475, z); g.add(post);
    }
    const headBar = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.06), iron); headBar.position.set(0, 1.25, -0.96); g.add(headBar);
    return shadow(g);
  },

  lemari_antik() {
    const g = new THREE.Group();
    const wMat = matStd(0xffffff, { map: texWood(118, '#5E3B22', '#351F10', 6) });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.95, 0.62), wMat); body.position.set(0, 0.98, -0.05); g.add(body);
    const darkIn = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.72), matStd(0x06070A)); darkIn.position.set(0, 0.98, 0.265); g.add(darkIn);
    // mata misterius mengintip dari dalam celah lemari!
    const eyeMat = matStd(0xFFF59D, { emissive: 0xFFEA00, emissiveIntensity: 3.0 });
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eyeMat); e1.position.set(0.08, 1.35, 0.27);
    const e2 = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eyeMat); e2.position.set(0.24, 1.35, 0.27);
    g.add(e1, e2);
    const dL = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1.78, 0.06), wMat); dL.position.set(-0.28, 0.98, 0.3); g.add(dL);
    const hinge = new THREE.Group(); hinge.position.set(0.54, 0, 0.28);
    const dR = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1.78, 0.06), wMat); dR.position.set(-0.26, 0.98, 0); hinge.add(dR);
    hinge.rotation.y = -0.58; g.add(hinge);
    g.userData.animate = (t) => { hinge.rotation.y = -0.45 - Math.sin(t * 1.4) * 0.22; };
    return shadow(g);
  },

  jam_bandul() {
    const g = new THREE.Group();
    const wMat = matStd(0xffffff, { map: texWood(120, '#5A351E', '#331C0F', 5) });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.15, 0.45), wMat); body.position.y = 1.075; g.add(body);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.38, 4), wMat); crown.rotation.y = Math.PI / 4; crown.position.y = 2.34; g.add(crown);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.24, 18), matStd(0xF5EFE0)); face.position.set(0, 1.75, 0.235); g.add(face);
    const h1 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.02), matStd(0x111111)); h1.position.set(0, 1.81, 0.25); g.add(h1);
    const pendBox = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 1.05), matStd(0x18120E)); pendBox.position.set(0, 0.85, 0.232); g.add(pendBox);
    const piv = new THREE.Group(); piv.position.set(0, 1.32, 0.245);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.78, 6), matStd(0xD4AF37, { metalness: 0.8 })); rod.position.y = -0.39; piv.add(rod);
    const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 14), matStd(0xE8C547, { metalness: 0.85 })); bob.rotation.x = Math.PI / 2; bob.position.y = -0.78; piv.add(bob);
    g.add(piv);
    g.userData.animate = (t) => { piv.rotation.z = Math.sin(t * 2.2) * 0.22; };
    return shadow(g);
  },

  tugu_desa(opts = {}) {
    const g = new THREE.Group();
    const stMat = matStd(0xffffff, { map: texBrick(122, '#73766E', '#484B44', 3, 6, [1, 2]), roughness: 0.92 });
    for (const sx of [-0.72, 0.72]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.95, 0.42), stMat); pil.position.set(sx, 0.975, 0); g.add(pil);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.34, 4), matStd(0x52564E)); cap.rotation.y = Math.PI / 4; cap.position.set(sx, 2.12, 0); g.add(cap);
    }
    const arch = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.38, 0.34), stMat); arch.position.y = 1.92; g.add(arch);
    const txt = opts.text || (opts.lang === 'en' ? 'OLD TOWN' : 'DESA TUA');
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 0.3), matStd(0xffffff, { map: texSign(txt, '#262B28', '#E0E4D8', '#8C948A') })); sign.position.set(0, 1.92, 0.18); g.add(sign);
    return shadow(g);
  },

  topeng_barong() {
    const g = new THREE.Group();
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.36, 10), matStd(0x3E2723)); stand.position.y = 0.18; g.add(stand);
    const mask = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 12), matStd(0x9C2B20, { flatShading: true, roughness: 0.65 })); mask.scale.set(1.05, 1.15, 0.55); mask.position.y = 0.85; g.add(mask);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.55, 6), matStd(0xD4AF37, { metalness: 0.7 })); crown.position.y = 1.48; g.add(crown);
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), matStd(0xFFF176, { emissive: 0xFF9100, emissiveIntensity: 2.5 })); eye.position.set(s * 0.18, 0.94, 0.22); g.add(eye);
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 6), matStd(0xFFFDF5)); fang.rotation.x = Math.PI; fang.position.set(s * 0.16, 0.58, 0.24); g.add(fang);
    }
    return shadow(g);
  },

  tikar_gayung() {
    const g = new THREE.Group();
    const mat = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.35, 14), matStd(0xC2A265, { roughness: 0.9 }));
    mat.rotation.z = Math.PI / 2; mat.position.set(-0.1, 0.18, -0.12); g.add(mat);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.32, 14), matStd(0xC62828, { roughness: 0.45 })); cup.position.set(0.32, 0.16, 0.34); g.add(cup);
    const handle = new THREE.BoxGeometry(0.46, 0.06, 0.07);
    const hm = new THREE.Mesh(handle, matStd(0xC62828)); hm.position.set(0.68, 0.24, 0.34); g.add(hm);
    return shadow(g);
  },

  // ===== 8 PROPERTI TKP LOKAL & HOROR INDONESIA =====
  motor_ojol() {
    const g = new THREE.Group();
    const grn = matStd(0x00C853, { roughness: 0.35, metalness: 0.2 });
    const blk = matStd(0x1E2228, { roughness: 0.55 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.42, 0.48), grn); body.position.set(0, 0.54, 0); g.add(body);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.14, 0.42), blk); seat.position.set(-0.18, 0.8, 0); g.add(seat);
    const front = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.88, 0.44), grn); front.position.set(0.56, 0.82, 0); front.rotation.z = 0.22; g.add(front);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 8), blk); bar.rotation.x = Math.PI / 2; bar.position.set(0.46, 1.24, 0); g.add(bar);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), matStd(0xFFFDE7, { emissive: 0xFFF59D, emissiveIntensity: 2.6 })); lamp.position.set(0.72, 0.96, 0); g.add(lamp);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.42, 0.46), matStd(0x00A844)); box.position.set(-0.68, 1.0, 0); g.add(box);
    const wheels = [];
    for (const sx of [-0.52, 0.58]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.14, 14), blk);
      wh.rotation.x = Math.PI / 2; wh.position.set(sx, 0.26, 0); g.add(wh); wheels.push(wh);
    }
    g.userData.animate = (t) => wheels.forEach((w) => { w.rotation.y = t * 6; });
    return shadow(g);
  },

  tumpukan_paket() {
    const g = new THREE.Group();
    const c1 = matStd(0xC69760, { roughness: 0.88 });
    const c2 = matStd(0xB3834E, { roughness: 0.88 });
    const tape = matStd(0xE8CFA3);
    const addBox = (w, h, d, x, y, z, ry, mat) => {
      const b = new THREE.Group(); b.position.set(x, y, z); b.rotation.y = ry;
      b.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat));
      const tp = new THREE.Mesh(new THREE.BoxGeometry(w + 0.01, 0.06, 0.09), tape); tp.position.y = h / 2; b.add(tp);
      const lbl = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.42, h * 0.36), matStd(0xFFFFFF)); lbl.position.set(0, 0, d / 2 + 0.01); b.add(lbl);
      g.add(b);
    };
    addBox(0.66, 0.48, 0.56, -0.22, 0.24, 0, 0.08, c1);
    addBox(0.54, 0.42, 0.48, 0.42, 0.21, 0.06, -0.14, c2);
    addBox(0.48, 0.36, 0.42, 0.05, 0.66, -0.02, 0.22, c1);
    return shadow(g);
  },

  gerobak_warung() {
    const g = new THREE.Group();
    const wMat = matStd(0xffffff, { map: texWood(130, '#96683D', '#634122', 5) });
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 0.72), wMat); base.position.y = 0.425; g.add(base);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.62, 0.64), new THREE.MeshStandardMaterial({ color: 0xE0F7FA, transparent: true, opacity: 0.34, roughness: 0.12 })); glass.position.y = 1.16; g.add(glass);
    // toples kerupuk + termos merah + gelas
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.34, 12), new THREE.MeshStandardMaterial({ color: 0xFFF3C4, transparent: true, opacity: 0.75 })); jar.position.set(-0.42, 1.04, 0); g.add(jar);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 12), matStd(0x1E88E5)); lid.position.set(-0.42, 1.23, 0); g.add(lid);
    const termos = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.42, 12), matStd(0xE53935)); termos.position.set(0.38, 1.08, 0); g.add(termos);
    return shadow(g);
  },

  kasur_kos() {
    const g = new THREE.Group();
    const mat = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.18, 1.85), matStd(0x2B5C8F, { roughness: 0.9 })); mat.position.set(-0.18, 0.09, 0); g.add(mat);
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.36), matStd(0xECEFF1)); pil.position.set(-0.18, 0.24, -0.64); g.add(pil);
    // kipas angin kecil berputar di samping kasur
    const fan = new THREE.Group(); fan.position.set(0.68, 0, -0.45);
    fan.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.06, 12), matStd(0xCFD8DC)));
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.45, 8), matStd(0xB0BEC5)); st.position.y = 0.24; fan.add(st);
    const cage = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 8, 16), matStd(0x90A4AE)); cage.position.y = 0.56; fan.add(cage);
    const blades = new THREE.Group(); blades.position.set(0, 0.56, 0.02);
    for (let i = 0; i < 3; i++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.02), matStd(0x29B6F6));
      bl.rotation.z = (i / 3) * Math.PI * 2; bl.position.set(-Math.sin(bl.rotation.z) * 0.1, Math.cos(bl.rotation.z) * 0.1, 0); blades.add(bl);
    }
    fan.add(blades); g.add(fan);
    g.userData.animate = (t) => { blades.rotation.z = t * 18; };
    return shadow(g);
  },

  tiang_listrik() {
    const g = new THREE.Group();
    const conc = matStd(0x8A9094, { roughness: 0.9 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 2.5, 10), conc); pole.position.y = 1.25; g.add(pole);
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.07, 0.07), matStd(0x455A64)); cross.position.y = 2.28; g.add(cross);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.05), matStd(0x37474F)); arm.position.set(0.32, 2.02, 0); g.add(arm);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), matStd(0xFFF59D, { emissive: 0xFFB74D, emissiveIntensity: 2.8 })); lamp.position.set(0.62, 1.94, 0); g.add(lamp);
    const pt = new THREE.PointLight(0xFFC15E, 2.6, 8); pt.position.set(0.62, 1.8, 0); g.add(pt);
    return shadow(g);
  },

  gapura_kuburan() {
    const g = new THREE.Group();
    const iron = matStd(0x25282C, { metalness: 0.7, roughness: 0.55 });
    for (const sx of [-0.95, 0.95]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.1, 0.28), matStd(0x636864, { roughness: 0.92 })); pil.position.set(sx, 1.05, 0); g.add(pil);
    }
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.06, 8, 20, Math.PI), iron); arch.position.y = 1.95; g.add(arch);
    for (let x = -0.7; x <= 0.7; x += 0.22) {
      if (Math.abs(x) < 0.24) continue;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.7, 6), iron); bar.position.set(x, 0.85, 0); g.add(bar);
    }
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.28), matStd(0xffffff, { map: texSign('T.P.U', '#1D201E', '#DCE2D8', '#757B74') })); sign.position.set(0, 2.25, 0.08); g.add(sign);
    return shadow(g);
  },

  bak_mandi_tua() {
    const g = new THREE.Group();
    const tile = matStd(0xffffff, { map: texChecker('#8BA39B', '#667D76', 6, 0.75, [2, 1]), roughness: 0.65 });
    const tub = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.92, 1.05), tile); tub.position.y = 0.46; g.add(tub);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.86), matStd(0x162E2E, { roughness: 0.15, metalness: 0.25 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.93; g.add(water);
    const dip = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.22, 12), matStd(0xC62828)); dip.position.set(0.32, 0.98, 0.24); g.add(dip);
    return shadow(g);
  },

  spanduk_warung(opts = {}) {
    const g = new THREE.Group();
    const wMat = matStd(0x795548);
    for (const sx of [-0.88, 0.88]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 1.9, 8), wMat); p.position.set(sx, 0.95, 0); g.add(p);
    }
    const text = opts.text || (opts.lang === 'en' ? 'NIGHT\nCAFE' : 'WARKOP\n24 JAM');
    const bg = opts.bg || '#F5C400';
    const fg = opts.fg || '#C62828';
    const border = opts.border || '#1B5E20';
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 0.82), matStd(0xffffff, { map: texSign(text, bg, fg, border), side: THREE.DoubleSide }));
    banner.position.set(0, 1.42, 0); g.add(banner);
    return shadow(g);
  },

  // ===== PROPERTI PANTAI, PERAHU & MANCING (INDONESIA) =====
  perahu_nelayan() {
    const g = new THREE.Group();
    const boat = new THREE.Group();
    // lambung perahu jukung khas Indonesia (biru-putih + lis merah)
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.42, 0.92), matStd(0x1E88E5, { roughness: 0.55 }));
    hull.position.y = 0.28; boat.add(hull);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.12, 0.96), matStd(0xFFFFFF));
    stripe.position.y = 0.46; boat.add(stripe);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.07, 0.96), matStd(0xE53935));
    rim.position.y = 0.54; boat.add(rim);
    // haluan & buritan lancip
    const bowMat = matStd(0x1E88E5, { flatShading: true });
    const bow = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.88, 4), bowMat);
    bow.rotation.z = -Math.PI / 2; bow.rotation.x = Math.PI / 4; bow.position.set(1.62, 0.34, 0); boat.add(bow);
    const stern = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.65, 4), bowMat);
    stern.rotation.z = Math.PI / 2; stern.rotation.x = Math.PI / 4; stern.position.set(-1.5, 0.32, 0); boat.add(stern);
    // ruang dek dalam & 2 bangku kayu
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.06, 0.72), matStd(0x6D4C2D));
    deck.position.y = 0.48; boat.add(deck);
    for (const bx of [-0.55, 0.55]) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.07, 0.82), matStd(0x9C6B3B));
      seat.position.set(bx, 0.54, 0); boat.add(seat);
    }
    // cadik bambu kiri-kanan khas perahu nelayan Nusantara
    const bam = matStd(0xC2A25D, { roughness: 0.85 });
    for (const cx of [-0.55, 0.55]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 2.35, 7), bam);
      arm.rotation.x = Math.PI / 2; arm.position.set(cx, 0.48, 0); boat.add(arm);
    }
    for (const sz of [-1.12, 1.12]) {
      const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 2.25, 8), bam);
      fl.rotation.z = Math.PI / 2; fl.position.set(0, 0.16, sz); boat.add(fl);
      for (const cx of [-0.55, 0.55]) {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.36, 6), bam);
        strut.position.set(cx, 0.32, sz); boat.add(strut);
      }
    }
    g.add(boat);
    g.userData.animate = (t) => {
      boat.position.y = Math.sin(t * 2.1) * 0.04;
      boat.rotation.z = Math.sin(t * 1.7) * 0.04;
      boat.rotation.x = Math.cos(t * 1.9) * 0.03;
    };
    return shadow(g);
  },

  joran_pancing() {
    const g = new THREE.Group();
    // ember plastik biru berisi air + ikan kecil
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.36, 14), matStd(0x1E88E5, { roughness: 0.45 }));
    bucket.position.set(-0.32, 0.18, 0.12); g.add(bucket);
    const bWater = new THREE.Mesh(new THREE.CircleGeometry(0.21, 14), matStd(0x4FC3F7, { roughness: 0.15 }));
    bWater.rotation.x = -Math.PI / 2; bWater.position.set(-0.32, 0.34, 0.12); g.add(bWater);
    const fish = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), matStd(0xFF8A65));
    fish.scale.set(1.6, 0.7, 0.6); fish.position.set(-0.32, 0.35, 0.12); g.add(fish);
    // kotak umpan kecil merah
    const tackle = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.24), matStd(0xE53935, { roughness: 0.45 }));
    tackle.position.set(0.32, 0.11, 0.24); g.add(tackle);
    // joran pancing panjang menyandar + senar & pelampung merah-putih
    const rodGroup = new THREE.Group(); rodGroup.position.set(0, 0.05, 0);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.55, 8), matStd(0x3E2723));
    handle.position.set(0, 0.25, 0); handle.rotation.z = -0.58; rodGroup.add(handle);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.028, 1.95, 8), matStd(0xFDD835, { roughness: 0.35 }));
    pole.position.set(0.62, 1.05, 0); pole.rotation.z = -0.62; rodGroup.add(pole);
    const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 12), matStd(0xCFD8DC, { metalness: 0.75 }));
    reel.rotation.x = Math.PI / 2; reel.position.set(0.18, 0.42, 0.05); rodGroup.add(reel);
    const line = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 1.55, 4), matStd(0xFFFFFF));
    line.position.set(1.18, 1.02, 0); rodGroup.add(line);
    const bobber = new THREE.Group(); bobber.position.set(1.18, 0.24, 0);
    const bTop = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), matStd(0xE53935)); bTop.position.y = 0.03;
    const bBot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), matStd(0xFFFFFF)); bBot.position.y = -0.03;
    bobber.add(bTop, bBot); rodGroup.add(bobber);
    g.add(rodGroup);
    g.userData.animate = (t) => {
      const tug = Math.sin(t * 4.5) * 0.06;
      rodGroup.rotation.z = tug * 0.4;
      bobber.position.y = 0.24 + tug;
    };
    return shadow(g);
  },

  // ===== 8 PROPERTI TKP HOROR & THRILLER LUAR NEGERI =====
  pompa_bensin() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.65, 0.56), matStd(0xC62828, { roughness: 0.45 })); body.position.y = 0.825; g.add(body);
    const meter = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.42), matStd(0xFFF8E1, { emissive: 0xFFE082, emissiveIntensity: 0.6 })); meter.position.set(0, 1.25, 0.29); g.add(meter);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), matStd(0xFFFDF5, { emissive: 0xFFF3C4, emissiveIntensity: 1.6 })); globe.position.y = 1.88; g.add(globe);
    const hose = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 8, 16, Math.PI), matStd(0x1A1A1A)); hose.rotation.z = -Math.PI / 2; hose.position.set(0.38, 0.92, 0); g.add(hose);
    return shadow(g);
  },

  kotak_telepon() {
    const g = new THREE.Group();
    const frame = matStd(0xA61C1C, { roughness: 0.45 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.12, 1.05), frame); base.position.y = 0.06; g.add(base);
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.24, 1.12), frame); top.position.y = 2.22; g.add(top);
    for (const [x, z] of [[-0.46, -0.46], [0.46, -0.46], [-0.46, 0.46], [0.46, 0.46]]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.1, 0.09), frame); p.position.set(x, 1.1, z); g.add(p);
    }
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.98, 0.92), new THREE.MeshStandardMaterial({ color: 0xB8E0F0, transparent: true, opacity: 0.28, roughness: 0.1 })); glass.position.y = 1.12; g.add(glass);
    const pt = new THREE.PointLight(0xFFE082, 2.5, 6); pt.position.y = 1.95; g.add(pt);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), matStd(0xFFF9C4, { emissive: 0xFFE082, emissiveIntensity: 3.0 })); bulb.position.y = 2.02; g.add(bulb);
    return shadow(g);
  },

  kapsul_anomali() {
    const g = new THREE.Group();
    const mMat = matStd(0x37474F, { metalness: 0.65, roughness: 0.35 });
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.32, 16), mMat); b.position.y = 0.16; g.add(b);
    const t = b.clone(); t.position.y = 2.18; g.add(t);
    const coreMat = matStd(0x00E676, { emissive: 0x00E676, emissiveIntensity: 1.9, transparent: true, opacity: 0.55 });
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 1.74, 16), coreMat); cyl.position.y = 1.18; g.add(cyl);
    const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 1), matStd(0x1A1A22, { emissive: 0xFF1744, emissiveIntensity: 1.6 })); orb.position.y = 1.18; g.add(orb);
    g.userData.animate = (t0) => { orb.position.y = 1.18 + Math.sin(t0 * 2.5) * 0.18; orb.rotation.y = t0 * 1.5; };
    return shadow(g);
  },

  papan_ouija() {
    const g = new THREE.Group();
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 0.95), matStd(0xffffff, { map: texSign('YES • NO\nA-Z • 0-9', '#D7B98A', '#2B180C', '#4A2C16') }));
    board.position.y = 0.04; g.add(board);
    const plan = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.09, 3), matStd(0x3E2723));
    plan.position.set(0, 0.12, 0.1); g.add(plan);
    g.userData.animate = (t) => { plan.position.x = Math.sin(t * 2.1) * 0.35; plan.position.z = Math.cos(t * 1.5) * 0.2; };
    return shadow(g);
  },

  balon_merah() {
    const g = new THREE.Group();
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.25, 6), matStd(0xECEFF1)); str.position.y = 0.625; g.add(str);
    const bal = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 14), matStd(0xE51C23, { roughness: 0.18, metalness: 0.12, emissive: 0x4A0404, emissiveIntensity: 0.35 }));
    bal.scale.set(0.95, 1.15, 0.95); bal.position.y = 1.68; g.add(bal);
    g.userData.animate = (t) => { g.position.y = Math.sin(t * 2.2) * 0.12; g.rotation.z = Math.sin(t * 1.6) * 0.08; };
    return shadow(g);
  },

  jeruji_penjara() {
    const g = new THREE.Group();
    const iron = matStd(0x37474F, { metalness: 0.78, roughness: 0.4 });
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.12), iron); frameTop.position.y = 2.05; g.add(frameTop);
    const frameBot = frameTop.clone(); frameBot.position.y = 0.06; g.add(frameBot);
    for (let x = -0.68; x <= 0.68; x += 0.226) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.0, 8), iron); bar.position.set(x, 1.05, 0); g.add(bar);
    }
    return shadow(g);
  },

  mesin_arcade_rusak() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.85, 0.85), matStd(0x281B40, { roughness: 0.45 })); body.position.y = 0.925; g.add(body);
    const st = texTvStatic(9);
    const scrMat = new THREE.MeshStandardMaterial({ map: st, emissiveMap: st, emissive: 0xFF4081, emissiveIntensity: 1.6 });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.56), scrMat); scr.position.set(0, 1.32, 0.435); g.add(scr);
    const marq = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.22, 0.12), matStd(0x00E5FF, { emissive: 0x00E5FF, emissiveIntensity: 2.2 })); marq.position.set(0, 1.75, 0.42); g.add(marq);
    g.userData.animate = (t) => { scrMat.emissiveIntensity = 1.2 + Math.sin(t * 28) * 0.5; };
    return shadow(g);
  },

  tanda_bahaya_bio() {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.75, 8), matStd(0x455A64, { metalness: 0.6 })); pole.position.y = 0.88; g.add(pole);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.68, 0.08), matStd(0xffffff, { map: texSign('DANGER\nANOMALY', '#F5C400', '#111111', '#111111') }));
    sign.position.y = 1.38; g.add(sign);
    const beaconMat = matStd(0xFF1744, { emissive: 0xFF1744, emissiveIntensity: 3.0 });
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.22, 12), beaconMat); beacon.position.y = 1.85; g.add(beacon);
    const pt = new THREE.PointLight(0xFF1744, 3.0, 7); pt.position.y = 1.95; g.add(pt);
    g.userData.animate = (t) => { const p = 0.5 + 0.5 * Math.sin(t * 10); beaconMat.emissiveIntensity = 1.2 + p * 2.6; pt.intensity = 1.5 + p * 2.5; };
    return shadow(g);
  },

  // ===== PROPERTI PERAHU LUAR NEGERI =====
  perahu_dayung() {
    const g = new THREE.Group();
    const boat = new THREE.Group();
    const wMat = matStd(0xffffff, { map: texWood(140, '#9E6B3E', '#6B4423', 6) });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.48, 1.15), wMat); hull.position.y = 0.26; boat.add(hull);
    const bow = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.72, 4), wMat);
    bow.rotation.z = -Math.PI / 2; bow.rotation.x = Math.PI / 4; bow.position.set(1.48, 0.3, 0); boat.add(bow);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.12, 0.9), matStd(0x5A3A1E)); inner.position.y = 0.48; boat.add(inner);
    for (const bx of [-0.48, 0.45]) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 1.04), matStd(0xC69362)); bench.position.set(bx, 0.52, 0); boat.add(bench);
    }
    // sepasang dayung kayu
    for (const sz of [-0.62, 0.62]) {
      const oar = new THREE.Group(); oar.position.set(0, 0.54, sz);
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.45, 7), matStd(0xD8B07C));
      shaft.rotation.z = Math.PI / 2; shaft.rotation.y = sz > 0 ? 0.22 : -0.22; oar.add(shaft);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.16), matStd(0xE53935));
      blade.position.set(-0.68, 0, sz > 0 ? 0.15 : -0.15); oar.add(blade);
      boat.add(oar);
    }
    g.add(boat);
    g.userData.animate = (t) => { boat.position.y = Math.sin(t * 2.0) * 0.04; boat.rotation.x = Math.sin(t * 1.8) * 0.035; };
    return shadow(g);
  },

  perahu_motor() {
    const g = new THREE.Group();
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.56, 1.32), matStd(0xF5F7FA, { roughness: 0.25 })); hull.position.y = 0.3; boat.add(hull);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.16, 1.35), matStd(0x1565C0)); stripe.position.y = 0.42; boat.add(stripe);
    const bow = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.92, 4), matStd(0xF5F7FA, { flatShading: true }));
    bow.rotation.z = -Math.PI / 2; bow.rotation.x = Math.PI / 4; bow.position.set(1.78, 0.34, 0); boat.add(bow);
    // kaca depan aerodinamis + kabin kecil + mesin tempel belakang
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.42, 1.02), matStd(0xECEFF1)); cabin.position.set(0.35, 0.74, 0); boat.add(cabin);
    const wind = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.44, 0.96), matStd(0x263238, { roughness: 0.1, metalness: 0.5 }));
    wind.position.set(0.86, 0.78, 0); wind.rotation.z = 0.42; boat.add(wind);
    const motor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.55, 0.34), matStd(0x263238, { metalness: 0.6 }));
    motor.position.set(-1.48, 0.42, 0); boat.add(motor);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.26, 0.96), matStd(0xD32F2F)); seat.position.set(-0.62, 0.68, 0); boat.add(seat);
    g.add(boat);
    g.userData.animate = (t) => { boat.position.y = Math.sin(t * 2.3) * 0.045; boat.rotation.z = Math.sin(t * 1.9) * 0.03; };
    return shadow(g);
  },

  missing_poster(opts = {}) {
    const lang = opts.lang || 'en';
    const g = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.2, 8), matStd(0x4E342E));
    post.position.y = 1.1; g.add(post);
    const title = opts.title || worldText('missingTitle', lang);
    const sub = opts.text || worldText('missingSub', lang);
    const posterMap = texSign(`${title}\n\n[ ? ]\n\n${sub}`, { bg: '#F4EFE0', fg: '#9B111E', border: '#222222', fontSize: 40 });
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.08), matStd(0xffffff, {
      map: posterMap,
      emissive: 0xffffff,
      emissiveMap: posterMap,
      emissiveIntensity: 0.45,
    }));
    board.position.set(0, 1.55, 0.05); g.add(board);
    return shadow(g);
  },

  neon_motel_sign(opts = {}) {
    const lang = opts.lang || 'en';
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.2, 8), matStd(0x37474F, { metalness: 0.5 }));
    pole.position.y = 1.6; g.add(pole);
    const label = opts.text || worldText('motelSign', lang);
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.95, 0.18), matStd(0xffffff, {
      map: texSign(label, { bg: '#150B24', fg: '#FF3D7F', border: '#00E5FF', fontSize: 46 }),
      emissive: 0x330822,
      emissiveIntensity: 0.7,
    }));
    box.position.set(0, 2.65, 0); g.add(box);
    g.userData.animate = (t) => {
      box.material.emissiveIntensity = Math.sin(t * 16) > 0.7 ? 0.2 : 0.9;
    };
    return shadow(g);
  },

  iron_bomb() {
    const g = new THREE.Group();
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 16), matStd(0x1C2026, { metalness: 0.65, roughness: 0.25 }));
    ball.position.y = 0.45; g.add(ball);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.16, 12), matStd(0x37474F, { metalness: 0.7 }));
    neck.position.y = 0.9; g.add(neck);
    const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.35, 8), matStd(0xD7CCC8));
    fuse.position.set(0.06, 1.08, 0); fuse.rotation.z = -0.35; g.add(fuse);
    const spark = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), matStd(0xFFAB00, { emissive: 0xFF6D00, emissiveIntensity: 2.0 }));
    spark.position.set(0.14, 1.24, 0); g.add(spark);
    g.userData.animate = (t) => { spark.scale.setScalar(0.75 + Math.abs(Math.sin(t * 24)) * 0.65); };
    return shadow(g);
  },

  gold_pan() {
    const g = new THREE.Group();
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.34, 0.16, 20), matStd(0x455A64, { metalness: 0.75, roughness: 0.28 }));
    dish.position.y = 0.08; g.add(dish);
    const goldMat = matStd(0xFFD54F, { emissive: 0xFFB300, emissiveIntensity: 0.55, metalness: 0.85, roughness: 0.2 });
    for (const [gx, gz, r] of [[0, 0, 0.1], [-0.14, 0.1, 0.06], [0.16, -0.08, 0.07], [0.06, 0.18, 0.05]]) {
      const nug = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), goldMat);
      nug.position.set(gx, 0.16, gz); g.add(nug);
    }
    return shadow(g);
  },

  newspaper_prop(opts = {}) {
    const g = new THREE.Group();
    const headline = opts.text || 'THE DAILY HERALD\nMILLIONAIRE\nDUE TO-MORROW!';
    const paperMap = texSign(headline, { bg: '#EFE8D4', fg: '#1A1A1A', border: '#333333', fontSize: 34 });
    const page = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.45, 0.04), matStd(0xffffff, {
      map: paperMap,
      emissive: 0xffffff,
      emissiveMap: paperMap,
      emissiveIntensity: 0.3,
    }));
    page.position.y = 1.2; g.add(page);
    return shadow(g);
  },
};

export const PROP_ALIASES_EN = {
  big_button: 'tombol_besar',
  lever: 'tuas',
  gear: 'roda_gigi',
  rocket: 'roket',
  hammer: 'palu',
  wooden_sign: 'papan_nama',
  megaphone: 'megafon',
  spotlight: 'lampu_sorot',
  police_tape: 'pita_polisi',
  evidence_board: 'papan_bukti',
  warning_sign: 'rambu_bahaya',
  gas_pump: 'pompa_bensin',
  phone_booth: 'kotak_telepon',
  ouija_board: 'papan_ouija',
  red_balloon: 'balon_merah',
  prison_bars: 'jeruji_penjara',
  arcade_machine: 'mesin_arcade_rusak',
  biohazard_sign: 'tanda_bahaya_bio',
  campfire: 'api_unggun',
  tombstone: 'nisan',
  coffin: 'keranda',
  creaky_door: 'pintu_berderit',
  rowboat: 'perahu_dayung',
  speedboat: 'perahu_motor',
};

export function createProp(id, opts = {}) {
  const resolvedId = PROP_ALIASES_EN[id] || id;
  const fn = BUILDERS[resolvedId];
  if (!fn) throw new Error(`Properti tidak dikenal: ${id}`);
  const obj = fn(opts);
  obj.name = `prop_${resolvedId}`;
  if (opts.scale) obj.scale.setScalar(opts.scale);
  if (opts.position) obj.position.set(...opts.position);
  if (opts.rotationY) obj.rotation.y = opts.rotationY;
  return obj;
}

export const PROP_IDS = Object.keys(PROP_DEFS);
const INDO_PROP_SET = new Set([
  'nisan', 'keranda', 'sesajen', 'petromaks', 'kursi_goyang', 'kentongan', 'sumur_tua', 'keris_pajangan',
  'kemenyan', 'kain_kafan', 'payung_kuburan', 'lilin_pesugihan', 'kursi_roda_tua', 'gerobak_malam',
  'gamelan_saron', 'gong_jawa', 'pohon_kamboja', 'bambu_kuning', 'ranjang_tua', 'lemari_antik',
  'jam_bandul', 'tugu_desa', 'topeng_barong', 'tikar_gayung',
  'motor_ojol', 'tumpukan_paket', 'gerobak_warung', 'kasur_kos', 'tiang_listrik', 'gapura_kuburan', 'bak_mandi_tua', 'spanduk_warung',
  'perahu_nelayan', 'joran_pancing',
  'papan_nama', 'obor', 'gerobak', 'pintu_berderit',
]);
export const PROP_IDS_INDO = PROP_IDS.filter((id) => PROP_DEFS[id].region === 'indonesia' || INDO_PROP_SET.has(id));
export const PROP_IDS_LUAR = PROP_IDS.filter((id) => !PROP_IDS_INDO.includes(id));
