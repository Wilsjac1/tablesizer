module.exports = (S, a, fs) => {
  const T = S.TOOLS.eventspace, d = S.defaults('eventspace');
  a.equal(T.floor(34).text, '12 × 15 ft'); a.equal(T.floor(50).text, '15 × 15 ft'); a.equal(T.floor(0), null); // 34 × 4.5 = 153, 50 × 4.5 = 225 sq ft
  a.equal(T.solve(d).q, 13); a.equal(T.solve({ ...d, front: 'head' }).q, 12);
  for (const t of ['o60', 'o72', 'r8', 'r6']) for (const dance of ['none', 'third', 'half']) for (const food of ['plated', 'buffet']) for (const front of ['none', 'head', 'stage', 'both']) {
    let last = 0;
    for (const n of [20, 27, 45, 60, 88, 100, 135, 150, 200, 260, 333, 400]) {
      const v = { n, t, dance, food, front }, r = T.solve(v), id = JSON.stringify(v), E = S.EVENT[t];
      const hx = (E.D || (r.turned ? E.W : E.L)) / 2, hy = (E.D || (r.turned ? E.L : E.W)) / 2;
      a.equal(r.tables.length, Math.ceil((n - (r.head ? 8 : 0)) / E.seats), id);
      a.ok(r.area >= last * .93, id + ' shrinks'); last = Math.max(last, r.area);
      a.ok(Math.max(r.L / r.W, r.W / r.L) <= 2.1, id + ' shape');
      r.tables.forEach(([x, y], i) => {
        a.ok(x - hx >= 47.9 && y - hy >= 35.9 && x + hx <= r.L - (r.bl ? 161 : 47.9) && y + hy <= r.W - 35.9, id + ' off the wall');
        if (r.d) a.ok(x - hx >= r.dx + r.d.L + 71.9 || y + hy <= r.W / 2 - r.d.W / 2 - 71 + 12 || y - hy >= r.W / 2 + r.d.W / 2 + 71 - 12, id + ' clear of the dance floor');
        for (let j = 0; j < i; j++) a.ok(Math.abs(x - r.tables[j][0]) >= 2 * hx + 35.9 || Math.abs(y - r.tables[j][1]) >= 2 * hy + 35.9, id + ' tables apart');
      });
      if (r.d) a.ok(r.dx + r.d.L < r.L - (r.bl ? 66 : 0) && r.d.area >= Math.floor(n * (dance === 'half' ? .5 : 1 / 3)) * 4.5, id);
      const h = S.results('eventspace', v); a.ok(!/NaN|undefined|null|Infinity|-\d/.test(h.replace(/rotate\([^)]*\)/g, '')), id); a.equal((h.match(/class="seat"/g) || []).length, n, id + ' a chair for everyone');
    }
  }
};
