module.exports = (S, a) => {
  const { size, ground, ROUND } = S.TOOLS.picnic.data, r6 = size('rect', 6), g = ground(r6, 36);
  // 6 people: 6 ft table, 72 x 60 in with benches (published size), plus 3 ft on every side = 12 x 11 ft
  a.deepStrictEqual([r6.L, r6.fL, r6.fW, g.L, g.W], [72, 72, 60, 144, 132]);
  a.strictEqual(size('rect', 8).L, 96); a.strictEqual(size('rect', 7).L, 96);
  a.deepStrictEqual([size('round', 6).L, size('round', 6).fL], [46, 78.625]); // maker's 4 ft round
  a.strictEqual(size('hex', 6).count, 1); a.strictEqual(size('hex', 7).count, 2); a.strictEqual(size('hex', 14).count, 3); a.strictEqual(size('round', 13).count, 2);
  ROUND.forEach((r, i) => { if (i) a.ok(r[0] > ROUND[i - 1][0] && r[1] > ROUND[i - 1][1] && r[3] > ROUND[i - 1][3]); });
  for (const shape of ['rect', 'round', 'hex']) for (const c of ['36', '48']) {
    let last = 0;
    for (let n = 2; n <= 14; n++) {
      const t = size(shape, n), gr = ground(t, +c), h = S.results('picnic', { n, shape, c });
      a.ok(t.seats * t.count >= n, shape + n); a.ok(t.fL > 0 && gr.L >= t.fL + 2 * c && gr.W === t.fW + 2 * c); a.ok(gr.L * gr.W >= last, shape + n); last = gr.L * gr.W;
      a.ok(!/NaN|undefined|null|Infinity|-\d/.test(h.replace(/rotate\([^)]*\)/g, '')), h);
      a.strictEqual((h.match(/r="3.7"/g) || []).length, n, 'one person drawn for each of ' + n + ' at ' + shape);
    }
  }
};
