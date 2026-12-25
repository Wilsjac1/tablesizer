module.exports = (S, a) => {
  const T = S.TOOLS.oval, z = (shape, n, sp = 24) => { const t = T.size(shape, n, sp); return [t.L, t.W]; };
  a.deepEqual([2, 4, 5, 8, 9, 12].map((n) => z('square', n)[0]), [30, 36, 60, 60, 84, 84]);
  a.deepEqual([4, 6, 8, 10, 12].map((n) => z('oval', n)), [[48, 36], [72, 42], [96, 44], [120, 44], [144, 48]]);
  const seats = S.TOOLS.seats;
  for (const shape of ['square', 'oval']) for (const sp of ['24', '28']) {
    let was = 0;
    for (let n = 2; n <= 16; n++) {
      const t = T.size(shape, n, +sp); a.ok(t.n >= n && t.L >= was); was = t.L;
      if (seats) a.equal(seats.seat(shape, t.L, t.W, +sp).n, t.n, 'same count as the seating calculator');
      for (const [rl, rw] of [[7, 7], [10, 14], [12, 12], [16, 12], [40, 7], [40, 40]]) {
        const v = { shape, n, sp, rl, rw }, r = T.calc(v), room = [rl * 12, rw * 12].sort((x, y) => y - x);
        a.ok(!/NaN|undefined|null|Infinity|-\d/.test(S.results('oval', v).replace(/rotate\([^)]*\)/g, '')), JSON.stringify(v));
        a.equal(r.bad, !(room[0] >= t.L + 72 && room[1] >= t.W + 72)); a.equal(r.stats.length, 3);
        a.equal((r.plan.match(/<g /g) || []).length, t.n, 'one chair for each seat');
      }
    }
  }
};
