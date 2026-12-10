// tools/gemini-tts.js — Generator Voice Over Multi-Suara via Google AI Studio (gemini-2.5-flash-preview-tts)
// Mendukung format dialog `[narrator] ...` & `[tokoh] ...` (mis. 60% narator / 40% tokoh), efek gema hantu,
// normalisasi -14 LUFS, serta `timeline.json` (words + speaker, segments per pembicara, 30fps RMS lip-sync, 1-2 kata caption).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chunkWordsToCues } from './i18n.js';

const VOICE_PROFILES = {
  narrator:   { voice: 'Charon', ghost: false, prompt: 'Bacakan dengan gaya narator cerita horor pendek yang tegang, jelas, dan berwibawa:' },
  narator:    { voice: 'Charon', ghost: false, prompt: 'Bacakan dengan gaya narator cerita horor pendek yang tegang, jelas, dan berwibawa:' },
  raka:       { voice: 'Puck',   ghost: false, prompt: 'Ucapkan dialog ini sebagai pemuda yang awalnya santai lalu cemas dan panik ketakutan:' },
  pria:       { voice: 'Puck',   ghost: false, prompt: 'Ucapkan dialog tokoh pria ini secara natural dan ekspresif:' },
  ojol:       { voice: 'Puck',   ghost: false, prompt: 'Ucapkan dialog driver ojol ini dengan gaya kasual lalu kaget:' },
  korban:     { voice: 'Puck',   ghost: false, prompt: 'Ucapkan dialog ini dengan suara terengah, panik, dan ketakutan:' },
  satpam:     { voice: 'Orus',   ghost: false, prompt: 'Ucapkan dialog penjaga malam ini dengan suara pria dewasa yang berat, serius, dan memperingatkan:' },
  pak_rt:     { voice: 'Orus',   ghost: false, prompt: 'Ucapkan dialog tokoh dewasa ini dengan nada tegas dan meyakinkan:' },
  detektif:   { voice: 'Orus',   ghost: false, prompt: 'Ucapkan dialog detektif ini dengan nada serius, curiga, dan terukur:' },
  wanita:     { voice: 'Zephyr', ghost: false, prompt: 'Ucapkan dialog tokoh wanita ini dengan natural dan ekspresif:' },
  cewek:      { voice: 'Zephyr', ghost: false, prompt: 'Ucapkan dialog tokoh perempuan muda ini secara natural:' },
  saksi:      { voice: 'Zephyr', ghost: false, prompt: 'Ucapkan dialog saksi ini dengan suara gemetar dan panik:' },
  kuntilanak: { voice: 'Aoede',  ghost: true,  prompt: 'Ucapkan sebagai sosok hantu wanita dengan nada dingin, pelan, menyeramkan, penuh ancaman lalu sedikit tawa sinis dingin:' },
  hantu_cewek:{ voice: 'Aoede',  ghost: true,  prompt: 'Ucapkan sebagai arwah wanita dengan bisikan dingin yang menghantui:' },
  pocong:     { voice: 'Fenrir', ghost: true,  prompt: 'Ucapkan dengan suara parau, berat, dingin, lambat dan mengerikan:' },
  hantu:      { voice: 'Fenrir', ghost: true,  prompt: 'Ucapkan dengan suara hantu parau yang dalam dan menyeramkan:' },
  bisikan:    { voice: 'Aoede',  ghost: true,  prompt: 'Bisikkan kalimat ini dengan pelan, dingin, dan sangat menyeramkan:' },
  // English Mode Profiles
  man:          { voice: 'Puck',   ghost: false, prompt: 'Speak this male character line naturally and expressively:' },
  detective:    { voice: 'Orus',   ghost: false, prompt: 'Speak as a gritty, suspicious detective:' },
  sheriff:      { voice: 'Orus',   ghost: false, prompt: 'Speak as a stern small-town sheriff:' },
  ranger:       { voice: 'Orus',   ghost: false, prompt: 'Speak as a cautious forest park ranger on night watch:' },
  park_ranger:  { voice: 'Orus',   ghost: false, prompt: 'Speak as a cautious forest park ranger on night watch:' },
  motel_clerk:  { voice: 'Puck',   ghost: false, prompt: 'Speak as a nervous night-shift motel clerk:' },
  woman:        { voice: 'Zephyr', ghost: false, prompt: 'Speak this female character line naturally and expressively:' },
  witness:      { voice: 'Kore',   ghost: false, prompt: 'Speak as a trembling, terrified female witness:' },
  operator_911: { voice: 'Zephyr', ghost: false, prompt: 'Speak as a calm yet urgent 911 emergency dispatcher:' },
  ghost_woman:  { voice: 'Aoede',  ghost: true,  prompt: 'Whisper as a cold, eerie female ghost:' },
  ghost_man:    { voice: 'Fenrir', ghost: true,  prompt: 'Speak slowly in a deep, raspy, terrifying male ghost voice:' },
  shadow_man:   { voice: 'Fenrir', ghost: true,  prompt: 'Speak slowly in a hollow, threatening shadow entity voice:' },
  whisper:      { voice: 'Aoede',  ghost: true,  prompt: 'Whisper this chilling line softly:' },
};

function getProfile(speaker, defaultVoice, customMap = {}, genderHints = {}, usedVoices = {}) {
  const key = speaker.toLowerCase();
  const hint = genderHints[key];
  const isFemale = hint === 'female' || (hint !== 'male' && /kunti|cewek|wanita|perempuan|ibu|bu_|mbak|tante|suster|wewe|sundel|nyai|nyi|ratu|biarawati|penyihir|pengantin|gadis|putri|nenek|ava|emma|woman|girl|female|lady|mom|mother|sister|nun|witch|bride|queen/.test(key));
  const isGhost = /kunti|pocong|hantu|setan|iblis|arwah|bisik|genderuwo|tuyul|wewe|suster|sundel|leak|banaspati|kuyang|palasik|jenglot|nenek_gayung|pengantin_gaib|vampir|zombie|slender|wendigo|reaper|biarawati|drakula|poltergeist|anomali|monster|ghost/.test(key);
  let base = VOICE_PROFILES[key];
  if (!base || hint) {
    const pick = (pool) => pool[Object.values(usedVoices).filter((v) => pool.includes(v)).length % pool.length];
    const v = isGhost
      ? (isFemale ? 'Aoede' : 'Fenrir')
      : (isFemale ? pick(['Zephyr', 'Kore', 'Leda']) : (key === 'narrator' || key === 'narator' ? 'Charon' : pick(['Puck', 'Orus'])));
    base = {
      voice: v || defaultVoice || 'Puck',
      ghost: isGhost,
      prompt: (key === 'narrator' || key === 'narator')
        ? 'Bacakan dengan gaya narator cerita horor yang tegang dan jelas:'
        : `Ucapkan dialog tokoh "${speaker}" (${isFemale ? 'suara perempuan' : 'suara laki-laki'}${isGhost ? ', sosok hantu menyeramkan' : ''}) secara ekspresif dan natural:`,
    };
  }
  const chosenVoice = customMap[key] || base.voice;
  usedVoices[key] = chosenVoice;
  return { ...base, voice: chosenVoice };
}

function loadEnv(envPath) {
  const out = {};
  if (!fs.existsSync(envPath)) return out;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
  return out;
}

function parseDialogue(raw) {
  const customVoices = {};
  const genderHints = {};
  const lines = raw.split(/\r?\n/);
  const turns = [];
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const vm = line.match(/^#\s*voice:\s*([a-zA-Z0-9_-]+)\s*=\s*([a-zA-Z0-9_-]+)/i);
    if (vm) { customVoices[vm[1].toLowerCase()] = vm[2]; continue; }
    const gm = line.match(/^#\s*gender:\s*([a-zA-Z0-9_-]+)\s*=\s*(male|female|pria|wanita|laki|perempuan)/i);
    if (gm) { genderHints[gm[1].toLowerCase()] = /female|wanita|perempuan/i.test(gm[2]) ? 'female' : 'male'; continue; }
    if (line.startsWith('#')) continue;
    const m = line.match(/^\[([a-zA-Z0-9_-]+)\]\s*(.+)$/);
    const speaker = m ? m[1].toLowerCase() : 'narrator';
    const text = (m ? m[2] : line).trim();
    if (!text) continue;
    if (turns.length && turns[turns.length - 1].speaker === speaker) {
      turns[turns.length - 1].text += ' ' + text;
    } else {
      turns.push({ speaker, text });
    }
  }
  return { turns, customVoices, genderHints };
}

function readWavMonoSamples(wavPath) {
  const buf = fs.readFileSync(wavPath);
  let off = 12, sr = 44100, ch = 1, dataOff = 44, dataLen = buf.length - 44;
  while (off + 8 <= buf.length) {
    const id = buf.toString('ascii', off, off + 4);
    const sz = buf.readUInt32LE(off + 4);
    if (id === 'fmt ') { ch = buf.readUInt16LE(off + 10); sr = buf.readUInt32LE(off + 12); }
    else if (id === 'data') { dataOff = off + 8; dataLen = sz; break; }
    off += 8 + sz + (sz % 2);
  }
  const n = Math.floor(dataLen / (2 * ch));
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = buf.readInt16LE(dataOff + i * 2 * ch) / 32768;
  return { sr, samples: out };
}

function computeRms30fps(samples, sr, fps = 30) {
  const step = sr / fps;
  const total = Math.ceil((samples.length / sr) * fps);
  const rms = [];
  for (let f = 0; f < total; f++) {
    const a = Math.floor(f * step), b = Math.min(samples.length, Math.floor((f + 1) * step));
    if (b <= a) { rms.push(0); continue; }
    let s = 0; for (let i = a; i < b; i++) s += samples[i] * samples[i];
    rms.push(Number(Math.min(1, Math.sqrt(s / (b - a)) * 3.5).toFixed(3)));
  }
  return { rms, duration: Number((samples.length / sr).toFixed(3)) };
}

function findSpeechSpans(samples, sr) {
  const win = Math.floor(sr * 0.02), vals = [];
  for (let i = 0; i < samples.length; i += win) {
    let mx = 0;
    for (let j = i; j < Math.min(samples.length, i + win); j++) mx = Math.max(mx, Math.abs(samples[j]));
    vals.push(mx);
  }
  const raw = [];
  let inSp = false, st = 0, sil = 0;
  for (let i = 0; i < vals.length; i++) {
    if (vals[i] > 0.022) { if (!inSp) { inSp = true; st = i * 0.02; } sil = 0; }
    else if (inSp) { sil++; if (sil >= 6) { raw.push([st, (i - sil + 1) * 0.02]); inSp = false; } }
  }
  if (inSp) raw.push([st, vals.length * 0.02]);
  return raw.filter(([a, b]) => b - a >= 0.14);
}

function alignWordsToAudio(text, samples, sr, offsetSec = 0, speaker = 'narrator') {
  const dur = samples.length / sr;
  const clauses = text.split(/(?<=[.!?,:—\n-])\s+/).map((s) => s.trim()).filter(Boolean);
  const spans = findSpeechSpans(samples, sr);
  const spansMatched = [];

  if (spans.length >= clauses.length && clauses.length > 0) {
    const C = clauses.length, S = spans.length;
    const cW = clauses.map((c) => c.replace(/\s+/g, '').length || 1);
    const sD = spans.map(([a, b]) => Math.max(0.08, b - a));
    const totW = cW.reduce((a, b) => a + b, 0) || 1;
    const totD = sD.reduce((a, b) => a + b, 0) || 1;
    const prefD = [0]; sD.forEach((d) => prefD.push(prefD[prefD.length - 1] + d));
    const dp = Array.from({ length: C + 1 }, () => Array(S + 1).fill(1e9));
    const back = Array.from({ length: C + 1 }, () => Array(S + 1).fill(0));
    dp[0][0] = 0;
    for (let c = 1; c <= C; c++) {
      const targetD = totD * (cW[c - 1] / totW);
      for (let s = c; s <= S - (C - c); s++) {
        for (let p = c - 1; p < s; p++) {
          const cost = dp[c - 1][p] + Math.abs((prefD[s] - prefD[p]) - targetD) + (s - p - 1) * 0.12;
          if (cost < dp[c][s]) { dp[c][s] = cost; back[c][s] = p; }
        }
      }
    }
    const cuts = Array(C); let curS = S;
    for (let c = C; c >= 1; c--) { const p = back[c][curS]; cuts[c - 1] = [spans[p][0], spans[curS - 1][1]]; curS = p; }
    spansMatched.push(...cuts);
  } else {
    const totalChars = clauses.reduce((s, c) => s + c.replace(/\s+/g, '').length, 0) || 1;
    let cursor = spans.length ? spans[0][0] : 0.05;
    const endT = spans.length ? spans[spans.length - 1][1] : Math.max(0.25, dur - 0.05);
    const active = Math.max(0.25, endT - cursor);
    for (const c of clauses) {
      const segD = active * (c.replace(/\s+/g, '').length / totalChars);
      spansMatched.push([cursor, cursor + segD * 0.95]);
      cursor += segD;
    }
  }

  const words = [];
  clauses.forEach((cl, idx) => {
    const [a, b] = spansMatched[idx] || [0, dur];
    const ws = cl.split(/\s+/).filter(Boolean);
    const weights = ws.map((w) => Math.max(2, w.replace(/[^\p{L}\p{N}]/gu, '').length));
    const sumW = weights.reduce((s, x) => s + x, 0) || 1;
    let cur = a;
    ws.forEach((w, j) => {
      const wd = (b - a) * (weights[j] / sumW);
      words.push({
        word: w,
        speaker,
        start: Number((offsetSec + cur).toFixed(3)),
        end: Number((offsetSec + cur + wd).toFixed(3)),
      });
      cur += wd;
    });
  });
  return words;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function synthEdgeFallback(turn, profile, outWav, tmpDir, idx) {
  const isFem = profile.voice === 'Aoede' || profile.voice === 'Zephyr';
  const edgeVoice = isFem ? 'id-ID-GadisNeural' : 'id-ID-ArdiNeural';
  const rate = profile.ghost ? '-8%' : '+0%';
  const pitch = profile.ghost ? (isFem ? '+3Hz' : '-12Hz') : (turn.speaker === 'narrator' ? '-3Hz' : '+0Hz');
  const mp3 = path.join(tmpDir, `edge_${idx}.mp3`);
  execFileSync('python', [
    '-c',
    'import asyncio,sys,edge_tts\nasync def f(): await edge_tts.Communicate(sys.argv[1],voice=sys.argv[2],rate=sys.argv[3],pitch=sys.argv[4]).save(sys.argv[5])\nasyncio.run(f())',
    turn.text, edgeVoice, rate, pitch, mp3,
  ], { stdio: 'ignore' });
  const fx = profile.ghost
    ? 'silenceremove=start_periods=1:start_silence=0.03:start_threshold=-42dB,aecho=0.72:0.65:45|95:0.35|0.22'
    : 'silenceremove=start_periods=1:start_silence=0.03:start_threshold=-42dB';
  execFileSync('ffmpeg', ['-y', '-i', mp3, '-af', `${fx},loudnorm=I=-15:TP=-1.8:LRA=9`, '-ar', '44100', '-ac', '2', outWav], { stdio: 'ignore' });
  fs.rmSync(mp3, { force: true });
}

async function synthTurn(key, turn, profile, outWav, tmpDir, idx) {
  if (fs.existsSync(outWav) && fs.statSync(outWav).size > 2000) {
    console.log(`    (pakai cache ${path.basename(outWav)})`);
    return 'cached';
  }
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent';
  const body = {
    contents: [{ parts: [{ text: `${profile.prompt} Baca persis kata demi kata tanpa menambah teks:\n"${turn.text}"` }] }],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: profile.voice } } },
    },
  };
  let rsp, errTxt = '';
  for (let attempt = 1; attempt <= 6; attempt++) {
    rsp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(body),
    });
    if (rsp.ok) break;
    errTxt = await rsp.text();
    if (rsp.status === 429) {
      if (/PerDay|daily/i.test(errTxt)) {
        console.log(`    Kuota harian Gemini TTS habis -> pakai edge-tts untuk segmen #${idx + 1} [${turn.speaker}]`);
        await synthEdgeFallback(turn, profile, outWav, tmpDir, idx);
        return 'edge-fallback';
      }
      const dm = errTxt.match(/"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/);
      const waitSec = dm ? Math.ceil(Number(dm[1])) + 2 : 22;
      console.log(`    Limit RPM tercapai, menunggu ${waitSec} dtk (percobaan ${attempt}/6)...`);
      await sleep(waitSec * 1000);
      continue;
    }
    throw new Error(`HTTP ${rsp.status} pada segmen #${idx} [${turn.speaker}]: ${errTxt.slice(0, 400)}`);
  }
  if (!rsp?.ok) {
    console.log(`    Limit 429 berulang -> pakai edge-tts untuk segmen #${idx + 1} [${turn.speaker}]`);
    await synthEdgeFallback(turn, profile, outWav, tmpDir, idx);
    return 'edge-fallback';
  }
  const json = await rsp.json();
  const part = json?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (!part?.inlineData?.data) throw new Error(`Audio kosong pada segmen #${idx} [${turn.speaker}]`);

  const mime = part.inlineData.mimeType || 'audio/L16;rate=24000';
  const inRate = Number((mime.match(/rate=(\d+)/) || [])[1] || 24000);
  const raw = path.join(tmpDir, `raw_${idx}.${mime.includes('L16') || mime.includes('pcm') ? 'pcm' : 'bin'}`);
  fs.writeFileSync(raw, Buffer.from(part.inlineData.data, 'base64'));

  const inArgs = raw.endsWith('.pcm') ? ['-y', '-f', 's16le', '-ar', String(inRate), '-ac', '1', '-i', raw] : ['-y', '-i', raw];
  const baseFilter = 'silenceremove=start_periods=1:start_silence=0.03:start_threshold=-42dB:stop_periods=-1:stop_duration=0.28:stop_threshold=-42dB';
  const fx = profile.ghost
    ? (profile.voice === 'Fenrir'
        ? `${baseFilter},asetrate=44100*0.9,aresample=44100,atempo=1.08,aecho=0.72:0.65:42|95:0.34|0.2`
        : `${baseFilter},aecho=0.72:0.65:45|95:0.35|0.22`)
    : baseFilter;

  execFileSync('ffmpeg', [...inArgs, '-af', `${fx},loudnorm=I=-15:TP=-1.8:LRA=9`, '-ar', '44100', '-ac', '2', outWav], { stdio: 'ignore' });
  fs.rmSync(raw, { force: true });
}

const PDIR = path.resolve(process.argv[2] || '.');
const REALIGN = process.argv.includes('--realign');
const TIGHTEN = process.argv.includes('--tighten');
const env = { ...process.env, ...loadEnv(path.join(PDIR, '.env')) };
const rawScript = fs.readFileSync(path.join(PDIR, 'script.txt'), 'utf8').trim();
const { turns, customVoices, genderHints } = parseDialogue(rawScript);
const defaultVoice = (process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : '') || env.GEMINI_TTS_VOICE || 'Charon';
const voPath = path.join(PDIR, 'vo.wav');

if (TIGHTEN && fs.existsSync(voPath)) {
  const tl = JSON.parse(fs.readFileSync(path.join(PDIR, 'timeline.json'), 'utf8'));
  const targetSec = Number(process.argv[process.argv.indexOf('--tighten') + 1] || 58) || 58;
  const bak = path.join(PDIR, 'vo_bak.wav'); fs.copyFileSync(voPath, bak);
  const tmp = path.join(PDIR, '_trim_tmp'); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp);
  const GAP = 0.08;
  const gapWav = path.join(tmp, 'gap.wav');
  execFileSync('ffmpeg', ['-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-t', String(GAP), gapWav], { stdio: 'ignore' });
  const rawTempo = Math.min(1.18, Math.max(1.0, tl.duration / targetSec));
  const concat = [], newSegs = [], newWords = [];
  let cursor = 0;
  tl.segments.forEach((s, i) => {
    const out = path.join(tmp, `s_${i}.wav`);
    const af = `silenceremove=start_periods=1:start_silence=0.02:start_threshold=-38dB:stop_periods=-1:stop_duration=0.11:stop_threshold=-35dB,atempo=${rawTempo.toFixed(3)},loudnorm=I=-14:TP=-1.5:LRA=10`;
    execFileSync('ffmpeg', ['-y', '-ss', String(s.start), '-to', String(s.end), '-i', bak, '-af', af, '-ar', '44100', '-ac', '2', out], { stdio: 'ignore' });
    const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', out], { encoding: 'utf8' }).trim());
    const oldDur = Math.max(0.05, s.end - s.start);
    tl.words.filter((w) => w.start >= s.start - 0.02 && w.end <= s.end + 0.02 && w.speaker === s.speaker).forEach((w) => {
      const r0 = Math.max(0, (w.start - s.start) / oldDur), r1 = Math.min(1, (w.end - s.start) / oldDur);
      newWords.push({ ...w, start: Number((cursor + r0 * dur).toFixed(3)), end: Number((cursor + r1 * dur).toFixed(3)) });
    });
    newSegs.push({ ...s, start: Number(cursor.toFixed(3)), end: Number((cursor + dur).toFixed(3)) });
    concat.push(out);
    if (i < tl.segments.length - 1) { concat.push(gapWav); cursor += dur + GAP; } else cursor += dur;
  });
  const lf = path.join(tmp, 'list.txt');
  fs.writeFileSync(lf, concat.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', lf, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=10', '-ar', '44100', '-ac', '2', voPath], { stdio: 'ignore' });
  fs.rmSync(tmp, { recursive: true, force: true }); fs.rmSync(bak, { force: true });
  const { sr, samples } = readWavMonoSamples(voPath);
  const { rms, duration } = computeRms30fps(samples, sr, 30);
  const captions = chunkWordsToCues(newWords, 2, 14);
  let nd = 0, cd = 0; newSegs.forEach((s) => { const d = s.end - s.start; if (s.speaker === 'narrator') nd += d; else cd += d; });
  const speakerRatio = { narratorPct: Math.round(nd * 100 / (nd + cd || 1)), characterPct: Math.round(cd * 100 / (nd + cd || 1)) };
  fs.writeFileSync(path.join(PDIR, 'timeline.json'), JSON.stringify({ ...tl, tempo: Number((tl.tempo * rawTempo).toFixed(3)), duration, speakerRatio, segments: newSegs, wordCount: newWords.length, captionCount: captions.length, words: newWords, captions, rms }, null, 2));
  console.log(`TIGHTEN OK -> ${duration.toFixed(2)} dtk, rasio ${speakerRatio.narratorPct}%/${speakerRatio.characterPct}%, ${captions.length} caption`);
  process.exit(0);
}

if (REALIGN && fs.existsSync(voPath)) {
  const prev = JSON.parse(fs.readFileSync(path.join(PDIR, 'timeline.json'), 'utf8'));
  const { sr, samples } = readWavMonoSamples(voPath);
  const { rms, duration } = computeRms30fps(samples, sr, 30);
  const plain = turns.map((t) => t.text).join(' ');
  const words = prev.words || alignWordsToAudio(plain, samples, sr, 0, 'narrator');
  const captions = chunkWordsToCues(words, 2, 14);
  fs.writeFileSync(path.join(PDIR, 'timeline.json'), JSON.stringify({ ...prev, duration, words, captions, rms }, null, 2));
  console.log(`Realign OK (${duration.toFixed(2)} dtk, ${captions.length} caption)`);
  process.exit(0);
}

const key = env.GEMINI_API_KEY;
if (!key || key === 'TEMPEL_DISINI') { console.error('GEMINI_API_KEY belum diisi di .env'); process.exit(2); }

const tmpDir = path.join(PDIR, '_vo_tmp');
fs.mkdirSync(tmpDir, { recursive: true });

const segInfos = [];
let cursor = 0;
const GAP = 0.14;
const gapWav = path.join(tmpDir, 'gap.wav');
execFileSync('ffmpeg', ['-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-t', String(GAP), gapWav], { stdio: 'ignore' });

console.log(`Menyintesis ${turns.length} segmen dialog via gemini-2.5-flash-preview-tts...`);
const concatList = [];
let rawWords = [];
const usedVoices = {};
for (let i = 0; i < turns.length; i++) {
  const turn = turns[i];
  const prof = getProfile(turn.speaker, defaultVoice, customVoices, genderHints, usedVoices);
  const segWav = path.join(tmpDir, `seg_${String(i).padStart(3, '0')}.wav`);
  console.log(`  [${i + 1}/${turns.length}] [${turn.speaker}] (${prof.voice}${prof.ghost ? '+hantu' : ''}): ${turn.text.slice(0, 48)}...`);
  await synthTurn(key, turn, prof, segWav, tmpDir, i);
  const { sr, samples } = readWavMonoSamples(segWav);
  const segDur = samples.length / sr;
  const wds = alignWordsToAudio(turn.text, samples, sr, cursor, turn.speaker);
  rawWords.push(...wds);
  segInfos.push({ speaker: turn.speaker, voice: prof.voice, start: Number(cursor.toFixed(3)), end: Number((cursor + segDur).toFixed(3)) });
  concatList.push(segWav);
  if (i < turns.length - 1) { concatList.push(gapWav); cursor += segDur + GAP; }
  else cursor += segDur;
}

const listFile = path.join(tmpDir, 'concat.txt');
fs.writeFileSync(listFile, concatList.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join('\n'));
const mergedWav = path.join(tmpDir, 'merged.wav');
execFileSync('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', listFile, '-c', 'copy', mergedWav], { stdio: 'ignore' });

const targetTempo = cursor > 59.0 ? Math.min(1.26, Number((cursor / 58.0).toFixed(3))) : 1.0;
const af = targetTempo > 1.01
  ? `atempo=${targetTempo},loudnorm=I=-14:TP=-1.5:LRA=11`
  : 'loudnorm=I=-14:TP=-1.5:LRA=11';
execFileSync('ffmpeg', ['-y', '-i', mergedWav, '-af', af, '-ar', '44100', '-ac', '2', voPath], { stdio: 'ignore' });
fs.rmSync(tmpDir, { recursive: true, force: true });

const scale = targetTempo > 1.01 ? 1 / targetTempo : 1;
const words = rawWords.map((w) => ({ ...w, start: Number((w.start * scale).toFixed(3)), end: Number((w.end * scale).toFixed(3)) }));
const segments = segInfos.map((s) => ({ ...s, start: Number((s.start * scale).toFixed(3)), end: Number((s.end * scale).toFixed(3)) }));

const { sr, samples } = readWavMonoSamples(voPath);
const { rms, duration } = computeRms30fps(samples, sr, 30);
const captions = chunkWordsToCues(words, 2, 14);

let narDur = 0, tokDur = 0;
segments.forEach((s) => {
  const d = s.end - s.start;
  if (s.speaker === 'narrator' || s.speaker === 'narator') narDur += d; else tokDur += d;
});
const totSpk = (narDur + tokDur) || 1;
const speakerRatio = {
  narratorPct: Math.round((narDur / totSpk) * 100),
  characterPct: Math.round((tokDur / totSpk) * 100),
};

const timeline = {
  lang: 'id',
  provider: 'gemini-2.5-flash-preview-tts',
  tempo: targetTempo,
  duration,
  fps: 30,
  speakerRatio,
  segments,
  wordCount: words.length,
  captionCount: captions.length,
  words,
  captions,
  rms,
};
fs.writeFileSync(path.join(PDIR, 'timeline.json'), JSON.stringify(timeline, null, 2));
console.log(`VO MULTI-SUARA SELESAI -> ${voPath} (${duration.toFixed(2)} dtk, tempo ${targetTempo}x, narator ${speakerRatio.narratorPct}% / tokoh ${speakerRatio.characterPct}%, ${captions.length} caption)`);
