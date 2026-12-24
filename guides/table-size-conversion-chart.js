module.exports = ({ S, ft, a, table, list, SRC, ART }) => {
  const T = S.TOOLS.metric, r1 = (x) => Math.round(x * 10) / 10, inch = (c) => T.eighth(c / 2.54);
  const SOURCES = { baur: a('https://www.baur.de/magazin/tisch-groesse', 'Baur'), haus: a('https://www.hausjournal.net/tisch-masse', 'Hausjournal'), lake: a('https://www.lakeland-furniture.co.uk/blog/dining-table-size-seating-guide', 'Lakeland Furniture'), esc: a('https://escapologyhome.co.uk/blogs/buying-guides/dining-table-size-guide', 'Escapology Home') };
  const euRow = ([L, W]) => { const m = T.match(true, false, L, W); return [`${L} × ${W} cm`, `${inch(L).replace(' in', '')} × ${inch(W)}`, String(m.n), `${m.near.t.join(' × ')} in`, String(m.nn)]; };
  const roundRow = (d) => { const m = T.match(true, true, d); return [`${d} cm`, inch(d), String(m.n), `${m.near.t[0]} in`, String(m.nn)]; };
  // three pairs on one center: US wood, European outline, in inches
  const duo = (y, [ul, uw], [el, ew]) => { const cx = 74, box = (l, w, st) => `<rect x="${r1(cx - l / 2)}" y="${r1(y - w / 2)}" width="${r1(l)}" height="${r1(w)}" rx="1" ${st}/>`; return box(ul, uw, 'class="tb"') + box(el / 2.54, ew / 2.54, 'style="fill:none;stroke:#252522;stroke-width:2;stroke-dasharray:6 4"') + `<text class="s" x="134" y="${y - 3}">${ul} × ${uw}″</text><text class="s" x="134" y="${y + 10}" style="fill:#66635b">${el} × ${ew} cm</text>`; };
  const pairs = ART.svg(222, [[24, 160, 90], [71, 200, 100], [121, 240, 100]].map(([y, L, W]) => duo(y, T.match(true, false, L, W).near.t, [L, W])).join(''));
  const m6 = T.match(true, false, 180, 90);
  return {
    file: 'table-size-conversion-chart.html', tool: 'metric', group: 'tools', updated: 'December 24, 2026',
    short: 'Table size conversion chart', title: 'Table Sizes in cm, Inches & Feet: Conversion | TableSizer', desc: 'Convert table sizes between centimeters, inches and feet. See the nearest US size to each common European table, what both seat, and how to tape it out.',
    h1: 'Table sizes in centimeters, inches and feet', lede: `A 180 × 90 cm table is ${inch(180).replace(' in', '')} × ${inch(90).replace(' in', '')} inches, which is a hair smaller than a 6 ft by 3 ft US table and seats the same ${m6.n} people. To convert any size, divide centimeters by 2.54 to get inches, or multiply inches by 2.54.`,
    card: ['metric', 'Metric table sizes', '180 × 90 cm, seats 6'],
    related: ['compare-table-sizes.html', 'will-it-fit-through-the-door.html', 'dining-table-dimensions.html', 'round-table-sizes.html'],
    body: `<h2>Common European tables and the nearest US size</h2>${table(['European size', 'In inches', 'Seats', 'Nearest US size', 'Seats'], T.EU.rect.map(euRow))}
<h3 style="margin-top:32px">Round tables</h3>${table(['European size', 'In inches', 'Seats', 'Nearest US size', 'Seats'], T.EU.round.map(roundRow))}
<p>Inches are rounded to the nearest eighth, which is what your tape measure shows. The inch is exactly 2.54 cm (${a('https://www.nist.gov/pml/owm/si-units-length', 'NIST')}). We did not find an official list of table sizes on either side. The sizes here are our own picks, so check the listing for the real one.</p>
<h2>How close are they?</h2>
<figure style="margin:0 0 24px;max-width:42rem">${pairs}<figcaption class="note">European tables as dashed lines over the nearest US size in brown, all to one scale.</figcaption></figure>
${list(`<b>Width is the difference to watch.</b> An 80 cm table is about 31 1/2 inches wide, which is narrower than nearly all the long dining tables in our ${a('table-sizes-on-sale.html', 'list of US tables on sale')}. Two dinner plates fit. A row of serving dishes does not.`, '<b>100 cm tables are wide.</b> That is about 39 3/8 inches, close to a 40 inch US table.', `<b>Linens and rugs follow their own standards.</b> A cloth made for a 6 ft US table hangs about half an inch lower at each end of a 180 cm one, which nobody will notice. Check bigger gaps with the ${a('tablecloth-size-chart.html', 'tablecloth calculator')}.`)}
<h2>How many people a metric table seats</h2><p>The German guides we read suggest 60 cm of table edge per person, which is 23 5/8 inches, almost the same as the 24 inches used here. ${SOURCES.baur} lists 120 to 160 cm for four people, 180 to 220 cm for six and 240 to 280 cm for eight. Our chart uses the same rule. For rounds, ${SOURCES.haus} gives 90 cm for four, 120 cm for up to six and 150 cm for up to eight.</p>
<p>British guides do not fully agree. ${SOURCES.lake} seats eight at 200 to 240 cm, while ${SOURCES.esc} starts eight at 220 cm. If a shop says a 200 cm table seats eight, expect three people on each long side with less than 50 cm apiece once the ends are set.</p>
<p>Height travels well. ${SOURCES.lake} puts most UK dining tables at 75 to 76 cm, or about 30 inches, so your US chairs will fit under them. More on that in ${a('dining-table-dimensions.html', 'dining table height')}.</p>
<h2>Inches, feet and centimeters</h2>${table(['Inches', 'Feet', 'Centimeters'], [24, 30, 36, 42, 48, 54, 60, 72, 84, 96, 108, 120].map((i) => [i + ' in', ft(i), r1(i * 2.54) + ' cm']))}
<p>For a quick guess in a shop, call 30 cm a foot. It runs about half a centimeter short per foot, so a 240 cm table is close to 8 ft but comes up about an inch and a half under.</p>
<h2>Tape it out on the floor</h2><p>Converted numbers are hard to picture. ${a('https://www.costco.com/dining-kitchen-buying-guide.html', 'Costco')} suggests marking the table on the floor with masking tape, and it is the best ten minutes you can spend before you buy.</p>
<ol><li>Mark the four corners of the table with tape, using whichever unit it is sold in. Then join them.</li><li>Measure both diagonals. If they match, your corners are square.</li><li>For a round, tie string to a pencil at half the diameter, hold the end in the middle and mark every foot or so.</li><li>Add a second line 36 inches (91 cm) outside the first. Walls and sideboards should stay outside it.</li><li>Put real chairs at the tape, pull them out and walk behind them. Open the doors.</li><li>Leave it down for a day. You will learn which side everyone walks on.</li></ol>
<p>If the outer line runs into a wall, go down a size, or see what your ${a('dining-room-size.html', 'dining room')} can take.</p>`,
    faq: [
      ['What size is a 180 × 90 cm table in inches?', `${inch(180).replace(' in', '')} by ${inch(90).replace(' in', '')} inches. That is about 1 1/8 inches shorter than a 6 ft table and seats ${m6.n}.`],
      ['What is a 6 ft table in cm?', '6 ft is 72 inches, or 182.9 cm. The closest common European length is 180 cm.'],
      ['How many people does a 160 × 90 cm table seat?', `${T.seats(160, 90) === 4 ? 'Four' : T.seats(160, 90)} with room to spare. Six can squeeze in for a night with narrow chairs, but each side is short of 60 cm a person once the ends are set.`],
      ['What is a 120 cm round table in inches?', `${inch(120)}, a little under a 48 inch round. It seats ${T.seats(120, 120, true)} at about 60 cm each.`],
      ['How do I convert cm to feet and inches?', 'Divide the centimeters by 2.54 to get inches, then divide by 12 for feet. What is left over is the inches. For example, 200 cm is 78 3/4 inches, or about 6 ft 7 in.']],
  };
};
