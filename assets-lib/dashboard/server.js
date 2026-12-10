// dashboard/server.js — Dashboard lokal tanpa AI/token:  npm run dashboard  ->  http://localhost:4173
// Pantau proyek, lihat video/storyboard, edit shots.json, buat VO, dan klik Render (menjalankan engine/render-project.js).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { openDB } from './db.js';
import { createYouTube, suggestMeta, inferGenre, CATEGORIES, GENRES } from './youtube.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const PROJ = path.join(ROOT, 'projects');
const PORT = Number(process.env.PORT || 4173);
fs.mkdirSync(PROJ, { recursive: true });
const DATA = path.join(HERE, 'data');
const db = openDB(DATA);
const yt = createYouTube({ dataDir: DATA, port: PORT, store: { load: db.ytLoad, save: db.ytSave } });
const TRASH = path.join(PROJ, '.trash');
// Snapshot isi file proyek ke SQLite (versi lama bisa dipulihkan)
const snap = (slug, file, note) => { const x = path.join(pdir(slug), file); if (fs.existsSync(x)) db.snapshot(slug, file, fs.readFileSync(x, 'utf8'), note); };

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.wav': 'audio/wav', '.txt': 'text/plain; charset=utf-8', '.log': 'text/plain; charset=utf-8' };
const send = (res, code, body, type = 'application/json') => { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body)); };
const readJSON = (f, d = {}) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const body = (req) => new Promise((r, j) => { let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => { try { r(b ? JSON.parse(b) : {}); } catch (e) { j(e); } }); });
const validSlug = (s) => /^[a-z0-9][a-z0-9-_]{0,60}$/.test(s || '');
const pdir = (slug) => path.join(PROJ, slug);

function alive(pid) { if (!pid) return false; try { process.kill(pid, 0); return true; } catch { return false; } }

function summary(slug) {
  const d = pdir(slug);
  const spec = readJSON(path.join(d, 'shots.json'), null);
  let st = readJSON(path.join(d, 'status.json'), {});
  if (st.state === 'rendering' && !alive(st.pid)) st = { ...st, state: 'error', error: 'Proses render berhenti tiba-tiba', pid: null };
  const f = (p) => { const x = path.join(d, p); return fs.existsSync(x) ? fs.statSync(x).mtimeMs : null; };
  syncDB(slug, spec, st);
  let upload = readJSON(path.join(d, 'upload.json'), null);
  if (!upload) { // upload.json hilang -> pulihkan status dari database
    const jobs = {};
    for (const u of db.uploads(slug).reverse()) jobs[u.channel_id] = { channelTitle: u.channel_title, state: u.state, percent: u.percent, url: u.url, videoId: u.video_id, error: u.error, thumbError: u.thumb_error, startedAt: u.started_at, finishedAt: u.finished_at };
    upload = { jobs };
  }
  return {
    slug, title: spec?.title || slug, watermark: spec?.watermark || null, lang: spec?.lang || 'id', ratio: spec?.ratio || '9:16',
    shots: spec?.shots?.length || 0, duration: spec ? (spec.duration || spec.shots?.at(-1)?.end || 0) : 0,
    hasVO: !!f('vo.wav'), hasTimeline: !!f('timeline.json'), video: f('out/video.mp4'), storyboard: f('out/storyboard.png'),
    upload, hasThumb: f('thumbnail.jpg'),
    ...pubInfo(d, spec), poster: posterOf(slug, d),
    status: st, specError: spec ? null : 'shots.json tidak valid / tidak ada', updated: f('shots.json'),
  };
}
// Sinkron ringan ke SQLite: data proyek + riwayat render (hanya saat ada perubahan)
const synced = new Map();
function syncDB(slug, spec, st) {
  const key = JSON.stringify([spec?.title, spec?.duration, spec?.ratio, st.finishedAt, (st.history || []).length]);
  if (synced.get(slug) === key) return;
  synced.set(slug, key);
  if (spec) db.upsertProject({ slug, title: spec.title, ratio: spec.ratio, duration: spec.duration || spec.shots?.at(-1)?.end || 0, genre: spec.genre });
  for (const h of st.history || []) db.addRender(slug, h);
}
// Data publikasi ringkas untuk filter galeri/monitoring
function pubInfo(d, spec) {
  const pj = readJSON(path.join(d, 'publish.json'), null);
  const script = fs.existsSync(path.join(d, 'script.txt')) ? fs.readFileSync(path.join(d, 'script.txt'), 'utf8') : '';
  return {
    genre: pj?.genre || inferGenre(spec, script),
    publish: pj ? { title: pj.title, categoryId: String(pj.categoryId || ''), privacy: pj.privacy, publishAt: pj.publishAt || '', channels: pj.channels || [], hashtags: pj.hashtags || [] } : null,
  };
}
// Gambar sampul galeri: thumbnail buatan sendiri > frame kunci > storyboard
function posterOf(slug, d) {
  const v = (p) => { const x = path.join(d, p); return fs.existsSync(x) ? `/files/${slug}/${p}?v=${Math.round(fs.statSync(x).mtimeMs)}` : null; };
  const tdir = path.join(d, 'out', 'thumbs');
  const th = fs.existsSync(tdir) ? fs.readdirSync(tdir).filter((x) => x.endsWith('.png')).sort() : [];
  return v('thumbnail.jpg') || (th.length ? v('out/thumbs/' + th[Math.min(th.length - 1, Math.floor(th.length / 2))]) : null) || v('out/storyboard.png');
}
const listProjects = () => fs.readdirSync(PROJ, { withFileTypes: true }).filter((e) => e.isDirectory() && fs.existsSync(path.join(PROJ, e.name, 'shots.json'))).map((e) => summary(e.name)).sort((a, b) => (b.updated || 0) - (a.updated || 0));

function startJob(slug, args, label, logName = 'render.log', env = {}) {
  const d = pdir(slug);
  const st = summary(slug).status;
  if (st.state === 'rendering') return { ok: false, error: 'Masih ada proses berjalan' };
  const logf = path.join(d, logName);
  fs.writeFileSync(logf, `# ${label} — ${new Date().toLocaleString('id-ID')}\n`);
  const fd = fs.openSync(logf, 'a');
  const child = spawn(process.execPath, args, { cwd: ROOT, detached: true, stdio: ['ignore', fd, fd], windowsHide: true, env: { ...process.env, ...env } });
  child.unref();
  return { ok: true, pid: child.pid };
}

function killTree(pid) {
  try { if (process.platform === 'win32') execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' }); else process.kill(-pid, 'SIGKILL'); } catch {}
}

const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://x');
    const p = decodeURIComponent(u.pathname);
    if (p === '/' || p === '/index.html') return send(res, 200, fs.readFileSync(path.join(HERE, 'index.html')), MIME['.html']);

    if (p === '/world/watermark.js') return send(res, 200, fs.readFileSync(path.join(ROOT, 'world', 'watermark.js')), MIME['.js']);
    if (p === '/api/projects' && req.method === 'GET') return send(res, 200, listProjects());

    if (p === '/api/projects' && req.method === 'POST') {
      const b = await body(req);
      if (!validSlug(b.slug)) return send(res, 400, { error: 'Slug hanya huruf kecil/angka/-/_' });
      const d = pdir(b.slug);
      if (fs.existsSync(d)) return send(res, 400, { error: 'Proyek sudah ada' });
      const tpl = readJSON(path.join(PROJ, 'contoh-tukang-kuburan', 'shots.json'));
      fs.mkdirSync(d, { recursive: true });
      fs.writeFileSync(path.join(d, 'shots.json'), JSON.stringify({ ...tpl, title: b.title || b.slug }, null, 2));
      fs.writeFileSync(path.join(d, 'script.txt'), '');
      snap(b.slug, 'shots.json', 'Proyek dibuat');
      return send(res, 200, { ok: true });
    }

    // ===== YouTube: konfigurasi & channel =====
    if (p === '/api/yt/config' && req.method === 'GET') return send(res, 200, { ...yt.publicConfig(), categories: CATEGORIES, genres: GENRES });
    if (p === '/api/yt/client' && req.method === 'POST') { yt.setClient(await body(req)); return send(res, 200, { ok: true }); }
    if (p === '/api/yt/connect') {
      try { res.writeHead(302, { Location: yt.authUrl() }); } catch { res.writeHead(302, { Location: '/#channels' }); }
      return res.end();
    }
    if (p === '/oauth/callback') {
      try {
        const ch = await yt.handleCallback(u.searchParams);
        return send(res, 200, `<meta charset="utf-8"><body style="font-family:system-ui;background:#0f131a;color:#e6edf7;padding:40px"><h2>✅ Channel "${ch.title.replace(/</g, '&lt;')}" terhubung</h2><p>Mengalihkan ke dashboard...</p><script>setTimeout(()=>location='/#channels',1200)</script>`, MIME['.html']);
      } catch (e) {
        return send(res, 400, `<meta charset="utf-8"><body style="font-family:system-ui;background:#0f131a;color:#ff8a8a;padding:40px"><h2>Gagal menghubungkan channel</h2><p>${String(e.message).replace(/</g, '&lt;')}</p><a style="color:#5ab2ff" href="/#channels">Kembali</a>`, MIME['.html']);
      }
    }
    const cm = p.match(/^\/api\/yt\/channels\/([\w-]+)$/);
    if (cm && req.method === 'DELETE') { yt.removeChannel(cm[1]); return send(res, 200, { ok: true }); }

    // ===== Data & Backup (SQLite) =====
    if (p === '/api/data' && req.method === 'GET') {
      return send(res, 200, { stats: db.stats(), dbFile: db.file, deleted: db.deletedProjects().map((x) => ({ ...x, exists: !!x.trash_path && fs.existsSync(x.trash_path) })), backups: db.backups(), uploads: db.uploads().slice(0, 100) });
    }
    if (p === '/api/data/backup' && req.method === 'POST') return send(res, 200, { ok: true, name: await db.backupNow('manual') });
    const bm = p.match(/^\/api\/data\/backups\/(studio-[\w-]+\.db)$/);
    if (bm) {
      const f = path.join(db.backupDir, bm[1]);
      if (!fs.existsSync(f)) return send(res, 404, { error: 'tidak ada' });
      res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Disposition': `attachment; filename="${bm[1]}"` });
      return fs.createReadStream(f).pipe(res);
    }
    const rm = p.match(/^\/api\/data\/restore\/([a-z0-9][a-z0-9-_]{0,60})$/);
    if (rm && req.method === 'POST') {
      const pr = db.getProject(rm[1]);
      if (!pr?.trash_path || !fs.existsSync(pr.trash_path)) return send(res, 404, { error: 'Folder proyek di tempat sampah tidak ditemukan' });
      if (fs.existsSync(pdir(rm[1]))) return send(res, 400, { error: 'Sudah ada proyek aktif dengan nama yang sama' });
      fs.renameSync(pr.trash_path, pdir(rm[1]));
      synced.delete(rm[1]); summary(rm[1]);
      return send(res, 200, { ok: true });
    }

    const m = p.match(/^\/api\/projects\/([^/]+)(?:\/(\w+))?$/);
    if (m) {
      const slug = m[1], act = m[2];
      if (!validSlug(slug) || !fs.existsSync(pdir(slug))) return send(res, 404, { error: 'Proyek tidak ada' });
      const d = pdir(slug);
      if (!act && req.method === 'GET') {
        const log = fs.existsSync(path.join(d, 'render.log')) ? fs.readFileSync(path.join(d, 'render.log'), 'utf8').split('\n').slice(-60).join('\n') : '';
        const vlog = fs.existsSync(path.join(d, 'vo.log')) ? fs.readFileSync(path.join(d, 'vo.log'), 'utf8').split('\n').slice(-20).join('\n') : '';
        const thumbs = fs.existsSync(path.join(d, 'out', 'thumbs')) ? fs.readdirSync(path.join(d, 'out', 'thumbs')).filter((x) => x.endsWith('.png')) : [];
        return send(res, 200, { ...summary(slug), specText: fs.readFileSync(path.join(d, 'shots.json'), 'utf8'), script: fs.existsSync(path.join(d, 'script.txt')) ? fs.readFileSync(path.join(d, 'script.txt'), 'utf8') : '', log, vlog, thumbs });
      }
      if (act === 'save' && req.method === 'POST') {
        const b = await body(req);
        try { JSON.parse(b.specText); } catch (e) { return send(res, 400, { error: 'JSON tidak valid: ' + e.message }); }
        fs.writeFileSync(path.join(d, 'shots.json'), b.specText);
        if (typeof b.script === 'string') fs.writeFileSync(path.join(d, 'script.txt'), b.script);
        snap(slug, 'shots.json', 'Simpan editor'); snap(slug, 'script.txt', 'Simpan editor');
        return send(res, 200, { ok: true });
      }
      if (act === 'render' && req.method === 'POST') {
        const b = await body(req);
        const args = [path.join('engine', 'render-project.js'), slug, ...(b.mode === 'storyboard' ? ['--storyboard'] : [])];
        return send(res, 200, startJob(slug, args, b.mode === 'storyboard' ? 'Render Storyboard' : 'Render Video', 'render.log', b.gpu ? { RENDER_GPU: '1' } : {}));
      }
      if (act === 'vo' && req.method === 'POST') {
        const b = await body(req);
        const text = (b.text || '').trim();
        if (!text) return send(res, 400, { error: 'Teks voice over kosong' });
        fs.writeFileSync(path.join(d, 'script.txt'), text);
        snap(slug, 'script.txt', 'Buat voice over');
        const args = [path.join('tools', 'tts.js'), '--lang', b.lang || 'id', '--preset', b.preset || 'story', '--tempo', String(b.tempo || 1.0), '--script', path.join(d, 'script.txt'), '--out', d];
        const r = startJob(slug, args, 'Buat Voice Over', 'vo.log');
        return send(res, 200, r);
      }
      // ===== Watermark nama channel (opsional) -> disimpan di shots.json =====
      if (act === 'watermark' && req.method === 'POST') {
        const b = await body(req);
        const spec = readJSON(path.join(d, 'shots.json'), null);
        if (!spec) return send(res, 400, { error: 'shots.json tidak valid' });
        const text = String(b.text || '').trim().slice(0, 40);
        if (text) spec.watermark = { text, position: b.position || 'top-left', size: b.size || 'md', opacity: Math.max(0.1, Math.min(1, Number(b.opacity) || 0.8)), style: b.style === 'text' ? 'text' : 'pill' };
        else delete spec.watermark;
        const specText = JSON.stringify(spec, null, 2);
        fs.writeFileSync(path.join(d, 'shots.json'), specText);
        snap(slug, 'shots.json', text ? 'Watermark: ' + text : 'Watermark dihapus');
        return send(res, 200, { ok: true, specText, watermark: spec.watermark || null });
      }
      // ===== Publikasi YouTube per proyek =====
      if (act === 'publish' && req.method === 'GET') {
        const spec = readJSON(path.join(d, 'shots.json'), {});
        const script = fs.existsSync(path.join(d, 'script.txt')) ? fs.readFileSync(path.join(d, 'script.txt'), 'utf8') : '';
        const saved = readJSON(path.join(d, 'publish.json'), null);
        return send(res, 200, { meta: saved || suggestMeta(spec, script), suggested: suggestMeta(spec, script), isSaved: !!saved });
      }
      if (act === 'publish' && req.method === 'POST') {
        fs.writeFileSync(path.join(d, 'publish.json'), JSON.stringify(await body(req), null, 2));
        snap(slug, 'publish.json', 'Simpan publikasi');
        return send(res, 200, { ok: true });
      }
      if (act === 'thumbnail' && req.method === 'POST') {
        const b = await body(req);
        const mm = /^data:image\/(jpeg|png);base64,(.+)$/.exec(b.dataUrl || '');
        if (!mm) return send(res, 400, { error: 'Gambar tidak valid' });
        const buf = Buffer.from(mm[2], 'base64');
        if (buf.length > 2 * 1024 * 1024) return send(res, 400, { error: 'Thumbnail maksimal 2 MB (batas YouTube)' });
        fs.writeFileSync(path.join(d, 'thumbnail.jpg'), buf);
        return send(res, 200, { ok: true, sizeKB: Math.round(buf.length / 1024) });
      }
      if (act === 'upload' && req.method === 'POST') {
        const b = await body(req);
        const meta = readJSON(path.join(d, 'publish.json'), null);
        const file = path.join(d, 'out', 'video.mp4');
        if (!meta) return send(res, 400, { error: 'Simpan dulu judul/deskripsi di tab Publikasi' });
        if (!fs.existsSync(file)) return send(res, 400, { error: 'Video belum di-render' });
        const chans = (b.channels || meta.channels || []).filter(Boolean);
        if (!chans.length) return send(res, 400, { error: 'Pilih minimal satu channel' });
        const UF = path.join(d, 'upload.json');
        const cur = readJSON(UF, { jobs: {} });
        if (Object.values(cur.jobs).some((j) => j.state === 'uploading' || j.state === 'queued')) return send(res, 400, { error: 'Masih ada upload berjalan' });
        const names = Object.fromEntries(yt.publicConfig().channels.map((c) => [c.id, c.title]));
        const rowId = {};
        const setJob = (id, patch) => {
          const u2 = readJSON(UF, { jobs: {} }); u2.jobs[id] = { ...(u2.jobs[id] || {}), ...patch }; fs.writeFileSync(UF, JSON.stringify(u2, null, 2));
          // Salin ke SQLite (progres per persen tidak perlu ditulis setiap kali)
          const m2 = {}; for (const [k, c] of [['state', 'state'], ['videoId', 'video_id'], ['url', 'url'], ['error', 'error'], ['thumbError', 'thumb_error'], ['finishedAt', 'finished_at']]) if (k in patch) m2[c] = patch[k];
          if ('percent' in patch && (patch.percent % 10 === 0 || patch.state)) m2.percent = patch.percent;
          if (rowId[id]) db.updateUpload(rowId[id], m2);
        };
        for (const id of chans) { rowId[id] = db.startUpload(slug, id, names[id] || id, meta); setJob(id, { channelTitle: names[id] || id, state: 'queued', percent: 0, error: null, videoId: null, url: null, startedAt: Date.now() }); }
        (async () => {
          for (const id of chans) {
            setJob(id, { state: 'uploading' });
            try {
              const thumb = fs.existsSync(path.join(d, 'thumbnail.jpg')) ? path.join(d, 'thumbnail.jpg') : null;
              const r = await yt.uploadVideo({ channelId: id, file, meta, thumbnail: thumb, onProgress: (pc) => setJob(id, { percent: pc }) });
              setJob(id, { state: 'done', percent: 100, videoId: r.videoId, url: r.url, thumbError: r.thumbError, finishedAt: Date.now() });
            } catch (e) { setJob(id, { state: 'error', error: String(e.message || e), finishedAt: Date.now() }); }
          }
        })();
        return send(res, 200, { ok: true });
      }
      if (act === 'stop' && req.method === 'POST') {
        const st = readJSON(path.join(d, 'status.json'));
        if (st.pid) killTree(st.pid);
        fs.writeFileSync(path.join(d, 'status.json'), JSON.stringify({ ...st, state: 'stopped', message: 'Dihentikan oleh pengguna', pid: null, finishedAt: Date.now() }, null, 2));
        return send(res, 200, { ok: true });
      }
      if (!act && req.method === 'DELETE') {
        // Tidak dihapus permanen: dipindah ke projects/.trash dan bisa dipulihkan dari menu Data & Backup
        for (const f of ['shots.json', 'script.txt', 'publish.json']) snap(slug, f, 'Sebelum dihapus');
        fs.mkdirSync(TRASH, { recursive: true });
        const tp = path.join(TRASH, `${slug}-${Date.now()}`);
        fs.renameSync(d, tp);
        db.markDeleted(slug, tp);
        synced.delete(slug);
        return send(res, 200, { ok: true });
      }
      if (act === 'versions' && req.method === 'GET') return send(res, 200, db.versions(slug));
      if (act === 'restoreversion' && req.method === 'POST') {
        const b = await body(req);
        const v = db.getVersion(Number(b.id));
        if (!v || v.slug !== slug || !['shots.json', 'script.txt', 'publish.json'].includes(v.file)) return send(res, 404, { error: 'Versi tidak ada' });
        snap(slug, v.file, 'Sebelum dipulihkan');
        fs.writeFileSync(path.join(d, v.file), v.content);
        db.snapshot(slug, v.file, v.content, 'Dipulihkan dari versi ' + new Date(v.created_at).toLocaleString('id-ID'));
        return send(res, 200, { ok: true, file: v.file });
      }
    }

    if (p === '/api/catalog') {
      const out = path.join(ROOT, 'preview', 'out');
      const sheets = fs.existsSync(out) ? fs.readdirSync(out).filter((x) => /_sheet\.png$/.test(x)) : [];
      return send(res, 200, { sheets });
    }

    // file statis: /files/<slug>/... (proyek) dan /sheets/<file> (katalog); mendukung Range untuk video
    let file = null;
    const fm = p.match(/^\/files\/([^/]+)\/(.+)$/);
    if (fm && validSlug(fm[1])) file = path.join(pdir(fm[1]), fm[2]);
    const sm = p.match(/^\/sheets\/([\w.-]+)$/);
    if (sm) file = path.join(ROOT, 'preview', 'out', sm[1]);
    if (file) {
      const norm = path.resolve(file);
      if (!norm.startsWith(ROOT) || !fs.existsSync(norm) || fs.statSync(norm).isDirectory()) return send(res, 404, 'tidak ada', 'text/plain');
      const size = fs.statSync(norm).size, type = MIME[path.extname(norm)] || 'application/octet-stream';
      const range = req.headers.range;
      if (range) {
        const [a, b2] = range.replace('bytes=', '').split('-');
        const start = Number(a) || 0, end = b2 ? Number(b2) : size - 1;
        res.writeHead(206, { 'Content-Range': `bytes ${start}-${end}/${size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, 'Content-Type': type, 'Cache-Control': 'no-store' });
        return fs.createReadStream(norm, { start, end }).pipe(res);
      }
      res.writeHead(200, { 'Content-Length': size, 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' });
      return fs.createReadStream(norm).pipe(res);
    }
    send(res, 404, { error: 'tidak ditemukan' });
  } catch (e) { send(res, 500, { error: String(e.message || e) }); }
});

// Saat start: catat semua proyek & versi awal file ke SQLite, lalu backup harian (dicek tiap jam)
for (const e of fs.readdirSync(PROJ, { withFileTypes: true })) {
  if (!e.isDirectory() || !validSlug(e.name) || !fs.existsSync(path.join(PROJ, e.name, 'shots.json'))) continue;
  for (const f of ['shots.json', 'script.txt', 'publish.json']) snap(e.name, f, 'Snapshot otomatis saat start');
  summary(e.name);
}
db.dailyBackup().catch((e) => console.error('Backup gagal:', e.message));
setInterval(() => db.dailyBackup().catch(() => {}), 60 * 60 * 1000);

// Hanya bisa dibuka dari komputer ini (rahasia OAuth YouTube tersimpan lokal)
server.listen(PORT, 'localhost', () => console.log(`\n  Dashboard siap: http://localhost:${PORT}\n  (Ctrl+C untuk berhenti)\n`));
