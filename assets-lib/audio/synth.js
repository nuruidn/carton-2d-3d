// audio/synth.js — Sintesis mandiri 26 SFX + 6 loop musik bebas lisensi (WAV 44.1kHz 16-bit, tanpa clipping)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SR = 44100;
const TAU = Math.PI * 2;

function mkRng(seed = 1) {
  let s = (seed * 1664525 + 1013904223) >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return (s / 4294967296) * 2 - 1; };
}

function makeBuf(sec) { return new Float32Array(Math.floor(sec * SR)); }

// Biquad filter (lowpass / highpass / bandpass)
function biquad(src, type, freq, q = 1.0) {
  const out = new Float32Array(src.length);
  const w0 = TAU * Math.min(SR * 0.45, Math.max(20, freq)) / SR;
  const alpha = Math.sin(w0) / (2 * q);
  const cos = Math.cos(w0);
  let b0, b1, b2, a0, a1, a2;
  if (type === 'lp') {
    b0 = (1 - cos) / 2; b1 = 1 - cos; b2 = (1 - cos) / 2;
    a0 = 1 + alpha; a1 = -2 * cos; a2 = 1 - alpha;
  } else if (type === 'hp') {
    b0 = (1 + cos) / 2; b1 = -(1 + cos); b2 = (1 + cos) / 2;
    a0 = 1 + alpha; a1 = -2 * cos; a2 = 1 - alpha;
  } else {
    b0 = alpha; b1 = 0; b2 = -alpha;
    a0 = 1 + alpha; a1 = -2 * cos; a2 = 1 - alpha;
  }
  b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < src.length; i++) {
    const x0 = src[i];
    const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    out[i] = y0; x2 = x1; x1 = x0; y2 = y1; y1 = y0;
  }
  return out;
}

// Reverb / gema ringan multi-tap
function addReverb(buf, wet = 0.28) {
  const out = new Float32Array(buf.length);
  const taps = [[0.031, 0.55], [0.067, 0.42], [0.113, 0.3], [0.179, 0.2], [0.263, 0.12]];
  for (let i = 0; i < buf.length; i++) {
    let r = 0;
    for (const [sec, g] of taps) {
      const idx = i - Math.floor(sec * SR);
      if (idx >= 0) r += buf[idx] * g;
    }
    out[i] = buf[i] * (1 - wet * 0.4) + r * wet;
  }
  return out;
}

function fadeEdges(buf, fadeInSec = 0.008, fadeOutSec = 0.025) {
  const fi = Math.min(buf.length, Math.floor(fadeInSec * SR));
  const fo = Math.min(buf.length, Math.floor(fadeOutSec * SR));
  for (let i = 0; i < fi; i++) buf[i] *= i / fi;
  for (let i = 0; i < fo; i++) buf[buf.length - 1 - i] *= i / fo;
  return buf;
}

function normalize(buf, target = 0.82) {
  let pk = 0;
  for (let i = 0; i < buf.length; i++) pk = Math.max(pk, Math.abs(buf[i]));
  if (pk > 1e-6) {
    const g = target / pk;
    for (let i = 0; i < buf.length; i++) buf[i] = Math.tanh(buf[i] * g * 1.05) * (target / Math.tanh(target * 1.05));
  }
  return buf;
}

function writeWav(filePath, channels) {
  const numCh = channels.length;
  const len = channels[0].length;
  const dataBytes = len * numCh * 2;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(numCh, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * numCh * 2, 28);
  buf.writeUInt16LE(numCh * 2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);
  let off = 44;
  for (let i = 0; i < len; i++) {
    for (let c = 0; c < numCh; c++) {
      const v = Math.max(-0.98, Math.min(0.98, channels[c][i]));
      buf.writeInt16LE(Math.round(v * 32767), off);
      off += 2;
    }
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, buf);
}

function addTone(buf, startSec, durSec, fn) {
  const s0 = Math.max(0, Math.floor(startSec * SR));
  const n = Math.floor(durSec * SR);
  for (let i = 0; i < n && s0 + i < buf.length; i++) {
    buf[s0 + i] += fn(i / SR, i / n);
  }
}

const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

// =================== 26 SFX ===================
export const SFX_META = {
  // 14 Umum
  whoosh:  { pack: 'umum', name: 'Whoosh (Transisi)' },
  pop:     { pack: 'umum', name: 'Pop (Ekspresi)' },
  klik:    { pack: 'umum', name: 'Klik Tombol' },
  ledakan: { pack: 'umum', name: 'Ledakan' },
  palu:    { pack: 'umum', name: 'Palu Kartun' },
  boing:   { pack: 'umum', name: 'Boing (Lompat)' },
  ding:    { pack: 'umum', name: 'Ding (Ide / Berhasil)' },
  sorakan: { pack: 'umum', name: 'Sorakan Kerumunan' },
  langkah: { pack: 'umum', name: 'Langkah Kaki' },
  tuas:    { pack: 'umum', name: 'Tuas Ditarik' },
  alarm:   { pack: 'umum', name: 'Alarm Peringatan' },
  glitch:  { pack: 'umum', name: 'Glitch Digital' },
  rise:    { pack: 'umum', name: 'Rise (Naik Tegang)' },
  thud:    { pack: 'umum', name: 'Thud (Benturan)' },
  // 12 Horor / Thriller
  jumpscare:      { pack: 'horor', name: 'Jumpscare Stinger' },
  drone:          { pack: 'horor', name: 'Drone Mencekam' },
  detak_jantung:  { pack: 'horor', name: 'Detak Jantung' },
  pintu_berderit: { pack: 'horor', name: 'Pintu Berderit' },
  angin_malam:    { pack: 'horor', name: 'Angin Malam' },
  jangkrik:       { pack: 'horor', name: 'Jangkrik Malam' },
  guntur:         { pack: 'horor', name: 'Guntur Menggelegar' },
  bisikan:        { pack: 'horor', name: 'Bisikan Misterius' },
  tawa_seram:     { pack: 'horor', name: 'Tawa Seram' },
  sirene_polisi:  { pack: 'horor', name: 'Sirene Polisi' },
  jam_berdetak:   { pack: 'horor', name: 'Jam Berdetak' },
  langkah_berat:  { pack: 'horor', name: 'Langkah Berat' },
  // +12 SFX Umum Baru
  kamera_shutter:  { pack: 'umum', name: 'Rana Kamera' },
  ketik_keyboard:  { pack: 'umum', name: 'Ketikan Keyboard' },
  telepon_dering:  { pack: 'umum', name: 'Dering Telepon Jadul' },
  kaca_pecah:      { pack: 'umum', name: 'Kaca Pecah' },
  air_ciprat:      { pack: 'umum', name: 'Cipratan Air' },
  mesin_mobil:     { pack: 'umum', name: 'Deru Mesin Mobil' },
  sirine_kapal:    { pack: 'umum', name: 'Klakson Kapal' },
  lonceng_sekolah: { pack: 'umum', name: 'Bel Sekolah' },
  terompet_gagal:  { pack: 'umum', name: 'Terompet Gagal (Komedi)' },
  coin_sparkle:    { pack: 'umum', name: 'Koin / Hadiah' },
  laser:           { pack: 'umum', name: 'Tembakan Laser' },
  tepuk_tangan:    { pack: 'umum', name: 'Tepuk Tangan' },
  // +12 SFX Horor / Thriller Baru
  kentongan_malam: { pack: 'horor', name: 'Kentongan Pos Ronda' },
  gamelan_hit:     { pack: 'horor', name: 'Dentingan Gamelan Mistis' },
  gong_mistis:     { pack: 'horor', name: 'Gong Ageng Mistis' },
  anjing_melolong: { pack: 'horor', name: 'Lolongan Malam' },
  gagak:           { pack: 'horor', name: 'Burung Gagak' },
  tv_static:       { pack: 'horor', name: 'Statis TV / VHS' },
  radio_walkie:    { pack: 'horor', name: 'Walkie-Talkie Bip' },
  rantai_beradu:   { pack: 'horor', name: 'Rantai Besi' },
  napas_berat:     { pack: 'horor', name: 'Napas Berat Panik' },
  kunci_pintu:     { pack: 'horor', name: 'Kunci Pintu' },
  hujan_deras:     { pack: 'horor', name: 'Hujan Deras' },
  api_berderak:    { pack: 'horor', name: 'Api Berderak' },
  // +18 SFX Horor Indonesia Khusus Bikin Tegang
  ketukan_pintu_3x:    { pack: 'horor_indo', name: 'Ketukan Pintu 3x Malam' },
  cekikikan_kunti:     { pack: 'horor_indo', name: 'Cekikikan Halus dari Jauh' },
  tokek_malam:         { pack: 'horor_indo', name: 'Suara Tokek Malam' },
  burung_hantu:        { pack: 'horor_indo', name: 'Burung Hantu / Kedasih' },
  sub_drop_tegang:     { pack: 'horor_indo', name: 'Sub-Bass Drop Tegang' },
  riser_horor:         { pack: 'horor_indo', name: 'Riser Ketegangan Horor' },
  suara_seret:         { pack: 'horor_indo', name: 'Suara Seretan di Lantai' },
  lompatan_pocong:     { pack: 'horor_indo', name: 'Hentakan Lompatan Mendekat' },
  suara_kemenyan:      { pack: 'horor_indo', name: 'Desis Bara Kemenyan' },
  suara_panggil_bisik: { pack: 'horor_indo', name: 'Bisikan Memanggil Dekat' },
  lonceng_mistis:      { pack: 'horor_indo', name: 'Genta / Lonceng Ritual' },
  kayu_berderak:       { pack: 'horor_indo', name: 'Lantai Kayu Berderak' },
  lampu_kedip_buzz:    { pack: 'horor_indo', name: 'Dengung Lampu Berkedip' },
  angin_pohon_pisang:  { pack: 'horor_indo', name: 'Gemerisik Daun Pisang' },
  air_menetes:         { pack: 'horor_indo', name: 'Tetesan Air Ruang Sunyi' },
  jam_bandul_berat:    { pack: 'horor_indo', name: 'Jam Bandul + Lonceng 12' },
  stinger_gamelan:     { pack: 'horor_indo', name: 'Stinger Gamelan Kaget' },
  napas_dibelakang:    { pack: 'horor_indo', name: 'Napas Dingin di Belakang' },
  // +8 SFX Lokal Indonesia (Ojol, Kurir, Kampung, Warkop)
  klakson_motor:       { pack: 'lokal_indo', name: 'Klakson Motor (Tin-Tin!)' },
  mesin_motor:         { pack: 'lokal_indo', name: 'Deru Motor Matic Malam' },
  notif_order_ojol:    { pack: 'lokal_indo', name: 'Notif Orderan Ojol Masuk' },
  lakban_paket:        { pack: 'lokal_indo', name: 'Sobek Lakban Paket' },
  mangkuk_bakso:       { pack: 'lokal_indo', name: 'Denting Mangkuk Bakso' },
  peluit_parkir:       { pack: 'lokal_indo', name: 'Peluit Tukang Parkir' },
  suara_kipas_kos:     { pack: 'lokal_indo', name: 'Dengung Kipas Kamar Kos' },
  bedug_desa:          { pack: 'lokal_indo', name: 'Bedug Desa dari Jauh' },
  // +8 SFX Horor & Thriller Luar Negeri Menyeramkan
  dengung_backrooms:   { pack: 'horor_luar', name: 'Dengung Neon Backrooms' },
  sirine_anomali:      { pack: 'horor_luar', name: 'Sirine Bahaya Anomali' },
  balon_meletus:       { pack: 'horor_luar', name: 'Balon Meletus Kaget' },
  tawa_badut:          { pack: 'horor_luar', name: 'Tawa Badut Horor' },
  derak_gergaji:       { pack: 'horor_luar', name: 'Deru Mesin Gergaji' },
  lonceng_kapal_kabut: { pack: 'horor_luar', name: 'Lonceng Kapal Hantu' },
  panggilan_911_beep:  { pack: 'horor_luar', name: 'Sinyal Telepon Putus' },
  bisikan_banyak:      { pack: 'horor_luar', name: 'Banyak Bisikan Mengelilingi' },
  // +6 SFX Mode Bahasa Inggris (US/UK Thriller & Story)
  dispatch_radio:      { pack: 'horor_luar', name: 'Dispatch Radio Squelch & Static' },
  amber_alert:         { pack: 'horor_luar', name: 'Emergency Alert Tone (EAS)' },
  motion_sensor:       { pack: 'horor_luar', name: 'Motion Sensor Alert Beep' },
  cabin_door_slam:     { pack: 'horor_luar', name: 'Heavy Cabin Door Slam' },
  elevator_ding:       { pack: 'horor_luar', name: 'Old Elevator Ding' },
  police_radio_chatter:{ pack: 'horor_luar', name: 'Police Radio Burst' },
};

const SFX_GEN = {
  whoosh() {
    const b = makeBuf(0.45), rng = mkRng(1);
    let lp = 0;
    for (let i = 0; i < b.length; i++) {
      const u = i / b.length;
      const env = Math.sin(u * Math.PI) * Math.pow(Math.sin(u * Math.PI), 0.5);
      const cut = 0.04 + Math.sin(u * Math.PI) * 0.32;
      lp += cut * (rng() - lp);
      b[i] = (lp * 1.4 + Math.sin(TAU * (160 + Math.sin(u * Math.PI) * 280) * (i / SR)) * 0.15) * env;
    }
    return normalize(fadeEdges(b, 0.01, 0.03));
  },

  pop() {
    const b = makeBuf(0.18);
    let ph = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR, u = i / b.length;
      const f = 220 + 680 * Math.pow(u, 0.45);
      ph += TAU * f / SR;
      b[i] = Math.sin(ph) * Math.exp(-t * 28) * Math.min(1, t / 0.004);
    }
    return normalize(fadeEdges(b, 0.002, 0.015));
  },

  klik() {
    const b = makeBuf(0.1), rng = mkRng(3);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] = (Math.sin(TAU * 1850 * t) * 0.6 + Math.sin(TAU * 3200 * t) * 0.3 + rng() * 0.5) * Math.exp(-t * 95);
    }
    return normalize(fadeEdges(b, 0.001, 0.01));
  },

  ledakan() {
    const b = makeBuf(1.35), rng = mkRng(4);
    let ph = 0;
    const nRaw = makeBuf(1.35);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const f = 135 * Math.exp(-t * 6.5) + 26;
      ph += TAU * f / SR;
      const sub = Math.sin(ph) * Math.exp(-t * 3.8);
      nRaw[i] = rng() * Math.exp(-t * 2.6);
      b[i] = sub * 0.9;
    }
    const rumble = biquad(nRaw, 'lp', 420, 0.8);
    const crack = biquad(nRaw, 'bp', 1400, 1.2);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] += rumble[i] * 1.3 + crack[i] * Math.exp(-t * 7.5) * 0.8;
    }
    return normalize(fadeEdges(addReverb(b, 0.25), 0.002, 0.08));
  },

  palu() {
    const b = makeBuf(0.32), rng = mkRng(5);
    let ph = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      ph += TAU * (210 * Math.exp(-t * 14) + 95) / SR;
      const hit = Math.sin(ph) * Math.exp(-t * 18);
      const metal = (Math.sin(TAU * 780 * t) + Math.sin(TAU * 1240 * t) * 0.5) * Math.exp(-t * 26);
      const snap = rng() * Math.exp(-t * 85);
      b[i] = hit * 0.9 + metal * 0.35 + snap * 0.5;
    }
    return normalize(fadeEdges(b, 0.001, 0.02));
  },

  boing() {
    const b = makeBuf(0.65);
    let ph = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const base = 180 + 230 * (1 - Math.exp(-t * 9));
      const f = base + Math.sin(TAU * 13 * t) * 75 * Math.exp(-t * 3.5);
      ph += TAU * f / SR;
      b[i] = (Math.sin(ph) * 0.75 + Math.sin(ph * 2) * 0.25) * Math.exp(-t * 4.5);
    }
    return normalize(fadeEdges(b, 0.003, 0.04));
  },

  ding() {
    const b = makeBuf(0.95);
    const ratios = [[1, 1.0, 4.2], [2.756, 0.42, 7.5], [5.404, 0.18, 12.0]];
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      let v = 0;
      for (const [r, amp, dec] of ratios) v += Math.sin(TAU * 1046.5 * r * t) * amp * Math.exp(-t * dec);
      b[i] = v;
    }
    return normalize(fadeEdges(addReverb(b, 0.22), 0.002, 0.06));
  },

  sorakan() {
    const b = makeBuf(1.6), rng = mkRng(8);
    const raw = makeBuf(1.6);
    for (let i = 0; i < raw.length; i++) {
      const u = i / raw.length;
      const env = Math.sin(Math.min(1, u * 4) * Math.PI * 0.5) * Math.pow(1 - u, 0.45);
      raw[i] = rng() * env;
    }
    const f1 = biquad(raw, 'bp', 750, 2.2);
    const f2 = biquad(raw, 'bp', 1450, 2.6);
    const f3 = biquad(raw, 'bp', 2600, 3.0);
    // tepuk tangan ritmik acak
    const claps = makeBuf(1.6);
    for (let c = 0; c < 36; c++) {
      const st = 0.04 + (Math.abs(rng()) * 1.25);
      addTone(claps, st, 0.035, (t) => rng() * Math.exp(-t * 110) * 0.5);
    }
    const clapF = biquad(claps, 'bp', 1800, 1.4);
    for (let i = 0; i < b.length; i++) b[i] = f1[i] * 0.9 + f2[i] * 0.8 + f3[i] * 0.4 + clapF[i] * 0.7;
    return normalize(fadeEdges(addReverb(b, 0.3), 0.02, 0.12));
  },

  langkah() {
    const b = makeBuf(0.22), rng = mkRng(9);
    const nr = makeBuf(0.22);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      nr[i] = rng() * Math.exp(-t * 48);
      b[i] = Math.sin(TAU * (115 - t * 240) * t) * Math.exp(-t * 32) * 0.9;
    }
    const gr = biquad(nr, 'bp', 900, 1.2);
    for (let i = 0; i < b.length; i++) b[i] += gr[i] * 0.65;
    return normalize(fadeEdges(b, 0.002, 0.02));
  },

  tuas() {
    const b = makeBuf(0.35), rng = mkRng(10);
    addTone(b, 0.0, 0.14, (t) => (Math.sin(TAU * 190 * t) + rng() * 0.4) * Math.exp(-t * 38));
    addTone(b, 0.12, 0.18, (t) => (Math.sin(TAU * 520 * t) * 0.7 + Math.sin(TAU * 1340 * t) * 0.45 + rng() * 0.5) * Math.exp(-t * 32));
    return normalize(fadeEdges(b, 0.002, 0.02));
  },

  alarm() {
    const b = makeBuf(1.2);
    for (let p = 0; p < 3; p++) {
      addTone(b, p * 0.4, 0.28, (t, u) => {
        const f = u < 0.5 ? 880 : 660;
        const env = Math.sin(u * Math.PI);
        return (Math.sin(TAU * f * t) * 0.7 + Math.sin(TAU * f * 2 * t) * 0.22) * env;
      });
    }
    return normalize(fadeEdges(b, 0.005, 0.03));
  },

  glitch() {
    const b = makeBuf(0.42), rng = mkRng(12);
    let hold = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const step = 12 + Math.floor(Math.abs(Math.sin(t * 47)) * 45);
      if (i % step === 0) hold = Math.sin(TAU * (300 + Math.abs(rng()) * 1900) * t) + rng() * 0.5;
      const gate = Math.sin(t * 75) > -0.3 ? 1 : 0;
      b[i] = Math.round(hold * 6) / 6 * gate * (1 - t / 0.45);
    }
    return normalize(fadeEdges(b, 0.002, 0.015));
  },

  rise() {
    const b = makeBuf(1.5), rng = mkRng(13);
    let ph = 0, ph2 = 0;
    const nr = makeBuf(1.5);
    for (let i = 0; i < b.length; i++) {
      const u = i / b.length;
      const f = 110 * Math.pow(8, u * u);
      ph += TAU * f / SR; ph2 += TAU * f * 1.01 / SR;
      const env = Math.pow(u, 1.4);
      b[i] = (Math.sin(ph) * 0.6 + Math.sin(ph2) * 0.4) * env;
      nr[i] = rng() * env;
    }
    const sw = biquad(nr, 'hp', 1400, 1.2);
    for (let i = 0; i < b.length; i++) b[i] += sw[i] * 0.45;
    return normalize(fadeEdges(addReverb(b, 0.25), 0.02, 0.02));
  },

  thud() {
    const b = makeBuf(0.38);
    let ph = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const f = 115 * Math.exp(-t * 14) + 34;
      ph += TAU * f / SR;
      b[i] = Math.sin(ph) * Math.exp(-t * 11);
    }
    return normalize(fadeEdges(b, 0.002, 0.03));
  },

  // --- 12 SFX HOROR & THRILLER ---
  jumpscare() {
    const b = makeBuf(1.15), rng = mkRng(15);
    const freqs = [293.66, 311.13, 415.3, 622.25, 880, 932.33, 1480];
    let phSub = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      phSub += TAU * (140 * Math.exp(-t * 9) + 32) / SR;
      let screech = 0;
      for (const f of freqs) screech += Math.tanh(Math.sin(TAU * (f + Math.sin(t * 42) * 14) * t) * 2.2);
      const env = Math.exp(-t * 2.8);
      b[i] = (Math.sin(phSub) * 1.4 + screech * 0.35 + rng() * Math.exp(-t * 14) * 1.2) * env;
    }
    return normalize(fadeEdges(addReverb(b, 0.45), 0.002, 0.1), 0.85);
  },

  drone() {
    const dur = 4.0, b = makeBuf(dur);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const lfo = 0.65 + 0.35 * Math.sin(TAU * (1 / dur) * t);
      const f1 = 55, f2 = 55.5, f3 = 77.78; // A1 + detune + Eb2 (tritone!)
      b[i] = (Math.sin(TAU * f1 * t) * 0.55 + Math.sin(TAU * f2 * t) * 0.45 + Math.sin(TAU * f3 * t) * 0.22 * lfo + Math.sin(TAU * 165 * t) * 0.1 * lfo);
    }
    return normalize(biquad(b, 'lp', 340, 0.9), 0.76);
  },

  detak_jantung() {
    const b = makeBuf(1.8);
    const beat = (st, f0, amp) => addTone(b, st, 0.24, (t) => Math.sin(TAU * (f0 * Math.exp(-t * 12) + 28) * t) * Math.exp(-t * 16) * amp);
    beat(0.05, 62, 1.0); beat(0.28, 52, 0.72);
    beat(0.95, 62, 1.0); beat(1.18, 52, 0.72);
    return normalize(biquad(b, 'lp', 180, 0.9), 0.82);
  },

  pintu_berderit() {
    const b = makeBuf(1.4);
    let ph = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR, u = i / b.length;
      const rate = 28 + Math.sin(u * Math.PI) * 58 + Math.sin(t * 19) * 12;
      ph += TAU * rate / SR;
      const pulse = Math.pow(Math.max(0, Math.sin(ph)), 6);
      const wood = Math.sin(TAU * (460 + u * 260) * t) + Math.sin(TAU * (980 - u * 180) * t) * 0.6;
      const env = Math.sin(u * Math.PI);
      b[i] = pulse * wood * env;
    }
    return normalize(fadeEdges(addReverb(biquad(b, 'bp', 760, 2.2), 0.35), 0.02, 0.08));
  },

  angin_malam() {
    const b = makeBuf(3.5), rng = mkRng(19);
    let lp1 = 0, lp2 = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR, u = i / b.length;
      const n = rng();
      const c1 = 0.025 + (0.5 + 0.5 * Math.sin(TAU * 0.45 * t)) * 0.055;
      lp1 += c1 * (n - lp1);
      lp2 += 0.015 * (lp1 - lp2);
      const howl = Math.sin(TAU * (310 + Math.sin(TAU * 0.35 * t) * 95) * t) * (0.14 + 0.1 * Math.sin(TAU * 0.45 * t));
      b[i] = ((lp1 - lp2) * 3.0 + howl) * Math.sin(Math.min(1, u * 6) * Math.PI * 0.5) * Math.sin(Math.min(1, (1 - u) * 6) * Math.PI * 0.5);
    }
    return normalize(b, 0.72);
  },

  jangkrik() {
    const b = makeBuf(2.8);
    for (let k = 0; k < 6; k++) {
      const st = 0.1 + k * 0.44;
      for (let p = 0; p < 3; p++) {
        addTone(b, st + p * 0.065, 0.045, (t, u) => {
          const env = Math.sin(u * Math.PI);
          return (Math.sin(TAU * 4280 * t) * 0.7 + Math.sin(TAU * 4350 * t) * 0.5) * env;
        });
      }
    }
    return normalize(fadeEdges(addReverb(b, 0.18), 0.01, 0.05), 0.74);
  },

  guntur() {
    const b = makeBuf(2.8), rng = mkRng(21);
    const raw = makeBuf(2.8);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const crack = Math.exp(-t * 14) * 1.4;
      const roll = Math.exp(-Math.max(0, t - 0.18) * 1.15) * (0.65 + 0.35 * Math.sin(t * 7.5) * Math.cos(t * 3.1));
      raw[i] = rng() * (crack + roll);
    }
    const low = biquad(raw, 'lp', 220, 0.85);
    const mid = biquad(raw, 'bp', 950, 1.1);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] = low[i] * 1.5 + mid[i] * Math.exp(-t * 5.2) * 0.9;
    }
    return normalize(fadeEdges(addReverb(b, 0.42), 0.004, 0.2));
  },

  bisikan() {
    const b = makeBuf(1.9), rng = mkRng(22);
    const raw = makeBuf(1.9);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      // 4 suku kata bisikan menyeramkan
      const syl = Math.pow(Math.max(0, Math.sin(t * 6.8)), 2) * Math.sin((t / 1.9) * Math.PI);
      raw[i] = rng() * syl;
    }
    const f1 = biquad(raw, 'bp', 1100, 4.5);
    const f2 = biquad(raw, 'bp', 2400, 5.0);
    const f3 = biquad(raw, 'bp', 3800, 4.0);
    for (let i = 0; i < b.length; i++) b[i] = f1[i] * 0.8 + f2[i] * 1.0 + f3[i] * 0.7;
    return normalize(fadeEdges(addReverb(b, 0.55), 0.04, 0.15), 0.76);
  },

  tawa_seram() {
    const b = makeBuf(1.7);
    const notes = [620, 560, 500, 430, 370, 310];
    notes.forEach((f, idx) => {
      addTone(b, 0.05 + idx * 0.21, 0.17, (t, u) => {
        const env = Math.sin(u * Math.PI) * (1 - u * 0.35);
        const vib = Math.sin(TAU * 18 * t) * 18;
        return (Math.sin(TAU * (f + vib) * t) * 0.65 + Math.sin(TAU * (f * 2.02 + vib) * t) * 0.3) * env;
      });
    });
    return normalize(fadeEdges(addReverb(biquad(b, 'bp', 900, 1.6), 0.48), 0.01, 0.12), 0.78);
  },

  sirene_polisi() {
    const b = makeBuf(2.4);
    let ph = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const f = 920 + 380 * Math.sin(TAU * 0.833 * t - Math.PI / 2);
      ph += TAU * f / SR;
      b[i] = Math.sin(ph) * 0.7 + Math.sin(ph * 2) * 0.2 + Math.sin(ph * 3) * 0.1;
    }
    return normalize(fadeEdges(addReverb(b, 0.25), 0.04, 0.08), 0.78);
  },

  jam_berdetak() {
    const b = makeBuf(2.0), rng = mkRng(25);
    [0.05, 0.55, 1.05, 1.55].forEach((st, idx) => {
      const f = idx % 2 === 0 ? 2250 : 1750;
      addTone(b, st, 0.06, (t) => (Math.sin(TAU * f * t) * 0.7 + rng() * 0.45) * Math.exp(-t * 130));
    });
    return normalize(fadeEdges(addReverb(b, 0.3), 0.002, 0.04), 0.78);
  },

  langkah_berat() {
    const b = makeBuf(1.6), rng = mkRng(26);
    [0.08, 0.82].forEach((st) => {
      addTone(b, st, 0.42, (t) => {
        const sub = Math.sin(TAU * (92 * Math.exp(-t * 10) + 32) * t) * Math.exp(-t * 9);
        const grit = rng() * Math.exp(-t * 42) * 0.35;
        return sub + grit;
      });
    });
    return normalize(fadeEdges(addReverb(biquad(b, 'lp', 380, 0.9), 0.4), 0.003, 0.08));
  },

  // --- +12 SFX UMUM BARU ---
  kamera_shutter() {
    const b = makeBuf(0.28), rng = mkRng(31);
    addTone(b, 0.0, 0.06, (t) => (rng() * 0.8 + Math.sin(TAU * 2800 * t) * 0.5) * Math.exp(-t * 140));
    addTone(b, 0.09, 0.07, (t) => (rng() * 0.7 + Math.sin(TAU * 2100 * t) * 0.4) * Math.exp(-t * 120));
    return normalize(fadeEdges(b, 0.001, 0.015));
  },

  ketik_keyboard() {
    const b = makeBuf(1.3), rng = mkRng(32);
    for (let k = 0; k < 12; k++) {
      const st = 0.04 + k * 0.095 + Math.abs(rng()) * 0.025;
      const f = 1400 + Math.abs(rng()) * 1100;
      addTone(b, st, 0.04, (t) => (Math.sin(TAU * f * t) * 0.5 + rng() * 0.7) * Math.exp(-t * 140));
    }
    return normalize(fadeEdges(b, 0.002, 0.02));
  },

  telepon_dering() {
    const b = makeBuf(2.2);
    for (const st of [0.05, 1.1]) {
      addTone(b, st, 0.8, (t, u) => {
        const ring = 0.5 + 0.5 * Math.sin(TAU * 20 * t);
        const bell = Math.sin(TAU * 1320 * t) * 0.5 + Math.sin(TAU * 1680 * t) * 0.4 + Math.sin(TAU * 2420 * t) * 0.25;
        return bell * ring * Math.sin(Math.min(1, u * 10) * Math.PI * 0.5) * (1 - u * 0.15);
      });
    }
    return normalize(fadeEdges(addReverb(b, 0.2), 0.005, 0.05));
  },

  kaca_pecah() {
    const b = makeBuf(1.1), rng = mkRng(34);
    const raw = makeBuf(1.1);
    for (let i = 0; i < raw.length; i++) raw[i] = rng() * Math.exp(-(i / SR) * 9);
    const hi = biquad(raw, 'hp', 2200, 1.0);
    for (let i = 0; i < b.length; i++) b[i] = hi[i] * 0.9;
    for (let s = 0; s < 16; s++) {
      const st = 0.02 + Math.abs(rng()) * 0.45;
      const f = 2400 + Math.abs(rng()) * 4200;
      addTone(b, st, 0.28, (t) => Math.sin(TAU * f * t) * Math.exp(-t * 22) * 0.45);
    }
    return normalize(fadeEdges(addReverb(b, 0.28), 0.002, 0.06));
  },

  air_ciprat() {
    const b = makeBuf(0.85), rng = mkRng(35);
    const raw = makeBuf(0.85);
    for (let i = 0; i < raw.length; i++) {
      const t = i / SR;
      raw[i] = rng() * Math.exp(-t * 4.5) * (0.6 + 0.4 * Math.sin(t * 28));
    }
    const f1 = biquad(raw, 'bp', 950, 1.4), f2 = biquad(raw, 'bp', 2300, 1.8);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] = f1[i] * 0.9 + f2[i] * 0.7 + Math.sin(TAU * (240 + t * 520) * t) * Math.exp(-t * 16) * 0.5;
    }
    return normalize(fadeEdges(b, 0.004, 0.05));
  },

  mesin_mobil() {
    const b = makeBuf(1.6), rng = mkRng(36);
    let ph = 0;
    for (let i = 0; i < b.length; i++) {
      const u = i / b.length;
      const f = 52 + 78 * Math.sin(u * Math.PI);
      ph += TAU * f / SR;
      const saw = ((ph / TAU) % 1) * 2 - 1;
      b[i] = (saw * 0.55 + Math.sin(ph) * 0.6 + rng() * 0.14) * Math.sin(Math.min(1, u * 8) * Math.PI * 0.5) * (1 - u * 0.2);
    }
    return normalize(fadeEdges(biquad(b, 'lp', 580, 1.1), 0.01, 0.08));
  },

  sirine_kapal() {
    const b = makeBuf(2.4);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR, u = i / b.length;
      const env = Math.sin(Math.min(1, u * 7) * Math.PI * 0.5) * Math.sin(Math.min(1, (1 - u) * 5) * Math.PI * 0.5);
      const f = 110;
      b[i] = (Math.sin(TAU * f * t) + Math.sin(TAU * f * 1.5 * t) * 0.55 + Math.sin(TAU * f * 2 * t) * 0.4 + Math.sin(TAU * f * 3 * t) * 0.2) * env;
    }
    return normalize(fadeEdges(addReverb(biquad(b, 'lp', 650, 0.9), 0.42), 0.03, 0.12));
  },

  lonceng_sekolah() {
    const b = makeBuf(1.6);
    for (let k = 0; k < 22; k++) {
      addTone(b, 0.04 + k * 0.055, 0.18, (t) => (Math.sin(TAU * 1980 * t) + Math.sin(TAU * 3140 * t) * 0.55 + Math.sin(TAU * 4620 * t) * 0.3) * Math.exp(-t * 28));
    }
    return normalize(fadeEdges(addReverb(b, 0.25), 0.005, 0.08));
  },

  terompet_gagal() {
    const b = makeBuf(1.85);
    const notes = [[0.0, 0.32, 311.13, 305], [0.35, 0.32, 293.66, 288], [0.7, 0.32, 277.18, 270], [1.05, 0.72, 261.63, 232]];
    for (const [st, dur, f0, f1] of notes) {
      let ph = 0;
      addTone(b, st, dur, (t, u) => {
        const f = f0 + (f1 - f0) * u + (dur > 0.5 ? Math.sin(TAU * 6 * t) * 6 : 0);
        ph += TAU * f / SR;
        const env = Math.sin(Math.min(1, u * 10) * Math.PI * 0.5) * Math.pow(1 - u, 0.45);
        return Math.tanh((Math.sin(ph) + Math.sin(ph * 2) * 0.55 + Math.sin(ph * 3) * 0.3) * 1.4) * env;
      });
    }
    return normalize(fadeEdges(addReverb(biquad(b, 'lp', 1500, 1.0), 0.22), 0.005, 0.06));
  },

  coin_sparkle() {
    const b = makeBuf(0.55);
    addTone(b, 0.0, 0.18, (t) => (Math.sin(TAU * 987.77 * t) + Math.sin(TAU * 1975.5 * t) * 0.35) * Math.exp(-t * 14));
    addTone(b, 0.09, 0.42, (t) => (Math.sin(TAU * 1318.5 * t) + Math.sin(TAU * 2637 * t) * 0.35) * Math.exp(-t * 8));
    return normalize(fadeEdges(addReverb(b, 0.18), 0.002, 0.04));
  },

  laser() {
    const b = makeBuf(0.32);
    let ph = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const f = 2200 * Math.exp(-t * 13) + 180;
      ph += TAU * f / SR;
      b[i] = (Math.sin(ph) * 0.7 + Math.sin(ph * 2) * 0.3) * Math.exp(-t * 9);
    }
    return normalize(fadeEdges(b, 0.002, 0.02));
  },

  tepuk_tangan() {
    const b = makeBuf(1.4), rng = mkRng(42);
    const raw = makeBuf(1.4);
    for (let c = 0; c < 48; c++) {
      const st = 0.02 + Math.abs(rng()) * 1.15;
      addTone(raw, st, 0.032, (t) => rng() * Math.exp(-t * 115));
    }
    const f1 = biquad(raw, 'bp', 1400, 1.3), f2 = biquad(raw, 'bp', 2600, 1.8);
    for (let i = 0; i < b.length; i++) b[i] = f1[i] + f2[i] * 0.65;
    return normalize(fadeEdges(addReverb(b, 0.25), 0.01, 0.08));
  },

  // --- +12 SFX HOROR / THRILLER BARU ---
  kentongan_malam() {
    const b = makeBuf(1.5), rng = mkRng(43);
    [0.05, 0.34, 0.62, 0.94].forEach((st, idx) => {
      const f = idx % 2 === 0 ? 520 : 485;
      addTone(b, st, 0.28, (t) => (Math.sin(TAU * f * t) * 0.8 + Math.sin(TAU * f * 2.38 * t) * 0.35 + rng() * Math.exp(-t * 120) * 0.45) * Math.exp(-t * 18));
    });
    return normalize(fadeEdges(addReverb(b, 0.42), 0.002, 0.08));
  },

  gamelan_hit() {
    const b = makeBuf(2.2);
    const f = 316; // nada pelog mistis
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const ombak = 0.82 + 0.18 * Math.sin(TAU * 4.2 * t);
      b[i] = (Math.sin(TAU * f * t) + Math.sin(TAU * f * 2.71 * t) * 0.45 * Math.exp(-t * 2) + Math.sin(TAU * f * 4.15 * t) * 0.2 * Math.exp(-t * 4)) * ombak * Math.exp(-t * 1.6);
    }
    return normalize(fadeEdges(addReverb(b, 0.45), 0.002, 0.12));
  },

  gong_mistis() {
    const b = makeBuf(3.8);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const ombak = 0.65 + 0.35 * Math.sin(TAU * 2.1 * t);
      b[i] = (Math.sin(TAU * 68 * t) * 0.85 + Math.sin(TAU * 136.5 * t) * 0.4 + Math.sin(TAU * 206 * t) * 0.22 + Math.sin(TAU * 312 * t) * 0.1 * Math.exp(-t * 2)) * ombak * Math.exp(-t * 0.72);
    }
    return normalize(fadeEdges(addReverb(b, 0.4), 0.005, 0.2));
  },

  anjing_melolong() {
    const b = makeBuf(2.4);
    let ph = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR, u = i / b.length;
      const f = 340 + 270 * Math.sin(u * Math.PI * 0.85) + Math.sin(TAU * 5.5 * t) * 9;
      ph += TAU * f / SR;
      const env = Math.sin(Math.min(1, u * 4) * Math.PI * 0.5) * Math.pow(1 - u, 0.65);
      b[i] = (Math.sin(ph) * 0.7 + Math.sin(ph * 2) * 0.35 + Math.sin(ph * 3) * 0.15) * env;
    }
    return normalize(fadeEdges(addReverb(biquad(b, 'bp', 720, 1.5), 0.5), 0.03, 0.14), 0.78);
  },

  gagak() {
    const b = makeBuf(1.4), rng = mkRng(47);
    [0.08, 0.66].forEach((st) => {
      addTone(b, st, 0.42, (t, u) => {
        const f = 680 - u * 180 + Math.sin(TAU * 42 * t) * 45;
        const env = Math.sin(u * Math.PI);
        return (Math.tanh(Math.sin(TAU * f * t) * 2.5) * 0.65 + rng() * 0.35) * env;
      });
    });
    return normalize(fadeEdges(addReverb(biquad(b, 'bp', 1250, 1.8), 0.35), 0.01, 0.08));
  },

  tv_static() {
    const b = makeBuf(2.0), rng = mkRng(48);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] = rng() * 0.75 + Math.sin(TAU * 60 * t) * 0.12 + Math.sin(TAU * 120 * t) * 0.06;
    }
    return normalize(fadeEdges(biquad(b, 'bp', 2600, 0.7), 0.02, 0.04), 0.7);
  },

  radio_walkie() {
    const b = makeBuf(0.75), rng = mkRng(49);
    addTone(b, 0.0, 0.12, (t) => Math.sin(TAU * 1550 * t) * Math.exp(-t * 14));
    addTone(b, 0.12, 0.42, (t, u) => rng() * 0.65 * Math.sin(u * Math.PI));
    addTone(b, 0.54, 0.14, (t) => Math.sin(TAU * 1220 * t) * Math.exp(-t * 16));
    return normalize(fadeEdges(biquad(b, 'bp', 1600, 1.2), 0.003, 0.02));
  },

  rantai_beradu() {
    const b = makeBuf(1.35), rng = mkRng(50);
    for (let k = 0; k < 18; k++) {
      const st = 0.03 + k * 0.062 + Math.abs(rng()) * 0.02;
      const f = 1900 + Math.abs(rng()) * 2400;
      addTone(b, st, 0.16, (t) => (Math.sin(TAU * f * t) + Math.sin(TAU * f * 1.47 * t) * 0.6 + rng() * 0.4) * Math.exp(-t * 36));
    }
    return normalize(fadeEdges(addReverb(b, 0.35), 0.004, 0.06));
  },

  napas_berat() {
    const b = makeBuf(2.0), rng = mkRng(51);
    const raw = makeBuf(2.0);
    for (let i = 0; i < raw.length; i++) {
      const t = i / SR;
      const cyc = (t % 0.95) / 0.95;
      const env = cyc < 0.42 ? Math.sin((cyc / 0.42) * Math.PI) * 0.65 : cyc > 0.52 ? Math.sin(((cyc - 0.52) / 0.48) * Math.PI) : 0;
      raw[i] = rng() * env;
    }
    const f1 = biquad(raw, 'bp', 850, 2.2), f2 = biquad(raw, 'bp', 1950, 2.5);
    for (let i = 0; i < b.length; i++) b[i] = f1[i] + f2[i] * 0.55;
    return normalize(fadeEdges(addReverb(b, 0.22), 0.02, 0.06), 0.74);
  },

  kunci_pintu() {
    const b = makeBuf(0.65), rng = mkRng(52);
    addTone(b, 0.02, 0.1, (t) => (Math.sin(TAU * 2400 * t) + Math.sin(TAU * 3700 * t) * 0.5 + rng() * 0.5) * Math.exp(-t * 70));
    addTone(b, 0.22, 0.16, (t) => (Math.sin(TAU * 380 * t) * 0.8 + Math.sin(TAU * 1450 * t) * 0.5 + rng() * 0.5) * Math.exp(-t * 45));
    addTone(b, 0.4, 0.12, (t) => (Math.sin(TAU * 210 * t) + rng() * 0.4) * Math.exp(-t * 50));
    return normalize(fadeEdges(b, 0.002, 0.03));
  },

  hujan_deras() {
    const b = makeBuf(3.5), rng = mkRng(53);
    const raw = makeBuf(3.5);
    for (let i = 0; i < raw.length; i++) raw[i] = rng();
    const body = biquad(raw, 'lp', 2800, 0.7);
    const hiss = biquad(raw, 'hp', 3800, 0.9);
    for (let i = 0; i < b.length; i++) b[i] = body[i] * 0.85 + hiss[i] * 0.35;
    return normalize(fadeEdges(b, 0.08, 0.08), 0.7);
  },

  api_berderak() {
    const b = makeBuf(3.0), rng = mkRng(54);
    const raw = makeBuf(3.0);
    for (let i = 0; i < raw.length; i++) raw[i] = rng();
    const low = biquad(raw, 'lp', 260, 0.8);
    for (let i = 0; i < b.length; i++) b[i] = low[i] * 0.75;
    for (let c = 0; c < 42; c++) {
      const st = 0.03 + Math.abs(rng()) * 2.85;
      addTone(b, st, 0.025, (t) => (rng() + Math.sin(TAU * (1800 + (c % 5) * 650) * t) * 0.5) * Math.exp(-t * 160) * 0.8);
    }
    return normalize(fadeEdges(b, 0.04, 0.06), 0.74);
  },

  // --- +18 SFX HOROR INDONESIA TEGANG ---
  ketukan_pintu_3x() {
    const b = makeBuf(2.3), rng = mkRng(61);
    [0.12, 0.78, 1.44].forEach((st, idx) => {
      const f = 148 - idx * 5;
      addTone(b, st, 0.36, (t) => (Math.sin(TAU * (f * Math.exp(-t * 10) + 55) * t) * 0.9 + Math.sin(TAU * 320 * t) * 0.35 + rng() * Math.exp(-t * 95) * 0.55) * Math.exp(-t * 14));
    });
    return normalize(fadeEdges(addReverb(biquad(b, 'lp', 950, 0.9), 0.48), 0.003, 0.1));
  },

  cekikikan_kunti() {
    const b = makeBuf(2.4);
    const notes = [1080, 1020, 960, 890, 940, 840, 760, 690];
    notes.forEach((f, idx) => {
      addTone(b, 0.08 + idx * 0.21, 0.18, (t, u) => {
        const vib = Math.sin(TAU * 24 * t) * 28;
        const env = Math.sin(u * Math.PI) * (0.55 + 0.45 * (1 - idx / notes.length));
        return (Math.sin(TAU * (f + vib) * t) * 0.65 + Math.sin(TAU * (f * 2.01 + vib) * t) * 0.25) * env;
      });
    });
    return normalize(fadeEdges(addReverb(biquad(b, 'bp', 1250, 2.2), 0.65), 0.02, 0.18), 0.76);
  },

  tokek_malam() {
    const b = makeBuf(2.2), rng = mkRng(63);
    [0.12, 1.08].forEach((st) => {
      // "to-" pendek rendah -> "-kek!" serak bergetar
      addTone(b, st, 0.14, (t, u) => (Math.sin(TAU * (460 - u * 90) * t) * 0.7 + rng() * 0.25) * Math.sin(u * Math.PI));
      addTone(b, st + 0.18, 0.36, (t, u) => {
        const f = 590 - u * 210 + Math.sin(TAU * 52 * t) * 42;
        return (Math.tanh(Math.sin(TAU * f * t) * 2.4) * 0.65 + rng() * 0.25) * Math.sin(u * Math.PI);
      });
    });
    return normalize(fadeEdges(addReverb(biquad(b, 'bp', 880, 1.7), 0.45), 0.01, 0.12));
  },

  burung_hantu() {
    const b = makeBuf(2.4);
    const hoot = (st, dur, f0, f1) => {
      let ph = 0;
      addTone(b, st, dur, (t, u) => {
        const f = f0 + (f1 - f0) * Math.sin(u * Math.PI * 0.8);
        ph += TAU * f / SR;
        return (Math.sin(ph) * 0.85 + Math.sin(ph * 2) * 0.15) * Math.sin(u * Math.PI);
      });
    };
    hoot(0.1, 0.72, 420, 355);
    hoot(1.05, 0.34, 410, 380);
    hoot(1.48, 0.56, 390, 315);
    return normalize(fadeEdges(addReverb(b, 0.55), 0.02, 0.14), 0.76);
  },

  sub_drop_tegang() {
    const b = makeBuf(2.2);
    let ph = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const f = 98 * Math.exp(-t * 2.2) + 26;
      ph += TAU * f / SR;
      b[i] = (Math.sin(ph) * 0.95 + Math.sin(ph * 2) * 0.22 * Math.exp(-t * 3)) * Math.exp(-t * 1.15) * Math.min(1, t / 0.012);
    }
    return normalize(fadeEdges(b, 0.004, 0.12), 0.84);
  },

  riser_horor() {
    const b = makeBuf(2.6), rng = mkRng(66);
    let p1 = 0, p2 = 0, p3 = 0;
    const nr = makeBuf(2.6);
    for (let i = 0; i < b.length; i++) {
      const u = i / b.length, t = i / SR;
      const f = 140 * Math.pow(6.2, u * u);
      p1 += TAU * f / SR; p2 += TAU * (f * 1.06) / SR; p3 += TAU * (f * 1.414) / SR; // minor 2nd + tritone!
      const env = Math.pow(u, 1.75) * (u > 0.97 ? (1 - u) / 0.03 : 1);
      b[i] = (Math.tanh(Math.sin(p1) * 1.6) * 0.45 + Math.sin(p2) * 0.35 + Math.sin(p3) * 0.3) * env;
      nr[i] = rng() * env * (0.6 + 0.4 * Math.sin(t * 22));
    }
    const sh = biquad(nr, 'hp', 2200, 1.4);
    for (let i = 0; i < b.length; i++) b[i] += sh[i] * 0.35;
    return normalize(fadeEdges(addReverb(b, 0.35), 0.04, 0.02), 0.82);
  },

  suara_seret() {
    const b = makeBuf(2.0), rng = mkRng(67);
    const raw = makeBuf(2.0);
    for (let i = 0; i < raw.length; i++) {
      const t = i / SR;
      const pull = Math.pow(Math.max(0, Math.sin(t * Math.PI * 1.05)), 1.6);
      raw[i] = rng() * pull;
    }
    const gr = biquad(raw, 'bp', 620, 1.5), hi = biquad(raw, 'bp', 1800, 2.2);
    for (let i = 0; i < b.length; i++) b[i] = gr[i] * 0.95 + hi[i] * 0.45;
    return normalize(fadeEdges(addReverb(b, 0.38), 0.02, 0.08), 0.78);
  },

  lompatan_pocong() {
    const b = makeBuf(2.3), rng = mkRng(68);
    [[0.15, 0.45], [0.88, 0.72], [1.58, 1.0]].forEach(([st, gain]) => {
      addTone(b, st, 0.38, (t) => (Math.sin(TAU * (88 * Math.exp(-t * 11) + 34) * t) * Math.exp(-t * 10) + rng() * Math.exp(-t * 28) * 0.28) * gain);
    });
    return normalize(fadeEdges(addReverb(biquad(b, 'lp', 520, 0.9), 0.35), 0.005, 0.1));
  },

  suara_kemenyan() {
    const b = makeBuf(2.4), rng = mkRng(69);
    const raw = makeBuf(2.4);
    for (let i = 0; i < raw.length; i++) raw[i] = rng();
    const hiss = biquad(raw, 'hp', 3200, 0.9);
    for (let i = 0; i < b.length; i++) b[i] = hiss[i] * (0.4 + 0.25 * Math.sin((i / SR) * 3.2));
    for (let c = 0; c < 30; c++) {
      addTone(b, 0.05 + Math.abs(rng()) * 2.25, 0.018, (t) => rng() * Math.exp(-t * 200) * 0.9);
    }
    return normalize(fadeEdges(b, 0.05, 0.08), 0.7);
  },

  suara_panggil_bisik() {
    const b = makeBuf(2.0), rng = mkRng(70);
    const raw = makeBuf(2.0);
    // "ssst... heiii..."
    addTone(raw, 0.08, 0.42, (t, u) => rng() * Math.sin(u * Math.PI));
    addTone(raw, 0.72, 0.95, (t, u) => rng() * Math.sin(u * Math.PI) * (0.7 + 0.3 * Math.sin(t * 11)));
    const f1 = biquad(raw, 'bp', 1450, 5.2), f2 = biquad(raw, 'bp', 3100, 4.8);
    for (let i = 0; i < b.length; i++) b[i] = f1[i] * 0.85 + f2[i] * 1.1;
    return normalize(fadeEdges(addReverb(b, 0.42), 0.02, 0.12), 0.78);
  },

  lonceng_mistis() {
    const b = makeBuf(2.4);
    [0.08, 0.75, 1.42].forEach((st, idx) => {
      const f = 1620 - idx * 35;
      addTone(b, st, 0.92, (t) => (Math.sin(TAU * f * t) + Math.sin(TAU * f * 2.41 * t) * 0.45 + Math.sin(TAU * f * 3.85 * t) * 0.22) * Math.exp(-t * 3.8));
    });
    return normalize(fadeEdges(addReverb(b, 0.52), 0.002, 0.12), 0.78);
  },

  kayu_berderak() {
    const b = makeBuf(1.5);
    let ph = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR, u = i / b.length;
      const pulseRate = 18 + Math.sin(u * Math.PI) * 34 + Math.cos(t * 15) * 9;
      ph += TAU * pulseRate / SR;
      const grain = Math.pow(Math.max(0, Math.sin(ph)), 7);
      const res = Math.sin(TAU * (290 + u * 160) * t) + Math.sin(TAU * 640 * t) * 0.5;
      b[i] = grain * res * Math.sin(u * Math.PI);
    }
    return normalize(fadeEdges(addReverb(biquad(b, 'bp', 480, 2.0), 0.38), 0.02, 0.08));
  },

  lampu_kedip_buzz() {
    const b = makeBuf(2.2), rng = mkRng(73);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const on = (t < 0.5 || (t > 0.62 && t < 0.85) || (t > 1.05 && t < 1.18) || t > 1.42) ? 1 : 0.08;
      const hum = Math.sin(TAU * 100 * t) * 0.55 + Math.sin(TAU * 200 * t) * 0.35 + Math.sin(TAU * 300 * t) * 0.25 + rng() * 0.18;
      b[i] = hum * on;
    }
    return normalize(fadeEdges(biquad(b, 'bp', 420, 0.9), 0.02, 0.04), 0.74);
  },

  angin_pohon_pisang() {
    const b = makeBuf(3.0), rng = mkRng(74);
    const raw = makeBuf(3.0);
    for (let i = 0; i < raw.length; i++) {
      const t = i / SR;
      raw[i] = rng() * (0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(TAU * 0.65 * t), 2));
    }
    const sw = biquad(raw, 'bp', 1650, 1.3), lo = biquad(raw, 'lp', 420, 0.8);
    for (let i = 0; i < b.length; i++) b[i] = sw[i] * 0.9 + lo[i] * 0.45;
    return normalize(fadeEdges(b, 0.06, 0.1), 0.72);
  },

  air_menetes() {
    const b = makeBuf(2.6);
    [0.15, 0.95, 1.78].forEach((st, idx) => {
      let ph = 0;
      addTone(b, st, 0.12, (t, u) => {
        const f = 920 + idx * 80 + u * 1150;
        ph += TAU * f / SR;
        return Math.sin(ph) * Math.exp(-t * 48);
      });
    });
    return normalize(fadeEdges(addReverb(b, 0.58), 0.002, 0.14), 0.78);
  },

  jam_bandul_berat() {
    const b = makeBuf(3.0), rng = mkRng(76);
    [0.1, 0.85, 1.6].forEach((st, idx) => {
      const f = idx % 2 ? 1280 : 1580;
      addTone(b, st, 0.09, (t) => (Math.sin(TAU * f * t) * 0.6 + rng() * 0.4) * Math.exp(-t * 95));
    });
    // dentang lonceng tengah malam di detik 1.85
    addTone(b, 1.85, 1.12, (t) => (Math.sin(TAU * 220 * t) * 0.8 + Math.sin(TAU * 442 * t) * 0.45 + Math.sin(TAU * 668 * t) * 0.25) * Math.exp(-t * 1.9));
    return normalize(fadeEdges(addReverb(b, 0.48), 0.003, 0.14), 0.8);
  },

  stinger_gamelan() {
    const b = makeBuf(1.8), rng = mkRng(77);
    const freqs = [281, 316, 418, 562, 632, 836];
    let pSub = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      pSub += TAU * (115 * Math.exp(-t * 8) + 34) / SR;
      let metal = 0;
      for (const f of freqs) metal += Math.sin(TAU * f * t) * Math.exp(-t * 2.2);
      b[i] = Math.sin(pSub) * Math.exp(-t * 3.5) * 1.15 + metal * 0.32 + rng() * Math.exp(-t * 28) * 0.65;
    }
    return normalize(fadeEdges(addReverb(b, 0.45), 0.002, 0.12), 0.84);
  },

  napas_dibelakang() {
    const b = makeBuf(2.4), rng = mkRng(78);
    const raw = makeBuf(2.4);
    addTone(raw, 0.1, 0.72, (t, u) => rng() * Math.sin(u * Math.PI) * 0.6);
    addTone(raw, 0.92, 1.25, (t, u) => rng() * Math.sin(u * Math.PI) * 1.0);
    const f1 = biquad(raw, 'bp', 720, 2.5), f2 = biquad(raw, 'bp', 1750, 2.8);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] = f1[i] * 0.9 + f2[i] * 0.65 + Math.sin(TAU * 52 * t) * 0.14 * Math.sin((t / 2.4) * Math.PI);
    }
    return normalize(fadeEdges(addReverb(b, 0.3), 0.03, 0.12), 0.78);
  },

  // --- +8 SFX LOKAL INDONESIA ---
  klakson_motor() {
    const b = makeBuf(0.65);
    [0.03, 0.28].forEach((st, i) => {
      addTone(b, st, i ? 0.24 : 0.16, (t, u) => {
        const env = Math.sin(Math.min(1, u * 12) * Math.PI * 0.5) * Math.sin(Math.min(1, (1 - u) * 10) * Math.PI * 0.5);
        return Math.tanh((Math.sin(TAU * 435 * t) + Math.sin(TAU * 870 * t) * 0.6 + Math.sin(TAU * 1305 * t) * 0.4) * 1.4) * env;
      });
    });
    return normalize(fadeEdges(biquad(b, 'bp', 950, 1.1), 0.003, 0.02));
  },

  mesin_motor() {
    const b = makeBuf(1.8), rng = mkRng(82);
    let ph = 0;
    for (let i = 0; i < b.length; i++) {
      const u = i / b.length;
      const f = 68 + 64 * Math.sin(u * Math.PI);
      ph += TAU * f / SR;
      const pulse = Math.tanh(Math.sin(ph) * 2.2) * 0.6 + Math.sin(ph * 2) * 0.35 + rng() * 0.12;
      b[i] = pulse * Math.sin(u * Math.PI);
    }
    return normalize(fadeEdges(biquad(b, 'lp', 680, 1.0), 0.02, 0.08));
  },

  notif_order_ojol() {
    const b = makeBuf(0.75);
    [[0.02, 880], [0.14, 1174.66], [0.26, 1567.98]].forEach(([st, f]) => {
      addTone(b, st, 0.32, (t) => (Math.sin(TAU * f * t) + Math.sin(TAU * f * 2 * t) * 0.25) * Math.exp(-t * 11));
    });
    return normalize(fadeEdges(addReverb(b, 0.18), 0.002, 0.04));
  },

  lakban_paket() {
    const b = makeBuf(0.7), rng = mkRng(84);
    const raw = makeBuf(0.7);
    for (let i = 0; i < raw.length; i++) {
      const u = i / raw.length;
      raw[i] = rng() * Math.sin(u * Math.PI) * (0.7 + 0.3 * Math.sin(u * 38));
    }
    const tear = biquad(raw, 'bp', 3100, 1.5);
    for (let i = 0; i < b.length; i++) b[i] = tear[i];
    return normalize(fadeEdges(b, 0.005, 0.03));
  },

  mangkuk_bakso() {
    const b = makeBuf(1.5);
    [0.05, 0.24, 0.43, 0.82, 1.01].forEach((st) => {
      addTone(b, st, 0.28, (t) => (Math.sin(TAU * 2680 * t) + Math.sin(TAU * 4210 * t) * 0.45 + Math.sin(TAU * 6120 * t) * 0.2) * Math.exp(-t * 19));
    });
    return normalize(fadeEdges(addReverb(b, 0.38), 0.002, 0.08));
  },

  peluit_parkir() {
    const b = makeBuf(0.85);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR, u = i / b.length;
      const pea = 0.72 + 0.28 * Math.sin(TAU * 36 * t);
      const f = 2950 + Math.sin(TAU * 36 * t) * 140;
      const env = Math.sin(Math.min(1, u * 10) * Math.PI * 0.5) * Math.sin(Math.min(1, (1 - u) * 8) * Math.PI * 0.5);
      b[i] = Math.sin(TAU * f * t) * pea * env;
    }
    return normalize(fadeEdges(addReverb(b, 0.22), 0.004, 0.04));
  },

  suara_kipas_kos() {
    const b = makeBuf(3.0), rng = mkRng(87);
    const raw = makeBuf(3.0);
    for (let i = 0; i < raw.length; i++) {
      const t = i / SR;
      raw[i] = rng() * (0.75 + 0.25 * Math.sin(TAU * 14 * t));
    }
    const lo = biquad(raw, 'lp', 520, 0.8);
    for (let i = 0; i < b.length; i++) b[i] = lo[i] * 0.85 + Math.sin(TAU * 100 * (i / SR)) * 0.14;
    return normalize(fadeEdges(b, 0.06, 0.06), 0.68);
  },

  bedug_desa() {
    const b = makeBuf(2.6);
    [0.1, 0.95, 1.65].forEach((st, idx) => {
      addTone(b, st, 0.95, (t) => Math.sin(TAU * (82 * Math.exp(-t * 6.5) + 42) * t) * Math.exp(-t * 3.8) * (idx === 2 ? 1.0 : 0.78));
    });
    return normalize(fadeEdges(addReverb(biquad(b, 'lp', 280, 0.9), 0.55), 0.005, 0.16));
  },

  // --- +8 SFX HOROR & THRILLER LUAR NEGERI ---
  dengung_backrooms() {
    const b = makeBuf(3.2), rng = mkRng(89);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] = Math.sin(TAU * 120 * t) * 0.45 + Math.sin(TAU * 240 * t) * 0.28 + Math.sin(TAU * 360 * t) * 0.16 + Math.sin(TAU * 60 * t) * 0.3 + rng() * 0.06;
    }
    return normalize(fadeEdges(biquad(b, 'lp', 780, 0.8), 0.08, 0.08), 0.7);
  },

  sirine_anomali() {
    const b = makeBuf(3.0);
    let ph = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const cyc = (t % 1.5) / 1.5;
      const f = cyc < 0.7 ? 210 + 180 * Math.sin((cyc / 0.7) * Math.PI) : 180;
      ph += TAU * f / SR;
      const env = cyc < 0.75 ? Math.sin((cyc / 0.75) * Math.PI) : 0;
      b[i] = Math.tanh((Math.sin(ph) + Math.sin(ph * 1.5) * 0.5 + Math.sin(ph * 2) * 0.4) * 1.5) * env;
    }
    return normalize(fadeEdges(addReverb(biquad(b, 'lp', 1100, 1.0), 0.48), 0.02, 0.12), 0.8);
  },

  balon_meletus() {
    const b = makeBuf(0.45), rng = mkRng(91);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] = (rng() * Math.exp(-t * 36) + Math.sin(TAU * (180 * Math.exp(-t * 25) + 45) * t) * Math.exp(-t * 28));
    }
    return normalize(fadeEdges(addReverb(b, 0.3), 0.001, 0.04));
  },

  tawa_badut() {
    const b = makeBuf(2.0), rng = mkRng(92);
    const notes = [360, 340, 315, 290, 265, 235, 210];
    notes.forEach((f, idx) => {
      addTone(b, 0.06 + idx * 0.24, 0.2, (t, u) => {
        const vib = Math.sin(TAU * 22 * t) * 16;
        return (Math.tanh(Math.sin(TAU * (f + vib) * t) * 2.2) * 0.65 + rng() * 0.18) * Math.sin(u * Math.PI);
      });
    });
    return normalize(fadeEdges(addReverb(biquad(b, 'bp', 780, 1.4), 0.52), 0.01, 0.12));
  },

  derak_gergaji() {
    const b = makeBuf(1.8), rng = mkRng(93);
    let ph = 0;
    for (let i = 0; i < b.length; i++) {
      const u = i / b.length;
      const f = 58 + 95 * Math.pow(Math.sin(u * Math.PI), 1.4);
      ph += TAU * f / SR;
      const buzz = Math.tanh((((ph / TAU) % 1) * 2 - 1) * 2.8) + rng() * 0.35;
      b[i] = buzz * Math.sin(Math.min(1, u * 8) * Math.PI * 0.5) * Math.sin(Math.min(1, (1 - u) * 6) * Math.PI * 0.5);
    }
    return normalize(fadeEdges(biquad(b, 'bp', 620, 0.9), 0.01, 0.08));
  },

  lonceng_kapal_kabut() {
    const b = makeBuf(2.8);
    [0.12, 1.05].forEach((st) => {
      addTone(b, st, 1.6, (t) => (Math.sin(TAU * 520 * t) + Math.sin(TAU * 1054 * t) * 0.5 + Math.sin(TAU * 1630 * t) * 0.3) * Math.exp(-t * 2.1));
    });
    return normalize(fadeEdges(addReverb(b, 0.6), 0.002, 0.18), 0.8);
  },

  panggilan_911_beep() {
    const b = makeBuf(2.0), rng = mkRng(95);
    addTone(b, 0.05, 0.55, (t) => (Math.sin(TAU * 440 * t) + Math.sin(TAU * 480 * t)) * 0.5);
    addTone(b, 0.85, 0.55, (t) => (Math.sin(TAU * 440 * t) + Math.sin(TAU * 480 * t)) * 0.5);
    addTone(b, 1.52, 0.38, (t) => (rng() * 0.7 + Math.sin(TAU * 1200 * t) * 0.4) * Math.exp(-t * 6));
    return normalize(fadeEdges(b, 0.005, 0.04));
  },

  bisikan_banyak() {
    const b = makeBuf(2.8), rng = mkRng(96);
    const raw = makeBuf(2.8);
    for (let k = 0; k < 5; k++) {
      addTone(raw, k * 0.35, 1.3, (t, u) => rng() * Math.pow(Math.max(0, Math.sin(t * (7 + k * 2.3))), 2) * Math.sin(u * Math.PI));
    }
    const f1 = biquad(raw, 'bp', 1200, 4.0), f2 = biquad(raw, 'bp', 2600, 4.5), f3 = biquad(raw, 'bp', 4100, 4.0);
    for (let i = 0; i < b.length; i++) b[i] = f1[i] * 0.8 + f2[i] * 1.0 + f3[i] * 0.75;
    return normalize(fadeEdges(addReverb(b, 0.62), 0.04, 0.16), 0.78);
  },
  dispatch_radio() {
    const b = makeBuf(1.1), rng = mkRng(81);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const env = (t < 0.14 || t > 0.92) ? 0.9 : 0.25;
      b[i] = rng() * env;
    }
    const bp = biquad(b, 'bp', 1750, 2.2);
    addTone(bp, 0.02, 0.08, (t) => Math.sin(TAU * 1320 * t) * Math.exp(-t * 18) * 0.4);
    addTone(bp, 0.94, 0.09, (t) => Math.sin(TAU * 980 * t) * Math.exp(-t * 16) * 0.42);
    return normalize(fadeEdges(bp, 0.01, 0.04), 0.78);
  },
  amber_alert() {
    const b = makeBuf(1.6);
    [0.0, 0.55, 1.1].forEach((st) => {
      addTone(b, st, 0.4, (t) => (Math.sin(TAU * 853 * t) + Math.sin(TAU * 960 * t)) * 0.45);
    });
    return normalize(fadeEdges(b, 0.01, 0.04), 0.72);
  },
  motion_sensor() {
    const b = makeBuf(0.95);
    [0.0, 0.26, 0.52].forEach((st) => {
      addTone(b, st, 0.14, (t) => Math.sin(TAU * 2450 * t) * Math.exp(-t * 16) * 0.65);
    });
    return normalize(fadeEdges(addReverb(b, 0.18), 0.006, 0.03), 0.76);
  },
  cabin_door_slam() {
    const b = makeBuf(0.95), rng = mkRng(84);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const thump = Math.sin(TAU * (92 * Math.exp(-t * 14) + 36) * t) * Math.exp(-t * 9) * 0.9;
      const crack = rng() * Math.exp(-t * 28) * 0.65;
      b[i] = thump + crack;
    }
    return normalize(fadeEdges(addReverb(biquad(b, 'lp', 2200, 0.9), 0.32), 0.004, 0.06), 0.84);
  },
  elevator_ding() {
    const b = makeBuf(1.2);
    addTone(b, 0.02, 1.05, (t) => (Math.sin(TAU * 1046.5 * t) * 0.6 + Math.sin(TAU * 2093 * t) * 0.28) * Math.exp(-t * 3.8));
    return normalize(fadeEdges(addReverb(b, 0.3), 0.005, 0.08), 0.78);
  },
  police_radio_chatter() {
    const b = makeBuf(1.4), rng = mkRng(86);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const mod = 0.5 + 0.5 * Math.sin(TAU * 14 * t) * Math.cos(TAU * 6 * t);
      b[i] = rng() * mod * 0.65;
    }
    const bp = biquad(b, 'bp', 1450, 2.5);
    addTone(bp, 0.01, 0.06, (t) => Math.sin(TAU * 1600 * t) * Math.exp(-t * 20) * 0.35);
    return normalize(fadeEdges(bp, 0.01, 0.05), 0.75);
  },
};

// =================== 6 LOOP MUSIK (STEREO) ===================
export const MUSIC_META = {
  lucu:            { pack: 'umum', name: 'Musik Lucu / Santai' },
  petualangan:     { pack: 'umum', name: 'Musik Petualangan' },
  dramatis:        { pack: 'umum', name: 'Musik Dramatis' },
  horor_nusantara: { pack: 'horor', name: 'Horor Nusantara (Gamelan Gelap)' },
  horor_barat:     { pack: 'horor', name: 'Horor Barat (Kotak Musik)' },
  thriller:        { pack: 'horor', name: 'Thriller (Pulsa Tegang)' },
  misteri_detektif:{ pack: 'horor', name: 'Misteri Detektif (Noir)' },
  sci_fi:          { pack: 'umum', name: 'Sci-Fi / Luar Angkasa' },
  tegang_kejar:     { pack: 'horor', name: 'Aksi Kejar-kejaran Tegang' },
  sedih_haru:       { pack: 'umum', name: 'Sedih / Haru' },
  horor_indo_tegang:{ pack: 'horor_indo', name: 'Suspense Horor Desa (Tegang)' },
  ritual_mistis:    { pack: 'horor_indo', name: 'Ritual Mistis Jawa (Kendang + Gong)' },
  santai_lokal:     { pack: 'lokal_indo', name: 'Santai Lokal (Ojol / Kos / Harian)' },
  horor_anomali_luar:{ pack: 'horor_luar', name: 'Horor Anomali / Backrooms (Dread)' },
  true_crime_en:    { pack: 'horor_luar', name: 'True Crime / Cold Case Tension (EN)' },
  cabin_dread_en:   { pack: 'horor_luar', name: 'Midnight Cabin Dread (Analog Synth EN)' },
};

function makeStereo(sec, fn) {
  const L = makeBuf(sec), R = makeBuf(sec);
  fn(L, R, sec);
  const fL = normalize(fadeEdges(L, 0.02, 0.02), 0.76);
  const fR = normalize(fadeEdges(R, 0.02, 0.02), 0.76);
  return [fL, fR];
}

const MUSIC_GEN = {
  lucu() {
    return makeStereo(8.0, (L, R) => {
      const bpm = 120, beat = 60 / bpm;
      const mel = [72, 76, 79, 76, 74, 77, 81, 79, 72, 76, 79, 84, 83, 79, 76, 74];
      const bass = [48, 55, 50, 55, 48, 55, 53, 55];
      mel.forEach((n, i) => {
        const f = midi(n);
        addTone(L, i * beat, beat * 0.65, (t) => Math.sin(TAU * f * t) * Math.exp(-t * 9) * 0.55);
        addTone(R, i * beat, beat * 0.65, (t) => (Math.sin(TAU * f * t) * 0.45 + Math.sin(TAU * f * 2 * t) * 0.15) * Math.exp(-t * 9));
      });
      bass.forEach((n, i) => {
        const f = midi(n);
        const fn = (t) => (Math.sin(TAU * f * t) * 0.7 + Math.sin(TAU * f * 2 * t) * 0.2) * Math.exp(-t * 5);
        addTone(L, i * beat * 2, beat * 1.2, fn);
        addTone(R, i * beat * 2, beat * 1.2, fn);
      });
    });
  },

  petualangan() {
    return makeStereo(8.0, (L, R) => {
      const beat = 0.5;
      const chords = [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]];
      const lead = [72, 72, 74, 76, 79, 76, 74, 72, 77, 77, 79, 81, 79, 76, 74, 72];
      chords.forEach((ch, ci) => {
        ch.forEach((n) => {
          const f = midi(n);
          const pad = (t, u) => Math.sin(TAU * f * t) * Math.sin(u * Math.PI) * 0.22;
          addTone(L, ci * 2, 1.95, pad); addTone(R, ci * 2, 1.95, pad);
        });
      });
      lead.forEach((n, i) => {
        const f = midi(n);
        const brass = (t) => (Math.sin(TAU * f * t) * 0.5 + Math.sin(TAU * f * 2 * t) * 0.22) * Math.exp(-t * 4.2);
        addTone(L, i * beat, beat * 0.9, brass); addTone(R, i * beat + 0.008, beat * 0.9, brass);
        // drum mars
        addTone(L, i * beat, 0.15, (t) => Math.sin(TAU * (110 * Math.exp(-t * 18) + 42) * t) * Math.exp(-t * 16) * (i % 2 === 0 ? 0.5 : 0.22));
        addTone(R, i * beat, 0.15, (t) => Math.sin(TAU * (110 * Math.exp(-t * 18) + 42) * t) * Math.exp(-t * 16) * (i % 2 === 0 ? 0.5 : 0.22));
      });
    });
  },

  dramatis() {
    return makeStereo(8.0, (L, R) => {
      const prog = [[57, 60, 64], [53, 57, 60], [52, 55, 59], [57, 60, 64]]; // Am - F - Em - Am
      prog.forEach((ch, ci) => {
        ch.forEach((n, k) => {
          const f = midi(n);
          const st = (t, u) => (Math.sin(TAU * f * t) + Math.sin(TAU * f * 1.004 * t) * 0.5) * Math.sin(u * Math.PI) * 0.22;
          addTone(L, ci * 2, 2.0, st);
          addTone(R, ci * 2, 2.0, (t, u) => st(t + 0.005 * (k + 1), u));
        });
        // timpani rendah tiap awal bar
        addTone(L, ci * 2, 0.9, (t) => Math.sin(TAU * (midi(ch[0] - 12) * Math.exp(-t * 1.5)) * t) * Math.exp(-t * 4.5) * 0.65);
        addTone(R, ci * 2, 0.9, (t) => Math.sin(TAU * (midi(ch[0] - 12) * Math.exp(-t * 1.5)) * t) * Math.exp(-t * 4.5) * 0.65);
      });
    });
  },

  horor_nusantara() {
    // Skala Pelog gelap (Hz): nada mistis gamelan + gong ageng + drone rebab
    return makeStereo(10.0, (L, R) => {
      const pelog = [262, 281, 316, 392, 418, 524, 562];
      const seq = [0, 2, 1, 4, 3, 2, 0, 5, 4, 1, 2, 0, 3, 1, 4, 0];
      // drone gelap rendah + rebab halus
      for (let i = 0; i < L.length; i++) {
        const t = i / SR;
        const dr = Math.sin(TAU * 65.4 * t) * 0.35 + Math.sin(TAU * 130.8 * t) * 0.16 * (0.6 + 0.4 * Math.sin(TAU * 0.2 * t));
        const rebab = Math.sin(TAU * (316 + Math.sin(TAU * 4.5 * t) * 4) * t) * 0.08 * Math.pow(0.5 + 0.5 * Math.sin(TAU * 0.2 * t), 2);
        L[i] += dr + rebab; R[i] += dr - rebab * 0.7;
      }
      // Gong ageng di awal & tengah loop (berombak / ombak khas gong Jawa)
      [0.05, 5.05].forEach((st) => {
        const gong = (t) => {
          const ombak = 0.65 + 0.35 * Math.sin(TAU * 2.2 * t);
          return (Math.sin(TAU * 73.4 * t) * 0.75 + Math.sin(TAU * 147.2 * t) * 0.35 + Math.sin(TAU * 221 * t) * 0.15) * ombak * Math.exp(-t * 0.55);
        };
        addTone(L, st, 4.8, gong); addTone(R, st + 0.008, 4.8, gong);
      });
      // Saron/gender metalofon pelog mistis
      seq.forEach((idx, k) => {
        const f = pelog[idx];
        const hit = (t) => (Math.sin(TAU * f * t) * 0.6 + Math.sin(TAU * f * 2.71 * t) * 0.28 + Math.sin(TAU * f * 4.12 * t) * 0.12) * Math.exp(-t * 2.8) * 0.5;
        addTone(k % 2 ? L : R, 0.2 + k * 0.6, 1.4, hit);
        addTone(k % 2 ? R : L, 0.212 + k * 0.6, 1.4, (t) => hit(t) * 0.65);
      });
    });
  },

  horor_barat() {
    // Kotak musik minor sedikit fals + string drone gelap
    return makeStereo(10.0, (L, R) => {
      const notes = [76, 79, 83, 81, 79, 78, 76, 71, 76, 79, 84, 83, 79, 78, 75, 76];
      for (let i = 0; i < L.length; i++) {
        const t = i / SR;
        const dr = Math.sin(TAU * 55 * t) * 0.35 + Math.sin(TAU * 82.41 * t) * 0.2 + Math.sin(TAU * 87.31 * t) * 0.12 * Math.sin(TAU * 0.2 * t);
        L[i] += dr; R[i] += dr;
      }
      notes.forEach((n, i) => {
        const f = midi(n) * (i % 5 === 3 ? 0.992 : 1.0); // sedikit fals biar seram
        const box = (t) => (Math.sin(TAU * f * t) * 0.7 + Math.sin(TAU * f * 3.01 * t) * 0.22) * Math.exp(-t * 4.5) * 0.48;
        addTone(L, 0.1 + i * 0.6, 1.2, box);
        addTone(R, 0.115 + i * 0.6, 1.2, (t) => box(t) * 0.8);
      });
    });
  },

  thriller() {
    // Ostinato bass synth 16th-note + tick tegang + swell minor
    return makeStereo(8.0, (L, R) => {
      const step = 0.125; // 16th pada 120 BPM
      const rng = mkRng(99);
      const pattern = [40, 40, 40, 43, 40, 40, 47, 46, 40, 40, 40, 43, 45, 43, 42, 40];
      for (let i = 0; i < 64; i++) {
        const n = pattern[i % 16];
        const f = midi(n);
        const accent = i % 4 === 0 ? 1.0 : 0.62;
        const bass = (t) => Math.tanh(Math.sin(TAU * f * t) * 1.8 + Math.sin(TAU * f * 2 * t) * 0.7) * Math.exp(-t * 14) * 0.42 * accent;
        addTone(L, i * step, step * 0.95, bass);
        addTone(R, i * step, step * 0.95, bass);
        // tick tegang
        if (i % 2 === 0) {
          const tick = (t) => (Math.sin(TAU * 3400 * t) * 0.5 + rng() * 0.5) * Math.exp(-t * 150) * (i % 4 === 0 ? 0.35 : 0.18);
          addTone(i % 4 === 0 ? L : R, i * step, 0.04, tick);
        }
      }
      // swell string tegang
      for (let i = 0; i < L.length; i++) {
        const t = i / SR;
        const sw = Math.sin((t / 8) * Math.PI) * 0.22;
        L[i] += Math.sin(TAU * midi(64) * t) * sw;
        R[i] += Math.sin(TAU * midi(67) * t) * sw;
      }
    });
  },

  misteri_detektif() {
    // Noir walking bass + vibraphone minor misterius
    return makeStereo(8.0, (L, R) => {
      const walk = [45, 48, 50, 51, 52, 50, 48, 47, 45, 48, 52, 55, 53, 52, 50, 48];
      walk.forEach((n, i) => {
        const f = midi(n);
        const pluck = (t) => (Math.sin(TAU * f * t) * 0.8 + Math.sin(TAU * f * 2 * t) * 0.2) * Math.exp(-t * 4.5) * 0.55;
        addTone(L, i * 0.5, 0.48, pluck); addTone(R, i * 0.5, 0.48, pluck);
      });
      const vib = [[0.25, 69], [1.25, 72], [2.5, 76], [3.5, 75], [4.25, 72], [5.75, 69], [6.75, 68]];
      vib.forEach(([st, n], idx) => {
        const f = midi(n);
        const fn = (t) => Math.sin(TAU * f * t) * (0.78 + 0.22 * Math.sin(TAU * 5.2 * t)) * Math.exp(-t * 1.9) * 0.42;
        addTone(idx % 2 ? L : R, st, 1.6, fn);
        addTone(idx % 2 ? R : L, st + 0.012, 1.6, (t) => fn(t) * 0.7);
      });
    });
  },

  sci_fi() {
    // Arpeggio luar angkasa + pad hangat
    return makeStereo(8.0, (L, R) => {
      const arp = [60, 67, 72, 74, 72, 67, 64, 67, 57, 64, 69, 72, 69, 64, 60, 64];
      for (let i = 0; i < 32; i++) {
        const f = midi(arp[i % 16]);
        const note = (t) => (Math.sin(TAU * f * t) * 0.6 + Math.sin(TAU * f * 2 * t) * 0.22) * Math.exp(-t * 9) * 0.36;
        addTone(i % 2 ? L : R, i * 0.25, 0.24, note);
        addTone(i % 2 ? R : L, i * 0.25 + 0.015, 0.24, (t) => note(t) * 0.65);
      }
      for (let i = 0; i < L.length; i++) {
        const t = i / SR;
        const pad = (Math.sin(TAU * midi(48) * t) + Math.sin(TAU * midi(55) * t) * 0.6) * (0.22 + 0.08 * Math.sin(TAU * 0.25 * t));
        L[i] += pad; R[i] += pad;
      }
    });
  },

  tegang_kejar() {
    // Kejar-kejaran tempo cepat 140 BPM: drum hentak + bass agresif
    return makeStereo(8.0, (L, R) => {
      const step = 0.125;
      const rng = mkRng(108);
      for (let i = 0; i < 64; i++) {
        if (i % 4 === 0 || i % 8 === 6) {
          const kick = (t) => Math.sin(TAU * (130 * Math.exp(-t * 22) + 40) * t) * Math.exp(-t * 15) * 0.65;
          addTone(L, i * step, 0.16, kick); addTone(R, i * step, 0.16, kick);
        }
        if (i % 4 === 2) {
          const sn = (t) => rng() * Math.exp(-t * 55) * 0.35;
          addTone(L, i * step, 0.08, sn); addTone(R, i * step, 0.08, sn);
        }
        const n = i % 16 < 8 ? 38 : (i % 16 < 12 ? 41 : 40);
        const f = midi(n);
        const bs = (t) => Math.tanh(Math.sin(TAU * f * t) * 2.4) * Math.exp(-t * 12) * 0.38;
        addTone(L, i * step, step, bs); addTone(R, i * step, step, bs);
      }
    });
  },

  sedih_haru() {
    // Piano lembut + string halus emosional
    return makeStereo(8.0, (L, R) => {
      const chords = [[57, 60, 64, 69], [53, 57, 60, 65], [48, 52, 55, 60], [55, 59, 62, 67]];
      chords.forEach((ch, ci) => {
        ch.forEach((n, k) => {
          const f = midi(n);
          const pno = (t) => (Math.sin(TAU * f * t) * 0.7 + Math.sin(TAU * f * 2 * t) * 0.18) * Math.exp(-t * 1.4) * 0.25;
          addTone(L, ci * 2 + k * 0.18, 1.9, pno);
          addTone(R, ci * 2 + k * 0.18 + 0.01, 1.9, pno);
        });
      });
      const mel = [[0.5, 76], [1.5, 72], [2.5, 74], [3.5, 69], [4.5, 72], [5.5, 71], [6.5, 67]];
      mel.forEach(([st, n]) => {
        const f = midi(n);
        const fn = (t) => Math.sin(TAU * f * t) * Math.exp(-t * 1.8) * 0.32;
        addTone(L, st, 1.4, fn); addTone(R, st, 1.4, fn);
      });
    });
  },

  horor_indo_tegang() {
    // Suspense Horor Desa: detak sub-bass lambat + rebab disonan tipis + kenong pelog berjeda hening
    return makeStereo(10.0, (L, R) => {
      for (let i = 0; i < L.length; i++) {
        const t = i / SR;
        const dr = Math.sin(TAU * 46 * t) * 0.4 + Math.sin(TAU * 46.7 * t) * 0.3;
        const tension = Math.sin(TAU * (316 + Math.sin(TAU * 0.4 * t) * 6) * t) * 0.09 * Math.pow(0.5 + 0.5 * Math.sin(TAU * 0.2 * t), 2);
        const disson = Math.sin(TAU * 334 * t) * 0.06 * Math.pow(0.5 + 0.5 * Math.cos(TAU * 0.2 * t), 2);
        L[i] += dr + tension; R[i] += dr + disson;
      }
      // denyut jantung sub-bass tiap 1.25 dtk
      for (let k = 0; k < 8; k++) {
        const st = k * 1.25;
        const thump = (t) => Math.sin(TAU * (62 * Math.exp(-t * 11) + 28) * t) * Math.exp(-t * 14) * 0.65;
        addTone(L, st, 0.25, thump); addTone(R, st, 0.25, thump);
        addTone(L, st + 0.24, 0.22, (t) => thump(t) * 0.65); addTone(R, st + 0.24, 0.22, (t) => thump(t) * 0.65);
      }
      // kenong pelog jauh penuh ruang sunyi
      [[0.6, 281], [3.1, 316], [5.8, 262], [8.2, 418]].forEach(([st, f], idx) => {
        const bell = (t) => (Math.sin(TAU * f * t) * 0.6 + Math.sin(TAU * f * 2.71 * t) * 0.25) * Math.exp(-t * 1.8) * 0.45;
        addTone(idx % 2 ? L : R, st, 2.2, bell);
        addTone(idx % 2 ? R : L, st + 0.015, 2.2, (t) => bell(t) * 0.6);
      });
    });
  },

  ritual_mistis() {
    // Ritual Mistis Jawa: tabuhan kendang/bedug berat + gong ageng + pola saron pelog hipnotis
    return makeStereo(10.0, (L, R) => {
      const pelog = [262, 281, 316, 392, 418];
      for (let i = 0; i < L.length; i++) {
        const t = i / SR;
        const dr = Math.sin(TAU * 55 * t) * 0.32 + Math.sin(TAU * 110.4 * t) * 0.14;
        L[i] += dr; R[i] += dr;
      }
      // kendang/bedug ritmis berat tiap 0.625 dtk
      for (let k = 0; k < 16; k++) {
        const st = k * 0.625;
        const accent = k % 4 === 0 ? 0.85 : (k % 2 === 0 ? 0.5 : 0.28);
        const f0 = k % 4 === 0 ? 85 : 135;
        const drum = (t) => Math.sin(TAU * (f0 * Math.exp(-t * 12) + 38) * t) * Math.exp(-t * 11) * accent;
        addTone(L, st, 0.35, drum); addTone(R, st, 0.35, drum);
      }
      // gong ageng berombak di 0.05 & 5.05
      [0.05, 5.05].forEach((st) => {
        const g = (t) => (Math.sin(TAU * 68 * t) * 0.78 + Math.sin(TAU * 136.5 * t) * 0.35) * (0.65 + 0.35 * Math.sin(TAU * 2.2 * t)) * Math.exp(-t * 0.62);
        addTone(L, st, 4.8, g); addTone(R, st + 0.01, 4.8, g);
      });
      // pola saron pelog melingkar
      const pat = [0, 1, 2, 1, 4, 2, 1, 0, 0, 2, 3, 2, 1, 4, 2, 1];
      pat.forEach((idx, k) => {
        const f = pelog[idx];
        const hit = (t) => (Math.sin(TAU * f * t) * 0.55 + Math.sin(TAU * f * 2.72 * t) * 0.26) * Math.exp(-t * 3.4) * 0.44;
        addTone(k % 2 ? L : R, k * 0.625 + 0.31, 0.9, hit);
        addTone(k % 2 ? R : L, k * 0.625 + 0.322, 0.9, (t) => hit(t) * 0.7);
      });
    });
  },

  santai_lokal() {
    // Gitar petik/marimba santai ceria khas vlog & cerita harian lokal Indonesia
    return makeStereo(8.0, (L, R) => {
      const chords = [[60, 64, 67], [67, 71, 74], [69, 72, 76], [65, 69, 72]];
      const mel = [72, 76, 79, 76, 74, 79, 76, 74, 72, 74, 76, 79, 81, 79, 76, 72];
      chords.forEach((ch, ci) => {
        [0, 0.5, 1.0, 1.5].forEach((off) => {
          ch.forEach((n) => {
            const f = midi(n);
            const strum = (t) => (Math.sin(TAU * f * t) * 0.55 + Math.sin(TAU * f * 2 * t) * 0.2) * Math.exp(-t * 7.5) * 0.22;
            addTone(L, ci * 2 + off, 0.45, strum); addTone(R, ci * 2 + off + 0.01, 0.45, strum);
          });
        });
      });
      mel.forEach((n, i) => {
        const f = midi(n);
        const fn = (t) => Math.sin(TAU * f * t) * Math.exp(-t * 8) * 0.42;
        addTone(i % 2 ? L : R, i * 0.5, 0.46, fn); addTone(i % 2 ? R : L, i * 0.5 + 0.008, 0.46, (t) => fn(t) * 0.7);
      });
    });
  },

  horor_anomali_luar() {
    // Dark sci-fi / Backrooms dread: drone dingin + metallic ping jauh + pulsa lambat
    return makeStereo(10.0, (L, R) => {
      for (let i = 0; i < L.length; i++) {
        const t = i / SR;
        const hum = Math.sin(TAU * 58 * t) * 0.38 + Math.sin(TAU * 58.6 * t) * 0.3 + Math.sin(TAU * 116 * t) * 0.14;
        const eerie = Math.sin(TAU * 233.08 * t) * 0.09 * Math.pow(0.5 + 0.5 * Math.sin(TAU * 0.2 * t), 2);
        L[i] += hum + eerie; R[i] += hum - eerie * 0.6;
      }
      [[0.8, 740], [3.6, 698], [6.4, 587], [8.8, 830]].forEach(([st, f], idx) => {
        const ping = (t) => (Math.sin(TAU * f * t) + Math.sin(TAU * f * 1.414 * t) * 0.4) * Math.exp(-t * 1.5) * 0.36;
        addTone(idx % 2 ? L : R, st, 2.4, ping);
        addTone(idx % 2 ? R : L, st + 0.02, 2.4, (t) => ping(t) * 0.55);
      });
    });
  },

  true_crime_en() {
    // Pulsa bass gelap + piano minimalis minor untuk video True Crime / Cold Case EN
    return makeStereo(8.0, (L, R) => {
      const notes = [57, 60, 64, 60, 55, 59, 62, 59];
      for (let step = 0; step < 16; step++) {
        const st = step * 0.5;
        const bassF = midi(step < 8 ? 33 : 31);
        const pulse = (t) => Math.sin(TAU * bassF * t) * Math.exp(-t * 4.5) * 0.48;
        addTone(L, st, 0.48, pulse);
        addTone(R, st, 0.48, pulse);
      }
      notes.forEach((n, i) => {
        const f = midi(n);
        const fn = (t) => (Math.sin(TAU * f * t) * 0.55 + Math.sin(TAU * f * 2 * t) * 0.14) * Math.exp(-t * 3.2) * 0.35;
        addTone(i % 2 ? L : R, i * 1.0, 0.95, fn);
        addTone(i % 2 ? R : L, i * 1.0 + 0.015, 0.95, (t) => fn(t) * 0.72);
      });
    });
  },

  cabin_dread_en() {
    // Analog synth pad lambat + detak halus untuk cerita horor hutan/kabin EN
    return makeStereo(10.0, (L, R) => {
      for (let i = 0; i < L.length; i++) {
        const t = i / SR;
        const pad = Math.sin(TAU * 65.41 * t) * 0.32 + Math.sin(TAU * 98.0 * t) * 0.22 + Math.sin(TAU * 155.56 * t) * 0.12;
        const lfo = 0.65 + 0.35 * Math.sin(TAU * 0.25 * t);
        L[i] += pad * lfo;
        R[i] += pad * (1.2 - lfo * 0.5);
      }
      [0.5, 2.5, 5.0, 7.5].forEach((st, idx) => {
        const bell = (t) => Math.sin(TAU * 523.25 * t) * Math.exp(-t * 2.2) * 0.22;
        addTone(idx % 2 ? L : R, st, 1.8, bell);
      });
    });
  },
};

// Jalankan sintesis saat dieksekusi langsung
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const sfxDir = path.join(ROOT, 'audio', 'sfx');
  const musDir = path.join(ROOT, 'audio', 'music');
  for (const [id, fn] of Object.entries(SFX_GEN)) {
    writeWav(path.join(sfxDir, `${id}.wav`), [fn()]);
  }
  for (const [id, fn] of Object.entries(MUSIC_GEN)) {
    writeWav(path.join(musDir, `${id}.wav`), fn());
  }
  console.log(`Selesai sintesis ${Object.keys(SFX_GEN).length} SFX + ${Object.keys(MUSIC_GEN).length} musik.`);
}
