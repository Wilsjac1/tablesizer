module.exports = (S, a) => {
  const T = S.TOOLS.nightstand, stat = (h, bed, w, i) => T.calc({ h, bed, w }).stats[i][1];
  // 11 ft wall, queen: (132 - 60) / 2 = 36 beside the bed, less 4 at the bed and 2 at the wall
  a.equal(stat(25, 'queen', 11, 1), '30 in each'); a.equal(stat(25, 'queen', 10, 1), '24 in each'); a.equal(stat(25, 'king', 12, 1), '28 in each');
  a.equal(stat(25, 'queen', 11, 0), '25 to 27 in'); a.equal(stat(25, 'king', 7, 1), 'None'); a.equal(stat(25, 'king', 8, 1), '12 in');
  a.deepEqual(['twin', 'full', 'queen', 'king', 'cal'].map((k) => T.BED[k].W), [38, 54, 60, 76, 72]);
  for (const bed in T.BED) for (const h of [14, 25, 33.5, 40]) { let last = -99; for (let w = 5; w <= 24; w += .5) {
    const v = { h, bed, w }, W = w * 12, c = T.calc(v), f = T.widest(bed, W), out = S.results('nightstand', v);
    a.ok(!/NaN|undefined|null|Infinity|-\d/.test(out.replace(/rotate\([^)]*\)/g, '')), JSON.stringify(v)); a.equal(c.stats.length, 3);
    a.ok(f.pair >= last); last = f.pair;
    if (!c.bad) { a.ok(2 * (f.pair + 6) + T.BED[bed].W <= W, 'pair fits the wall'); a.ok(parseInt(c.stats[2][1], 10) <= f.pair, 'good width fits'); }
    else a.ok(f.pair < 12, 'a pair is only ruled out under 12 in');
  } }
};
