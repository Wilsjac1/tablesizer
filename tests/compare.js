module.exports = (S, a) => {
  const T = S.TOOLS.compare, d = S.defaults('compare'), t = (s, L, W) => T.about(s, L, W || L);
  // Known answers, the same as the other calculators on the site
  for (const [s, L, W, n] of [['rect', 72, 36, 6], ['rect', 84, 40, 6], ['rect', 96, 42, 8], ['rect', 48, 48, 4], ['rect', 60, 60, 8], ['round', 48, 0, 6], ['round', 60, 0, 8], ['oval', 72, 42, 6]]) a.equal(t(s, L, W).n, n, s + L);
  a.equal(t('rect', 72, 36).area, 18); a.ok(Math.abs(t('round', 60).area - 19.635) < .01); a.equal(t('round', 60).reach, 30);
  a.ok(Math.abs(t('oval', 72, 42).area / t('rect', 72, 42).area - Math.PI / 4) < 1e-9, 'an oval is 21% smaller'); a.deepEqual(t('rect', 36, 72), t('rect', 72, 36));
  const same = S.TOOLS.compare.calc({ ...d, shape: 'rect', L: 72, W: 36, shape2: 'rect', L2: 72, W2: 36 }); a.ok(/same number and needs the same room/.test(same.say));
  const sh = ['rect', 'oval', 'round'], Ls = [24, 36.5, 48, 60, 96, 180], Ws = [20, 36, 72];
  for (const s of sh) for (const L of Ls) for (const W of Ws) { const x = t(s, L, W); a.ok(x.n >= 2 && x.area > 0 && x.reach > 0 && x.reach <= x.L / 2, s + L); a.ok(t(s, L + 12, Math.min(W, L + 12)).n >= t(s, L, Math.min(W, L)).n || L === W, 'longer never seats fewer ' + s + L + 'x' + W);
    for (const s2 of sh) for (const L2 of Ls) for (const W2 of Ws) { const h = S.results('compare', { shape: s, L, W, shape2: s2, L2, W2 }); a.ok(!/NaN|undefined|null|Infinity|-\d/.test(h.replace(/rotate\([^)]*\)/g, '')), [s, L, W, s2, L2, W2] + h.slice(0, 200)); a.equal((h.match(/width="18"/g) || []).length, 1 + x.n + t(s2, L2, W2).n, 'one chair per seat'); } }
};
