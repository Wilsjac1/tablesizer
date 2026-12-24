module.exports = (S, a) => {
  const T = S.TOOLS.livingrug, rug = (s, l, w, legs) => { const r = T.pick(s, l * 12, w * 12, legs); return `${r.D / 12}x${r.W / 12} ${r.k}`; };
  // Known answers: 84 in sofa on an 8 x 10 is 18 in past each end
  a.equal(rug(84, 15, 12, 'front'), '8x10 front'); a.equal(rug(84, 18, 14, 'all'), '10x14 all'); a.equal(rug(84, 15, 12, 'all'), '9x12 most');
  a.equal(rug(108, 15, 12, 'front'), '8x10 front'); a.equal(rug(109, 20, 14, 'front'), '9x12 front'); a.equal(rug(84, 10, 11, 'front'), '5x8 small'); a.equal(rug(130, 13, 20, 'front'), '8x10 short');
  a.equal(T.calc({ s: 84, rl: 15, rw: 12, legs: 'front' }).stats[1][1], '18 in');
  // The chart: each rug works at its longest sofa in its smallest room, and not one inch tighter
  for (const [k, legs] of [['SMALL', 'front'], ['FRONT', 'front'], ['MOST', 'all'], ['ALL', 'all']]) for (const r of T.chart[k].map(T.kit(k))) {
    const s = r.W - 12, L = r.W + 24, R = legs === 'all' ? r.D + 24 : 36 - r.under + r.D + 12;
    a.equal(T.pick(s, L, R, legs).D, r.D); a.notEqual(T.pick(s, L, R - 1, legs).D, r.D); a.notEqual(T.pick(s, L - 1, R, legs).D, r.D);
  }
  for (const legs of ['front', 'all']) for (let s = 48; s <= 144; s += 8) for (let L = 8; L <= 40; L += 2) { let last = 0; for (let R = 8; R <= 40; R++) {
    const v = { s, rl: L, rw: R, legs }, r = T.pick(s, L * 12, R * 12, legs), c = T.calc(v), out = S.results('livingrug', v);
    a.ok(!/NaN|undefined|null|Infinity/.test(out), JSON.stringify(v)); a.equal(c.stats.length, 3);
    a.ok(r.W + 24 <= L * 12 && r.D + 24 <= R * 12, 'rug leaves floor ' + JSON.stringify(v));
    if (r.k === 'front' || r.k === 'all' || r.k === 'most') { a.ok(r.W >= s + 12); a.equal(r.under + r.chair + r.table + 2 * r.gap, r.D, 'furniture adds up to the rug'); }
    if (r.k === 'all') a.ok(!c.bad);
    if (s <= L * 12) { a.ok(parseInt(c.stats[2][1], 10) * 12 >= r.D, 'room can take what we suggest'); a.ok(r.D >= last || legs === 'all', 'more room never means a smaller rug'); last = r.D; }
  } }
};
