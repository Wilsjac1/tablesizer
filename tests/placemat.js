module.exports = (S, a) => {
  const { count, MATS } = S.TOOLS.placemat;
  a.equal(count('round', 48, 48, 'c15').n, 6); a.equal(count('round', 48, 48, 'r18').n, 4); a.equal(count('round', 60, 60, 'c15').n, 8); a.equal(count('round', 60, 60, 'r18').n, 6);
  a.equal(count('rect', 72, 36, 'r18').n, 6); a.equal(count('rect', 72, 36, 'r18').between, 6); a.equal(count('rect', 72, 36, 'r18').middle, 12); a.equal(count('rect', 96, 42, 'r20').n, 8); a.equal(count('rect', 72, 24, 'r20').sides, 1);
  // Every pair of mats, checked as real shapes: corners of one mat are never inside another.
  const corners = (m, at, t) => [[m.w / 2, at], [m.w / 2, at - m.d], [-m.w / 2, at], [-m.w / 2, at - m.d]].map(([x, y]) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)]);
  for (const id in MATS) for (let D = 36, last = 0; D <= 144; D += 1) {
    const m = MATS[id], r = count('round', D, D, id), t = 2 * Math.PI / r.n;
    a.ok(r.n >= last, 'bigger table, never fewer'); last = r.n; a.ok(r.n <= r.seats && r.n >= 2);
    if (m.r) a.ok(2 * r.at * Math.sin(Math.PI / r.n) >= 2 * m.r - .26);
    else for (const [x, y] of corners(m, r.at, t)) { a.ok(Math.hypot(x, y) <= D / 2 + .01, 'mat stays on the table'); a.ok(!(Math.abs(x) < m.w / 2 - .01 && y < r.at - .01 && y > r.at - m.d + .01), 'mats overlap'); }
  }
  for (const mat in MATS) for (const shape of ['rect', 'round']) for (let L = 36; L <= 144; L += 1) for (const W of [24, 26, 28, 30, 36, 42, 60]) {
    const h = S.results('placemat', { shape, L, W, mat }), r = count(shape, L, W, mat), m = MATS[mat];
    a.ok(!/NaN|undefined|null|Infinity|-\d/.test(h.replace(/rotate\([^)]*\)/g, '')), [shape, L, W, mat].join());
    a.ok(r.middle >= 0 && (r.between === null || r.between >= 0) && r.n >= 1);
    if (shape === 'rect' && r.side) a.ok((r.side - 1) * 24 + m.w <= L - r.ends * m.d);
  }
};
