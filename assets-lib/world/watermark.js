// world/watermark.js — Watermark nama channel (opsional) di atas video.
// Dipakai engine/player.html (render) dan dashboard (pratinjau), jadi tampilan keduanya identik.
// spec.watermark = { text: "@namachannel", position: "top-left", size: "md", opacity: 0.8, style: "pill" }
// text kosong / tidak ada = tanpa watermark.

export const WM_POSITIONS = {
  'top-left': 'Kiri atas', 'top-center': 'Tengah atas', 'top-right': 'Kanan atas',
  'bottom-left': 'Kiri bawah', 'bottom-center': 'Tengah bawah', center: 'Tengah (transparan)',
};
export const WM_SIZES = { sm: 'Kecil', md: 'Sedang', lg: 'Besar' };

export function drawWatermark(ctx, w, h, wm) {
  const text = (wm?.text || '').trim();
  if (!text) return;
  const vertical = h > w;
  const pos = wm.position || 'top-left';
  const opacity = Math.max(0.1, Math.min(1, Number(wm.opacity ?? 0.8)));
  const base = vertical ? w : h; // ukuran relatif sisi pendek
  const fs = Math.round(base * ({ sm: 0.03, md: 0.038, lg: 0.05 }[wm.size] || 0.038) * (pos === 'center' ? 1.9 : 1));
  const style = wm.style || 'pill';

  ctx.save();
  ctx.font = `800 ${fs}px "Montserrat", "Arial Black", "Segoe UI", sans-serif`;
  ctx.textBaseline = 'middle';
  const tw = ctx.measureText(text).width;
  const padX = fs * 0.6, padY = fs * 0.42;
  const bw = tw + padX * 2, bh = fs + padY * 2;

  // Zona aman: atas di bawah status bar, bawah DI ATAS area tombol/judul Shorts & Reels (±22% bawah)
  const mx = w * 0.045;
  const yTop = h * (vertical ? 0.055 : 0.06);
  const yBot = h * (vertical ? 0.76 : 0.88) - bh;
  let x, y;
  if (pos.startsWith('top')) y = yTop; else if (pos.startsWith('bottom')) y = yBot; else y = (h - bh) / 2;
  if (pos.endsWith('left')) x = mx; else if (pos.endsWith('right')) x = w - mx - bw; else x = (w - bw) / 2;

  ctx.globalAlpha = pos === 'center' ? Math.min(opacity, 0.35) : opacity;
  if (style === 'pill' && pos !== 'center') {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.roundRect(x, y, bw, bh, bh / 2); ctx.fill();
  }
  ctx.textAlign = 'left';
  ctx.lineJoin = 'round';
  ctx.lineWidth = fs * 0.14;
  ctx.strokeStyle = 'rgba(0,0,0,0.75)';
  if (style !== 'pill' || pos === 'center') ctx.strokeText(text, x + padX, y + bh / 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, x + padX, y + bh / 2);
  ctx.restore();
}
