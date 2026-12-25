module.exports = (S, a, fs) => {
  const G = require('../guides/meeting-room-size-data.js'), make = require('../tools/roomstats.js'), R = G.DATA.rooms, K = G.KEYS;
  // The numbers inside the calculator are exactly what the data file gives.
  a.deepEqual(make.SUMMARY, JSON.parse(JSON.stringify(G.summary(R))), 'tools/roomstats.js is out of date with data/meeting-rooms.json');
  // The data file: size, sources, no made-up shapes, no repeated rooms.
  a.ok(R.length >= 150 && new Set(R.map((r) => r.organization)).size >= 15);
  a.equal(new Set(R.map((r) => r.organization + '|' + r.building + '|' + r.room)).size, R.length, 'a room is listed twice');
  for (const r of R) {
    a.ok(/^https:\/\/\S+$/.test(r.source) && r.sqft >= 100 && r.sqft <= 13000, r.room); a.ok(K.some((k) => r[k]), r.room + ' has no capacity');
    for (const k of K) if (r[k] !== null) a.ok(Number.isInteger(r[k]) && r[k] >= 6 && r.sqft / r[k] > 5 && r.sqft / r[k] < 125, r.room + ' ' + k);
    if (r.length_ft) { a.ok(r.length_ft >= r.width_ft, r.room); const off = Math.abs(r.length_ft * r.width_ft / r.sqft - 1); a.ok(off < .1 || r.note, r.room + ' size does not match its dimensions and has no note'); }
    if (r.sqft_from !== 'published') a.equal(r.sqft, Math.round(r.length_ft * r.width_ft), r.room);
  }
  // Rows checked by eye against the source charts.
  const at = (o, n) => R.find((r) => r.organization.startsWith(o) && r.room.startsWith(n));
  const sc = at('University of Houston', 'Space City'); a.deepEqual([sc.sqft, sc.theater, sc.banquet, sc.classroom, sc.hollow_square, sc.u_shape, sc.conference], [1182, 120, 64, 72, 42, 36, null]);
  const t = at('Tampa', '101'); a.deepEqual([t.sqft, t.banquet, t.theater, t.classroom, t.conference, t.hollow_square], [1200, 60, 108, 60, 30, 44]);
  const c = at('Greater Columbus', 'A 110'); a.deepEqual([c.sqft, c.length_ft, c.width_ft, c.theater, c.classroom, c.banquet], [1128, 48, 23, 120, 80, 60]);
  const m = at('Miami', 'Room 184'); a.deepEqual([m.sqft, m.theater, m.classroom, m.hollow_square, m.u_shape, m.conference, m.banquet], [800, 75, 45, 36, 30, 32, 24]);
  // Percentiles by hand, and the CSV holds the same rows as the JSON.
  a.equal(G.pct([1, 2, 3, 4], .5), 2.5); a.equal(G.pct([10, 20, 30], .25), 15);
  a.equal(fs.readFileSync('data/meeting-rooms.csv', 'utf8').trim().split('\n').length, R.length + 1);
  // The page shows the same headline numbers, and says what kind of sample this is.
  const h = fs.readFileSync('meeting-room-size-data.html', 'utf8'); a.ok(h.includes('convenience sample') && h.includes('data/meeting-rooms.csv'));
  for (const k of K) a.ok(h.includes(`<td>${Math.round(G.each(R, k).p50)} sq ft</td>`), k);
  for (const o of new Set(R.map((r) => r.organization))) a.ok(h.includes('>' + o + '</a>'), o);
  // Calculator: clean at every input, in order, and a bigger input never gives a smaller answer.
  const num = (s) => +s.replace(/[^\d]/g, '');
  for (const s of K) for (const shape of ['size', 'people']) {
    let last = 0;
    for (let i = shape === 'size' ? 150 : 6; i <= (shape === 'size' ? 5000 : 300); i += shape === 'size' ? 70 : 7) {
      const v = { shape, sf: shape === 'size' ? i : 600, n: shape === 'people' ? i : 20, s }, r = S.TOOLS.roomstats.calc(v), out = S.results('roomstats', v), tag = [s, shape, i].join(' ');
      a.ok(!/NaN|undefined|null|Infinity|>-\d|="-\d/.test(out), tag); a.equal(r.stats.length, 3, tag);
      if (r.bad) continue;
      const mid = num(r.stats[0][1]); a.ok(mid >= last, tag + ' goes down'); last = mid;
      const hit = make.read(make.SUMMARY.setups[s][shape], i); a.ok(hit.v[0] <= hit.v[1] && hit.v[1] <= hit.v[2] && hit.n >= 6, tag);
    }
  }
};
