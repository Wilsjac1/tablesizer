module.exports = (S, a) => {
  const T = S.TOOLS.workbench, H = T.height;
  for (let h = 48; h <= 95; h++) { const d = S.desk(h), b = T.body(h); a.deepEqual([b.sit, b.stand, b.seat], [d.sit, d.stand, d.seat], 'same body measurements as the desk calculator'); }
  a.equal(T.body(68).stand, 42.5); a.equal(H(68, 'heavy', 2).top, 30.5); a.equal(H(68, 'general', 2).top, 37.5); a.equal(H(68, 'precise', 2).top, 42.5); a.equal(H(68, 'cutting', 5).top, 39.5, 'fabric has no thickness');
  a.equal(H(68, 'drafting', 0).top, 40.5); a.equal(H(68, 'sewing', 0).top, 26.5);
  for (const kind of Object.keys(T.WORK)) for (const t of [0, 1, 2, 3.5, 8]) {
    let last = 0;
    for (let h = 48; h <= 95; h++) {
      const r = H(h, kind, t); a.ok(r.top >= last, kind + ' rises with your height'); last = r.top;
      if (kind === 'sewing') { a.ok(r.top >= r.legs && r.over >= 0, 'room for your legs'); if (t === 0) a.ok(r.over <= 1, 'a machine set in the table meets the elbow'); }
      else if (r.lo) a.ok(r.lo <= r.top && r.top <= r.hi, 'inside the published range');
      const v = { hf: Math.floor(h / 12), hi: h % 12, shape: kind, t }, out = T.calc(v), html = S.results('workbench', v);
      a.ok(!/NaN|undefined|null|Infinity|-\d/.test(html), JSON.stringify(v)); a.equal(out.stats.length, 3);
    }
    if (kind !== 'sewing') a.ok(H(68, 'heavy', t).top < H(68, 'general', t).top && H(68, 'general', t).top < H(68, 'precise', t).top);
  }
};
