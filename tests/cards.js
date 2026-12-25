module.exports = (S, a) => {
  const { table, each, rim, LIMIT, seats } = S.TOOLS.cards.data;
  // Published sizes: 34 in card table, 84 x 42 for 8, 96 x 44 for 10
  a.strictEqual(table('card', 4).L, 34); a.deepStrictEqual([table('oval', 8).L, table('oval', 8).W], [84, 42]); a.deepStrictEqual([table('oval', 10).L, table('oval', 10).W], [96, 44]);
  // 96 x 44 stadium: two 52 in straights plus a 44 in circle = 242.2 in, so 24 in each for ten
  a.ok(Math.abs(rim(table('oval', 10)) - 242.2) < .1); a.strictEqual(each(table('oval', 10), 10), 24);
  a.strictEqual(each(table('oct', 6), 6), 20); a.strictEqual(each(table('oct', 8), 8), 22); // side = 0.4142 x width
  for (const kind in LIMIT) {
    let last = 0;
    for (let n = 2; n <= 10; n++) {
      const t = table(kind, n), m = Math.min(n, t.max), r = S.TOOLS.cards.calc({ n, kind }), s = seats(t, m);
      a.ok(t.L * t.W >= last); last = t.L * t.W; a.strictEqual(!!r.bad, n > LIMIT[kind]); a.ok(each(t, m) >= 20, kind + n);
      a.strictEqual(s.length, m);
      for (const [x, y] of s) a.ok(Math.abs(x) <= t.L / 2 + .01 && Math.abs(y) <= t.W / 2 + .01);
      for (let i = 0; i < m; i++) for (let j = 0; j < i; j++) a.ok(Math.hypot(s[i][0] - s[j][0], s[i][1] - s[j][1]) > 17, `${kind} ${n}: seats apart`);
      a.ok(!/NaN|undefined|null|Infinity|-\d/.test(S.results('cards', { n, kind }).replace(/rotate\([^)]*\)/g, '')), kind + n);
    }
  }
};
