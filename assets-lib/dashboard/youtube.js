// dashboard/youtube.js — Integrasi YouTube Data API v3 (OAuth 2.0, multi-channel, upload resumable + thumbnail)
// Catatan: YouTube TIDAK mengizinkan upload hanya dengan API key. Wajib OAuth Client (tipe "Desktop app")
// dari Google Cloud Console. Rahasia disimpan lokal di dashboard/data/youtube.json (jangan dibagikan).
import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';
import crypto from 'node:crypto';

const SCOPES = [
  'https://www.googleapis.com/auth/youtube.upload',
  'https://www.googleapis.com/auth/youtube.readonly',
];

export function createYouTube({ dataDir, port, store }) {
  fs.mkdirSync(dataDir, { recursive: true });
  const CFG = path.join(dataDir, 'youtube.json');
  const REDIRECT = `http://localhost:${port}/oauth/callback`;
  const pendingStates = new Map(); // state -> createdAt (anti-CSRF)
  const tokenCache = new Map(); // channelId -> { access_token, exp }

  // Penyimpanan: SQLite (store dari db.js) bila tersedia, cadangan ke file JSON
  const load = store ? store.load : () => { try { return JSON.parse(fs.readFileSync(CFG, 'utf8')); } catch { return { client: null, channels: [] }; } };
  const save = store ? store.save : (c) => fs.writeFileSync(CFG, JSON.stringify(c, null, 2));

  // ---------- Konfigurasi client OAuth ----------
  function publicConfig() {
    const c = load();
    return {
      hasClient: !!(c.client?.client_id && c.client?.client_secret),
      clientIdHint: c.client?.client_id ? c.client.client_id.slice(0, 12) + '…' : null,
      redirectUri: REDIRECT,
      channels: (c.channels || []).map(({ id, title, thumb, handle, addedAt }) => ({ id, title, thumb, handle, addedAt })),
    };
  }
  function setClient({ client_id, client_secret, json }) {
    if (json) {
      const j = typeof json === 'string' ? JSON.parse(json) : json;
      const k = j.installed || j.web || j;
      client_id = k.client_id; client_secret = k.client_secret;
    }
    if (!client_id || !client_secret) throw new Error('Client ID dan Client Secret wajib diisi');
    const c = load(); c.client = { client_id: client_id.trim(), client_secret: client_secret.trim() }; save(c);
  }

  // ---------- Alur OAuth ----------
  function authUrl() {
    const c = load();
    if (!c.client) throw new Error('Isi Client ID & Secret dulu');
    const state = crypto.randomBytes(16).toString('hex');
    pendingStates.set(state, Date.now());
    const q = new URLSearchParams({
      client_id: c.client.client_id, redirect_uri: REDIRECT, response_type: 'code',
      scope: SCOPES.join(' '), access_type: 'offline', prompt: 'consent select_account', include_granted_scopes: 'true', state,
    });
    return 'https://accounts.google.com/o/oauth2/v2/auth?' + q;
  }

  async function tokenRequest(params) {
    const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(params) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error_description || j.error || 'Gagal token');
    return j;
  }

  async function handleCallback(query) {
    const state = query.get('state'), code = query.get('code'), err = query.get('error');
    if (err) throw new Error('Login dibatalkan: ' + err);
    if (!state || !pendingStates.has(state)) throw new Error('State OAuth tidak valid. Ulangi dari dashboard.');
    pendingStates.delete(state);
    const c = load();
    const tok = await tokenRequest({ code, client_id: c.client.client_id, client_secret: c.client.client_secret, redirect_uri: REDIRECT, grant_type: 'authorization_code' });
    if (!tok.refresh_token) throw new Error('Google tidak mengirim refresh token. Hapus akses aplikasi di myaccount.google.com/permissions lalu hubungkan ulang.');
    const me = await (await fetch('https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true', { headers: { Authorization: 'Bearer ' + tok.access_token } })).json();
    const ch = me.items?.[0];
    if (!ch) throw new Error('Akun ini belum punya channel YouTube');
    const entry = { id: ch.id, title: ch.snippet.title, handle: ch.snippet.customUrl || '', thumb: ch.snippet.thumbnails?.default?.url || '', refresh_token: tok.refresh_token, addedAt: Date.now() };
    c.channels = [...(c.channels || []).filter((x) => x.id !== ch.id), entry];
    save(c);
    tokenCache.set(ch.id, { access_token: tok.access_token, exp: Date.now() + (tok.expires_in - 60) * 1000 });
    return entry;
  }

  function removeChannel(id) { const c = load(); c.channels = (c.channels || []).filter((x) => x.id !== id); save(c); tokenCache.delete(id); }

  async function accessToken(channelId) {
    const cached = tokenCache.get(channelId);
    if (cached && cached.exp > Date.now()) return cached.access_token;
    const c = load();
    const ch = (c.channels || []).find((x) => x.id === channelId);
    if (!ch) throw new Error('Channel tidak terhubung');
    const tok = await tokenRequest({ refresh_token: ch.refresh_token, client_id: c.client.client_id, client_secret: c.client.client_secret, grant_type: 'refresh_token' });
    tokenCache.set(channelId, { access_token: tok.access_token, exp: Date.now() + (tok.expires_in - 60) * 1000 });
    return tok.access_token;
  }

  // ---------- Upload ----------
  function buildResource(meta) {
    const tags = (meta.hashtags || []).map((h) => h.replace(/^#/, '')).concat(meta.tags || []).filter(Boolean);
    const hashLine = (meta.hashtags || []).map((h) => (h.startsWith('#') ? h : '#' + h)).join(' ');
    const description = [meta.description || '', hashLine].filter(Boolean).join('\n\n').slice(0, 5000);
    const status = { privacyStatus: meta.privacy || 'private', selfDeclaredMadeForKids: !!meta.madeForKids };
    if (meta.publishAt) { status.privacyStatus = 'private'; status.publishAt = new Date(meta.publishAt).toISOString(); }
    if (meta.synthetic !== undefined) status.containsSyntheticMedia = !!meta.synthetic;
    return {
      snippet: { title: (meta.title || 'Tanpa judul').slice(0, 100), description, tags: [...new Set(tags)].slice(0, 30), categoryId: String(meta.categoryId || '24'), defaultLanguage: meta.lang || 'id', defaultAudioLanguage: meta.lang || 'id' },
      status,
    };
  }

  // onProgress(percent) dipanggil selama byte video terkirim
  async function uploadVideo({ channelId, file, meta, thumbnail, onProgress }) {
    const token = await accessToken(channelId);
    const size = fs.statSync(file).size;
    const init = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': 'video/mp4', 'X-Upload-Content-Length': String(size) },
      body: JSON.stringify(buildResource(meta)),
    });
    if (!init.ok) throw new Error('Gagal memulai upload: ' + (await apiError(init)));
    const loc = init.headers.get('location');

    const video = await new Promise((resolve, reject) => {
      const u = new URL(loc);
      const req = https.request({ method: 'PUT', hostname: u.hostname, path: u.pathname + u.search, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'video/mp4', 'Content-Length': size } }, (res) => {
        let b = ''; res.on('data', (d) => (b += d)); res.on('end', () => {
          try { const j = JSON.parse(b); res.statusCode < 300 ? resolve(j) : reject(new Error(j.error?.message || 'HTTP ' + res.statusCode)); } catch { reject(new Error('Respon upload tidak valid (HTTP ' + res.statusCode + ')')); }
        });
      });
      req.on('error', reject);
      let sent = 0, lastPct = -1;
      const rs = fs.createReadStream(file, { highWaterMark: 1 << 20 });
      rs.on('data', (chunk) => { sent += chunk.length; const p = Math.floor((sent / size) * 100); if (p !== lastPct) { lastPct = p; onProgress?.(p); } });
      rs.on('error', reject);
      rs.pipe(req);
    });

    let thumbError = null;
    if (thumbnail && fs.existsSync(thumbnail)) {
      const buf = fs.readFileSync(thumbnail);
      const ct = thumbnail.endsWith('.png') ? 'image/png' : 'image/jpeg';
      const t = await fetch(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${video.id}`, { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': ct }, body: buf });
      if (!t.ok) thumbError = await apiError(t);
    }
    return { videoId: video.id, url: `https://youtu.be/${video.id}`, thumbError };
  }

  async function apiError(r) { try { const j = await r.json(); return j.error?.message || JSON.stringify(j); } catch { return 'HTTP ' + r.status; } }

  return { publicConfig, setClient, authUrl, handleCallback, removeChannel, uploadVideo, redirectUri: REDIRECT };
}

// ---------- Tipe cerita (genre) ----------
export const GENRES = { horor: 'Horor', thriller: 'Thriller', misteri: 'Misteri', komedi: 'Komedi', drama: 'Drama', edukasi: 'Edukasi', petualangan: 'Petualangan', lainnya: 'Lainnya' };
export function inferGenre(spec, scriptText = '') {
  if (spec?.genre && GENRES[spec.genre]) return spec.genre;
  const rules = [
    ['komedi', /lucu|komedi|salah pukul|ngakak|kocak/],
    ['horor', /horor|hantu|angker|kunti|pocong|mistis|seram|genderuwo|tuyul/],
    ['thriller', /thriller|pembunuh|detektif|sekte/],
    ['misteri', /misteri|anomali/],
    ['drama', /sedih|haru/],
    ['petualangan', /petualangan|bajak|astronot/],
  ];
  // Judul paling menentukan; baru setelah itu naskah & isi shots.json
  for (const text of [(spec?.title || '').toLowerCase(), (scriptText + ' ' + JSON.stringify(spec || {})).toLowerCase()]) {
    for (const [g, re] of rules) if (re.test(text)) return g;
  }
  return 'lainnya';
}

// ---------- Saran metadata otomatis (tanpa AI, dari judul + naskah) ----------
export function suggestMeta(spec, scriptText) {
  const lines = (scriptText || '').split(/\r?\n/).map((l) => l.replace(/^\[[^\]]+\]\s*/, '').trim()).filter(Boolean);
  const isShort = spec?.ratio === '9:16' && (spec?.duration || 0) <= 180;
  const horror = /horor|hantu|angker|kunti|pocong|mistis|seram/i.test(JSON.stringify(spec || {}) + scriptText);
  const title = spec?.title || 'Video Baru';
  const hashtags = [...(isShort ? ['#shorts'] : []), ...(horror ? ['#horor', '#ceritahoror', '#kisahmistis', '#hantu'] : ['#cerita', '#animasi']), '#animasiindonesia'];
  return {
    title: horror ? `${title} 😱` : title,
    description: [
      lines.join('\n'),
      '',
      horror ? 'Berani nonton sampai habis? Tulis di komentar kalau kamu pernah mengalami hal serupa! 👻' : 'Tulis pendapatmu di komentar!',
      'Jangan lupa like, share, dan subscribe untuk cerita berikutnya.',
    ].join('\n').trim(),
    hashtags,
    tags: horror ? ['cerita horor', 'animasi horor', 'kisah nyata', 'horor indonesia'] : ['animasi', 'cerita pendek'],
    categoryId: horror ? '24' : '1',
    privacy: 'private',
    publishAt: '',
    madeForKids: false,
    synthetic: true,
    lang: spec?.lang || 'id',
    genre: inferGenre(spec, scriptText),
    channels: [],
  };
}

export const CATEGORIES = { 1: 'Film & Animasi', 22: 'Orang & Blog', 23: 'Komedi', 24: 'Hiburan', 27: 'Pendidikan', 20: 'Game', 10: 'Musik', 28: 'Sains & Teknologi' };
