module.exports = (S, a) => {
  const T = S.TOOLS.bench;
  a.deepEqual(T.seatFor(30, 1), { lo: 17, hi: 19 }); a.deepEqual(T.seatFor(36, 1), { lo: 23, hi: 25 });
  a.deepEqual([48, 60, 72, 84, 96].map((L) => T.benchFor(L, 4)), [36, 48, 60, 72, 84]);
  a.equal(T.benchFor(96, 12), 68); a.equal(T.benchFor(36, 30), 0);
  a.deepEqual([48, 72, 96, 120].map((L) => T.perSide(L, 4, 18)), [1, 2, 3, 4]); a.equal(T.perSide(72, 4, 24), 1);
  a.equal(T.perSide(72, 6, 18), 2, 'same example as the dining table page');
  for (let L = 48; L <= 180; L += 6) a.equal(2 * T.perSide(L, 0, 18) + 2, Math.max(4, S.diningSeats(L, 24)), 'same as the dining page at ' + L);
  for (const h of [26, 29.5, 30, 36, 44]) for (const t of [0.5, 1, 3.5, 6]) for (const g of [0, 4, 12, 30]) for (const c of [14, 18, 24, 30]) {
    let k0 = 0, b0 = 0;
    for (let L = 36; L <= 192; L += 6) {
      const v = { h, t, L, g, c }, r = T.calc(v), k = T.perSide(L, g, c), b = T.benchFor(L, g);
      a.ok(!/NaN|undefined|null|Infinity|-\d/.test(S.results('bench', v).replace(/rotate\([^)]*\)/g, '')), JSON.stringify(v));
      a.ok(k >= k0 && b >= b0); k0 = k; b0 = b; a.equal(r.stats.length, 3);
      a.ok(k * (c + 2) <= Math.max(0, L - 2 * g), 'chairs fit between the legs ' + JSON.stringify(v)); a.ok(b === 0 || b <= L - 2 * g - 4);
    }
  }
};
