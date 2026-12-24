module.exports = ({ S, ft, a, table, list, ART }) => {
  const T = S.TOOLS.livingrug, BIG = 480;
  const HD = a('https://contentgrid.homedepot-static.com/hdus/en_US/DTCCOMNEW/fetch/Global_Assets/PDFs/Selecting-Proper-Rug-Size.pdf', 'Home Depot rug size sheet');
  const HG = a('https://www.homesandgardens.com/interior-design/living-rooms/area-rug-sizes-for-a-living-room', 'Homes and Gardens');
  const TRIBE = a('https://tribesigns.com/blogs/furniture-knowledge/what-size-area-rug-for-a-living-room', 'Tribesigns');
  const RTG = a('https://www.roomstogo.com/inspiration/ideas/rug-size-buying-guide', 'Rooms To Go');
  const YAHOO = a('https://www.yahoo.com/news/choose-rug-living-area-based-133000835.html', 'designer Liz MacPhail');
  const nm = (r) => T.name([r.D, r.W]), get = (s, legs) => T.pick(s, BIG, BIG, legs);
  // Every rug the calculator can suggest: longest sofa (6 in of rug past each end) and smallest room (12 in of floor)
  const rows = [['TABLE', 'Coffee table only'], ['SMALL', 'Front legs of the sofa'], ['FRONT', 'Front legs of sofa and chairs'], ['MOST', 'Whole sofa, front legs of chairs'], ['ALL', 'Every leg']].flatMap(([k, t]) => T.chart[k].map(T.kit(k)).sort((x, y) => x.D - y.D).map((r) => [nm(r), t, r.W - 12 + ' in', `${ft(r.W + 24)} × ${ft(k === 'MOST' || k === 'ALL' ? r.D + 24 : 36 - r.under + r.D + 12)}`].map((x) => x.replace(/(\d) (ft|in)\b/g, '$1&nbsp;$2'))));
  const small = { k: 'table', D: 48, W: 72, under: -4, chair: 0, table: 24, gap: 16 };
  const put = (r, cx, legs, label) => { const top = 150 - r.D / 2; return T.group(84, r, cx, top + r.under - 36, { seat: '#fff', line: '#5b574e', rug: '#e4e0d7', trim: '#a9a496', wood: '#8d6c53', chairs: r !== small }) + `<text x="${cx}" y="262">${label}</text><text x="${cx}" y="286">${nm(r)}</text>`; };
  const art = ART.svg(476, `<g transform="translate(0 -4)">${put(small, 62, '', 'Table only')}${put(get(84, 'front'), 205, '', 'Front legs')}${put(get(84, 'all'), 378, '', 'All legs')}</g>`);
  return {
    file: 'living-room-rug-size.html', tool: 'livingrug', group: 'living', updated: 'December 24, 2026',
    short: 'Living room rug size', title: 'Living Room Rug Size Calculator for Your Sofa | TableSizer', desc: 'Enter your sofa and room to get the right living room rug size, front legs on or all legs on, with a floor plan drawn to scale.',
    h1: 'What size rug for a living room?', lede: 'With an 84 inch sofa, buy an 8 × 10 ft rug to go under the front legs, or a 10 × 14 ft rug to hold all the furniture. The rug should reach at least 6 inches past each end of the sofa and leave about 12 inches of floor at the walls.',
    card: ['livingrug', 'Living room rug', '8 × 10 ft, 84 in sofa'],
    related: ['coffee-table-size.html', 'dining-rug-size.html', 'console-table-size.html', 'nightstand-size.html'],
    body: `<h2>Living room rug size chart</h2>${table(['Rug', 'What sits on it', 'Longest sofa', 'Smallest room'], rows)}
<p>In the room column, the first number is the wall behind the sofa and the second is the distance to the facing wall. The chart allows a sofa 36 inches deep, 16 to 18 inches on each side of the coffee table, and 12 inches of floor at the walls. From 8 × 10 ft up, the room is deep enough for two chairs across from the sofa.</p>
<h2>Front legs, all legs or neither?</h2><figure style="margin:0 0 24px;max-width:42rem">${art}<figcaption class="note">The same 84 inch sofa on three rugs, all drawn to one scale.</figcaption></figure>
${list(`<b>Front legs on</b> suits most rooms. The sofa can stay against the wall, and the rug ties the chairs to it. The ${HD} suggests 8 × 10 ft or larger for this layout.`, `<b>All legs on</b> needs a room where the sofa can come off the wall. The same sheet starts at 10 × 13 ft. We use 10 × 14 ft, one of the sizes Rooms To Go lists. With a 9 × 12 you can hold the sofa and the front legs of the chairs.`, '<b>Coffee table only</b> is for small rooms. Keep all four table legs on the rug and leave a few inches of floor in front of the sofa if the room allows.')}
<h2>How far past the sofa?</h2><p>Aim for 6 to 8 inches or more at each end, the figure ${TRIBE} gives. A rug that stops short of the sofa makes both look wrong. Run it well under the front legs too. ${YAHOO.replace('designer', 'Designer')} asks for at least 3 inches of rug behind them. Our layouts use 12 inches or more, which keeps the edge from creeping out.</p>
<h2>How much floor to leave at the walls</h2><p>Sources differ here. Ruggable's stylist, quoted in ${HG}, says 12 to 18 inches. The Home Depot sheet says 18 to 24 inches for a rug under the front legs. ${RTG} accepts 8 to 18 inches, and 4 to 8 in a very small room. The calculator holds 12 inches. If your room misses by an inch or two, the larger rug is still a fair choice.</p>
<h2>Sectionals and odd rooms</h2>${list(`<b>Sectional.</b> Type in the longest side. ${RTG} puts a standard L shape on a 9 × 12 ft rug and a compact one, about 7 to 8 ft long, on an 8 × 10.`, '<b>Open plan.</b> Size the rug to the furniture, not the whole floor. The bare floor around it marks where the living room ends.', '<b>Long narrow room.</b> Run the long side of the rug the same way as the sofa. If the depth is the problem, drop the facing chairs and use a smaller rug.', '<b>Doors and vents.</b> Check that a door swings over the pile and that no floor vent ends up covered.')}
<h2>Before you buy</h2><p>Mark the rug on the floor with painter's tape and live with it for a day. Walk the usual paths and see if a foot lands on the edge. Read the exact size on the label instead of trusting the name. Get a pad about an inch smaller on each side. Then pick the ${a('coffee-table-size.html', 'coffee table')} to match the sofa. Rugs under a dining table follow a different rule, covered in the ${a('dining-rug-size.html', 'dining rug calculator')}.</p>`,
    faq: [['What size rug goes with an 84 inch sofa?', 'An 8 by 10 ft rug with the front legs on it. It reaches 18 inches past each end of the sofa. For every leg on the rug, go to 10 by 14 ft.'],
      ['Is a 5 by 8 ft rug too small for a living room?', 'It works in a small room with a sofa up to 84 inches long. It goes under the front legs of the sofa and the coffee table, but chairs across from the sofa will sit off it.'],
      ['Should a rug be wider than the couch?', 'Yes, by at least 6 inches at each end. An 84 inch sofa wants a rug 96 inches long or more.'],
      ['How far should a rug be from the wall?', '12 to 18 inches is the usual advice. Small rooms can go down to about 8 inches.'],
      ['Is 8 by 10 or 9 by 12 better for a living room?', '8 by 10 suits sofas up to 108 inches with the front legs on. Choose 9 by 12 for a longer sofa, or to get the whole sofa on the rug.']],
  };
};
