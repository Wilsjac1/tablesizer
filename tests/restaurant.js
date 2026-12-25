module.exports = (S, a, fs) => {
  const T = S.TOOLS.restaurant;
  a.deepEqual(T.solve(1200, 'casual', 'even').cnt.seats, 80); // 1,200 / 15
  for (const st of ['quick', 'casual', 'fine']) for (const mix of ['couples', 'even', 'groups']) {
    let last = 0;
    for (let area = 200; area <= 4000; area += 50) {
      const r = T.solve(area, st, mix), id = st + ' ' + mix + ' ' + area, Y = T.STYLE[st];
      a.ok(r, id); const c = r.cnt; a.equal(c[2] * 2 + c[4] * 4 + c[6] * 6, c.seats, id); a.ok(c.seats >= 2 && c.seats <= area / Y.sf[1], id);
      a.ok(c.seats >= last * .9 - 2, id + ' drops from ' + last + ' to ' + c.seats); last = Math.max(last, c.seats);
      a.equal(r.rows.reduce((n, o) => n + o.row.length, 0), c[2] + c[4] + c[6], id + ' every table is drawn');
      r.rows.forEach((o, i) => {
        a.ok(o.y >= 30 && o.y + o.depth <= r.W - 30, id + ' off the wall'); if (i) a.ok(o.y - r.rows[i - 1].y - r.rows[i - 1].depth >= 41.9, id + ' row gap');
        o.row.forEach(([k, x], j) => { const w = Y.t[k][0] / 2; a.ok(x - w >= 29 && x + w <= r.L - T.AISLE + .1, id + ' clear of the aisle'); if (j) a.ok(x - w - (o.row[j - 1][1] + Y.t[o.row[j - 1][0]][0] / 2) >= 17.9, id + ' side gap'); });
      });
      if (area % 500 === 0) { const h = S.results('restaurant', { a: area, st, mix }); a.ok(!/NaN|undefined|null|Infinity/.test(h)); a.equal((h.match(/class="seat"/g) || []).length, c.seats, id + ' one chair per seat'); }
    }
  }
};
