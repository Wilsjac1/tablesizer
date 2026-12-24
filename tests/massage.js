module.exports = (S, a) => {
  const M = S.TOOLS.massage;
  a.deepEqual(M.heights(66), { low: 28, high: 33 }); a.equal(M.heights(72).high, 36, 'half the height, AMTA');
  a.deepEqual(M.space({ L: 144, W: 120 }, 30), { end: 30, side: 45 }); a.deepEqual(M.space({ L: 156, W: 102 }, 30), { end: 36, side: 36 });
  let last = 0;
  for (let h = 48; h <= 83; h++) { const t = M.heights(h); a.ok(t.low >= last && t.high > t.low); last = t.low; }
  for (const [hf, hi] of [[4, 0], [5, 0], [5, 6], [6, 11]]) for (const w of ['25', '28', '30', '32']) for (let rl = 6; rl <= 24; rl += 1.5) for (let rw = 5; rw <= 24; rw += 1.5) {
    const v = { hf, hi, w, rl, rw }, r = S.TOOLS.massage.calc(v), L = Math.max(rl, rw) * 12, W = Math.min(rl, rw) * 12;
    a.equal(!r.bad, L >= 144 && W >= +w + 60, JSON.stringify(v)); a.ok(!/NaN|undefined|null|Infinity|="-|-\d+ in/.test(S.results('massage', v)), JSON.stringify(v));
  }
};
