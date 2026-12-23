/* The drawings under the planner: other tables in the same room, and the plan sheet. Both follow whatever is on screen above. */
import { drawPlan } from './plan.js';
import { THICK } from './model3d.js';
const A = window.TableSizer, $ = (s) => document.querySelector(s);
/** Fits a room into a box and draws it. Returns pixels per inch. */
function fit(c, a, x, y, w, h, color = true) {
  const k = Math.min(w / (a.S.l + THICK * 2), h / (a.S.w + THICK * 2)), cx = x + w / 2, cy = y + h / 2;
  drawPlan(c, a, (X, Z) => [cx + X * k, cy + Z * k], k, color, later); return k;
}
function options() {
  document.querySelectorAll('#options [data-opt]').forEach((b) => {
    const o = A.R.options[+b.dataset.opt], cv = b.querySelector('canvas'); if (!o || !cv) return;
    const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); const now = o.shape === A.S.sh; fit(c, now ? { S: A.S, R: A.R, size: A.size, quiet: true } : A.alt(o), 24, 24, cv.width - 48, cv.height - 48);
    b.setAttribute('aria-pressed', String(now));
  });
}
function sheet() {
  const cv = $('#sheet'); if (!cv) return; const c = cv.getContext('2d'), W = cv.width, H = cv.height, S = A.S, R = A.R, ink = '#252522', soft = '#66635b';
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.strokeStyle = ink; c.lineWidth = 2; c.strokeRect(36, 36, W - 72, H - 72);
  const side = 1000; c.beginPath(); c.moveTo(side, 36); c.lineTo(side, H - 36); c.stroke();
  const k = fit(c, { S, R, size: A.size, quiet: true }, 92, 92, side - 148, H - 240, true);
  const t = (s, x, y, z, col = ink, w = 400) => { c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = `${w} ${z}px Geist, Arial, sans-serif`; c.fillText(s, x, y); };
  let y = 96; t(S.name || 'Conference room', side + 32, y, 30, ink, 500); y += 62;
  for (const [n, v] of [['Room', `${A.fmt(S.l)} × ${A.fmt(S.w)}`], ['Table', A.size(R.t, S.sh)], ['Seats', String(R.seats)], ['Table to wall', A.fmt(Math.max(0, R.low))], ['Top', A.names ? A.names('top') : ''], ['Chairs', A.names ? A.names('chair') : '']]) { if (!v) continue; t(n, side + 32, y, 19, soft); t(v, side + 32, y + 30, 25, ink, 500); y += 84; }
  t('tablesizer.com', side + 32, H - 66, 19, soft);
  // scale bar, in feet
  const ft = 12 * k, n = ft * 8 > 330 ? 4 : 8, bx = 92, by = H - 84; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#fff' : ink; c.fillRect(bx + i * ft, by, ft, 9); } c.lineWidth = 1.5; c.strokeRect(bx, by, ft * n, 9); t('0', bx - 4, by - 10, 17, soft); t(`${n} ft`, bx + ft * n - 8, by - 10, 17, soft);
}
let wait = 0; function later() { clearTimeout(wait); wait = setTimeout(() => { options(); sheet(); }, 90); }
if (A) { A.on((S, R, live) => { if (!live) later(); }); if (document.fonts) document.fonts.ready.then(later); }
