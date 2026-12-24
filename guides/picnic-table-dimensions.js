module.exports = ({ S, ft, a, table, list, ART }) => {
  const T = S.TOOLS.picnic.data, REDRECT = a('https://www.foreverredwood.com/media/pdf/cutsheet/Forever_Picnic_Tables_(Attached_Benches)_Specifications.pdf', 'Forever Redwood'),
    REDROUND = a('https://www.foreverredwood.com/media/pdf/cutsheet/Round_Wooden_Picnic_Tables_(Attached_Benches)_Specifications.pdf', 'Forever Redwood spec sheet'),
    HUNKER = a('https://www.hunker.com/13404159/picnic-table-specifications/', 'Hunker'), HOMENISH = a('https://www.homenish.com/?p=11764', 'Homenish'),
    IDEA = a('https://designingidea.com/picnic-table-dimensions', 'Designing Idea'), PILOT = a('https://www.corada.com/products/pilot-rock-rt-series-end-accessible-recycled-plastic-picnic-table', 'Pilot Rock park table'),
    LIFE = a('https://www.webstaurantstore.com/documents/specsheets/lifetime_44-inch_round_picnic_table_-_specsheet.pdf', 'Lifetime 44 inch round'), FS = a('https://www.corada.com/documents/2013-fsorag/4-0-constructed-features-in-recreation-sites', 'Forest Service rules for recreation sites'),
    HEX = a('https://langleydesign.co.uk/product/sheldon-table-spt303/', 'Langley Design');
  const gr = (t, c) => { const g = T.ground(t, c); return Math.round(g.L) === Math.round(g.W) ? ft(g.L) + ' square' : `${ft(g.L)} × ${ft(g.W)}`; }, six = T.size('rect', 6), eight = T.size('rect', 8), hex = T.size('hex', 6);
  const side = ART.svg(126, '<path class="wl thin" d="M4 68H122"/><path class="ln" d="M55 40L43 68M71 40L83 68M34 52.500H92"/>' + ART.box(48, 38, 30, 2, .3) + ART.box(33, 50.5, 11.5, 2, .3) + ART.box(81.5, 50.5, 11.5, 2, .3) + ART.h(48, 78, 28, '30″', 2) + ART.v(108, 38, 68, '30″', 2) + ART.v(18, 50.5, 68, '17½″', 2) + ART.h(33, 93, 76, '60″ over the benches', 2));
  return {
    file: 'picnic-table-dimensions.html', tool: 'picnic', group: 'games', updated: 'December 24, 2026',
    short: 'Picnic table dimensions', title: 'Picnic Table Dimensions: Size, Seats & Space | TableSizer',
    desc: 'Standard picnic table size is 6 or 8 ft long, 30 inches high and about 5 ft wide with benches. Get the size, seats and level ground for 2 to 14 people.',
    h1: 'Picnic table dimensions',
    lede: `A standard picnic table is 6 ft long, 28 to 30 inches wide and 30 inches high, and it seats six. With its benches it covers ${six.fL / 12} × ${six.fW / 12} ft, so set aside about ${gr(six, 36).replace(' × ', ' by ')} of level ground. An 8 ft table seats eight.`,
    card: ['picnic', 'Picnic table', '72 × 30 in, seats 6'],
    related: ['patio-table-umbrella-size.html', 'folding-table-sizes.html', 'dining-table-dimensions.html', 'round-table-sizes.html'],
    body: `<h2>Picnic table size by number of people</h2>${table(['People', 'Table', 'With benches', 'Ground, 36 in clear', 'Ground, 48 in clear'], [4, 6, 8, 10, 12, 14].map((n) => { const t = T.size('rect', n); return [String(n), ft(t.L), `${ft(t.fL)} × ${ft(t.fW)}`, gr(t, 36), gr(t, 48)]; }))}
<p>This gives each person 24 inches of bench with nobody at the ends. ${HUNKER} suggests 24 to 30 inches. Some makers count tighter: ${REDRECT} lists its 6 ft table for eight adults. That works out to 18 inches each, which is fine for a sandwich and snug for a long dinner. Six and 8 ft are the lengths you will find in most stores.</p>
<h2>Height, width and bench height</h2><figure style="margin:0 0 24px;max-width:42rem">${side}<figcaption class="note">A common wood picnic table from the end, to scale.</figcaption></figure>
${table(['Part', 'Usual size', 'What to know'], [['Table height', '30 in', 'Sold from 28 to 34 in'], ['Bench height', '17 to 18 in', 'Some run 16 or 19 in'], ['Top width', '28 to 30 in', 'Up to 48 in from custom makers'], ['Bench depth', '10 to 14 in', 'About 16 in on some park tables'], ['Width with benches', '60 in', 'Rounds run wider']])}
<p>Heights and widths are from ${HUNKER}, ${IDEA} and ${HOMENISH}. A ${PILOT} is close to the same: 30 inches high with a 17 1/2 inch seat. The number that matters for comfort is the gap. Keep about 12 inches between the bench and the tabletop.</p>
<h2>Round and hexagon picnic tables</h2>${table(['Tabletop', 'Seats', 'Across the benches', 'Ground, 36 in clear'], [...T.ROUND.map((r) => { const t = T.size('round', r[3]); return [`${Math.round(r[0])} in round`, String(r[3]), `${Math.round(r[1])} in`, gr(t, 36)]; }), ['42 in hexagon', '6', `${Math.round(hex.fL)} × ${hex.fW} in`, gr(hex, 36)]])}
<p>Round sizes and seats come from one maker, the ${REDROUND}. Others vary a little. The ${LIFE} seats six and measures 72 inches across the benches. The hexagon is our drawing of a typical six-seat table. Park versions can be much bigger: one from ${HEX} is about 104 × 91 inches. Check the overall size on the listing, not only the tabletop.</p>
<p>A round needs more ground than a rectangle for the same six people, because the benches go all the way around. You get easier talk and no climbing past a neighbor in return.</p>
<h2>How much room to leave around it</h2>${list('<b>36 inches</b> past the benches lets people swing a leg over and stand up. This is our working minimum for a yard.', `<b>48 inches</b> lets someone carry a cooler behind people who are sitting. The ${FS} ask for 48 inches, measured from the back edge of the bench.`, '<b>More near a grill.</b> Keep the table well away from heat and smoke, and check what the grill maker asks for.')}
<p>Level matters as much as size. A table on a slope sends cups downhill. Those same rules cap the slope at 2 percent, which is about 1 1/2 inches over the length of a 6 ft table.</p>
<h2>Before you buy or build</h2>${list('Mark the whole footprint with string, benches included. Then add the clear space and walk around it.', 'Attached benches keep everyone at the right distance. Loose benches are easier to get into and let you push the table against a wall.', 'If kids or older guests will use it, look for a design you can step into from the end.', `Want an umbrella? Check for a hole in the top, then size the shade with the ${a('patio-table-umbrella-size.html', 'patio table and umbrella calculator')}.`, `For a party of 20 or more, ${a('folding-table-sizes.html', 'folding tables')} take less ground per person and go away afterward.`)}`,
    faq: [
      ['What are the dimensions of a standard picnic table?', `About 72 inches long, 28 to 30 inches wide and 30 inches high, with benches 17 to 18 inches high. Counting the benches it covers about ${six.fL} by ${six.fW} inches.`],
      ['How many people fit at a 6 ft picnic table?', 'Six adults at 24 inches each, three on a side. Eight fit if they squeeze to 18 inches each or if some are kids.'],
      ['How long is an 8 person picnic table?', `8 ft, or ${eight.L} inches. With 36 inches clear all around it needs about ${gr(eight, 36).replace(' × ', ' by ')} of level ground.`],
      ['How tall is a picnic table?', 'Most are 30 inches high, the same as a dining table. You will see 28 to 34 inches. The bench is usually 17 to 18 inches high.'],
      ['What size is a round picnic table?', 'A 46 inch round top seats six and is close to 79 inches across with its benches. A 54 inch top seats eight.'],
    ],
  };
};
