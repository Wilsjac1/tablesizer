module.exports = (S, a) => {
  const T = S.TOOLS.desksize, z = T.size;
  a.deepEqual([z(2, '27', 'screen', 'straight').W, z(2, '27', 'screen', 'straight').D], [60, 30], 'two 27 in screens');
  a.deepEqual([z(1, '24', 'screen', 'straight').W, z(1, '24', 'screen', 'straight').D], [48, 24], 'one 24 in screen');
  a.deepEqual([z(2, '27', 'guest', 'straight').W, z(2, '27', 'guest', 'straight').D], [72, 36], 'executive desk');
  a.equal(z(2, '27', 'screen', 'ell').side, 72, '30 in top plus 42 in return');
  a.equal(z(2, '27', 'guest', 'straight').floor, 120);
  for (const s of ['24', '27', '32', '34']) for (const work of ['screen', 'paper', 'guest']) for (const shape of ['straight', 'ell']) {
    let last = 0;
    for (const n of [0, 1, 2, 3]) {
      const x = z(n, s, work, shape);
      a.ok(x.W >= last, 'more screens never need a narrower desk'); last = x.W;
      a.ok(x.sp + 11 <= x.W, 'screens fit on the desk'); a.ok(x.cx - x.sp / 2 >= 3.9 && x.cx + x.sp / 2 <= x.W - 3.9, 'screens stay on the desk');
      a.ok(x.see >= 20 && x.see <= 40, 'inside the OSHA range'); a.ok(!n || x.see <= T.SCREEN[s].max);
      for (const wall of [3, 4, 5.5, 6, 10, 30]) {
        const v = { n: String(n), s, work, shape, wall }, h = S.results('desksize', v), r = T.calc(v);
        a.ok(!/NaN|undefined|null|Infinity/.test(h), JSON.stringify(v)); a.equal(r.stats.length, 3); a.equal(r.bad, x.W > wall * 12); a.ok(!/-\d/.test(h.replace(/rotate\([^)]*\)/g, '')), 'no negative numbers');
      }
    }
  }
};
