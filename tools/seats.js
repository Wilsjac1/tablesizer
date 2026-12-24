/* Seating for any table: how many people fit, drawn with real chairs and place settings. All inches. */
(function (root) {
  const make = ({ ft, num, opt, diningSeats, roundSeats }) => {
    const n1 = (x) => String(Math.round(x * 10) / 10);
    /** Distance around an ellipse (Ramanujan). */
    const around = (L, W) => { const a = L / 2, b = W / 2; return Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b))); };
    /** Seats on each long side and at each end of a rectangle, with the edge each side place gets.
        Up to about 5 ft wide this is the same count as the dining pages: 12 in of table kept at each end for the end seat.
        When two people share an end, or a small table takes one on every side, 6 in is kept at each corner. */
    function sides(L, W, sp) {
      const end = Math.floor((W - 12) / sp);
      if (end >= 2 || (L < 24 + sp && end >= 1)) { const side = Math.floor((L - 12) / sp); return { side, end, from: 6, place: (L - 12) / side }; }
      const all = diningSeats(L, sp);
      return all === 2 ? { side: 1, end: 0, from: 0, place: L } : { side: (all - 2) / 2, end: 1, from: 12, place: (L - 24) * 2 / (all - 2) };
    }
    /** An oval seats what a rectangle of its length does, and never fewer than the round it was stretched from. */
    const oval = (L, W, sp) => Math.max(roundSeats(W, sp), Math.min(diningSeats(L, sp), Math.floor(around(L, W) / sp + 0.15)));
    function seat(shape, L, W, sp) {
      if (shape === 'round') return { n: roundSeats(L, sp), place: Math.PI * L / roundSeats(L, sp) };
      if (shape === 'square') W = L;
      if (W > L) [L, W] = [W, L];
      if (shape === 'oval') { const n = oval(L, W, sp); return { n, place: around(L, W) / n }; }
      const s = sides(L, W, sp); return { ...s, n: 2 * (s.side + s.end) };
    }
    /** Where people sit: [x, y, degrees], x and y on the table edge measured from its corner. 0 degrees faces up from the bottom edge. */
    function chairs(shape, L, W, r) {
      const out = [];
      if (shape === 'round' || shape === 'oval') {
        const a = L / 2, b = (shape === 'round' ? L : W) / 2, steps = 2880, pts = [[0, 0]]; let len = 0;
        for (let i = 1; i <= steps; i++) { const t = 2 * Math.PI * i / steps, q = t - 2 * Math.PI / steps; len += Math.hypot(a * (Math.cos(t) - Math.cos(q)), b * (Math.sin(t) - Math.sin(q))); pts.push([t, len]); }
        const first = shape === 'round' ? len / 4 : 0;
        for (let i = 0; i < r.n; i++) { const want = (first + len * i / r.n) % len, t = pts.find((p) => p[1] >= want - 1e-6)[0]; out.push([a + a * Math.cos(t), b + b * Math.sin(t), Math.atan2(a * Math.sin(t), b * Math.cos(t)) * 180 / Math.PI - 90]); }
        return out;
      }
      for (let i = 0; i < r.side; i++) { const x = r.from + (L - 2 * r.from) * (i + .5) / r.side; out.push([x, W, 0], [x, 0, 180]); }
      for (let i = 0; i < r.end; i++) { const y = r.end > 1 || r.from === 6 ? 6 + (W - 12) * (i + .5) / r.end : W / 2; out.push([0, y, 90], [L, y, 270]); }
      return out;
    }
    function draw(shape, L, W, r, cw) {
      if (shape === 'round' || shape === 'square') W = L;
      const vw = (L + 44) / (1 - 4.6 / 23), fs = vw / 23, ox = 22, oy = 22 + fs * 1.9, round = shape === 'round' || shape === 'oval', bracket = shape !== 'oval';
      const vh = oy + W + 22 + (bracket ? fs * 2.1 : 0), c = chairs(shape, L, W, r), bx = shape === 'round' ? L / 2 : r.from + r.place / 2;
      const chair = ([x, y, d]) => { x += ox; y += oy; return `<g transform="rotate(${n1(d)} ${n1(x)} ${n1(y)})"><rect x="${n1(x - cw / 2)}" y="${n1(y - 4)}" width="${n1(cw)}" height="19" rx="4" fill="#e9ece3" stroke="#56614d" stroke-width=".8"/><rect x="${n1(x - cw / 2 + .5)}" y="${n1(y + 13)}" width="${n1(cw - 1)}" height="4" rx="2" fill="#56614d"/></g>`; };
      const plate = ([x, y, d]) => { const k = d * Math.PI / 180, px = x + ox + 7.5 * Math.sin(k), py = y + oy - 7.5 * Math.cos(k); return `<circle cx="${n1(px)}" cy="${n1(py)}" r="4.8" fill="#f5f4f0"/><circle cx="${n1(px)}" cy="${n1(py)}" r="3.1" fill="none" stroke="#dedad1" stroke-width=".6"/>`; };
      const line = (d) => `<path d="${d}" fill="none" stroke="#8b877d" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`, t = fs * .3;
      const text = (x, y, s, at) => `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${at}" style="font-size:${n1(fs)}px">${s}</text>`;
      const top = round ? `<ellipse cx="${n1(ox + L / 2)}" cy="${n1(oy + W / 2)}" rx="${n1(L / 2)}" ry="${n1(W / 2)}" class="tbl"/>` : `<rect x="${ox}" y="${n1(oy)}" width="${n1(L)}" height="${n1(W)}" rx="1.5" class="tbl"/>`;
      const hy = oy - 20 - fs * .4, vx = ox + L + 20 + fs * .5, by = oy + W + 20 + fs * .3, b0 = ox + bx - r.place / 2, b1 = b0 + r.place, tag = Math.floor(r.place) + ' in each', bt = Math.min(vw - fs * 2.7, Math.max(fs * 2.7, ox + bx));
      return `<div class="plan sz-plan"><svg viewBox="0 0 ${n1(vw)} ${n1(vh)}" style="max-width:40rem" role="img" aria-label="${shape === 'rect' ? 'Rectangle' : shape[0].toUpperCase() + shape.slice(1)} table ${n1(L)}${round && W === L ? ' inches across' : ' by ' + n1(W) + ' inches'} with ${r.n} chairs, drawn to scale">`
        + c.map(chair).join('') + top + (Math.min(L, W) >= 30 ? c.map(plate).join('') : '')
        + line(`M${ox} ${n1(hy)}H${n1(ox + L)}M${ox} ${n1(hy - t)}V${n1(hy + t)}M${n1(ox + L)} ${n1(hy - t)}V${n1(hy + t)}`) + text(ox + L / 2, hy - fs * .55, n1(L) + ' in', 'middle')
        + (shape === 'round' ? '' : line(`M${n1(vx)} ${n1(oy)}V${n1(oy + W)}M${n1(vx - t)} ${n1(oy)}H${n1(vx + t)}M${n1(vx - t)} ${n1(oy + W)}H${n1(vx + t)}`) + text(vx + fs * .55, oy + W / 2 + fs * .35, n1(W) + ' in', 'start'))
        + (bracket ? line(`M${n1(b0)} ${n1(by)}H${n1(b1)}M${n1(b0)} ${n1(by - t)}V${n1(by + t)}M${n1(b1)} ${n1(by - t)}V${n1(by + t)}`) + text(bt, by + fs * 1.3, tag, 'middle') : '') + '</svg></div>';
    }
    return {
      title: 'How many does it seat?',
      fields: [opt('shape', 'Shape', 'rect', [['rect', 'Rectangle'], ['square', 'Square'], ['round', 'Round'], ['oval', 'Oval']]), num('L', 'Length or diameter', 72, 24, 240), Object.assign(num('W', 'Width', 40, 24, 84), { only: 'rect oval' }), opt('sp', 'Space each', '24', [['24', '24 in dining'], ['30', '30 in work'], ['20', '20 in close']]), num('c', 'Chair width', 18, 14, 30)],
      seat,
      calc(v) {
        const shape = v.shape, L = shape === 'rect' || shape === 'oval' ? Math.max(v.L, v.W) : v.L, W = shape === 'rect' || shape === 'oval' ? Math.min(v.L, v.W) : v.L;
        const sp = Math.max(+v.sp, v.c + 2), r = seat(shape, L, W, sp), close = seat(shape, L, W, Math.max(20, v.c + 2)).n, reach = W;
        const size = { rect: `${n1(L)} × ${n1(W)} in table`, square: `${n1(L)} in square table`, round: `${n1(L)} in round table`, oval: `${n1(L)} × ${n1(W)} in oval table` }[shape];
        const how = +v.sp === 30 ? 'with room to work' : +v.sp === 20 ? 'close together' : 'for dinner';
        const more = sp > +v.sp ? ` Your ${n1(v.c)} in chairs need ${n1(sp)} in each, so they set the count.` : reach > 72 ? ' The middle is out of reach, so plan a lazy Susan or a centerpiece.' : W < 30 ? ' It is narrow, so plates on both sides will nearly touch.' : close > r.n ? ` Push the chairs closer and ${close} can fit.` : '';
        const where = r.side ? (r.end ? `${r.side} on each side, ${r.end} at each end` : 'Facing each other') : 'Spread around the edge';
        return { say: `A ${size} seats ${r.n} ${how}.${more}`, stats: [['Seats', String(r.n), where], ['Each person gets', Math.floor(r.place) + ' in', 'Of table edge, along the side'.replace(', along the side', r.side ? ' on the long sides' : '')], ['Smallest room', `${ft(L + 72)} × ${ft(W + 72)}`, '36 in clear all around']], plan: draw(shape, L, W, r, v.c) };
      },
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['seats', make]);
})(typeof window !== 'undefined' ? window : globalThis);
