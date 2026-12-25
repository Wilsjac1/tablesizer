// Every number on this page and in tools/onsale.js comes from data/table-sizes.json. Nothing is typed in by hand.
const FILE = require('../data/table-sizes.json');
const { median, count, col } = require('../tools/onsale.js');
const long = (r) => r.length_in > r.width_in, isRound = (r) => r.shape === 'round';
/** The compact copy the calculator carries. long: [length, width, seats or 0, tables]. round: [width across, seats or 0, tables]. */
function pack(rows) {
  const tally = (list) => { const m = {}; for (const x of list) { const k = x.join(); m[k] = (m[k] || 0) + 1; } return Object.entries(m).map(([k, c]) => [...k.split(',').map(Number), c]).sort((p, q) => p[0] - q[0] || p[1] - q[1] || p[2] - q[2]); };
  const of = (g) => { const x = rows.filter((r) => r.group === g); return { long: tally(x.filter(long).map((r) => [r.length_in, r.width_in, r.seats_max || 0])), round: tally(x.filter(isRound).map((r) => [r.length_in, r.seats_max || 0])) }; };
  return { dining: of('dining'), conference: of('conference') };
}
const mid = (list) => median(list.map((x) => [x, 1]));
/** Most common values first: [value, tables]. */
const common = (list) => { const m = new Map(); for (const x of list) if (x) m.set(x, (m.get(x) || 0) + 1); return [...m].sort((p, q) => q[1] - p[1] || p[0] - q[0]); };

module.exports = ({ S, ft, a, table, list, SRC, ART }) => {
  const R = FILE.rows, N = R.length, r0 = Math.round, D = R.filter((r) => r.group === 'dining'), C = R.filter((r) => r.group === 'conference');
  const DL = D.filter(long), DR = D.filter(isRound), CL = C.filter(long), CR = C.filter(isRound), sellers = [...new Set(R.map((r) => r.seller))], dSell = new Set(D.map((r) => r.seller)).size, cSell = new Set(C.map((r) => r.seller)).size;
  const P = pack(R), said = D.filter((r) => r.seats_max), cSaid = C.filter((r) => r.seats_max).length;
  const seats = (n, round) => { const x = (round ? P.dining.round : P.dining.long).filter((r) => r[round ? 1 : 2] === n), v = x.map((r) => r[0]); return { n: count(x), med: median(col(x, 0)), lo: Math.min(...v), hi: Math.max(...v), x }; };
  const range = (q) => q.lo === q.hi ? `${q.lo} in` : `${q.lo} to ${q.hi} in`, pct = (n, d) => r0(n / d * 100);
  const L6 = seats(6), L8 = seats(8), L10 = seats(10), L4 = seats(4), R4 = seats(4, true), R6 = seats(6, true);
  const med = (x, k) => mid(x.map((r) => r[k])), dl = med(DL, 'length_in'), dw = med(DL, 'width_in'), cl = med(CL, 'length_in'), cw = med(CL, 'width_in');
  const heights = D.filter((r) => r.height_in), h30 = heights.filter((r) => r.height_in === 30).length, dH = common(D.map((r) => r.height_in)), cH = common(C.map((r) => r.height_in));
  const top = (x, k, n) => common(x.map((r) => r[k])).slice(0, n);
  // Seats the page states against our 24 inch rule, and the edge each person gets
  const sl = DL.filter((r) => r.seats_max), sr = DR.filter((r) => r.seats_max), cmpL = sl.map((r) => r.seats_max - S.diningSeats(r.length_in, 24)), cmpR = sr.map((r) => r.seats_max - S.roundSeats(r.length_in, 24));
  const more = cmpL.filter((x) => x > 0).length, fewer = cmpR.filter((x) => x < 0).length, moreLow = sl.filter((r) => (r.seats_min || r.seats_max) > S.diningSeats(r.length_in, 24)).length;
  const side = r0(mid(sl.filter((r) => r.seats_max > 2).map((r) => (r.length_in - 24) / ((r.seats_max - 2) / 2)))), sideAll = r0(mid(sl.filter((r) => r.seats_max > 2).map((r) => r.length_in / ((r.seats_max - 2) / 2)))), arc = r0(mid(sr.map((r) => Math.PI * r.length_in / r.seats_max)));
  const W72 = DL.filter((r) => r.length_in === 72).length, w42 = DL.filter((r) => r.width_in === 42).length, d48 = DR.filter((r) => r.length_in === 48).length, c48 = CL.filter((r) => r.width_in === 48).length;
  const FONT = 'display:block;overflow:visible;font:500 15px var(--sans);font-variant-numeric:tabular-nums', GRAY = '#66635b';

  // Chart 1: one dot per listed length, sized by how many tables share it, with our rule as a dark line. x is a percentage so the words keep their size on a phone.
  const x0 = 40, x1 = 124, X = (n) => ((n - x0) / (x1 - x0) * 100).toFixed(1) + '%', ROW = 76, ROWS = [4, 6, 8, 10].map((n) => [n, seats(n)]);
  const dots = `<figure style="margin:0 0 24px;max-width:46rem"><svg width="100%" height="${ROWS.length * ROW + 30}" role="img" aria-label="Length of long dining tables by the seats the seller states. ${ROWS.map(([n, q]) => `${n} seats: ${range(q)}, median ${q.med}, our rule ${S.diningLength(n, 24)}`).join('. ')}" style="${FONT}">`
    + [48, 60, 72, 84, 96, 108, 120].map((g) => `<line x1="${X(g)}" x2="${X(g)}" y1="0" y2="${ROWS.length * ROW}" stroke="#dedad1"/><text x="${X(g)}" y="${ROWS.length * ROW + 22}" text-anchor="middle" fill="${GRAY}">${g}</text>`).join('')
    + ROWS.map(([n, q], i) => { const y = i * ROW, cy = y + 50, by = common(q.x.flatMap((r) => Array(r[3]).fill(r[0]))), rule = S.diningLength(n, 24); return `<text x="0" y="${y + 18}" fill="#252522" stroke="#fff" stroke-width="5" paint-order="stroke">Seats ${n}<tspan fill="${GRAY}" dx="8">${q.n} tables, median ${q.med} in</tspan></text>` + by.map(([v, c]) => `<circle cx="${X(v)}" cy="${cy}" r="${(4.5 * Math.sqrt(c)).toFixed(1)}" fill="#56614d" fill-opacity=".8" stroke="#fff" stroke-width="1.5"><title>${v} inches: ${c} ${c === 1 ? 'table' : 'tables'}</title></circle>`).join('') + `<line x1="${X(rule)}" x2="${X(rule)}" y1="${cy - 20}" y2="${cy + 20}" stroke="#252522" stroke-width="3"/>`; }).join('')
    + `</svg><figcaption class="note"><span aria-hidden="true" style="display:inline-block;width:11px;height:11px;border-radius:50%;background:#56614d"></span> Lengths sellers list, in inches. A bigger dot means more tables. <span aria-hidden="true" style="display:inline-block;width:3px;height:16px;background:#252522;vertical-align:-3px;margin-left:6px"></span> Our 24 inch rule. One more table is listed for 7.</figcaption></figure>`;
  // Chart 2: how often each width turns up, dining over conference
  const bars = (title, x, k, n) => { const t = top(x, k, n), max = t[0][1]; return `<text x="0" y="@" fill="#252522" font-weight="600">${title}</text>` + t.map(([v, c]) => `<g><title>${v} inches: ${c} of ${x.length}</title><text x="0" y="@" fill="#252522">${v} in</text><rect x="72" y="#" width="${(c / max * 62).toFixed(1)}%" height="16" rx="3" fill="#8a6f5b"/><text x="${(c / max * 62).toFixed(1)}%" dx="80" y="@" fill="${GRAY}">${c}</text></g>`).join(''); };
  const stack = (blocks) => { let y = 16, first = true; const body = blocks.map((b) => { if (!first) y += 18; first = false; return b.split('</g>').join('</g>\n').split('\n').map((line) => { const head = line.match(/^<text[^>]*font-weight.*?<\/text>/); let out = ''; if (head) { out += head[0].replace('@', y); y += 28; line = line.slice(head[0].length); } if (line) { out += line.replace('y="#"', `y="${y - 13}"`).replace(/@/g, y); y += 26; } return out; }).join(''); }).join(''); return [body, y - 10]; };
  const [wb, wh] = stack([bars(`Long dining tables (${DL.length})`, DL, 'width_in', 6), bars(`Round dining tables, width across (${DR.length})`, DR, 'length_in', 5), bars(`Long conference tables (${CL.length})`, CL, 'width_in', 5)]);
  const widths = `<figure style="margin:0 0 24px;max-width:46rem"><svg width="100%" height="${wh}" role="img" aria-label="Most common widths. Long dining: ${top(DL, 'width_in', 6).map(([v, c]) => `${v} in, ${c}`).join('; ')}. Round dining: ${top(DR, 'length_in', 5).map(([v, c]) => `${v} in, ${c}`).join('; ')}. Conference: ${top(CL, 'width_in', 5).map(([v, c]) => `${v} in, ${c}`).join('; ')}." style="${FONT}">${wb}</svg><figcaption class="note">The most common widths, with the number of tables at each. Bars in each group are scaled to that group's top width.</figcaption></figure>`;
  // Drawing: the typical table listed for 8 beside the length our rule gives
  const W8 = median(col(L8.x, 1)), us8 = S.diningLength(8, 24);
  const both = `<figure style="margin:0 0 24px;max-width:42rem">${ART.svg(276, ART.set(24, 78, L8.med, W8, 3) + ART.set(L8.med + 72, 78, us8, W8, 3) + ART.h(24, 24 + L8.med, 34, L8.med + '″') + ART.h(L8.med + 72, L8.med + 72 + us8, 34, us8 + '″')
    + `<text x="${24 + L8.med / 2}" y="168" dy=".35em">listed for 8</text><text x="${L8.med + 72 + us8 / 2}" y="168" dy=".35em">our rule for 8</text>`)}<figcaption class="note">Same eight chairs, same scale. On the left is the median table listed for 8, ${L8.med} × ${W8} inches. On the right is the length our 24 inch rule gives, ${us8} inches.</figcaption></figure>`;
  const bassett = a('https://www.bassettfurniture.com/blog/complete-guide-to-table-sizes.html', 'Bassett');
  // These two product pages print the allowance quoted below. Not every page from the same seller does.
  const chilton = a('https://www.chiltons.com/products/shaker-rectangular-extension-dining-table-walnut', 'Chilton Furniture'), vws = a('https://vermontwoodsstudios.com/products/vermont-shaker-oval-extension-dining-table', 'Vermont Woods Studios');
  const bySeat = sellers.map((x) => [x, said.filter((r) => r.seller === x).length]).sort((p, q) => q[1] - p[1]);
  const quoted = { 4: '48 in', 6: '60 in or more, for 4 to 6', 8: '78 in or more, for 6 to 8', 10: 'Not given' };
  const src = sellers.map((s) => { const x = R.filter((r) => r.seller === s); return [s, x.filter((r) => r.group === 'dining').length, x.filter((r) => r.group === 'conference').length, x.filter((r) => r.seats_max).length, x[0].url]; }).sort((p, q) => q[1] + q[2] - p[1] - p[2]);
  const chart = (x) => x.map(([v, c]) => `${v} in (${c})`).join(', ');
  return {
    file: 'table-sizes-on-sale.html', tool: 'onsale', group: 'tools', updated: 'December 24, 2026',
    short: 'Table sizes on sale', title: `What Size Are Tables Really? ${N} Tables Compared | TableSizer`,
    desc: `We recorded the listed size of ${N} dining and conference tables from ${sellers.length} US sellers. See real lengths, widths and heights by seats, with the data.`,
    h1: 'What sizes are tables actually sold in?',
    lede: `Tables listed for 6 people are typically ${L6.med} inches long, and tables listed for 8 are typically ${L8.med} inches. The 24 inch rule says ${S.diningLength(6, 24)} and ${S.diningLength(8, 24)}. We wrote down the published size of ${N} dining and conference tables from ${sellers.length} US makers and retailers. The full list is free to download.`,
    card: ['onsale', 'Sizes on sale', `${L6.med} in is typical for 6`],
    related: ['dining-table-dimensions.html', 'round-table-sizes.html', 'conference-table-size-chart.html', 'table-seating-calculator.html'],
    body: `<h2>What we found</h2>${list(`<strong>${L6.med} inches for 6, ${L8.med} for 8.</strong> Those are the median lengths of ${L6.n} and ${L8.n} long dining tables whose pages state the seating.`, `<strong>${dw} inches is the usual width.</strong> ${w42} of ${DL.length} long dining tables are exactly 42 inches wide. On conference tables it is ${cw}.`, `<strong>${dH[0][0]} inches is the usual height.</strong> It is listed for ${h30} of the ${heights.length} dining tables that give a height, or ${pct(h30, heights.length)} percent.`, `<strong>Long tables are sold tight.</strong> ${more} of ${sl.length} claim more seats than 24 inches each allows. Where a page gives a range, that takes the higher number. With the lower one it is ${moreLow}.`, `<strong>Round tables are sold roomy.</strong> ${fewer} of ${sr.length} claim fewer seats than 24 inches each allows.`)}
<p>This is a convenience sample, not a market survey. It shows what these ${sellers.length} sellers list. It does not show what sells most.</p>
<h2>Length by stated seating</h2>${dots}${table(['Long table for', 'A quoted guide', 'Our 24 in rule', 'Median listed', 'Shortest to longest', 'Tables'], ROWS.map(([n, q]) => [`${n} people`, quoted[n], `${S.diningLength(n, 24)} in`, `${q.med} in`, range(q), String(q.n)]))}
<p>The quoted guide is ${bassett}, whose own advice also starts from 24 inches a person. Only ${L4.n} long tables were listed for 4 and ${L10.n} for 10, so treat those two rows as examples. For round tables, ${R4.n} listed for 4 have a median of ${R4.med} inches across, and ${R6.n} listed for 6 have a median of ${R6.med}. Our rule would allow ${S.roundFor(4, 24)} and ${S.roundFor(6, 24)}.</p>
<h2>How many inches each person really gets</h2>${both}<p>On a long table, take 24 inches off the length for the people at the ends and split the rest among the side seats. The typical listing leaves ${side} inches a person. Count the whole side, right to the corners, and it is ${sideAll} inches. So a seller can say eight and be right, if the side chairs sit close to the ends.</p>
<p>Round tables go the other way. The typical listing gives each person ${arc} inches of edge. Some sellers print their own allowance: ${chilton} suggests 20 to 24 inches a person and ${vws} suggests 22 to 24.</p>
<h2>Most common widths and heights</h2>${widths}${table(['Measure', 'Dining', 'Conference'], [['Median long table', `${dl} × ${dw} in`, `${cl} × ${cw} in`], ['Common lengths', chart(top(DL, 'length_in', 4)), chart(top(CL, 'length_in', 4))], ['Common heights', chart(dH.slice(0, 3)), chart(cH.slice(0, 3))], ['Tables recorded', `${D.length}`, `${C.length}`]])}
<p>The number in parentheses is how many tables have that exact size. Few conference pages state seating, just ${cSaid} of ${C.length}, so use our ${a('conference-table-size-chart.html', 'conference table size chart')} for headcount.</p>
<h2>How we collected it, and the limits</h2>${list(`We read public product and spec pages on December 24, 2026 and copied the printed length, width, height, shape and seat count. If a page gave a range such as 4 to 6, this page counts the higher number.`, 'Each size of a product is one row. Where a page offers many sizes, we took the ones with a stated seat count, or a few from the list. Colors do not count twice.', 'Extension tables are recorded closed. Their seat count is used only when the page gives one for the closed size.', `Only ${said.length} of ${D.length} dining tables state seating. ${bySeat[0][0]} and ${bySeat[1][0]} account for ${bySeat[0][1] + bySeat[1][1]} of those, so they shape the seating numbers.`, 'One seller, Rooms To Go, says its seating answers are written with AI assistance. We left its seat counts blank. Vermont Woods Studios prints one general seating chart for all its tables, so those are blank too.', 'We skipped sites that block software or ask it not to read them, and that includes several big furniture chains. The mix is what was left, not a random pick.', 'We did not measure any table. A printed size can be rounded or wrong.')}
<h2>Sources and download</h2>${table(['Seller', 'Dining', 'Conference', 'With seats'], src.map(([s, d, c, t, u]) => [`<a href="${u.replace(/&/g, '&amp;')}" rel="nofollow">${s}</a>`, String(d), String(c), String(t)]))}
<p>The download lists every table with the exact page it came from. Each name above links to one page we read. The links show where a number came from. They are not recommendations.</p><p><a class="btn" href="data/table-sizes.csv" download>Download CSV</a> <a class="btn quiet" style="margin-top:8px" href="data/table-sizes.json" download>JSON</a></p>
<p><b>Cite this:</b> TableSizer, “Table sizes on sale: ${N} dining and conference tables from ${sellers.length} US sellers,” December 24, 2026, https://tablesizer.com/table-sizes-on-sale.html</p>`,
    faq: [
      ['What is the most common dining table size?', `In our data, 72 inches is the most common length (${W72} of ${DL.length} long tables) and 42 inches is the most common width (${w42}). The median long table is ${dl} × ${dw} inches.`],
      ['How long is a table sold for 8 people?', `The median is ${L8.med} inches across ${L8.n} tables, and they run from ${L8.lo} to ${L8.hi} inches. Our 24 inch rule gives ${us8} inches.`],
      ['What size round table is sold for 6?', `The median is ${R6.med} inches across ${R6.n} tables. By our rule six people can fit at ${S.roundFor(6, 24)} inches, but it is snug.`],
      ['What is the most common conference table width?', `${top(CL, 'width_in', 1)[0][0]} inches, on ${c48} of the ${CL.length} long conference tables we recorded. The median length is ${cl} inches.`],
      ['Can I use this data?', 'Yes. Download the CSV and please link to this page so readers can see how it was collected.'],
    ],
  };
};
Object.assign(module.exports, { pack, FILE });
