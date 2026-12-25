module.exports = (S, a) => {
  const T = S.TOOLS.seats, d = S.defaults('seats'), n = (shape, L, W, sp = 24) => T.seat(shape, L, W || L, sp).n;
  // Same answers as the dining and round pages
  for (const sp of [20, 24, 30]) for (let L = 48; L <= 180; L += 6) { a.equal(n('rect', L, 40, sp), S.diningSeats(L, sp), L + '@' + sp); a.equal(n('round', L, 0, sp), S.roundSeats(L, sp)); }
  for (const [L, x] of [[48, 4], [60, 4], [72, 6], [96, 8], [120, 10], [144, 12]]) a.equal(n('rect', L, 40), x);
  for (const [s, x] of [[24, 2], [30, 2], [36, 4], [48, 4], [54, 4], [60, 8], [72, 8]]) a.equal(n('square', s), x, 'square ' + s);
  for (const [L, W, x] of [[60, 60, 8], [72, 42, 6], [96, 44, 8], [48, 48, 6], [66, 48, 6]]) a.equal(n('oval', L, W), x, 'oval ' + L);
  a.equal(n('round', 72), 9); a.equal(n('round', 60), 8);
  // A wide chair takes over from the spacing: 24 + 2 = 26 in each leaves one per side at 72 in
  a.ok(/seats 4 for dinner/.test(T.calc({ ...d, c: 24 }).say));
  a.ok(/seats 6 for dinner/.test(T.calc({ ...d, c: 22 }).say));
  const rad = Math.PI / 180;
  for (const shape of ['rect', 'square', 'round', 'oval']) for (const W of shape === 'rect' || shape === 'oval' ? [24, 36, 42, 60, 84] : [40]) for (const sp of ['20', '24', '30']) for (const c of [14, 18, 24, 30]) {
    let was = 0;
    for (let L = 24; L <= 240; L += 4) {
      const v = { shape, L, W, sp, c }, r = T.calc(v), k = +r.stats[0][1], html = S.results('seats', v);
      a.ok(!/NaN|undefined|null|Infinity|-\d/.test(html.replace(/rotate\([^)]*\)/g, '')), JSON.stringify(v));
      a.ok(k >= 2 && Number.isInteger(k)); if (L >= W) { a.ok(k >= was, 'longer never seats fewer ' + JSON.stringify(v)); was = k; }
      const ch = [...r.plan.matchAll(/rotate\(([-\d.]+) ([\d.]+) ([\d.]+)\)/g)].map((m) => m.slice(1).map(Number)); a.equal(ch.length, k, 'one chair for each seat');
      // chair backs, 15 in out from the edge, never land on each other
      const at = ch.map(([t, x, y]) => [x - Math.sin(t * rad) * 15, y + Math.cos(t * rad) * 15]);
      for (let i = 0; i < k; i++) for (let j = 0; j < i; j++) a.ok(Math.hypot(at[i][0] - at[j][0], at[i][1] - at[j][1]) >= c - 1, 'chairs apart ' + JSON.stringify(v));
    }
  }
};
