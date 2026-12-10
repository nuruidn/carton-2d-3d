// world/caption.js — Auto-Caption overlay sesuai standar SKILL.md (1–2 kata, putih stroke hitam tebal, pop-in)
export function drawCaption(ctx, w, h, cues, t, opts = {}) {
  const active = cues.find((c) => t >= c.start && t < c.end);
  if (!active || !active.text) return;

  const dt = t - active.start;
  const popDur = opts.popDur ?? 0.1;
  const k = Math.min(1, dt / popDur);
  // easeOutBack: 0.85 -> 1.0
  const c1 = 1.70158, c3 = c1 + 1;
  const eased = 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
  const scale = 0.85 + 0.15 * eased;

  const fontSize = opts.fontSize ?? Math.round(w * 0.068); // ~73px pada 1080x1920
  const yPos = opts.y ?? Math.round(h * 0.705);            // ~1354px pada 1080x1920 (aman dari safezone bawah)
  const fontFamily = opts.fontFamily || '"Montserrat", "Arial Black", "Segoe UI", sans-serif';

  ctx.save();
  ctx.translate(w * 0.5, yPos);
  ctx.scale(scale, scale);
  ctx.font = `900 ${fontSize}px ${fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;

  // drop shadow lembut di belakang stroke
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;

  // stroke hitam tebal di belakang isi teks (setara paint-order: stroke)
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = Math.max(10, Math.round(fontSize * 0.18));
  ctx.strokeText(active.text, 0, 0);

  // isi putih murni tanpa shadow ganda
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(active.text, 0, 0);
  ctx.restore();
}
