module.exports = (S, a) => {
  const r = S.TOOLS.runner.runner;
  a.equal(r(72, 36, 6).want, 84); a.equal(r(72, 36, 6).best, 90); a.equal(r(72, 36, 6).drop, 9); a.equal(r(72, 36, 6).width, 12); a.equal(r(72, 36, 6).side, 12);
  a.equal(r(96, 42, 6).best, 108); a.equal(r(96, 42, 6).drop, 6); a.equal(r(96, 42, 6).width, 14); a.equal(r(60, 36, 6).best, 72);
  a.equal(r(48, 48, 6).want, 60); a.equal(r(84, 42, -6).best, 72); a.equal(r(144, 48, 6).best, null);
  for (const shape of ['rect', 'round']) for (let L = 36; L <= 160; L += 1) for (const W of [24, 36, 42, 60]) for (const hang of ['6', '10', '-6']) {
    const x = r(L, shape === 'round' ? L : W, +hang), h = S.results('runner', { shape, L, W, hang });
    a.ok(!/NaN|undefined|null|Infinity|-\d/.test(h), [shape, L, W, hang].join());
    if (x.best) a.ok(+hang > 0 ? x.drop >= 4 && x.drop <= 12 : x.drop <= -3 && x.drop >= -12);
    a.ok(x.width >= 10 && x.width <= 18 && x.side > 0);
  }
};
