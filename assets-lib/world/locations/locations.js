// world/locations/locations.js — 14 lokasi 3D stylized (6 umum + 8 horor/thriller)
// Mendukung preset waktu: siang, senja, malam, horor, hujan, ruang, angkasa.
import * as THREE from 'three';
import {
  texGrass, texDirt, texWood, texBrick, texStone, texChecker,
  texMetal, texAsphalt, texPlaster, texCautionStripe, texMonitor, texNeon, texSign,
} from '../textures.js';
import { createProp, makeLowPolyTree } from '../props/props.js';
import { worldText } from '../../tools/i18n.js';

function shadow(obj, cast = true, recv = true) {
  obj.traverse((c) => {
    if (c.isMesh) { c.castShadow = cast; c.receiveShadow = recv; }
  });
  return obj;
}

function matStd(color, opts = {}) {
  const finalColor = opts.map && opts.tint !== true ? 0xffffff : color;
  return new THREE.MeshStandardMaterial({ color: finalColor, roughness: opts.roughness ?? 0.78, metalness: opts.metalness ?? 0.06, ...opts });
}

function makeGround(w, d, mat) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  m.rotation.x = -Math.PI / 2;
  m.receiveShadow = true;
  return m;
}

function makePine(scale = 1, color = 0x1E4234) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.4, 7), matStd(0x3D2618));
  trunk.position.y = 0.7; g.add(trunk);
  const fMat = matStd(color, { flatShading: true, roughness: 0.9 });
  [[1.45, 1.9, 1.35], [1.15, 2.9, 1.25], [0.8, 3.85, 1.1]].forEach(([r, y, h]) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), fMat);
    c.position.y = y; g.add(c);
  });
  g.scale.setScalar(scale);
  return shadow(g);
}

function makeBananaTree(scale = 1, seed = 1) {
  const g = new THREE.Group();
  const tMat = matStd(0x4E5B32, { roughness: 0.85 });
  const lMat = matStd(0x2D5F2E, { roughness: 0.75, side: THREE.DoubleSide });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 2.6, 8), tMat);
  trunk.position.y = 1.3; trunk.rotation.z = ((seed % 3) - 1) * 0.07; g.add(trunk);
  const crown = new THREE.Group(); crown.position.set(((seed % 3) - 1) * 0.14, 2.55, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + seed * 0.4;
    const leafGroup = new THREE.Group(); leafGroup.rotation.y = a;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 1.9), lMat);
    blade.position.set(0, 0.15, 0.92); blade.rotation.x = 0.38;
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.85), lMat);
    tip.position.set(0, -0.35, 2.08); tip.rotation.x = 0.88;
    leafGroup.add(blade, tip);
    crown.add(leafGroup);
  }
  g.add(crown);
  g.scale.setScalar(scale);
  return shadow(g);
}

function makePalmTree(x, z, tilt = 1, scale = 1) {
  const p = new THREE.Group(); p.position.set(x, 0, z);
  for (let i = 0; i < 6; i++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.18 - i * 0.015, 0.22 - i * 0.015, 0.85, 7), matStd(0x8D6240));
    seg.position.set(tilt * i * 0.16, 0.42 + i * 0.78, 0); seg.rotation.z = -tilt * 0.18; p.add(seg);
  }
  const top = new THREE.Group(); top.position.set(tilt * 0.9, 4.9, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 2.2), matStd(0x3DA345));
    frond.position.set(Math.sin(a) * 0.95, 0.15, Math.cos(a) * 0.95); frond.rotation.y = a; frond.rotation.x = 0.4; top.add(frond);
  }
  p.add(top); p.scale.setScalar(scale);
  return shadow(p);
}

export const LOCATION_DEFS = {
  // ===== 6 LOKASI UMUM =====
  lapangan:         { pack: 'umum', name: 'Lapangan Rumput', defaultMood: 'siang' },
  konstruksi:       { pack: 'umum', name: 'Lokasi Konstruksi', defaultMood: 'siang' },
  ruang_kontrol:    { pack: 'umum', name: 'Ruang Kontrol', defaultMood: 'ruang' },
  luar_angkasa:     { pack: 'umum', name: 'Luar Angkasa', defaultMood: 'angkasa' },
  kastil:           { pack: 'umum', name: 'Kastil / Benteng', defaultMood: 'senja' },
  kota:             { pack: 'umum', name: 'Kota Kecil', defaultMood: 'siang' },

  // ===== 8 LOKASI HOROR & THRILLER =====
  joglo_tua:        { pack: 'horor', name: 'Rumah Tua Jawa (Joglo)', defaultMood: 'horor' },
  kuburan:          { pack: 'horor', name: 'Kuburan + Beringin', defaultMood: 'horor' },
  rumah_sakit:      { pack: 'horor', name: 'Rumah Sakit Tua', defaultMood: 'ruang' },
  kebun_pisang:     { pack: 'horor', name: 'Kebun Pisang Malam', defaultMood: 'horor' },
  mansion_gotik:    { pack: 'horor', name: 'Mansion Gotik', defaultMood: 'malam' },
  hutan_kabin:      { pack: 'horor', name: 'Hutan Berkabut + Kabin', defaultMood: 'horor' },
  gang_neon:        { pack: 'horor', name: 'Gang Kota Malam', defaultMood: 'hujan' },
  ruang_interogasi: { pack: 'horor', name: 'Ruang Interogasi', defaultMood: 'ruang' },

  // ===== TAMBAHAN 4 LOKASI UMUM =====
  dapur:            { pack: 'umum', name: 'Dapur Restoran', defaultMood: 'ruang' },
  lab_sains:        { pack: 'umum', name: 'Laboratorium Sains', defaultMood: 'ruang' },
  pantai_pulau:     { pack: 'umum', name: 'Pantai & Dermaga', defaultMood: 'siang' },
  panggung_teater:  { pack: 'umum', name: 'Panggung Teater', defaultMood: 'ruang' },

  // ===== TAMBAHAN 6 LOKASI HOROR / THRILLER =====
  pos_ronda:        { pack: 'horor', name: 'Pos Ronda Malam', defaultMood: 'horor' },
  sekolah_tua:      { pack: 'horor', name: 'Kelas Sekolah Tua', defaultMood: 'horor' },
  stasiun_bawah:    { pack: 'horor', name: 'Stasiun Bawah Tanah', defaultMood: 'ruang' },
  motel_malam:      { pack: 'horor', name: 'Motel Pinggir Jalan', defaultMood: 'malam' },
  loteng_gelap:     { pack: 'horor', name: 'Loteng Tua Gelap', defaultMood: 'horor' },
  ladang_jagung:    { pack: 'horor', name: 'Ladang Jagung Malam', defaultMood: 'horor' },

  // ===== TAMBAHAN 5 LOKASI TKP INDONESIA =====
  gang_kampung:     { pack: 'horor', region: 'indonesia', name: 'Gang Kampung Malam', defaultMood: 'horor' },
  kosan_malam:      { pack: 'horor', region: 'indonesia', name: 'Lorong Kosan Malam', defaultMood: 'ruang' },
  warung_malam:     { pack: 'umum',  region: 'indonesia', name: 'Warkop Pinggir Jalan', defaultMood: 'malam' },
  jembatan_angker:  { pack: 'horor', region: 'indonesia', name: 'Jembatan Tua Angker', defaultMood: 'horor' },
  jalan_desa_gelap: { pack: 'horor', region: 'indonesia', name: 'Jalan Desa Sepi Malam', defaultMood: 'horor' },

  // ===== TAMBAHAN 5 LOKASI TKP HOROR / THRILLER LUAR NEGERI =====
  mercusuar_badai:  { pack: 'horor', region: 'luar_negeri', name: 'Mercusuar Badai', defaultMood: 'hujan' },
  lab_bawah_tanah:  { pack: 'horor', region: 'luar_negeri', name: 'Lab Anomali Bawah Tanah', defaultMood: 'ruang' },
  backrooms:        { pack: 'horor', region: 'luar_negeri', name: 'Backrooms (Lorong Kuning)', defaultMood: 'ruang' },
  sirkus_angker:    { pack: 'horor', region: 'luar_negeri', name: 'Sirkus Terbengkalai', defaultMood: 'horor' },
  pom_bensin_gurun: { pack: 'horor', region: 'luar_negeri', name: 'Pom Bensin Gurun Malam', defaultMood: 'malam' },

  // ===== +12 LOKASI TKP INDONESIA SESUAI KARAKTER =====
  jalan_raya_malam:  { pack: 'umum',  region: 'indonesia', name: 'Jalan Raya Kota Malam', defaultMood: 'malam' },
  jalan_tol_sepi:    { pack: 'horor', region: 'indonesia', name: 'Jalan Tol Sepi Malam', defaultMood: 'horor' },
  komplek_perumahan: { pack: 'umum',  region: 'indonesia', name: 'Gerbang Komplek Malam', defaultMood: 'malam' },
  kamar_kos:         { pack: 'horor', region: 'indonesia', name: 'Dalam Kamar Kos', defaultMood: 'ruang' },
  kamar_mandi_tua:   { pack: 'horor', region: 'indonesia', name: 'Kamar Mandi Tua', defaultMood: 'ruang' },
  bengkel_motor:     { pack: 'umum',  region: 'indonesia', name: 'Bengkel Motor', defaultMood: 'siang' },
  warnet_malam:      { pack: 'umum',  region: 'indonesia', name: 'Dalam Warnet Malam', defaultMood: 'ruang' },
  gunung_pendakian:  { pack: 'horor', region: 'indonesia', name: 'Pos Pendakian Gunung', defaultMood: 'horor' },
  pantai_selatan:    { pack: 'horor', region: 'indonesia', name: 'Tebing Pantai Selatan', defaultMood: 'horor' },
  pendopo_penari:    { pack: 'horor', region: 'indonesia', name: 'Pendopo Desa Penari', defaultMood: 'horor' },
  sumur_angker:      { pack: 'horor', region: 'indonesia', name: 'Sumur Tua Angker', defaultMood: 'horor' },
  pasar_malam_sepi:  { pack: 'horor', region: 'indonesia', name: 'Pasar Kosong Malam', defaultMood: 'horor' },

  // ===== +10 LOKASI TKP LUAR NEGERI SESUAI KARAKTER =====
  kapal_hantu:         { pack: 'horor', region: 'luar_negeri', name: 'Dek Kapal Hantu', defaultMood: 'horor' },
  gereja_tua:          { pack: 'horor', region: 'luar_negeri', name: 'Gereja Gotik Tua', defaultMood: 'malam' },
  hutan_salju_wendigo: { pack: 'horor', region: 'luar_negeri', name: 'Hutan Salju Wendigo', defaultMood: 'malam' },
  ruang_isolasi:       { pack: 'horor', region: 'luar_negeri', name: 'Ruang Isolasi / Penjara', defaultMood: 'ruang' },
  ruang_sekte:         { pack: 'horor', region: 'luar_negeri', name: 'Aula Ritual Sekte', defaultMood: 'horor' },
  dalam_lift:          { pack: 'horor', region: 'luar_negeri', name: 'Dalam Lift Tua', defaultMood: 'ruang' },
  gerbong_kereta:      { pack: 'horor', region: 'luar_negeri', name: 'Gerbong Kereta Malam', defaultMood: 'ruang' },
  ruang_kantor_malam:  { pack: 'umum',  region: 'luar_negeri', name: 'Kantor Detektif / 911', defaultMood: 'ruang' },
  kastil_drakula:      { pack: 'horor', region: 'luar_negeri', name: 'Ruang Tahta Vampir', defaultMood: 'malam' },
  jalanan_hutan_malam: { pack: 'horor', region: 'luar_negeri', name: 'Jalan Hutan Berkabut', defaultMood: 'horor' },

  // ===== +10 TKP UMUM INDONESIA (TERMASUK PANTAI & PERAHU) =====
  sawah_desa:         { pack: 'umum', region: 'indonesia', name: 'Persawahan & Saung', defaultMood: 'siang' },
  minimarket:         { pack: 'umum', region: 'indonesia', name: 'Depan Minimarket', defaultMood: 'siang' },
  halaman_sekolah:    { pack: 'umum', region: 'indonesia', name: 'Halaman Sekolah', defaultMood: 'siang' },
  stasiun_krl:        { pack: 'umum', region: 'indonesia', name: 'Peron Stasiun Kereta', defaultMood: 'siang' },
  pasar_pagi:         { pack: 'umum', region: 'indonesia', name: 'Pasar Tradisional Siang', defaultMood: 'siang' },
  taman_alun:         { pack: 'umum', region: 'indonesia', name: 'Alun-alun / Taman Kota', defaultMood: 'siang' },
  ruang_tamu_indo:    { pack: 'umum', region: 'indonesia', name: 'Ruang Tamu Rumah', defaultMood: 'ruang' },
  kafe_kopi:          { pack: 'umum', region: 'indonesia', name: 'Kedai Kopi / Kafe', defaultMood: 'ruang' },
  pantai_perahu:      { pack: 'umum', region: 'indonesia', name: 'Pantai Nelayan & Perahu', defaultMood: 'siang' },
  perahu_tengah_laut: { pack: 'umum', region: 'indonesia', name: 'Di Atas Perahu Mancing', defaultMood: 'senja' },

  // ===== +10 TKP UMUM LUAR NEGERI (TERMASUK DERMAGA & PERAHU) =====
  diner_amerika:    { pack: 'umum', region: 'luar_negeri', name: 'Diner Retro Amerika', defaultMood: 'ruang' },
  supermarket:      { pack: 'umum', region: 'luar_negeri', name: 'Lorong Supermarket', defaultMood: 'ruang' },
  bandara_gate:     { pack: 'umum', region: 'luar_negeri', name: 'Terminal Bandara', defaultMood: 'siang' },
  perpustakaan:     { pack: 'umum', region: 'luar_negeri', name: 'Perpustakaan Klasik', defaultMood: 'ruang' },
  taman_hiburan:    { pack: 'umum', region: 'luar_negeri', name: 'Taman Hiburan / Karnaval', defaultMood: 'siang' },
  pabrik_mesin:     { pack: 'umum', region: 'luar_negeri', name: 'Pabrik & Ban Berjalan', defaultMood: 'ruang' },
  museum_sejarah:   { pack: 'umum', region: 'luar_negeri', name: 'Aula Museum Sejarah', defaultMood: 'ruang' },
  stadion_olahraga: { pack: 'umum', region: 'luar_negeri', name: 'Stadion Olahraga', defaultMood: 'siang' },
  dermaga_pancing:  { pack: 'umum', region: 'luar_negeri', name: 'Dermaga Danau & Perahu', defaultMood: 'siang' },
  teluk_yacht:      { pack: 'umum', region: 'luar_negeri', name: 'Pantai Tropis & Perahu Motor', defaultMood: 'siang' },
  // +2 LOKASI MODE BAHASA INGGRIS (US/EN)
  ranger_tower:     { pack: 'horor', region: 'luar_negeri', name: 'Forest Ranger Lookout Tower', defaultMood: 'horor' },
  campground_night: { pack: 'horor', region: 'luar_negeri', name: 'Midnight Pine Campground', defaultMood: 'malam' },
  // +2 LOKASI SEJARAH & WESTERN (Gaya Storytelling Edukasi)
  war_camp_night:   { pack: 'umum', region: 'luar_negeri', name: 'Samurai Night War Camp', defaultMood: 'malam' },
  gold_mine:        { pack: 'umum', region: 'luar_negeri', name: 'Gold Mine Tunnel', defaultMood: 'ruang' },
};

const BUILDERS = {
  // 1. LAPANGAN RUMPUT
  lapangan() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texGrass(1, '#52A845', '#3E8A36', [12, 12]), roughness: 0.9 })));
    // jalan setapak tanah
    const path = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 26), matStd(0xffffff, { map: texDirt(2, '#C7A06E', '#A88252', [1, 7]) }));
    path.rotation.x = -Math.PI / 2; path.position.y = 0.015; path.receiveShadow = true; g.add(path);
    // bukit low-poly belakang
    const hillMat = matStd(0x459440, { flatShading: true, roughness: 0.92 });
    [[-16, -2.2, -22, 11, 5.5, 8], [14, -2.5, -24, 13, 6.2, 9], [0, -3.5, -30, 18, 7.5, 10]].forEach(([x, y, z, sx, sy, sz]) => {
      const h = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), hillMat);
      h.position.set(x, y, z); h.scale.set(sx, sy, sz); h.receiveShadow = true; g.add(h);
    });
    // pagar kayu putih
    const fenceMat = matStd(0xF2EDE2, { roughness: 0.7 });
    for (let x = -11; x <= 11; x += 2.2) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.05, 0.16), fenceMat);
      post.position.set(x, 0.52, -7.2); g.add(shadow(post));
    }
    for (const ry of [0.35, 0.75]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(22.4, 0.1, 0.07), fenceMat);
      rail.position.set(0, ry, -7.2); g.add(shadow(rail));
    }
    // pohon & semak
    [[-6.5, -5.2, 1.35, 0x3C9A42], [-9.2, -9.5, 1.6, 0x2F8536], [6.8, -5.8, 1.4, 0x45A847], [9.8, -10.5, 1.7, 0x358E3B], [3.6, -11, 1.25, 0x4BB24E]].forEach(([x, z, sc, c]) => {
      const t = makeLowPolyTree(sc, c); t.position.set(x, 0, z); g.add(t);
    });
    // bunga kecil warna-warni
    const fColors = [0xFFD54F, 0xFF7043, 0xFFF176, 0xF06292];
    for (let i = 0; i < 24; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const fx = side * (2.3 + ((i * 1.7) % 6.5));
      const fz = -5.5 + ((i * 1.3) % 9.5);
      const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), matStd(fColors[i % 4]));
      fl.position.set(fx, 0.1, fz); g.add(fl);
    }
    return { group: g, anims, camera: { pos: [0, 3.2, 9.5], target: [0, 1.5, -2] } };
  },

  // 2. LOKASI KONSTRUKSI
  konstruksi() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texDirt(4, '#A88255', '#87643D', [10, 10]) })));
    // alas beton tengah
    const slab = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.16, 7.5), matStd(0x9EA5AB, { roughness: 0.9 }));
    slab.position.set(0, 0.08, -1); g.add(shadow(slab, false, true));
    // rangka bangunan & perancah belakang
    const steelMat = matStd(0x607D8B, { metalness: 0.55, roughness: 0.45 });
    const wallMat = matStd(0xffffff, { map: texBrick(10, '#B8513E', '#CFC4B8', 4, 6, [3, 2]) });
    const halfWall = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.8, 0.45), wallMat);
    halfWall.position.set(-1.5, 1.4, -5.6); g.add(shadow(halfWall));
    for (const sx of [-4.8, -1.5, 1.8, 4.6]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, 5.2, 0.28), steelMat);
      col.position.set(sx, 2.6, -5.6); g.add(shadow(col));
    }
    for (const sy of [2.6, 4.9]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.24, 0.26), matStd(0xE65100, { metalness: 0.4 }));
      beam.position.set(-0.1, sy, -5.6); g.add(shadow(beam));
    }
    // crane besar di kanan belakang
    const crane = createProp('crane', { scale: 2.8, position: [5.4, 0, -7.8], rotationY: -0.6 });
    g.add(crane); if (crane.userData.animate) anims.push(crane.userData.animate);
    // tumpukan bata, gerobak, barikade, kerucut
    g.add(createProp('batu_bata', { scale: 1.25, position: [-3.5, 0.16, -2.5] }));
    g.add(createProp('gerobak', { scale: 1.05, position: [3.4, 0.16, -1.8], rotationY: -2.4 }));
    const barrier = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.42, 0.12), matStd(0xffffff, { map: texCautionStripe([4, 1]) }));
    barrier.position.set(-3.8, 0.65, 1.5); barrier.rotation.y = 0.28; g.add(shadow(barrier));
    for (const [cx, cz] of [[3.2, 1.4], [4.1, 0.6], [-2.2, 1.9]]) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.68, 10), matStd(0xFF6D00, { roughness: 0.4 }));
      cone.position.set(cx, 0.34, cz); g.add(shadow(cone));
    }
    return { group: g, anims, camera: { pos: [0.6, 3.2, 9.2], target: [0, 1.8, -2.5] } };
  },

  // 3. RUANG KONTROL
  ruang_kontrol() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(24, 24, matStd(0xffffff, { map: texChecker('#303B48', '#252E38', 8, 0, [6, 6]), roughness: 0.45, metalness: 0.2 })));
    // dinding melingkar / panel logam
    const wallMat = matStd(0x3B4756, { map: texMetal(5, '#3E4B5B', [4, 2]), metalness: 0.35, roughness: 0.5 });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(16, 7, 0.5), wallMat); backWall.position.set(0, 3.5, -6.5); g.add(shadow(backWall, false, true));
    for (const sx of [-7.8, 7.8]) {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(0.5, 7, 16), wallMat); sw.position.set(sx, 3.5, 0); g.add(shadow(sw, false, true));
    }
    // layar raksasa dinding belakang
    const bigTex = texMonitor({ title: 'ORBITAL TELEMETRY', status: 'GO / NO GO', accent: '#00E5FF', bg: '#051522' });
    const bigScr = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.1), new THREE.MeshStandardMaterial({ map: bigTex, emissiveMap: bigTex, emissive: 0xffffff, emissiveIntensity: 0.9 }));
    bigScr.position.set(0, 3.8, -6.2); g.add(bigScr);
    // strip lampu neon plafon & dinding
    const stripMat = matStd(0x80E5FF, { emissive: 0x00C8FF, emissiveIntensity: 2.2 });
    for (const sx of [-4.6, 4.6]) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.16, 5.2, 0.16), stripMat); st.position.set(sx, 3.2, -6.15); g.add(st);
    }
    // meja konsol & monitor
    const desk = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.0, 1.5), matStd(0x27313C, { metalness: 0.45 }));
    desk.position.set(0, 0.5, -3.5); g.add(shadow(desk));
    const m1 = createProp('monitor', { position: [-2.1, 1.0, -3.6], rotationY: 0.25, title: 'FUEL SYS', status: '98%', accent: '#2BFF88' });
    const m2 = createProp('monitor', { position: [2.1, 1.0, -3.6], rotationY: -0.25, title: 'ALERT', status: 'READY', accent: '#FFB300' });
    const btn = createProp('tombol_besar', { scale: 0.85, position: [0, 0, -1.6] });
    const lev = createProp('tuas', { scale: 0.72, position: [0, 1.0, -3.4] });
    g.add(m1, m2, btn, lev);
    [m1, m2, btn, lev].forEach((p) => p.userData.animate && anims.push(p.userData.animate));
    // lampu aksen ruang kontrol
    const cyanPt = new THREE.PointLight(0x29B6F6, 3.0, 14); cyanPt.position.set(0, 4.8, -3.5); g.add(cyanPt);
    return { group: g, anims, camera: { pos: [0, 2.8, 6.2], target: [0, 2.0, -3.5] } };
  },

  // 4. LUAR ANGKASA
  luar_angkasa() {
    const g = new THREE.Group();
    const anims = [];
    // permukaan bulan berkawah
    const moonMat = matStd(0x7C8492, { map: texDirt(14, '#7E8594', '#5A606E', [8, 8]), roughness: 0.92, flatShading: true });
    g.add(makeGround(70, 70, moonMat));
    // kawah cincin
    [[-4.5, -3.2, 1.8], [5.2, -5.0, 2.3], [-1.5, -9.5, 2.8], [7.5, -1.2, 1.4]].forEach(([x, z, r]) => {
      const cr = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.18, 7, 16), moonMat);
      cr.rotation.x = Math.PI / 2; cr.position.set(x, 0.08, z); g.add(shadow(cr));
    });
    // planet bercincin besar di langit
    const planet = new THREE.Group(); planet.position.set(-10, 11, -28);
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(5.2, 24, 20), matStd(0xE09B5A, { roughness: 0.6, emissive: 0x3A1E08, emissiveIntensity: 0.35 }));
    const ring = new THREE.Mesh(new THREE.RingGeometry(6.8, 9.8, 36), new THREE.MeshBasicMaterial({ color: 0xF5D29B, side: THREE.DoubleSide, transparent: true, opacity: 0.78 }));
    ring.rotation.x = Math.PI * 0.42; ring.rotation.y = 0.28;
    planet.add(sphere, ring); g.add(planet);
    // bumi biru kecil di kanan
    const earth = new THREE.Mesh(new THREE.SphereGeometry(2.6, 20, 16), matStd(0x2E86DE, { emissive: 0x154A8A, emissiveIntensity: 0.5 }));
    earth.position.set(13, 12, -32); g.add(earth);
    // roket & landasan bercahaya
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.9, 0.25, 16), matStd(0x3B4452, { metalness: 0.5 }));
    pad.position.set(3.2, 0.12, -4.6); g.add(shadow(pad));
    const rocket = createProp('roket', { scale: 1.9, position: [3.2, 0.26, -4.6] });
    g.add(rocket); if (rocket.userData.animate) anims.push(rocket.userData.animate);
    // batu asteroid melayang
    const rocks = [];
    [[-6.5, 4.5, -10, 0.8], [7.2, 5.8, -12, 0.65], [-2.5, 7.2, -14, 0.5]].forEach(([x, y, z, r], i) => {
      const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), matStd(0x646A76, { flatShading: true }));
      rk.position.set(x, y, z); g.add(rk); rocks.push({ rk, y, i });
    });
    anims.push((t) => {
      planet.rotation.y = t * 0.08;
      rocks.forEach(({ rk, y, i }) => { rk.position.y = y + Math.sin(t + i * 2) * 0.4; rk.rotation.y = t * 0.4 + i; });
    });
    return { group: g, anims, camera: { pos: [-0.5, 2.6, 8.8], target: [0.5, 2.2, -4] } };
  },

  // 5. KASTIL / BENTENG
  kastil() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texStone(15, '#767980', [12, 12]) })));
    const stMat = matStd(0xffffff, { map: texStone(16, '#8B8E94', [4, 3]), roughness: 0.88 });
    // dinding benteng belakang
    const wall = new THREE.Mesh(new THREE.BoxGeometry(16, 5.2, 1.4), stMat); wall.position.set(0, 2.6, -7.2); g.add(shadow(wall));
    // gerbang kayu besar
    const gate = new THREE.Mesh(new THREE.BoxGeometry(3.0, 3.4, 1.55), matStd(0x4E321D, { map: texWood(17, '#4E321D', '#2D1B0F', 5) }));
    gate.position.set(0, 1.7, -7.15); g.add(shadow(gate));
    // menara kembar kiri & kanan
    for (const sx of [-6.8, 6.8]) {
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, 7.6, 12), stMat); tw.position.set(sx, 3.8, -6.8); g.add(shadow(tw));
      const roof = new THREE.Mesh(new THREE.ConeGeometry(2.15, 2.8, 12), matStd(0x8C2323, { flatShading: true })); roof.position.set(sx, 9.0, -6.8); g.add(shadow(roof));
    }
    // merlon / gigi benteng
    for (let x = -5.0; x <= 5.0; x += 1.4) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.85, 1.5), stMat); m.position.set(x, 5.55, -7.2); g.add(shadow(m));
    }
    // panji merah berkibar
    const banners = [];
    for (const sx of [-3.4, 3.4]) {
      const b = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 2.5), matStd(0xB71C1C, { side: THREE.DoubleSide }));
      b.position.set(sx, 3.4, -6.42); g.add(b); banners.push(b);
      const ob = createProp('obor', { position: [sx * 0.72, 0, -5.8], scale: 1.2 });
      g.add(ob); if (ob.userData.animate) anims.push(ob.userData.animate);
    }
    g.add(createProp('meriam', { position: [4.2, 0, -2.6], rotationY: -2.5, scale: 1.15 }));
    anims.push((t) => banners.forEach((b, i) => { b.rotation.x = Math.sin(t * 3 + i) * 0.08; }));
    return { group: g, anims, camera: { pos: [0, 3.1, 9.2], target: [0, 2.4, -4.5] } };
  },

  // 6. KOTA KECIL
  kota() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texAsphalt(20, false, [8, 8]), roughness: 0.88 })));
    // marka jalan putih
    for (let x = -12; x <= 12; x += 3.2) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.24), matStd(0xF5F5F5));
      dash.rotation.x = -Math.PI / 2; dash.position.set(x, 0.02, 0.5); g.add(dash);
    }
    // trotoar belakang
    const walk = new THREE.Mesh(new THREE.BoxGeometry(36, 0.22, 5.5), matStd(0xB6BDC4, { roughness: 0.85 }));
    walk.position.set(0, 0.11, -5.2); g.add(shadow(walk, false, true));
    // deretan rumah / ruko warna-warni stylized
    const houses = [
      [-8.5, 4.4, 3.8, 0xE57373, 0xB71C1C],
      [-4.2, 5.6, 3.8, 0xFFD54F, 0xD84315],
      [0.1, 4.8, 3.6, 0x64B5F6, 0x1565C0],
      [4.3, 6.2, 3.8, 0x81C784, 0x2E7D32],
      [8.6, 4.6, 3.8, 0xBA68C8, 0x6A1B9A],
    ];
    houses.forEach(([x, h, w, col, roofCol]) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 3.6), matStd(col));
      b.position.set(x, h / 2 + 0.22, -7.8); g.add(shadow(b));
      const rf = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.36, 3.9), matStd(roofCol));
      rf.position.set(x, h + 0.38, -7.8); g.add(shadow(rf));
      // jendela
      const winMat = matStd(0xFFF3C4, { emissive: 0xFFE082, emissiveIntensity: 0.55 });
      for (const wx of [-w * 0.26, w * 0.26]) for (let wy = 1.6; wy < h - 0.6; wy += 1.45) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.85), winMat);
        win.position.set(x + wx, wy + 0.22, -5.98); g.add(win);
      }
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.5, 0.1), matStd(0x4E342E));
      door.position.set(x, 0.96, -5.98); g.add(door);
    });
    // lampu jalan & pohon tepi jalan
    for (const sx of [-6.4, 2.2, 6.6]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.6, 8), matStd(0x2D343C, { metalness: 0.6 }));
      pole.position.set(sx, 2.0, -3.2); g.add(shadow(pole));
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), matStd(0xFFF8E1, { emissive: 0xFFE082, emissiveIntensity: 1.6 }));
      bulb.position.set(sx, 3.85, -3.2); g.add(bulb);
    }
    const tr = makeLowPolyTree(1.05, 0x43A047); tr.position.set(-2.1, 0.22, -3.5); g.add(tr);
    return { group: g, anims, camera: { pos: [0, 3.1, 9.0], target: [0, 2.2, -4.5] } };
  },

  // 7. RUMAH TUA JAWA (JOGLO)
  joglo_tua() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texDirt(25, '#3E382D', '#28231C', [10, 10]) })));
    const teak = matStd(0x3B2518, { map: texWood(26, '#3B2518', '#21130B', 5) });
    const tileRoof = matStd(0x5A2E20, { roughness: 0.88, flatShading: true });
    // lantai pendopo naik
    const floor = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.5, 7.2), matStd(0xffffff, { map: texChecker('#5E5346', '#463E34', 8, 0.7, [3, 2]) }));
    floor.position.set(0, 0.25, -5.2); g.add(shadow(floor));
    // tangga depan
    const step = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.25, 0.9), matStd(0x52493E)); step.position.set(0, 0.125, -1.25); g.add(shadow(step));
    // 4 tiang soko guru & tiang teras
    for (const sx of [-4.4, -1.6, 1.6, 4.4]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.4, 0.28), teak); col.position.set(sx, 2.2, -2.0); g.add(shadow(col));
    }
    // dinding gebyok belakang & pintu kayu
    const gebyok = new THREE.Mesh(new THREE.BoxGeometry(9.8, 3.5, 0.35), teak); gebyok.position.set(0, 2.25, -7.5); g.add(shadow(gebyok));
    const door = createProp('pintu_berderit', { position: [0, 0.5, -7.25], scale: 1.15 });
    g.add(door); if (door.userData.animate) anims.push(door.userData.animate);
    // atap Joglo bertingkat (limasan bawah + tajug puncak curam)
    const roofLow = new THREE.Mesh(new THREE.ConeGeometry(8.2, 2.3, 4), tileRoof);
    roofLow.rotation.y = Math.PI / 4; roofLow.position.set(0, 4.9, -4.8); g.add(shadow(roofLow));
    const roofTop = new THREE.Mesh(new THREE.ConeGeometry(3.4, 3.0, 4), tileRoof);
    roofTop.rotation.y = Math.PI / 4; roofTop.position.set(0, 7.1, -4.8); g.add(shadow(roofTop));
    // lampu petromaks & kursi goyang & sesajen di teras
    const petro = createProp('petromaks', { position: [0, 2.6, -2.2], scale: 1.15 });
    const chair = createProp('kursi_goyang', { position: [-3.0, 0.5, -3.5], rotationY: 0.6 });
    const sesajen = createProp('sesajen', { position: [2.6, 0.02, -0.6], scale: 1.2 });
    g.add(petro, chair, sesajen);
    [petro, chair, sesajen].forEach((p) => p.userData.animate && anims.push(p.userData.animate));
    // pohon pisang di samping rumah
    [[-6.8, -3.2, 1.15, 1], [6.5, -4.2, 1.25, 2]].forEach(([x, z, sc, sd]) => {
      const bt = makeBananaTree(sc, sd); bt.position.set(x, 0, z); g.add(bt);
    });
    return { group: g, anims, camera: { pos: [0.5, 2.8, 7.2], target: [0, 2.2, -4.2] } };
  },

  // 8. KUBURAN DESA + POHON BERINGIN
  kuburan() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texGrass(30, '#223626', '#162419', [12, 12]), roughness: 0.95 })));
    // pohon beringin besar berakar gantung
    const banyan = new THREE.Group(); banyan.position.set(-2.6, 0, -6.4);
    const barkMat = matStd(0x36281E, { flatShading: true, roughness: 0.95 });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.45, 4.2, 9), barkMat); trunk.position.y = 2.1; banyan.add(trunk);
    const leafMat = matStd(0x162C1E, { flatShading: true, roughness: 0.92 });
    [[0, 5.2, 0, 3.6], [-2.5, 4.6, 0.6, 2.5], [2.7, 4.7, -0.4, 2.6], [0.5, 6.2, -0.6, 2.4]].forEach(([x, y, z, r]) => {
      const cr = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), leafMat); cr.scale.set(1.25, 0.72, 1.1); cr.position.set(x, y, z); banyan.add(cr);
    });
    // akar gantung bergoyang pelan
    const roots = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const rad = 1.6 + (i % 3) * 0.9;
      const len = 2.6 + (i % 4) * 0.55;
      const rt = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.02, len, 5), barkMat);
      rt.position.set(Math.cos(a) * rad, 4.4 - len / 2, Math.sin(a) * rad);
      banyan.add(rt); roots.push({ rt, i });
    }
    g.add(shadow(banyan));
    // batu nisan tersebar & keranda
    [[-4.2, -1.8, 0.2], [-1.6, -2.4, -0.15], [1.4, -3.2, 0.1], [3.8, -1.6, -0.25], [4.6, -5.0, 0.15], [0.5, -5.6, -0.1], [-5.4, -4.6, 0.3]].forEach(([x, z, ry]) => {
      g.add(createProp('nisan', { position: [x, 0, z], rotationY: ry, scale: 1.05 }));
    });
    g.add(createProp('keranda', { position: [3.6, 0, -4.4], rotationY: -0.5, scale: 1.05 }));
    const ses = createProp('sesajen', { position: [-0.8, 0, -1.6] }); g.add(ses);
    if (ses.userData.animate) anims.push(ses.userData.animate);
    // cahaya mistis hijau-biru rendah
    const eerie = new THREE.PointLight(0x4EE8C2, 2.4, 12); eerie.position.set(-2.0, 1.6, -4.5); g.add(eerie);
    anims.push((t) => roots.forEach(({ rt, i }) => { rt.rotation.z = Math.sin(t * 1.4 + i) * 0.08; }));
    return { group: g, anims, camera: { pos: [0.4, 2.5, 7.6], target: [-0.4, 2.1, -4.5] } };
  },

  // 9. RUMAH SAKIT TUA
  rumah_sakit() {
    const g = new THREE.Group();
    const anims = [];
    // lorong rumah sakit panjang
    g.add(makeGround(8, 30, matStd(0xffffff, { map: texChecker('#9EA89D', '#6D766D', 8, 0.85, [2, 8]), roughness: 0.72 })));
    const wallMat = matStd(0xffffff, { map: texPlaster(32, '#99A396', 0.9, [4, 2]), roughness: 0.9 });
    const dadoMat = matStd(0x4E6860, { roughness: 0.75 });
    for (const sx of [-3.6, 3.6]) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.8, 28), wallMat); w.position.set(sx, 2.4, -8); g.add(shadow(w, false, true));
      const d = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.4, 28), dadoMat); d.position.set(sx, 0.7, -8); g.add(d);
    }
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 28), matStd(0x6D736C));
    ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 4.8, -8); g.add(ceil);
    const endWall = new THREE.Mesh(new THREE.BoxGeometry(7.6, 4.8, 0.4), wallMat); endWall.position.set(0, 2.4, -18); g.add(endWall);
    // tanda EXIT merah menyala di ujung lorong
    const exitSign = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.42, 0.14), matStd(0xFF1744, { emissive: 0xFF1744, emissiveIntensity: 2.6 }));
    exitSign.position.set(0, 3.85, -17.6); g.add(exitSign);
    const exitLight = new THREE.PointLight(0xFF2A44, 2.8, 9); exitLight.position.set(0, 3.5, -16.8); g.add(exitLight);
    // lampu neon plafon berkedip
    const lamps = [];
    for (const lz of [-2, -7.5, -13]) {
      const m = matStd(0xD8F8EE, { emissive: 0xB2F2E2, emissiveIntensity: 1.8 });
      const tube = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.24), m); tube.position.set(0, 4.72, lz); g.add(tube);
      const pt = new THREE.PointLight(0xB8F0E0, 2.2, 9); pt.position.set(0, 4.2, lz); g.add(pt);
      lamps.push({ m, pt, lz });
    }
    // brankar rumah sakit tua
    const bed = new THREE.Group(); bed.position.set(-2.1, 0, -5.5); bed.rotation.y = 0.15;
    const metal = matStd(0x788284, { metalness: 0.6, roughness: 0.55 });
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.24, 2.2), matStd(0xC5C4B6, { roughness: 0.9 })); mattress.position.y = 0.95; bed.add(mattress);
    for (const [lx, lz] of [[-0.45, -0.95], [0.45, -0.95], [-0.45, 0.95], [0.45, 0.95]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.85, 6), metal); leg.position.set(lx, 0.42, lz); bed.add(leg);
    }
    g.add(shadow(bed));
    // pintu ruang rawat di samping
    const p1 = createProp('pintu_berderit', { position: [3.4, 0, -4.5], rotationY: -Math.PI / 2, scale: 1.05 });
    g.add(p1); if (p1.userData.animate) anims.push(p1.userData.animate);
    anims.push((t) => {
      const flick = Math.sin(t * 27) > 0.72 ? 0.25 : 1.0;
      lamps[1].m.emissiveIntensity = 1.8 * flick;
      lamps[1].pt.intensity = 2.2 * flick;
    });
    return { group: g, anims, camera: { pos: [0, 2.0, 4.2], target: [0, 1.7, -8] } };
  },

  // 10. KEBUN PISANG MALAM
  kebun_pisang() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texDirt(35, '#2A2F22', '#1B1F16', [12, 12]), roughness: 0.95 })));
    // jalan setapak becek
    const path = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 26), matStd(0xffffff, { map: texDirt(36, '#3D3529', '#251F17', [1, 8]) }));
    path.rotation.x = -Math.PI / 2; path.position.y = 0.015; path.receiveShadow = true; g.add(path);
    // rumpun pohon pisang rapat kanan-kiri
    const trees = [];
    const spots = [
      [-3.4, -1.5, 1.15], [-4.8, -4.2, 1.3], [-2.9, -6.5, 1.1], [-5.6, -8.5, 1.35], [-3.2, -10.5, 1.2],
      [3.3, -2.0, 1.2], [4.9, -4.8, 1.25], [2.8, -7.2, 1.15], [5.4, -9.2, 1.3], [3.5, -11.5, 1.2],
      [-0.8, -12.5, 1.3], [1.4, -13.2, 1.25],
    ];
    spots.forEach(([x, z, sc], i) => {
      const bt = makeBananaTree(sc, i + 1); bt.position.set(x, 0, z); g.add(bt); trees.push({ bt, i });
    });
    // obor bambu redup di pinggir jalan
    const ob = createProp('obor', { position: [2.2, 0, -4.8], scale: 1.0 }); g.add(ob);
    if (ob.userData.animate) anims.push(ob.userData.animate);
    // kunang-kunang kecil
    const flies = [];
    const flyMat = matStd(0xD8FF7A, { emissive: 0xC6FF00, emissiveIntensity: 3.0 });
    for (let i = 0; i < 12; i++) {
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), flyMat);
      const bx = ((i * 2.3) % 7) - 3.5, by = 0.9 + (i % 4) * 0.55, bz = -1.5 - (i * 0.9);
      f.position.set(bx, by, bz); g.add(f); flies.push({ f, bx, by, bz, i });
    }
    anims.push((t) => {
      trees.forEach(({ bt, i }) => { bt.rotation.z = Math.sin(t * 1.1 + i) * 0.03; });
      flies.forEach(({ f, bx, by, bz, i }) => {
        f.position.set(bx + Math.sin(t * 1.4 + i) * 0.4, by + Math.cos(t * 1.9 + i) * 0.25, bz);
      });
    });
    return { group: g, anims, camera: { pos: [0, 2.3, 6.2], target: [0, 1.8, -6] } };
  },

  // 11. MANSION GOTIK
  mansion_gotik() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texChecker('#292830', '#18181F', 8, 0.35, [10, 10]), roughness: 0.6 })));
    const stMat = matStd(0xffffff, { map: texStone(40, '#5A586B', [4, 3]), roughness: 0.82 });
    // fasad mansion besar
    const facade = new THREE.Mesh(new THREE.BoxGeometry(14, 8.5, 4), stMat); facade.position.set(0, 4.25, -9.2); g.add(shadow(facade));
    const gable = new THREE.Mesh(new THREE.ConeGeometry(5.5, 4.2, 4), matStd(0x211F29, { flatShading: true }));
    gable.rotation.y = Math.PI / 4; gable.position.set(0, 10.6, -9.2); g.add(shadow(gable));
    for (const sx of [-6.4, 6.4]) {
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 10.2, 8), stMat); spire.position.set(sx, 5.1, -8.5); g.add(shadow(spire));
      const top = new THREE.Mesh(new THREE.ConeGeometry(1.75, 3.8, 8), matStd(0x1B1826, { flatShading: true })); top.position.set(sx, 12.1, -8.5); g.add(shadow(top));
    }
    // jendela Gotik menyala redup keunguan/oranye
    const winMat = matStd(0xFFE0A3, { emissive: 0xFF9E42, emissiveIntensity: 1.5 });
    for (const [wx, wy] of [[-3.6, 5.6], [0, 6.2], [3.6, 5.6], [-3.6, 2.6], [3.6, 2.6]]) {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.1), winMat); w.position.set(wx, wy, -7.15); g.add(w);
    }
    // pagar besi tempa di kiri-kanan
    const iron = matStd(0x18191E, { metalness: 0.75, roughness: 0.4 });
    for (let x = -8; x <= 8; x += 0.65) {
      if (Math.abs(x) < 1.8) continue;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 6), iron); bar.position.set(x, 1.2, -3.5); g.add(shadow(bar));
    }
    // lilin & peti mati & labu
    const lilin = createProp('lilin', { position: [-2.4, 0, -2.5], scale: 1.2 });
    const labu = createProp('labu', { position: [2.5, 0, -2.2], scale: 1.1 });
    g.add(lilin, labu);
    [lilin, labu].forEach((p) => p.userData.animate && anims.push(p.userData.animate));
    const purplePt = new THREE.PointLight(0x8C6CFF, 2.6, 16); purplePt.position.set(0, 6.5, -4); g.add(purplePt);
    return { group: g, anims, camera: { pos: [0, 2.8, 8.8], target: [0, 3.4, -7] } };
  },

  // 12. HUTAN BERKABUT + KABIN
  hutan_kabin() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texGrass(44, '#243B2E', '#182820', [12, 12]), roughness: 0.95 })));
    // kabin kayu di tengah belakang
    const logMat = matStd(0x523421, { map: texWood(45, '#523421', '#311E12', 7) });
    const cabin = new THREE.Group(); cabin.position.set(1.2, 0, -7.5); cabin.rotation.y = -0.2;
    const body = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.2, 4.4), logMat); body.position.y = 1.6; cabin.add(body);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.4, 2.4, 4), matStd(0x2B211A, { flatShading: true }));
    roof.rotation.y = Math.PI / 4; roof.scale.set(1.2, 1, 0.95); roof.position.y = 4.4; cabin.add(roof);
    const chim = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.2, 0.65), matStd(0x57524E)); chim.position.set(1.6, 4.6, -0.6); cabin.add(chim);
    // jendela hangat menyala dari dalam kabin
    const glowWin = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.1), matStd(0xFFCA66, { emissive: 0xFF8C1A, emissiveIntensity: 2.2 }));
    glowWin.position.set(-1.3, 1.75, 2.22); cabin.add(glowWin);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.1, 0.12), matStd(0x361F12)); door.position.set(0.8, 1.05, 2.22); cabin.add(door);
    const winPt = new THREE.PointLight(0xFF9838, 3.4, 11); winPt.position.set(-1.2, 1.8, 3.2); cabin.add(winPt);
    g.add(shadow(cabin));
    // hutan pinus lebat mengelilingi
    [[-6.5, -3.5, 1.4], [-4.4, -7.2, 1.6], [-8.2, -8.8, 1.8], [-2.8, -11.5, 1.7], [6.2, -4.0, 1.45], [7.8, -8.5, 1.75], [4.8, -11.8, 1.6], [8.5, -1.8, 1.3]].forEach(([x, z, sc], i) => {
      const p = makePine(sc, i % 2 ? 0x1A382C : 0x142C24); p.position.set(x, 0, z); g.add(p);
    });
    // lampu petromaks di batang kayu
    const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.55, 8), logMat); stump.position.set(-2.4, 0.275, -2.6); g.add(shadow(stump));
    const petro = createProp('petromaks', { position: [-2.4, 0.55, -2.6], scale: 0.9 }); g.add(petro);
    if (petro.userData.animate) anims.push(petro.userData.animate);
    return { group: g, anims, camera: { pos: [-0.6, 2.5, 7.6], target: [0.4, 2.0, -5.5] } };
  },

  // 13. GANG KOTA MALAM (NEON & HUJAN)
  gang_neon(opts = {}) {
    const g = new THREE.Group();
    const anims = [];
    // aspal basah memantulkan neon
    g.add(makeGround(16, 36, matStd(0xffffff, { map: texAsphalt(50, true, [4, 9]), roughness: 0.22, metalness: 0.35 })));
    const brickL = matStd(0xffffff, { map: texBrick(51, '#4C3338', '#221C20', 4, 8, [6, 3]), roughness: 0.85 });
    const brickR = matStd(0xffffff, { map: texBrick(52, '#343A47', '#1B1E26', 4, 8, [6, 3]), roughness: 0.85 });
    const wallL = new THREE.Mesh(new THREE.BoxGeometry(2.5, 9, 28), brickL); wallL.position.set(-5.0, 4.5, -7); g.add(shadow(wallL));
    const wallR = new THREE.Mesh(new THREE.BoxGeometry(2.5, 9, 28), brickR); wallR.position.set(5.0, 4.5, -7); g.add(shadow(wallR));
    // papan neon pink & cyan
    const n1Tex = texNeon('MOTEL', '#FF2E93');
    const n1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.8, 1.3), new THREE.MeshStandardMaterial({ map: n1Tex, emissiveMap: n1Tex, emissive: 0xffffff, emissiveIntensity: 1.8 }));
    n1.position.set(-3.65, 4.2, -5.5); g.add(n1);
    const n2Tex = texNeon('24H', '#00F0FF');
    const n2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.1, 1.1), new THREE.MeshStandardMaterial({ map: n2Tex, emissiveMap: n2Tex, emissive: 0xffffff, emissiveIntensity: 1.8 }));
    n2.position.set(3.65, 3.6, -8.5); g.add(n2);
    const pinkPt = new THREE.PointLight(0xFF2E93, 4.2, 13); pinkPt.position.set(-2.8, 4.0, -5.5); g.add(pinkPt);
    const cyanPt = new THREE.PointLight(0x00E5FF, 3.8, 13); cyanPt.position.set(2.8, 3.5, -8.5); g.add(cyanPt);
    // dumpster + pita polisi
    const dump = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.25, 2.2), matStd(0x284C3E, { metalness: 0.4, roughness: 0.6 }));
    dump.position.set(-2.9, 0.625, -4.2); g.add(shadow(dump));
    const tape = createProp('pita_polisi', { position: [1.5, 0, -2.8], rotationY: -0.35, scale: 1.15, lang: opts.lang || 'en' });
    g.add(tape); if (tape.userData.animate) anims.push(tape.userData.animate);
    // garis hujan jatuh deterministik
    const dropGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.55, 4);
    const dropMat = new THREE.MeshBasicMaterial({ color: 0xB8DCFF, transparent: true, opacity: 0.35 });
    const drops = [];
    for (let i = 0; i < 70; i++) {
      const d = new THREE.Mesh(dropGeo, dropMat);
      const x = ((i * 1.73) % 7.2) - 3.6;
      const z = ((i * 2.41) % 14) - 10;
      const y0 = (i * 0.93) % 7;
      d.position.set(x, y0, z); g.add(d); drops.push({ d, y0 });
    }
    anims.push((t) => {
      drops.forEach(({ d, y0 }) => { d.position.y = ((y0 - t * 11) % 7 + 7) % 7; });
      pinkPt.intensity = 3.8 + (Math.sin(t * 21) > 0.8 ? -1.4 : 0);
    });
    return { group: g, anims, camera: { pos: [0, 2.2, 6.4], target: [0, 2.0, -6] } };
  },

  // 14. RUANG INTEROGASI
  ruang_interogasi(opts = {}) {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(12, 12, matStd(0xffffff, { map: texChecker('#4A4D4E', '#3A3D3E', 8, 0.6, [3, 3]), roughness: 0.8 })));
    const conc = matStd(0xffffff, { map: texPlaster(55, '#686D6A', 0.85, [3, 2]), roughness: 0.92 });
    const back = new THREE.Mesh(new THREE.BoxGeometry(10, 5.2, 0.4), conc); back.position.set(0, 2.6, -4.5); g.add(shadow(back, false, true));
    for (const sx of [-4.8, 4.8]) {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.2, 10), conc); sw.position.set(sx, 2.6, 0); g.add(shadow(sw, false, true));
    }
    // kaca cermin satu arah gelap di dinding belakang
    const mFrame = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.0, 0.14), matStd(0x23262A, { metalness: 0.5 })); mFrame.position.set(0, 2.6, -4.25); g.add(mFrame);
    const mirror = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 1.75), matStd(0x101820, { metalness: 0.92, roughness: 0.08 })); mirror.position.set(0, 2.6, -4.16); g.add(mirror);
    // meja interogasi besi + 2 kursi + map berkas
    const mMat = matStd(0x474E54, { metalness: 0.55, roughness: 0.45 });
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 1.35), mMat); top.position.set(0, 0.92, -0.8); g.add(shadow(top));
    for (const [lx, lz] of [[-1.05, -1.35], [1.05, -1.35], [-1.05, -0.25], [1.05, -0.25]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 8), mMat); leg.position.set(lx, 0.45, lz); g.add(shadow(leg));
    }
    const folder = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.04, 0.4), matStd(0xD9BC84)); folder.position.set(0.35, 0.99, -0.8); folder.rotation.y = 0.25; g.add(folder);
    // papan bukti di sisi kiri
    g.add(createProp('papan_bukti', { position: [-3.3, 0, -3.2], rotationY: 0.45, scale: 1.05, lang: opts.lang || 'id' }));
    // lampu gantung tunggal dramatis
    const lampGroup = new THREE.Group(); lampGroup.position.set(0, 4.8, -0.8);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.9, 6), matStd(0x1A1A1A)); cord.position.y = -0.95; lampGroup.add(cord);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.34, 16, 1, true), matStd(0x2B3036, { metalness: 0.6, side: THREE.DoubleSide })); shade.position.y = -1.95; lampGroup.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), matStd(0xFFF9D6, { emissive: 0xFFE28A, emissiveIntensity: 3.0 })); bulb.position.y = -2.06; lampGroup.add(bulb);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(2.1, 3.2, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xFFE9A8, transparent: true, opacity: 0.09, side: THREE.DoubleSide, depthWrite: false }));
    cone.position.y = -3.6; lampGroup.add(cone);
    const spot = new THREE.SpotLight(0xFFE4A0, 14, 12, Math.PI * 0.34, 0.5, 1.2);
    spot.position.set(0, -2.0, 0); spot.target.position.set(0, -4.8, 0); spot.castShadow = true;
    lampGroup.add(spot, spot.target);
    g.add(lampGroup);
    anims.push((t) => { lampGroup.rotation.z = Math.sin(t * 1.6) * 0.05; });
    return { group: g, anims, camera: { pos: [0, 2.1, 4.4], target: [0, 1.4, -1.5] } };
  },

  // 15. DAPUR RESTORAN
  dapur() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(16, 16, matStd(0xffffff, { map: texChecker('#F2F4F7', '#CFD8DC', 8, 0, [5, 5]), roughness: 0.45 })));
    const tileWall = matStd(0xffffff, { map: texChecker('#E3ECEF', '#CFDDE3', 10, 0, [4, 2]), roughness: 0.5 });
    const back = new THREE.Mesh(new THREE.BoxGeometry(14, 6, 0.4), tileWall); back.position.set(0, 3, -5.2); g.add(shadow(back, false, true));
    const steel = matStd(0xB0BEC5, { metalness: 0.65, roughness: 0.28 });
    const counter = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.15, 1.6), steel); counter.position.set(0, 0.575, -4.0); g.add(shadow(counter));
    const island = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.05, 1.4), steel); island.position.set(0, 0.525, -0.6); g.add(shadow(island));
    // kompor + api biru + panci
    const stove = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 1.1), matStd(0x263238, { metalness: 0.5 })); stove.position.set(-2.2, 1.22, -4.0); g.add(stove);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.4, 0.52, 16), matStd(0x90A4AE, { metalness: 0.75, roughness: 0.22 })); pot.position.set(-2.2, 1.56, -4.0); g.add(shadow(pot));
    const flame = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.05, 6, 16), matStd(0x29B6F6, { emissive: 0x00B0FF, emissiveIntensity: 2.5 })); flame.rotation.x = Math.PI / 2; flame.position.set(-2.2, 1.32, -4.0); g.add(flame);
    // hood asap & lemari gantung
    const hood = new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.2, 4), steel); hood.rotation.y = Math.PI / 4; hood.position.set(-2.2, 4.1, -4.0); g.add(shadow(hood));
    const cab = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.3, 0.9), matStd(0xffffff, { map: texWood(80, '#B07B4B', '#805531') })); cab.position.set(2.4, 3.6, -4.5); g.add(shadow(cab));
    const pt = new THREE.PointLight(0xFFF5E0, 4.5, 16); pt.position.set(0, 4.5, -1.5); g.add(pt);
    return { group: g, anims, camera: { pos: [0.4, 2.7, 5.8], target: [0, 1.6, -3.5] } };
  },

  // 16. LABORATORIUM SAINS
  lab_sains() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(18, 18, matStd(0xffffff, { map: texChecker('#DCE6F0', '#BAC8D6', 8, 0, [5, 5]), roughness: 0.38 })));
    const wall = new THREE.Mesh(new THREE.BoxGeometry(15, 6.5, 0.4), matStd(0x2B3745, { roughness: 0.6 })); wall.position.set(0, 3.25, -5.8); g.add(shadow(wall, false, true));
    // tabung eksperimen raksasa bercahaya neon hijau
    for (const [tx, col] of [[-4.0, 0x00E676], [4.0, 0x00E5FF]]) {
      const capB = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.95, 0.45, 16), matStd(0x37474F, { metalness: 0.6 })); capB.position.set(tx, 0.22, -4.2); g.add(shadow(capB));
      const capT = capB.clone(); capT.position.y = 4.2; g.add(capT);
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 3.6, 16), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.4, transparent: true, opacity: 0.55 }));
      cyl.position.set(tx, 2.2, -4.2); g.add(cyl);
      const pt = new THREE.PointLight(col, 3.5, 10); pt.position.set(tx, 2.2, -3.2); g.add(pt);
    }
    const desk = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.0, 1.4), matStd(0xECEFF1, { roughness: 0.35 })); desk.position.set(0, 0.5, -2.6); g.add(shadow(desk));
    const tubes = createProp('tabung_kimia', { position: [-1.1, 1.0, -2.5], scale: 1.05 });
    const comp = createProp('komputer', { position: [1.1, 1.0, -2.5], rotationY: -0.25 });
    const board = createProp('papan_tulis', { position: [0, 0.5, -5.2], scale: 1.45 });
    g.add(tubes, comp, board);
    if (tubes.userData.animate) anims.push(tubes.userData.animate);
    return { group: g, anims, camera: { pos: [0, 2.5, 6.2], target: [0, 1.8, -3.5] } };
  },

  // 17. PANTAI & DERMAGA
  pantai_pulau() {
    const g = new THREE.Group();
    const anims = [];
    // pasir pantai
    g.add(makeGround(70, 30, matStd(0xffffff, { map: texDirt(85, '#F0D594', '#D9BA73', [10, 5]), roughness: 0.92 })));
    // laut biru cerah di belakang
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(80, 45), matStd(0x1E9CE6, { roughness: 0.22, metalness: 0.15 }));
    sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.04, -22); g.add(sea);
    // dermaga kayu menjorok ke laut
    const wMat = matStd(0xffffff, { map: texWood(86, '#9B6B40', '#6E4826', 6, [1, 4]) });
    const pier = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 12), wMat); pier.position.set(0, 0.42, -7.5); g.add(shadow(pier));
    for (const sx of [-1.45, 1.45]) for (let z = -2.5; z >= -12.5; z -= 3.2) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.2, 8), matStd(0x5D3B20)); post.position.set(sx, 0.35, z); g.add(shadow(post));
    }
    // pohon kelapa kanan & kiri
    const makePalm = (x, z, tilt) => {
      const p = new THREE.Group(); p.position.set(x, 0, z);
      for (let i = 0; i < 6; i++) {
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.18 - i * 0.015, 0.22 - i * 0.015, 0.85, 7), matStd(0x8D6240));
        seg.position.set(tilt * i * 0.16, 0.42 + i * 0.78, 0); seg.rotation.z = -tilt * 0.18; p.add(seg);
      }
      const top = new THREE.Group(); top.position.set(tilt * 0.9, 4.9, 0);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const frond = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 2.2), matStd(0x3DA345));
        frond.position.set(Math.sin(a) * 0.95, 0.15, Math.cos(a) * 0.95); frond.rotation.y = a; frond.rotation.x = 0.4; top.add(frond);
      }
      p.add(top); return shadow(p);
    };
    g.add(makePalm(-5.2, -1.2, 1), makePalm(5.4, -1.8, -1));
    // payung pantai
    const umbPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 8), matStd(0xECEFF1)); umbPole.position.set(-3.4, 1.2, 1.0);
    const umbTop = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.55, 8), matStd(0xFF5252, { flatShading: true })); umbTop.position.set(-3.4, 2.35, 1.0);
    g.add(shadow(umbPole), shadow(umbTop));
    anims.push((t) => { sea.position.y = 0.04 + Math.sin(t * 2.2) * 0.06; });
    return { group: g, anims, camera: { pos: [0.5, 2.9, 8.8], target: [0, 1.5, -4] } };
  },

  // 18. PANGGUNG TEATER
  panggung_teater() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(24, 24, matStd(0xffffff, { map: texWood(88, '#7A4C2B', '#4D2D18', 8, [5, 5]), roughness: 0.42 })));
    const curtMat = matStd(0x9E1422, { roughness: 0.85 });
    // tirai belakang berlipat
    for (let x = -7.2; x <= 7.2; x += 0.9) {
      const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 7.6, 10), curtMat);
      fold.position.set(x, 3.8, -6.4); g.add(shadow(fold));
    }
    // tirai samping kiri & kanan + valance atas
    for (const sx of [-6.2, 6.2]) {
      const side = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 7.6, 12), matStd(0x7B0D18));
      side.position.set(sx, 3.8, -2.5); g.add(shadow(side));
    }
    const topVal = new THREE.Mesh(new THREE.BoxGeometry(15, 1.4, 1.0), matStd(0x7B0D18)); topVal.position.set(0, 6.9, -2.5); g.add(topVal);
    // lampu sorot kiri & kanan + spotlight utama
    const sp1 = createProp('lampu_sorot', { position: [-4.2, 0, 1.4], rotationY: 0.6 });
    const sp2 = createProp('lampu_sorot', { position: [4.2, 0, 1.4], rotationY: -0.6 });
    g.add(sp1, sp2);
    const spot = new THREE.SpotLight(0xFFF4CC, 22, 18, Math.PI * 0.28, 0.55);
    spot.position.set(0, 7.2, 2.5); spot.target.position.set(0, 0, -2.2); spot.castShadow = true;
    g.add(spot, spot.target);
    return { group: g, anims, camera: { pos: [0, 2.6, 7.8], target: [0, 2.0, -3.5] } };
  },

  // 19. POS RONDA MALAM
  pos_ronda() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texDirt(90, '#3C3A32', '#26241E', [10, 10]) })));
    const wMat = matStd(0xffffff, { map: texWood(91, '#785130', '#4A301B', 5) });
    // gardu pos ronda panggung
    const deck = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.65, 3.6), wMat); deck.position.set(0, 0.325, -4.2); g.add(shadow(deck));
    for (const [px, pz] of [[-2.0, -2.6], [2.0, -2.6], [-2.0, -5.8], [2.0, -5.8]]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.1, 0.2), wMat); col.position.set(px, 2.1, pz); g.add(shadow(col));
    }
    const backRail = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.0, 0.14), wMat); backRail.position.set(0, 1.15, -5.8); g.add(shadow(backRail));
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.8, 1.7, 4), matStd(0x6E3224, { flatShading: true }));
    roof.rotation.y = Math.PI / 4; roof.scale.set(1.15, 1, 1.0); roof.position.set(0, 4.45, -4.2); g.add(shadow(roof));
    // bohlam kuning hangat di tengah pos ronda
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), matStd(0xFFF59D, { emissive: 0xFFD54F, emissiveIntensity: 3.0 }));
    bulb.position.set(0, 3.15, -3.8); g.add(bulb);
    const pt = new THREE.PointLight(0xFFD166, 4.5, 12); pt.position.set(0, 3.0, -3.8); g.add(pt);
    // kentongan di samping pos & lampu jalan desa + pohon
    const kent = createProp('kentongan', { position: [2.9, 0, -2.4], rotationY: -0.35, scale: 1.1 });
    g.add(kent); if (kent.userData.animate) anims.push(kent.userData.animate);
    [[-5.8, -4.5, 1.4], [5.8, -5.2, 1.5], [-4.2, -9.5, 1.7], [4.5, -9.8, 1.6]].forEach(([x, z, sc]) => {
      const t = makeLowPolyTree(sc, 0x1E3D28, 0x3D2A1D); t.position.set(x, 0, z); g.add(t);
    });
    return { group: g, anims, camera: { pos: [0.3, 2.4, 5.8], target: [0, 1.9, -4.0] } };
  },

  // 20. KELAS SEKOLAH TUA
  sekolah_tua(opts = {}) {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(16, 18, matStd(0xffffff, { map: texChecker('#8D8A7B', '#6A685C', 8, 0.85, [4, 4]), roughness: 0.85 })));
    const wallMat = matStd(0xffffff, { map: texPlaster(94, '#919484', 0.9, [3, 2]) });
    const back = new THREE.Mesh(new THREE.BoxGeometry(14, 5.5, 0.4), wallMat); back.position.set(0, 2.75, -6.5); g.add(shadow(back, false, true));
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.5, 16), wallMat); sideL.position.set(-6.5, 2.75, 0); g.add(sideL);
    // papan tulis tua + jam dinding di dinding depan
    g.add(createProp('papan_tulis', { position: [0, 0.35, -6.0], scale: 1.7, text: opts.lang === 'en' ? "DON'T LOOK\nBACK..." : 'JANGAN\nMENOLEH...' }));
    const clk = createProp('jam_dinding', { position: [3.6, 2.9, -6.2], scale: 0.95 }); g.add(clk);
    if (clk.userData.animate) anims.push(clk.userData.animate);
    // deretan bangku kayu berdebu
    [[-2.8, -2.5, 0.08], [2.8, -2.5, -0.1], [-2.8, 0.6, -0.05], [2.8, 0.6, 0.14]].forEach(([x, z, ry]) => {
      g.add(createProp('meja_kursi', { position: [x, 0, z], rotationY: ry, scale: 0.95 }));
    });
    // jendela kanan diterobos cahaya bulan biru
    const winGlow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.6), matStd(0xA6D8FF, { emissive: 0x6BB5FF, emissiveIntensity: 1.3 }));
    winGlow.rotation.y = -Math.PI / 2; winGlow.position.set(6.2, 2.8, -2.5); g.add(winGlow);
    const moonPt = new THREE.PointLight(0x88C8FF, 4.0, 15); moonPt.position.set(5.2, 2.8, -2.5); g.add(moonPt);
    return { group: g, anims, camera: { pos: [0, 2.3, 5.6], target: [0, 1.7, -4.5] } };
  },

  // 21. STASIUN KERETA BAWAH TANAH
  stasiun_bawah() {
    const g = new THREE.Group();
    const anims = [];
    // peron beton + tepi kuning
    const plat = new THREE.Mesh(new THREE.BoxGeometry(8, 0.8, 28), matStd(0xffffff, { map: texChecker('#5E6468', '#4A5054', 8, 0.7, [3, 9]) }));
    plat.position.set(-1.5, -0.4, -7); g.add(shadow(plat, false, true));
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.82, 28), matStd(0xF5C400, { map: texCautionStripe([1, 14]) }));
    edge.position.set(2.3, -0.39, -7); g.add(edge);
    // jalur rel kereta gelap di kanan
    const pit = new THREE.Mesh(new THREE.PlaneGeometry(6, 30), matStd(0x16191D)); pit.rotation.x = -Math.PI / 2; pit.position.set(5.5, -0.8, -7); g.add(pit);
    for (const rx of [4.2, 6.2]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 28), matStd(0x8C969E, { metalness: 0.75 })); rail.position.set(rx, -0.72, -7); g.add(rail);
    }
    // dinding keramik kusam + pilar logam + CCTV
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.2, 28), matStd(0xffffff, { map: texBrick(96, '#8B948F', '#4E5450', 4, 8, [9, 3]) }));
    wall.position.set(-5.4, 2.6, -7); g.add(wall);
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(14, 28), matStd(0x2B3036)); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 5.2, -7); g.add(ceil);
    for (const pz of [-2, -8, -14]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.48, 5.2, 0.48), matStd(0x37474F, { metalness: 0.5 })); pil.position.set(0.8, 2.6, pz); g.add(shadow(pil));
      const tube = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 2.6), matStd(0xE0F7FA, { emissive: 0xB2EBF2, emissiveIntensity: 2.0 })); tube.position.set(-2.0, 5.1, pz); g.add(tube);
      const pt = new THREE.PointLight(0xC2F0F5, 2.6, 11); pt.position.set(-2.0, 4.5, pz); g.add(pt);
    }
    const cctv = createProp('kamera_cctv', { position: [-4.8, 3.0, -4.5], rotationY: 0.65 });
    g.add(cctv); if (cctv.userData.animate) anims.push(cctv.userData.animate);
    return { group: g, anims, camera: { pos: [-1.4, 2.2, 4.8], target: [-0.8, 1.8, -8] } };
  },

  // 22. MOTEL PINGGIR JALAN
  motel_malam() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texAsphalt(98, true, [9, 9]), roughness: 0.35 })));
    const bldg = new THREE.Mesh(new THREE.BoxGeometry(15, 4.6, 4.5), matStd(0xffffff, { map: texPlaster(99, '#9C8A78', 0.6, [5, 2]) }));
    bldg.position.set(0, 2.3, -8.5); g.add(shadow(bldg));
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.35, 2.2), matStd(0x37474F)); canopy.position.set(0, 3.6, -5.6); g.add(shadow(canopy));
    // pintu kamar 217 & 218 + lampu teras hangat
    for (const dx of [-3.6, 0, 3.6]) {
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.3, 0.14), matStd(0x285B68)); door.position.set(dx, 1.15, -6.22); g.add(door);
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), matStd(0xFFE0A3, { emissive: 0xFF9838, emissiveIntensity: dx === 0 ? 1.8 : 0.45 })); win.position.set(dx + 1.4, 1.7, -6.2); g.add(win);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), matStd(0xFFF59D, { emissive: 0xFFB74D, emissiveIntensity: 2.5 })); bulb.position.set(dx, 3.3, -5.4); g.add(bulb);
    }
    // papan neon besar MOTEL
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 6.2, 8), matStd(0x263238)); pole.position.set(-6.4, 3.1, -3.8); g.add(shadow(pole));
    const nTex = texNeon('MOTEL', '#FF2E93', '#160718');
    const sign = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.4, 0.25), new THREE.MeshStandardMaterial({ map: nTex, emissiveMap: nTex, emissive: 0xffffff, emissiveIntensity: 1.9 }));
    sign.position.set(-6.4, 5.2, -3.8); g.add(sign);
    const pinkPt = new THREE.PointLight(0xFF2E93, 4.5, 14); pinkPt.position.set(-5.6, 4.6, -2.8); g.add(pinkPt);
    const car = createProp('mobil_kartun', { position: [4.2, 0, -2.5], rotationY: -0.4, scale: 1.35, color: 0x37474F });
    g.add(car);
    return { group: g, anims, camera: { pos: [-0.8, 2.6, 7.6], target: [-0.8, 2.4, -6] } };
  },

  // 23. LOTENG TUA GELAP
  loteng_gelap() {
    const g = new THREE.Group();
    const anims = [];
    const wMat = matStd(0xffffff, { map: texWood(101, '#63432A', '#3D2716', 7, [5, 5]) });
    g.add(makeGround(16, 16, wMat));
    // atap miring A-frame loteng
    const roofL = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.35, 16), wMat); roofL.position.set(-3.4, 3.2, -2); roofL.rotation.z = 0.72; g.add(roofL);
    const roofR = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.35, 16), wMat); roofR.position.set(3.4, 3.2, -2); roofR.rotation.z = -0.72; g.add(roofR);
    const back = new THREE.Mesh(new THREE.BoxGeometry(14, 7.5, 0.4), wMat); back.position.set(0, 3.5, -6.5); g.add(back);
    // jendela bundar diterobos sinar bulan
    const win = new THREE.Mesh(new THREE.CircleGeometry(1.05, 20), matStd(0xC8E6FF, { emissive: 0x80C8FF, emissiveIntensity: 2.2 })); win.position.set(0, 3.5, -6.25); g.add(win);
    const pt = new THREE.PointLight(0x88CCFF, 4.2, 14); pt.position.set(0, 3.4, -5.2); g.add(pt);
    // peti tua, cermin antik, kursi goyang, tv statis, boneka
    const peti = createProp('peti', { position: [-2.6, 0, -3.5], rotationY: 0.4, scale: 1.15 });
    const mir = createProp('cermin_antik', { position: [2.4, 0, -4.2], rotationY: -0.4, scale: 1.2 });
    const tv = createProp('tv_statis', { position: [2.2, 0, -1.6], rotationY: -0.65, scale: 0.95 });
    const doll = createProp('boneka_prop', { position: [-2.1, 0, -1.5], rotationY: 0.35 });
    g.add(peti, mir, tv, doll);
    [peti, tv, doll].forEach((p) => p.userData.animate && anims.push(p.userData.animate));
    return { group: g, anims, camera: { pos: [0, 2.2, 5.5], target: [0, 1.8, -4.5] } };
  },

  // 24. LADANG JAGUNG MALAM
  ladang_jagung() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texDirt(104, '#3B3526', '#242016', [12, 12]) })));
    const stalkMat = matStd(0x3D5E2C, { roughness: 0.85 });
    const leafMat = matStd(0x4E7534, { roughness: 0.82 });
    const cobMat = matStd(0xE8C242, { roughness: 0.7 });
    const stalks = [];
    for (let z = 1.5; z >= -12.5; z -= 1.35) {
      for (const side of [-1, 1]) {
        for (let row = 0; row < 3; row++) {
          const x = side * (1.85 + row * 1.15) + Math.sin(z * 2 + row) * 0.2;
          const st = new THREE.Group(); st.position.set(x, 0, z);
          const h = 2.6 + ((Math.abs(Math.round(z * 3 + row)) % 3) * 0.35);
          const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, h, 6), stalkMat); stem.position.y = h / 2; st.add(stem);
          for (let l = 0; l < 3; l++) {
            const lf = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.95), leafMat);
            lf.position.set(0, 0.8 + l * 0.65, 0); lf.rotation.y = l * 2.1 + row; lf.rotation.x = 0.45; st.add(lf);
          }
          const cob = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.24, 4, 6), cobMat); cob.position.set(0.1, 1.35, 0); cob.rotation.z = -0.35; st.add(cob);
          g.add(st); stalks.push({ st, ph: x + z });
        }
      }
    }
    const lan = createProp('petromaks', { position: [-1.1, 0, -4.5], scale: 1.0 });
    g.add(lan); if (lan.userData.animate) anims.push(lan.userData.animate);
    anims.push((t) => stalks.forEach(({ st, ph }) => { st.rotation.z = Math.sin(t * 1.6 + ph) * 0.04; }));
    return { group: g, anims, camera: { pos: [0, 2.0, 5.2], target: [0, 1.6, -6] } };
  },

  // ===== 5 LOKASI TKP INDONESIA BARU =====
  // 25. GANG KAMPUNG SEMPIT MALAM
  gang_kampung() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(14, 34, matStd(0xffffff, { map: texStone(131, '#585E62', [5, 12]), roughness: 0.88 })));
    const wL = matStd(0xffffff, { map: texPlaster(132, '#8F9689', 0.85, [6, 2]) });
    const wR = matStd(0xffffff, { map: texBrick(133, '#7E5449', '#5A4A44', 4, 8, [6, 2]) });
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.6, 26), wL); leftWall.position.set(-3.4, 1.8, -7); g.add(shadow(leftWall));
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.6, 26), wR); rightWall.position.set(3.4, 1.8, -7); g.add(shadow(rightWall));
    // genteng atas tembok kiri-kanan
    for (const sx of [-3.6, 3.6]) {
      const rf = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.35, 26), matStd(0x6E3524)); rf.position.set(sx, 3.7, -7); rf.rotation.z = sx < 0 ? -0.3 : 0.3; g.add(rf);
    }
    const tiang = createProp('tiang_listrik', { position: [-2.1, 0, -5.5], scale: 1.55 });
    const motor = createProp('motor_ojol', { position: [1.6, 0, -3.2], rotationY: -1.4, scale: 1.15 });
    const pintu = createProp('pintu_berderit', { position: [-2.68, 0, -2.5], rotationY: Math.PI / 2, scale: 1.0 });
    g.add(tiang, motor, pintu);
    if (pintu.userData.animate) anims.push(pintu.userData.animate);
    return { group: g, anims, camera: { pos: [0, 2.0, 5.2], target: [0, 1.7, -6.5] } };
  },

  // 26. LORONG KOSAN MALAM
  kosan_malam() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(9, 26, matStd(0xffffff, { map: texChecker('#BCC4BE', '#929C96', 8, 0.5, [2, 8]), roughness: 0.6 })));
    const wall = matStd(0xffffff, { map: texPlaster(135, '#9EA69A', 0.65, [5, 2]) });
    const wL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.2, 24), wall); wL.position.set(-2.9, 2.1, -6); g.add(shadow(wL, false, true));
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.2, 24), matStd(0x4E5A5E)); rail.position.set(2.9, 0.6, -6); g.add(shadow(rail));
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 24), matStd(0x666D68)); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 4.2, -6); g.add(ceil);
    // deretan pintu kamar kos bernomor + jendela
    for (let i = 0; i < 4; i++) {
      const z = -1.5 - i * 4.0;
      const dr = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.1, 1.05), matStd(0xffffff, { map: texWood(136 + i, '#7E532E', '#4F321A', 4) }));
      dr.position.set(-2.66, 1.05, z); g.add(dr);
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.9), matStd(0xFFF3C4, { emissive: 0xFFB74D, emissiveIntensity: i === 1 ? 1.5 : 0.15 }));
      win.rotation.y = Math.PI / 2; win.position.set(-2.68, 1.6, z - 1.3); g.add(win);
    }
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), matStd(0xFFF9C4, { emissive: 0xFFD54F, emissiveIntensity: 2.8 })); lamp.position.set(0, 3.95, -5.5); g.add(lamp);
    const pt = new THREE.PointLight(0xFFE082, 3.8, 12); pt.position.set(0, 3.6, -5.5); g.add(pt);
    g.add(createProp('tumpukan_paket', { position: [-1.8, 0, -1.8], scale: 0.95 }));
    anims.push((t) => { pt.intensity = Math.sin(t * 23) > 0.78 ? 1.1 : 3.8; });
    return { group: g, anims, camera: { pos: [0.3, 1.9, 4.4], target: [-0.4, 1.6, -7] } };
  },

  // 27. WARKOP / WARUNG PINGGIR JALAN MALAM
  warung_malam() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texAsphalt(139, true, [10, 10]), roughness: 0.45 })));
    // tenda terpal biru-oranye khas warkop/pecel lele
    const tarp = matStd(0x1565C0, { roughness: 0.85, side: THREE.DoubleSide });
    const roof = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.14, 4.8), tarp); roof.position.set(0, 3.65, -4.8); roof.rotation.x = 0.12; g.add(shadow(roof));
    const backCloth = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 3.6), matStd(0xE65100, { roughness: 0.88 })); backCloth.position.set(0, 1.8, -7.1); g.add(backCloth);
    for (const [px, pz] of [[-3.9, -2.6], [3.9, -2.6], [-3.9, -7.0], [3.9, -7.0]]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.6, 8), matStd(0x90A4AE)); p.position.set(px, 1.8, pz); g.add(shadow(p));
    }
    const etalase = createProp('gerobak_warung', { position: [-1.8, 0, -4.5], scale: 1.2 });
    const spanduk = createProp('spanduk_warung', { position: [2.4, 0, -3.2], rotationY: -0.25, scale: 1.15 });
    const motor = createProp('motor_ojol', { position: [4.8, 0, -1.5], rotationY: -2.6, scale: 1.1 });
    g.add(etalase, spanduk, motor);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), matStd(0xFFF9C4, { emissive: 0xFFCA28, emissiveIntensity: 3.0 })); bulb.position.set(0, 3.3, -4.5); g.add(bulb);
    const pt = new THREE.PointLight(0xFFD166, 5.2, 14); pt.position.set(0, 3.0, -4.2); g.add(pt);
    return { group: g, anims, camera: { pos: [0.4, 2.4, 6.2], target: [0, 1.7, -4.5] } };
  },

  // 28. JEMBATAN TUA ANGKER
  jembatan_angker() {
    const g = new THREE.Group();
    const anims = [];
    // sungai gelap berkabut di bawah
    const river = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), matStd(0x0E1F26, { roughness: 0.18, metalness: 0.3 }));
    river.rotation.x = -Math.PI / 2; river.position.y = -1.6; g.add(river);
    // dek jembatan kayu & rangka besi berkarat
    const deck = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.28, 22), matStd(0xffffff, { map: texWood(141, '#5E422C', '#382518', 8, [2, 8]) }));
    deck.position.set(0, -0.14, -5); g.add(shadow(deck, false, true));
    const rust = matStd(0x52392F, { metalness: 0.55, roughness: 0.72 });
    for (const sx of [-2.45, 2.45]) {
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 22), rust); topRail.position.set(sx, 1.35, -5); g.add(shadow(topRail));
      for (let z = 4; z >= -15; z -= 3.2) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.5, 0.16), rust); post.position.set(sx, 0.68, z); g.add(shadow(post));
      }
    }
    const pet = createProp('petromaks', { position: [-2.1, 1.42, -3.5], scale: 0.95 }); g.add(pet);
    if (pet.userData.animate) anims.push(pet.userData.animate);
    const tree = createProp('pohon_kamboja', { position: [4.2, -0.4, -9.5], scale: 2.2 }); g.add(tree);
    return { group: g, anims, camera: { pos: [0, 2.1, 5.8], target: [0, 1.6, -7] } };
  },

  // 29. JALAN DESA SEPI MALAM
  jalan_desa_gelap() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texGrass(144, '#1D2F20', '#121E14', [12, 12]), roughness: 0.95 })));
    const road = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 42), matStd(0xffffff, { map: texAsphalt(145, true, [2, 10]), roughness: 0.6 }));
    road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, -8); road.receiveShadow = true; g.add(road);
    g.add(createProp('tugu_desa', { position: [0, 0, -9.5], scale: 1.8 }));
    g.add(createProp('tiang_listrik', { position: [-2.8, 0, -4.5], scale: 1.65 }));
    [[-4.2, -2.2, 1.5], [-5.2, -7.2, 1.7], [4.2, -3.0, 1.6], [5.4, -8.5, 1.75]].forEach(([x, z, sc]) => {
      const b = createProp('bambu_kuning', { position: [x, 0, z], scale: sc }); g.add(b);
      if (b.userData.animate) anims.push(b.userData.animate);
    });
    return { group: g, anims, camera: { pos: [0, 2.2, 5.8], target: [0, 1.9, -7] } };
  },

  // ===== 5 LOKASI TKP HOROR / THRILLER LUAR NEGERI BARU =====
  // 30. MERCUSUAR BADAI MALAM
  mercusuar_badai() {
    const g = new THREE.Group();
    const anims = [];
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), matStd(0x0B1E30, { roughness: 0.2, metalness: 0.35 }));
    sea.rotation.x = -Math.PI / 2; sea.position.y = -0.35; g.add(sea);
    // pulau karang tempat berdiri
    const rock = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 9.5, 1.2, 12), matStd(0x454B52, { flatShading: true, roughness: 0.92 }));
    rock.position.set(0, -0.58, -3); rock.receiveShadow = true; g.add(rock);
    // menara mercusuar merah-putih
    const lh = new THREE.Group(); lh.position.set(0, 0, -7.5);
    for (let i = 0; i < 5; i++) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(1.55 - i * 0.14, 1.7 - i * 0.14, 1.55, 14), matStd(i % 2 === 0 ? 0xECEFF1 : 0xC62828));
      seg.position.y = 0.78 + i * 1.55; lh.add(seg);
    }
    const lanRoom = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.15, 12), matStd(0xFFFDE7, { emissive: 0xFFE082, emissiveIntensity: 3.0 })); lanRoom.position.y = 8.25; lh.add(lanRoom);
    const dome = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.1, 12), matStd(0x263238)); dome.position.y = 9.35; lh.add(dome);
    // berkas lampu sorot mercusuar berputar!
    const beamPivot = new THREE.Group(); beamPivot.position.y = 8.25;
    const beam = new THREE.Mesh(new THREE.ConeGeometry(2.6, 15, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xFFF5B8, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }));
    beam.rotation.z = -Math.PI / 2; beam.position.x = 7.5; beamPivot.add(beam); lh.add(beamPivot);
    g.add(shadow(lh));
    anims.push((t) => { beamPivot.rotation.y = t * 1.2; });
    return { group: g, anims, camera: { pos: [0.4, 2.8, 7.6], target: [0, 3.6, -7] } };
  },

  // 31. LAB ANOMALI BAWAH TANAH
  lab_bawah_tanah() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(12, 26, matStd(0xffffff, { map: texMetal(150, '#36404A', [3, 8]), metalness: 0.45, roughness: 0.5 })));
    const wallMat = matStd(0xffffff, { map: texMetal(151, '#2D353E', [5, 2]), metalness: 0.5, roughness: 0.48 });
    for (const sx of [-4.6, 4.6]) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.2, 24), wallMat); w.position.set(sx, 2.6, -7); g.add(w);
    }
    const back = new THREE.Mesh(new THREE.BoxGeometry(9.6, 5.2, 0.4), wallMat); back.position.set(0, 2.6, -13); g.add(back);
    const k1 = createProp('kapsul_anomali', { position: [-2.4, 0, -6.5], scale: 1.35 });
    const k2 = createProp('kapsul_anomali', { position: [2.4, 0, -6.5], scale: 1.35 });
    const warn = createProp('tanda_bahaya_bio', { position: [0, 0, -4.0], scale: 1.1 });
    const cctv = createProp('kamera_cctv', { position: [4.0, 3.2, -3.5], rotationY: -0.7 });
    g.add(k1, k2, warn, cctv);
    [k1, k2, warn, cctv].forEach((p) => p.userData.animate && anims.push(p.userData.animate));
    const redPt = new THREE.PointLight(0xFF1744, 4.2, 15); redPt.position.set(0, 4.4, -5.5); g.add(redPt);
    anims.push((t) => { redPt.intensity = 2.2 + Math.abs(Math.sin(t * 4)) * 3.5; });
    return { group: g, anims, camera: { pos: [0, 2.2, 5.0], target: [0, 1.9, -6.5] } };
  },

  // 32. BACKROOMS (LORONG KUNING TAK BERUJUNG)
  backrooms() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(28, 28, matStd(0x8C7B48, { map: texDirt(153, '#8F7E4C', '#706035', [10, 10]), roughness: 0.95 })));
    const wp = matStd(0xD8C674, { map: texWood(154, '#D8C778', '#BFA958', 12, [4, 2]), roughness: 0.88 });
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(28, 28), matStd(0xC2B996, { map: texChecker('#C9C2A2', '#B5AE8E', 8, 0.25, [6, 6]) }));
    ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 4.4, -4); g.add(ceil);
    // partisi dinding labirin khas Backrooms
    [[-5.2, -4, 0.4, 18], [5.2, -4, 0.4, 18], [-1.6, -5.5, 4.2, 0.4], [2.4, -9.5, 5.2, 0.4], [0, -14, 14, 0.4]].forEach(([x, z, w, d]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 4.4, d), wp); m.position.set(x, 2.2, z); g.add(shadow(m));
    });
    const lights = [];
    for (const [lx, lz] of [[-2.2, -2], [2.2, -2], [-2.2, -7.5], [2.2, -7.5], [0, -12]]) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.7), matStd(0xFFFDE0, { emissive: 0xFFF5B0, emissiveIntensity: 2.2 }));
      panel.position.set(lx, 4.35, lz); g.add(panel);
      const pt = new THREE.PointLight(0xFFF3B0, 3.0, 11); pt.position.set(lx, 3.8, lz); g.add(pt);
      lights.push({ panel, pt });
    }
    anims.push((t) => { lights[2].pt.intensity = Math.sin(t * 29) > 0.72 ? 0.5 : 3.0; });
    return { group: g, anims, camera: { pos: [0.4, 1.9, 4.6], target: [0, 1.8, -8] } };
  },

  // 33. SIRKUS TERBENGKALAI MALAM
  sirkus_angker() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texDirt(156, '#3D352E', '#251F1B', [10, 10]) })));
    // tenda sirkus besar belang merah-putih pudar
    const tent = new THREE.Group(); tent.position.set(0, 0, -9.5);
    for (let i = 0; i < 12; i++) {
      const a0 = (i / 12) * Math.PI * 2;
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.8, 4.2, 12, 1, true, a0, Math.PI * 2 / 12), matStd(i % 2 ? 0x8E2024 : 0xCEC6B4, { side: THREE.DoubleSide }));
      seg.position.y = 2.1; tent.add(seg);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(6.1, 4.2, 12, 1, true, a0, Math.PI * 2 / 12), matStd(i % 2 ? 0x8E2024 : 0xCEC6B4, { side: THREE.DoubleSide }));
      roof.position.y = 6.3; tent.add(roof);
    }
    const entr = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.2, 1.6), matStd(0x100E12)); entr.position.set(0, 1.6, 5.2); tent.add(entr);
    g.add(shadow(tent));
    const b1 = createProp('balon_merah', { position: [-2.2, 0, -2.5], scale: 1.15 });
    const b2 = createProp('balon_merah', { position: [2.6, 0.3, -3.5], scale: 1.0 });
    const arc = createProp('mesin_arcade_rusak', { position: [3.6, 0, -2.0], rotationY: -0.5 });
    g.add(b1, b2, arc);
    [b1, b2, arc].forEach((p) => p.userData.animate && anims.push(p.userData.animate));
    const eeriePt = new THREE.PointLight(0xFF5252, 3.5, 14); eeriePt.position.set(0, 3.5, -3.5); g.add(eeriePt);
    return { group: g, anims, camera: { pos: [0, 2.5, 7.2], target: [0, 2.4, -6] } };
  },

  // 34. POM BENSIN GURUN MALAM
  pom_bensin_gurun() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texDirt(160, '#5E4B39', '#3E3024', [12, 12]) })));
    const pad = new THREE.Mesh(new THREE.BoxGeometry(11, 0.16, 7.5), matStd(0xffffff, { map: texAsphalt(161, true, [4, 3]) })); pad.position.set(0, 0.08, -4.5); g.add(shadow(pad, false, true));
    // kanopi pom bensin dengan lis neon cyan-merah
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.55, 5.2), matStd(0xECEFF1)); canopy.position.set(0, 4.4, -4.5); g.add(shadow(canopy));
    const strip = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.16, 5.3), matStd(0xFF2E63, { emissive: 0xFF1744, emissiveIntensity: 2.2 })); strip.position.set(0, 4.15, -4.5); g.add(strip);
    for (const sx of [-3.8, 3.8]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.2, 0.45), matStd(0xCFD8DC)); col.position.set(sx, 2.1, -4.5); g.add(shadow(col));
    }
    g.add(createProp('pompa_bensin', { position: [-1.4, 0.16, -4.5], scale: 1.05 }));
    g.add(createProp('pompa_bensin', { position: [1.4, 0.16, -4.5], scale: 1.05 }));
    g.add(createProp('kotak_telepon', { position: [-4.6, 0, -1.8], rotationY: 0.4, scale: 1.05 }));
    const pt = new THREE.PointLight(0xFFF3D6, 5.0, 15); pt.position.set(0, 3.8, -4.0); g.add(pt);
    return { group: g, anims, camera: { pos: [0.5, 2.5, 7.0], target: [0, 2.2, -4.5] } };
  },

  // ===== +12 LOKASI TKP INDONESIA SESUAI KARAKTER =====
  // 35. JALAN RAYA KOTA MALAM (Ojol, Kurir, Supir, Penyeberangan Angker)
  jalan_raya_malam() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texAsphalt(170, true, [10, 10]), roughness: 0.32 })));
    // marka kuning tengah & zebra cross
    for (let z = 3; z >= -22; z -= 3.5) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 1.8), matStd(0xFFD54F)); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.02, z); g.add(m);
    }
    // trotoar + deretan ruko malam kiri & kanan
    for (const sx of [-5.8, 5.8]) {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.24, 34), matStd(0x889098)); sw.position.set(sx, 0.12, -8); g.add(shadow(sw, false, true));
      for (let z = -3; z >= -18; z -= 5.2) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(3.4, 5.2, 4.4), matStd(sx < 0 ? 0x3D4652 : 0x4C444E));
        b.position.set(sx + (sx < 0 ? -1.4 : 1.4), 2.8, z); g.add(shadow(b));
        const w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.2), matStd(0xFFF3C4, { emissive: 0xFFB74D, emissiveIntensity: 0.9 }));
        w.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2; w.position.set(sx + (sx < 0 ? 0.35 : -0.35), 2.5, z); g.add(w);
      }
      g.add(createProp('tiang_listrik', { position: [sx * 0.72, 0.24, -4.5], rotationY: sx < 0 ? 0 : Math.PI, scale: 1.7 }));
    }
    const motor = createProp('motor_ojol', { position: [2.2, 0, -2.5], rotationY: Math.PI / 2, scale: 1.15 });
    g.add(motor); if (motor.userData.animate) anims.push(motor.userData.animate);
    return { group: g, anims, camera: { pos: [0, 2.3, 6.2], target: [0, 1.8, -8] } };
  },

  // 36. JALAN TOL SEPI MALAM (Ojol, Kurir, Hantu Tol)
  jalan_tol_sepi() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(24, 60, matStd(0xffffff, { map: texAsphalt(172, true, [4, 14]), roughness: 0.35 })));
    for (const sx of [-4.6, 4.6]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.1, 46), matStd(0x788084, { roughness: 0.88 })); bar.position.set(sx, 0.55, -14); g.add(shadow(bar));
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 44), matStd(0xECEFF1)); stripe.rotation.x = -Math.PI / 2; stripe.position.set(sx * 0.85, 0.02, -14); g.add(stripe);
    }
    for (let z = 2; z >= -24; z -= 4) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 1.9), matStd(0xFFF176)); dash.rotation.x = -Math.PI / 2; dash.position.set(0, 0.02, z); g.add(dash);
    }
    for (const lz of [-4, -14]) g.add(createProp('lampu_jalan', { position: [-4.2, 1.1, lz], scale: 1.65 }));
    g.add(createProp('papan_nama', { position: [3.2, 1.1, -9], rotationY: -0.25, text: 'KM 97', bg: '#1B5E20', fg: '#FFFFFF' }));
    return { group: g, anims, camera: { pos: [0, 2.3, 6.2], target: [0, 1.8, -10] } };
  },

  // 37. GERBANG KOMPLEK PERUMAHAN MALAM (Satpam Komplek, Pak RT, Ojol, Kurir, Tuyul)
  komplek_perumahan() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texAsphalt(174, false, [8, 8]) })));
    // pos satpam kiri + palang portal merah-putih
    const pos = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.0, 2.6), matStd(0xDCE4E0, { roughness: 0.8 })); pos.position.set(-4.2, 1.5, -3.5); g.add(shadow(pos));
    const pRoof = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.1, 4), matStd(0x8C2B20, { flatShading: true })); pRoof.rotation.y = Math.PI / 4; pRoof.position.set(-4.2, 3.55, -3.5); g.add(shadow(pRoof));
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.0), matStd(0xFFF3C4, { emissive: 0xFFD54F, emissiveIntensity: 1.6 })); win.position.set(-4.2, 1.9, -2.18); g.add(win);
    // palang portal
    const pivot = new THREE.Group(); pivot.position.set(-2.4, 1.05, -2.5);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 5.4, 8), matStd(0xE53935)); bar.rotation.z = Math.PI / 2; bar.position.x = 2.7; pivot.add(bar);
    g.add(pivot);
    // rumah minimalis komplek di belakang
    [[-3.6, -10.5, 0xD7CCC8], [3.6, -10.5, 0xCFD8DC]].forEach(([x, z, col]) => {
      const h = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.8, 4.2), matStd(col)); h.position.set(x, 1.9, z); g.add(shadow(h));
      const rf = new THREE.Mesh(new THREE.ConeGeometry(4.2, 1.6, 4), matStd(0x5D4037, { flatShading: true })); rf.rotation.y = Math.PI / 4; rf.position.set(x, 4.6, z); g.add(shadow(rf));
      const hw = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), matStd(0xFFF3C4, { emissive: 0xFFB74D, emissiveIntensity: 1.1 })); hw.position.set(x, 2.0, z + 2.12); g.add(hw);
    });
    g.add(createProp('lampu_jalan', { position: [3.8, 0, -2.8], rotationY: Math.PI, scale: 1.5 }));
    anims.push((t) => { pivot.rotation.z = Math.max(0, Math.sin(t * 0.9)) * 0.65; });
    return { group: g, anims, camera: { pos: [0.3, 2.5, 6.8], target: [0, 1.8, -5] } };
  },

  // 38. DALAM KAMAR KOS (Anak Kos, Stiman, Hantu Kolong, Lemari Mengintip)
  kamar_kos() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(10, 10, matStd(0xffffff, { map: texChecker('#CFD6D0', '#AEB7B0', 8, 0.35, [3, 3]) })));
    const wMat = matStd(0xffffff, { map: texPlaster(176, '#9FA8A0', 0.55, [2, 2]) });
    const back = new THREE.Mesh(new THREE.BoxGeometry(9.2, 4.5, 0.3), wMat); back.position.set(0, 2.25, -4.4); g.add(shadow(back, false, true));
    for (const sx of [-4.5, 4.5]) {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.5, 9.2), wMat); sw.position.set(sx, 2.25, 0); g.add(sw);
    }
    const kasur = createProp('kasur_kos', { position: [-1.8, 0, -2.4], scale: 1.15 });
    const lemari = createProp('lemari_antik', { position: [2.5, 0, -3.5], rotationY: -0.35, scale: 1.15 });
    const desk = createProp('meja_kursi', { position: [2.6, 0, -0.6], rotationY: -Math.PI / 2, scale: 0.95 });
    const comp = createProp('komputer', { position: [2.7, 0.78, -0.6], rotationY: -Math.PI / 2, scale: 0.85 });
    g.add(kasur, lemari, desk, comp);
    [kasur, lemari].forEach((p) => p.userData.animate && anims.push(p.userData.animate));
    // jendela malam biru di dinding belakang
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.5), matStd(0x88C8FF, { emissive: 0x4EA6F5, emissiveIntensity: 1.3 })); win.position.set(-0.2, 2.5, -4.2); g.add(win);
    const pt = new THREE.PointLight(0xB8DCFF, 3.2, 12); pt.position.set(0, 3.4, -2.0); g.add(pt);
    return { group: g, anims, camera: { pos: [0, 2.1, 4.4], target: [0.2, 1.4, -2.8] } };
  },

  // 39. KAMAR MANDI TUA (Nenek Gayung, Kuntilanak, Suster Ngesot)
  kamar_mandi_tua() {
    const g = new THREE.Group();
    const anims = [];
    const tile = matStd(0xffffff, { map: texChecker('#7E918B', '#596B66', 8, 0.85, [3, 3]), roughness: 0.5 });
    g.add(makeGround(9, 9, tile));
    const back = new THREE.Mesh(new THREE.BoxGeometry(8.2, 4.4, 0.3), tile); back.position.set(0, 2.2, -3.8); g.add(back);
    for (const sx of [-4.0, 4.0]) { const sw = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.4, 8.2), tile); sw.position.set(sx, 2.2, 0); g.add(sw); }
    g.add(createProp('bak_mandi_tua', { position: [-1.8, 0, -2.5], scale: 1.25 }));
    g.add(createProp('cermin_antik', { position: [1.8, 0.4, -3.5], scale: 1.0 }));
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), matStd(0xFFF59D, { emissive: 0xFFEE88, emissiveIntensity: 2.6 })); bulb.position.set(0, 3.8, -1.8); g.add(bulb);
    const pt = new THREE.PointLight(0xC8F0DF, 3.4, 11); pt.position.set(0, 3.4, -1.8); g.add(pt);
    anims.push((t) => { pt.intensity = Math.sin(t * 26) > 0.72 ? 0.9 : 3.4; });
    return { group: g, anims, camera: { pos: [0, 2.0, 3.8], target: [0, 1.3, -2.5] } };
  },

  // 40. BENGKEL MOTOR (Montir, Ojol, Kurir)
  bengkel_motor() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(20, 20, matStd(0xffffff, { map: texDirt(180, '#6B6A68', '#4A4947', [6, 6]) })));
    const wall = new THREE.Mesh(new THREE.BoxGeometry(11, 4.6, 0.4), matStd(0xffffff, { map: texBrick(181, '#8C5B46', '#665C56', 4, 6, [4, 2]) })); wall.position.set(0, 2.3, -5.0); g.add(shadow(wall, false, true));
    const roof = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.22, 6.2), matStd(0x455A64)); roof.position.set(0, 4.5, -2.4); roof.rotation.x = 0.08; g.add(shadow(roof));
    g.add(createProp('papan_nama', { position: [0, 2.8, -4.6], scale: 1.35, text: 'BENGKEL\nMOTOR', bg: '#1565C0', fg: '#FFF176' }));
    g.add(createProp('motor_ojol', { position: [-1.4, 0, -1.8], rotationY: 0.4, scale: 1.2 }));
    // tumpukan ban bekas + meja perkakas
    for (let i = 0; i < 3; i++) {
      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.14, 8, 16), matStd(0x1D2024, { roughness: 0.9 }));
      tire.rotation.x = Math.PI / 2; tire.position.set(3.2, 0.14 + i * 0.28, -3.2); g.add(shadow(tire));
    }
    g.add(createProp('peti', { position: [2.2, 0, -3.6], scale: 0.9 }));
    return { group: g, anims, camera: { pos: [0.5, 2.4, 6.0], target: [0, 1.7, -3] } };
  },

  // 41. DALAM WARNET MALAM (Anak Warnet, Anak Kos, Pelajar SMA)
  warnet_malam() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(12, 16, matStd(0xffffff, { map: texChecker('#252A36', '#1C202B', 8, 0.2, [4, 5]) })));
    const wall = new THREE.Mesh(new THREE.BoxGeometry(10, 4.4, 0.3), matStd(0x1D2230)); wall.position.set(0, 2.2, -5.5); g.add(wall);
    // deretan bilik komputer menyala neon cyan & pink
    for (const sx of [-2.8, 2.8]) {
      const desk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 9.5), matStd(0x2D3442)); desk.position.set(sx, 0.45, -2.5); g.add(shadow(desk));
      for (const lz of [-0.5, -2.8, -5.0]) {
        const mon = createProp('monitor', { position: [sx, 0.9, lz], rotationY: sx < 0 ? Math.PI / 2 : -Math.PI / 2, scale: 0.72, title: 'WARNET', status: 'ONLINE', accent: sx < 0 ? '#00E5FF' : '#FF4081' });
        g.add(mon);
      }
    }
    const neon = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.14, 0.14), matStd(0x00E5FF, { emissive: 0x00E5FF, emissiveIntensity: 2.5 })); neon.position.set(0, 3.8, -5.2); g.add(neon);
    const pt = new THREE.PointLight(0x40C4FF, 3.5, 13); pt.position.set(0, 3.4, -3.0); g.add(pt);
    return { group: g, anims, camera: { pos: [0, 2.0, 4.6], target: [0, 1.5, -4] } };
  },

  // 42. POS PENDAKIAN GUNUNG BERKABUT (Pendaki, Orang Bunian, Genderuwo)
  gunung_pendakian() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texDirt(185, '#3E362B', '#28221A', [12, 12]) })));
    const tenda = createProp('tenda', { position: [-2.4, 0, -3.6], rotationY: 0.4, scale: 1.35 });
    const api = createProp('api_unggun', { position: [0.3, 0, -2.4], scale: 1.15 });
    const papan = createProp('papan_nama', { position: [2.8, 0, -4.2], rotationY: -0.35, text: 'POS 3\n2400M', bg: '#F5C400', fg: '#111' });
    g.add(tenda, api, papan);
    if (api.userData.animate) anims.push(api.userData.animate);
    [[-6.2, -5.5, 1.7], [-3.8, -8.8, 1.9], [5.8, -5.2, 1.8], [3.5, -9.5, 2.0], [0, -11.5, 2.1]].forEach(([x, z, sc]) => {
      const p = makePine(sc, 0x163226); p.position.set(x, 0, z); g.add(p);
    });
    return { group: g, anims, camera: { pos: [0.3, 2.4, 6.2], target: [0, 1.5, -4] } };
  },

  // 43. TEBING PANTAI SELATAN MALAM (Ratu Pantai Selatan, Pengantin Gaib, Dukun)
  pantai_selatan() {
    const g = new THREE.Group();
    const anims = [];
    // laut gelap bercahaya zamrud
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), matStd(0x082A2A, { roughness: 0.18, metalness: 0.35 }));
    sea.rotation.x = -Math.PI / 2; sea.position.y = -1.2; g.add(sea);
    const cliff = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 9.5, 2.4, 10), matStd(0x363A3B, { flatShading: true, roughness: 0.94 }));
    cliff.position.set(0, -1.2, -1.2); cliff.receiveShadow = true; g.add(cliff);
    const ses = createProp('sesajen', { position: [-1.4, 0, -3.5], scale: 1.3 });
    const kem = createProp('kemenyan', { position: [1.5, 0, -3.2], scale: 1.25 });
    g.add(ses, kem);
    [ses, kem].forEach((p) => p.userData.animate && anims.push(p.userData.animate));
    const emPt = new THREE.PointLight(0x00E676, 4.2, 16); emPt.position.set(0, 2.2, -6.5); g.add(emPt);
    anims.push((t) => { sea.position.y = -1.2 + Math.sin(t * 2) * 0.12; });
    return { group: g, anims, camera: { pos: [0, 2.3, 6.0], target: [0, 1.6, -5] } };
  },

  // 44. PENDOPO DESA PENARI MALAM (Penari Mistis, Siluman Ular, Buto Ijo)
  pendopo_penari() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texDirt(189, '#332C24', '#1F1A15', [10, 10]) })));
    const stage = new THREE.Mesh(new THREE.BoxGeometry(10, 0.55, 7.6), matStd(0xffffff, { map: texWood(190, '#5A3620', '#331D10', 6, [3, 2]) }));
    stage.position.set(0, 0.275, -5.0); g.add(shadow(stage));
    const teak = matStd(0x3D2314);
    for (const [x, z] of [[-4.4, -1.8], [4.4, -1.8], [-4.4, -8.0], [4.4, -8.0]]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.2, 0.32), teak); col.position.set(x, 2.6, z); g.add(shadow(col));
    }
    const roof = new THREE.Mesh(new THREE.ConeGeometry(8.5, 3.2, 4), matStd(0x4D2418, { flatShading: true })); roof.rotation.y = Math.PI / 4; roof.position.set(0, 6.2, -5.0); g.add(shadow(roof));
    const saron = createProp('gamelan_saron', { position: [-2.4, 0.55, -4.8], rotationY: 0.3, scale: 1.15 });
    const gong = createProp('gong_jawa', { position: [2.6, 0.55, -5.5], rotationY: -0.35, scale: 1.25 });
    const ob1 = createProp('obor', { position: [-3.8, 0.55, -2.2], scale: 1.2 });
    const ob2 = createProp('obor', { position: [3.8, 0.55, -2.2], scale: 1.2 });
    g.add(saron, gong, ob1, ob2);
    [saron, gong, ob1, ob2].forEach((p) => p.userData.animate && anims.push(p.userData.animate));
    return { group: g, anims, camera: { pos: [0, 2.6, 6.8], target: [0, 2.0, -4.8] } };
  },

  // 45. SUMUR TUA ANGKER DI HUTAN (Kuntilanak Merah, Sundel Bolong, Pocong Hitam, Leak)
  sumur_angker() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texGrass(192, '#1C3022', '#101E14', [12, 12]) })));
    g.add(createProp('sumur_tua', { position: [0, 0, -4.4], scale: 1.45 }));
    const kem = createProp('kemenyan', { position: [-2.0, 0, -2.8], scale: 1.1 }); g.add(kem);
    if (kem.userData.animate) anims.push(kem.userData.animate);
    g.add(createProp('pohon_kamboja', { position: [-4.2, 0, -6.2], scale: 1.9 }));
    g.add(createProp('pohon_kamboja', { position: [4.4, 0, -5.6], scale: 1.8 }));
    const b1 = createProp('bambu_kuning', { position: [3.6, 0, -2.5], scale: 1.55 }); g.add(b1);
    if (b1.userData.animate) anims.push(b1.userData.animate);
    // pendar mistis dari dalam sumur
    const wellGlow = new THREE.PointLight(0x00E676, 4.5, 11); wellGlow.position.set(0, 1.4, -4.4); g.add(wellGlow);
    return { group: g, anims, camera: { pos: [0.3, 2.3, 5.8], target: [0, 1.6, -4.5] } };
  },

  // 46. PASAR TRADISIONAL KOSONG TENGAH MALAM (Pedagang Malam, Tukang Bakso, Babi Ngepet, Jenglot)
  pasar_malam_sepi() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texDirt(194, '#36322C', '#221F1B', [12, 12]) })));
    const wMat = matStd(0xffffff, { map: texWood(195, '#6B482A', '#3D2716', 5) });
    for (const sx of [-3.6, 3.6]) {
      for (const lz of [-2.5, -7.0]) {
        const stall = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.95, 3.4), wMat); stall.position.set(sx, 0.48, lz); g.add(shadow(stall));
        const tarp = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, 3.8), matStd(sx < 0 ? 0x2E4A62 : 0x5D3A28)); tarp.position.set(sx, 2.75, lz); g.add(shadow(tarp));
      }
    }
    const ger = createProp('gerobak_malam', { position: [0.4, 0, -5.5], rotationY: -0.3, scale: 1.2 });
    const lil = createProp('lilin_pesugihan', { position: [-2.4, 0.96, -2.2], scale: 0.95 });
    g.add(ger, lil);
    [ger, lil].forEach((p) => p.userData.animate && anims.push(p.userData.animate));
    return { group: g, anims, camera: { pos: [0, 2.2, 5.5], target: [0, 1.6, -5.5] } };
  },

  // ===== +10 LOKASI TKP LUAR NEGERI SESUAI KARAKTER =====
  // 47. DEK KAPAL HANTU (Hantu Kapten Kapal, Bajak Laut)
  kapal_hantu() {
    const g = new THREE.Group();
    const anims = [];
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), matStd(0x071A24, { roughness: 0.2 })); sea.rotation.x = -Math.PI / 2; sea.position.y = -1.4; g.add(sea);
    const wMat = matStd(0xffffff, { map: texWood(200, '#4B3626', '#291C13', 8, [3, 6]) });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.4, 18), wMat); deck.position.set(0, -0.2, -4); g.add(shadow(deck, false, true));
    for (const sx of [-3.4, 3.4]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.15, 18), wMat); rail.position.set(sx, 0.58, -4); g.add(shadow(rail));
    }
    // tiang layar & layar robek + kemudi
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 9.5, 10), wMat); mast.position.set(0, 4.75, -7.2); g.add(shadow(mast));
    const sail = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 4.4), matStd(0xC2C8BE, { roughness: 0.92, side: THREE.DoubleSide })); sail.position.set(0, 5.2, -6.9); g.add(sail);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.06, 8, 16), wMat); wheel.position.set(0, 1.45, -3.5); g.add(wheel);
    const gPt = new THREE.PointLight(0x4EFFB2, 4.5, 15); gPt.position.set(0, 3.0, -4.5); g.add(gPt);
    anims.push((t) => { g.rotation.z = Math.sin(t * 1.1) * 0.025; wheel.rotation.z = Math.sin(t * 0.8) * 0.4; });
    return { group: g, anims, camera: { pos: [0, 2.4, 5.8], target: [0, 2.3, -6.5] } };
  },

  // 48. GEREJA GOTIK TUA (Pastor, Biarawati Gelap, Vampir, Reaper)
  gereja_tua() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(16, 26, matStd(0xffffff, { map: texStone(202, '#4A4D56', [5, 8]) })));
    const stMat = matStd(0xffffff, { map: texStone(203, '#444652', [4, 3]) });
    const back = new THREE.Mesh(new THREE.BoxGeometry(14, 9, 0.5), stMat); back.position.set(0, 4.5, -10.5); g.add(back);
    for (const sx of [-6.5, 6.5]) { const sw = new THREE.Mesh(new THREE.BoxGeometry(0.5, 9, 24), stMat); sw.position.set(sx, 4.5, -2); g.add(sw); }
    // jendela kaca patri bercahaya bulan biru-ungu
    const stain = new THREE.Mesh(new THREE.CircleGeometry(1.9, 20), matStd(0x88B4FF, { emissive: 0x5E7BFF, emissiveIntensity: 1.8 })); stain.position.set(0, 5.6, -10.15); g.add(stain);
    // deretan bangku gereja + lilin altar
    const wMat = matStd(0x452A1A);
    for (const sx of [-3.2, 3.2]) for (const lz of [-2.2, -5.2]) {
      const pew = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 0.75), wMat); pew.position.set(sx, 0.45, lz); g.add(shadow(pew));
    }
    const c1 = createProp('lilin', { position: [-1.8, 0, -8.2], scale: 1.35 });
    const c2 = createProp('lilin', { position: [1.8, 0, -8.2], scale: 1.35 });
    g.add(c1, c2);
    [c1, c2].forEach((p) => p.userData.animate && anims.push(p.userData.animate));
    return { group: g, anims, camera: { pos: [0, 2.3, 5.5], target: [0, 2.5, -8] } };
  },

  // 49. HUTAN SALJU WENDIGO (Wendigo, Krampus, Serigala, Survivor)
  hutan_salju_wendigo() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xD8E6F2, { roughness: 0.85 })));
    [[-5.5, -3.5, 1.5], [-3.2, -7.8, 1.8], [5.4, -4.0, 1.6], [3.2, -8.5, 1.9], [-7.5, -9.5, 2.0], [7.2, -9.2, 1.9]].forEach(([x, z, sc]) => {
      const p = makePine(sc, 0x264147); p.position.set(x, 0, z);
      // salju di pucuk pinus
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.85 * sc, 1.15 * sc, 7), matStd(0xEDF5FA, { flatShading: true }));
      cap.position.set(x, 3.9 * sc, z); g.add(p, cap);
    });
    const api = createProp('api_unggun', { position: [-1.5, 0, -3.5], scale: 1.0 }); g.add(api);
    if (api.userData.animate) anims.push(api.userData.animate);
    return { group: g, anims, camera: { pos: [0, 2.4, 6.6], target: [0, 1.8, -5.5] } };
  },

  // 50. RUANG ISOLASI / PENJARA (Pasien Isolasi, Narapidana, Dokter Gila, Polisi)
  ruang_isolasi() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(11, 11, matStd(0xffffff, { map: texChecker('#6E7270', '#545856', 8, 0.75, [3, 3]) })));
    const wMat = matStd(0xffffff, { map: texPlaster(207, '#A6ACA4', 0.85, [3, 2]) });
    const back = new THREE.Mesh(new THREE.BoxGeometry(10, 4.6, 0.35), wMat); back.position.set(0, 2.3, -4.4); g.add(back);
    for (const sx of [-4.6, 4.6]) { const sw = new THREE.Mesh(new THREE.BoxGeometry(0.35, 4.6, 10), wMat); sw.position.set(sx, 2.3, 0); g.add(sw); }
    g.add(createProp('jeruji_penjara', { position: [1.8, 0, -4.0], scale: 1.3 }));
    g.add(createProp('ranjang_tua', { position: [-2.4, 0, -2.5], scale: 1.05 }));
    const cctv = createProp('kamera_cctv', { position: [-3.8, 2.8, -3.6], rotationY: 0.6 }); g.add(cctv);
    if (cctv.userData.animate) anims.push(cctv.userData.animate);
    const pt = new THREE.PointLight(0xC8DCE8, 3.5, 12); pt.position.set(0, 4.0, -1.5); g.add(pt);
    return { group: g, anims, camera: { pos: [0, 2.0, 4.4], target: [0, 1.5, -3] } };
  },

  // 51. AULA RITUAL SEKTE (Pemimpin Sekte, Dokter Wabah, Kolektor Topeng, Entitas Bermata Banyak)
  ruang_sekte() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(18, 18, matStd(0xffffff, { map: texStone(210, '#363238', [5, 5]) })));
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.3, 2.6, 32), matStd(0xFF1744, { emissive: 0xD50000, emissiveIntensity: 2.6, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.03, -2.8); g.add(ring);
    const inner = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.25, 5), matStd(0xFF5252, { emissive: 0xFF1744, emissiveIntensity: 2.4, side: THREE.DoubleSide }));
    inner.rotation.x = -Math.PI / 2; inner.position.set(0, 0.035, -2.8); g.add(inner);
    [[-3.2, -5.2], [3.2, -5.2]].forEach(([x, z]) => g.add(createProp('patung_batu', { position: [x, 0, z], scale: 1.35 })));
    [[-2.2, -1.8], [2.2, -1.8], [0, -5.2]].forEach(([x, z]) => {
      const c = createProp('lilin', { position: [x, 0, z], scale: 1.15 }); g.add(c);
      if (c.userData.animate) anims.push(c.userData.animate);
    });
    const pt = new THREE.PointLight(0xFF3D3D, 3.6, 13); pt.position.set(0, 2.4, -2.8); g.add(pt);
    anims.push((t) => { inner.rotation.z = t * 0.4; });
    return { group: g, anims, camera: { pos: [0, 2.6, 5.6], target: [0, 1.4, -3] } };
  },

  // 52. DALAM LIFT TUA BERKEDIP (Entitas Senyum, Poltergeist, Saksi, Agen)
  dalam_lift() {
    const g = new THREE.Group();
    const anims = [];
    const met = matStd(0xffffff, { map: texMetal(212, '#6A737C', [2, 2]), metalness: 0.65, roughness: 0.4 });
    g.add(makeGround(5.5, 5.5, matStd(0xffffff, { map: texChecker('#3B4046', '#2B3036', 6, 0.4, [2, 2]) })));
    const back = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.2, 0.25), met); back.position.set(0, 2.1, -2.6); g.add(back);
    for (const sx of [-2.5, 2.5]) { const sw = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.2, 5.4), met); sw.position.set(sx, 2.1, 0); g.add(sw); }
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 4.4, 8), matStd(0xCFD8DC, { metalness: 0.85 })); rail.rotation.z = Math.PI / 2; rail.position.set(0, 1.1, -2.35); g.add(rail);
    // panel tombol merah menyala
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.1, 0.08), matStd(0x263238)); panel.position.set(2.3, 1.5, -0.8); panel.rotation.y = -Math.PI / 2; g.add(panel);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.05), matStd(0xFF1744, { emissive: 0xFF1744, emissiveIntensity: 3.0 })); led.position.set(2.26, 2.25, -0.8); led.rotation.y = -Math.PI / 2; g.add(led);
    const tube = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 0.45), matStd(0xE8F8FF, { emissive: 0xC8F0FF, emissiveIntensity: 2.0 })); tube.position.set(0, 4.0, -0.6); g.add(tube);
    const pt = new THREE.PointLight(0xD8F2FF, 3.6, 10); pt.position.set(0, 3.5, -0.6); g.add(pt);
    anims.push((t) => { pt.intensity = Math.sin(t * 28) > 0.72 ? 0.6 : 3.6; });
    return { group: g, anims, camera: { pos: [0, 1.9, 3.1], target: [0, 1.6, -2.5] } };
  },

  // 53. GERBONG KERETA MALAM KOSONG (Pembunuh Bertopeng, Penguntit, Detektif, Saksi)
  gerbong_kereta() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(6, 24, matStd(0xffffff, { map: texChecker('#4A5056', '#3A4046', 6, 0.45, [2, 8]) })));
    const wMat = matStd(0x5A646E, { metalness: 0.4, roughness: 0.55 });
    for (const sx of [-2.8, 2.8]) {
      const lower = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.4, 22), wMat); lower.position.set(sx, 0.7, -6); g.add(lower);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.0, 22), wMat); upper.position.set(sx, 3.4, -6); g.add(upper);
      const bench = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.55, 18), matStd(0x2B4C7E, { roughness: 0.85 })); bench.position.set(sx * 0.82, 0.35, -6); g.add(shadow(bench));
      // tiang pegangan logam
      for (const lz of [-1, -5, -9, -13]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.8, 8), matStd(0xCFD8DC, { metalness: 0.85 })); pole.position.set(sx * 0.55, 1.9, lz); g.add(pole);
      }
    }
    const endWall = new THREE.Mesh(new THREE.BoxGeometry(5.8, 3.9, 0.3), wMat); endWall.position.set(0, 1.95, -16); g.add(endWall);
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 22), matStd(0xCFD8DC)); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.9, -6); g.add(ceil);
    for (const lz of [-2, -8, -14]) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 2.6), matStd(0xE0F7FA, { emissive: 0xB2EBF2, emissiveIntensity: 2.1 })); l.position.set(0, 3.84, lz); g.add(l);
      const pt = new THREE.PointLight(0xC8F0F8, 2.8, 10); pt.position.set(0, 3.4, lz); g.add(pt);
    }
    return { group: g, anims, camera: { pos: [0, 1.9, 3.8], target: [0, 1.6, -10] } };
  },

  // 54. KANTOR DETEKTIF / MARKAS 911 MALAM (Detektif, Operator 911, Hacker, Bos, Agen)
  ruang_kantor_malam(opts = {}) {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(14, 14, matStd(0xffffff, { map: texWood(216, '#5A412C', '#382618', 6, [4, 4]) })));
    const wall = new THREE.Mesh(new THREE.BoxGeometry(12, 5.2, 0.35), matStd(0xffffff, { map: texPlaster(217, '#585E64', 0.45, [3, 2]) })); wall.position.set(0, 2.6, -5.2); g.add(wall);
    const desk = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 1.3), matStd(0xffffff, { map: texWood(218, '#6B4428', '#3F2715', 4) })); desk.position.set(0, 0.45, -2.0); g.add(shadow(desk));
    const mon = createProp('monitor', { position: [-0.7, 0.9, -2.1], rotationY: 0.2, scale: 0.8, title: '911 CALL', status: 'ACTIVE', accent: '#FF5252' });
    const tel = createProp('telepon_jadul', { position: [0.9, 0.9, -1.9], scale: 0.72 });
    const board = createProp('papan_bukti', { position: [-3.2, 0, -4.4], rotationY: 0.25, scale: 1.25, lang: opts.lang || 'en' });
    const clk = createProp('jam_dinding', { position: [3.2, 2.6, -4.95], scale: 0.95 });
    g.add(mon, tel, board, clk);
    [mon, tel, clk].forEach((p) => p.userData.animate && anims.push(p.userData.animate));
    const pt = new THREE.PointLight(0xFFD89B, 4.0, 13); pt.position.set(0, 3.6, -1.8); g.add(pt);
    return { group: g, anims, camera: { pos: [0.4, 2.2, 4.6], target: [-0.2, 1.6, -3.5] } };
  },

  // 55. RUANG TAHTA VAMPIR / KASTIL GELAP (Vampir, Vampir Bangsawan, Raja, Reaper)
  kastil_drakula() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(18, 24, matStd(0xffffff, { map: texChecker('#2B2632', '#1C1822', 8, 0.35, [5, 7]) })));
    const carpet = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 18), matStd(0x8E1020, { roughness: 0.9 })); carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.02, -4); g.add(carpet);
    const dais = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.5, 4.2), matStd(0x3D3A48)); dais.position.set(0, 0.25, -7.8); g.add(shadow(dais));
    const coffin = createProp('peti_mati', { position: [0, 0.5, -7.8], rotationY: Math.PI / 2, scale: 1.35 });
    const c1 = createProp('lilin', { position: [-2.6, 0.5, -6.5], scale: 1.35 });
    const c2 = createProp('lilin', { position: [2.6, 0.5, -6.5], scale: 1.35 });
    g.add(coffin, c1, c2);
    [coffin, c1, c2].forEach((p) => p.userData.animate && anims.push(p.userData.animate));
    for (const sx of [-5.2, 5.2]) for (const lz of [-2, -6.5]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 8.5, 10), matStd(0x3C3947)); col.position.set(sx, 4.25, lz); g.add(shadow(col));
    }
    const purp = new THREE.PointLight(0x9C6CFF, 3.8, 16); purp.position.set(0, 5.5, -5.5); g.add(purp);
    return { group: g, anims, camera: { pos: [0, 2.4, 5.8], target: [0, 1.8, -7] } };
  },

  // 56. JALAN HUTAN BERKABUT (Sheriff, Polisi, Psikopat Karung, Slender, Survivor)
  jalanan_hutan_malam(opts = {}) {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texGrass(222, '#1A2D24', '#101D17', [12, 12]) })));
    const road = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 42), matStd(0xffffff, { map: texAsphalt(223, true, [2, 10]) })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, -8); g.add(road);
    g.add(createProp('rambu_stop', { position: [2.8, 0, -4.5], scale: 1.3 }));
    const tape = createProp('pita_polisi', { position: [-1.2, 0, -5.8], rotationY: 0.25, scale: 1.25, lang: opts.lang || 'en' }); g.add(tape);
    if (tape.userData.animate) anims.push(tape.userData.animate);
    g.add(createProp('mobil_kartun', { position: [-2.6, 0, -2.5], rotationY: 1.15, scale: 1.35, color: 0x263238 }));
    [[-5.2, -3.5, 1.6], [-4.5, -8.5, 1.85], [5.0, -3.2, 1.7], [4.6, -9.0, 1.9], [-6.8, -12, 2.0], [6.5, -12, 2.0]].forEach(([x, z, sc]) => {
      const p = makePine(sc, 0x162E24); p.position.set(x, 0, z); g.add(p);
    });
    return { group: g, anims, camera: { pos: [0.4, 2.2, 5.8], target: [0, 1.7, -6.5] } };
  },

  // ===== +8 TKP UMUM INDONESIA =====
  // 57. PERSAWAHAN & SAUNG BAMBU
  sawah_desa() {
    const g = new THREE.Group();
    const anims = [];
    // petak sawah hijau muda + pematang tanah tengah
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texGrass(230, '#6AB53E', '#539A2E', [12, 12]), roughness: 0.9 })));
    const path = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 28), matStd(0xffffff, { map: texDirt(231, '#9E784B', '#7B5A34', [1, 8]) }));
    path.position.set(0, 0.07, -6); g.add(shadow(path, false, true));
    // pematang melintang pembatas petak sawah
    for (const pz of [-4.5, -10.5]) {
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(28, 0.16, 0.65), matStd(0x8D6B42)); ridge.position.set(0, 0.08, pz); g.add(ridge);
    }
    // rumpun padi hijau-kekuningan bergoyang pelan di kiri & kanan
    const stalks = [];
    const padiMat = matStd(0x8BC34A, { roughness: 0.85 });
    const ripeMat = matStd(0xD4B838, { roughness: 0.85 });
    for (let z = 1.0; z >= -11; z -= 1.8) {
      for (const side of [-1, 1]) {
        for (let c = 0; c < 3; c++) {
          const x = side * (2.2 + c * 1.45);
          const clump = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.85, 6), (c + Math.round(z)) % 2 ? padiMat : ripeMat);
          clump.position.set(x, 0.42, z); g.add(clump); stalks.push({ clump, ph: x + z });
        }
      }
    }
    // saung bambu beratap jerami di kanan belakang
    const saung = new THREE.Group(); saung.position.set(4.5, 0, -7.2); saung.rotation.y = -0.35;
    const bam = matStd(0x9C7E48);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.25, 2.8), bam); deck.position.y = 0.7; saung.add(deck);
    for (const [px, pz] of [[-1.4, -1.2], [1.4, -1.2], [-1.4, 1.2], [1.4, 1.2]]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.6, 7), bam); p.position.set(px, 1.3, pz); saung.add(p);
    }
    const thatch = new THREE.Mesh(new THREE.ConeGeometry(2.9, 1.45, 4), matStd(0xB8934A, { flatShading: true })); thatch.rotation.y = Math.PI / 4; thatch.position.y = 3.25; saung.add(thatch);
    g.add(shadow(saung));
    // gunung & bukit jauh + pohon kelapa/rindang
    const mMat = matStd(0x4C8C68, { flatShading: true, roughness: 0.95 });
    [[-12, -26, 11, 8], [10, -28, 13, 9.5]].forEach(([x, z, r, h]) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), mMat); m.position.set(x, h / 2 - 0.5, z); g.add(m);
    });
    const tr = makeLowPolyTree(1.3, 0x3F9B42); tr.position.set(-5.8, 0, -8.5); g.add(tr);
    anims.push((t) => stalks.forEach(({ clump, ph }) => { clump.rotation.z = Math.sin(t * 2.1 + ph) * 0.08; }));
    return { group: g, anims, camera: { pos: [-0.4, 2.6, 7.2], target: [0.4, 1.6, -6] } };
  },

  // 58. DEPAN MINIMARKET & PARKIRAN (Ojol, Kurir, Anak Kos, Tukang Parkir)
  minimarket(opts = {}) {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texAsphalt(233, false, [8, 8]) })));
    const curb = new THREE.Mesh(new THREE.BoxGeometry(16, 0.24, 5.0), matStd(0xCFD8DC)); curb.position.set(0, 0.12, -4.8); g.add(shadow(curb, false, true));
    // bangunan minimarket dengan lis merah-biru-kuning ikonik
    const shop = new THREE.Mesh(new THREE.BoxGeometry(12, 4.6, 4.5), matStd(0xF5F7FA)); shop.position.set(0, 2.54, -8.2); g.add(shadow(shop));
    const sRed = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.45, 4.7), matStd(0xE53935)); sRed.position.set(0, 4.6, -8.2); g.add(sRed);
    const sYel = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.28, 4.7), matStd(0xFDD835)); sYel.position.set(0, 4.24, -8.2); g.add(sYel);
    const sBlu = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.35, 4.7), matStd(0x1E88E5)); sBlu.position.set(0, 3.92, -8.2); g.add(sBlu);
    // kaca depan terang + bingkai pintu geser + rak display minimarket di balik kaca
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 2.75), matStd(0x2B4A62, { emissive: 0x4FC3F7, emissiveIntensity: 0.32, roughness: 0.12 })); glass.position.set(0, 1.65, -5.93); g.add(glass);
    const frameMat = matStd(0xECEFF1, { metalness: 0.4 });
    for (const fx of [-4.5, -1.35, 0, 1.35, 4.5]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.8, 0.08), frameMat); bar.position.set(fx, 1.65, -5.9); g.add(bar);
    }
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(9.1, 0.12, 0.08), frameMat); topBar.position.set(0, 3.02, -5.9); g.add(topBar);
    const shelfCols = [0xEF5350, 0xFFCA28, 0x66BB6A, 0x42A5F5];
    for (let i = 0; i < 4; i++) {
      const disp = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.32), matStd(shelfCols[i], { emissive: shelfCols[i], emissiveIntensity: 0.35 }));
      disp.position.set(i < 2 ? -2.9 : 2.9, 1.2 + (i % 2) * 0.72, -5.91); g.add(disp);
    }
    g.add(createProp('papan_nama', { position: [-4.6, 0, -2.5], scale: 1.35, text: opts.lang === 'en' ? 'MINI\nMART' : 'MART\n24 JAM', bg: '#1E88E5', fg: '#FFF176' }));
    g.add(createProp('motor_ojol', { position: [3.2, 0, -1.8], rotationY: -2.2, scale: 1.15 }));
    g.add(createProp('meja_kursi', { position: [-2.2, 0.24, -4.2], scale: 0.9 }));
    return { group: g, anims, camera: { pos: [0.4, 2.6, 6.8], target: [0, 2.0, -5.5] } };
  },

  // 59. HALAMAN SEKOLAH & TIANG BENDERA (Pelajar SMA, Guru)
  halaman_sekolah() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texChecker('#D6DCE0', '#BFC8CE', 8, 0, [10, 10]) })));
    // gedung kelas memanjang + teras pilar + atap genteng
    const bldg = new THREE.Mesh(new THREE.BoxGeometry(16, 4.2, 4.5), matStd(0xF6F2E4)); bldg.position.set(0, 2.1, -9.2); g.add(shadow(bldg));
    const roof = new THREE.Mesh(new THREE.BoxGeometry(16.8, 1.5, 5.4), matStd(0xA8422B)); roof.position.set(0, 4.8, -9.2); g.add(shadow(roof));
    for (const sx of [-6, -2, 2, 6]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.8, 0.32), matStd(0xE8E2D0)); col.position.set(sx, 1.9, -6.4); g.add(shadow(col));
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.3), matStd(0x90CAF9, { roughness: 0.2 })); win.position.set(sx, 2.4, -6.92); g.add(win);
    }
    // tiang bendera merah-putih berkibar di tengah lapangan
    const ped = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 1.1), matStd(0xCFD8DC)); ped.position.set(0, 0.225, -3.5); g.add(shadow(ped));
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 5.4, 8), matStd(0xECEFF1, { metalness: 0.6 })); pole.position.set(0, 3.1, -3.5); g.add(shadow(pole));
    const flag = new THREE.Group(); flag.position.set(0.06, 5.2, -3.5);
    const fRed = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.45), matStd(0xD32F2F, { side: THREE.DoubleSide })); fRed.position.set(0.72, 0.225, 0);
    const fWht = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.45), matStd(0xFFFFFF, { side: THREE.DoubleSide })); fWht.position.set(0.72, -0.225, 0);
    flag.add(fRed, fWht); g.add(flag);
    [[-7.2, -3.5, 1.35], [7.2, -3.8, 1.4]].forEach(([x, z, sc]) => { const t = makeLowPolyTree(sc, 0x43A047); t.position.set(x, 0, z); g.add(t); });
    anims.push((t) => { flag.rotation.y = Math.sin(t * 3.5) * 0.22; });
    return { group: g, anims, camera: { pos: [0.5, 2.8, 7.6], target: [0, 2.4, -5.5] } };
  },

  // 60. PERON STASIUN KERETA SIANG (KRL / Komuter)
  stasiun_krl() {
    const g = new THREE.Group();
    const anims = [];
    const plat = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.8, 30), matStd(0xffffff, { map: texChecker('#DCE2E6', '#C0C8CE', 8, 0, [3, 10]) })); plat.position.set(-1.5, -0.4, -7); g.add(shadow(plat, false, true));
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.82, 30), matStd(0xFDD835)); line.position.set(2.5, -0.39, -7); g.add(line);
    // kanopi peron biru cerah terlihat jelas di bingkai kamera
    const roof = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.28, 28), matStd(0x1E88E5)); roof.position.set(-1.6, 3.65, -7); g.add(shadow(roof));
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 28), matStd(0x1565C0)); fascia.position.set(2.8, 3.55, -7); g.add(fascia);
    for (const pz of [-1.5, -7.5, -13.5]) {
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 3.65, 10), matStd(0xECEFF1)); pil.position.set(-2.3, 1.825, pz); g.add(shadow(pil));
    }
    // kereta komuter merah-putih di jalur kanan
    const train = new THREE.Group(); train.position.set(4.5, 1.25, -7);
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.9, 18), matStd(0xF5F7FA)); train.add(body);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.66, 0.55, 18.05), matStd(0xD32F2F)); stripe.position.y = -0.3; train.add(stripe);
    for (let z = -6; z <= 6; z += 3) {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.0), matStd(0x37474F, { roughness: 0.2 })); w.rotation.y = -Math.PI / 2; w.position.set(-1.32, 0.45, z); train.add(w);
    }
    g.add(shadow(train));
    g.add(createProp('papan_nama', { position: [-3.8, 0, -4.5], rotationY: 0.35, text: 'STASIUN\nJALUR 1', bg: '#FFFFFF', fg: '#1565C0' }));
    return { group: g, anims, camera: { pos: [-1.2, 2.3, 5.6], target: [0.5, 1.8, -6.5] } };
  },

  // 61. PASAR TRADISIONAL SIANG (Ibu Warung, Tukang Bakso, Warga)
  pasar_pagi() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texStone(237, '#9A9EA2', [10, 10]) })));
    const wMat = matStd(0xffffff, { map: texWood(238, '#9C6D40', '#6E4A28', 5) });
    const tarpCols = [0x1E88E5, 0xE53935, 0x43A047, 0xFB8C00];
    const fruitCols = [0xFF7043, 0x66BB6A, 0xFFEE58, 0xEC407A];
    let idx = 0;
    for (const sx of [-3.6, 3.6]) {
      for (const lz of [-2.2, -6.6]) {
        const tbl = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.95, 3.2), wMat); tbl.position.set(sx, 0.48, lz); g.add(shadow(tbl));
        const tp = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.12, 3.6), matStd(tarpCols[idx % 4])); tp.position.set(sx, 2.85, lz); tp.rotation.z = sx < 0 ? -0.14 : 0.14; g.add(shadow(tp));
        for (let b = 0; b < 3; b++) {
          const crate = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.36, 0.8), matStd(fruitCols[(idx + b) % 4])); crate.position.set(sx, 1.14, lz - 0.9 + b * 0.9); g.add(shadow(crate));
        }
        idx++;
      }
    }
    g.add(createProp('spanduk_warung', { position: [0, 0, -9.8], scale: 1.55, text: 'PASAR\nPAGI', bg: '#2E7D32', fg: '#FFF59D', border: '#FFFFFF' }));
    return { group: g, anims, camera: { pos: [0, 2.4, 5.8], target: [0, 1.6, -5.5] } };
  },

  // 62. ALUN-ALUN / TAMAN KOTA SIANG
  taman_alun() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texGrass(240, '#4CA844', '#398A32', [12, 12]) })));
    // plaza lingkaran batu tengah + air mancur
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.8, 0.14, 24), matStd(0xffffff, { map: texStone(241, '#B8BEC4', [5, 5]) })); plaza.position.set(0, 0.07, -3.5); g.add(shadow(plaza, false, true));
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, 0.55, 18), matStd(0xCFD8DC)); basin.position.set(0, 0.42, -3.8); g.add(shadow(basin));
    const water = new THREE.Mesh(new THREE.CircleGeometry(1.62, 18), matStd(0x29B6F6, { roughness: 0.12 })); water.rotation.x = -Math.PI / 2; water.position.set(0, 0.71, -3.8); g.add(water);
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 1.4, 10), matStd(0xB0BEC5)); spout.position.set(0, 1.1, -3.8); g.add(shadow(spout));
    const splash = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), matStd(0x81D4FA, { emissive: 0x4FC3F7, emissiveIntensity: 0.4, transparent: true, opacity: 0.78 })); splash.position.set(0, 1.9, -3.8); g.add(splash);
    [[-6.5, -5.5, 1.45], [6.5, -5.5, 1.5], [-4.5, -10, 1.6], [4.5, -10, 1.55]].forEach(([x, z, sc]) => { const t = makeLowPolyTree(sc, 0x43A047); t.position.set(x, 0, z); g.add(t); });
    anims.push((t) => { splash.scale.set(0.9 + Math.sin(t * 7) * 0.15, 0.85 + Math.cos(t * 9) * 0.25, 0.9 + Math.sin(t * 7) * 0.15); });
    return { group: g, anims, camera: { pos: [0, 2.7, 6.8], target: [0, 1.6, -4] } };
  },

  // 63. RUANG TAMU RUMAH INDONESIA (Stiman, Pak RT, Keluarga)
  ruang_tamu_indo() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(12, 12, matStd(0xffffff, { map: texChecker('#EFECE4', '#DFDACD', 8, 0, [4, 4]) })));
    const wMat = matStd(0xECE6D8, { roughness: 0.85 });
    const back = new THREE.Mesh(new THREE.BoxGeometry(11, 4.6, 0.3), wMat); back.position.set(0, 2.3, -4.6); g.add(shadow(back, false, true));
    for (const sx of [-5.2, 5.2]) { const sw = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.6, 11), wMat); sw.position.set(sx, 2.3, 0); g.add(sw); }
    // sofa empuk + meja tamu + karpet
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.0), matStd(0xC62828, { roughness: 0.95 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.02, -1.8); g.add(rug);
    const sofaMat = matStd(0x3F6A8A, { roughness: 0.88 });
    const sBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.58, 1.15), sofaMat); sBase.position.set(0, 0.3, -3.5); g.add(shadow(sBase));
    const sBack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.95, 0.28), sofaMat); sBack.position.set(0, 0.92, -3.98); g.add(shadow(sBack));
    const table = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.45, 0.95), matStd(0xffffff, { map: texWood(243, '#8D5E34', '#5E3C1E', 4) })); table.position.set(0, 0.225, -1.6); g.add(shadow(table));
    const clk = createProp('jam_dinding', { position: [-2.6, 2.8, -4.38], scale: 0.9 }); g.add(clk);
    if (clk.userData.animate) anims.push(clk.userData.animate);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.6), matStd(0xB3E5FC, { emissive: 0x81D4FA, emissiveIntensity: 0.6 })); win.position.set(2.4, 2.4, -4.4); g.add(win);
    const pt = new THREE.PointLight(0xFFF6E0, 4.2, 14); pt.position.set(0, 3.8, -1.5); g.add(pt);
    return { group: g, anims, camera: { pos: [0, 2.1, 4.6], target: [0, 1.4, -3] } };
  },

  // 64. KEDAI KOPI / KAFE NONGKRONG
  kafe_kopi(opts = {}) {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(14, 14, matStd(0xffffff, { map: texWood(245, '#8C5E36', '#5E3C20', 8, [4, 4]) })));
    const brick = matStd(0xffffff, { map: texBrick(246, '#9B4C3B', '#C9BDB0', 4, 8, [4, 2]) });
    const back = new THREE.Mesh(new THREE.BoxGeometry(12, 4.8, 0.35), brick); back.position.set(0, 2.4, -5.0); g.add(back);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.15, 1.2), matStd(0xffffff, { map: texWood(247, '#5C3A21', '#382012', 5) })); bar.position.set(0, 0.575, -3.4); g.add(shadow(bar));
    const esp = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.65, 0.65), matStd(0xCFD8DC, { metalness: 0.75, roughness: 0.25 })); esp.position.set(-1.2, 1.48, -3.4); g.add(shadow(esp));
    const menuFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.35, 0.12), matStd(0x5C3A21)); menuFrame.position.set(0, 2.65, -4.78); g.add(menuFrame);
    const menuTex = texSign(opts.lang === 'en' ? 'COFFEE • LATTE\nESPRESSO • TEA' : 'KOPI SUSU • TEH\nESPRESSO • KUE', '#1C2420', '#FFF8E1', '#D4A359');
    const menuFace = new THREE.Mesh(new THREE.PlaneGeometry(2.38, 1.14), matStd(0xffffff, { map: menuTex })); menuFace.position.set(0, 2.65, -4.71); g.add(menuFace);
    g.add(createProp('meja_kursi', { position: [-2.8, 0, -0.8], rotationY: 0.3, scale: 0.95 }));
    g.add(createProp('meja_kursi', { position: [2.8, 0, -0.8], rotationY: -0.3, scale: 0.95 }));
    for (const lx of [-2.0, 0, 2.0]) {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), matStd(0xFFF5C4, { emissive: 0xFFB74D, emissiveIntensity: 2.6 })); bulb.position.set(lx, 3.6, -2.5); g.add(bulb);
    }
    const pt = new THREE.PointLight(0xFFD99E, 4.5, 14); pt.position.set(0, 3.4, -2.0); g.add(pt);
    return { group: g, anims, camera: { pos: [0, 2.1, 4.8], target: [0, 1.6, -3.5] } };
  },

  // ===== +8 TKP UMUM LUAR NEGERI =====
  // 65. DINER RETRO AMERIKA
  diner_amerika() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(16, 16, matStd(0xffffff, { map: texChecker('#F5F5F5', '#1E2228', 8, 0, [5, 5]), roughness: 0.35 })));
    const back = new THREE.Mesh(new THREE.BoxGeometry(14, 5.0, 0.35), matStd(0x64B5F6, { roughness: 0.6 })); back.position.set(0, 2.5, -5.2); g.add(back);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.1, 1.3), matStd(0xE53935, { roughness: 0.35 })); bar.position.set(0, 0.55, -3.4); g.add(shadow(bar));
    const top = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.1, 1.45), matStd(0xECEFF1, { metalness: 0.5 })); top.position.set(0, 1.15, -3.4); g.add(top);
    for (let x = -2.6; x <= 2.6; x += 1.3) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.72, 8), matStd(0xCFD8DC, { metalness: 0.8 })); leg.position.set(x, 0.36, -2.2);
      const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 14), matStd(0xD32F2F)); seat.position.set(x, 0.76, -2.2);
      g.add(shadow(leg), shadow(seat));
    }
    const nTex = texNeon('DINER', '#FF2E93', '#150B20');
    const sign = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, 0.18), new THREE.MeshStandardMaterial({ map: nTex, emissiveMap: nTex, emissive: 0xffffff, emissiveIntensity: 1.6 }));
    sign.position.set(0, 3.4, -4.9); g.add(sign);
    const pt = new THREE.PointLight(0xFFF3E0, 4.6, 15); pt.position.set(0, 3.8, -1.5); g.add(pt);
    return { group: g, anims, camera: { pos: [0.4, 2.2, 5.0], target: [0, 1.6, -3.5] } };
  },

  // 66. LORONG SUPERMARKET
  supermarket() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(12, 26, matStd(0xffffff, { map: texChecker('#F2F5F8', '#DFE6EC', 8, 0, [3, 8]), roughness: 0.3 })));
    const shelfMat = matStd(0xECEFF1);
    const itemCols = [0xEF5350, 0x42A5F5, 0x66BB6A, 0xFFCA28, 0xAB47BC, 0xFFA726];
    for (const sx of [-3.2, 3.2]) {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.0, 18), shelfMat); rack.position.set(sx, 1.5, -6); g.add(shadow(rack));
      for (let z = 0; z >= -12; z -= 1.6) {
        for (let y = 0.7; y <= 2.4; y += 0.85) {
          const box = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.52, 0.9), matStd(itemCols[Math.abs(Math.round(z * 2 + y * 3 + sx)) % itemCols.length]));
          box.position.set(sx + (sx < 0 ? 0.52 : -0.52), y, z); g.add(box);
        }
      }
    }
    for (const lz of [-2, -8, -14]) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 0.4), matStd(0xFFFFFF, { emissive: 0xFFFFFF, emissiveIntensity: 2.0 })); lamp.position.set(0, 4.4, lz); g.add(lamp);
      const pt = new THREE.PointLight(0xFFFFFF, 3.2, 12); pt.position.set(0, 3.8, lz); g.add(pt);
    }
    return { group: g, anims, camera: { pos: [0, 2.0, 4.8], target: [0, 1.6, -8] } };
  },

  // 67. TERMINAL BANDARA (Pilot, Traveler, Agen)
  bandara_gate() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(24, 18, matStd(0xffffff, { map: texChecker('#DCE4EC', '#C4D0DC', 8, 0, [6, 5]), roughness: 0.25 })));
    // jendela kaca besar menghadap langit & pesawat di luar
    const frameMat = matStd(0x455A64, { metalness: 0.6 });
    for (let x = -8; x <= 8; x += 4) {
      const mul = new THREE.Mesh(new THREE.BoxGeometry(0.24, 6.2, 0.3), frameMat); mul.position.set(x, 3.1, -6.5); g.add(mul);
    }
    const sill = new THREE.Mesh(new THREE.BoxGeometry(18, 0.9, 0.4), frameMat); sill.position.set(0, 0.45, -6.5); g.add(sill);
    // pesawat stylized di landasan luar jendela
    const plane = new THREE.Group(); plane.position.set(2.5, 1.8, -16); plane.rotation.y = 0.2;
    const fus = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.85, 9.5, 14), matStd(0xFFFFFF)); fus.rotation.z = Math.PI / 2; plane.add(fus);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 0.25), matStd(0x1E88E5)); tail.position.set(-4.2, 1.5, 0); plane.add(tail);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 8.5), matStd(0xCFD8DC)); plane.add(wing);
    g.add(plane);
    // papan informasi penerbangan + kursi tunggu
    g.add(createProp('monitor', { position: [-3.4, 1.2, -5.2], rotationY: 0.25, scale: 1.35, title: 'GATE B12', status: 'BOARDING', accent: '#FFD54F' }));
    for (const sx of [1.2, 3.2]) {
      const ch = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 0.75), matStd(0x1E3A68)); ch.position.set(sx, 0.45, -3.5); g.add(shadow(ch));
    }
    return { group: g, anims, camera: { pos: [-0.4, 2.3, 5.8], target: [0.4, 1.9, -7] } };
  },

  // 68. PERPUSTAKAAN KLASIK (Guru, Ilmuwan, Detektif)
  perpustakaan() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(16, 16, matStd(0xffffff, { map: texWood(250, '#6E4628', '#422815', 7, [4, 4]) })));
    const wMat = matStd(0xffffff, { map: texWood(251, '#5A361E', '#361E10', 6) });
    const bookCols = [0xC62828, 0x1565C0, 0x2E7D32, 0xF9A825, 0x6A1B9A, 0x5D4037];
    // rak buku menjulang di belakang & samping
    for (const [bx, bz, ry] of [[0, -5.6, 0], [-4.6, -3.5, Math.PI / 2], [4.6, -3.5, -Math.PI / 2]]) {
      const shelf = new THREE.Group(); shelf.position.set(bx, 0, bz); shelf.rotation.y = ry;
      const caseBox = new THREE.Mesh(new THREE.BoxGeometry(5.8, 4.6, 0.65), wMat); caseBox.position.y = 2.3; shelf.add(caseBox);
      for (let y = 0.6; y <= 3.8; y += 0.8) {
        for (let x = -2.3; x <= 2.3; x += 0.34) {
          const bk = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 0.45), matStd(bookCols[Math.abs(Math.round(x * 7 + y * 5)) % bookCols.length]));
          bk.position.set(x, y, 0.16); shelf.add(bk);
        }
      }
      g.add(shadow(shelf));
    }
    g.add(createProp('meja_kursi', { position: [0, 0, -1.6], scale: 1.15 }));
    g.add(createProp('tangga_kayu', { position: [2.2, 0, -4.9], scale: 1.25 }));
    const lamp = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.22, 10), matStd(0x2E7D32, { emissive: 0x1B5E20, emissiveIntensity: 0.8 })); lamp.position.set(0.45, 1.35, -1.6); g.add(lamp);
    const pt = new THREE.PointLight(0xFFD996, 4.4, 14); pt.position.set(0, 3.2, -2.0); g.add(pt);
    return { group: g, anims, camera: { pos: [0, 2.2, 4.8], target: [0, 1.8, -4] } };
  },

  // 69. TAMAN HIBURAN / KARNAVAL SIANG
  taman_hiburan() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texStone(254, '#D8CFC2', [10, 10]) })));
    // bianglala raksasa berputar di latar belakang!
    const ferris = new THREE.Group(); ferris.position.set(0, 6.2, -13.5);
    const wheel = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(4.8, 0.18, 8, 24), matStd(0xF5C400, { metalness: 0.4 })); wheel.add(rim);
    const cabCols = [0xE53935, 0x1E88E5, 0x43A047, 0xFB8C00, 0xAB47BC, 0x00ACC1];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 9.6, 6), matStd(0xECEFF1)); sp.rotation.z = a; wheel.add(sp);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.85), matStd(cabCols[i % cabCols.length]));
      cab.position.set(Math.cos(a) * 4.8, Math.sin(a) * 4.8, 0); wheel.add(cab);
    }
    ferris.add(wheel);
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 7.2, 8), matStd(0x37474F));
      leg.position.set(s * 2.1, -3.2, 0); leg.rotation.z = s * 0.28; ferris.add(leg);
    }
    g.add(shadow(ferris));
    // gerai karnaval warna-warni kiri & kanan
    for (const [bx, col] of [[-4.8, 0xE53935], [4.8, 0x1E88E5]]) {
      const booth = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.6, 2.4), matStd(0xFFF8E1)); booth.position.set(bx, 1.3, -5.5); g.add(shadow(booth));
      const top = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.3, 4), matStd(col, { flatShading: true })); top.rotation.y = Math.PI / 4; top.position.set(bx, 3.25, -5.5); g.add(shadow(top));
    }
    anims.push((t) => { wheel.rotation.z = t * 0.35; });
    return { group: g, anims, camera: { pos: [0, 2.8, 7.2], target: [0, 3.2, -8] } };
  },

  // 70. PABRIK & BAN BERJALAN (Robot, Ilmuwan, Tukang)
  pabrik_mesin() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(20, 20, matStd(0xffffff, { map: texMetal(256, '#56606B', [5, 5]) })));
    const wall = new THREE.Mesh(new THREE.BoxGeometry(16, 6, 0.4), matStd(0xffffff, { map: texMetal(257, '#434C56', [4, 2]) })); wall.position.set(0, 3, -6.2); g.add(wall);
    // ban berjalan horizontal + kotak paket melaju deterministik
    const belt = new THREE.Mesh(new THREE.BoxGeometry(10, 0.9, 1.5), matStd(0x263238, { metalness: 0.5 })); belt.position.set(0, 0.45, -2.5); g.add(shadow(belt));
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(10.05, 0.22, 1.55), matStd(0xF5C400, { map: texCautionStripe([8, 1]) })); stripe.position.set(0, 0.16, -2.5); g.add(stripe);
    const crates = [];
    for (let i = 0; i < 4; i++) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.75, 0.85), matStd(0xC69760)); c.position.set(-4 + i * 2.5, 1.28, -2.5); g.add(shadow(c)); crates.push(c);
    }
    const gears = createProp('roda_gigi', { position: [-3.2, 1.2, -5.2], scale: 2.2 });
    const btn = createProp('tombol_besar', { position: [3.2, 0, -1.2], scale: 0.85 });
    g.add(gears, btn);
    [gears, btn].forEach((p) => p.userData.animate && anims.push(p.userData.animate));
    anims.push((t) => crates.forEach((c, i) => { c.position.x = (((i * 2.5 + t * 1.4) % 10) - 5); }));
    for (const lx of [-3.2, 3.2]) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 0.35), matStd(0xFFFDE7, { emissive: 0xFFE082, emissiveIntensity: 2.2 })); lamp.position.set(lx, 4.5, -3.2); g.add(lamp);
    }
    const pt = new THREE.PointLight(0xFFF6DF, 6.2, 20); pt.position.set(0, 4.4, -1.6); g.add(pt);
    const fill = new THREE.PointLight(0xDCEBFF, 3.2, 16); fill.position.set(-3.2, 3.2, -3.5); g.add(fill);
    return { group: g, anims, camera: { pos: [0, 2.6, 5.8], target: [0, 1.6, -3.5] } };
  },

  // 71. AULA MUSEUM SEJARAH (Cerita Sejarah, Edukasi, Detektif, Pencurian)
  museum_sejarah() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(18, 18, matStd(0xffffff, { map: texChecker('#EAE6DC', '#D4CEBF', 8, 0, [5, 5]), roughness: 0.25 })));
    const wall = new THREE.Mesh(new THREE.BoxGeometry(14, 5.8, 0.4), matStd(0xE0D7C5)); wall.position.set(0, 2.9, -5.8); g.add(wall);
    // etalase kaca tengah memamerkan piala emas + tiang pembatas beludru merah
    const ped = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.15, 1.5), matStd(0xF5F2EB)); ped.position.set(0, 0.58, -3.0); g.add(shadow(ped));
    const caseGlass = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.45, 1.42), new THREE.MeshStandardMaterial({ color: 0xE0F7FA, transparent: true, opacity: 0.26, roughness: 0.08 })); caseGlass.position.set(0, 1.88, -3.0); g.add(caseGlass);
    const trophy = createProp('piala', { position: [0, 1.16, -3.0], scale: 1.05 }); g.add(trophy);
    if (trophy.userData.animate) anims.push(trophy.userData.animate);
    const goldMat = matStd(0xD4AF37, { metalness: 0.8, roughness: 0.28 });
    for (const sx of [-1.45, 1.45]) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.88, 10), goldMat); st.position.set(sx, 0.44, -1.85); g.add(shadow(st));
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), goldMat); ball.position.set(sx, 0.9, -1.85); g.add(ball);
    }
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.9, 8), matStd(0xB71C1C, { roughness: 0.8 }));
    rope.rotation.z = Math.PI / 2; rope.position.set(0, 0.72, -1.85); g.add(rope);
    // 2 lukisan berbingkai emas lengkap dengan ornamen lukisan klasik di dinding belakang
    for (const [px, bg, acc1, acc2] of [[-3.6, 0x2E5A88, 0xF5C400, 0x66BB6A], [3.6, 0x8E3B2E, 0xFFE0B2, 0x263238]]) {
      const fr = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.9, 0.14), matStd(0xC9A23F, { metalness: 0.7 })); fr.position.set(px, 3.0, -5.5); g.add(fr);
      const art = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 1.55), matStd(bg)); art.position.set(px, 3.0, -5.42); g.add(art);
      const sun = new THREE.Mesh(new THREE.CircleGeometry(0.28, 14), matStd(acc1)); sun.position.set(px - 0.45, 3.28, -5.4); g.add(sun);
      const hill = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.72, 3), matStd(acc2)); hill.position.set(px + 0.22, 2.62, -5.4); g.add(hill);
    }
    const spot = new THREE.SpotLight(0xFFF6D6, 16, 14, Math.PI * 0.26, 0.5); spot.position.set(0, 5.2, -1.5); spot.target.position.set(0, 1.2, -3.0); g.add(spot, spot.target);
    return { group: g, anims, camera: { pos: [0, 2.3, 5.4], target: [0, 1.8, -3.5] } };
  },

  // 72. STADION OLAHRAGA SIANG
  stadion_olahraga() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 70, matStd(0xffffff, { map: texGrass(260, '#44A842', '#379236', [12, 12]) })));
    // garis lapangan putih + gawang
    const lineMat = matStd(0xFFFFFF);
    const box = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.4, 28), lineMat); box.rotation.x = -Math.PI / 2; box.position.set(0, 0.02, -1.5); g.add(box);
    const mid = new THREE.Mesh(new THREE.PlaneGeometry(18, 0.22), lineMat); mid.rotation.x = -Math.PI / 2; mid.position.set(0, 0.02, -1.5); g.add(mid);
    // gawang belakang
    const goalMat = matStd(0xFFFFFF, { roughness: 0.4 });
    for (const sx of [-2.4, 2.4]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.4, 8), goalMat); p.position.set(sx, 1.2, -7.2); g.add(shadow(p)); }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.9, 8), goalMat); bar.rotation.z = Math.PI / 2; bar.position.set(0, 2.4, -7.2); g.add(shadow(bar));
    // tribun penonton bertingkat warna cerah + menara lampu stadion
    const standCols = [0x1E88E5, 0xE53935, 0xFDD835];
    for (let i = 0; i < 3; i++) {
      const tier = new THREE.Mesh(new THREE.BoxGeometry(22, 1.2, 1.8), matStd(standCols[i])); tier.position.set(0, 0.6 + i * 1.1, -11.5 - i * 1.6); g.add(shadow(tier));
    }
    for (const sx of [-8.8, 8.8]) {
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 9.5, 8), matStd(0xCFD8DC)); tw.position.set(sx, 4.75, -13); g.add(tw);
      const bank = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 0.4), matStd(0xFFFDE7, { emissive: 0xFFF9C4, emissiveIntensity: 2.2 })); bank.position.set(sx, 9.5, -13); g.add(bank);
    }
    return { group: g, anims, camera: { pos: [0, 2.9, 7.6], target: [0, 2.0, -6.5] } };
  },

  // ===== +4 TKP PANTAI, PERAHU & MANCING (2 INDONESIA + 2 LUAR NEGERI) =====
  // 73. PANTAI NELAYAN & PERAHU BERCADIK (INDONESIA)
  pantai_perahu() {
    const g = new THREE.Group();
    const anims = [];
    // pasir pantai cerah + garis buih ombak + laut biru toska
    g.add(makeGround(75, 24, matStd(0xffffff, { map: texDirt(264, '#F2D89B', '#DCBC74', [10, 4]), roughness: 0.9 })));
    const foam = new THREE.Mesh(new THREE.PlaneGeometry(80, 1.1), matStd(0xE0F7FA, { transparent: true, opacity: 0.78 }));
    foam.rotation.x = -Math.PI / 2; foam.position.set(0, 0.03, -2.8); g.add(foam);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(90, 55), matStd(0x1496DB, { roughness: 0.18, metalness: 0.16 }));
    sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.04, -30.5); g.add(sea);
    // dermaga kayu kecil di kiri + joran pancing & ember ikan
    const wMat = matStd(0xffffff, { map: texWood(265, '#9A6B40', '#6E4826', 6, [1, 3]) });
    const pier = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 6.2), wMat); pier.position.set(-2.2, 0.42, -4.6); g.add(shadow(pier));
    for (const sx of [-3.25, -1.15]) for (const pz of [-2.4, -4.8, -7.2]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.0, 8), matStd(0x5D3B20)); post.position.set(sx, 0.25, pz); g.add(shadow(post));
    }
    const rod = createProp('joran_pancing', { position: [-1.45, 0.52, -5.8], rotationY: -0.35, scale: 1.18 });
    g.add(rod); if (rod.userData.animate) anims.push(rod.userData.animate);
    // 2 perahu nelayan bercadik: 1 mengapung di air, 1 bersandar di pasir
    const boatSea = createProp('perahu_nelayan', { position: [2.2, 0.05, -6.0], rotationY: -0.42, scale: 1.35 });
    const boatSand = createProp('perahu_nelayan', { position: [4.5, 0.02, -0.4], rotationY: 0.65, scale: 1.05 });
    g.add(boatSea, boatSand);
    if (boatSea.userData.animate) anims.push(boatSea.userData.animate);
    // pohon kelapa & pulau hijau di kejauhan
    g.add(makePalmTree(-6.0, -0.5, 1, 1.0), makePalmTree(6.3, -1.4, -1, 0.95));
    const island = new THREE.Mesh(new THREE.ConeGeometry(8.5, 3.6, 7), matStd(0x3E8E5A, { flatShading: true }));
    island.position.set(-10, 1.3, -32); g.add(island);
    anims.push((t) => {
      sea.position.y = 0.04 + Math.sin(t * 2.1) * 0.05;
      foam.position.z = -2.8 + Math.sin(t * 2.1) * 0.22;
    });
    return { group: g, anims, camera: { pos: [0.3, 2.6, 7.2], target: [0.2, 1.1, -5.5] } };
  },

  // 74. DI ATAS PERAHU MANCING TENGAH LAUT (INDONESIA — senja / siang / malam)
  perahu_tengah_laut() {
    const g = new THREE.Group();
    const anims = [];
    // samudera luas 360 derajat
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(110, 110), matStd(0x136E9E, { roughness: 0.16, metalness: 0.22 }));
    sea.rotation.x = -Math.PI / 2; sea.position.y = 0; g.add(sea);
    // pulau jauh di cakrawala
    const isl = new THREE.Mesh(new THREE.ConeGeometry(9, 4.2, 7), matStd(0x2D4F45, { flatShading: true }));
    isl.position.set(11, 1.4, -38); g.add(isl);
    // perahu kayu besar tempat karakter duduk / berdiri mancing!
    const boat = new THREE.Group(); boat.position.set(0, 0.05, -0.8);
    const wMat = matStd(0xffffff, { map: texWood(268, '#8E5E36', '#5C3A1E', 6, [2, 3]) });
    const hullBlue = matStd(0x1E88E5, { roughness: 0.5 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.22, 5.4), wMat); deck.position.y = 0.24; boat.add(deck);
    // dinding samping perahu kiri & kanan + lis putih merah
    for (const sx of [-1.28, 1.28]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.78, 5.5), hullBlue); side.position.set(sx, 0.52, 0); boat.add(side);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 5.56), matStd(0xE53935)); rail.position.set(sx, 0.92, 0); boat.add(rail);
    }
    // haluan lancip di depan (-z) + bangku kayu melintang
    const bow = new THREE.Mesh(new THREE.ConeGeometry(1.42, 2.2, 4), hullBlue);
    bow.rotation.x = -Math.PI / 2; bow.rotation.y = Math.PI / 4; bow.scale.set(0.95, 1, 0.55); bow.position.set(0, 0.55, -3.7); boat.add(bow);
    for (const bz of [0.2, -1.6]) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.12, 0.55), matStd(0xA67242)); bench.position.set(0, 0.62, bz); boat.add(bench);
    }
    // tiang lentera hangat di haluan
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.75, 8), matStd(0x5D3B20)); post.position.set(0, 1.38, -3.15); boat.add(post);
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), matStd(0xFFF3C4, { emissive: 0xFFB74D, emissiveIntensity: 2.8 }));
    lantern.position.set(0, 2.15, -3.15); boat.add(lantern);
    const pt = new THREE.PointLight(0xFFC15E, 5.2, 14); pt.position.set(0, 2.1, -2.7); boat.add(pt);
    // 2 joran pancing + ember ikan + kotak umpan terpasang di perahu
    const rodR = createProp('joran_pancing', { position: [1.05, 0.35, -1.5], rotationY: 0.25, scale: 1.15 });
    const rodL = createProp('joran_pancing', { position: [-1.05, 0.35, -1.2], rotationY: Math.PI - 0.25, scale: 1.05 });
    boat.add(rodR, rodL);
    g.add(shadow(boat));
    if (rodR.userData.animate) anims.push(rodR.userData.animate);
    if (rodL.userData.animate) anims.push(rodL.userData.animate);
    anims.push((t) => {
      boat.position.y = 0.05 + Math.sin(t * 1.9) * 0.06;
      boat.rotation.z = Math.sin(t * 1.5) * 0.035;
      boat.rotation.x = Math.cos(t * 1.7) * 0.025;
    });
    return { group: g, anims, camera: { pos: [0, 2.4, 4.4], target: [0, 1.15, -4.2] } };
  },

  // 75. DERMAGA DANAU & PERAHU PANCING (LUAR NEGERI)
  dermaga_pancing() {
    const g = new THREE.Group();
    const anims = [];
    // danau tenang berlatar hutan pinus & pegunungan
    const lake = new THREE.Mesh(new THREE.PlaneGeometry(100, 90), matStd(0x1E7FA8, { roughness: 0.14, metalness: 0.2 }));
    lake.rotation.x = -Math.PI / 2; lake.position.set(0, 0.02, -20); g.add(lake);
    // tepian daratan hijau + pohon pinus + pegunungan jauh di seberang danau
    const farShore = new THREE.Mesh(new THREE.BoxGeometry(90, 1.6, 14), matStd(0x3A6E43)); farShore.position.set(0, 0.4, -26); g.add(farShore);
    const mMat = matStd(0x4F7080, { flatShading: true });
    [[-14, -36, 13, 9], [2, -39, 16, 11], [16, -35, 12, 8.5]].forEach(([x, z, r, h]) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), mMat); m.position.set(x, h / 2 - 0.5, z); g.add(m);
    });
    for (const [px, pz, sc] of [[-12, -21, 1.7], [-7, -22, 1.9], [7, -21, 1.8], [13, -22, 1.6]]) {
      const p = makePine(sc, 0x26543A); p.position.set(px, 0.8, pz); g.add(p);
    }
    // dermaga kayu panjang dari foreground menjorok ke danau
    const wMat = matStd(0xffffff, { map: texWood(270, '#8C623D', '#5E3F24', 6, [1, 5]) });
    const dock = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.24, 13), wMat); dock.position.set(0.3, 0.48, -1.8); g.add(shadow(dock));
    for (const sx of [-1.1, 1.7]) for (const pz of [2.5, -1.2, -4.8, -8.0]) {
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.25, 8), matStd(0x523620)); pil.position.set(sx, 0.45, pz); g.add(shadow(pil));
    }
    // perahu dayung kayu tertambat di sisi kiri dermaga + joran pancing di ujung dermaga
    const rowboat = createProp('perahu_dayung', { position: [-2.85, 0.04, -5.0], rotationY: 0.32, scale: 1.35 });
    const rod = createProp('joran_pancing', { position: [1.15, 0.6, -5.8], rotationY: -0.2, scale: 1.2 });
    g.add(rowboat, rod);
    if (rowboat.userData.animate) anims.push(rowboat.userData.animate);
    if (rod.userData.animate) anims.push(rod.userData.animate);
    anims.push((t) => { lake.position.y = 0.02 + Math.sin(t * 1.8) * 0.03; });
    return { group: g, anims, camera: { pos: [0.6, 2.35, 5.8], target: [-0.3, 1.2, -6.2] } };
  },

  // 76. PANTAI TROPIS & PERAHU MOTOR / MINI YACHT (LUAR NEGERI)
  teluk_yacht() {
    const g = new THREE.Group();
    const anims = [];
    // pasir pantai putih keemasan + laut laguna toska cerah
    g.add(makeGround(75, 22, matStd(0xffffff, { map: texDirt(272, '#F6E3B4', '#E3CA8E', [10, 4]), roughness: 0.88 })));
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(90, 55), matStd(0x00A8E8, { roughness: 0.15, metalness: 0.16 }));
    sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.04, -30); g.add(sea);
    // perahu motor / mini yacht putih-biru mengapung di teluk
    const yacht = createProp('perahu_motor', { position: [1.7, 0.06, -6.2], rotationY: -0.52, scale: 1.55 });
    const yachtFar = createProp('perahu_motor', { position: [-5.8, 0.06, -13.5], rotationY: 0.4, scale: 1.1 });
    g.add(yacht, yachtFar);
    if (yacht.userData.animate) anims.push(yacht.userData.animate);
    if (yachtFar.userData.animate) anims.push(yachtFar.userData.animate);
    // pelampung batas pantai merah-putih di air
    for (let x = -5; x <= 5; x += 2.5) {
      const buoy = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), matStd(x % 5 === 0 ? 0xE53935 : 0xFFFFFF));
      buoy.position.set(x, 0.1, -3.5); g.add(buoy);
    }
    // payung pantai + kursi santai resor + pohon palem + pulau karang belakang
    const umbPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 8), matStd(0xECEFF1)); umbPole.position.set(-3.4, 1.2, 0.2);
    const umbTop = new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.55, 8), matStd(0x1E88E5, { flatShading: true })); umbTop.position.set(-3.4, 2.38, 0.2);
    const lounger = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.28, 0.72), matStd(0xFF7043)); lounger.position.set(-2.6, 0.22, 0.7); lounger.rotation.y = 0.28;
    g.add(shadow(umbPole), shadow(umbTop), shadow(lounger));
    g.add(makePalmTree(-6.2, -0.4, 1, 1.0), makePalmTree(6.2, -0.8, -1, 1.0));
    const cliff = new THREE.Mesh(new THREE.ConeGeometry(9.5, 4.5, 6), matStd(0x4CA368, { flatShading: true })); cliff.position.set(11, 1.8, -32); g.add(cliff);
    anims.push((t) => { sea.position.y = 0.04 + Math.sin(t * 2.2) * 0.05; });
    return { group: g, anims, camera: { pos: [0.4, 2.6, 7.3], target: [0.2, 1.2, -5.8] } };
  },

  ranger_tower({ lang = 'en' } = {}) {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(70, 60, matStd(0xffffff, { map: texGrass(281, '#1A261E', '#111A14'), roughness: 0.96 })));
    // Menara pengawas kayu + dek tinggi + pagar + radio desk
    const wood = matStd(0xffffff, { map: texWood(282, '#5C3D28', '#3B2516', 5), roughness: 0.85 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.25, 4.8), wood);
    deck.position.set(0, 0.12, -1.8); g.add(shadow(deck));
    for (const [rx, rz] of [[-2.6, -4.0], [2.6, -4.0], [-2.6, 0.4], [2.6, 0.4]]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.6, 0.18), wood);
      post.position.set(rx, 1.4, rz); g.add(shadow(post));
    }
    const backRail = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.12, 0.14), wood);
    backRail.position.set(0, 1.15, -4.0); g.add(shadow(backRail));
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 1.35, 4), matStd(0x2D3138, { flatShading: true }));
    roof.rotation.y = Math.PI / 4; roof.position.set(0, 3.35, -1.8); g.add(shadow(roof));
    const sign = createProp('papan_nama', { position: [2.1, 0.2, -0.4], rotationY: -0.45, scale: 0.9, text: worldText('rangerPost', lang), bg: '#E8DFC5', fg: '#2C3E50' });
    const mon = createProp('monitor', { position: [-1.8, 0.2, -3.1], rotationY: 0.3, scale: 0.85, title: 'FOREST RADAR', status: 'SIGNAL LOST', accent: '#FF4444' });
    g.add(sign, mon);
    for (const [px, pz, sc] of [[-5.5, -6.5, 1.3], [5.8, -7.2, 1.4], [-7.5, -10.5, 1.5], [7.2, -11.5, 1.45]]) {
      const tr = makeLowPolyTree(sc, 0x1E3D28, 0x3D2A1D); tr.position.set(px, 0, pz); g.add(tr);
    }
    const lamp = new THREE.PointLight(0xFFD57A, 1.5, 11); lamp.position.set(0, 2.55, -1.8); g.add(lamp);
    anims.push((t) => { lamp.intensity = Math.sin(t * 21) > 0.86 ? 0.25 : 1.5; });
    return { group: g, anims, camera: { pos: [0, 1.7, 2.6], target: [0, 1.3, -2.0] } };
  },

  campground_night({ lang = 'en' } = {}) {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(75, 65, matStd(0xffffff, { map: texGrass(283, '#17231A', '#0E1710'), roughness: 0.96 })));
    // Tenda segitiga + api unggun + papan kemah
    const tentMat = matStd(0xC05A2B, { flatShading: true, roughness: 0.85 });
    const tent = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 1.45, 2.4, 3), tentMat);
    tent.rotation.z = Math.PI / 2; tent.rotation.y = 0.35; tent.position.set(-2.2, 0.72, -3.2); g.add(shadow(tent));
    const fire = createProp('api_unggun', { position: [0.3, 0, -2.1], scale: 1.05 });
    const sign = createProp('papan_nama', { position: [2.3, 0, -2.9], rotationY: -0.35, scale: 0.95, text: worldText('campSign', lang), bg: '#F2E7CA', fg: '#7B1E1E' });
    g.add(fire, sign);
    if (fire.userData.animate) anims.push(fire.userData.animate);
    for (const [px, pz, sc] of [[-5.2, -6.0, 1.35], [5.0, -6.5, 1.4], [-3.8, -9.5, 1.5], [3.6, -10.2, 1.55], [0.2, -11.5, 1.6]]) {
      const tr = makeLowPolyTree(sc, 0x1E3D28, 0x3D2A1D); tr.position.set(px, 0, pz); g.add(tr);
    }
    return { group: g, anims, camera: { pos: [0, 1.65, 2.4], target: [0, 1.15, -2.4] } };
  },

  war_camp_night() {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(80, 70, matStd(0xffffff, { map: texDirt(285, '#3E3325', '#2A2218', [10, 10]), roughness: 0.95 })));
    // Bulan purnama besar + tenda perang + api unggun hangat + bendera kamp
    const moon = new THREE.Mesh(new THREE.SphereGeometry(2.2, 20, 16), matStd(0xFFF6D6, { emissive: 0xFFE8A3, emissiveIntensity: 1.4 }));
    moon.position.set(4.5, 9.5, -28); g.add(moon);
    const tentMat = matStd(0xD8CCB4, { flatShading: true, roughness: 0.85 });
    for (const [tx, tz] of [[-3.6, -5.2], [3.8, -6.0]]) {
      const tent = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 1.7, 2.8, 4), tentMat);
      tent.rotation.y = Math.PI / 4; tent.position.set(tx, 1.35, tz); g.add(shadow(tent));
    }
    const fire = createProp('api_unggun', { position: [0.8, 0, -2.6], scale: 1.1 });
    g.add(fire);
    if (fire.userData.animate) anims.push(fire.userData.animate);
    for (const bx of [-2.4, 2.6]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.6, 6), matStd(0x4E342E));
      pole.position.set(bx, 1.8, -4.2);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.6), matStd(0xB71C1C, { side: THREE.DoubleSide }));
      flag.position.set(bx + 0.3, 2.7, -4.2);
      g.add(shadow(pole), flag);
    }
    return { group: g, anims, camera: { pos: [0, 1.75, 2.8], target: [0, 1.15, -2.5] } };
  },

  gold_mine({ lang = 'en' } = {}) {
    const g = new THREE.Group();
    const anims = [];
    g.add(makeGround(50, 60, matStd(0xffffff, { map: texDirt(286, '#5D4834', '#3D2E20', [8, 12]), roughness: 0.94 })));
    // Dinding batu tambang hangat + balok penyangga kayu + rel + lentera kuning + papan tambang
    const rockMat = matStd(0xffffff, { map: texDirt(287, '#9E7348', '#6D4B2B', [6, 6]), roughness: 0.9 });
    const wallL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 5.2, 24), rockMat); wallL.position.set(-3.1, 2.6, -7);
    const wallR = new THREE.Mesh(new THREE.BoxGeometry(1.4, 5.2, 24), rockMat); wallR.position.set(3.1, 2.6, -7);
    const ceil = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.2, 24), rockMat); ceil.position.set(0, 5.0, -7);
    g.add(shadow(wallL), shadow(wallR), shadow(ceil));
    const wood = matStd(0xffffff, { map: texWood(288, '#6D4C41', '#4E342E', 4), roughness: 0.85 });
    for (let z = -1; z >= -13; z -= 3.2) {
      const pL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.4, 0.24), wood); pL.position.set(-2.2, 2.2, z);
      const pR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.4, 0.24), wood); pR.position.set(2.2, 2.2, z);
      const top = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.26, 0.26), wood); top.position.set(0, 4.3, z);
      g.add(shadow(pL), shadow(pR), shadow(top));
    }
    const sign = createProp('papan_nama', { position: [0, 0, -4.6], scale: 0.9, text: lang === 'en' ? 'SURE THING MINE\nEST. 1889' : 'TAMBANG EMAS\nTAHUN 1889', bg: '#4E342E', fg: '#FFE082' });
    g.add(sign);
    const warmL = new THREE.PointLight(0xFFB74D, 2.2, 14); warmL.position.set(0, 3.2, -2.5); g.add(warmL);
    anims.push((t) => { warmL.intensity = 2.0 + Math.sin(t * 9) * 0.2; });
    return { group: g, anims, camera: { pos: [0, 1.6, 2.4], target: [0, 1.2, -3.0] } };
  },
};

export const LOCATION_ALIASES_EN = {
  control_room: 'ruang_kontrol',
  outer_space: 'luar_angkasa',
  castle: 'kastil',
  city: 'kota',
  kitchen: 'dapur',
  science_lab: 'lab_sains',
  theater_stage: 'panggung_teater',
  gothic_mansion: 'mansion_gotik',
  forest_cabin: 'hutan_kabin',
  neon_alley: 'gang_neon',
  interrogation_room: 'ruang_interogasi',
  subway_station: 'stasiun_bawah',
  night_motel: 'motel_malam',
  dark_attic: 'loteng_gelap',
  cornfield: 'ladang_jagung',
  storm_lighthouse: 'mercusuar_badai',
  underground_lab: 'lab_bawah_tanah',
  haunted_circus: 'sirkus_angker',
  desert_gas_station: 'pom_bensin_gurun',
  ghost_ship: 'kapal_hantu',
  old_church: 'gereja_tua',
  snow_forest_wendigo: 'hutan_salju_wendigo',
  isolation_cell: 'ruang_isolasi',
  cult_hall: 'ruang_sekte',
  elevator: 'dalam_lift',
  train_car: 'gerbong_kereta',
  night_office: 'ruang_kantor_malam',
  police_precinct: 'ruang_kantor_malam',
  dracula_castle: 'kastil_drakula',
  foggy_forest_road: 'jalanan_hutan_malam',
  american_diner: 'diner_amerika',
  library: 'perpustakaan',
  airport_gate: 'bandara_gate',
  amusement_park: 'taman_hiburan',
  factory: 'pabrik_mesin',
  museum: 'museum_sejarah',
  stadium: 'stadion_olahraga',
  fishing_pier: 'dermaga_pancing',
  yacht_bay: 'teluk_yacht',
};

export function createLocation(id, opts = {}) {
  const resolvedId = LOCATION_ALIASES_EN[id] || id;
  const def = LOCATION_DEFS[resolvedId];
  const fn = BUILDERS[resolvedId];
  if (!def || !fn) throw new Error(`Lokasi tidak dikenal: ${id}`);
  const built = fn(opts);
  return {
    id: resolvedId,
    name: def.name,
    pack: def.pack,
    mood: opts.mood || def.defaultMood,
    group: built.group,
    camera: built.camera,
    animate(t) { built.anims.forEach((a) => a(t)); },
  };
}

export const LOCATION_IDS = Object.keys(LOCATION_DEFS);
const INDO_LOC_SET = new Set([
  'joglo_tua', 'kuburan', 'rumah_sakit', 'kebun_pisang', 'pos_ronda', 'sekolah_tua',
  'gang_kampung', 'kosan_malam', 'warung_malam', 'jembatan_angker', 'jalan_desa_gelap',
  'lapangan', 'konstruksi', 'pantai_pulau',
  'jalan_raya_malam', 'jalan_tol_sepi', 'komplek_perumahan', 'kamar_kos', 'kamar_mandi_tua',
  'bengkel_motor', 'warnet_malam', 'gunung_pendakian', 'pantai_selatan', 'pendopo_penari',
  'sumur_angker', 'pasar_malam_sepi',
  'sawah_desa', 'minimarket', 'halaman_sekolah', 'stasiun_krl', 'pasar_pagi', 'taman_alun',
  'ruang_tamu_indo', 'kafe_kopi', 'pantai_perahu', 'perahu_tengah_laut',
]);
export const LOCATION_IDS_INDO = LOCATION_IDS.filter((id) => LOCATION_DEFS[id].region === 'indonesia' || INDO_LOC_SET.has(id));
export const LOCATION_IDS_LUAR = LOCATION_IDS.filter((id) => !LOCATION_IDS_INDO.includes(id));
