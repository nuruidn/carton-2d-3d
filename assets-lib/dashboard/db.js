// dashboard/db.js — Penyimpanan permanen SQLite (bawaan Node, tanpa dependensi) agar data tidak hilang.
// File: dashboard/data/studio.db  (+ backup harian di dashboard/data/backups/, disimpan 14 terakhir)
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync, backup } from 'node:sqlite';

export function openDB(dataDir) {
  fs.mkdirSync(dataDir, { recursive: true });
  const file = path.join(dataDir, 'studio.db');
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS projects (
      slug TEXT PRIMARY KEY, title TEXT, genre TEXT, ratio TEXT, duration REAL,
      created_at INTEGER, updated_at INTEGER, deleted_at INTEGER, trash_path TEXT);
    CREATE TABLE IF NOT EXISTS file_versions (
      id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL, file TEXT NOT NULL,
      content TEXT NOT NULL, note TEXT, created_at INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS ix_fv ON file_versions(slug, file, created_at DESC);
    CREATE TABLE IF NOT EXISTS renders (
      id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL, mode TEXT, at INTEGER NOT NULL,
      seconds INTEGER, size_mb REAL, UNIQUE(slug, at));
    CREATE TABLE IF NOT EXISTS uploads (
      id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL, channel_id TEXT NOT NULL, channel_title TEXT,
      title TEXT, privacy TEXT, publish_at TEXT, state TEXT, percent INTEGER, video_id TEXT, url TEXT,
      error TEXT, thumb_error TEXT, started_at INTEGER, finished_at INTEGER);
    CREATE INDEX IF NOT EXISTS ix_up ON uploads(slug, started_at DESC);
    CREATE TABLE IF NOT EXISTS channels (
      id TEXT PRIMARY KEY, title TEXT, handle TEXT, thumb TEXT, refresh_token TEXT,
      added_at INTEGER, removed_at INTEGER);
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
  `);

  const now = () => Date.now();
  const q = (sql) => db.prepare(sql);

  // ---------- Proyek ----------
  const upsertProject = (p) => q(`INSERT INTO projects(slug,title,genre,ratio,duration,created_at,updated_at)
      VALUES(?,?,?,?,?,?,?) ON CONFLICT(slug) DO UPDATE SET title=excluded.title, genre=excluded.genre,
      ratio=excluded.ratio, duration=excluded.duration, updated_at=excluded.updated_at, deleted_at=NULL, trash_path=NULL`)
    .run(p.slug, p.title || p.slug, p.genre || null, p.ratio || null, p.duration || 0, now(), now());
  const markDeleted = (slug, trashPath) => q('UPDATE projects SET deleted_at=?, trash_path=? WHERE slug=?').run(now(), trashPath, slug);
  const deletedProjects = () => q('SELECT * FROM projects WHERE deleted_at IS NOT NULL ORDER BY deleted_at DESC').all();
  const getProject = (slug) => q('SELECT * FROM projects WHERE slug=?').get(slug);

  // ---------- Versi file (snapshot; dilewati jika isi sama dengan versi terakhir) ----------
  function snapshot(slug, file, content, note = '') {
    if (content == null) return false;
    const last = q('SELECT content FROM file_versions WHERE slug=? AND file=? ORDER BY id DESC LIMIT 1').get(slug, file);
    if (last && last.content === content) return false;
    q('INSERT INTO file_versions(slug,file,content,note,created_at) VALUES(?,?,?,?,?)').run(slug, file, content, note, now());
    // simpan maksimal 100 versi per file
    q(`DELETE FROM file_versions WHERE slug=? AND file=? AND id NOT IN
       (SELECT id FROM file_versions WHERE slug=? AND file=? ORDER BY id DESC LIMIT 100)`).run(slug, file, slug, file);
    return true;
  }
  const versions = (slug) => q(`SELECT id, file, note, created_at, length(content) AS size FROM file_versions
      WHERE slug=? ORDER BY id DESC LIMIT 200`).all(slug);
  const getVersion = (id) => q('SELECT * FROM file_versions WHERE id=?').get(id);

  // ---------- Riwayat render ----------
  const addRender = (slug, h) => q('INSERT OR IGNORE INTO renders(slug,mode,at,seconds,size_mb) VALUES(?,?,?,?,?)')
    .run(slug, h.mode || 'video', h.at, h.seconds ?? null, h.sizeMB ?? null);
  const renderHistory = (slug) => q('SELECT * FROM renders WHERE slug=? ORDER BY at DESC LIMIT 50').all(slug);

  // ---------- Riwayat upload ----------
  const startUpload = (slug, chId, chTitle, meta) => Number(q(`INSERT INTO uploads(slug,channel_id,channel_title,title,privacy,publish_at,state,percent,started_at)
      VALUES(?,?,?,?,?,?,'queued',0,?)`).run(slug, chId, chTitle, meta.title || '', meta.privacy || '', meta.publishAt || '', now()).lastInsertRowid);
  const updateUpload = (id, p) => {
    const cols = Object.keys(p); if (!cols.length) return;
    q(`UPDATE uploads SET ${cols.map((c) => c + '=?').join(',')} WHERE id=?`).run(...cols.map((c) => p[c] ?? null), id);
  };
  const uploads = (slug) => q(`SELECT * FROM uploads ${slug ? 'WHERE slug=?' : ''} ORDER BY started_at DESC LIMIT 300`).all(...(slug ? [slug] : []));
  // Upload yang terhenti karena dashboard ditutup ditandai gagal saat start ulang
  q("UPDATE uploads SET state='error', error='Terhenti: dashboard ditutup saat upload' WHERE state IN ('queued','uploading')").run();

  // ---------- Channel & kredensial YouTube ----------
  const ytLoad = () => {
    const c = q("SELECT value FROM settings WHERE key='yt_client'").get();
    return {
      client: c ? JSON.parse(c.value) : null,
      channels: q('SELECT id,title,handle,thumb,refresh_token,added_at AS addedAt FROM channels WHERE removed_at IS NULL ORDER BY added_at').all(),
    };
  };
  const ytSave = (cfg) => {
    if (cfg.client) q("INSERT INTO settings(key,value) VALUES('yt_client',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(JSON.stringify(cfg.client));
    const keep = new Set((cfg.channels || []).map((c) => c.id));
    for (const c of cfg.channels || []) {
      q(`INSERT INTO channels(id,title,handle,thumb,refresh_token,added_at,removed_at) VALUES(?,?,?,?,?,?,NULL)
         ON CONFLICT(id) DO UPDATE SET title=excluded.title, handle=excluded.handle, thumb=excluded.thumb,
         refresh_token=excluded.refresh_token, removed_at=NULL`).run(c.id, c.title, c.handle || '', c.thumb || '', c.refresh_token, c.addedAt || now());
    }
    for (const r of q('SELECT id FROM channels WHERE removed_at IS NULL').all()) if (!keep.has(r.id)) q('UPDATE channels SET removed_at=? WHERE id=?').run(now(), r.id);
  };
  // Migrasi sekali dari youtube.json lama (bila ada)
  const oldJson = path.join(dataDir, 'youtube.json');
  if (fs.existsSync(oldJson)) {
    try { ytSave(JSON.parse(fs.readFileSync(oldJson, 'utf8'))); fs.renameSync(oldJson, oldJson + '.migrated'); } catch {}
  }

  // ---------- Backup ----------
  const BK = path.join(dataDir, 'backups');
  async function backupNow(tag = 'manual') {
    fs.mkdirSync(BK, { recursive: true });
    const d = new Date(), pad = (n) => String(n).padStart(2, '0');
    const name = `studio-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}-${tag}.db`;
    await backup(db, path.join(BK, name));
    const all = fs.readdirSync(BK).filter((x) => x.endsWith('.db')).sort();
    for (const old of all.slice(0, Math.max(0, all.length - 14))) fs.rmSync(path.join(BK, old), { force: true });
    return name;
  }
  const backups = () => (fs.existsSync(BK) ? fs.readdirSync(BK).filter((x) => x.endsWith('.db')).sort().reverse().map((n) => ({ name: n, sizeKB: Math.round(fs.statSync(path.join(BK, n)).size / 1024) })) : []);
  async function dailyBackup() {
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    if (!backups().some((b) => b.name.includes(today) && b.name.includes('auto'))) await backupNow('auto');
  }

  const stats = () => ({
    projects: q('SELECT count(*) n FROM projects WHERE deleted_at IS NULL').get().n,
    deleted: q('SELECT count(*) n FROM projects WHERE deleted_at IS NOT NULL').get().n,
    versions: q('SELECT count(*) n FROM file_versions').get().n,
    renders: q('SELECT count(*) n FROM renders').get().n,
    uploads: q("SELECT count(*) n FROM uploads WHERE state='done'").get().n,
    channels: q('SELECT count(*) n FROM channels WHERE removed_at IS NULL').get().n,
    dbKB: Math.round(fs.statSync(file).size / 1024),
  });

  return {
    file, upsertProject, markDeleted, deletedProjects, getProject, snapshot, versions, getVersion,
    addRender, renderHistory, startUpload, updateUpload, uploads, ytLoad, ytSave,
    backupNow, backups, dailyBackup, backupDir: BK, stats,
  };
}
