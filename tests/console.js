module.exports = (S, a) => {
  const T = S.TOOLS.console, d = S.defaults('console'), val = (v, i) => T.calc({ ...d, ...v }).stats[i][1];
  // 84 in sofa: half 42, two-thirds 56, three-quarters 63. 50 in hall less a 36 in walkway leaves 14.
  a.deepEqual(T.sofa(84, 33), { lo: 42, mid: 56, hi: 63, low: 31, high: 33 });
  a.equal(val({}, 0), '42 to 63 in'); a.equal(val({}, 1), '31 to 33 in'); a.equal(val({ shape: 'end' }, 0), '23 to 25 in'); a.equal(val({ shape: 'end' }, 1), '27 in');
  a.equal(val({ shape: 'entry' }, 0), '10 to 14 in'); a.equal(val({ shape: 'entry' }, 1), '36 to 48 in'); a.equal(val({ shape: 'entry', hw: 46 }, 0), '10 in'); a.ok(T.calc({ ...d, shape: 'entry', hw: 45 }).bad);
  const clean = (v) => { const h = S.results('console', { ...d, ...v }); a.ok(!/NaN|undefined|null|Infinity|-\d/.test(h.replace(/rotate\([^)]*\)/g, '')), JSON.stringify(v) + h.match(/.{20}(NaN|undefined|null|Infinity|-\d).{20}/)); };
  let last = 0;
  for (let s = 48; s <= 144; s += 4) { const r = T.sofa(s, 33); a.ok(r.lo < r.mid && r.mid < r.hi && r.hi < s && r.mid >= last); last = r.mid; for (const b of [24, 28.5, 33, 44]) clean({ s, b }); }
  for (let ah = 18; ah <= 34; ah += .5) clean({ shape: 'end', ah });
  for (let wl = 3; wl <= 14; wl += .5) { let deep = 0; for (let hw = 36; hw <= 144; hw += 1.5) { const v = { shape: 'entry', wl, hw }, r = T.entry(wl * 12, hw), c = T.calc({ ...d, ...v }); clean(v); a.ok(r.deep >= deep); deep = r.deep; a.ok(r.lo <= r.hi && r.hi <= wl * 12); a.equal(c.bad, hw < 46); if (!c.bad) a.ok(hw - r.deep >= 36, 'walkway kept'); } }
};
