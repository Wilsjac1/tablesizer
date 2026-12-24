module.exports = (S, a) => {
  const { tableFor, needs, umbrella, best, UMBRELLAS } = S.TOOLS.patio.data;
  // The published pairing: a 4 ft table takes an 8 ft umbrella. 6 ft table + 4 ft = 10 ft.
  a.deepStrictEqual(umbrella({ L: 48, W: 48 }), { count: 1, d: 96 }); a.deepStrictEqual(umbrella({ L: 72, W: 38 }), { count: 1, d: 120 }); a.strictEqual(umbrella({ L: 120, W: 42 }).count, 2);
  const six = tableFor('rect', 6); a.deepStrictEqual([six.L, six.W, needs(six).L, needs(six).W], [72, 38, 144, 110]);
  a.strictEqual(tableFor('round', 6).L, 48);
  let last = 0; for (let L = 24; L <= 108; L += 2) { const u = umbrella({ L, W: 30 }); a.ok(u.count === 1 && u.d >= L + 48 && u.d >= last && UMBRELLAS.includes(u.d)); last = u.d; }
  for (let L = 110; L <= 160; L += 2) { const u = umbrella({ L, W: 42 }); a.ok(u.count * u.d >= L + 48 && u.d >= 90, 'two cover ' + L); }
  for (const shape of ['rect', 'round']) for (let rl = 6; rl <= 30; rl += 2) for (let rw = 6; rw <= 30; rw += 3) for (let n = 2; n <= 12; n++) {
    const room = { L: Math.max(rl, rw) * 12, W: Math.min(rl, rw) * 12 }, t = best(room, shape, n), v = { rl, rw, n, shape }, h = S.results('patio', v);
    if (t) { const q = needs(t); a.ok(t.n <= n && q.L <= room.L && q.W <= room.W, 'fits ' + JSON.stringify(v)); }
    a.strictEqual(!!S.TOOLS.patio.calc(v).bad, !t || t.n < n);
    a.ok(!/NaN|undefined|null|Infinity|-\d/.test(h.replace(/rotate\([^)]*\)/g, '')), JSON.stringify(v));
  }
};
