// world/textures.js — Tekstur prosedural Canvas2D (deterministik, bergaya 3D stylized)
import * as THREE from 'three';

function mkRng(seed = 1) {
  let s = (seed * 1664525 + 1013904223) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(w, h, fn, opts = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  fn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (opts.repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(opts.repeat[0], opts.repeat[1]);
  }
  tex.needsUpdate = true;
  return tex;
}

export function texGrass(seed = 1, base = '#4C9A42', accent = '#3B8034', repeat = [6, 6]) {
  const rng = mkRng(seed);
  return makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = rng() > 0.5 ? accent : '#5BB14E';
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.ellipse(rng() * w, rng() * h, 14 + rng() * 24, 10 + rng() * 18, rng() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 180; i++) {
      const x = rng() * w, y = rng() * h, len = 6 + rng() * 10;
      ctx.strokeStyle = rng() > 0.4 ? '#6BC75A' : '#2E6928';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rng() - 0.5) * 5, y - len);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }, { repeat });
}

export function texDirt(seed = 2, base = '#8D6E4C', dark = '#6E5336', repeat = [6, 6]) {
  const rng = mkRng(seed);
  return makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = rng() > 0.5 ? dark : '#A3835F';
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.arc(rng() * w, rng() * h, 4 + rng() * 16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 0.7;
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = rng() > 0.5 ? '#543D25' : '#BCA07D';
      ctx.beginPath();
      ctx.ellipse(rng() * w, rng() * h, 2 + rng() * 4, 1.5 + rng() * 3, rng() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }, { repeat });
}

export function texWood(seed = 3, base = '#7B4E2D', dark = '#55331A', planks = 6, repeat = [2, 2]) {
  const rng = mkRng(seed);
  return makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    const pw = h / planks;
    for (let p = 0; p < planks; p++) {
      const y = p * pw;
      ctx.fillStyle = rng() > 0.5 ? base : dark;
      ctx.globalAlpha = 0.2;
      ctx.fillRect(0, y, w, pw);
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = dark;
      for (let g = 0; g < 6; g++) {
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        const gy = y + rng() * pw;
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(w * 0.33, gy + (rng() - 0.5) * 6, w * 0.66, gy + (rng() - 0.5) * 6, w, gy);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = '#2B170A';
      ctx.fillRect(0, y, w, 2);
    }
    ctx.globalAlpha = 1;
  }, { repeat });
}

export function texBrick(seed = 4, brick = '#A64B3C', mortar = '#C7BCB0', cols = 4, rows = 8, repeat = [3, 3]) {
  const rng = mkRng(seed);
  return makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = mortar; ctx.fillRect(0, 0, w, h);
    const bw = w / cols, bh = h / rows;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (bw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * bw + off;
        const y = r * bh;
        ctx.fillStyle = brick;
        ctx.fillRect(x + 2, y + 2, bw - 4, bh - 4);
        ctx.fillStyle = rng() > 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.08)';
        ctx.fillRect(x + 2, y + 2, bw - 4, bh - 4);
      }
    }
  }, { repeat });
}

export function texStone(seed = 5, base = '#7A7F87', repeat = [4, 4]) {
  return texBrick(seed, base, '#4F535A', 4, 6, repeat);
}

export function texChecker(c1 = '#DCE3EA', c2 = '#9BA8B4', cells = 8, grunge = 0, repeat = [4, 4]) {
  const rng = mkRng(11);
  return makeCanvas(256, 256, (ctx, w, h) => {
    const s = w / cells;
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? c1 : c2;
        ctx.fillRect(c * s, r * s, s, s);
      }
    }
    if (grunge > 0) {
      for (let i = 0; i < 65 * grunge; i++) {
        ctx.fillStyle = rng() > 0.4 ? '#2B302A' : '#4E4332';
        ctx.globalAlpha = 0.16 * grunge;
        ctx.beginPath();
        ctx.ellipse(rng() * w, rng() * h, 8 + rng() * 24, 6 + rng() * 18, rng() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }, { repeat });
}

export function texMetal(seed = 6, base = '#4E5B6B', repeat = [2, 2]) {
  const rng = mkRng(seed);
  return makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke();
    // paku keling sudut
    const pts = [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14], [w / 2 - 12, 14], [w / 2 + 12, 14], [14, h / 2 - 12], [14, h / 2 + 12]];
    for (const [x, y] of pts) {
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.arc(x - 1, y - 1, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 0.08;
    for (let i = 0; i < 40; i++) {
      ctx.strokeStyle = rng() > 0.5 ? '#fff' : '#000';
      ctx.beginPath(); const y = rng() * h; ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }, { repeat });
}

export function texAsphalt(seed = 7, wet = false, repeat = [3, 3]) {
  const rng = mkRng(seed);
  return makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = wet ? '#1D2129' : '#353942';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 450; i++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.16)';
      ctx.fillRect(rng() * w, rng() * h, 2 + rng() * 3, 2 + rng() * 3);
    }
    if (wet) {
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = 'rgba(120,170,220,0.11)';
        ctx.beginPath();
        ctx.ellipse(rng() * w, rng() * h, 20 + rng() * 35, 10 + rng() * 20, rng() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, { repeat });
}

export function texPlaster(seed = 8, base = '#B7B9AE', grunge = 0.5, repeat = [2, 2]) {
  const rng = mkRng(seed);
  return makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 70 * grunge; i++) {
      ctx.fillStyle = rng() > 0.45 ? '#4C5245' : '#6A5B47';
      ctx.globalAlpha = 0.14 * grunge;
      ctx.beginPath();
      ctx.arc(rng() * w, rng() * h, 10 + rng() * 30, 0, Math.PI * 2);
      ctx.fill();
    }
    // retakan halus
    ctx.globalAlpha = 0.35 * grunge;
    ctx.strokeStyle = '#252623'; ctx.lineWidth = 1.5;
    for (let c = 0; c < 4; c++) {
      let x = rng() * w, y = rng() * h;
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let s = 0; s < 5; s++) { x += (rng() - 0.5) * 40; y += rng() * 28; ctx.lineTo(x, y); }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }, { repeat });
}

export function texCautionStripe(repeat = [3, 1]) {
  return makeCanvas(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#F5C400'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#181818';
    for (let i = -w; i < w * 2; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0); ctx.lineTo(i + 16, 0); ctx.lineTo(i + 16 - h, h); ctx.lineTo(i - h, h);
      ctx.closePath(); ctx.fill();
    }
  }, { repeat });
}

export function texPoliceTape(text = 'GARIS POLISI • DILARANG MELINTAS • ') {
  const label = text === 'en' ? 'POLICE LINE • DO NOT CROSS • ' : text === 'id' ? 'GARIS POLISI • DILARANG MELINTAS • ' : text;
  return makeCanvas(512, 64, (ctx, w, h) => {
    ctx.fillStyle = '#FFD500'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#111111';
    ctx.fillRect(0, 0, w, 6); ctx.fillRect(0, h - 6, w, 6);
    ctx.font = '900 26px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, w / 2, h / 2 + 1);
  }, { repeat: [3, 1] });
}

export function texMonitor({ title = 'MISSION STATUS', status = 'GO', accent = '#2BFF88', bg = '#081822', wavePhase = 0 } = {}) {
  return makeCanvas(512, 320, (ctx, w, h) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    // grid halus
    ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    // header bar
    ctx.fillStyle = accent; ctx.fillRect(0, 0, w, 46);
    ctx.fillStyle = '#061014'; ctx.font = 'bold 24px monospace'; ctx.textBaseline = 'middle';
    ctx.fillText(title, 18, 24);
    // status besar (auto-size agar tidak menabrak bar kanan)
    const longText = String(status).length > 5;
    ctx.fillStyle = accent;
    ctx.font = `900 ${longText ? 62 : 92}px sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(status, 24, 136);
    // grafik gelombang
    ctx.strokeStyle = accent; ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = 24; x < w - 24; x += 6) {
      const y = 245 + Math.sin(x * 0.045 + wavePhase) * 26 + Math.cos(x * 0.11 - wavePhase * 1.5) * 10;
      if (x === 24) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    // indikator bar samping hanya untuk status pendek
    if (!longText) {
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fillRect(310, 74 + i * 28, 174, 16);
        ctx.fillStyle = accent;
        ctx.fillRect(310, 74 + i * 28, 60 + ((i * 37 + Math.floor(wavePhase * 20)) % 110), 16);
      }
    }
  });
}

export function texSign(text = 'AWAS!', bg = '#F4D03F', fg = '#1A1A1A', border = '#1A1A1A') {
  return makeCanvas(512, 256, (ctx, w, h) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = border; ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    const lines = String(text).split('\n');
    const fs = lines.length >= 3 ? 58 : 72; // 3 baris: huruf sedikit lebih kecil agar tidak mepet bingkai
    ctx.fillStyle = fg; ctx.font = `900 ${fs}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const lh = fs + 6;
    lines.forEach((ln, i) => ctx.fillText(ln, w / 2, h / 2 + (i - (lines.length - 1) / 2) * lh, w - 56));
  });
}

export function texNeon(text = 'MOTEL', color = '#FF2E93', bg = '#150814') {
  return makeCanvas(256, 512, (ctx, w, h) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = color; ctx.lineWidth = 10;
    ctx.shadowColor = color; ctx.shadowBlur = 22;
    ctx.strokeRect(16, 16, w - 32, h - 32);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 68px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const chars = [...text];
    const step = (h - 90) / Math.max(1, chars.length);
    chars.forEach((ch, i) => ctx.fillText(ch, w / 2, 58 + step * (i + 0.5)));
  });
}

export function texEvidenceBoard(lang = 'id') {
  const L = lang === 'en'
    ? ['CASE #1', 'SUSPECT?', '02:17 AM', 'ALIBI X', 'PRINTS', 'MAP']
    : ['TKP #1', 'SUSPECT?', '02:17 AM', 'ALIBI X', 'SIDIK JARI', 'PETA'];
  return makeCanvas(512, 340, (ctx, w, h) => {
    ctx.fillStyle = '#A6784B'; ctx.fillRect(0, 0, w, h);
    const rng = mkRng(42);
    for (let i = 0; i < 600; i++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.06)';
      ctx.fillRect(rng() * w, rng() * h, 4, 4);
    }
    const cards = [
      [55, 50, 96, 86, '#F4F1E8', L[0]],
      [210, 35, 110, 96, '#ECE9DC', L[1]],
      [370, 60, 92, 84, '#FFF8C5', L[2]],
      [85, 195, 115, 88, '#FFF8C5', L[3]],
      [255, 185, 108, 92, '#F4F1E8', L[4]],
      [395, 200, 82, 82, '#E9E4D8', L[5]],
    ];
    for (const [x, y, cw, ch, col, label] of cards) {
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x + 4, y + 4, cw, ch);
      ctx.fillStyle = col; ctx.fillRect(x, y, cw, ch);
      ctx.fillStyle = '#333'; ctx.fillRect(x + 8, y + 10, cw - 16, ch - 34);
      ctx.fillStyle = '#222'; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center';
      ctx.fillText(label, x + cw / 2, y + ch - 10);
    }
    // benang merah penghubung
    const links = [[0, 1], [1, 2], [1, 4], [0, 3], [3, 4], [4, 5], [2, 5]];
    ctx.strokeStyle = '#D91E2A'; ctx.lineWidth = 3.5;
    for (const [a, b] of links) {
      ctx.beginPath();
      ctx.moveTo(cards[a][0] + cards[a][2] / 2, cards[a][1] + 10);
      ctx.lineTo(cards[b][0] + cards[b][2] / 2, cards[b][1] + 10);
      ctx.stroke();
    }
    // paku pin merah
    for (const [x, y, cw] of cards) {
      ctx.fillStyle = '#E53935'; ctx.beginPath(); ctx.arc(x + cw / 2, y + 10, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFCDD2'; ctx.beginPath(); ctx.arc(x + cw / 2 - 2, y + 8, 2, 0, Math.PI * 2); ctx.fill();
    }
  });
}

export function texSkyDome({ top = '#2C82E0', mid = '#7EC3F7', bottom = '#DDF0FF', stars = 0, moon = false } = {}) {
  const rng = mkRng(99);
  return makeCanvas(1024, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, top);
    g.addColorStop(0.48, mid);
    g.addColorStop(0.62, bottom);
    g.addColorStop(1, bottom);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    if (stars > 0) {
      for (let i = 0; i < stars; i++) {
        const sx = rng() * w, sy = rng() * (h * 0.52);
        const r = 0.8 + rng() * 1.9;
        ctx.fillStyle = rng() > 0.8 ? '#CFE6FF' : '#FFFFFF';
        ctx.globalAlpha = 0.45 + rng() * 0.55;
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (moon) {
      const mx = w * 0.72, my = h * 0.22;
      const halo = ctx.createRadialGradient(mx, my, 14, mx, my, 95);
      halo.addColorStop(0, 'rgba(240,248,255,0.85)');
      halo.addColorStop(0.4, 'rgba(180,210,255,0.25)');
      halo.addColorStop(1, 'rgba(180,210,255,0)');
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(mx, my, 95, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F7FBFF'; ctx.beginPath(); ctx.arc(mx, my, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(170,185,205,0.35)';
      ctx.beginPath(); ctx.arc(mx - 7, my - 5, 6, 0, Math.PI * 2); ctx.arc(mx + 8, my + 6, 5, 0, Math.PI * 2); ctx.fill();
    }
  });
}

export function texChalkboard(text = 'E = mc²\nF = m · a') {
  const rng = mkRng(77);
  return makeCanvas(512, 288, (ctx, w, h) => {
    ctx.fillStyle = '#1E3A2F'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.beginPath(); ctx.arc(rng() * w, rng() * h, 10 + rng() * 35, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.font = 'bold 42px sans-serif';
    String(text).split('\n').forEach((ln, i) => ctx.fillText(ln, 34, 78 + i * 62));
    // sketsa segitiga/diagram kapur
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(320, 210); ctx.lineTo(460, 210); ctx.lineTo(390, 95); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.arc(140, 210, 36, 0, Math.PI * 2); ctx.stroke();
  });
}

export function texTvStatic(seed = 1) {
  const rng = mkRng(seed * 91);
  return makeCanvas(128, 96, (ctx, w, h) => {
    for (let y = 0; y < h; y += 3) {
      for (let x = 0; x < w; x += 4) {
        const v = Math.floor(rng() * 235);
        ctx.fillStyle = `rgb(${v},${v},${Math.min(255, v + 18)})`;
        ctx.fillRect(x, y, 4, 3);
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(0, (seed * 19) % h, w, 10);
  });
}
