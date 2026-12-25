module.exports = (S, a) => {
  const { susan, dishes } = S.TOOLS.lazysusan;
  a.equal(susan(60, 15).size, 30); a.equal(susan(48, 15).size, 18); a.equal(susan(48, 12).size, 24); a.equal(susan(72, 15).size, 42); a.equal(susan(36, 15).size, 0); a.equal(susan(36, 12).size, 12);
  a.deepEqual([18, 20, 30].map((d) => dishes(d)), [1, 2, 6]); // 30 in: six 10 in circles around one in the middle fill it exactly
  a.ok(susan(96, 15).far); a.ok(!susan(84, 15).far);
  for (const room of [12, 15]) for (let W = 30, last = 0; W <= 144; W += .5) { const r = susan(W, room); a.ok(r.size >= last); last = r.size; if (r.size) a.ok(r.left >= room); }
  for (const shape of ['rect', 'round']) for (const room of ['12', '15']) for (let L = 36; L <= 144; L += 3) for (const W of [30, 36, 42, 48, 60]) for (let n = 2; n <= 18; n++) {
    const h = S.results('lazysusan', { shape, L, W, n, room });
    a.ok(!/NaN|undefined|null|Infinity|-\d/.test(h.replace(/rotate\([^)]*\)/g, '')), [shape, L, W, n, room].join());
    // one chair drawn for each person who fits
    const chairs = (h.match(/class="seat"/g) || []).length, seats = shape === 'round' ? S.roundSeats(L, 24) : S.diningSeats(Math.max(L, W), 24);
    a.equal(chairs, Math.min(n, seats), ['chairs', shape, L, W, n].join());
  }
};
