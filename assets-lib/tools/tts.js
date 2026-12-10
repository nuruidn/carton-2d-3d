// tools/tts.js — Wrapper Node.js untuk generator VO dwibahasa (id / en) + timeline.json (lip-sync RMS + captions)
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PY_SCRIPT = path.join(HERE, 'tts.py');

export function generateVO({ lang = 'id', preset = 'story', voice = '', rate = '', pitch = '', tempo = 1.0, text = '', script = '', out }) {
  const args = [PY_SCRIPT, '--lang', lang, '--preset', preset, '--tempo', String(tempo), '--out', out];
  if (voice) args.push('--voice', voice);
  if (rate) args.push('--rate', rate);
  if (pitch) args.push('--pitch', pitch);
  if (text) args.push('--text', text);
  if (script) args.push('--script', script);
  return execFileSync('python', args, { encoding: 'utf8', stdio: 'inherit' });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  execFileSync('python', [PY_SCRIPT, ...process.argv.slice(2)], { stdio: 'inherit' });
}
