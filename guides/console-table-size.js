module.exports = ({ S, ft, a, table, list, ART }) => {
  const T = S.TOOLS.console, calc = (v) => T.calc({ ...S.defaults('console'), ...v }), val = (v, i) => calc(v).stats[i][1];
  const ETHAN = a('https://ethanallen.com/on/demandware.static/-/Library-Sites-ethanallen-shared/default/dw6fa5c3cd/pdf/buying-guides/occasionaltable_buying_guide.pdf', 'Ethan Allen');
  const BAA = a('https://www.homebaa.com/blogs/furniture/console-table-size-behind-sofa', 'Homebaa');
  const TRIBE = a('https://tribesigns.com/blogs/furniture-knowledge/what-length-should-a-console-table-be', 'Tribesigns');
  const STYLER = a('https://www.homestyler.com/article/floorplanner/ultimate-entryway-console-table-guide', 'Homestyler');
  const DIBS = a('https://www.1stdibs.com/answers/how-wide-should-a-console-table-be-in-entryway', '1stDibs');
  const CHAIR = a('https://www.chairish.com/blog/how-tall-should-end-tables-be/', 'Chairish');
  const FOX = a('https://www.foxnews.com/real-estate/how-to-pick-the-right-end-tables-for-your-sofa', 'Fox News');
  const SOFAS = a('https://www.chairish.com/blog/what-are-average-sofa-dimensions/', 'Chairish puts most sofas');
  const r = T.sofa(84, 33), W = 160, cx = 66, ln = (d) => `<path class="ln" d="${d}"/>`, wall = 8, path = 30, deep = 12, y1 = wall + path, y2 = y1 + deep;
  const art = ART.svg(W, `<path class="wl" d="M0 ${wall - 2}H${W}"/>` + ART.box(cx - r.mid / 2, y1, r.mid, deep, 1) + `<rect x="${cx - 42}" y="${y2 + 1}" width="84" height="36" rx="5" fill="#fff" stroke="#5b574e" stroke-width="1.2"/>` + ln(`M${cx - 35} ${y2 + 37}V${y2 + 10}H${cx + 35}V${y2 + 37}M${cx - 11.7} ${y2 + 10}V${y2 + 37}M${cx + 11.7} ${y2 + 10}V${y2 + 37}`)
    + `<path class="gh" d="M${cx + r.mid / 2} ${y1}H${cx + 62}M${cx + r.mid / 2} ${y2}H${cx + 62}"/>` + ART.v(cx + 58, wall + 1, y1, path + '″', 2) + `<text class="s" x="${cx + 66}" y="${y1 + deep / 2}" dy=".35em">${deep}″</text>` + `<text x="${cx}" y="${wall + path / 2}" dy=".35em">Room to walk</text>` + ART.h(cx - r.mid / 2, cx + r.mid / 2, y2 + 47, r.mid + '″', 2));
  return {
    file: 'console-table-size.html', tool: 'console', group: 'living', updated: 'December 24, 2026',
    short: 'Console, sofa and end table size', title: 'Console, Sofa & End Table Size Calculator | TableSizer', desc: 'Console table size for behind a sofa or in an entry, plus end table height. Enter your sofa, hall or arm height to get length, height and depth.',
    h1: 'Console, sofa and end table sizes', lede: 'A sofa table should be about two-thirds as long as the sofa and no taller than its back, so an 84 inch sofa wants one about 56 inches long and 31 to 33 inches high. An end table should be level with the sofa arm, often near 25 inches. In a hall, keep 36 inches clear to walk.',
    card: ['console', 'Console table', '56 × 12 in, 32 in high'],
    related: ['coffee-table-size.html', 'living-room-rug-size.html', 'nightstand-size.html', 'sideboard-credenza-size.html'],
    body: `<h2>Sofa table size chart</h2>${table(['Sofa', 'Two-thirds', 'Range that works'], [60, 72, 84, 90, 96, 108].map((s) => [s + ' in', T.sofa(s, 33).mid + ' in', val({ s }, 0)]))}
<p>${ETHAN} says about two-thirds of the sofa. ${BAA} allows 50 to 75 percent and ${TRIBE} says two-thirds to three-quarters. The range column runs from half to three-quarters. Go toward the short end in a small room.</p>
<h2>Sofa table height and depth</h2><p>Measure from the floor to the top of the sofa's frame, not the loose cushions. The table should be level with that or up to 2 inches lower. ${SOFAS} at 26 to 36 inches tall, and ${TRIBE} puts most console tables at 28 to 32 inches, so check a low modern sofa with care. A table that stands above the back shows from the front of the room.</p>
<figure style="margin:0 0 24px;max-width:42rem">${art}<figcaption class="note">An 84 inch sofa from above with a 56 inch table behind it. 30 inches is left to walk between the table and the wall.</figcaption></figure>
<p>For depth, ${BAA} gives 10 to 15 inches, with at least 12 for a lamp. If people walk behind the table, leave at least 30 inches, the walkway Homebaa subtracts to find the deepest table. If the sofa sits close to a wall, a table that fills the gap is fine, as long as you can still reach the outlet.</p>
<h2>Entry and hall console size</h2>${table(['Hall width', 'Table depth', 'Left to walk'], [42, 46, 48, 50, 52, 60, 72].map((hw) => { const c = calc({ shape: 'entry', hw }), d = T.entry(72, hw).deep; return [hw + ' in', c.bad ? 'Wall shelf only' : c.stats[0][1], c.bad ? hw + ' in' : hw - d + ' in']; }))}
<p>The last column uses the deepest table in the row. ${STYLER} suggests a console 10 to 14 inches deep and 30 to 34 inches high with a 36 inch aisle beside it. ${DIBS} puts entry tables at 10 to 16 inches deep. Measure the hall at its tightest spot, including trim and radiators.</p>
${list(`<b>Length.</b> Fill about half to two-thirds of the open wall (${TRIBE}). On a 6 ft wall that is ${val({ shape: 'entry', wl: 6 }, 1)}.`, '<b>Door swing.</b> Open the front door all the way and mark where the edge stops. Keep the table outside that arc.', `<b>Mirror.</b> About two-thirds as wide as the table (${TRIBE}), hung 6 to 8 inches above it (${STYLER}).`)}
<h2>End table height and size</h2>${table(['Sofa arm', 'Best height', 'Highest'], [20, 22, 24, 25, 26, 28, 30].map((ah) => [ah + ' in', val({ shape: 'end', ah }, 0), val({ shape: 'end', ah }, 1)]))}
<p>${ETHAN} and ${CHAIR} both accept up to 2 inches above or below the arm. ${FOX} suggests erring low, because a table above the arm is awkward to set a glass on. It puts a standard arm around 25 inches. For a chair with no arms, ${CHAIR} suggests about 8 inches above the seat.</p>
<p>Keep the table shallower than the sofa so nobody bumps it walking past. 18 to 24 inches deep holds a lamp and a drink. That range is our rule of thumb. The table in front of the sofa has its own rules in the ${a('coffee-table-size.html', 'coffee table guide')}, and a table beside the bed follows the ${a('nightstand-size.html', 'mattress height')}.</p>`,
    faq: [['What size console table goes behind an 84 inch sofa?', 'About 56 inches long. Anything from 42 to 63 inches works. Keep it 10 to 15 inches deep and no taller than the sofa back.'],
      ['How tall should a sofa table be?', 'Level with the top of the sofa back or up to 2 inches lower. For a 33 inch back, look for 31 to 33 inches.'],
      ['How tall should an end table be?', 'Level with the sofa arm or up to 2 inches lower. With a 25 inch arm, that is 23 to 25 inches. 27 inches is the most we would use.'],
      ['How deep should an entryway console table be?', 'Homestyler suggests 10 to 14 inches. To check your own hall, take the width of the hall and subtract 36 inches for walking. What is left is the deepest table that fits.'],
      ['Is a sofa table the same as a console table?', 'They are the same kind of long, narrow table. It is called a sofa table when it stands behind a sofa, where its height has to suit the sofa back.']],
  };
};
