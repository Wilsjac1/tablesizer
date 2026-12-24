module.exports = (S, a) => {
  const f = S.TOOLS.vanity.fit;
  a.deepEqual([f(66).top, f(66).seat, f(66).eye, f(66).clear], [29, 17, 47, 23]); a.deepEqual([f(64).top, f(64).eye, f(68).eye], [28.5, 45.5, 48]);
  a.equal(f(66, 36).seat, 24); a.equal(f(66, 36).lift, 7); a.equal(f(80, 30).lift, 0);
  let last = 0;
  for (let h = 48; h <= 83; h++) {
    a.equal(f(h).seat, S.desk(h).seat, 'same seat as the desk page'); a.ok(f(h).top >= last); last = f(h).top;
    for (const top of [0, 30, 32, 36]) { const x = f(h, top); a.equal(x.top - x.seat, 12); a.ok(x.clear < x.top && x.eye > x.top, h + ' ' + top); }
    for (const top of ['best', '30', '32', '36']) a.ok(!/NaN|undefined|null|Infinity|="-/.test(S.results('vanity', { hf: Math.floor(h / 12), hi: h % 12, top })), h + top);
  }
};
