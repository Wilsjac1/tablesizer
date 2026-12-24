const { TP } = require('../calc.js');
module.exports = (S, a, fs) => {
  const T = S.TOOLS.meetroom, d = S.defaults('meetroom'), size = (o) => T.size({ ...d, ...o });
  // Known answers from the conference table size chart
  a.deepEqual([6, 8, 10, 12, 20, 22].map((n) => { const r = size({ n }); return [r.RL, r.RW]; }), [[14, 12], [17, 12], [20, 13], [23, 13], [35, 14], [38, 14]]);
  a.deepEqual(size({ n: 4, type: 'huddle', sp: '30' }).t, { L: 42, W: 42, round: true });
  a.equal(size({ type: 'board' }).L - size({}).L, 20);
  for (let n = 2; n <= 22; n++) for (const sp of ['30', '36', '42']) {
    if (n >= 6) { const m = TP.tableFor('rectangle', n, +sp), r = size({ n, sp }); if (m.L >= 60) a.deepEqual([r.t.L, r.t.W], [m.L, m.W], 'same table as calc.js ' + n + '@' + sp); a.ok(TP.seatsFor(r.t.L, +sp) >= n); }
    if (n <= 6) { const m = TP.tableFor('round', n, +sp); a.equal(size({ n, sp, type: 'huddle' }).t.L, m.L); }
    for (const type of ['huddle', 'meeting', 'board']) for (const end of ['use', 'skip']) {
      const v = { n, sp, type, end }, r = T.size(v), h = S.results('meetroom', v);
      a.ok(r.RL * 12 >= r.L && r.RW * 12 >= r.W && r.L - r.t.L >= 96 && r.W - r.t.W >= 96, 'clearance');
      a.ok(!/NaN|undefined|null|Infinity/.test(h)); a.equal((h.match(/class="seat"/g) || []).length, n, 'one chair each ' + JSON.stringify(v));
      if (n > 2 && !(type === 'huddle' && n === 7)) a.ok(r.L >= T.size({ ...v, n: n - 1 }).L, 'grows with people');
    }
  }
  a.ok(T.calc({ ...d, type: 'huddle', n: 9 }).bad);
};
