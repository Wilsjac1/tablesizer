module.exports = (S, a) => {
  const f = S.TOOLS.chandelier.light;
  a.deepEqual(f(48, 48, 8, '1').size, [24, 32]); a.deepEqual(f(60, 60, 8, '1').size, [30, 40]); a.deepEqual(f(36, 36, 8, '1').size, [18, 24]);
  a.deepEqual(f(72, 40, 8, '1').hang, [30, 36]); a.deepEqual(f(72, 40, 9, '1').hang, [33, 39]); a.deepEqual(f(72, 40, 10, '1').hang, [36, 42]);
  a.deepEqual(f(72, 40, 8, '1').drop, [30, 36]); a.deepEqual(f(72, 40, 8, 'l').size, [24, 48]);
  a.equal(f(96, 42, 8, '2').step, 32); a.equal(f(96, 42, 8, '3').step, 24); a.ok(!f(60, 42, 8, '2').ok); a.ok(!f(84, 42, 8, '3').ok);
  for (const shape of ['rect', 'round']) for (let L = 36; L <= 168; L += 6) for (const W of [24, 30, 42, 60]) for (const c of [7, 7.5, 8, 9, 10, 12, 16]) for (const n of ['1', '2', '3', 'l']) {
    const w = shape === 'round' ? L : W, r = f(L, w, c, n), h = S.results('chandelier', { shape, L, W, c, n });
    a.ok(!/NaN|undefined|null|Infinity|-\d/.test(h.replace(/rotate\([^)]*\)/g, '')), [shape, L, W, c, n].join());
    a.ok(r.size[0] <= r.size[1] && r.size[0] > 0 && r.drop[0] > 0 && r.drop[0] <= r.drop[1]);
    a.ok(Math.abs(30 + r.hang[0] + r.drop[1] - c * 12) <= 1);
    if (n === '1') a.ok(r.size[1] <= w - 12);
    if (r.ok && r.step) a.ok(r.step >= 24 && r.step <= 36 && r.size[1] <= r.step / 2 && (+n - 1) * r.step + r.size[1] <= L);
  }
};
