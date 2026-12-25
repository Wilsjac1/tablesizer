module.exports = (S, a, fs) => {
  const T = S.TOOLS.stool, d = S.defaults('stool'), c = (v) => T.calc({ ...d, ...v });
  a.deepEqual([c({ H: 36, u: 1 }).lo, c({ H: 36, u: 1 }).hi], [24, 26]); a.deepEqual([c({ H: 42, u: 1 }).lo, c({ H: 42, u: 1 }).hi], [30, 32]);
  a.deepEqual([30, 36, 42, 46].map((H) => c({ H }).kind), ['dining chairs', 'counter stools', 'bar stools', 'extra-tall stools']);
  a.deepEqual([72, 96, 120].map((R) => c({ R }).n), [3, 4, 5]); // one stool for every 2 ft
  a.equal(c({ R: 96, w: 24 }).n, 3); a.equal(c({ H: 36, u: 5 }).hi, 22);
  let last = 0;
  for (let H = 28; H <= 47; H += .5) { a.ok(c({ H }).hi >= last); last = c({ H }).hi; }
  for (const H of [28, 30, 33.5, 36, 39, 42, 47]) for (const u of [.5, 1.5, 4, 6]) for (const R of [36, 47, 72, 100, 240]) for (const w of [14, 17, 19, 26]) {
    const v = { H, u, R, w }, r = T.calc(v), html = S.results('stool', v);
    a.ok(!/NaN|undefined|null|Infinity|-\d/.test(html), JSON.stringify(v));
    a.ok(r.n >= 1 && r.n * r.pitch <= R && r.gap >= 6 && r.hi - r.lo >= 1 && r.hi <= H - 10, JSON.stringify(v) + JSON.stringify([r.lo, r.hi, r.gap]));
  }
  const g = fs.readFileSync('bar-stool-height.html', 'utf8');
  a.ok(g.includes('data-tool="stool"') && g.includes('kitchen-island-size.html') && g.includes('counter-height-table-size.html'));
};
