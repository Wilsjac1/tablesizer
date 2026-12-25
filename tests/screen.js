module.exports = (S, a, fs) => {
  const T = S.TOOLS.screen, tv = (d, k, c = 9) => T.pick(d, k, c).tv;
  a.equal(Math.round(T.high(65)), 32); a.equal(Math.round(T.wide(65)), 57); // 65 in 16:9
  a.equal(tv(16, 6), 65); a.equal(tv(16, 4), 98); a.equal(tv(20, 6), 85); a.equal(tv(10, 8), 43); a.equal(tv(40, 4), null);
  a.equal(T.pick(16, 6, 9).bottom, 49); a.equal(T.pick(16, 6, 9).table, 150);
  a.ok(/16 feet/.test(fs.readFileSync('conference-room-layout-guide.html', 'utf8')), 'layout guide still says a 65 in screen reads to 16 feet');
  for (let d = 7; d <= 40; d += .5) for (const k of ['4', '6', '8']) for (const c of ['8', '9', '10', '12']) {
    const r = T.pick(d, +k, +c), h = S.results('screen', { d, k, c }), o = T.calc({ d, k, c });
    a.ok(!/NaN|undefined|null|Infinity|>-\d/.test(h), d + ' ' + k + ' ' + c); a.equal(o.stats.length, 3);
    a.ok(r.H >= r.need * .989, 'tall enough'); a.ok(r.bottom + r.H <= +c * 12 - 5.9, 'under the ceiling');
    if (d > 7) a.ok(r.H >= T.pick(d - .5, +k, +c).H - 1.5, 'grows with distance');
    if (r.bottom < 36) a.ok(o.bad, 'low screen is flagged');
  }
};
