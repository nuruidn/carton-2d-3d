// rig.js — Rig karakter kartun 2D "kepala bulat" (Canvas2D, deterministik)
// Skeleton: root -> hip -> body -> neck -> head; 2 lengan (2-bone FK), 2 kaki (2-bone IK).
// Satuan: piksel karakter, origin di tanah (tengah kaki), sumbu y ke bawah (canvas).

export const INK = '#1A1A1A';

// ---------- util ----------
const lerp = (a, b, t) => a + (b - a) * t;
export function ik2(sx, sy, tx, ty, a, b, bend = 1) {
  // two-bone IK: return joint (knee/elbow) and clamped end
  let dx = tx - sx, dy = ty - sy;
  let d = Math.hypot(dx, dy);
  const max = a + b - 0.01;
  if (d > max) { dx *= max / d; dy *= max / d; d = max; }
  const cos = (a * a + d * d - b * b) / (2 * a * d);
  const ang = Math.atan2(dy, dx) - bend * Math.acos(Math.max(-1, Math.min(1, cos)));
  return { jx: sx + Math.cos(ang) * a, jy: sy + Math.sin(ang) * a, ex: sx + dx, ey: sy + dy };
}
function limb(ctx, pts, w, color = INK) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
  // kurva halus lewat sendi -> lengan "karet" natural
  ctx.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]);
  ctx.stroke();
}
function circle(ctx, x, y, r, fill, stroke = INK, lw = 5) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function ell(ctx, x, y, rx, ry, rot, fill, stroke = INK, lw = 5) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function shade(hex, k) { // k<0 gelap, k>0 terang
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = (c) => Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k);
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

// ---------- pose default ----------
export function basePose() {
  return {
    x: 0, y: 0, rot: 0, sq: 1, lean: 0,
    headRot: 0, headDx: 0, headDy: 0,
    armL: [-0.28, 0.25], armR: [0.28, -0.25], // [sudut bahu dari bawah, tekuk siku]
    footL: [-24, 0], footR: [24, 0],
    expr: 'netral', mouth: null, blink: 0, eyeDx: 0, eyeDy: 0,
    hair: 0, // sudut ayunan rambut/aksesori (secondary motion)
    holdL: null, holdR: null, facing: 1, alpha: 1, glow: 0,
  };
}

// ---------- gambar karakter ----------
// def: definisi tokoh (lihat characters.js). pose: hasil anim.
export function drawCharacter(ctx, def, pose) {
  const S = def.scale || 1;
  const P = { ...basePose(), ...pose };
  const legLen = def.legLen ?? 120, bodyH = def.bodyH ?? 150, bodyW = def.bodyW ?? 118, R = def.headR ?? 92;
  const armA = def.armLen ?? 62, armB = def.armLen ?? 62;
  ctx.save();
  ctx.globalAlpha = P.alpha;
  ctx.translate(P.x, P.y);
  ctx.scale(S * P.facing, S);
  // squash & stretch dari kaki (volume terjaga)
  ctx.scale(1 / Math.sqrt(P.sq), P.sq);
  ctx.rotate(P.rot);

  const floatY = def.noLegs ? -20 : 0;
  const hipY = -legLen + floatY;
  const shY = hipY - bodyH + 26;
  const lean = P.lean; // geser tubuh atas
  const shX = lean * 0.6;
  const headX = lean + P.headDx, headY = hipY - bodyH - R * 0.78 + P.headDy;

  if (P.glow > 0) { ctx.shadowColor = def.glowColor || '#9fffd0'; ctx.shadowBlur = 40 * P.glow; }

  // --- lapisan belakang: rambut panjang / jubah belakang ---
  ctx.save(); ctx.translate(headX, headY); ctx.rotate(P.headRot);
  (def.back || []).forEach((n) => ACC[n] && ACC[n](ctx, R, def, P));
  ctx.restore();

  const drawArm = (side) => {
    const [a1, a2] = side < 0 ? P.armL : P.armR;
    const sx = shX + side * (bodyW * 0.42), sy = shY;
    const ex = sx + Math.sin(a1) * armA, ey = sy + Math.cos(a1) * armA;
    const a = a1 + a2;
    const hx = ex + Math.sin(a) * armB, hy = ey + Math.cos(a) * armB;
    if (def.noArms) return;
    limb(ctx, [sx, sy, ex, ey, hx, hy], def.limbW ?? 7, def.limbColor || INK);
    const item = side < 0 ? (P.holdL || def.holdL) : (P.holdR || def.holdR);
    if (item && ITEM[item]) { ctx.save(); ctx.translate(hx, hy); ctx.rotate(-a + Math.PI); ITEM[item](ctx); ctx.restore(); }
    circle(ctx, hx, hy, (def.limbW ?? 7) * 0.9, def.handColor || INK, null);
  };
  const drawLeg = (side) => {
    if (def.noLegs) return;
    const [fx, fy] = side < 0 ? P.footL : P.footR;
    const hx = side * 22, hy = hipY;
    const j = ik2(hx, hy, fx, fy - 6, legLen * 0.52, legLen * 0.52, 1);
    limb(ctx, [hx, hy, j.jx, j.jy, j.ex, j.ey], def.limbW ?? 7, def.limbColor || INK);
    ell(ctx, j.ex + 8, j.ey + 2, 15, 8, 0, def.shoe || INK, INK, 3);
  };

  // urutan: lengan/kaki belakang -> badan -> depan
  drawLeg(-1); drawArm(-1);
  ctx.save(); ctx.translate(shX * 0.5, 0);
  (BODY[def.body || 'capsule'])(ctx, def, hipY, bodyH, bodyW, P);
  ctx.restore();
  drawLeg(1); drawArm(1);

  // --- kepala ---
  ctx.save(); ctx.translate(headX, headY); ctx.rotate(P.headRot);
  if (!def.noHead) {
    (def.headShape ? HEAD[def.headShape] : HEAD.round)(ctx, R, def);
    if (!def.faceOnTop) drawFace(ctx, R, def, P);
  }
  (def.front || []).forEach((n) => ACC[n] && ACC[n](ctx, R, def, P));
  if (def.faceOnTop) drawFace(ctx, R * 0.8, def, P);
  ctx.restore();
  ctx.restore();
}

// ---------- kepala ----------
const HEAD = {
  round(ctx, R, def) {
    ell(ctx, 0, 0, R, R * 0.96, 0, def.skin || '#FFFFFF', INK, 5);
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, R - 3, R * 0.96 - 3, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = 'rgba(0,0,0,0.07)'; ctx.beginPath(); ctx.ellipse(0, R * 0.55, R * 1.1, R * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },
  robotRound(ctx, R, def) {
    const c = def.skin || '#CFD8DC';
    ctx.beginPath(); ctx.roundRect(-R * 0.96, -R * 0.9, R * 1.92, R * 1.8, R * 0.48);
    ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = '#263238'; ctx.beginPath(); ctx.roundRect(-R * 0.68, -R * 0.36, R * 1.36, R * 0.56, R * 0.22); ctx.fill(); ctx.stroke();
  },
  frankHead(ctx, R, def) {
    ctx.fillStyle = def.skin || '#8DB687'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(-R * 0.92, -R * 0.98, R * 1.84, R * 1.9, [R * 0.22, R * 0.22, R * 0.72, R * 0.72]);
    ctx.fill(); ctx.stroke();
  },
};

// ---------- badan ----------
const BODY = {
  capsule(ctx, def, hipY, h, w, P) {
    const top = hipY - h, c = def.color || '#E5533D';
    ctx.beginPath();
    ctx.moveTo(-w * 0.36, top + 18);
    ctx.bezierCurveTo(-w * 0.4, top - 6, w * 0.4, top - 6, w * 0.36, top + 18);
    ctx.bezierCurveTo(w * 0.56, top + h * 0.55, w * 0.52, hipY + 14, 0, hipY + 16);
    ctx.bezierCurveTo(-w * 0.52, hipY + 14, -w * 0.56, top + h * 0.55, -w * 0.36, top + 18);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(w * 0.12, top - 10, w, h + 40);
    (def.outfit || []).forEach((n) => OUTFIT[n] && OUTFIT[n](ctx, w, top, hipY, def));
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
  },
  robe(ctx, def, hipY, h, w, P) { // jubah/gaun panjang sampai tanah, berayun
    const top = hipY - h, c = def.color || '#222';
    const sw = Math.sin(P.hair) * 14;
    ctx.beginPath();
    ctx.moveTo(-w * 0.34, top + 16);
    ctx.bezierCurveTo(-w * 0.4, top - 6, w * 0.4, top - 6, w * 0.34, top + 16);
    ctx.bezierCurveTo(w * 0.55, top + h * 0.6, w * 0.62 + sw, -10, w * 0.6 + sw, (def.noLegs ? -20 : 0));
    ctx.quadraticCurveTo(sw * 0.5, 8 + (def.noLegs ? -20 : 0), -w * 0.6 + sw, (def.noLegs ? -20 : 0));
    ctx.bezierCurveTo(-w * 0.62 + sw, -10, -w * 0.55, top + h * 0.6, -w * 0.34, top + 16);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fillRect(w * 0.1, top - 10, w, 400);
    (def.outfit || []).forEach((n) => OUTFIT[n] && OUTFIT[n](ctx, w, top, hipY, def));
    ctx.restore(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
  },
  shroud(ctx, def, hipY, h, w, P) { // pocong: kafan dari kepala sampai kaki
    const top = hipY - h - 40;
    ctx.beginPath();
    ctx.moveTo(-w * 0.42, top);
    ctx.bezierCurveTo(-w * 0.6, top + h * 0.6, -w * 0.5, -20, -w * 0.18, 4);
    ctx.lineTo(w * 0.18, 4);
    ctx.bezierCurveTo(w * 0.5, -20, w * 0.6, top + h * 0.6, w * 0.42, top);
    ctx.closePath(); ctx.fillStyle = '#F4F1E8'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    // ikatan kaki + lipatan
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-w * 0.24, -18); ctx.lineTo(w * 0.24, -18); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-w * 0.3 + i * 20, top + 40 + i * 25); ctx.quadraticCurveTo(0, top + 60 + i * 25, w * 0.3 - i * 10, top + 30 + i * 30); ctx.stroke(); }
  },
  none() {},
  fur(ctx, def, hipY, h, w, P) {
    BODY.capsule(ctx, def, hipY, h, w, P);
    ctx.strokeStyle = shade(def.color, -0.4); ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) { const x = -w * 0.4 + (i % 7) * w * 0.13, y = hipY - h * 0.2 - Math.floor(i / 7) * h * 0.35; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 5, y + 12); ctx.lineTo(x + 10, y); ctx.stroke(); }
  },
};

// ---------- detail pakaian ----------
const OUTFIT = {
  overall(ctx, w, top, hip, d) { ctx.fillStyle = d.color2 || '#2F6FD6'; ctx.fillRect(-w, top + 70, w * 2, 200); ctx.fillStyle = d.color2 || '#2F6FD6'; ctx.fillRect(-w * 0.3, top, 12, 80); ctx.fillRect(w * 0.3 - 12, top, 12, 80); circle(ctx, -w * 0.24, top + 70, 5, '#FFD54A', INK, 2); circle(ctx, w * 0.24, top + 70, 5, '#FFD54A', INK, 2); },
  buttons(ctx, w, top) { for (let i = 0; i < 3; i++) circle(ctx, 0, top + 40 + i * 30, 5, '#fff', INK, 2); },
  vest(ctx, w, top, hip, d) { ctx.fillStyle = d.color2 || '#3b2a5a'; ctx.beginPath(); ctx.moveTo(-w, top); ctx.lineTo(-8, top + 110); ctx.lineTo(-8, hip + 30); ctx.lineTo(-w, hip + 30); ctx.fill(); ctx.beginPath(); ctx.moveTo(w, top); ctx.lineTo(8, top + 110); ctx.lineTo(8, hip + 30); ctx.lineTo(w, hip + 30); ctx.fill(); },
  tie(ctx, w, top, hip, d) { ctx.fillStyle = d.tie || '#C62828'; ctx.beginPath(); ctx.moveTo(-7, top + 4); ctx.lineTo(7, top + 4); ctx.lineTo(10, top + 80); ctx.lineTo(0, top + 94); ctx.lineTo(-10, top + 80); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-28, top); ctx.lineTo(0, top + 20); ctx.lineTo(28, top); ctx.fill(); },
  armorDots(ctx, w, top, hip) { ctx.fillStyle = '#C9CED6'; for (let y = top + 20; y < hip; y += 22) for (let x = -w * 0.5; x < w * 0.5; x += 22) circle(ctx, x + ((y / 22) % 2) * 11, y, 4, '#E3E6EA', null); },
  belt(ctx, w, top, hip) { ctx.fillStyle = '#4a3420'; ctx.fillRect(-w, hip - 26, w * 2, 14); ctx.fillStyle = '#D4AF37'; ctx.fillRect(-10, hip - 28, 20, 18); },
  labcoat(ctx, w, top, hip, d) { ctx.fillStyle = d.color2 || '#7FB3E6'; ctx.fillRect(-14, top, 28, hip - top + 30); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-14, top); ctx.lineTo(-14, hip + 20); ctx.moveTo(14, top); ctx.lineTo(14, hip + 20); ctx.stroke(); },
  stains(ctx, w, top, hip) { ctx.fillStyle = '#8E1B1B'; [[-20, top + 60, 9], [18, top + 100, 12], [-30, hip - 20, 7], [10, top + 40, 5]].forEach(([x, y, r]) => circle(ctx, x, y, r, '#8E1B1B', null)); },
  torn(ctx, w, top, hip) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.moveTo(-w, hip - 10); for (let x = -w; x <= w; x += 16) ctx.lineTo(x, hip - 10 - ((x / 16) % 2 ? 18 : 0)); ctx.lineTo(w, hip + 40); ctx.lineTo(-w, hip + 40); ctx.fill(); ctx.strokeStyle = '#1A1A1A'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-20, top + 50); ctx.lineTo(-5, top + 70); ctx.lineTo(-22, top + 85); ctx.stroke(); },
  bandage(ctx, w, top, hip) { ctx.strokeStyle = 'rgba(120,100,70,0.55)'; ctx.lineWidth = 3; for (let y = top; y < hip + 20; y += 16) { ctx.beginPath(); ctx.moveTo(-w, y + 8); ctx.lineTo(w, y - 6); ctx.stroke(); } },
  koko(ctx, w, top) { ctx.strokeStyle = '#B8A878'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, top); ctx.lineTo(0, top + 70); ctx.stroke(); for (let i = 0; i < 3; i++) circle(ctx, 0, top + 18 + i * 20, 3, '#C9B26B', null); ctx.strokeStyle = '#C9B26B'; ctx.beginPath(); ctx.moveTo(-26, top + 2); ctx.quadraticCurveTo(0, top + 18, 26, top + 2); ctx.stroke(); },
  cross(ctx, w, top) { ctx.fillStyle = '#fff'; ctx.fillRect(-10, top - 2, 20, 12); ctx.fillStyle = '#D4AF37'; ctx.fillRect(-3, top + 40, 6, 34); ctx.fillRect(-11, top + 50, 22, 6); },
  nurse(ctx, w, top) { ctx.fillStyle = '#d9534f'; ctx.fillRect(-6, top + 40, 12, 30); ctx.fillRect(-15, top + 49, 30, 12); },
  trench(ctx, w, top, hip, d) { ctx.strokeStyle = shade(d.color, -0.35); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-30, top); ctx.lineTo(0, top + 70); ctx.lineTo(30, top); ctx.moveTo(0, top + 70); ctx.lineTo(0, hip + 20); ctx.stroke(); ctx.fillStyle = shade(d.color, -0.3); ctx.fillRect(-w, hip - 40, w * 2, 12); for (let i = 0; i < 2; i++) circle(ctx, -14, top + 90 + i * 28, 5, '#3a2a1a', null); },
  badge(ctx, w, top) { ctx.fillStyle = '#E8C547'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 13, a = i * Math.PI / 5 - Math.PI / 2; ctx.lineTo(-28 + Math.cos(a) * r, top + 50 + Math.sin(a) * r); } ctx.fill(); },
  suit(ctx, w, top, hip) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-22, top); ctx.lineTo(0, top + 60); ctx.lineTo(22, top); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.moveTo(-5, top + 6); ctx.lineTo(5, top + 6); ctx.lineTo(4, top + 60); ctx.lineTo(-4, top + 60); ctx.fill(); },
  pajama(ctx, w, top, hip) { ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 6; for (let x = -w; x < w; x += 22) { ctx.beginPath(); ctx.moveTo(x, top - 10); ctx.lineTo(x, hip + 40); ctx.stroke(); } },
  hoodie(ctx, w, top, hip) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-36, hip - 60, 72, 34); ctx.strokeStyle = '#ddd'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-10, top + 4); ctx.lineTo(-12, top + 50); ctx.moveTo(10, top + 4); ctx.lineTo(12, top + 50); ctx.stroke(); },
  ragged(ctx, w, top, hip) { ctx.fillStyle = 'rgba(60,40,20,0.3)'; for (let i = 0; i < 6; i++) ctx.fillRect(-w * 0.5 + i * 22, top + 40 + (i % 3) * 40, 14, 18); },
  clown(ctx, w, top) { [['#E53935', -20, 50], ['#1E88E5', 18, 85], ['#43A047', -10, 120]].forEach(([c, x, y]) => circle(ctx, x, top + y, 10, c, INK, 2)); ctx.fillStyle = '#fff'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI + (i / 7) * Math.PI; ctx.lineTo(Math.cos(a) * 55, top + 6 + Math.sin(-a) * -14 + (i % 2) * 12); } ctx.fill(); },
  lace(ctx, w, top) { ctx.fillStyle = '#fff'; for (let i = -3; i <= 3; i++) circle(ctx, i * 16, top + 10, 9, '#fff', INK, 1.5); ctx.fillStyle = '#7a1f3d'; ctx.fillRect(-6, top + 20, 12, 12); },
  spacesuit(ctx, w, top, hip) { ctx.fillStyle = '#2F6FD6'; ctx.fillRect(-w, top + 60, w * 2, 16); ctx.fillStyle = '#ddd'; ctx.fillRect(-26, top + 90, 52, 34); ctx.fillStyle = '#E53935'; circle(ctx, -12, top + 107, 5, '#E53935', null); circle(ctx, 8, top + 107, 5, '#43A047', null); },
  royal(ctx, w, top, hip) { ctx.fillStyle = '#fff'; ctx.fillRect(-w, top - 10, w * 2, 22); ctx.fillStyle = '#111'; for (let x = -w; x < w; x += 18) circle(ctx, x, top + 2, 3, '#111', null); ctx.fillStyle = '#D4AF37'; ctx.fillRect(-6, top + 30, 12, hip - top); },
  batik(ctx, w, top, hip) { ctx.strokeStyle = 'rgba(212,175,55,0.6)'; ctx.lineWidth = 2.5; for (let y = top + 20; y < hip; y += 26) for (let x = -w * 0.5; x < w * 0.5; x += 26) { ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.stroke(); } },
  apron(ctx, w, top, hip) { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-w * 0.36, top + 30, w * 0.72, hip - top); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-w * 0.36, top + 30, w * 0.72, hip - top); ctx.fillStyle = '#D32F2F'; ctx.fillRect(-w, top + 68, w * 2, 10); },
  stethoscope(ctx, w, top) { ctx.strokeStyle = '#37474F'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, top + 24, 24, 0, Math.PI); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, top + 48); ctx.lineTo(14, top + 78); ctx.stroke(); circle(ctx, 16, top + 82, 8, '#B0BEC5', INK, 2.5); },
  pilotJacket(ctx, w, top, hip) { OUTFIT.tie(ctx, w, top, hip, { tie: '#111827' }); ctx.fillStyle = '#F5C400'; ctx.fillRect(-34, top + 44, 22, 6); ctx.fillRect(-w, hip - 34, w * 2, 7); },
  pirateCoat(ctx, w, top, hip) { ctx.strokeStyle = '#4E342E'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-w * 0.5, top + 6); ctx.lineTo(w * 0.5, hip - 10); ctx.stroke(); ctx.fillStyle = '#E8C547'; ctx.fillRect(-8, top + 58, 16, 16); },
  ninjaWrap(ctx, w, top, hip) { ctx.fillStyle = '#C62828'; ctx.fillRect(-w, hip - 34, w * 2, 16); ctx.strokeStyle = '#37474F'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-w * 0.4, top + 12); ctx.lineTo(w * 0.4, hip - 34); ctx.moveTo(w * 0.4, top + 12); ctx.lineTo(-w * 0.4, hip - 34); ctx.stroke(); },
  robotPanel(ctx, w, top) { ctx.fillStyle = '#37474F'; ctx.fillRect(-30, top + 38, 60, 48); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-30, top + 38, 60, 48); circle(ctx, -14, top + 56, 6, '#00E676', null); circle(ctx, 0, top + 56, 6, '#FFD600', null); circle(ctx, 14, top + 56, 6, '#FF5252', null); ctx.fillStyle = '#80DEEA'; ctx.fillRect(-20, top + 70, 40, 8); },
  bowtie(ctx, w, top) { ctx.fillStyle = '#D84315'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, top + 18); ctx.lineTo(-18, top + 8); ctx.lineTo(-18, top + 28); ctx.closePath(); ctx.moveTo(0, top + 18); ctx.lineTo(18, top + 8); ctx.lineTo(18, top + 28); ctx.closePath(); ctx.fill(); ctx.stroke(); },
  fireJacket(ctx, w, top, hip) { ctx.fillStyle = '#FFEE58'; ctx.fillRect(-w, top + 58, w * 2, 14); ctx.fillRect(-w, hip - 30, w * 2, 14); ctx.fillStyle = '#CFD8DC'; ctx.fillRect(-w, top + 62, w * 2, 6); ctx.fillRect(-w, hip - 26, w * 2, 6); },
  sarungLoreng(ctx, w, top, hip) { ctx.fillStyle = '#C62828'; ctx.fillRect(-w, hip - 54, w * 2, 80); ctx.fillStyle = '#111'; for (let x = -w; x < w; x += 24) ctx.fillRect(x, hip - 54, 10, 80); ctx.fillStyle = '#F5C400'; ctx.fillRect(-w, hip - 58, w * 2, 10); },
  selendangHijau(ctx, w, top, hip) { ctx.fillStyle = '#D4AF37'; ctx.fillRect(-w, top + 18, w * 2, 12); ctx.fillRect(-w, hip - 38, w * 2, 10); ctx.fillStyle = 'rgba(0,230,118,0.45)'; ctx.beginPath(); ctx.moveTo(-w * 0.4, top + 20); ctx.lineTo(w * 0.45, hip + 80); ctx.lineTo(w * 0.15, hip + 80); ctx.lineTo(-w * 0.55, top + 20); ctx.fill(); },
  hansipUniform(ctx, w, top, hip) { ctx.fillStyle = '#33691E'; ctx.fillRect(-32, top + 40, 22, 24); ctx.fillRect(10, top + 40, 22, 24); ctx.fillStyle = '#1B1B1B'; ctx.fillRect(-w, hip - 26, w * 2, 14); ctx.fillStyle = '#D4AF37'; ctx.fillRect(-9, hip - 28, 18, 18); },
  gothicGown(ctx, w, top, hip) { ctx.fillStyle = '#8E1024'; ctx.beginPath(); ctx.moveTo(-24, top + 8); ctx.lineTo(24, top + 8); ctx.lineTo(14, hip); ctx.lineTo(-14, hip); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#111'; ctx.lineWidth = 2.5; for (let y = top + 24; y < hip - 10; y += 18) { ctx.beginPath(); ctx.moveTo(-14, y); ctx.lineTo(14, y + 12); ctx.moveTo(14, y); ctx.lineTo(-14, y + 12); ctx.stroke(); } },
  flannel(ctx, w, top, hip) { ctx.strokeStyle = 'rgba(20,20,20,0.4)'; ctx.lineWidth = 5; for (let x = -w; x < w; x += 24) { ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, hip + 20); ctx.stroke(); } for (let y = top; y < hip + 20; y += 24) { ctx.beginPath(); ctx.moveTo(-w, y); ctx.lineTo(w, y); ctx.stroke(); } },
  prisonStripes(ctx, w, top, hip) { ctx.fillStyle = '#1A1A1A'; for (let y = top + 12; y < hip + 20; y += 22) ctx.fillRect(-w, y, w * 2, 10); },
  hazmatSuit(ctx, w, top, hip) { ctx.fillStyle = '#263238'; ctx.fillRect(-w, hip - 24, w * 2, 10); ctx.fillRect(-4, top, 8, hip - top); circle(ctx, 0, top + 52, 14, '#212121', '#FFD600', 3); circle(ctx, 0, top + 52, 4, '#FFD600', null); },
  sheriffVest(ctx, w, top, hip) { OUTFIT.vest(ctx, w, top, hip, { color2: '#6D4C2F' }); OUTFIT.badge(ctx, w, top); },
  leatherJacket(ctx, w, top, hip) { ctx.fillStyle = '#424242'; ctx.beginPath(); ctx.moveTo(-26, top); ctx.lineTo(0, top + 58); ctx.lineTo(26, top); ctx.fill(); ctx.strokeStyle = '#9E9E9E'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, top + 58); ctx.lineTo(0, hip + 16); ctx.stroke(); },
  // --- outfit tambahan Horor Indonesia ---
  kafanHitam(ctx, w, top, hip) { ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 3; for (let y = top + 30; y < hip + 80; y += 26) { ctx.beginPath(); ctx.moveTo(-w * 0.45, y); ctx.quadraticCurveTo(0, y + 14, w * 0.45, y - 6); ctx.stroke(); } ctx.fillStyle = '#0B0B0D'; ctx.fillRect(-w, hip + 30, w * 2, 10); },
  selendangMerah(ctx, w, top, hip) { ctx.fillStyle = '#D4AF37'; ctx.fillRect(-w, top + 16, w * 2, 12); ctx.fillStyle = '#C62828'; ctx.beginPath(); ctx.moveTo(-w * 0.42, top + 20); ctx.lineTo(w * 0.48, hip + 90); ctx.lineTo(w * 0.16, hip + 90); ctx.lineTo(-w * 0.56, top + 20); ctx.fill(); },
  sisikUlar(ctx, w, top, hip) { ctx.strokeStyle = '#69F0AE'; ctx.lineWidth = 2.5; for (let y = top + 24; y < hip + 60; y += 22) for (let x = -w * 0.45; x < w * 0.45; x += 22) { ctx.beginPath(); ctx.arc(x + ((y / 22) % 2) * 11, y, 8, 0, Math.PI); ctx.stroke(); } },
  beskapTua(ctx, w, top, hip) { ctx.strokeStyle = '#A1887F'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-12, top + 6); ctx.lineTo(-12, hip); ctx.stroke(); for (let i = 0; i < 4; i++) circle(ctx, -12, top + 24 + i * 24, 3.5, '#D4AF37', null); ctx.fillStyle = '#5D4037'; ctx.fillRect(-w, hip - 30, w * 2, 60); },
  kebayaGaib(ctx, w, top, hip) { ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(-16, top + 8, 32, hip - top); ctx.strokeStyle = '#CFD8DC'; ctx.lineWidth = 2.5; for (let y = top + 18; y < hip; y += 18) { ctx.beginPath(); ctx.moveTo(-16, y); ctx.lineTo(16, y); ctx.stroke(); } },
  jaketGunung(ctx, w, top, hip) { ctx.fillStyle = '#1E2A38'; ctx.fillRect(-w, top + 68, w * 2, 22); ctx.strokeStyle = '#263238'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-w * 0.34, top + 4); ctx.lineTo(-w * 0.34, hip + 12); ctx.moveTo(w * 0.34, top + 4); ctx.lineTo(w * 0.34, hip + 12); ctx.stroke(); },
  // --- outfit tambahan lokal Indonesia & thriller/horor luar ---
  jaketOjol(ctx, w, top, hip) { ctx.fillStyle = '#1B1E22'; ctx.fillRect(-w, top, w * 2, 42); ctx.fillStyle = '#00C853'; ctx.fillRect(-w, top + 42, w * 2, 74); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-w, top + 40, w * 2, 6); ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, top); ctx.lineTo(0, hip + 16); ctx.stroke(); },
  poloKurir(ctx, w, top, hip) { ctx.fillStyle = '#1E3A8A'; ctx.fillRect(-w, top, w * 2, 28); ctx.fillStyle = '#FF6D00'; ctx.fillRect(-w, top + 28, w * 2, 86); ctx.fillStyle = '#FFF'; ctx.fillRect(-26, top + 44, 24, 14); },
  seragamSMA(ctx, w, top, hip) { ctx.fillStyle = '#78909C'; ctx.fillRect(-w, hip - 52, w * 2, 70); ctx.fillStyle = '#546E7A'; ctx.beginPath(); ctx.moveTo(-6, top + 4); ctx.lineTo(6, top + 4); ctx.lineTo(9, top + 64); ctx.lineTo(0, top + 76); ctx.lineTo(-9, top + 64); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#1A1A1A'; ctx.fillRect(-w, hip - 54, w * 2, 8); },
  rompiParkir(ctx, w, top, hip) { ctx.fillStyle = '#FF6D00'; ctx.fillRect(-w * 0.48, top + 14, w * 0.96, hip - top); ctx.fillStyle = '#CCFF00'; ctx.fillRect(-w, top + 52, w * 2, 12); ctx.fillRect(-w, hip - 30, w * 2, 12); },
  handukBakso(ctx, w, top) { ctx.fillStyle = '#F5F5F5'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(14, top + 2, 20, 68); ctx.strokeRect(14, top + 2, 20, 68); },
  wearpack(ctx, w, top, hip) { ctx.fillStyle = '#263238'; ctx.fillRect(-w, hip - 26, w * 2, 12); ctx.fillStyle = '#111'; circle(ctx, -18, top + 68, 9, 'rgba(20,20,20,0.45)', null); circle(ctx, 20, hip - 42, 12, 'rgba(20,20,20,0.45)', null); },
  straitjacket(ctx, w, top, hip) { ctx.fillStyle = '#BDBDBD'; ctx.fillRect(-w, top + 36, w * 2, 16); ctx.fillRect(-w, top + 82, w * 2, 16); ctx.fillStyle = '#5D4037'; ctx.fillRect(-10, top + 34, 20, 20); ctx.fillRect(-10, top + 80, 20, 20); },
  cultRobe(ctx, w, top, hip) { ctx.strokeStyle = '#E8C547'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, top + 20); ctx.lineTo(0, hip + 80); ctx.stroke(); ctx.beginPath(); ctx.arc(0, top + 62, 18, 0, Math.PI * 2); ctx.stroke(); },
  tacticalVest(ctx, w, top, hip) { ctx.fillStyle = '#263238'; ctx.fillRect(-36, top + 24, 72, 76); ctx.fillStyle = '#37474F'; for (let i = 0; i < 3; i++) ctx.fillRect(-30 + i * 22, top + 64, 16, 26); },
  raincoat(ctx, w, top, hip) { ctx.fillStyle = '#D4A017'; ctx.fillRect(-w, top + 16, w * 2, hip - top + 20); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, top + 16); ctx.lineTo(0, hip + 20); ctx.stroke(); for (let i = 0; i < 3; i++) circle(ctx, 10, top + 40 + i * 28, 4, '#222', null); },
};

// ---------- wajah ----------
const MOUTH = {
  closed(ctx, R) { ctx.beginPath(); ctx.moveTo(-R * 0.16, R * 0.42); ctx.quadraticCurveTo(0, R * 0.46, R * 0.16, R * 0.42); ctx.stroke(); },
  small_open(ctx, R) { ell(ctx, 0, R * 0.44, R * 0.12, R * 0.06, 0, '#5a1a1a', INK, 4); },
  mid_open(ctx, R) { ell(ctx, 0, R * 0.46, R * 0.15, R * 0.11, 0, '#5a1a1a', INK, 4); ell(ctx, 0, R * 0.52, R * 0.08, R * 0.04, 0, '#E57373', null); },
  wide_open(ctx, R) { ctx.beginPath(); ctx.moveTo(-R * 0.22, R * 0.38); ctx.quadraticCurveTo(0, R * 0.36, R * 0.22, R * 0.38); ctx.quadraticCurveTo(R * 0.18, R * 0.7, 0, R * 0.7); ctx.quadraticCurveTo(-R * 0.18, R * 0.7, -R * 0.22, R * 0.38); ctx.fillStyle = '#5a1a1a'; ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillRect(-R * 0.15, R * 0.39, R * 0.3, R * 0.07); ell(ctx, 0, R * 0.62, R * 0.1, R * 0.05, 0, '#E57373', null); },
  round_o(ctx, R) { ell(ctx, 0, R * 0.47, R * 0.1, R * 0.13, 0, '#5a1a1a', INK, 4); },
  smile_e(ctx, R) { ctx.beginPath(); ctx.moveTo(-R * 0.22, R * 0.38); ctx.quadraticCurveTo(0, R * 0.62, R * 0.22, R * 0.38); ctx.closePath(); ctx.fillStyle = '#5a1a1a'; ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillRect(-R * 0.17, R * 0.39, R * 0.34, R * 0.06); },
};
const EXPR = {
  netral: { eyes: 'dot', brow: [0.0, 0.0], mouth: 'closed' },
  smug: { eyes: 'half', brow: [0.15, -0.2], mouth: 'smirk' },
  kaget: { eyes: 'big', brow: [-0.25, -0.25], mouth: 'round_o', browUp: 0.12 },
  ngakak: { eyes: 'squint', brow: [-0.1, -0.1], mouth: 'wide_open' },
  marah: { eyes: 'dot', brow: [0.45, 0.45], mouth: 'frown' },
  cemas: { eyes: 'dot', brow: [-0.4, -0.4], mouth: 'wavy', sweat: true },
  senang: { eyes: 'happy', brow: [-0.1, -0.1], mouth: 'smile' },
  seram: { eyes: 'hollow', brow: [0.3, 0.3], mouth: 'jagged' },
  menyeringai: { eyes: 'narrow', brow: [0.35, 0.35], mouth: 'grin' },
  teror: { eyes: 'tiny', brow: [-0.45, -0.45], mouth: 'scream', sweat: true, browUp: 0.1 },
};
function drawFace(ctx, R, def, P) {
  if (def.face === 'none') return;
  const E = EXPR[P.expr] || EXPR.netral;
  ctx.save();
  ctx.translate(R * 0.04 * P.facing * 0 + P.eyeDx, P.eyeDy);
  ctx.strokeStyle = INK; ctx.fillStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round';
  const ey = -R * 0.05, ex = R * 0.32, open = 1 - P.blink;
  const eyeCol = def.eyeColor || INK;
  for (const s of [-1, 1]) {
    const x = s * ex;
    ctx.save();
    switch (E.eyes) {
      case 'dot': ell(ctx, x, ey, R * 0.07, R * 0.11 * open + 1, 0, eyeCol, null); break;
      case 'big': ell(ctx, x, ey, R * 0.17, R * 0.2 * open + 1, 0, '#fff', INK, 4); ell(ctx, x + P.eyeDx * 0.2, ey + R * 0.03, R * 0.07, R * 0.08 * open + 1, 0, eyeCol, null); break;
      case 'tiny': ell(ctx, x, ey, R * 0.18, R * 0.2 * open + 1, 0, '#fff', INK, 4); circle(ctx, x, ey, R * 0.035, eyeCol, null); break;
      case 'half': ell(ctx, x, ey + R * 0.03, R * 0.1, R * 0.07 * open + 1, 0, eyeCol, null); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - R * 0.13, ey - R * 0.01); ctx.lineTo(x + R * 0.13, ey - R * 0.01); ctx.stroke(); break;
      case 'squint': ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - s * R * 0.1, ey - R * 0.08); ctx.lineTo(x + s * R * 0.08, ey); ctx.lineTo(x - s * R * 0.1, ey + R * 0.08); ctx.stroke(); break;
      case 'happy': ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, ey + R * 0.04, R * 0.1, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); break;
      case 'narrow': ell(ctx, x, ey, R * 0.12, R * 0.04 * open + 1, s * 0.25, eyeCol, null); break;
      case 'hollow': ell(ctx, x, ey, R * 0.15, R * 0.19 * open + 1, 0, '#000', null); circle(ctx, x, ey + R * 0.02, R * 0.03, def.pupil || '#ff2a2a', null); break;
    }
    ctx.restore();
    // alis
    const [b] = [E.brow[s < 0 ? 0 : 1]];
    const by = ey - R * (0.26 + (E.browUp || 0));
    ctx.lineWidth = def.browW || 7;
    ctx.beginPath();
    ctx.moveTo(x - R * 0.13, by + s * -b * R * 0.0 + (s < 0 ? -b : b) * 0 - b * R * 0.12 * -1 * (s < 0 ? -1 : 1) * 0);
    const inner = x - s * R * 0.13, outer = x + s * R * 0.13;
    ctx.moveTo(outer, by - b * R * 0.06); ctx.lineTo(inner, by + b * R * 0.12);
    ctx.stroke();
  }
  if (E.sweat) { ctx.fillStyle = '#7EC8F2'; ctx.beginPath(); ctx.moveTo(R * 0.62, -R * 0.35); ctx.quadraticCurveTo(R * 0.74, -R * 0.12, R * 0.62, -R * 0.08); ctx.quadraticCurveTo(R * 0.5, -R * 0.12, R * 0.62, -R * 0.35); ctx.fill(); ctx.lineWidth = 3; ctx.stroke(); }
  // mulut: viseme (bicara) > ekspresi
  ctx.lineWidth = 5; ctx.strokeStyle = INK;
  const m = P.mouth || E.mouth;
  if (MOUTH[m]) MOUTH[m](ctx, R);
  else switch (m) {
    case 'smirk': ctx.beginPath(); ctx.moveTo(-R * 0.14, R * 0.44); ctx.quadraticCurveTo(R * 0.06, R * 0.5, R * 0.22, R * 0.34); ctx.stroke(); break;
    case 'frown': ctx.beginPath(); ctx.moveTo(-R * 0.18, R * 0.5); ctx.quadraticCurveTo(0, R * 0.36, R * 0.18, R * 0.5); ctx.stroke(); break;
    case 'wavy': ctx.beginPath(); ctx.moveTo(-R * 0.2, R * 0.46); for (let i = 1; i <= 4; i++) ctx.quadraticCurveTo(-R * 0.2 + (i - 0.5) * R * 0.1, R * (0.46 + (i % 2 ? -0.05 : 0.05)), -R * 0.2 + i * R * 0.1, R * 0.46); ctx.stroke(); break;
    case 'smile': ctx.beginPath(); ctx.moveTo(-R * 0.2, R * 0.38); ctx.quadraticCurveTo(0, R * 0.58, R * 0.2, R * 0.38); ctx.stroke(); break;
    case 'jagged': ctx.beginPath(); ctx.moveTo(-R * 0.24, R * 0.44); for (let i = 1; i <= 6; i++) ctx.lineTo(-R * 0.24 + i * R * 0.08, R * (0.44 + (i % 2 ? 0.08 : 0))); ctx.stroke(); break;
    case 'grin': { ctx.beginPath(); ctx.moveTo(-R * 0.36, R * 0.3); ctx.quadraticCurveTo(0, R * 0.72, R * 0.36, R * 0.3); ctx.quadraticCurveTo(0, R * 0.46, -R * 0.36, R * 0.3); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); ctx.lineWidth = 2.5; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * R * 0.09, R * 0.4); ctx.lineTo(i * R * 0.09, R * 0.56 - Math.abs(i) * R * 0.03); ctx.stroke(); } break; }
    case 'scream': ell(ctx, 0, R * 0.52, R * 0.17, R * 0.26, 0, '#3a0d0d', INK, 4); break;
  }
  if (def.fangs) { ctx.fillStyle = '#fff'; ctx.lineWidth = 2; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * R * 0.12, R * 0.42); ctx.lineTo(s * R * 0.07, R * 0.42); ctx.lineTo(s * R * 0.095, R * 0.56); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
  ctx.restore();
}

// ---------- aksesori kepala ----------
export const ACC = {
  helmetBuild(ctx, R) { ctx.beginPath(); ctx.ellipse(0, -R * 0.42, R * 1.02, R * 0.72, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#FFC727'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.fillRect(-R * 1.15, -R * 0.46, R * 2.3, R * 0.12); ctx.strokeRect(-R * 1.15, -R * 0.46, R * 2.3, R * 0.12); ctx.fillStyle = '#E0A800'; ctx.fillRect(-R * 0.1, -R * 1.12, R * 0.2, R * 0.66); },
  capRed(ctx, R, d) { const c = d.capColor || '#E53935'; ctx.beginPath(); ctx.ellipse(0, -R * 0.45, R * 0.95, R * 0.62, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.beginPath(); ctx.ellipse(R * 0.55, -R * 0.45, R * 0.6, R * 0.12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); },
  slick(ctx, R) { ctx.beginPath(); ctx.moveTo(-R * 0.95, -R * 0.2); ctx.quadraticCurveTo(-R, -R * 1.15, R * 0.2, -R * 1.05); ctx.quadraticCurveTo(R * 1.1, -R * 0.95, R * 0.95, -R * 0.25); ctx.quadraticCurveTo(R * 0.4, -R * 0.75, -R * 0.95, -R * 0.2); ctx.fillStyle = '#2B1B12'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(-R * 0.4, -R * 0.8); ctx.quadraticCurveTo(R * 0.1, -R * 0.95, R * 0.5, -R * 0.75); ctx.stroke(); },
  spaceHelmet(ctx, R) { circle(ctx, 0, 0, R * 1.22, 'rgba(160,220,255,0.18)', '#E8EEF4', 9); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, R * 1.05, Math.PI * 1.15, Math.PI * 1.45); ctx.stroke(); },
  plumeHelmet(ctx, R, d, P) { const sw = Math.sin(P.hair) * 0.25; ctx.save(); ctx.translate(0, -R * 0.9); ctx.rotate(sw); ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-R * 0.2, -R * 0.6, R * 0.7, -R * 0.8, R * 0.9, -R * 0.1); ctx.quadraticCurveTo(R * 0.4, -R * 0.2, 0, 0); ctx.fillStyle = '#D32F2F'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); ctx.beginPath(); ctx.ellipse(0, -R * 0.35, R * 1.02, R * 0.75, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#B0B8C4'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = '#8A94A3'; ctx.fillRect(-R * 1.04, -R * 0.42, R * 2.08, R * 0.14); },
  messyHair(ctx, R) { ctx.fillStyle = '#ECEFF1'; ctx.strokeStyle = INK; ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * R * 0.7, -R * 0.65); for (let i = 0; i < 5; i++) ctx.lineTo(s * (R * 0.95 + (i % 2) * R * 0.3), -R * 0.6 + i * R * 0.2); ctx.lineTo(s * R * 0.85, R * 0.3); ctx.closePath(); ctx.fill(); ctx.stroke(); } },
  glasses(ctx, R) { ctx.strokeStyle = INK; ctx.lineWidth = 4; for (const s of [-1, 1]) circle(ctx, s * R * 0.32, -R * 0.05, R * 0.2, 'rgba(200,230,255,0.25)', INK, 4); ctx.beginPath(); ctx.moveTo(-R * 0.12, -R * 0.06); ctx.lineTo(R * 0.12, -R * 0.06); ctx.stroke(); },
  crown(ctx, R) { ctx.beginPath(); ctx.moveTo(-R * 0.6, -R * 0.72); ctx.lineTo(-R * 0.66, -R * 1.25); ctx.lineTo(-R * 0.33, -R * 0.98); ctx.lineTo(0, -R * 1.35); ctx.lineTo(R * 0.33, -R * 0.98); ctx.lineTo(R * 0.66, -R * 1.25); ctx.lineTo(R * 0.6, -R * 0.72); ctx.closePath(); ctx.fillStyle = '#F2C230'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); circle(ctx, 0, -R * 0.9, R * 0.08, '#D32F2F', INK, 2); },
  brownHair(ctx, R) { ctx.beginPath(); ctx.moveTo(-R * 0.98, -R * 0.1); ctx.bezierCurveTo(-R * 1.05, -R * 1.2, R * 1.05, -R * 1.2, R * 0.98, -R * 0.1); ctx.quadraticCurveTo(R * 0.5, -R * 0.55, R * 0.1, -R * 0.45); ctx.quadraticCurveTo(-R * 0.4, -R * 0.75, -R * 0.98, -R * 0.1); ctx.fillStyle = '#6D4C41'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); },
  // --- horor Indonesia ---
  pocongTie(ctx, R, d, P) { ctx.beginPath(); ctx.ellipse(0, 0, R * 1.08, R * 1.04, 0, 0, Math.PI * 2); ctx.fillStyle = '#F4F1E8'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.save(); ctx.beginPath(); ctx.ellipse(0, R * 0.05, R * 0.78, R * 0.72, 0, 0, Math.PI * 2); ctx.fillStyle = d.skin || '#E6EEE6'; ctx.fill(); ctx.stroke(); ctx.restore(); const sw = Math.sin(P.hair) * 0.3; ctx.save(); ctx.translate(0, -R * 1.02); ctx.rotate(sw); ctx.beginPath(); ctx.moveTo(-R * 0.18, 0); ctx.quadraticCurveTo(-R * 0.35, -R * 0.4, -R * 0.1, -R * 0.45); ctx.lineTo(0, -R * 0.05); ctx.lineTo(R * 0.1, -R * 0.45); ctx.quadraticCurveTo(R * 0.35, -R * 0.4, R * 0.18, 0); ctx.closePath(); ctx.fillStyle = '#F4F1E8'; ctx.fill(); ctx.stroke(); ctx.restore(); },
  longBlackBack(ctx, R, d, P) { const sw = Math.sin(P.hair) * 18; ctx.beginPath(); ctx.moveTo(-R * 1.0, -R * 0.2); ctx.bezierCurveTo(-R * 1.3, -R * 1.3, R * 1.3, -R * 1.3, R * 1.0, -R * 0.2); ctx.bezierCurveTo(R * 1.25 + sw, R * 1.5, R * 1.1 + sw, R * 2.8, R * 0.7 + sw, R * 3.2); ctx.lineTo(-R * 0.7 + sw, R * 3.2); ctx.bezierCurveTo(-R * 1.1 + sw, R * 2.8, -R * 1.25 + sw, R * 1.5, -R * 1.0, -R * 0.2); ctx.fillStyle = '#0D0D10'; ctx.fill(); },
  longBlackFront(ctx, R, d, P) { const sw = Math.sin(P.hair) * 8; ctx.fillStyle = '#0D0D10'; ctx.beginPath(); ctx.moveTo(-R * 1.0, -R * 0.15); ctx.bezierCurveTo(-R * 0.9, -R * 1.15, R * 0.9, -R * 1.15, R * 1.0, -R * 0.15); ctx.lineTo(R * 0.55, -R * 0.55); ctx.quadraticCurveTo(R * 0.15, -R * 0.62, R * 0.05 + sw * 0.3, -R * 0.4); ctx.quadraticCurveTo(-R * 0.15, -R * 0.62, -R * 0.55, -R * 0.55); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(-R * 1.0, -R * 0.2); ctx.quadraticCurveTo(-R * 1.1 + sw, R * 0.6, -R * 0.8 + sw, R * 1.4); ctx.lineTo(-R * 0.65, R * 0.4); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(R * 1.0, -R * 0.2); ctx.quadraticCurveTo(R * 1.1 + sw, R * 0.6, R * 0.8 + sw, R * 1.4); ctx.lineTo(R * 0.65, R * 0.4); ctx.closePath(); ctx.fill(); },
  hornsSmall(ctx, R) { ctx.fillStyle = '#3a2a22'; ctx.strokeStyle = INK; ctx.lineWidth = 3; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * R * 0.45, -R * 0.82); ctx.quadraticCurveTo(s * R * 0.75, -R * 1.25, s * R * 0.6, -R * 1.35); ctx.quadraticCurveTo(s * R * 0.5, -R * 1.05, s * R * 0.2, -R * 0.92); ctx.fill(); ctx.stroke(); } },
  furHead(ctx, R) { ctx.fillStyle = '#2a1d17'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const a = Math.PI + (i / 20) * Math.PI; const r = R * (1.02 + (i % 2) * 0.14); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.98); } ctx.lineTo(R * 0.7, -R * 0.35); ctx.quadraticCurveTo(0, -R * 0.62, -R * 0.7, -R * 0.35); ctx.closePath(); ctx.fill(); ctx.stroke(); },
  tuyulShine(ctx, R) { ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(-R * 0.35, -R * 0.6, R * 0.22, R * 0.1, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#9BB89B'; ctx.strokeStyle = INK; ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * R * 1.0, 0, R * 0.2, R * 0.3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); } },
  messyGrey(ctx, R, d, P) { const sw = Math.sin(P.hair) * 10; ctx.fillStyle = '#8D8D8D'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-R, R * 0.2); for (let i = 0; i <= 16; i++) { const a = Math.PI * 0.95 + (i / 16) * Math.PI * 1.1; const r = R * (1.1 + (i % 2) * 0.22); ctx.lineTo(Math.cos(a) * r + sw * (i % 3 - 1), Math.sin(a) * r); } ctx.lineTo(R, R * 0.2); ctx.lineTo(R * 0.6, -R * 0.4); ctx.quadraticCurveTo(0, -R * 0.7, -R * 0.6, -R * 0.4); ctx.closePath(); ctx.fill(); ctx.stroke(); },
  nurseCap(ctx, R) { ctx.beginPath(); ctx.moveTo(-R * 0.55, -R * 0.78); ctx.lineTo(-R * 0.45, -R * 1.15); ctx.lineTo(R * 0.45, -R * 1.15); ctx.lineTo(R * 0.55, -R * 0.78); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#d9534f'; ctx.fillRect(-R * 0.05, -R * 1.08, R * 0.1, R * 0.24); ctx.fillRect(-R * 0.12, -R * 1.01, R * 0.24, R * 0.1); },
  leakTongue(ctx, R, d, P) { const sw = Math.sin(P.hair * 1.3) * 12; ctx.fillStyle = '#C2185B'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-R * 0.1, R * 0.5); ctx.bezierCurveTo(-R * 0.15 + sw, R * 1.2, R * 0.2 - sw, R * 1.5, sw, R * 1.9); ctx.bezierCurveTo(R * 0.25 - sw, R * 1.5, R * 0.2 + sw, R * 1.1, R * 0.1, R * 0.5); ctx.fill(); ctx.stroke(); },
  leakFangs(ctx, R) { ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * R * 0.32, R * 0.36); ctx.lineTo(s * R * 0.2, R * 0.38); ctx.lineTo(s * R * 0.3, R * 0.72); ctx.closePath(); ctx.fill(); ctx.stroke(); } },
  flames(ctx, R, d, P) { const t = P.hair; for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI; const h = R * (0.55 + 0.25 * Math.sin(t * 3 + i * 1.7)); const bx = Math.cos(a) * R * 0.95, by = Math.sin(a) * R * 0.9; ctx.beginPath(); ctx.moveTo(bx - R * 0.18, by); ctx.quadraticCurveTo(bx + Math.cos(a) * h * 0.4, by + Math.sin(a) * h, bx + Math.cos(a) * h * 0.2, by + Math.sin(a) * h * 1.3); ctx.quadraticCurveTo(bx + R * 0.15, by - h * 0.4, bx + R * 0.18, by); ctx.fillStyle = i % 2 ? '#FF7A1A' : '#FFC23A'; ctx.fill(); } },
  ikatKepala(ctx, R, d, P) { ctx.fillStyle = d.headband || '#2a2a2a'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, -R * 0.5, R * 0.98, R * 0.28, 0, Math.PI, 0); ctx.lineTo(R * 0.98, -R * 0.38); ctx.ellipse(0, -R * 0.38, R * 0.98, R * 0.22, 0, 0, Math.PI, true); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(212,175,55,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-R * 0.8, -R * 0.52); ctx.lineTo(R * 0.8, -R * 0.52); ctx.stroke(); const sw = Math.sin(P.hair) * 0.4; ctx.save(); ctx.translate(R * 0.9, -R * 0.45); ctx.rotate(0.6 + sw); ctx.fillStyle = d.headband || '#2a2a2a'; ctx.fillRect(0, -6, R * 0.4, 12); ctx.restore(); },
  beardGrey(ctx, R) { ctx.fillStyle = '#d0d0d0'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-R * 0.45, R * 0.5); ctx.quadraticCurveTo(0, R * 1.4, R * 0.45, R * 0.5); ctx.quadraticCurveTo(0, R * 0.75, -R * 0.45, R * 0.5); ctx.fill(); ctx.stroke(); },
  peci(ctx, R) { ctx.fillStyle = '#151515'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-R * 0.72, -R * 0.62); ctx.lineTo(-R * 0.66, -R * 1.08); ctx.quadraticCurveTo(0, -R * 1.18, R * 0.66, -R * 1.08); ctx.lineTo(R * 0.72, -R * 0.62); ctx.quadraticCurveTo(0, -R * 0.72, -R * 0.72, -R * 0.62); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#444'; ctx.beginPath(); ctx.moveTo(-R * 0.68, -R * 0.75); ctx.quadraticCurveTo(0, -R * 0.85, R * 0.68, -R * 0.75); ctx.stroke(); },
  // --- horor luar negeri ---
  vampHair(ctx, R) { ctx.fillStyle = '#121212'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-R, -R * 0.1); ctx.bezierCurveTo(-R * 1.05, -R * 1.2, R * 1.05, -R * 1.2, R, -R * 0.1); ctx.lineTo(R * 0.55, -R * 0.55); ctx.lineTo(0, -R * 0.3); ctx.lineTo(-R * 0.55, -R * 0.55); ctx.closePath(); ctx.fill(); ctx.stroke(); },
  vampCollar(ctx, R) { ctx.fillStyle = '#7B0F1E'; ctx.strokeStyle = INK; ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * R * 0.4, R * 0.85); ctx.lineTo(s * R * 1.3, -R * 0.1); ctx.lineTo(s * R * 1.0, R * 1.1); ctx.closePath(); ctx.fill(); ctx.stroke(); } },
  zombieHair(ctx, R) { ctx.fillStyle = '#3b3b2a'; ctx.strokeStyle = INK; ctx.lineWidth = 3; for (let i = 0; i < 7; i++) { const x = -R * 0.6 + i * R * 0.2; ctx.beginPath(); ctx.moveTo(x - 8, -R * 0.85 + Math.abs(x) * 0.2); ctx.lineTo(x + 3, -R * 1.18 + (i % 2) * 10); ctx.lineTo(x + 10, -R * 0.85 + Math.abs(x) * 0.2); ctx.fill(); ctx.stroke(); } ctx.strokeStyle = '#2b2b1f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(R * 0.45, -R * 0.5); ctx.lineTo(R * 0.7, -R * 0.2); for (let i = 0; i < 3; i++) { ctx.moveTo(R * (0.5 + i * 0.08) - 6, -R * (0.42 - i * 0.1) + 4); ctx.lineTo(R * (0.5 + i * 0.08) + 6, -R * (0.42 - i * 0.1) - 4); } ctx.stroke(); },
  mummyWrap(ctx, R) { ctx.strokeStyle = 'rgba(120,100,70,0.55)'; ctx.lineWidth = 3; ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, R - 3, R * 0.96 - 3, 0, 0, Math.PI * 2); ctx.clip(); for (let y = -R; y < R; y += 18) { if (y > -R * 0.25 && y < R * 0.1) continue; ctx.beginPath(); ctx.moveTo(-R, y + 10); ctx.lineTo(R, y - 8); ctx.stroke(); } ctx.restore(); ctx.save(); ctx.translate(R * 0.8, R * 0.3); ctx.fillStyle = '#E8DCC0'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(R * 0.5, R * 0.4); ctx.lineTo(R * 0.4, R * 0.55); ctx.lineTo(-R * 0.05, R * 0.18); ctx.fill(); ctx.stroke(); ctx.restore(); },
  wolfEars(ctx, R) { ctx.fillStyle = '#6E6E78'; ctx.strokeStyle = INK; ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * R * 0.35, -R * 0.85); ctx.lineTo(s * R * 0.85, -R * 1.45); ctx.lineTo(s * R * 0.95, -R * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#C9A0A0'; ctx.beginPath(); ctx.moveTo(s * R * 0.5, -R * 0.82); ctx.lineTo(s * R * 0.82, -R * 1.25); ctx.lineTo(s * R * 0.86, -R * 0.65); ctx.fill(); ctx.fillStyle = '#6E6E78'; } ctx.fillStyle = '#5A5A64'; ctx.beginPath(); for (let i = 0; i <= 12; i++) { const a = Math.PI * 0.05 + (i / 12) * Math.PI * 0.9; const r = R * (1.0 + (i % 2) * 0.12); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.lineTo(-R * 0.6, R * 0.35); ctx.quadraticCurveTo(0, R * 0.95, R * 0.6, R * 0.35); ctx.closePath(); ctx.fill(); ctx.stroke(); ell(ctx, 0, R * 0.25, R * 0.14, R * 0.1, 0, '#111', null); },
  witchHat(ctx, R, d, P) { const sw = Math.sin(P.hair) * 0.15; ctx.fillStyle = '#2E1A47'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, -R * 0.62, R * 1.4, R * 0.24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.save(); ctx.translate(0, -R * 0.66); ctx.beginPath(); ctx.moveTo(-R * 0.75, 0); ctx.quadraticCurveTo(-R * 0.3, -R * 1.0, R * 0.4 + sw * 120, -R * 1.65); ctx.quadraticCurveTo(R * 0.25, -R * 0.9, R * 0.75, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#7CB342'; ctx.fillRect(-R * 0.72, -R * 0.2, R * 1.44, R * 0.16); ctx.restore(); },
  witchNose(ctx, R) { ctx.fillStyle = '#A5D6A7'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-R * 0.06, R * 0.05); ctx.quadraticCurveTo(R * 0.25, R * 0.25, R * 0.12, R * 0.32); ctx.lineTo(-R * 0.02, R * 0.25); ctx.fill(); ctx.stroke(); },
  clownHair(ctx, R) { ctx.fillStyle = '#E53935'; ctx.strokeStyle = INK; ctx.lineWidth = 4; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) circle(ctx, s * R * (0.95 + i * 0.12), -R * (0.6 - i * 0.35), R * 0.32, '#E53935', INK, 4); circle(ctx, 0, R * 0.18, R * 0.14, '#E53935', INK, 3); },
  clownPaint(ctx, R) { ctx.strokeStyle = '#C62828'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-R * 0.42, R * 0.38); ctx.quadraticCurveTo(0, R * 0.8, R * 0.42, R * 0.38); ctx.stroke(); ctx.strokeStyle = '#1E3A8A'; ctx.lineWidth = 3; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * R * 0.32, -R * 0.4); ctx.lineTo(s * R * 0.32, R * 0.2); ctx.stroke(); } },
  sheetGhost(ctx, R, d, P) { const sw = Math.sin(P.hair) * 12; ctx.beginPath(); ctx.moveTo(-R * 1.0, 0); ctx.bezierCurveTo(-R * 1.1, -R * 1.35, R * 1.1, -R * 1.35, R * 1.0, 0); ctx.bezierCurveTo(R * 1.15 + sw, R * 1.4, R * 1.2 + sw, R * 2.4, R * 1.15 + sw, R * 2.9); for (let i = 0; i < 5; i++) ctx.quadraticCurveTo(R * (0.92 - i * 0.46) + sw, R * (i % 2 ? 2.6 : 3.2), R * (0.69 - i * 0.46) + sw, R * 2.9); ctx.bezierCurveTo(-R * 1.2 + sw, R * 2.4, -R * 1.15 + sw, R * 1.4, -R * 1.0, 0); ctx.fillStyle = '#F7F7FA'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); for (const s of [-1, 1]) ell(ctx, s * R * 0.32, -R * 0.1, R * 0.13, R * 0.2, 0, '#111', null); ell(ctx, 0, R * 0.35, R * 0.1, R * 0.13, 0, '#111', null); },
  dollHair(ctx, R) { ctx.fillStyle = '#F1C27D'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-R, R * 0.1); ctx.bezierCurveTo(-R * 1.1, -R * 1.25, R * 1.1, -R * 1.25, R, R * 0.1); ctx.lineTo(R * 0.6, -R * 0.45); ctx.quadraticCurveTo(0, -R * 0.75, -R * 0.6, -R * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke(); for (const s of [-1, 1]) circle(ctx, s * R * 1.05, R * 0.3, R * 0.22, '#F1C27D', INK, 4); ctx.fillStyle = '#C2185B'; ctx.beginPath(); ctx.moveTo(R * 0.35, -R * 0.9); ctx.lineTo(R * 0.85, -R * 1.15); ctx.lineTo(R * 0.85, -R * 0.65); ctx.closePath(); ctx.moveTo(R * 0.35, -R * 0.9); ctx.lineTo(-R * 0.1, -R * 1.15); ctx.lineTo(-R * 0.1, -R * 0.65); ctx.closePath(); ctx.fill(); ctx.stroke(); },
  dollCheeks(ctx, R) { ctx.fillStyle = 'rgba(230,80,110,0.45)'; for (const s of [-1, 1]) circle(ctx, s * R * 0.5, R * 0.25, R * 0.12, 'rgba(230,80,110,0.45)', null); ctx.strokeStyle = '#333'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-R * 0.3, R * 0.15); ctx.lineTo(-R * 0.2, R * 0.6); ctx.stroke(); },
  hood(ctx, R, d) { ctx.fillStyle = d.hoodColor || '#151515'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-R * 1.15, R * 0.9); ctx.bezierCurveTo(-R * 1.35, -R * 1.5, R * 1.35, -R * 1.5, R * 1.15, R * 0.9); ctx.lineTo(R * 0.8, R * 0.8); ctx.bezierCurveTo(R * 0.95, -R * 0.9, -R * 0.95, -R * 0.9, -R * 0.8, R * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke(); },
  hoodShadow(ctx, R) { ctx.fillStyle = 'rgba(0,0,0,0.88)'; ctx.beginPath(); ctx.ellipse(0, R * 0.05, R * 0.82, R * 0.85, 0, 0, Math.PI * 2); ctx.fill(); for (const s of [-1, 1]) circle(ctx, s * R * 0.28, -R * 0.05, R * 0.06, '#E8F0FF', null); },
  skullFace(ctx, R) { ctx.fillStyle = '#EDE6D6'; ctx.beginPath(); ctx.ellipse(0, 0, R * 0.72, R * 0.8, 0, 0, Math.PI * 2); ctx.fill(); for (const s of [-1, 1]) ell(ctx, s * R * 0.28, -R * 0.1, R * 0.17, R * 0.2, 0, '#111', null); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.moveTo(0, R * 0.12); ctx.lineTo(-R * 0.07, R * 0.26); ctx.lineTo(R * 0.07, R * 0.26); ctx.fill(); ctx.strokeStyle = '#111'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-R * 0.3, R * 0.45); ctx.lineTo(R * 0.3, R * 0.45); for (let i = -3; i <= 3; i++) { ctx.moveTo(i * R * 0.09, R * 0.38); ctx.lineTo(i * R * 0.09, R * 0.52); } ctx.stroke(); },
  priestCollar(ctx, R) { ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.fillRect(-R * 0.14, R * 0.92, R * 0.28, R * 0.14); ctx.strokeRect(-R * 0.14, R * 0.92, R * 0.28, R * 0.14); },
  greyHairSide(ctx, R) { ctx.fillStyle = '#B0B0B0'; ctx.strokeStyle = INK; ctx.lineWidth = 3; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * R * 0.88, -R * 0.15, R * 0.2, R * 0.38, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); } },
  // --- thriller ---
  fedora(ctx, R, d) { const c = d.hatColor || '#5D4632'; ctx.fillStyle = c; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, -R * 0.6, R * 1.35, R * 0.22, -0.06, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-R * 0.78, -R * 0.62); ctx.lineTo(-R * 0.68, -R * 1.2); ctx.quadraticCurveTo(0, -R * 1.0, R * 0.68, -R * 1.2); ctx.lineTo(R * 0.78, -R * 0.62); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2b1f14'; ctx.fillRect(-R * 0.77, -R * 0.8, R * 1.54, R * 0.15); },
  policeCap(ctx, R) { ctx.fillStyle = '#1F3A68'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-R * 0.85, -R * 0.6); ctx.lineTo(-R * 1.0, -R * 1.05); ctx.quadraticCurveTo(0, -R * 1.3, R * 1.0, -R * 1.05); ctx.lineTo(R * 0.85, -R * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(0, -R * 0.58, R * 0.9, R * 0.16, 0, 0, Math.PI); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#E8C547'; circle(ctx, 0, -R * 0.85, R * 0.12, '#E8C547', INK, 2); },
  whiteMask(ctx, R) { ctx.fillStyle = '#F2F2EE'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, R * 0.05, R * 0.72, R * 0.86, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); for (const s of [-1, 1]) ell(ctx, s * R * 0.28, -R * 0.08, R * 0.14, R * 0.09, s * -0.2, '#000', null); ctx.strokeStyle = '#555'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-R * 0.16, R * 0.5); ctx.lineTo(R * 0.16, R * 0.5); ctx.stroke(); },
  sunglasses(ctx, R) { ctx.fillStyle = '#0a0a0a'; ctx.strokeStyle = INK; ctx.lineWidth = 3; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * R * 0.1, -R * 0.15); ctx.lineTo(s * R * 0.55, -R * 0.15); ctx.quadraticCurveTo(s * R * 0.52, R * 0.12, s * R * 0.32, R * 0.1); ctx.quadraticCurveTo(s * R * 0.12, R * 0.08, s * R * 0.1, -R * 0.15); ctx.fill(); } ctx.beginPath(); ctx.moveTo(-R * 0.1, -R * 0.12); ctx.lineTo(R * 0.1, -R * 0.12); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(R * 0.2, -R * 0.1, R * 0.08, R * 0.05); },
  earpiece(ctx, R) { ctx.strokeStyle = '#ccc'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(R * 0.95, 0); ctx.quadraticCurveTo(R * 1.05, R * 0.6, R * 0.6, R * 1.0); ctx.stroke(); circle(ctx, R * 0.95, 0, 5, '#222', null); },
  surgMask(ctx, R) { ctx.fillStyle = '#8FBFB0'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-R * 0.6, R * 0.12); ctx.lineTo(R * 0.6, R * 0.12); ctx.quadraticCurveTo(R * 0.55, R * 0.8, 0, R * 0.78); ctx.quadraticCurveTo(-R * 0.55, R * 0.8, -R * 0.6, R * 0.12); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#8E1B1B'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(R * 0.2, R * 0.4); ctx.lineTo(R * 0.35, R * 0.55); ctx.stroke(); },
  bandHair(ctx, R) { ctx.fillStyle = '#E0E0E0'; ctx.strokeStyle = INK; ctx.lineWidth = 3; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * R * 0.75, -R * 0.55); ctx.lineTo(s * R * 1.25, -R * 0.75); ctx.lineTo(s * R * 1.05, -R * 0.4); ctx.lineTo(s * R * 1.3, -R * 0.25); ctx.lineTo(s * R * 0.95, -R * 0.05); ctx.closePath(); ctx.fill(); ctx.stroke(); } },
  pressCap(ctx, R) { ACC.capRed(ctx, R, { capColor: '#455A64' }); ctx.fillStyle = '#fff'; ctx.font = `bold ${R * 0.26}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText('PRESS', 0, -R * 0.65); },
  bedHair(ctx, R) { ctx.fillStyle = '#4E342E'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-R * 0.95, -R * 0.2); for (let i = 0; i <= 10; i++) { const a = Math.PI * 1.02 + (i / 10) * Math.PI * 0.96; const r = R * (1.02 + (i % 2) * 0.2); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.lineTo(R * 0.95, -R * 0.2); ctx.quadraticCurveTo(0, -R * 0.65, -R * 0.95, -R * 0.2); ctx.fill(); ctx.stroke(); },
  headset(ctx, R) { ctx.strokeStyle = '#333'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, -R * 0.05, R * 1.05, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); for (const s of [-1, 1]) ell(ctx, s * R * 1.0, -R * 0.02, R * 0.14, R * 0.22, 0, '#444', INK, 3); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(R * 0.95, R * 0.1); ctx.quadraticCurveTo(R * 0.8, R * 0.55, R * 0.3, R * 0.5); ctx.stroke(); },
  // --- tambahan 28 tokoh baru ---
  chefHat(ctx, R) { ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.fillRect(-R * 0.72, -R * 0.95, R * 1.44, R * 0.38); ctx.strokeRect(-R * 0.72, -R * 0.95, R * 1.44, R * 0.38); [[-0.55, -1.18, 0.42], [0, -1.32, 0.5], [0.55, -1.18, 0.42]].forEach(([x, y, r]) => circle(ctx, x * R, y * R, r * R, '#FFFFFF', INK, 4.5)); },
  headMirror(ctx, R) { ctx.strokeStyle = '#37474F'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-R * 0.95, -R * 0.52); ctx.quadraticCurveTo(0, -R * 0.68, R * 0.95, -R * 0.52); ctx.stroke(); circle(ctx, 0, -R * 0.66, R * 0.24, '#CFD8DC', INK, 4); circle(ctx, 0, -R * 0.66, R * 0.07, '#37474F', null); },
  pilotCap(ctx, R) { ctx.fillStyle = '#1A2D54'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(-R * 0.9, -R * 0.58); ctx.lineTo(-R * 1.08, -R * 1.08); ctx.quadraticCurveTo(0, -R * 1.32, R * 1.08, -R * 1.08); ctx.lineTo(R * 0.9, -R * 0.58); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(0, -R * 0.56, R * 0.94, R * 0.16, 0, 0, Math.PI); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#F5C400'; ctx.fillRect(-R * 0.38, -R * 0.88, R * 0.76, R * 0.12); },
  aviator(ctx, R) { ctx.fillStyle = 'rgba(20,30,45,0.88)'; ctx.strokeStyle = '#D4AF37'; ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * R * 0.33, -R * 0.02, R * 0.24, R * 0.18, s * 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-R * 0.09, -R * 0.08); ctx.lineTo(R * 0.09, -R * 0.08); ctx.stroke(); },
  pirateHat(ctx, R) { ctx.fillStyle = '#211C1B'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(-R * 1.32, -R * 0.45); ctx.quadraticCurveTo(-R * 0.6, -R * 1.4, 0, -R * 1.25); ctx.quadraticCurveTo(R * 0.6, -R * 1.4, R * 1.32, -R * 0.45); ctx.quadraticCurveTo(0, -R * 0.68, -R * 1.32, -R * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke(); circle(ctx, 0, -R * 0.88, R * 0.16, '#F5F5F5', INK, 2.5); },
  eyepatch(ctx, R) { ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-R * 0.92, -R * 0.32); ctx.lineTo(R * 0.92, R * 0.12); ctx.stroke(); ell(ctx, -R * 0.32, -R * 0.05, R * 0.2, R * 0.17, 0, '#141414', INK, 3); },
  ninjaMask(ctx, R, d, P) { ctx.fillStyle = '#1E222B'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.ellipse(0, 0, R * 1.03, R * 0.99, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.roundRect(-R * 0.72, -R * 0.28, R * 1.44, R * 0.44, R * 0.18); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#D32F2F'; ctx.fillRect(-R * 0.96, -R * 0.56, R * 1.92, R * 0.18); ctx.strokeRect(-R * 0.96, -R * 0.56, R * 1.92, R * 0.18); const sw = Math.sin(P.hair) * 0.35; ctx.save(); ctx.translate(R * 0.92, -R * 0.48); ctx.rotate(0.45 + sw); ctx.fillStyle = '#D32F2F'; ctx.fillRect(0, -7, R * 0.65, 14); ctx.strokeRect(0, -7, R * 0.65, 14); ctx.restore(); },
  robotAntenna(ctx, R, d, P) { const sw = Math.sin(P.hair) * 0.2; ctx.save(); ctx.translate(0, -R * 0.9); ctx.rotate(sw); ctx.strokeStyle = '#546E7A'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -R * 0.55); ctx.stroke(); circle(ctx, 0, -R * 0.6, R * 0.16, '#00E5FF', INK, 4); ctx.restore(); },
  squareGlasses(ctx, R) { ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.fillStyle = 'rgba(210,240,255,0.28)'; ctx.fillRect(s * R * 0.32 - R * 0.22, -R * 0.22, R * 0.44, R * 0.32); ctx.strokeRect(s * R * 0.32 - R * 0.22, -R * 0.22, R * 0.44, R * 0.32); } ctx.beginPath(); ctx.moveTo(-R * 0.1, -R * 0.08); ctx.lineTo(R * 0.1, -R * 0.08); ctx.stroke(); },
  fireHelmet(ctx, R) { ctx.fillStyle = '#D32F2F'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, -R * 0.42, R * 1.05, R * 0.78, 0, Math.PI, 0); ctx.lineTo(R * 1.25, -R * 0.35); ctx.lineTo(-R * 1.25, -R * 0.35); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFD54F'; ctx.fillRect(-R * 0.2, -R * 0.98, R * 0.4, R * 0.42); ctx.strokeRect(-R * 0.2, -R * 0.98, R * 0.4, R * 0.42); },
  kuyangTail(ctx, R, d, P) { const sw = Math.sin(P.hair) * 14; ctx.strokeStyle = '#E53935'; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * R * 0.18, R * 0.75); ctx.quadraticCurveTo(i * R * 0.28 + sw, R * 1.5, i * R * 0.12 - sw * 0.6, R * (2.1 + (Math.abs(i) % 2) * 0.35)); ctx.stroke(); } circle(ctx, 0, R * 1.25, R * 0.26, 'rgba(255,82,82,0.75)', INK, 3); circle(ctx, -R * 0.22, R * 1.48, R * 0.16, 'rgba(64,196,255,0.75)', INK, 2.5); },
  butoHair(ctx, R) { ctx.fillStyle = '#1B2E1B'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); for (let i = 0; i <= 18; i++) { const a = Math.PI * 0.9 + (i / 18) * Math.PI * 1.2; const r = R * (1.06 + (i % 2) * 0.2); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.lineTo(R * 0.75, -R * 0.3); ctx.quadraticCurveTo(0, -R * 0.6, -R * 0.75, -R * 0.3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFFDE7'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * R * 0.22, R * 0.56); ctx.lineTo(s * R * 0.36, R * 0.52); ctx.lineTo(s * R * 0.3, R * 0.22); ctx.closePath(); ctx.fill(); ctx.stroke(); } },
  palasikAura(ctx, R, d, P) { const p = 0.85 + Math.sin(P.hair * 2) * 0.15; ctx.fillStyle = 'rgba(105,240,174,0.28)'; ctx.beginPath(); ctx.ellipse(0, R * 1.15, R * 0.75 * p, R * 0.85, 0, 0, Math.PI * 2); ctx.fill(); },
  javaneseCrown(ctx, R) { ctx.fillStyle = '#E5B82E'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-R * 0.88, -R * 0.52); ctx.quadraticCurveTo(-R * 0.72, -R * 1.15, -R * 0.35, -R * 0.95); ctx.lineTo(0, -R * 1.48); ctx.lineTo(R * 0.35, -R * 0.95); ctx.quadraticCurveTo(R * 0.72, -R * 1.15, R * 0.88, -R * 0.52); ctx.closePath(); ctx.fill(); ctx.stroke(); circle(ctx, 0, -R * 0.96, R * 0.11, '#00C853', INK, 2.5); },
  frankenBolts(ctx, R) { ctx.fillStyle = '#90A4AE'; ctx.strokeStyle = INK; ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.fillRect(s * R * 0.92 - (s < 0 ? 22 : 0), R * 0.55, 22, 16); ctx.strokeRect(s * R * 0.92 - (s < 0 ? 22 : 0), R * 0.55, 22, 16); } ctx.fillStyle = '#1B1B1B'; ctx.fillRect(-R * 0.92, -R * 1.0, R * 1.84, R * 0.36); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-R * 0.4, -R * 0.46); ctx.lineTo(R * 0.4, -R * 0.46); for (let i = -2; i <= 2; i++) { ctx.moveTo(i * R * 0.15, -R * 0.56); ctx.lineTo(i * R * 0.15, -R * 0.36); } ctx.stroke(); },
  vampLadyHair(ctx, R) { ctx.fillStyle = '#141418'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ell(ctx, 0, -R * 0.95, R * 0.72, R * 0.56, 0, '#141418', INK, 4); ctx.strokeStyle = '#ECEFF1'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, -R * 0.92, R * 0.48, Math.PI * 1.15, Math.PI * 1.72); ctx.stroke(); ACC.vampHair(ctx, R); },
  nunVeil(ctx, R) { ctx.fillStyle = '#121216'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-R * 1.15, R * 1.1); ctx.bezierCurveTo(-R * 1.25, -R * 1.45, R * 1.25, -R * 1.45, R * 1.15, R * 1.1); ctx.lineTo(R * 0.82, R * 0.85); ctx.bezierCurveTo(R * 0.9, -R * 0.85, -R * 0.9, -R * 0.85, -R * 0.82, R * 0.85); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#F5F5F5'; ctx.fillRect(-R * 0.82, -R * 0.72, R * 1.64, R * 0.22); ctx.strokeRect(-R * 0.82, -R * 0.72, R * 1.64, R * 0.22); },
  plagueMask(ctx, R) { ctx.fillStyle = '#1A1A1E'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.ellipse(0, -R * 0.65, R * 1.42, R * 0.22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillRect(-R * 0.74, -R * 1.22, R * 1.48, R * 0.58); ctx.strokeRect(-R * 0.74, -R * 1.22, R * 1.48, R * 0.58); ctx.fillStyle = '#ECE5D8'; ctx.beginPath(); ctx.ellipse(0, R * 0.05, R * 0.78, R * 0.72, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(R * 0.2, -R * 0.05); ctx.quadraticCurveTo(R * 1.1, R * 0.1, R * 1.38, R * 0.42); ctx.quadraticCurveTo(R * 0.7, R * 0.55, 0, R * 0.35); ctx.closePath(); ctx.fill(); ctx.stroke(); for (const s of [-1, 1]) circle(ctx, s * R * 0.28, -R * 0.12, R * 0.16, '#263238', '#B8933B', 4); },
  scarecrowHat(ctx, R) { ctx.fillStyle = '#C9A255'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.ellipse(0, -R * 0.6, R * 1.45, R * 0.24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-R * 0.78, -R * 0.62); ctx.lineTo(-R * 0.52, -R * 1.35); ctx.lineTo(R * 0.52, -R * 1.35); ctx.lineTo(R * 0.78, -R * 0.62); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#3E2723'; ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * R * 0.22, -R * 0.16); ctx.lineTo(s * R * 0.44, R * 0.06); ctx.moveTo(s * R * 0.44, -R * 0.16); ctx.lineTo(s * R * 0.22, R * 0.06); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-R * 0.34, R * 0.42); ctx.quadraticCurveTo(0, R * 0.58, R * 0.34, R * 0.42); ctx.stroke(); },
  hackerGlasses(ctx, R) { ctx.fillStyle = '#0D1F14'; ctx.strokeStyle = '#00E676'; ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.fillRect(s * R * 0.32 - R * 0.24, -R * 0.2, R * 0.48, R * 0.28); ctx.strokeRect(s * R * 0.32 - R * 0.24, -R * 0.2, R * 0.48, R * 0.28); } ctx.beginPath(); ctx.moveTo(-R * 0.08, -R * 0.08); ctx.lineTo(R * 0.08, -R * 0.08); ctx.stroke(); },
  guardCap(ctx, R) { ACC.capRed(ctx, R, { capColor: '#1B355C' }); ctx.fillStyle = '#CFD8DC'; ctx.fillRect(-R * 0.22, -R * 0.82, R * 0.44, R * 0.14); },
  hazmatHelmet(ctx, R) { ctx.fillStyle = '#FBC02D'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 0, R * 1.12, R * 1.08, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(128,222,234,0.45)'; ctx.beginPath(); ctx.roundRect(-R * 0.76, -R * 0.48, R * 1.52, R * 0.88, R * 0.34); ctx.fill(); ctx.stroke(); },
  cowboyHat(ctx, R) { ctx.fillStyle = '#795548'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-R * 1.4, -R * 0.68); ctx.quadraticCurveTo(0, -R * 0.36, R * 1.4, -R * 0.68); ctx.quadraticCurveTo(0, -R * 0.56, -R * 1.4, -R * 0.68); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-R * 0.78, -R * 0.56); ctx.lineTo(-R * 0.62, -R * 1.24); ctx.quadraticCurveTo(0, -R * 1.05, R * 0.62, -R * 1.24); ctx.lineTo(R * 0.78, -R * 0.56); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#3E2723'; ctx.fillRect(-R * 0.76, -R * 0.74, R * 1.52, R * 0.15); },
  mustache(ctx, R) { ctx.fillStyle = '#4E342E'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, R * 0.25); ctx.quadraticCurveTo(-R * 0.28, R * 0.15, -R * 0.42, R * 0.36); ctx.quadraticCurveTo(-R * 0.18, R * 0.38, 0, R * 0.31); ctx.quadraticCurveTo(R * 0.18, R * 0.38, R * 0.42, R * 0.36); ctx.quadraticCurveTo(R * 0.28, R * 0.15, 0, R * 0.25); ctx.fill(); ctx.stroke(); },
  flatCap(ctx, R) { ctx.fillStyle = '#4E5B64'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.ellipse(R * 0.08, -R * 0.62, R * 1.08, R * 0.34, -0.08, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2B343B'; ctx.beginPath(); ctx.ellipse(R * 0.45, -R * 0.54, R * 0.68, R * 0.13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); },
  // --- aksesori tambahan Horor Indonesia ---
  pocongHitamTie(ctx, R, d, P) { ctx.beginPath(); ctx.ellipse(0, 0, R * 1.08, R * 1.04, 0, 0, Math.PI * 2); ctx.fillStyle = '#222428'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.save(); ctx.beginPath(); ctx.ellipse(0, R * 0.05, R * 0.78, R * 0.72, 0, 0, Math.PI * 2); ctx.fillStyle = d.skin || '#3A3D3E'; ctx.fill(); ctx.stroke(); ctx.restore(); const sw = Math.sin(P.hair) * 0.3; ctx.save(); ctx.translate(0, -R * 1.02); ctx.rotate(sw); ctx.beginPath(); ctx.moveTo(-R * 0.18, 0); ctx.quadraticCurveTo(-R * 0.35, -R * 0.4, -R * 0.1, -R * 0.45); ctx.lineTo(0, -R * 0.05); ctx.lineTo(R * 0.1, -R * 0.45); ctx.quadraticCurveTo(R * 0.35, -R * 0.4, R * 0.18, 0); ctx.closePath(); ctx.fillStyle = '#222428'; ctx.fill(); ctx.stroke(); ctx.restore(); },
  redAuraBack(ctx, R, d, P) { const p = 0.9 + Math.sin(P.hair * 2) * 0.12; ctx.fillStyle = 'rgba(213,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(0, R * 0.8, R * 1.45 * p, R * 2.1, 0, 0, Math.PI * 2); ctx.fill(); ACC.longBlackBack(ctx, R, d, P); },
  penariCrown(ctx, R, d, P) { ACC.javaneseCrown(ctx, R); const sw = Math.sin(P.hair) * 10; ctx.strokeStyle = '#FFFDE7'; ctx.lineWidth = 6; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(R * 0.85, -R * 0.3); ctx.quadraticCurveTo(R * 1.05 + sw, R * 0.6, R * 0.85 + sw, R * 1.4); ctx.stroke(); ctx.setLineDash([]); },
  kerudungLusuh(ctx, R, d, P) { const sw = Math.sin(P.hair) * 8; ctx.fillStyle = '#242226'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-R * 1.15, R * 1.05); ctx.bezierCurveTo(-R * 1.25, -R * 1.38, R * 1.25, -R * 1.38, R * 1.15, R * 1.05); ctx.lineTo(R * 0.82 + sw * 0.3, R * 0.85); ctx.bezierCurveTo(R * 0.9, -R * 0.82, -R * 0.9, -R * 0.82, -R * 0.82, R * 0.85); ctx.closePath(); ctx.fill(); ctx.stroke(); },
  bunianVeil(ctx, R, d, P) { const sw = Math.sin(P.hair) * 12; ctx.fillStyle = 'rgba(235,248,255,0.72)'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-R * 1.05, R * 1.1); ctx.bezierCurveTo(-R * 1.25, -R * 1.35, R * 1.25, -R * 1.35, R * 1.05, R * 1.1); ctx.lineTo(R * 0.82 + sw, R * 2.1); ctx.lineTo(-R * 0.82 + sw, R * 2.1); ctx.closePath(); ctx.fill(); ctx.stroke(); },
  boarEars(ctx, R) { ctx.fillStyle = '#3B2822'; ctx.strokeStyle = INK; ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * R * 0.45, -R * 0.78); ctx.lineTo(s * R * 0.98, -R * 1.25); ctx.lineTo(s * R * 0.92, -R * 0.42); ctx.closePath(); ctx.fill(); ctx.stroke(); } ell(ctx, 0, R * 0.22, R * 0.28, R * 0.18, 0, '#6D4C41', INK, 4); circle(ctx, -R * 0.1, R * 0.22, R * 0.05, '#1A1A1A', null); circle(ctx, R * 0.1, R * 0.22, R * 0.05, '#1A1A1A', null); ctx.fillStyle = '#FFFDE7'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * R * 0.24, R * 0.36); ctx.lineTo(s * R * 0.38, R * 0.16); ctx.lineTo(s * R * 0.34, R * 0.44); ctx.closePath(); ctx.fill(); ctx.stroke(); } },
  snakeCrown(ctx, R, d, P) { ctx.fillStyle = '#D4AF37'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-R * 0.7, -R * 0.62); ctx.lineTo(-R * 0.4, -R * 1.18); ctx.lineTo(0, -R * 0.86); ctx.lineTo(R * 0.4, -R * 1.18); ctx.lineTo(R * 0.7, -R * 0.62); ctx.closePath(); ctx.fill(); ctx.stroke(); const sw = Math.sin(P.hair * 2) * 5; ctx.strokeStyle = '#E53935'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, R * 0.48); ctx.lineTo(sw, R * 0.85); ctx.moveTo(sw, R * 0.85); ctx.lineTo(sw - 9, R * 1.02); ctx.moveTo(sw, R * 0.85); ctx.lineTo(sw + 9, R * 1.02); ctx.stroke(); },
  blangkon(ctx, R) { ctx.fillStyle = '#5D4037'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.ellipse(0, -R * 0.46, R * 1.02, R * 0.56, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#D4AF37'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-R * 0.92, -R * 0.52); ctx.quadraticCurveTo(0, -R * 0.74, R * 0.92, -R * 0.52); ctx.stroke(); circle(ctx, R * 0.88, -R * 0.42, R * 0.2, '#4E342E', INK, 4); },
  capingShadow(ctx, R) { ctx.fillStyle = '#9C7C48'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-R * 1.65, -R * 0.35); ctx.lineTo(0, -R * 1.38); ctx.lineTo(R * 1.65, -R * 0.35); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(0,0,0,0.82)'; ctx.beginPath(); ctx.ellipse(0, R * 0.08, R * 0.88, R * 0.72, 0, 0, Math.PI * 2); ctx.fill(); for (const s of [-1, 1]) circle(ctx, s * R * 0.28, R * 0.02, R * 0.06, '#FFE082', null); },
  melatiBride(ctx, R, d, P) { ctx.fillStyle = '#121216'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ell(ctx, 0, -R * 0.98, R * 0.65, R * 0.46, 0, '#121216', INK, 4); ACC.longBlackFront(ctx, R, d, P); const sw = Math.sin(P.hair) * 8; ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#B0BEC5'; ctx.lineWidth = 2; for (let i = 0; i < 7; i++) circle(ctx, R * 0.85 + sw * (i * 0.14), -R * 0.4 + i * R * 0.28, R * 0.11, '#FFFFFF', '#90A4AE', 2); },
  headlamp(ctx, R) { ctx.fillStyle = '#263238'; ctx.fillRect(-R * 0.96, -R * 0.62, R * 1.92, R * 0.16); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-R * 0.96, -R * 0.62, R * 1.92, R * 0.16); ctx.fillStyle = 'rgba(255,248,196,0.22)'; ctx.beginPath(); ctx.moveTo(0, -R * 0.54); ctx.lineTo(-R * 0.9, -R * 1.9); ctx.lineTo(R * 0.9, -R * 1.9); ctx.closePath(); ctx.fill(); circle(ctx, 0, -R * 0.54, R * 0.18, '#FFF9C4', INK, 3.5); },
  // --- aksesori lokal Indonesia & stiman ---
  helmetOjol(ctx, R) { ctx.fillStyle = '#00C853'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, -R * 0.38, R * 1.08, R * 0.78, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1B1E22'; ctx.fillRect(-R * 1.06, -R * 0.48, R * 2.12, R * 0.16); ctx.fillStyle = 'rgba(20,30,40,0.45)'; ctx.beginPath(); ctx.roundRect(-R * 0.85, -R * 0.36, R * 1.7, R * 0.32, 10); ctx.fill(); ctx.stroke(); },
  hijab(ctx, R, d) { const c = d.hijabColor || '#26A69A'; ctx.fillStyle = c; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, R * 0.08, R * 1.12, R * 1.14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = d.skin || '#FFFFFF'; ctx.beginPath(); ctx.ellipse(0, R * 0.05, R * 0.82, R * 0.78, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); },
  sanggulIbu(ctx, R) { circle(ctx, 0, -R * 1.02, R * 0.42, '#2B1F1B', INK, 4.5); ACC.brownHair(ctx, R); },
  ponytail(ctx, R, d, P) { const sw = Math.sin(P.hair) * 10; ctx.fillStyle = d.hairColor || '#3E2723'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(R * 0.72, -R * 0.55); ctx.quadraticCurveTo(R * 1.45 + sw, -R * 0.3, R * 1.25 + sw, R * 0.65); ctx.quadraticCurveTo(R * 0.85 + sw, R * 0.25, R * 0.72, -R * 0.55); ctx.fill(); ctx.stroke(); ACC.brownHair(ctx, R); },
  eyeBags(ctx, R) { ctx.strokeStyle = '#546E7A'; ctx.lineWidth = 3; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * R * 0.32, R * 0.08, R * 0.14, 0.2, Math.PI - 0.2); ctx.stroke(); } },
  gamerHeadset(ctx, R) { ctx.strokeStyle = '#1E242E'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, -R * 0.05, R * 1.06, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); for (const s of [-1, 1]) { ell(ctx, s * R * 1.02, 0, R * 0.16, R * 0.26, 0, '#263238', '#00E5FF', 4); } },
  capBackwards(ctx, R, d) { const c = d.capColor || '#37474F'; ctx.beginPath(); ctx.ellipse(0, -R * 0.45, R * 0.95, R * 0.62, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.beginPath(); ctx.ellipse(-R * 0.62, -R * 0.45, R * 0.52, R * 0.12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); },
  // --- aksesori horor & thriller luar menyeramkan ---
  wendigoSkull(ctx, R) { ctx.strokeStyle = '#3E2E26'; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * R * 0.35, -R * 0.82); ctx.quadraticCurveTo(s * R * 0.95, -R * 1.55, s * R * 1.35, -R * 1.95); ctx.moveTo(s * R * 0.78, -R * 1.25); ctx.lineTo(s * R * 0.55, -R * 1.78); ctx.moveTo(s * R * 1.05, -R * 1.55); ctx.lineTo(s * R * 1.48, -R * 1.55); ctx.stroke(); } ctx.fillStyle = '#E6E0D0'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.ellipse(0, 0, R * 0.82, R * 1.02, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); for (const s of [-1, 1]) { ell(ctx, s * R * 0.3, -R * 0.1, R * 0.19, R * 0.23, 0, '#0B0B0D', null); circle(ctx, s * R * 0.3, -R * 0.1, R * 0.055, '#00E5FF', null); } },
  multiEyes(ctx, R) { ctx.fillStyle = '#0A0A0D'; ctx.strokeStyle = '#2B2B35'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, R * 1.02, R * 0.98, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); [[-0.42, -0.32, 0.12], [0.38, -0.35, 0.14], [0, -0.1, 0.17], [-0.46, 0.18, 0.1], [0.44, 0.16, 0.12], [-0.14, 0.36, 0.1], [0.18, 0.34, 0.09]].forEach(([x, y, r]) => { circle(ctx, x * R, y * R, r * R, '#FFFFFF', '#000', 2); circle(ctx, x * R, y * R, r * R * 0.42, '#D50000', null); }); },
  gargoyleHorns(ctx, R) { ctx.fillStyle = '#4B5056'; ctx.strokeStyle = INK; ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * R * 0.45, -R * 0.72); ctx.quadraticCurveTo(s * R * 1.15, -R * 1.25, s * R * 0.85, -R * 1.55); ctx.quadraticCurveTo(s * R * 0.65, -R * 1.08, s * R * 0.2, -R * 0.88); ctx.closePath(); ctx.fill(); ctx.stroke(); } },
  gargoyleWings(ctx, R) { ctx.fillStyle = '#42474E'; ctx.strokeStyle = INK; ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * R * 0.4, R * 1.0); ctx.lineTo(s * R * 2.1, R * 0.1); ctx.lineTo(s * R * 1.9, R * 1.55); ctx.quadraticCurveTo(s * R * 1.3, R * 1.2, s * R * 0.45, R * 1.6); ctx.closePath(); ctx.fill(); ctx.stroke(); } },
  dummyJaw(ctx, R) { ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-R * 0.34, R * 0.38); ctx.lineTo(-R * 0.3, R * 0.9); ctx.moveTo(R * 0.34, R * 0.38); ctx.lineTo(R * 0.3, R * 0.9); ctx.stroke(); ACC.slick(ctx, R); },
  seaCaptainHat(ctx, R) { ctx.fillStyle = '#1E352F'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.ellipse(0, -R * 0.56, R * 1.15, R * 0.22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-R * 0.85, -R * 0.58); ctx.lineTo(-R * 1.0, -R * 1.12); ctx.quadraticCurveTo(0, -R * 1.32, R * 1.0, -R * 1.12); ctx.lineTo(R * 0.85, -R * 0.58); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#69F0AE'; circle(ctx, 0, -R * 0.88, R * 0.14, '#69F0AE', INK, 2); },
  creepySmile(ctx, R) { ctx.fillStyle = '#09090C'; ctx.strokeStyle = '#2B2B34'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.96, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); for (const s of [-1, 1]) { circle(ctx, s * R * 0.34, -R * 0.16, R * 0.17, '#FFFFFF', '#000', 2); circle(ctx, s * R * 0.34, -R * 0.16, R * 0.04, '#000', null); } ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-R * 0.68, R * 0.14); ctx.quadraticCurveTo(0, R * 0.88, R * 0.68, R * 0.14); ctx.quadraticCurveTo(0, R * 0.42, -R * 0.68, R * 0.14); ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 2.5; for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * R * 0.14, R * 0.22); ctx.lineTo(i * R * 0.14, R * 0.58 - Math.abs(i) * R * 0.06); ctx.stroke(); } },
  krampusHorns(ctx, R) { ctx.fillStyle = '#2A1D19'; ctx.strokeStyle = INK; ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * R * 0.35, -R * 0.85); ctx.bezierCurveTo(s * R * 1.15, -R * 1.55, s * R * 1.55, -R * 0.9, s * R * 1.25, -R * 0.35); ctx.bezierCurveTo(s * R * 1.15, -R * 0.85, s * R * 0.78, -R * 1.12, s * R * 0.2, -R * 0.92); ctx.closePath(); ctx.fill(); ctx.stroke(); } },
  crackedMask(ctx, R) { ctx.fillStyle = '#F2EFE9'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, R * 0.94, R * 0.94, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); for (const s of [-1, 1]) ell(ctx, s * R * 0.32, -R * 0.1, R * 0.15, R * 0.11, s * -0.15, '#111', null); ctx.strokeStyle = '#111'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(R * 0.35, -R * 0.86); ctx.lineTo(R * 0.12, -R * 0.28); ctx.lineTo(R * 0.28, R * 0.16); ctx.lineTo(R * 0.02, R * 0.72); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-R * 0.35, R * 0.36); ctx.quadraticCurveTo(0, R * 0.62, R * 0.38, R * 0.32); ctx.stroke(); },
  sackMask(ctx, R) { ctx.fillStyle = '#B89B6E'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 0, R * 0.98, R * 1.04, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); for (const s of [-1, 1]) ell(ctx, s * R * 0.3, -R * 0.08, R * 0.16, R * 0.13, 0, '#0E0E10', null); ctx.strokeStyle = '#2B1F14'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-R * 0.35, R * 0.42); ctx.lineTo(R * 0.35, R * 0.42); for (let i = -2; i <= 2; i++) { ctx.moveTo(i * R * 0.14, R * 0.32); ctx.lineTo(i * R * 0.14, R * 0.52); } ctx.stroke(); },
  tacticalHelmet(ctx, R) { ctx.fillStyle = '#1F242B'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, -R * 0.35, R * 1.08, R * 0.82, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FF1744'; ctx.beginPath(); ctx.roundRect(-R * 0.72, -R * 0.26, R * 1.44, R * 0.34, 10); ctx.fill(); ctx.stroke(); },
  brideVeilBack(ctx, R, d, P) { const sw = Math.sin(P.hair) * 14; ctx.fillStyle = 'rgba(230,240,250,0.65)'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-R * 0.95, -R * 0.4); ctx.bezierCurveTo(-R * 1.35, -R * 1.4, R * 1.35, -R * 1.4, R * 0.95, -R * 0.4); ctx.lineTo(R * 1.25 + sw, R * 2.5); ctx.lineTo(-R * 1.25 + sw, R * 2.5); ctx.closePath(); ctx.fill(); ctx.stroke(); },
};

// ---------- item yang dipegang (koordinat tangan, sumbu +y = arah lengan) ----------
export const ITEM = {
  hammer(ctx) { ctx.fillStyle = '#8D6E63'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(-4, -50, 8, 70); ctx.strokeRect(-4, -50, 8, 70); ctx.fillStyle = '#90A4AE'; ctx.fillRect(-22, -64, 44, 18); ctx.strokeRect(-22, -64, 44, 18); },
  keris(ctx) { ctx.fillStyle = '#5D4037'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(-5, -6, 10, 22); ctx.strokeRect(-5, -6, 10, 22); ctx.fillStyle = '#B0BEC5'; ctx.beginPath(); ctx.moveTo(-4, -6); for (let i = 0; i < 5; i++) ctx.lineTo((i % 2 ? 5 : -5), -16 - i * 12); ctx.lineTo(0, -80); for (let i = 4; i >= 0; i--) ctx.lineTo((i % 2 ? 9 : 1), -16 - i * 12); ctx.lineTo(4, -6); ctx.fill(); ctx.stroke(); },
  scythe(ctx) { ctx.strokeStyle = '#4E342E'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 60); ctx.lineTo(0, -150); ctx.stroke(); ctx.fillStyle = '#CFD8DC'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -150); ctx.quadraticCurveTo(-70, -165, -110, -110); ctx.quadraticCurveTo(-60, -140, 0, -132); ctx.closePath(); ctx.fill(); ctx.stroke(); },
  cross(ctx) { ctx.fillStyle = '#D4AF37'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(-5, -60, 10, 70); ctx.strokeRect(-5, -60, 10, 70); ctx.fillRect(-20, -45, 40, 10); ctx.strokeRect(-20, -45, 40, 10); },
  flashlight(ctx) { ctx.fillStyle = 'rgba(255,240,170,0.25)'; ctx.beginPath(); ctx.moveTo(-8, -30); ctx.lineTo(-60, -200); ctx.lineTo(60, -200); ctx.lineTo(8, -30); ctx.fill(); ctx.fillStyle = '#37474F'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(-6, -30, 12, 40); ctx.strokeRect(-6, -30, 12, 40); ctx.fillStyle = '#FFF59D'; ctx.fillRect(-9, -36, 18, 8); },
  camera(ctx) { ctx.fillStyle = '#263238'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(-22, -30, 44, 30); ctx.strokeRect(-22, -30, 44, 30); circle(ctx, 0, -15, 10, '#90CAF9', INK, 3); },
  broom(ctx) { ctx.strokeStyle = '#6D4C41'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 60); ctx.lineTo(0, -110); ctx.stroke(); ctx.fillStyle = '#C8A15A'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-6, -110); ctx.lineTo(-24, -170); ctx.lineTo(24, -170); ctx.lineTo(6, -110); ctx.closePath(); ctx.fill(); ctx.stroke(); },
  notebook(ctx) { ctx.fillStyle = '#FFF8E1'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(-18, -40, 36, 44); ctx.strokeRect(-18, -40, 36, 44); ctx.strokeStyle = '#90A4AE'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-12, -30 + i * 9); ctx.lineTo(12, -30 + i * 9); ctx.stroke(); } },
  knife(ctx) { ctx.fillStyle = '#222'; ctx.fillRect(-4, -4, 8, 22); ctx.fillStyle = '#CFD8DC'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-4, -4); ctx.lineTo(-4, -60); ctx.lineTo(6, -46); ctx.lineTo(4, -4); ctx.fill(); ctx.stroke(); },
  syringe(ctx) { ctx.fillStyle = 'rgba(180,255,180,0.7)'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.fillRect(-6, -40, 12, 36); ctx.strokeRect(-6, -40, 12, 36); ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(0, -62); ctx.stroke(); },
  incense(ctx) { ctx.strokeStyle = '#6D4C41'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -50); ctx.stroke(); circle(ctx, 0, -52, 3, '#FF7043', null); },
  pistolBadge(ctx) { ctx.fillStyle = '#E8C547'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.fillRect(-14, -26, 28, 22); ctx.strokeRect(-14, -26, 28, 22); },
  lantern(ctx) { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -14); ctx.stroke(); ctx.fillStyle = 'rgba(255,200,90,0.9)'; ctx.fillRect(-12, -42, 24, 28); ctx.strokeRect(-12, -42, 24, 28); },
  spatula(ctx) { ctx.fillStyle = '#6D4C41'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(-4, -36, 8, 52); ctx.strokeRect(-4, -36, 8, 52); ctx.fillStyle = '#CFD8DC'; ctx.fillRect(-16, -68, 32, 34); ctx.strokeRect(-16, -68, 32, 34); },
  cutlass(ctx) { ctx.fillStyle = '#D4AF37'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(-14, -8, 28, 8); ctx.strokeRect(-14, -8, 28, 8); ctx.fillStyle = '#ECEFF1'; ctx.beginPath(); ctx.moveTo(-5, -8); ctx.quadraticCurveTo(-18, -55, 6, -92); ctx.quadraticCurveTo(14, -52, 6, -8); ctx.closePath(); ctx.fill(); ctx.stroke(); },
  shuriken(ctx) { ctx.fillStyle = '#90A4AE'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 7 : 22; if (i === 0) ctx.moveTo(Math.cos(a) * r, -24 + Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, -24 + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); circle(ctx, 0, -24, 4, '#263238', null); },
  ruler(ctx) { ctx.fillStyle = '#FFCA28'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.fillRect(-7, -76, 14, 88); ctx.strokeRect(-7, -76, 14, 88); for (let y = -68; y < 8; y += 10) { ctx.beginPath(); ctx.moveTo(-7, y); ctx.lineTo(0, y); ctx.stroke(); } },
  fireAxe(ctx) { ctx.fillStyle = '#8D6E63'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(-4, -66, 8, 86); ctx.strokeRect(-4, -66, 8, 86); ctx.fillStyle = '#D32F2F'; ctx.beginPath(); ctx.moveTo(-4, -74); ctx.lineTo(-28, -82); ctx.quadraticCurveTo(-34, -60, -24, -44); ctx.lineTo(18, -56); ctx.lineTo(18, -68); ctx.closePath(); ctx.fill(); ctx.stroke(); },
  kentongan(ctx) { ctx.fillStyle = '#8D6E48'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(-12, -62, 24, 54, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2B1B10'; ctx.fillRect(-3, -50, 6, 30); },
  plagueCane(ctx) { ctx.strokeStyle = '#212121'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 65); ctx.lineTo(0, -105); ctx.stroke(); circle(ctx, 0, -110, 11, '#E8C547', INK, 3); },
  laptop(ctx) { ctx.fillStyle = '#37474F'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(-26, -42, 52, 34); ctx.strokeRect(-26, -42, 52, 34); ctx.fillStyle = '#00E676'; ctx.fillRect(-20, -36, 40, 22); },
  walkie(ctx) { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(6, -34); ctx.lineTo(6, -64); ctx.stroke(); ctx.fillStyle = '#263238'; ctx.fillRect(-12, -34, 24, 42); ctx.strokeRect(-12, -34, 24, 42); ctx.fillStyle = '#69F0AE'; ctx.fillRect(-7, -28, 14, 10); },
  heldHead(ctx) { circle(ctx, 0, -34, 34, '#E8EDE8', INK, 4); circle(ctx, -11, -38, 4, '#111', null); circle(ctx, 11, -38, 4, '#111', null); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-10, -20); ctx.lineTo(10, -20); ctx.stroke(); },
  gayung(ctx) { ctx.fillStyle = '#C62828'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(-4, -22, 8, 36); ctx.strokeRect(-4, -22, 8, 36); ctx.beginPath(); ctx.roundRect(-22, -56, 44, 36, 8); ctx.fill(); ctx.stroke(); },
  tikar(ctx) { ctx.fillStyle = '#C5A568'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(-12, -88, 24, 96, 8); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#6D4C2F'; for (let y = -74; y < 0; y += 22) { ctx.beginPath(); ctx.moveTo(-12, y); ctx.lineTo(12, y); ctx.stroke(); } },
  lilinMerah(ctx) { ctx.fillStyle = '#D32F2F'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(-7, -44, 14, 48); ctx.strokeRect(-7, -44, 14, 48); ctx.fillStyle = '#FFCA28'; ctx.beginPath(); ctx.ellipse(0, -56, 7, 13, 0, 0, Math.PI * 2); ctx.fill(); },
  tongkatKayu(ctx) { ctx.strokeStyle = '#5D4037'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 68); ctx.lineTo(0, -105); ctx.stroke(); },
  paketBox(ctx) { ctx.fillStyle = '#C89B62'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.fillRect(-26, -48, 52, 44); ctx.strokeRect(-26, -48, 52, 44); ctx.fillStyle = '#E5C697'; ctx.fillRect(-26, -30, 52, 9); },
  smartphone(ctx) { ctx.fillStyle = '#1E242B'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(-12, -38, 24, 42, 5); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#40C4FF'; ctx.fillRect(-8, -32, 16, 28); },
  mangkuk(ctx) { ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -24, 22, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#D32F2F'; ctx.beginPath(); ctx.moveTo(-14, -14); ctx.lineTo(14, -14); ctx.stroke(); },
  wrench(ctx) { ctx.fillStyle = '#90A4AE'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(-5, -56, 10, 68); ctx.strokeRect(-5, -56, 10, 68); ctx.beginPath(); ctx.arc(0, -60, 15, 0.5, Math.PI * 2 - 0.5); ctx.fill(); ctx.stroke(); },
  baton(ctx) { ctx.fillStyle = '#1E2228'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(-6, -68, 12, 74, 5); ctx.fill(); ctx.stroke(); },
  scanner(ctx) { ctx.fillStyle = '#37474F'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(-16, -44, 32, 46); ctx.strokeRect(-16, -44, 32, 46); ctx.fillStyle = '#00E676'; ctx.fillRect(-10, -38, 20, 18); },
  ghostLantern(ctx) { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -14); ctx.stroke(); ctx.fillStyle = '#69F0AE'; ctx.fillRect(-13, -44, 26, 30); ctx.strokeRect(-13, -44, 26, 30); },
  clipboard(ctx) { ctx.fillStyle = '#8D6E48'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(-18, -46, 36, 48); ctx.strokeRect(-18, -46, 36, 48); ctx.fillStyle = '#FFF'; ctx.fillRect(-13, -38, 26, 34); },
};
