// preview/render-test-shot.js — Render video uji 4 detik (1080x1920 @ 30fps) dengan audio SFX+musik & verifikasi ffprobe
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { serve, openPage, ROOT } from '../tools/serve.js';

const QA_ONLY = process.argv.includes('--qa');
const FPS = 30;
const TOTAL_FRAMES = 120; // 4.0 detik
const OUT_DIR = path.join(ROOT, 'preview', 'out');
fs.mkdirSync(OUT_DIR, { recursive: true });
const AUDIO_MIX = path.join(OUT_DIR, 'test_shot_audio.wav');
const OUT_MP4 = path.join(OUT_DIR, 'test_shot.mp4');

if (QA_ONLY) {
  const { srv, url } = await serve();
  const { browser, page } = await openPage(1080, 1920);
  await page.goto(`${url}/preview/test-shot.html`);
  await page.waitForFunction('window.ready === true');
  for (const i of [12, 52, 74, 104]) {
    const dataUrl = await page.evaluate((idx) => window.renderFrame(idx), i);
    fs.writeFileSync(path.join(OUT_DIR, `test_frame_${String(i).padStart(3, '0')}.png`), Buffer.from(dataUrl.split(',')[1], 'base64'));
  }
  await browser.close(); srv.close();
  console.log('QA frames OK ->', OUT_DIR);
  process.exit(0);
}

// 1. Campur musik + SFX tersinkron dari pustaka audio/ kita sendiri
console.log('Mencampur audio SFX + musik uji...');
const sfx = (n) => path.join(ROOT, 'audio', 'sfx', `${n}.wav`);
const mus = (n) => path.join(ROOT, 'audio', 'music', `${n}.wav`);

execFileSync('ffmpeg', [
  '-y',
  '-i', mus('lucu'),
  '-i', mus('horor_nusantara'),
  '-i', sfx('palu'),
  '-i', sfx('klik'),
  '-i', sfx('ledakan'),
  '-i', sfx('whoosh'),
  '-i', sfx('jumpscare'),
  '-filter_complex', [
    '[0:a]atrim=0:2.15,afade=t=out:st=1.95:d=0.2,volume=0.28[m1]',
    '[1:a]atrim=0:1.95,adelay=2050|2050,afade=t=in:st=2.05:d=0.2,afade=t=out:st=3.75:d=0.25,volume=0.36[m2]',
    '[2:a]aformat=channel_layouts=stereo,adelay=650|650,volume=0.8[s1]',
    '[3:a]aformat=channel_layouts=stereo,adelay=1250|1250,volume=0.85[s2]',
    '[4:a]aformat=channel_layouts=stereo,adelay=1620|1620,volume=0.95[s3]',
    '[5:a]aformat=channel_layouts=stereo,adelay=2020|2020,volume=0.75[s4]',
    '[6:a]aformat=channel_layouts=stereo,adelay=2920|2920,volume=0.78[s5]',
    '[m1][m2][s1][s2][s3][s4][s5]amix=inputs=7:duration=longest:normalize=0,atrim=0:4.0,alimiter=limit=0.92[aout]',
  ].join(';'),
  '-map', '[aout]', '-ar', '44100', '-ac', '2', AUDIO_MIX,
], { stdio: 'inherit' });

// 2. Render frame deterministik 1080x1920 lalu pipe langsung ke FFmpeg (libx264 + yuv420p)
const { srv, url } = await serve();
const { browser, page } = await openPage(1080, 1920);
await page.goto(`${url}/preview/test-shot.html`);
await page.waitForFunction('window.ready === true');

console.log(`Merender ${TOTAL_FRAMES} frame (1080x1920 @ ${FPS}fps)...`);
const ff = spawn('ffmpeg', [
  '-y',
  '-f', 'image2pipe', '-vcodec', 'png', '-framerate', String(FPS), '-i', '-',
  '-i', AUDIO_MIX,
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-preset', 'medium',
  '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart',
  '-shortest', OUT_MP4,
], { stdio: ['pipe', 'inherit', 'inherit'] });

const ffDone = new Promise((res, rej) => {
  ff.on('exit', (code) => (code === 0 ? res() : rej(new Error(`FFmpeg gagal: ${code}`))));
});

for (let i = 0; i < TOTAL_FRAMES; i++) {
  const dataUrl = await page.evaluate((idx) => window.renderFrame(idx), i);
  const buf = Buffer.from(dataUrl.split(',')[1], 'base64');
  if (!ff.stdin.write(buf)) {
    await new Promise((r) => ff.stdin.once('drain', r));
  }
  // simpan 4 still frame kunci untuk pemeriksaan visual
  if ([12, 52, 74, 104].includes(i)) {
    fs.writeFileSync(path.join(OUT_DIR, `test_frame_${String(i).padStart(3, '0')}.png`), buf);
  }
  if ((i + 1) % 30 === 0) console.log(`  Frame ${i + 1}/${TOTAL_FRAMES}`);
}
ff.stdin.end();
await ffDone;

await browser.close();
srv.close();

// 3. Verifikasi ffprobe
const probe = execFileSync('ffprobe', [
  '-v', 'error', '-show_entries', 'stream=codec_type,codec_name,width,height,r_frame_rate,duration:format=duration,size',
  '-of', 'compact=p=0', OUT_MP4,
], { encoding: 'utf8' });
console.log('\n=== VERIFIKASI FFPROBE ===\n' + probe);
console.log('OK ->', OUT_MP4);
