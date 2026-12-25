module.exports = (S, a) => {
  const T = S.TOOLS.sideboard, z = T.size;
  const six = z('dining', 'sideboard', 72, 144, 62); a.deepEqual([six.len, six.D, six.walk], [54, 20, 42]);
  a.deepEqual([z('dining', 'sideboard', 72, 144, 54).D, z('dining', 'sideboard', 72, 144, 54).walk], [18, 36], 'gets shallower to keep 36 in');
  a.equal(z('dining', 'buffet', 72, 60, 62).len, 48, 'the wall wins'); a.equal(z('conf', 'credenza', 120, 240, 72).len, 90); a.equal(z('conf', 'credenza', 240, 480, 72).len, 96);
  for (const place of ['dining', 'conf', 'wall']) for (const piece of Object.keys(T.PIECE)) for (const L of [48, 60, 72, 96, 131, 240]) for (const gap of [36, 52, 54, 58, 62, 120]) {
    let last = 0;
    for (const wall of [3, 3.5, 4, 5, 6.3, 8, 12, 25, 40]) {
      const w = Math.round(wall * 12), r = z(place, piece, L, w, gap), v = { shape: place, piece, L, wall, gap }, c = T.calc(v), h = S.results('sideboard', v);
      a.ok(r.len >= last, 'a longer wall never shrinks it'); last = r.len;
      a.ok(!r.fits || (r.len + 12 <= w && r.len <= 96), 'fits the wall'); a.equal(r.walk + r.D, gap); a.ok(r.walk > 0);
      if (gap >= 54) a.ok(r.walk >= 36, 'keeps the walkway when it can');
      a.equal(c.bad, !r.fits || r.walk < 36); a.equal(c.stats.length, 3);
      a.ok(!/NaN|undefined|null|Infinity|-\d/.test(h.replace(/rotate\([^)]*\)/g, '')), JSON.stringify(v));
    }
  }
};
