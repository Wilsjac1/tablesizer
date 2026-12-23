/* The drawing, as plain lines in inches. One source for the PDF sheet, the CAD file and the flat drawing. */
import { tableShape, THICK } from './model3d.js';

/** Layers of polylines: { layer, pts:[[x,y]...], closed }. x runs right and y runs down, from the middle of the room. */
export function lines(A) {
  const S = A.S, R = A.R, X = S.l / 2, Z = S.w / 2, out = [], add = (layer, pts, closed = true) => out.push({ layer, pts, closed });
  const d = R.door, W = THICK, sides = [[[-X, -Z], [1, 0], [0, -1], S.l], [[X, -Z], [0, 1], [1, 0], S.w], [[X, Z], [-1, 0], [0, 1], S.l], [[-X, Z], [0, -1], [-1, 0], S.w]]; // start, direction, outward, length
  sides.forEach(([p, u, o, len], i) => {
    const at = (s, t) => [p[0] + u[0] * s + o[0] * t, p[1] + u[1] * s + o[1] * t], piece = (a, b) => add('WALLS', [at(a, 0), at(b, 0), at(b, W), at(a, W)]);
    if (d && d.wall === i) {
      const c = len / 2 + d.at, a = c - 18, b = c + 18; piece(-W, a); piece(b, len + W); const h = d.hinge < 0 ? a : b, q = d.hinge < 0 ? 1 : -1, arc = []; for (let k = 0; k <= 24; k++) { const t = k / 24 * Math.PI / 2; arc.push(at(h + q * Math.cos(t) * 36, -Math.sin(t) * 36)); }
      add('DOOR', arc, false); add('DOOR', [at(h, 0), at(h, -36), at(h + q * 1.75, -36), at(h + q * 1.75, 0)]);
    } else piece(-W, len + W);
    if (i === 0 && S.win) { const n = Math.max(1, Math.floor((len - 32) / 62)), step = (len - 32) / n, w = Math.min(62, step) - 10; for (let k = 0; k < n; k++) { const c = 16 + (k + .5) * step, x0 = c - w / 2; if (d && d.wall === 0 && c + w / 2 > len / 2 + d.at - 23 && x0 < len / 2 + d.at + 23) continue; add('WINDOWS', [at(x0, 1.8), at(x0 + w, 1.8), at(x0 + w, 4.2), at(x0, 4.2)]); } }
  });
  if (S.wall) { const l = Math.min(84, S.w - 56) / 2; add('CREDENZA', [[-X, -l], [-X + 20, -l], [-X + 20, l], [-X, l]]); }
  if (S.scr) { const w = Math.min(75, S.w * .36) / 2; add('SCREEN', [[-X, -w], [-X + 2, -w], [-X + 2, w], [-X, w]]); }
  const [cx, cz] = R.at, f = R.turn ? -1 : 1; tableShape(S.sh, R.t).forEach((s) => add('TABLE', s.getPoints(48).map((p) => [cx + f * p.x, cz + f * p.y])));
  if (S.plant && !(d && ((d.wall === 0 && d.at < -X + 60) || (d.wall === 3 && d.at < -Z + 60)))) { const px = -X + 17, pz = -Z + 17, ring = (r, wob) => { const q = []; for (let i = 0; i < 72; i++) { const t = i / 36 * Math.PI, k = r + wob * Math.abs(Math.sin(t * 4.5)); q.push([px + k * Math.cos(t), pz + k * Math.sin(t)]); } return q; };
    out.push({ layer: 'PLANT', part: 'leaf', closed: true, pts: ring(12.4, 2.2) }); for (let i = 0; i < 9; i++) { const t = (i + .5) / 4.5 * Math.PI; add('PLANT', [[px + 2.6 * Math.cos(t), pz + 2.6 * Math.sin(t)], [px + 11.6 * Math.cos(t), pz + 11.6 * Math.sin(t)]], false); } }
  R.chairs.forEach((c) => { const a = c.a * Math.PI / 180, put = ([x, y]) => [cx + c.x + x * Math.cos(a) - y * Math.sin(a), cz + c.y + x * Math.sin(a) + y * Math.cos(a)], shell = [], inner = []; for (let k = 0; k <= 24; k++) { const t = Math.PI * k / 24, q = Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** .66, h = Math.sin(t) ** .66; shell.push([-12.2 * q, .6 - 14 * h]); inner.push([-10.4 * q, .6 - 12 * h]); }
    out.push({ layer: 'CHAIRS', part: 'seat', closed: true, pts: tableShape('seat', { L: 19.6, W: 20 })[0].getPoints(6).map((p) => put([p.x, p.y + 1.2])) }); out.push({ layer: 'CHAIRS', part: 'shell', closed: true, pts: [[-12.2, 5.2], ...shell, [12.2, 5.2], [10.4, 5.2], ...inner.reverse(), [-10.4, 5.2]].map(put) }); });
  return out;
}
const num = (v) => (+v.toFixed(3)).toString();
/** Where a dimension can run from the table to each wall without crossing a chair. */
export function lanes(A) {
  const R = A.R, fx = R.f.x / 2, fz = R.f.y / 2, free = (list, want, half) => { const v = list.slice().sort((a, b) => a - b), g = []; for (let i = 1; i < v.length; i++) if (v[i] - v[i - 1] > 27) g.push((v[i] + v[i - 1]) / 2); if (v.length && half - v[v.length - 1] > 13) g.push((half + v[v.length - 1]) / 2 + 6); if (v.length && v[0] + half > 13) g.push((v[0] - half) / 2 - 6); return v.length ? (g.length ? g.sort((a, b) => Math.abs(a - want) - Math.abs(b - want))[0] : half + 0) : want; };
  const near = (t) => R.chairs.filter(t); return { front: free(near((c) => c.y > fz).map((c) => c.x), fx * .5, fx), back: free(near((c) => c.y < -fz).map((c) => c.x), -fx * .5, fx), right: free(near((c) => c.x > fx).map((c) => c.y), 0, fz), left: free(near((c) => c.x < -fx).map((c) => c.y), 0, fz) };
}
/** Dimension lines: from, to, text, and where the text sits. */
export function sizes(A) {
  const S = A.S, R = A.R, X = S.l / 2, Z = S.w / 2, [x, z] = R.at, fx = R.f.x / 2, fz = R.f.y / 2, c = R.clear, o = 22, g = lanes(A), t = (v) => A.fmt(Math.max(0, v));
  return [[[-X, Z + o], [X, Z + o], t(S.l), 'big'], [[X + o, Z], [X + o, -Z], t(S.w), 'big'], [[x + fx, z + g.right], [X, z + g.right], t(c.right)], [[x - fx, z + g.left], [x - fx - c.left, z + g.left], t(c.left)], [[x + g.front, z + fz], [x + g.front, Z], t(c.front)], [[x + g.back, z - fz], [x + g.back, -Z], t(c.back)]].filter((d) => Math.hypot(d[0][0] - d[1][0], d[0][1] - d[1][1]) > 8);
}
export function dxf(A) {
  const o = ['0', 'SECTION', '2', 'HEADER', '9', '$ACADVER', '1', 'AC1009', '9', '$INSUNITS', '70', '1', '0', 'ENDSEC', '0', 'SECTION', '2', 'ENTITIES'], q = (...v) => o.push(...v.map(String));
  for (const l of lines(A)) { q(0, 'POLYLINE', 8, l.layer, 66, 1, 70, l.closed ? 1 : 0); for (const [x, y] of l.pts) q(0, 'VERTEX', 8, l.layer, 10, num(x), 20, num(-y), 30, 0); q(0, 'SEQEND', 8, l.layer); }
  for (const [a, b, t] of sizes(A)) { q(0, 'LINE', 8, 'DIMENSIONS', 10, num(a[0]), 20, num(-a[1]), 30, 0, 11, num(b[0]), 21, num(-b[1]), 31, 0); q(0, 'TEXT', 8, 'DIMENSIONS', 10, num((a[0] + b[0]) / 2 + 2), 20, num(-(a[1] + b[1]) / 2 + 2), 30, 0, 40, 4, 1, t.replace(/′/g, "'").replace(/″/g, '"')); }
  q(0, 'ENDSEC', 0, 'EOF'); return o.join('\r\n') + '\r\n';
}
const LOOK = { WALLS: ['#2e2c29', '#2e2c29'], WINDOWS: ['#ffffff', '#2e2c29'], DOOR: ['none', '#2e2c29'], CREDENZA: ['#e4d9ca', '#2e2c29'], SCREEN: ['#2e2c29', '#2e2c29'], TABLE: ['#e4d9ca', '#2e2c29'], CHAIRS: ['#ffffff', '#6b675f'], PLANT: ['#ffffff', '#6b675f'] };
export function flatSvg(A) {
  const S = A.S, m = 46, d = (l) => 'M' + l.pts.map((p) => p.map(num).join(' ')).join('L') + (l.closed ? 'Z' : '');
  return `<svg id="marks" class="flat" viewBox="${-S.l / 2 - m} ${-S.w / 2 - m} ${S.l + 2 * m} ${S.w + 2 * m}" role="img" aria-label="Scaled floor plan">${lines(A).map((l) => `<path d="${d(l)}" fill="${l.closed ? LOOK[l.layer][0] : 'none'}" stroke="${LOOK[l.layer][1]}" stroke-width=".7"/>`).join('')}${sizes(A).map(([a, b, t]) => `<path d="M${a.map(num)}L${b.map(num)}" stroke="#6b675f" stroke-width=".6"/><text x="${num((a[0] + b[0]) / 2)}" y="${num((a[1] + b[1]) / 2 - 2)}" font-size="7" text-anchor="middle">${t}</text>`).join('')}</svg>`;
}
/** An 11 x 17 sheet: the plan at a real architect's scale, the 3D view and the schedule. Lines stay sharp at any zoom. */
export function sheetPdf(A, pic) {
  const S = A.S, R = A.R, W = 1224, H = 792, c = [], rgb = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(' '), n = (v) => v.toFixed(2);
  const enc = (s) => String(s).replace(/′/g, "'").replace(/″/g, '"').replace(/×/g, '\xd7').replace(/[^\x20-\x7e\xd7]/g, '').replace(/[\\()]/g, '\\$&');
  const HW = 'IJlijtfr.,\'"()- ', wide = (s, z) => [...enc(s)].reduce((a, x) => a + (HW.includes(x) ? .3 : /[A-Zmw×]/.test(x) ? .7 : .555), 0) * z;
  const txt = (x, y, s, z = 10, bold = 0, col = '#252522', al = 0) => c.push(`BT /F${bold ? 2 : 1} ${z} Tf ${rgb(col)} rg ${n(x - al * wide(s, z))} ${n(H - y)} Td (${enc(s)}) Tj ET`);
  const path = (pts, closed, fill, stroke, w) => { c.push(`${w} w ${rgb(stroke)} RG` + (fill && fill !== 'none' ? ` ${rgb(fill)} rg` : '')); c.push(pts.map((p, i) => `${n(p[0])} ${n(H - p[1])} ${i ? 'l' : 'm'}`).join(' ') + (closed ? (fill && fill !== 'none' ? ' b' : ' s') : ' S')); };
  const rule = (x1, y1, x2, y2, w = .5, col = '#252522') => path([[x1, y1], [x2, y2]], false, 'none', col, w);
  // drawing area 760 x 610 points
  const met = S.u === 'met', opts = met ? [[1 / 20, '1:20'], [1 / 25, '1:25'], [1 / 50, '1:50'], [1 / 75, '1:75'], [1 / 100, '1:100'], [1 / 200, '1:200']] : [[1 / 24, '1/2" = 1\'-0"'], [1 / 32, '3/8" = 1\'-0"'], [1 / 48, '1/4" = 1\'-0"'], [1 / 64, '3/16" = 1\'-0"'], [1 / 96, '1/8" = 1\'-0"'], [1 / 192, '1/16" = 1\'-0"']];
  const [sc, name] = opts.find(([k]) => (S.l + 80) * k * 72 <= 770 && (S.w + 80) * k * 72 <= 610) || opts[opts.length - 1], k = sc * 72, ox = 36 + 385, oy = 40 + 305, P = ([x, y]) => [ox + x * k, oy + y * k];
  for (const l of lines(A)) path(l.pts.map(P), l.closed, LOOK[l.layer][0], LOOK[l.layer][1], l.layer === 'WALLS' ? .8 : l.layer === 'TABLE' ? 1 : .5);
  for (const [a, b, t, big] of sizes(A)) { const p = P(a), q = P(b), L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L; rule(...p, ...q, .5, '#6b675f'); for (const e of [p, q]) rule(e[0] - 3.4 * (ux - uy) , e[1] - 3.4 * (uy + ux), e[0] + 3.4 * (ux - uy), e[1] + 3.4 * (uy + ux), .9); const z = big ? 11 : 8.5, w = wide(t, z) + 6, mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; path([[mx - w / 2, my - z * .7], [mx + w / 2, my - z * .7], [mx + w / 2, my + z * .7], [mx - w / 2, my + z * .7]], true, '#ffffff', '#ffffff', .1); txt(mx, my + z * .35, t, z, 0, '#252522', .5); }
  // right column
  const X0 = 838, X1 = W - 36, iw = X1 - X0, ih = iw * pic.height / pic.width; c.push(`q ${n(iw)} 0 0 ${n(ih)} ${X0} ${n(H - 40 - ih)} cm /Im Do Q`);
  let y = 40 + ih + 30; const F = A.names, row = (a, b) => { txt(X0, y, a, 9.5, 0, '#6b675f'); txt(X0 + 104, y, b, 9.5); rule(X0, y + 7, X1, y + 7, .4, '#cfcac0'); y += 20; };
  txt(X0, y, 'Schedule', 13, 1); y += 24; const Lb = { rectangle: 'Rectangle', boat: 'Boat', racetrack: 'Racetrack', round: 'Round', u: 'U-shape', v: 'V-shape' };
  row('Room', `${A.fmt(S.l)} × ${A.fmt(S.w)}`); row('Table', `${Lb[S.sh]}, ${A.size(R.t, S.sh)}`); row('Seats', `${R.seats}, at ${S.s}" each`); row('Nearest wall', `${A.fmt(Math.max(0, R.low))} from the table edge`); row('Behind chairs', `${A.fmt(R.pass)} when seated`); row('Top', F('top')); row('Base', F('base')); row('Chairs', `${R.capacity}, ${F('chair').toLowerCase()}`); row('Floor', F('floor'));
  if (R.notes[0]) { txt(X0, y + 6, 'Check: ' + R.notes[0].text.slice(0, 62), 8.5, 1, '#9b3324'); }
  // title block
  rule(36, 684, X1, 684, 1); txt(36, 712, S.name || 'Conference room', 20, 1); txt(36, 732, 'Furniture plan', 10.5, 0, '#6b675f'); const col = (x, a, b) => { txt(x, 704, a, 8.5, 0, '#6b675f'); txt(x, 720, b, 11); };
  col(470, 'Scale on 11 x 17', name); col(620, 'Date', new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })); col(740, 'Sheet', 'A1'); txt(X0, 712, 'TableSizer', 13, 1); txt(X0, 728, 'tablesizer.com. For planning. Check sizes on site before ordering.', 8, 0, '#6b675f');
  // file
  const jpg = atob(pic.toDataURL('image/jpeg', .9).split(',')[1]), body = c.join('\n'), obj = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>', `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Contents 4 0 R/Resources<</Font<</F1 5 0 R/F2 6 0 R>>/XObject<</Im 7 0 R>>>>>>`, `<</Length ${body.length}>>\nstream\n${body}\nendstream`, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>', '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>', `<</Type/XObject/Subtype/Image/Width ${pic.width}/Height ${pic.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n${jpg}\nendstream`];
  let s = '%PDF-1.4\n'; const at = []; obj.forEach((o, i) => { at.push(s.length); s += `${i + 1} 0 obj\n${o}\nendobj\n`; }); const x = s.length; s += `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n${at.map((v) => String(v).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${obj.length + 1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
  const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 255; return new Blob([b], { type: 'application/pdf' });
}
