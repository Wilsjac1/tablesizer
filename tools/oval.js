/* Square and oval dining tables: the size for a number of people, drawn in the room it has to fit. All inches. */
(function (root) {
  const make = ({ ft, num, opt, fits, feet, diningSeats, diningLength, roundSeats, roundFor }) => {
    const n1 = (x) => String(Math.round(x * 10) / 10);
    const around = (L, W) => { const a = L / 2, b = W / 2; return Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b))); };
    /** Same counts as the table seating calculator: a square keeps 6 in at each corner, an oval seats like a rectangle of its length. */
    const seats = (shape, L, W, sp) => shape === 'square' ? Math.max(2, 4 * Math.floor((L - 12) / sp)) : Math.max(roundSeats(W, sp), Math.min(diningSeats(L, sp), Math.floor(around(L, W) / sp + 0.15)));
    const ovalWidth = (L) => L < 60 ? 36 : L < 96 ? 42 : L < 144 ? 44 : 48;
    function size(shape, n, sp) {
      let L = shape === 'square' ? 30 : 48; const w = (x) => shape === 'square' ? x : ovalWidth(x);
      while (seats(shape, L, w(L), sp) < n) L += 6;
      return { L, W: w(L), n: seats(shape, L, w(L), sp) };
    }
    /** Chairs as [x, y, degrees] on the edge, measured from the table's top left corner. 0 degrees faces up from the bottom. */
    function chairs(shape, L, W, n) {
      const out = [];
      if (shape === 'oval') {
        const a = L / 2, b = W / 2, steps = 2880, pts = [[0, 0]]; let len = 0;
        for (let i = 1; i <= steps; i++) { const t = 2 * Math.PI * i / steps, q = t - 2 * Math.PI / steps; len += Math.hypot(a * (Math.cos(t) - Math.cos(q)), b * (Math.sin(t) - Math.sin(q))); pts.push([t, len]); }
        for (let i = 0; i < n; i++) { const t = pts.find((p) => p[1] >= len * i / n - 1e-6)[0]; out.push([a + a * Math.cos(t), b + b * Math.sin(t), Math.atan2(a * Math.sin(t), b * Math.cos(t)) * 180 / Math.PI - 90]); }
        return out;
      }
      if (n === 2) return [[L / 2, W, 0], [L / 2, 0, 180]];
      for (let i = 0, k = n / 4; i < k; i++) { const p = 6 + (L - 12) * (i + .5) / k; out.push([p, L, 0], [p, 0, 180], [0, p, 90], [L, p, 270]); }
      return out;
    }
    function draw(shape, t, room, ok) {
      const w = Math.max(room.L, t.L + 44), h = Math.max(room.W, t.W + 44), vw = (w + 6) / (1 - 3.4 / 23), fs = vw / 23, ox = fs * 3, oy = fs * 1.6, vh = oy + h + fs * 2.2;
      const rx = ox + (w - room.L) / 2, ry = oy + (h - room.W) / 2, x0 = ox + (w - t.L) / 2, y0 = oy + (h - t.W) / 2, c = chairs(shape, t.L, t.W, t.n);
      const chair = ([x, y, d]) => { x += x0; y += y0; return `<g transform="rotate(${n1(d)} ${n1(x)} ${n1(y)})"><rect x="${n1(x - 9)}" y="${n1(y - 4)}" width="18" height="19" rx="4" fill="#e9ece3" stroke="#56614d" stroke-width=".9"/><rect x="${n1(x - 8.5)}" y="${n1(y + 13)}" width="17" height="4" rx="2" fill="#56614d"/></g>`; };
      const plate = ([x, y, d]) => { const k = d * Math.PI / 180; return `<circle cx="${n1(x + x0 + 7.5 * Math.sin(k))}" cy="${n1(y + y0 - 7.5 * Math.cos(k))}" r="4.8" fill="#f5f4f0"/>`; };
      const text = (x, y, s, more = '') => `<text x="${n1(x)}" y="${n1(y)}" text-anchor="middle" style="font-size:${n1(fs)}px"${more}>${s}</text>`;
      const cx = x0 + t.L / 2, cy = y0 + t.W / 2;
      return `<div class="plan sz-plan"><svg viewBox="0 0 ${n1(vw)} ${n1(vh)}" style="max-width:42rem" role="img" aria-label="${shape === 'oval' ? 'Oval' : 'Square'} table ${t.L} by ${t.W} inches with ${t.n} chairs in a room ${ft(room.L)} by ${ft(room.W)}${ok ? '' : ', which is too small'}">`
        + `<rect x="${n1(rx)}" y="${n1(ry)}" width="${n1(room.L)}" height="${n1(room.W)}" fill="#fff" stroke="${ok ? '#252522' : '#9b3324'}" stroke-width="2.5" vector-effect="non-scaling-stroke"${ok ? '' : ' stroke-dasharray="8 6"'}/>`
        + (ok ? `<rect x="${n1(x0 - 36 < rx ? rx : x0 - 36)}" y="${n1(y0 - 36 < ry ? ry : y0 - 36)}" width="${n1(Math.min(t.L + 72, room.L))}" height="${n1(Math.min(t.W + 72, room.W))}" fill="none" stroke="#8b877d" stroke-width="1.2" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>` : '')
        + c.map(chair).join('') + (shape === 'oval' ? `<ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="${n1(t.L / 2)}" ry="${n1(t.W / 2)}" class="tbl"/>` : `<rect x="${n1(x0)}" y="${n1(y0)}" width="${t.L}" height="${t.W}" rx="1.5" class="tbl"/>`) + c.map(plate).join('')
        + text(ox + w / 2, fs * 1.05, ft(room.L)) + text(fs * 1.7, oy + h / 2 + fs * .35, ft(room.W), ` transform="rotate(-90 ${n1(fs * 1.7)} ${n1(oy + h / 2)})"`) + text(ox + w / 2, oy + h + fs * 1.55, `Table ${t.L} × ${t.W} in${ok ? ', dashed line 36 in out' : ''}`) + '</svg></div>';
    }
    return {
      title: 'Size a square or oval',
      fields: [opt('shape', 'Shape', 'oval', [['oval', 'Oval'], ['square', 'Square']]), num('n', 'People', 8, 2, 16, ''), opt('sp', 'Space each', '24', [['24', '24 in'], ['28', '28 in']]), num('rl', 'Room length', 16, 7, 40, 'ft'), num('rw', 'Room width', 12, 7, 40, 'ft')],
      seats, size,
      calc(v) {
        const sp = +v.sp, t = size(v.shape, v.n, sp), room = feet(v), need = { L: t.L + 72, W: t.W + 72 }, ok = fits(room, need), sq = v.shape === 'square';
        const name = sq ? `${t.L} in square` : `${t.L} × ${t.W} in oval`, art = /^8/.test(name) ? 'An' : 'A';
        let most = 0; if (!ok) for (let n = 2; n < v.n; n++) { const x = size(v.shape, n, sp); if (fits(room, { L: x.L + 72, W: x.W + 72 })) most = n; }
        const R = diningLength(v.n, sp), rw = R < 84 ? 38 : 42, rd = roundFor(v.n, sp), extra = t.n > v.n ? `, with ${t.n - v.n} spare` : '';
        const say = !ok ? `${art} ${name} seats ${t.n}, but it needs a bigger room. ${most ? `This room takes ${sq ? 'a square' : 'an oval'} for ${most}.` : 'Try a smaller shape against a wall or bench.'}`
          : sq && t.L > 72 ? `${art} ${name} seats ${t.n}, but the middle is out of reach. An oval or rectangle will feel closer.`
          : `${art} ${name} seats ${v.n}${extra}, and it fits the room.`;
        return { say, bad: !ok, stats: [['Table', sq ? `${t.L} × ${t.L} in` : `${t.L} × ${t.W} in`, sq ? `${t.n / 4 < 1 ? 'One on each of two sides' : t.n / 4 + ' on each side'}` : 'Length by width at the middle'], ['Smallest room', `${ft(need.L)} × ${ft(need.W)}`, '36 in clear all around'], ['Other shapes', `${R} × ${rw} in`, rd > 72 ? 'Rectangle. A round gets too big' : `Rectangle. Or a ${rd} in round`]], plan: draw(v.shape, t, room, ok) };
      },
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['oval', make]);
})(typeof window !== 'undefined' ? window : globalThis);
