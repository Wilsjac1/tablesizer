module.exports = ({ S, ft, a, table, list, SRC, ART }) => {
  const T = S.TOOLS.oval, rm = (t) => `${ft(t.L + 72)} × ${ft(t.W + 72)}`, sq = (n) => T.size('square', n, 24), ov = (n) => T.size('oval', n, 24);
  const chairish = a('https://www.chairish.com/blog/what-are-average-dining-room-table-dimensions/', 'Chairish'), expand = a('https://expandfurniture.com/blogs/inspire/how-to-choose-between-oval-rectangular-dining-tables', 'Expand Furniture');
  const houzz = a('https://www.houzz.com/magazine/how-to-choose-the-right-dining-table-stsetivw-vs~1344061', 'Houzz'), lakeland = a('https://www.lakeland-furniture.co.uk/blog/dining-table-size-seating-guide1', 'Lakeland Furniture');
  const { svg, h, v } = ART, o = ov(8), s8 = sq(8), cut = Math.round(Math.hypot(o.L, o.W) / 2 * (1 - Math.SQRT1_2));
  const pic = svg(200, `<rect class="gh" x="38" y="44" width="${o.L}" height="${o.W}"/><ellipse class="tb" cx="${38 + o.L / 2}" cy="${44 + o.W / 2}" rx="${o.L / 2}" ry="${o.W / 2}"/>` + h(38, 38 + o.L, 28, o.L + '″') + v(156, 44, 44 + o.W, o.W + '″')
    + `<path class="ln" d="M38 44L${(38 + o.L / 2 * (1 - Math.SQRT1_2)).toFixed(1)} ${(44 + o.W / 2 * (1 - Math.SQRT1_2)).toFixed(1)}"/><text class="s" x="38" y="108">The corner comes in ${cut}″</text>`);
  return {
    file: 'square-oval-table-sizes.html', tool: 'oval', group: 'dining', updated: 'December 24, 2026',
    short: 'Square and oval tables', title: 'Square & Oval Dining Table Sizes and Calculator | TableSizer',
    desc: 'Square and oval dining table dimensions for 4 to 12 people, the room each size needs, and when to pick one over a rectangle or a round table.',
    h1: 'Square and oval dining table sizes',
    lede: `A square dining table for four is ${sq(4).L} to 44 inches on a side, and a square for eight is ${s8.L} inches. An oval for six is about ${ov(6).L} × ${ov(6).W} inches, and an oval for eight is about ${o.L} × ${o.W} inches.`,
    card: ['oval', 'Oval dining table', `${o.L} × ${o.W} in, seats ${o.n}`],
    related: ['round-table-sizes.html', 'dining-table-dimensions.html', 'dining-room-size.html', 'table-seating-calculator.html'],
    body: `<h2>Oval dining table dimensions</h2>${table(['People', 'Oval table', 'Smallest room'], [4, 6, 8, 10, 12].map((n) => [String(n), `${ov(n).L} × ${ov(n).W} in`, rm(ov(n))]))}
<p>These give each person at least 24 inches of edge, the ${SRC.nkba} allowance for a seated diner. The room leaves 36 inches from the table to every wall. Some guides go shorter. ${chairish} puts eight people at an oval 72 to 84 inches long. That works for a holiday, with chairs close together. It gives oval widths of 36 to 44 inches, which is what we use up to ten people.</p>
<h2>Square table sizes</h2>${table(['Square', 'Seats', 'On each side', 'Smallest room'], [30, 36, 42, 48, 54, 60, 72].map((d) => { const n = T.seats('square', d, d, 24); return [d + ' in', String(n), n < 4 ? '1 on two sides' : String(n / 4), ft(d + 72) + ' square']; }))}
<p>${SRC.bassett} lists most square tables at 36 to 44 inches, for four people. Going from 48 to 54 inches gets you serving space, not seats. The next real step is 60 inches, where two people fit on each side. Even there, plates sit close at the corners. For eight people every night with wide chairs, 66 to 72 inches is easier.</p>
<h2>Why an oval feels smaller than it is</h2><figure style="margin:0 0 24px;max-width:42rem">${pic}<figcaption class="note">A ${o.L} × ${o.W} inch oval over a rectangle of the same size. The dashed corners are floor you get back.</figcaption></figure>
<p>The oval covers about 21 percent less floor, and each corner comes in about ${cut} inches. That helps where people cut past the end of the table, as in a kitchen or a narrow dining room. The middle is as wide as the rectangle, so it still needs the same space behind the side chairs.</p>
<p>Check the shape before you buy. Some tables sold as oval are true ovals like this one. Others have straight sides and round ends. Those have more room for plates near the ends, and give back less floor.</p>
<h2>When a square or oval beats the others</h2>${table(['You have', 'Pick', 'Why'], [
      ['A square room and 4 people', 'Square or round', 'Even space on all sides'],
      ['A square room and 8 people', `${s8.L} in square or round`, `Fits an ${ft(s8.L + 72)} room. An 8 ft table needs ${ft(168)}`],
      ['A long room with a busy end', 'Oval', 'No corners to walk around'],
      ['A long room and lots of guests', 'Rectangle', 'Simple to extend, straight sides for a bench'],
      ['10 or more people', 'Oval or rectangle', `A square needs ${sq(10).L} in, too far to reach across`],
    ])}
<p>${expand} makes the same trade: rectangles seat more people, and ovals leave more room to move in a smaller space. ${houzz} says to try a square table in person if you want to seat more than eight. We agree. Sit across from someone and pass a dish.</p>
<h2>Measure before you order</h2>${list(`<b>The room.</b> Take 72 inches off the length and the width. What is left is your largest table. Leave more on the side people use to walk through. See ${a('dining-room-size.html', 'dining room size')}.`, '<b>The leaves.</b> Many squares open to a rectangle, and many ovals start as a round. Size the room for the table fully open.', `<b>The chairs.</b> ${lakeland} allows 60 cm (about 24 inches) a person, and 65 to 70 cm (26 to 28 inches) for wider chairs. Choose 28 inches in the calculator for those.`, `<b>The rug.</b> Add 48 inches to both sizes so chairs stay on it. See ${a('dining-rug-size.html', 'dining rug size')}.`)}`,
    faq: [
      ['What size square table seats 8?', `${s8.L} inches on a side, with two people on each side at 24 inches each. Go to 66 or 72 inches for wide chairs. The room should be at least ${ft(s8.L + 72)} square.`],
      ['What size oval table seats 6?', `About ${ov(6).L} × ${ov(6).W} inches, with 24 inches or more for each person. It needs a room at least ${rm(ov(6))}.`],
      ['How many people does a 48 inch square table seat?', 'Four, one on each side with plenty of space. Two on a side gives each person less than 24 inches and crowds the corners.'],
      ['Does an oval table seat as many as a rectangle?', 'About the same at the same length with one person at each end. A rectangle has more surface for dishes and is easier to squeeze extra chairs around.'],
      ['Is an oval table good for a small dining room?', 'Yes, if people walk past the ends. An oval has no corners to catch, but it needs the same 36 inches to the wall behind the chairs.'],
    ],
  };
};
