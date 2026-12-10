// anim.js — Pustaka animasi rig (natural, deterministik: fungsi murni dari waktu t detik)
// Prinsip: anticipation, follow-through, overlapping action (fase tertunda), ease in/out,
// squash & stretch, breathing, kedip acak ber-seed, dan blending antar-klip.
import { basePose } from './rig.js';

const TAU = Math.PI * 2;
export const ease = {
  inOut: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  out: (x) => 1 - Math.pow(1 - x, 3),
  in: (x) => x * x * x,
  back: (x) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
};
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const mix = (a, b, k) => a + (b - a) * k;

// hash deterministik
export function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

// kedip: jadwal acak ber-seed tiap ~2.5–4.5 dtk, durasi 0.14 dtk
export function blinkAt(t, seed = 1) {
  let k = 0, tt = 0;
  while (tt < t + 1) {
    const gap = 2.5 + hash(seed * 31 + k) * 2;
    tt += gap;
    const d = t - tt;
    if (d >= 0 && d < 0.14) return Math.sin((d / 0.14) * Math.PI);
    if (tt > t) break;
    k++;
  }
  return 0;
}

// ---- lapisan dasar yang selalu aktif (hidup) ----
function alive(p, t, seed) {
  const br = Math.sin(t * TAU * 0.3 + seed);
  p.sq *= 1 + br * 0.012;            // napas
  p.headDy += Math.sin(t * TAU * 0.3 + seed - 0.6) * 1.5; // kepala tertinggal (overlap)
  p.headRot += Math.sin(t * TAU * 0.17 + seed) * 0.025;
  p.armL[0] += Math.sin(t * TAU * 0.3 + seed - 0.9) * 0.03;
  p.armR[0] -= Math.sin(t * TAU * 0.3 + seed - 1.1) * 0.03;
  p.blink = Math.max(p.blink, blinkAt(t, seed));
  p.hair += Math.sin(t * TAU * 0.5 + seed) * 0.6;
  // mata melirik sesekali
  const g = Math.floor(t / 1.7);
  p.eyeDx += (hash(g + seed * 7) - 0.5) * 6;
  return p;
}

// ---- klip ----
export const CLIPS = {
  idle(t, o = {}) { return alive(basePose(), t, o.seed || 1); },

  walk(t, o = {}) {
    const p = basePose(), sp = o.speed || 1, ph = t * TAU * 1.1 * sp, stride = (o.stride || 34);
    // kaki: lintasan elips; kaki terangkat saat maju
    for (const [k, off] of [['footL', 0], ['footR', Math.PI]]) {
      const a = ph + off;
      const x = Math.cos(a) * stride;
      const lift = Math.max(0, Math.sin(a)) * 22;
      p[k] = [x + (k === 'footL' ? -6 : 6), -lift];
    }
    p.y = -Math.abs(Math.sin(ph)) * 7 + 3;            // naik-turun pinggul 2x per siklus
    p.rot = Math.sin(ph) * 0.03;                       // goyang
    p.lean = 6;                                        // condong ke depan
    p.armL = [-0.08 - Math.cos(ph) * 0.5, 0.2 + Math.max(0, -Math.cos(ph)) * 0.55]; // ayun berlawanan kaki, siku menekuk ke depan
    p.armR = [0.08 + Math.cos(ph) * 0.5, 0.2 + Math.max(0, Math.cos(ph)) * 0.55];
    p.headDy = Math.abs(Math.sin(ph - 0.5)) * 3;      // kepala tertinggal fase
    p.headRot = Math.sin(ph - 0.4) * 0.04;
    p.hair = Math.sin(ph * 2 - 1) * 1.2;
    p.blink = blinkAt(t, o.seed || 1);
    return p;
  },

  run(t, o = {}) {
    const p = CLIPS.walk(t, { ...o, speed: 1.9, stride: 48 });
    p.y *= 2.4; p.lean = 16; p.rot = 0.08;
    p.armL[1] = 1.2; p.armR[1] = -1.2;
    return p;
  },

  // lompat: anticipation (jongkok) -> stretch -> udara -> squash mendarat -> settle
  jump(t, o = {}) {
    const p = alive(basePose(), t, o.seed || 1), D = o.dur || 1.2, x = (t % D) / D, H = o.height || 140;
    if (x < 0.2) { const k = ease.out(x / 0.2); p.sq = 1 - 0.18 * k; p.y = 0; p.armL = [-0.3 - k * 0.6, 0.3]; p.armR = [0.3 + k * 0.6, -0.3]; p.footL = [-30, 0]; p.footR = [30, 0]; }
    else if (x < 0.75) { const k = (x - 0.2) / 0.55; const arc = Math.sin(k * Math.PI); p.y = -arc * H; p.sq = 1 + 0.15 * (1 - Math.abs(k * 2 - 1)) * (k < 0.5 ? 1 : 0.4); p.armL = [-2.4, -0.2]; p.armR = [2.4, 0.2]; p.footL = [-18, -14]; p.footR = [18, -6]; p.hair = -arc * 2; }
    else { const k = (x - 0.75) / 0.25; const sq = Math.sin(Math.min(1, k * 1.6) * Math.PI); p.sq = 1 - 0.2 * sq * (1 - k); p.armL = [mix(-1.2, -0.28, k), 0.3]; p.armR = [mix(1.2, 0.28, k), -0.3]; p.hair = (1 - k) * 2; }
    return p;
  },

  wave(t, o = {}) {
    const p = alive(basePose(), t, o.seed || 1), w = Math.sin(t * TAU * 2.2);
    p.armR = [2.7 + w * 0.12, -0.5 - w * 0.45];       // follow-through siku
    p.headRot = 0.08 + w * 0.02; p.lean = 4; p.expr = o.expr || 'senang';
    return p;
  },

  point(t, o = {}) {
    const p = alive(basePose(), t, o.seed || 1), k = ease.back(clamp01(t / 0.35));
    p.armR = [mix(0.28, 1.6, k), mix(-0.25, 0.02, k)];
    p.lean = 8 * k; p.headRot = 0.06 * k; p.eyeDx = 6;
    return p;
  },

  // palu: angkat pelan (antisipasi) -> pukul cepat -> rebound
  hammer(t, o = {}) {
    const p = alive(basePose(), t, o.seed || 1), x = (t % 0.9) / 0.9;
    let a;
    if (x < 0.55) a = mix(1.0, 3.0, ease.inOut(x / 0.55));
    else if (x < 0.68) a = mix(3.0, 0.7, ease.in((x - 0.55) / 0.13));
    else a = mix(0.7, 1.0, ease.out((x - 0.68) / 0.32));
    p.armR = [a, -0.3]; p.holdR = o.item || 'hammer';
    const hit = x > 0.66 && x < 0.76 ? 1 : 0;
    p.sq = 1 - hit * 0.05; p.lean = mix(-6, 10, clamp01((a - 0.7) / 2.3)) * -1 + 4;
    p.expr = o.expr || 'netral';
    return p;
  },

  press(t, o = {}) {
    const p = alive(basePose(), t, o.seed || 1), x = (t % 1.2) / 1.2;
    const push = x < 0.3 ? ease.back(x / 0.3) : x < 0.5 ? 1 : 1 - ease.inOut((x - 0.5) / 0.5);
    p.armR = [mix(0.3, 1.45, push), mix(-0.3, -0.05, push)]; p.lean = push * 10;
    return p;
  },

  handsHips(t, o = {}) {
    const p = alive(basePose(), t, o.seed || 1);
    p.armL = [-1.0, 2.2]; p.armR = [1.0, -2.2]; p.headRot = -0.1; p.expr = o.expr || 'smug'; p.lean = -4;
    return p;
  },

  talk(t, o = {}) {
    const p = alive(basePose(), t, o.seed || 1), b = Math.floor(t / 1.1);
    const g = hash(b + 3) ; // gestur ganti tiap beat
    const k = ease.inOut(clamp01((t % 1.1) / 0.35));
    const target = g < 0.33 ? [1.2, -1.4] : g < 0.66 ? [0.6, -1.9] : [0.4, -0.3];
    p.armR = [mix(0.28, target[0], k), mix(-0.25, target[1], k)];
    p.headRot += Math.sin(t * TAU * 1.3) * 0.05; p.headDy += Math.abs(Math.sin(t * TAU * 2)) * -2;
    return p;
  },

  scared(t, o = {}) {
    const p = alive(basePose(), t, o.seed || 1), s = Math.sin(t * TAU * 9);
    p.x = s * 2.5; p.armL = [-0.9, 2.4]; p.armR = [0.9, -2.4]; p.sq = 0.95; p.footL = [-14, 0]; p.footR = [14, 0];
    p.expr = o.expr || 'teror'; p.headDy += 6; p.hair += s;
    return p;
  },

  laugh(t, o = {}) {
    const p = alive(basePose(), t, o.seed || 1), s = Math.abs(Math.sin(t * TAU * 3));
    p.sq = 1 - s * 0.04; p.headRot = -0.12 - s * 0.05; p.armL = [-0.6, 1.8]; p.armR = [0.6, -1.8]; p.lean = -6;
    p.expr = 'ngakak'; return p;
  },

  // --- gerak khusus makhluk ---
  hop(t, o = {}) { // pocong: lompat dua kaki terikat, antisipasi + squash
    const p = basePose(), x = (t % 0.75) / 0.75;
    if (x < 0.15) p.sq = 1 - 0.14 * Math.sin((x / 0.15) * Math.PI / 2);
    else if (x < 0.8) { const k = (x - 0.15) / 0.65; p.y = -Math.sin(k * Math.PI) * 70; p.sq = 1 + 0.1 * Math.sin(k * Math.PI); p.x = (o.travel || 0) * k; }
    else p.sq = 1 - 0.16 * Math.sin(((x - 0.8) / 0.2) * Math.PI);
    p.hair = Math.sin(x * TAU) * 1.5; p.blink = blinkAt(t, o.seed || 2); p.expr = o.expr || 'seram';
    return p;
  },
  float(t, o = {}) { // melayang: bob lambat + gaun/rambut berayun (lag fase)
    const p = basePose(), s = Math.sin(t * TAU * 0.45);
    p.y = -26 + s * 12; p.rot = Math.sin(t * TAU * 0.3) * 0.04;
    p.hair = Math.sin(t * TAU * 0.45 - 1.2) * 1.4;
    p.armL = [-0.5 + Math.sin(t * TAU * 0.45 - 0.8) * 0.15, 0.4]; p.armR = [0.5 - Math.sin(t * TAU * 0.45 - 0.9) * 0.15, -0.4];
    p.blink = blinkAt(t, o.seed || 3); p.expr = o.expr || 'seram';
    if (o.reach) { p.armL = [-1.5, 0.25]; p.armR = [1.5, -0.25]; }
    return p;
  },
  crawl(t, o = {}) { // ngesot: badan rendah, tangan bergantian menarik
    const p = basePose(), ph = t * TAU * 0.8;
    p.y = 60; p.rot = 0.15; p.lean = 26;
    p.armL = [1.2 + Math.sin(ph) * 0.5, -0.3]; p.armR = [1.4 + Math.sin(ph + Math.PI) * 0.5, -0.3];
    p.footL = [-60, -50]; p.footR = [-40, -48]; p.headDy = 10 + Math.sin(ph * 2) * 2; p.headRot = 0.1;
    p.blink = blinkAt(t, o.seed || 4); p.expr = o.expr || 'seram'; return p;
  },
  lurch(t, o = {}) { // zombie: langkah pincang, lengan ke depan
    const p = CLIPS.walk(t, { speed: 0.55, stride: 22 });
    p.armL = [-1.55 + Math.sin(t * 3) * 0.08, 0.15]; p.armR = [1.55 + Math.sin(t * 3 + 1) * 0.08, -0.15];
    p.rot = Math.sin(t * TAU * 0.6) * 0.09; p.headRot = 0.25 + Math.sin(t * TAU * 0.6 - 0.6) * 0.1; p.lean = 10; p.expr = o.expr || 'seram';
    return p;
  },
  sneak(t, o = {}) { // jinjit mengendap
    const p = CLIPS.walk(t, { speed: 0.6, stride: 26 });
    p.y += 8; p.sq = 0.93; p.lean = 12; p.armL = [-0.9, 1.6]; p.armR = [0.9, -1.6]; p.expr = o.expr || 'cemas';
    return p;
  },
  menace(t, o = {}) { // berdiri mengancam, napas berat
    const p = alive(basePose(), t, o.seed || 5), s = Math.sin(t * TAU * 0.5);
    p.sq = 1 + s * 0.025; p.headRot = 0.12; p.headDy = 4; p.armL = [-0.15, 0.1]; p.armR = [0.4, -0.6];
    p.expr = o.expr || 'menyeringai'; return p;
  },
  // --- klip tambahan natural ---
  sit(t, o = {}) {
    const p = alive(basePose(), t, o.seed || 6);
    p.y = 44; p.footL = [36, -12]; p.footR = [54, -10];
    p.armL = [0.45, -0.95]; p.armR = [0.65, -1.05]; p.lean = 6;
    return p;
  },
  salute(t, o = {}) {
    const p = alive(basePose(), t, o.seed || 7), k = ease.back(clamp01(t / 0.3));
    p.armR = [mix(0.28, 2.55, k), mix(-0.25, -2.05, k)];
    p.sq = 1 + k * 0.03; p.headRot = -0.04 * k; p.expr = o.expr || 'netral';
    return p;
  },
  celebrate(t, o = {}) {
    const p = alive(basePose(), t, o.seed || 8), ph = t * TAU * 2.4;
    const bounce = Math.abs(Math.sin(ph));
    p.y = -bounce * 46; p.sq = 1 + (bounce - 0.4) * 0.12;
    p.armL = [-2.55 - Math.sin(ph) * 0.25, -0.2]; p.armR = [2.55 + Math.sin(ph) * 0.25, 0.2];
    p.headRot = Math.sin(ph * 0.5) * 0.1; p.expr = o.expr || 'ngakak';
    return p;
  },
  type(t, o = {}) {
    const p = alive(basePose(), t, o.seed || 9), f = t * TAU * 7;
    p.lean = 10; p.headRot = 0.14;
    p.armL = [0.85 + Math.sin(f) * 0.12, -1.15 - Math.cos(f) * 0.15];
    p.armR = [0.95 + Math.cos(f) * 0.12, -1.2 - Math.sin(f) * 0.15];
    return p;
  },
  slash(t, o = {}) {
    const p = alive(basePose(), t, o.seed || 10), x = (t % 0.85) / 0.85;
    let a = x < 0.4 ? mix(0.6, 2.75, ease.inOut(x / 0.4)) : x < 0.58 ? mix(2.75, 0.2, ease.in((x - 0.4) / 0.18)) : mix(0.2, 0.6, ease.out((x - 0.58) / 0.42));
    p.armR = [a, -0.25]; p.lean = x > 0.4 && x < 0.62 ? 16 : -4; p.sq = x > 0.5 && x < 0.62 ? 0.94 : 1;
    p.expr = o.expr || 'marah'; return p;
  },
  flashlightScan(t, o = {}) {
    const p = alive(basePose(), t, o.seed || 11), sw = Math.sin(t * TAU * 0.55);
    p.armR = [1.35 + sw * 0.42, -0.25]; p.headRot = sw * 0.12; p.eyeDx = sw * 8; p.lean = 6;
    p.expr = o.expr || 'cemas'; return p;
  },
  // --- klip khusus horor tegang ---
  peek(t, o = {}) { // mengintip pelan dari balik pintu/pohon lalu diam menatap
    const p = alive(basePose(), t, o.seed || 12);
    const k = ease.inOut(clamp01(t / 1.2));
    p.lean = mix(-28, 22, k); p.headRot = mix(-0.18, 0.24, k); p.eyeDx = mix(-4, 10, k);
    p.armL = [-0.2, 0.3]; p.armR = [0.65 * k, -0.8 * k];
    p.expr = o.expr || 'seram'; return p;
  },
  twitch(t, o = {}) { // patah-patah mistis kepala miring mendadak (bikin kaget)
    const p = alive(basePose(), t, o.seed || 13);
    const beat = Math.floor(t * 3.5);
    const jerk = hash(beat * 17 + 3) > 0.55 ? (hash(beat * 29) - 0.5) * 0.72 : 0.14;
    p.headRot = jerk; p.headDx = jerk * 16; p.sq = 1 + (Math.abs(jerk) > 0.25 ? -0.05 : 0);
    p.armL = [-0.45 + jerk * 0.4, 0.4]; p.armR = [0.45 - jerk * 0.4, -0.4];
    p.expr = o.expr || 'seram'; return p;
  },
};

// ---- blending antar klip (crossfade) ----
const NUM = ['x', 'y', 'rot', 'sq', 'lean', 'headRot', 'headDx', 'headDy', 'blink', 'eyeDx', 'eyeDy', 'hair', 'alpha', 'glow'];
export function blend(a, b, k) {
  const r = { ...(k < 0.5 ? a : b) };
  for (const n of NUM) r[n] = mix(a[n], b[n], k);
  for (const n of ['armL', 'armR', 'footL', 'footR']) r[n] = [mix(a[n][0], b[n][0], k), mix(a[n][1], b[n][1], k)];
  return r;
}

// Evaluasi track: [{clip, start, end, opts}], crossfade 0.25 dtk antar klip.
export function evalTrack(track, t, fade = 0.25) {
  let cur = track.find((s) => t >= s.start && t < s.end) || track[track.length - 1];
  const i = track.indexOf(cur);
  let p = CLIPS[cur.clip](t - cur.start, cur.opts || {});
  const prev = track[i - 1];
  if (prev && t - cur.start < fade) {
    const q = CLIPS[prev.clip](t - prev.start, prev.opts || {});
    p = blend(q, p, ease.inOut((t - cur.start) / fade));
  }
  if (cur.opts && cur.opts.expr) p.expr = cur.opts.expr;
  return p;
}

// Lip-sync: RMS (0..1) -> viseme
export function visemeFromRms(v) {
  if (v < 0.06) return null;
  if (v < 0.18) return 'small_open';
  if (v < 0.35) return 'mid_open';
  if (v < 0.55) return 'smile_e';
  if (v < 0.7) return 'round_o';
  return 'wide_open';
}
