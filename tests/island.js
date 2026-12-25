module.exports = (S, a, fs) => {
  const T = S.TOOLS.island, d = S.defaults('island'), c = (v) => T.calc({ ...d, ...v });
  a.deepEqual([1, 2, 3, 4, 6].map((n) => c({ n }).L), [48, 48, 72, 96, 144]);
  a.deepEqual(['30', '36', '42'].map((h) => c({ h }).ov), [18, 15, 12]); // NKBA knee space
  a.deepEqual(c({}).need, { L: 144, W: 116 }); // 72 + 36 + 36, and 42 + 42 + 32
  a.equal(c({}).back, 48); a.equal(c({}).cook, 42);
  a.ok(c({ rl: 12, rw: 10 }).back === 36 && !c({ rl: 12, rw: 10 }).bad); a.ok(c({ rl: 11.9, rw: 10 }).bad); a.ok(c({ rl: 12, rw: 9.5 }).bad);
  a.equal(c({ n: 5, rl: 12, rw: 10 }).alt, 3);
  for (let n = 1; n <= 8; n++) for (const h of ['30', '36', '42']) for (const D of [30, 36, 42.5, 60]) for (const rl of [8, 11, 14, 22, 30]) for (const rw of [6, 9, 12, 16, 24]) {
    const v = { n, h, D, rl, rw }, r = T.calc(v), html = S.results('island', v);
    a.ok(!/NaN|undefined|null|Infinity|-\d/.test(html), JSON.stringify(v));
    if (!r.bad) a.ok(r.back >= 32 && r.cook >= 42 && r.end >= 36, JSON.stringify(v));
    if (!r.bad && n > 1) a.ok(!T.calc({ ...v, n: n - 1 }).bad, 'fewer stools must still fit ' + JSON.stringify(v));
    if (r.alt) a.ok(!T.calc({ ...v, n: r.alt }).bad);
  }
  const g = fs.readFileSync('kitchen-island-size.html', 'utf8');
  a.ok(g.includes('data-tool="island"') && g.includes('bar-stool-height.html') && g.includes('kb.nkba.org'));
};
