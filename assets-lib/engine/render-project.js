// engine/render-project.js — Render proyek tanpa AI/token:  node engine/render-project.js <slug> [--storyboard]
// Membaca projects/<slug>/shots.json (+ timeline.json + vo.wav), menulis out/video.mp4 | out/storyboard.png,
// status.json (progress untuk dashboard) dan render.log.
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { serve, openPage, ROOT } from '../tools/serve.js';

const slug = process.argv[2];
const STORYBOARD = process.argv.includes('--storyboard');
const AUDIO_ONLY = process.argv.includes('--audio-only');
if (!slug) { console.error('Pemakaian: node engine/render-project.js <slug> [--storyboard | --audio-only]'); process.exit(2); }

const PDIR = path.join(ROOT, 'projects', slug);
const OUT = path.join(PDIR, 'out');
fs.mkdirSync(OUT, { recursive: true });
const SF = path.join(PDIR, 'status.json');
const readStatus = () => { try { return JSON.parse(fs.readFileSync(SF, 'utf8')); } catch { return {}; } };
const setStatus = (patch) => fs.writeFileSync(SF, JSON.stringify({ ...readStatus(), ...patch }, null, 2));
const log = (m) => console.log(`[${new Date().toLocaleTimeString('id-ID')}] ${m}`);

const startedAt = Date.now();
const mode = STORYBOARD ? 'storyboard' : (AUDIO_ONLY ? 'audio' : 'video');
if (!AUDIO_ONLY) setStatus({ state: 'rendering', mode, percent: 0, frame: 0, total: 0, startedAt, finishedAt: null, error: null, message: 'Menyiapkan renderer...', pid: process.pid });

const fail = (e) => { log('GAGAL: ' + (e?.message || e)); if (!AUDIO_ONLY) setStatus({ state: 'error', error: String(e?.message || e), finishedAt: Date.now(), pid: null }); process.exit(1); };
process.on('uncaughtException', fail);
process.on('unhandledRejection', fail);

const spec = JSON.parse(fs.readFileSync(path.join(PDIR, 'shots.json'), 'utf8'));
let srv, url, browser, page, meta;
if (AUDIO_ONLY) {
  let tlDur = 0;
  try { tlDur = JSON.parse(fs.readFileSync(path.join(PDIR, 'timeline.json'), 'utf8')).duration || 0; } catch {}
  const shotDur = spec.shots?.at(-1)?.end || 1;
  meta = { fps: spec.fps || 30, width: spec.ratio === '16:9' ? 1920 : 1080, height: spec.ratio === '16:9' ? 1080 : 1920, duration: spec.duration || tlDur || shotDur, shots: spec.shots };
} else {
  ({ srv, url } = await serve());
  ({ browser, page } = await openPage(1080, 1920));
  page.removeAllListeners('console');
  page.on('console', (m) => { const x = m.text(); if (!/GL Driver|texImage3D|GPU stall|Failed to load resource/.test(x)) console.log('[page]', x); });
  await page.goto(`${url}/engine/player.html?slug=${encodeURIComponent(slug)}`);
  await page.waitForFunction('window.ready === true', { timeout: 120000 });
  meta = await page.evaluate(() => window.getMeta());
  await page.setViewport({ width: meta.width, height: meta.height });
  log(`Proyek "${spec.title || slug}" — ${meta.width}x${meta.height} @ ${meta.fps}fps, ${meta.duration.toFixed(2)} dtk, ${meta.shots.length} shot`);
}

const frameBuf = async (i) => Buffer.from((await page.evaluate((k) => window.renderFrame(k), i)).split(',')[1], 'base64');

// ================= STORYBOARD =================
if (STORYBOARD) {
  const tmp = path.join(OUT, 'sb_tmp'); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
  setStatus({ total: meta.shots.length });
  for (let k = 0; k < meta.shots.length; k++) {
    const s = meta.shots[k];
    const f = Math.min(meta.totalFrames - 1, Math.floor(((s.start + s.end) / 2) * meta.fps));
    fs.writeFileSync(path.join(tmp, `s_${String(k).padStart(3, '0')}.png`), await frameBuf(f));
    setStatus({ frame: k + 1, percent: Math.round(((k + 1) / meta.shots.length) * 100), message: `Storyboard shot ${k + 1}/${meta.shots.length}` });
  }
  await browser.close(); srv.close();
  const cols = Math.min(6, meta.shots.length), rows = Math.ceil(meta.shots.length / cols);
  const tw = meta.width > meta.height ? 360 : 240;
  execFileSync('ffmpeg', ['-y', '-framerate', '1', '-i', path.join(tmp, 's_%03d.png'), '-vf', `scale=${tw}:-1,tile=${cols}x${rows}:padding=6:color=0x181C24`, '-frames:v', '1', path.join(OUT, 'storyboard.png')], { stdio: 'ignore' });
  fs.rmSync(tmp, { recursive: true, force: true });
  const r = readStatus();
  setStatus({ state: 'done', percent: 100, message: 'Storyboard selesai', finishedAt: Date.now(), pid: null, history: [...(r.history || []).slice(-9), { mode, at: Date.now(), seconds: Math.round((Date.now() - startedAt) / 1000) }] });
  log('Storyboard OK -> ' + path.join(OUT, 'storyboard.png'));
  process.exit(0);
}

// ================= AUDIO MIX (2-Bus Ducking + Stereo Pan + Repeat + Auto-Trim) =================
const D = meta.duration;
const sfxLib = (n) => path.join(ROOT, 'audio', 'sfx', `${n}.wav`);
const musLib = (n) => path.join(ROOT, 'audio', 'music', `${n}.wav`);
const AUDIO = path.join(OUT, 'mix.wav');
const inputs = []; const chains = []; const mixLabels = [];
const voPath = path.join(PDIR, 'vo.wav');
const hasVO = fs.existsSync(voPath);
let idx = 0;

// Kalibrasi gain otomatis berdasar pengukuran dB aset audio/sfx/ agar volume SFX konsisten terhadap VO
const SFX_GAIN = {
  air_menetes: 1.45, bisikan: 1.45, bisikan_banyak: 1.25, angin_malam: 1.15, jangkrik: 1.1,
  sub_drop_tegang: 0.72, mesin_motor: 0.65, klakson_motor: 0.75, notif_order_ojol: 0.85, ledakan: 0.85,
};
const PUNCH_SFX = new Set([
  'jumpscare', 'ledakan', 'whoosh', 'pop', 'klik', 'palu', 'notif_order_ojol', 'klakson_motor',
  'pintu_berderit', 'kaca_pecah', 'stinger_gamelan', 'sub_drop_tegang', 'riser_horor',
  'cekikikan_kunti', 'lompatan_pocong', 'gong_mistis', 'kentongan_malam', 'guntur', 'balon_meletus', 'tawa_badut',
]);

if (hasVO) {
  inputs.push('-i', voPath);
  chains.push(`[${idx}:a]aformat=sample_rates=44100:channel_layouts=stereo,loudnorm=I=-14:TP=-1.5:LRA=9,apad,atrim=0:${D},asplit=4[vo][vosc_m][vosc_s][vosc_p]`);
  mixLabels.push('[vo]'); idx++;
}
if (spec.music?.id && fs.existsSync(musLib(spec.music.id))) {
  inputs.push('-stream_loop', '-1', '-i', musLib(spec.music.id));
  const mv = spec.music.volume ?? 0.22;
  const base = `[${idx}:a]aformat=sample_rates=44100:channel_layouts=stereo,atrim=0:${D},afade=t=in:d=0.5,afade=t=out:st=${Math.max(0, D - 1.2)}:d=1.2,volume=${mv}`;
  chains.push(hasVO ? `${base}[mraw];[mraw][vosc_m]sidechaincompress=threshold=0.035:ratio=10:attack=12:release=320[mus]` : `${base}[mus]`);
  mixLabels.push('[mus]'); idx++;
}

const SFX_MASTER = spec.sfxVolume ?? (hasVO ? 0.6 : 1.0);
const sfxDuckLabels = [], sfxPunchLabels = [];
let n = 0;
for (const s of spec.shots) for (const x of (s.sfx || [])) {
  if (!fs.existsSync(sfxLib(x.id))) { log('SFX tidak ditemukan: ' + x.id); continue; }
  const reps = Math.max(1, x.repeat || 1);
  const every = x.every ?? 0.28;
  const maxDur = x.dur ?? (x.bleed || PUNCH_SFX.has(x.id) ? null : Math.max(0.25, (s.end - s.start) - (x.at || 0) + 0.12));
  const panVal = Math.max(-1, Math.min(1, x.pan ?? 0));
  const ang = ((panVal + 1) * Math.PI) / 4;
  const gL = (Math.cos(ang) * Math.SQRT2).toFixed(3), gR = (Math.sin(ang) * Math.SQRT2).toFixed(3);
  // SFX_MASTER: volume induk semua SFX (default 0.6 bila ada VO) agar narator tetap paling jelas
  const gain = (x.vol ?? 0.78) * (SFX_GAIN[x.id] ?? 1.0) * SFX_MASTER;
  const isPunch = x.duck === false || (x.duck !== true && PUNCH_SFX.has(x.id));

  for (let r = 0; r < reps; r++) {
    const absStart = s.start + (x.at || 0) + r * every;
    if (absStart >= D) continue;
    const ms = Math.round(absStart * 1000);
    inputs.push('-i', sfxLib(x.id));
    const ops = ['aformat=sample_rates=44100:channel_layouts=stereo'];
    if (maxDur && reps === 1) {
      ops.push(`atrim=0:${maxDur.toFixed(3)}`, `afade=t=out:st=${Math.max(0, maxDur - 0.18).toFixed(3)}:d=0.18`);
    }
    if (Math.abs(panVal) > 0.02) ops.push(`pan=stereo|c0=${gL}*c0|c1=${gR}*c1`);
    ops.push(`volume=${gain.toFixed(3)}`, `adelay=${ms}|${ms}`);
    chains.push(`[${idx}:a]${ops.join(',')}[sf${n}]`);
    (isPunch ? sfxPunchLabels : sfxDuckLabels).push(`[sf${n}]`);
    idx++; n++;
  }
}

if (sfxDuckLabels.length) {
  const mixD = `${sfxDuckLabels.join('')}amix=inputs=${sfxDuckLabels.length}:duration=longest:normalize=0`;
  chains.push(hasVO ? `${mixD}[sfxd_raw];[sfxd_raw][vosc_s]sidechaincompress=threshold=0.03:ratio=6:attack=10:release=260[sfxd]` : `${mixD}[sfxd]`);
  mixLabels.push('[sfxd]');
}
if (sfxPunchLabels.length) {
  // SFX punch juga diredam ringan saat narator/tokoh bicara (sebelumnya tidak diredam sama sekali)
  const mixP = `${sfxPunchLabels.join('')}amix=inputs=${sfxPunchLabels.length}:duration=longest:normalize=0`;
  chains.push(hasVO ? `${mixP}[sfxp_raw];[sfxp_raw][vosc_p]sidechaincompress=threshold=0.04:ratio=4:attack=8:release=200[sfxp]` : `${mixP}[sfxp]`);
  mixLabels.push('[sfxp]');
}

// Cabang sidechain VO yang tidak terpakai harus dibuang (anullsink), kalau tidak FFmpeg gagal
if (hasVO) {
  const used = chains.join(';');
  for (const lb of ['vosc_m', 'vosc_s', 'vosc_p']) {
    if ((used.match(new RegExp(`\\[${lb}\\]`, 'g')) || []).length < 2) chains.push(`[${lb}]anullsink`);
  }
}
if (!AUDIO_ONLY) setStatus({ message: 'Mencampur audio (VO + SFX + musik)...' });
if (mixLabels.length) {
  chains.push(`${mixLabels.join('')}amix=inputs=${mixLabels.length}:duration=longest:normalize=0,atrim=0:${D},acompressor=threshold=0.45:ratio=2.2:attack=10:release=140,alimiter=limit=0.89:level=disabled[aout]`);
  execFileSync('ffmpeg', ['-y', ...inputs, '-filter_complex', chains.join(';'), '-map', '[aout]', '-ar', '44100', '-ac', '2', AUDIO], { stdio: 'ignore' });
} else {
  execFileSync('ffmpeg', ['-y', '-f', 'lavfi', '-i', `anullsrc=r=44100:cl=stereo`, '-t', String(D), AUDIO], { stdio: 'ignore' });
}
log(`Audio siap (${n} event SFX: ${sfxDuckLabels.length} ambient + ${sfxPunchLabels.length} punch${hasVO ? ', ada VO' : ''})`);
if (AUDIO_ONLY) { log('Audio mix tersimpan -> ' + AUDIO); process.exit(0); }

// ================= RENDER VIDEO =================
const MP4 = path.join(OUT, 'video.mp4');
const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-vcodec', 'png', '-framerate', String(meta.fps), '-i', '-', '-i', AUDIO,
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', MP4], { stdio: ['pipe', 'ignore', 'ignore'] });
const ffDone = new Promise((res, rej) => ff.on('exit', (c) => (c === 0 ? res() : rej(new Error('FFmpeg gagal kode ' + c)))));
const T = meta.totalFrames;
setStatus({ total: T, message: 'Merender frame...' });
const keyFrames = new Set(meta.shots.map((s) => Math.min(T - 1, Math.floor(((s.start + s.end) / 2) * meta.fps))));
const thumbDir = path.join(OUT, 'thumbs'); fs.rmSync(thumbDir, { recursive: true, force: true }); fs.mkdirSync(thumbDir, { recursive: true });
let kf = 0;
for (let i = 0; i < T; i++) {
  const buf = await frameBuf(i);
  if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  if (keyFrames.has(i)) fs.writeFileSync(path.join(thumbDir, `k_${String(kf++).padStart(3, '0')}.png`), buf);
  if ((i + 1) % 10 === 0 || i === T - 1) {
    const el = (Date.now() - startedAt) / 1000, pct = (i + 1) / T;
    setStatus({ frame: i + 1, percent: Math.round(pct * 100), etaSeconds: Math.round(el / pct - el), message: `Render frame ${i + 1}/${T}` });
    if ((i + 1) % 60 === 0) log(`Frame ${i + 1}/${T} (${Math.round(pct * 100)}%)`);
  }
}
ff.stdin.end(); await ffDone;
await browser.close(); srv.close();

const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', MP4], { encoding: 'utf8' }));
const v = probe.streams.find((s) => s.codec_type === 'video'), a = probe.streams.find((s) => s.codec_type === 'audio');
const info = { width: v?.width, height: v?.height, fps: v?.r_frame_rate, vcodec: v?.codec_name, acodec: a?.codec_name, duration: Number(probe.format.duration), sizeMB: +(Number(probe.format.size) / 1048576).toFixed(2), hasAudio: !!a, hasVO };
const r = readStatus();
setStatus({ state: 'done', percent: 100, message: 'Video selesai', finishedAt: Date.now(), pid: null, probe: info, history: [...(r.history || []).slice(-9), { mode, at: Date.now(), seconds: Math.round((Date.now() - startedAt) / 1000), sizeMB: info.sizeMB }] });
log(`SELESAI -> ${MP4}  (${info.width}x${info.height}, ${info.duration.toFixed(1)} dtk, ${info.sizeMB} MB)`);
process.exit(0);
