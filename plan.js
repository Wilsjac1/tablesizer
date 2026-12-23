/* The floor plan as a drawing: solid cut walls, fine even lines, flat finishes and no shadows.
   Color shows the chosen finishes. Line is ink on white, for a drawing set. Used on screen and for the exported picture. */
import { FINISH } from './model3d.js';
import { lines } from './sheets.js';
const pics = {}, INK = '#2b2a27';
/** The wood photo for a finish, once it has loaded. */
export function wood(name, ready) {
  if (!['walnut', 'oak', 'smoked', 'black'].includes(name)) return null;
  if (!pics[name]) { const i = pics[name] = new Image(); i.onload = () => { const t = i.tile = document.createElement('canvas'); t.width = 2048; t.height = 1024; const x = t.getContext('2d'); for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { x.setTransform(a, 0, 0, b, a < 0 ? 2048 : 0, b < 0 ? 1024 : 0); x.drawImage(i, 0, 0, 1024, 512); } x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = 'rgb(' + { walnut: '139 108 85', oak: '205 186 156', smoked: '88 74 63', black: '58 56 53' }[name] + '/.62)'; x.fillRect(0, 0, 2048, 1024); i.ok = true; ready && ready(); }; i.src = `img/tex/${name}.webp`; }
  return pics[name].ok ? pics[name].tile : null;
}
const mix = (a, b, k) => { const h = (c, i) => parseInt(c.slice(i, i + 2), 16); return '#' + [1, 3, 5].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * k).toString(16).padStart(2, '0')).join(''); };
/** p turns inches (x, z) into pixels, k is pixels per inch. */
export function drawPlan(c, A, p, k, color, ready) {
  const S = A.S, R = A.R, X = S.l / 2, Z = S.w / 2, hair = Math.max(.7, k * .26), go = (pts, closed) => { c.beginPath(); pts.forEach((q, i) => { const [x, y] = p(q[0], q[1]); i ? c.lineTo(x, y) : c.moveTo(x, y); }); if (closed) c.closePath(); };
  const put = (pts, fill, line, w = 1, closed = true) => { go(pts, closed); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = hair * w; c.stroke(); } }, rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  c.save(); c.lineJoin = 'round'; c.lineCap = 'butt';
  const F = FINISH, floor = { oak: '#ece5d8', dark: '#c9bcab', concrete: '#e3e1dc', carpet: '#e2ded5' }[S.floor] || '#ece5d8', cloth = (F.chair[S.chair] || F.chair.cream)[1], pic = color ? wood(S.top, ready) : null;
  const grain = () => { if (!color) return '#ffffff'; if (!pic) return (F.top[S.top] || F.top.walnut)[1]; const g = c.createPattern(pic, 'repeat'), [x, y] = p(R.at[0] - 55, R.at[1] - 27.5), s = 220 * k / pic.width; g.setTransform(new DOMMatrix([s, 0, 0, s, x, y])); return g; };
  put(rect(-X, -Z, X, Z), color ? floor : '#ffffff');
  if (color && (S.floor === 'oak' || S.floor === 'dark')) { go(rect(-X, -Z, X, Z), true); c.save(); c.clip(); c.strokeStyle = mix(floor, INK, .13); c.lineWidth = hair * .55; c.beginPath(); let n = 0; for (let z = -Z + 8; z < Z; z += 8, n++) { let [a, y] = p(-X, z), [b] = p(X, z); c.moveTo(a, y); c.lineTo(b, y); for (let x = -X + (n * 53) % 96; x < X; x += 96) { const [u, v] = p(x, z), [, w] = p(x, z - 8); c.moveTo(u, v); c.lineTo(u, w); } } c.stroke(); c.restore(); }
  if (S.rug) { const rx = Math.min(S.l - 24, R.f.x + 66) / 2, rz = Math.min(S.w - 24, R.f.y + 66) / 2, [x, z] = R.at; put(rect(x - rx, z - rz, x + rx, z + rz), color ? '#e9e4da' : null, mix(INK, '#ffffff', .45), .8); put(rect(x - rx + 3, z - rz + 3, x + rx - 3, z + rz - 3), null, mix(INK, '#ffffff', .62), .6); }
  const L = lines(A), of = (n) => L.filter((l) => l.layer === n);
  of('CREDENZA').forEach((l) => { put(l.pts, grain(), INK, 1.1); const [[x0, z0], , [x1, z1]] = l.pts; for (let i = 1; i < 4; i++) put([[x1 - 1.5, z0 + (z1 - z0) * i / 4], [x1, z0 + (z1 - z0) * i / 4]], null, INK, .8, false); put([[x1 - 1.5, z0], [x1 - 1.5, z1]], null, INK, .6, false); });
  of('SCREEN').forEach((l) => put(l.pts, INK, INK, .6));
  of('CHAIRS').forEach((l) => put(l.pts, color ? (l.part === 'seat' ? mix(cloth, '#ffffff', .22) : cloth) : '#ffffff', INK, .9));
  of('TABLE').forEach((l) => put(l.pts, grain(), INK, 1.5));
  if (!A.quiet && S.sh !== 'u' && S.sh !== 'v') { const [x, y] = p(...R.at), dark = color && ['walnut', 'smoked', 'black'].includes(S.top), z = Math.max(10, Math.min(18, k * 6)); c.fillStyle = dark ? '#ffffff' : INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `500 ${z}px Geist, Arial, sans-serif`; c.fillText(A.size(R.t, S.sh), x, y - z * .62); c.font = `400 ${z * .86}px Geist, Arial, sans-serif`; c.fillText(`${R.seats} seats`, x, y + z * .7); }
  of('PLANT').forEach((l) => put(l.pts, l.closed && color ? (l.part === 'pot' ? '#e4dfd4' : '#c5cbb8') : l.closed ? '#ffffff' : null, INK, l.closed ? .8 : .5, l.closed));
  of('WALLS').forEach((l) => put(l.pts, INK, INK, .6));
  of('WINDOWS').forEach((l) => { const [a, b, d, e] = l.pts; put(rect(a[0], -Z - 6, b[0], -Z), color ? '#f7f5f0' : '#ffffff', INK, 1); put(l.pts, null, INK, .7); void d; void e; });
  of('DOOR').forEach((l) => { if (!l.closed) c.setLineDash([4 * k, 2.6 * k]); put(l.pts, l.closed ? '#ffffff' : null, INK, l.closed ? 1 : .7, l.closed); c.setLineDash([]); });
  c.restore();
}
