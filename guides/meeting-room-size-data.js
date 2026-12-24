// The numbers on this page and in tools/roomstats.js all come from data/meeting-rooms.json. Nothing is typed in by hand.
const DATA = require('../data/meeting-rooms.json');
const { read } = require('../tools/roomstats.js');
const KEYS = ['theater', 'banquet', 'classroom', 'hollow_square', 'conference', 'u_shape'];
const NAMES = { theater: 'Theater rows', banquet: 'Banquet tables', classroom: 'Classroom rows', hollow_square: 'Hollow square', conference: 'One conference table', u_shape: 'U-shape' };
const BANDS = [[0, 500, 'Up to 500'], [500, 800, '501 to 800'], [800, 1200, '801 to 1,200'], [1200, 2000, '1,201 to 2,000']];
const TOP = 2000; // headline figures cover rooms up to this size
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y), i = (s.length - 1) * p, l = Math.floor(i); return s[l] + ((s[l + 1] ?? s[l]) - s[l]) * (i - l); };
const five = (a) => ({ n: a.length, p10: pct(a, .1), p25: pct(a, .25), p50: pct(a, .5), p75: pct(a, .75), p90: pct(a, .9) });
const picks = (rooms, k, lo, hi) => rooms.filter((r) => r[k] && r.sqft > lo && r.sqft <= hi);
const orgCount = (x) => new Set(x.map((r) => r.organization)).size;
/** Square feet per seat for one setup, for rooms over lo and up to hi square feet. */
const each = (rooms, k, lo = 0, hi = TOP) => { const x = picks(rooms, k, lo, hi), by = {}; for (const r of x) (by[r.organization] = by[r.organization] || []).push(r.sqft / r[k]); return { ...five(x.map((r) => r.sqft / r[k])), orgs: orgCount(x), even: pct(Object.values(by).map((v) => pct(v, .5)), .5) }; };
const SIZES = [150, 200, 250, 300, 400, 500, 650, 800, 1000, 1250, 1500, 2000, 2500, 3000, 4000, 5000], PEOPLE = [6, 8, 10, 12, 16, 20, 24, 30, 36, 45, 60, 80, 100, 130, 170, 220, 300];
/** What the calculator carries: for each setup, seats at a list of room sizes and room sizes at a list of headcounts.
    Each entry is [size, 25th percentile, median, 75th percentile, rooms used]. A point needs 6 rooms from 3 organizations within 25 percent. */
function summary(rooms) {
  const out = {}, near = (list, at) => list.filter(([x]) => x >= at / 1.25 && x <= at * 1.25);
  const curve = (list, points, to = 1) => {
    const rows = [], top = [0, 0, 0];
    for (const at of points) {
      const hit = near(list, at); if (hit.length < 6 || new Set(hit.map((h) => h[2])).size < 3) continue;
      // scale each nearby room to the exact size asked for, then never let a bigger input give a smaller answer
      const y = hit.map((h) => (h[1] / h[0]) * at); [.25, .5, .75].forEach((p, i) => { top[i] = Math.max(top[i], Math.round(pct(y, p) / to) * to); });
      rows.push([at, ...top, hit.length]);
    }
    return rows;
  };
  for (const k of KEYS) { const x = rooms.filter((r) => r[k]); out[k] = { size: curve(x.map((r) => [r.sqft, r[k], r.organization]), SIZES), people: curve(x.map((r) => [r[k], r.sqft, r.organization]), PEOPLE, 10) }; }
  const sided = rooms.filter((r) => r.length_ft && r.sqft <= TOP);
  return { rooms: rooms.length, shape: Math.round(pct(sided.map((r) => r.length_ft / r.width_ft), .5) * 100) / 100, setups: out };
}

module.exports = ({ S, ft, a, table, ART }) => {
  const R = DATA.rooms, N = R.length, r0 = Math.round, com = (n) => r0(n).toLocaleString('en-US');
  const all = Object.fromEntries(KEYS.map((k) => [k, each(R, k)])), band = (k, i) => each(R, k, BANDS[i][0], BANDS[i][1]);
  const orgs = [...new Set(R.map((r) => r.organization))].map((o) => { const x = R.filter((r) => r.organization === o); return { o, n: x.length, st: x[0].state, type: x[0].type, src: x[0].source, m: pct(x.map((r) => r.sqft), .5) }; }).sort((p, q) => q.n - p.n || p.o.localeCompare(q.o));
  const small = R.filter((r) => r.sqft <= TOP), big = R.length - small.length, sizes = five(R.map((r) => r.sqft)), sum = summary(R), states = new Set(R.map((r) => r.state)).size;
  const kinds = (t) => orgs.filter((x) => x.type === t).length;
  const v = (k) => r0(all[k].p50), rng = (k) => `${r0(all[k].p25)} to ${r0(all[k].p75)}`;

  // Range bars. Positions are percentages and text is in pixels, so the words stay the same size on a phone.
  const MAX = 60, X = (n) => (Math.min(n, MAX) / MAX * 100).toFixed(1) + '%', ROW = 62;
  const bars = `<figure style="margin:0 0 24px;max-width:46rem"><svg width="100%" height="${KEYS.length * ROW + 34}" role="img" aria-label="Square feet per seat by setup, middle half and median: ${KEYS.map((k) => `${NAMES[k]} ${rng(k)}, median ${v(k)}`).join('; ')}" style="display:block;overflow:visible;font:500 15px var(--sans);font-variant-numeric:tabular-nums">`
    + [0, 10, 20, 30, 40, 50, 60].map((g) => `<line x1="${X(g)}" x2="${X(g)}" y1="0" y2="${KEYS.length * ROW}" stroke="#dedad1"/><text x="${X(g)}" y="${KEYS.length * ROW + 22}" text-anchor="${g === 0 ? 'start' : g === 60 ? 'end' : 'middle'}" fill="#6b675f">${g}</text>`).join('')
    + KEYS.map((k, i) => { const d = all[k], y = i * ROW; return `<g><title>${NAMES[k]}: median ${d.p50.toFixed(1)}, middle half ${d.p25.toFixed(1)} to ${d.p75.toFixed(1)}, ${d.n} rooms</title><rect x="0" y="${y + 3}" width="100%" height="24" fill="#fff"/><text x="0" y="${y + 20}" fill="#252522">${NAMES[k]}</text><text x="100%" y="${y + 20}" text-anchor="end" fill="#252522">${v(k)} sq ft</text><line x1="${X(d.p10)}" x2="${X(d.p90)}" y1="${y + 41}" y2="${y + 41}" stroke="#8b877d" stroke-width="2"/><rect x="${X(d.p25)}" y="${y + 34}" width="${((d.p75 - d.p25) / MAX * 100).toFixed(1)}%" height="14" rx="4" fill="#56614d"/><rect x="${X(d.p50)}" y="${y + 31}" width="4" height="20" transform="translate(-2 0)" fill="#252522" stroke="#fff" stroke-width="1.5"/></g>`; }).join('')
    + `</svg><figcaption class="note">Square feet of room for each seat. Black mark: the middle room. Green bar: the middle half of rooms. Thin line: all but the top and bottom tenth. Rooms up to ${com(TOP)} square feet.</figcaption></figure>`;

  // One small chart per setup. All six share the same room sizes; the seats scale is the same within each kind.
  const dots = (k) => {
    const tall = ['theater', 'banquet', 'classroom'].includes(k), my = tall ? 225 : 75, step = tall ? 50 : 25, w = 252, h = 170, px = (s) => (34 + s / TOP * w).toFixed(1), py = (n) => (34 + h - n / my * h).toFixed(1), x = picks(R, k, 0, TOP), m = all[k].p50, end = Math.min(TOP, my * m), shown = x.filter((r) => r[k] <= my);
    if (shown.length !== x.length) throw new Error('scatter cuts off ' + k);
    return `<svg viewBox="0 0 300 236" role="img" aria-label="${NAMES[k]}: published seats against square feet for ${x.length} rooms, with a line at the median of ${r0(m)} square feet per seat" style="display:block;width:100%;height:auto;font:500 13px var(--sans)"><text x="0" y="14" fill="#252522" style="font-size:15px">${NAMES[k]}</text>`
      + Array.from({ length: Math.floor(my / step) + 1 }, (_, i) => i * step).map((g) => `<line x1="34" x2="286" y1="${py(g)}" y2="${py(g)}" stroke="#dedad1"/><text x="28" y="${py(g)}" dy=".35em" text-anchor="end" fill="#6b675f">${g}</text>`).join('')
      + [500, 1000, 1500, 2000].map((g) => `<text x="${px(g)}" y="222" text-anchor="${g === 2000 ? 'end' : 'middle'}"${g === 2000 ? ' dx="12"' : ''} fill="#6b675f">${com(g)}</text>`).join('')
      + x.map((r) => `<circle cx="${px(r.sqft)}" cy="${py(r[k])}" r="4" fill="#56614d" fill-opacity=".42" stroke="#fff" stroke-width=".7"><title>${r.organization.replace(/&/g, '&amp;')}, ${r.room.replace(/&/g, '&amp;')}: ${com(r.sqft)} sq ft, ${r[k]} seats</title></circle>`).join('')
      + `<line x1="34" y1="${py(0)}" x2="${px(end)}" y2="${py(end / m)}" stroke="#252522" stroke-width="2"/></svg>`;
  };
  const scatter = `<figure style="margin:0 0 24px"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:28px 24px">${KEYS.map(dots).join('')}</div><figcaption class="note">Seats (up) against room size in square feet (across). Each dot is a published listing. The line is the median for that setup. Note the taller scale on the first three.</figcaption></figure>`;

  // How big a floor share is, drawn around one chair at the same scale.
  const share = (k, x) => { const s = Math.sqrt(all[k].p50 * 144), y = 105 - s / 2, c = x + s / 2; return `<rect x="${x}" y="${y.toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" fill="#fff" stroke="#8b877d"/>` + (k === 'theater' ? ART.chair(c, 95) : ART.chair(c, 100) + ART.box(c - 15, 87, 30, 18)) + `<text x="${c.toFixed(1)}" y="164">${v(k)} sq ft</text><text x="${c.toFixed(1)}" y="50">${{ theater: 'Theater', classroom: 'Classroom', u_shape: 'U-shape' }[k]}</text>`; };
  const side = (k) => Math.sqrt(all[k].p50 * 144), gap = 26, W0 = side('theater') + side('classroom') + side('u_shape') + 4 * gap;
  const floor = `<figure style="margin:0 0 24px;max-width:42rem">${ART.svg(r0(W0), share('theater', gap) + share('classroom', 2 * gap + side('theater')) + share('u_shape', 3 * gap + side('theater') + side('classroom')))}<figcaption class="note">One person's share of the room, to scale: squares ${ft(side('theater'))}, ${ft(side('classroom'))} and ${ft(side('u_shape'))} on a side. Most of that floor is aisles, wall space and the area by the screen, not table.</figcaption></figure>`;

  const grows = (k) => [r0(band(k, 0).p50), r0(band(k, 3).p50)];
  const page = 'https://tablesizer.com/meeting-room-size-data.html', name = `Meeting Room Sizes: Data From ${N} Real Rooms`;
  const ex = (k, s) => read(sum.setups[k].size, s).v[1];
  return {
    file: 'meeting-room-size-data.html', tool: 'roomstats', group: 'tools', updated: 'December 24, 2026', short: 'Meeting room size data',
    title: `${name} | TableSizer`, desc: `Published sizes and capacities for ${N} meeting rooms at ${orgs.length} organizations: square feet per seat by setup, charts and a free CSV.`,
    h1: `Meeting room sizes: data from ${N} real rooms`,
    lede: `In published listings for real rooms, a U-shape takes about ${v('u_shape')} square feet of room per seat, one conference table ${v('conference')}, classroom rows ${v('classroom')} and theater rows ${v('theater')}. We collected ${N} listings from ${orgs.length} universities, convention centers and public buildings, and every row in the file links to its source.`,
    card: ['roomstats', 'Meeting room data', `${N} real rooms`],
    related: ['conference-table-dimensions.html', 'folding-table-sizes.html', 'round-table-sizes.html', 'desk-height-calculator.html'],
    body: `<h2>Square feet per seat, by setup</h2>${bars}${table(['Setup', 'Middle room', 'Middle half', 'Rooms', 'Organizations', 'Each organization counted once'], KEYS.map((k) => [NAMES[k], v(k) + ' sq ft', rng(k) + ' sq ft', String(all[k].n), String(all[k].orgs), r0(all[k].even) + ' sq ft']))}
<p>This covers the ${small.length} listings up to ${com(TOP)} square feet. The other ${big} are ballrooms and large halls, which are in the file but not in this table. The last column takes each organization's own middle figure first, so a convention center with dozens of rooms counts the same as a college with three. Where it differs from the first column, the big venues are pulling the number.</p>${floor}
<h2>Bigger rooms use more floor per seat at one table</h2>${table(['Room, sq ft', ...['theater', 'classroom', 'hollow_square', 'conference', 'u_shape'].map((k) => NAMES[k])], BANDS.map((b, i) => [b[2], ...['theater', 'classroom', 'hollow_square', 'conference', 'u_shape'].map((k) => r0(band(k, i).p50) + ' sq ft')]))}
<p>Theater rows change little, staying between ${r0(Math.min(...BANDS.map((b, i) => band('theater', i).p50)))} and ${r0(Math.max(...BANDS.map((b, i) => band('theater', i).p50)))} square feet per seat. Classroom rows get tighter in bigger rooms, from ${grows('classroom')[0]} to ${grows('classroom')[1]}. Setups around one table or an open middle go the other way. One conference table goes from about ${grows('conference')[0]} square feet per seat in rooms up to 500 square feet to ${grows('conference')[1]} in rooms over 1,200. A U-shape goes from ${grows('u_shape')[0]} to ${grows('u_shape')[1]}. Our reading is that one table or U can only grow so long, so the extra floor in a big room stays open.</p>
<p>So do not multiply one number across every room. Use the row that matches your size, or the calculator above.</p>
<h2>Every room on a chart</h2>${scatter}<p>The spread is the useful part. Two rooms of the same size can differ a lot in what they are listed for, and the listings rarely say why. Doors, columns, fixed screens, table depth and how close people sit can all change the count. The middle room in the whole collection is ${com(sizes.p50)} square feet, and among rooms up to ${com(TOP)} square feet that give dimensions, the middle one is about ${sum.shape.toFixed(1)} times as long as it is wide.</p>
<h2>How to use these numbers</h2><p>Treat published capacities as upper limits, not as what feels good for a full day. Several of these charts call them maximums. For a 600 square foot room, the middle figures work out to about ${ex('conference', 600)} people at one table, ${ex('classroom', 600)} in classroom rows or ${ex('theater', 600)} in theater rows. If people will stay all day with laptops, plan for fewer.</p><p>Then draw it. The ${a('conference-room-layout-guide.html', 'layout guide')} shows six setups in your own room, the ${a('u-shaped-conference-room-layout.html', 'U-shape guide')} counts tables, and the ${a('conference-table-size-chart.html', 'conference table size chart')} gives table lengths by headcount. Always follow the occupant limit posted by the fire marshal, which can be lower.</p>
<h2>How we collected the data</h2><p>On December 24, 2026 we opened the capacity chart or room page of each organization below and copied the room name, size and capacities as published. We left blanks blank.</p><ul><li><b>This is a convenience sample, not a random survey.</b> We used organizations that post both a room size and a capacity by setup. Private offices, hotels and small towns are mostly missing, so it cannot tell you the average meeting room in America.</li><li><b>One row per published line.</b> When a chart lists several identical rooms on one line, that counts once. We skipped combined rooms when their parts are listed, so no floor is counted twice.</li><li><b>Left out:</b> exhibit halls, lobbies, outdoor space, fixed-seat theaters and rooms with no size.</li><li><b>Square feet</b> are the published figure. ${R.filter((r) => r.sqft_from !== 'published').length} rows gave only length and width, so we multiplied them, and the file marks which.</li><li><b>Setups are not identical.</b> Two charts say they count three people to a classroom table, and most do not say. Some call a closed square of tables a conference setup. Banquet tables hold 8 or 10 depending on the venue.</li><li><b>Dates vary.</b> A few charts are old, the earliest from 2011, and rooms do get remodeled. Check with the venue before you book.</li></ul>
<h2>The organizations</h2>${table(['Organization', 'State', 'Kind', 'Listings', 'Middle size'], orgs.map((x) => [a(x.src.replace(/&/g, '&amp;'), x.o), x.st, x.type.replace(/^./, (c) => c.toUpperCase()), String(x.n), com(x.m) + ' sq ft']))}<p>That is ${kinds('university')} universities, ${kinds('college')} colleges, ${kinds('convention center')} convention and civic centers, and ${orgs.length - kinds('university') - kinds('college') - kinds('convention center')} libraries, city buildings and a museum, in ${states} states. Each link goes to one of that organization's source pages. The file has the exact page for every room.</p>
<h2>Download and cite</h2><p><a class="btn" href="data/meeting-rooms.csv" download>Download the CSV</a></p><p>All ${N} rows, with room, building, organization, size, seats by setup and source link. There is also a ${a('data/meeting-rooms.json', 'JSON version')}.</p><p><b>Cite this:</b> TableSizer, “${name},” December 24, 2026, ${a(page, 'tablesizer.com/meeting-room-size-data.html')}.</p>`,
    faq: [
      ['How many square feet per person does a meeting room need?', `In ${small.length} published listings up to 2,000 square feet, the middle figure is about ${v('conference')} square feet per seat at one conference table, ${v('u_shape')} in a U-shape, ${v('classroom')} in classroom rows and ${v('theater')} in theater rows.`],
      ['How many people fit in a 500 square foot conference room?', (() => { const q = sum.setups.conference.size.find((x) => x[0] === 500), t = sum.setups.theater.size.find((x) => x[0] === 500); return `Published rooms close to 500 square feet hold about ${q[2]} people at one conference table, and half of them list ${q[1]} to ${q[3]}. In theater rows the middle figure is about ${t[2]}.`; })()],
      ['How big is a conference room for 20 people?', (() => { const q = sum.setups.conference.people.find((x) => x[0] === 20); return `Rooms listed for about 20 at one conference table have a middle size of ${com(q[2])} square feet, and half fall between ${com(q[1])} and ${com(q[3])}.`; })()],
      ['Which setup fits the most people?', `Theater rows, at about ${v('theater')} square feet per seat. That is roughly ${(all.u_shape.p50 / all.theater.p50).toFixed(1).replace('.0', '')} times as many people as a U-shape in the same room, but nobody has a table.`],
      ['Is this data a national average?', 'No. It is a convenience sample of organizations that publish room sizes and capacities. It shows what real venues list, not what a typical American meeting room looks like.'],
    ],
  };
};
Object.assign(module.exports, { summary, each, picks, pct, DATA, KEYS });
