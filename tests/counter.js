module.exports = (S, a, fs) => {
  const T = S.TOOLS.counter, d = S.defaults('counter'), c = (v) => T.calc({ ...d, ...v });
  a.deepEqual([4, 6, 8, 10].map((n) => c({ n }).L), [48, 72, 96, 120]); // same math as the dining table page
  a.deepEqual([2, 3, 4, 6, 8].map((n) => c({ n, shape: 'round' }).L), [30, 30, 36, 48, 60]);
  a.deepEqual([4, 5, 8, 12].map((n) => c({ n, h: '42', shape: 'stand' }).q), [1, 2, 2, 3]);
  a.ok(c({ h: '30', shape: 'stand' }).bad && !c({ h: '42', shape: 'stand' }).bad);
  a.ok(c({ kid: 'yes' }).bad && !c({ kid: 'yes', h: '30' }).bad);
  a.ok(S.results('counter', { ...d, h: '42', shape: 'stand' }).includes('114 in round')); // 30 + 42 + 42
  for (const shape of ['rect', 'round', 'stand']) for (const h of ['30', '36', '42']) for (const kid of ['no', 'yes']) { let last = 0; for (let n = 2; n <= 12; n++) {
    const v = { n, h, shape, kid }, r = T.calc(v), html = S.results('counter', v);
    a.ok(!/NaN|undefined|null|Infinity|-\d/.test(html), JSON.stringify(v) + html.match(/.{30}-\d.{10}/));
    a.ok(r.L * r.q >= last); last = r.L * r.q;
    if (shape === 'round') a.ok(Math.PI * r.L / n >= 22.4, 'edge each ' + n);
  } }
  const g = fs.readFileSync('counter-height-table-size.html', 'utf8');
  a.ok(g.includes('data-tool="counter"') && g.includes('kitchen-island-size.html') && g.includes('bar-stool-height.html') && g.includes('dining-table-dimensions.html'));
};
