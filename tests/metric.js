module.exports = (S, a) => {
  const T = S.TOOLS.metric, d = S.defaults('metric');
  a.equal(T.eighth(180 / 2.54), '70 7/8 in'); a.equal(T.eighth(90 / 2.54), '35 3/8 in'); a.equal(T.eighth(120 / 2.54), '47 1/4 in'); a.equal(T.eighth(72), '72 in'); a.equal(T.eighth(.5), '1/2 in'); a.equal(T.eighth(0), '0 in');
  // Baur: 120 to 160 cm seats 4, 180 to 220 seats 6, 240 to 280 seats 8, 300 seats 10. Hausjournal rounds: 90, 120, 150 cm seat 4, 6, 8
  for (const [L, n] of [[120, 4], [160, 4], [180, 6], [220, 6], [240, 8], [280, 8], [300, 10]]) a.equal(T.seats(L, 90), n, 'cm ' + L);
  for (const [D, n] of [[90, 4], [120, 6], [150, 8]]) a.equal(T.seats(D, D, true), n, 'round ' + D);
  // Standard US sizes seat what the dining and round calculators say
  for (const [L, W] of T.US.rect) a.equal(T.seats(L * 2.54, W * 2.54), S.diningSeats(L, 24), 'US ' + L); for (const D of T.US.round) a.equal(T.seats(D * 2.54, D * 2.54, true), S.roundSeats(D, 24), 'US round ' + D);
  a.deepEqual(T.match(true, false, 180, 90).near.t, [72, 36]); a.deepEqual(T.match(false, false, 72, 36).near.t, [180, 90]); a.deepEqual(T.match(true, true, 150).near.t, [60]); a.deepEqual(T.match(true, false, 90, 180).near.t, [72, 36]);
  const run = (v) => { const h = S.results('metric', { ...d, ...v }); a.ok(!/NaN|undefined|null|Infinity|-\d/.test(h.replace(/rotate\([^)]*\)/g, '')), JSON.stringify(v) + h.slice(0, 200)); };
  for (let L = 60; L <= 400; L += 17) for (const W of [50, 90, 125.5, 180]) { run({ L, W }); a.ok(T.seats(L + 10, W) >= T.seats(L, W)); }
  for (let L = 24; L <= 160; L += 8.5) for (const W of [20, 36, 72]) run({ shape: 'in', Li: L, Wi: W });
  for (let D = 50; D <= 250; D += 10) run({ shape: 'cmr', D }); for (let D = 20; D <= 100; D += 4) run({ shape: 'inr', Di: D });
};
