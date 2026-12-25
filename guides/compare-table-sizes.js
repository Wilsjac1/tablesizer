module.exports = ({ S, ft, a, table, list, SRC, ART }) => {
  const T = S.TOOLS.compare, t = (s, L, W) => T.about(s, L, W || L), r1 = (x) => Math.round(x * 10) / 10;
  const duel = ([x, y]) => { return [`${T.name(x)} or ${T.name(y)}`, `${x.n} or ${y.n}`, `${r1(x.area)} or ${r1(y.area)} sq ft`, `${ft(x.room.L)} × ${ft(x.room.W)} or ${ft(y.room.L)} × ${ft(y.room.W)}`]; };
  const A = t('rect', 72, 36), B = t('round', 60), C = t('round', 48), pct = Math.round((B.area / C.area - 1) * 100);
  // three table widths with a 16 in deep place setting on each side
  const slice = (x, w) => { const y = 60 - w / 2, set = (yy) => `<circle cx="${x + 15}" cy="${yy}" r="5.3" style="fill:#fff;stroke:#5b574e;stroke-width:1"/>`; return ART.box(x, y, 30, w) + set(y + 8) + set(y + w - 8) + `<path class="cut" d="M${x} ${y + 16}h30M${x} ${y + w - 16}h30"/>` + `<text x="${x + 15}" y="${60 - 30}">${w}″</text><text x="${x + 15}" y="${60 + 38}">${w - 32}″ left</text>`; };
  const widths = ART.svg(180, slice(15, 36) + slice(75, 42) + slice(135, 48));
  return {
    file: 'compare-table-sizes.html', tool: 'compare', group: 'tools', updated: 'December 24, 2026',
    short: 'Compare table sizes', title: 'Compare Table Sizes Side by Side, to Scale | TableSizer', desc: 'Lay two tables of any size and shape over each other to scale. See the difference in seats, table top, reach and the room each one needs.',
    h1: 'Compare two table sizes', lede: `A 60 inch round table seats ${B.n} and a 72 × 36 inch rectangle seats ${A.n}, yet the round one is only ${Math.round((B.area / A.area - 1) * 100)}% bigger. It needs a room ${ft(B.room.W - A.room.W)} wider, though. Put in any two tables to see them on top of each other.`,
    card: ['compare', 'Two tables compared', `${T.name(A)} or ${T.name(B)}`],
    related: ['will-it-fit-through-the-door.html', 'table-size-conversion-chart.html', 'dining-table-dimensions.html', 'round-table-sizes.html'],
    body: `<h2>The choices people get stuck on</h2>${table(['Tables', 'Seats', 'Table top', 'Room with 36 in around'], [[t('rect', 60, 36), A], [A, t('rect', 72, 42)], [A, t('rect', 96, 42)], [t('rect', 84, 40), t('rect', 96, 42)], [C, B], [A, B], [t('rect', 48, 48), C], [t('rect', 72, 42), t('oval', 72, 42)]].map(duel))}
<p>The first number is always the first table. Seats use 24 inches each, the figure ${a('https://www.costco.com/dining-kitchen-buying-guide.html', 'Costco')} and the ${SRC.bassett} both give. The room leaves 36 inches on every side.</p>
<h2>Why a few inches change so much</h2>${list(`<b>Rounds grow in every direction.</b> Going from 48 to 60 inches adds 12 inches across and ${pct}% more top.`, '<b>Seats come in steps.</b> A rectangle gains two seats for each 24 inches of length. An 84 inch table seats the same six as a 72 inch one at this spacing. Those extra 12 inches buy elbow room.', '<b>Width adds food, not people.</b> Going from 36 to 42 inches wide does not add a seat. It gives the serving dishes somewhere to sit.', '<b>An oval gives up its corners.</b> It has about 21% less top than a rectangle with the same length and width, and it is easier to walk around.')}
<h2>Width: what is left in the middle</h2>
<figure style="margin:0 0 24px;max-width:42rem">${widths}<figcaption class="note">Tables 36, 42 and 48 inches wide from above. The dashed lines mark a place setting 16 inches deep on each side.</figcaption></figure>
<p>A German store guide allows 40 cm of depth for each place setting and 20 cm more for the pots (${a('https://www.baur.de/magazin/tisch-groesse', 'Baur')}). That adds up to 100 cm, or about 39 inches. A 36 inch table still works. It just leaves a strip about 4 inches wide, so platters wait on the counter.</p>
<p>Wider has a cost too. Costco puts dining tables between 36 and 48 inches wide. Past that, the middle gets far away. As our own rule of thumb, once the reach to the middle goes over 30 inches you will be standing up to pass things.</p>
<h2>How to read the drawing</h2>${list('<b>Brown</b> is your first table and the <b>olive outline</b> is the second. Both sit on the same center point, so the gap you see is the real difference on each side.', '<b>The chair</b> is 18 inches wide. If a table looks small next to it, it is.', '<b>The second picture</b> sets both for dinner at the same scale.')}
<p>The room figure leaves 36 inches on every side. The ${SRC.nkba} ask for 32 inches behind a seated person when nobody passes, 36 inches to edge past and 44 inches to walk past. For a busy side add 8 inches.</p>
<h2>Compare with a table you know</h2><p>Numbers mean more next to something familiar. Measure the table you eat at now and enter it first. Then enter the one you are thinking about. If your table feels crowded with four, look at how much of the olive shape sticks out past the brown one, and where.</p>
<p>Shopping in centimeters? Use the ${a('table-size-conversion-chart.html', 'table size conversion chart')}. For the full list of sizes by number of people, see ${a('dining-table-dimensions.html', 'dining table dimensions')} and ${a('round-table-sizes.html', 'round table sizes')}.</p>`,
    faq: [
      ['Is a 60 inch round table bigger than a 6 ft rectangle?', `A little. A 60 inch round has ${r1(B.area)} square feet of top and a 72 by 36 inch rectangle has ${r1(A.area)}. The round seats ${B.n} and the rectangle ${A.n}, but with 36 inches on every side the round needs a room 11 ft wide instead of 9 ft.`],
      ['How much bigger is a 60 inch round table than a 48 inch one?', `It has ${pct}% more top and seats ${B.n} instead of ${C.n}. It needs 12 more inches of room in each direction.`],
      ['Does an 84 inch table seat more than a 72 inch table?', 'Not at 24 inches each. Both seat six, with two on each side and one at each end. The longer one gives everyone more elbow room.'],
      ['Is a 36 inch wide dining table too narrow?', 'No, but it is the narrow end. Two place settings leave about 4 inches down the middle. Go to 40 or 42 inches if you put serving dishes on the table.'],
      ['Does an oval table take less space than a rectangle?', 'It needs the same room on paper because it is just as long and wide. In use it feels smaller, since there are no corners to walk around.']],
  };
};
