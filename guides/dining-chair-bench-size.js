module.exports = ({ S, ft, a, table, list, SRC, ART }) => {
  const T = S.TOOLS.bench;
  const tribe = a('https://tribesigns.com/blogs/furniture-knowledge/what-size-dining-bench-should-i-choose', 'Tribesigns'), living = a('https://www.livingspaces.com/inspiration/ideas-advice/how-tos/how-to-choose-the-right-bar-stool-height', 'Living Spaces'), james = a('https://jamesandjamesfurniture.com/blogs/news/dining-bench-size-guide', 'James and James');
  const lakeland = a('https://www.lakeland-furniture.co.uk/blog/post/blog-post-dining-chair-size-height-width', 'Lakeland Furniture');
  const { svg, h, v } = ART, b72 = T.benchFor(72, 4), b96 = T.benchFor(96, 4), s30 = T.seatFor(30, 1), bx = 14 + (72 - b72) / 2;
  const pic = svg(120, `<path class="wl thin" d="M4 58H116"/><rect class="tb" x="14" y="28" width="72" height="1.5"/><path class="tb" d="M15 29.500H18V58H15ZM82 29.500H85V58H82Z"/><path class="ln" d="M${bx} 40H${bx + b72}V41.800H${bx}ZM${bx + 3} 41.800V58M${bx + b72 - 3} 41.800V58"/>`
    + h(14, 86, 18, 'Table 72″', 2) + h(18, 82, 34.7, '64″ between legs', 1.6) + h(bx, bx + b72, 66, `Bench ${b72}″`, 2) + v(101, 28, 58, '30″', 2));
  return {
    file: 'dining-chair-bench-size.html', tool: 'bench', group: 'dining', updated: 'December 24, 2026',
    short: 'Dining chair and bench size', title: 'Dining Chair Height & Bench Size Calculator | TableSizer',
    desc: 'Enter your table to get the right dining chair height, how many chairs fit on each side, and the longest bench that slides under it.',
    h1: 'Dining chair height and bench size',
    lede: `A 30 inch dining table takes chairs with seats ${s30.lo} to ${s30.hi} inches high, which leaves 10 to 12 inches for your legs. A 72 inch table fits two chairs on each side, or a bench up to about ${b72} inches long.`,
    card: ['bench', 'Dining bench', `${b72} in long for a 72 in table`],
    related: ['dining-table-dimensions.html', 'table-seating-calculator.html', 'bar-stool-height.html', 'square-oval-table-sizes.html'],
    body: `<h2>Chair height for your table</h2>${table(['Table height', 'Seat height', 'What it is called'], [[28, 'Dining'], [29, 'Dining'], [30, 'Dining'], [36, 'Counter'], [42, 'Bar']].map(([t, n]) => { const s = T.seatFor(t, 1); return [t + ' in', `${s.lo} to ${s.hi} in`, n]; }))}
<p>This assumes a top 1 inch thick with no rail under it. Measure your own table from the floor to the lowest part you would slide your legs under, then take off 10 to 12 inches. ${tribe} uses the same 10 to 12 inch gap, and ${lakeland} gives 25 to 30 cm, which is nearly the same.</p>
<p>${living} puts counter stools at about 24 to 26 inches high and bar stools at 28 to 30. See ${a('bar-stool-height.html', 'bar stool height')} for more. At a 36 inch counter, pick the lower end if the top is thick.</p>
<p>Soft seats sink. Lakeland puts it at 2 to 4 cm, or about 1 to 1 1/2 inches, so measure an upholstered chair with someone sitting on it.</p>
<h2>How many chairs fit on a side</h2>${table(['Table length', '18 in chairs', '22 in chairs', '24 in armchairs'], [48, 60, 72, 84, 96, 108, 120].map((L) => [ft(L), ...[18, 22, 24].map((c) => String(T.perSide(L, 4, c)))]))}
<p>This is for one side, with a person at each end and legs 4 inches in. Each chair gets 24 inches, the ${SRC.nkba} allowance, or its own width plus 2 inches if that is more. Lakeland puts most dining chairs at 45 to 55 cm wide, about 18 to 22 inches. Measure at the widest point, which is often the arms or the back legs.</p>
<h2>Bench length for a dining table</h2>${table(['Table length', 'Longest bench', 'Adults, 24 in each'], [48, 60, 72, 84, 96, 120].map((L) => { const b = T.benchFor(L, 4); return [L + ' in', b + ' in', String(T.benchSeats(b))]; }))}
<figure style="margin:24px 0;max-width:42rem">${pic}<figcaption class="note">The space between the legs decides it, not the length of the top. Leave about 2 inches at each end so the bench slides in without rubbing.</figcaption></figure>
<p>We stop the bench 6 inches short of the table at each end. That keeps it clear of the end chairs, and for tables from 5 to 8 ft long it falls in the ranges ${tribe} lists. If your legs sit further in, the bench gets shorter by the same amount on both ends.</p>
<h2>Bench height and depth</h2>${list(`<b>Height.</b> Use the same seat height as the chairs. ${james} makes the usual range 18 to 20 inches. Under a 30 inch table, stay at 18 or 19 so you keep at least 10 inches for your legs.`, '<b>Depth.</b> Tribesigns gives 16 to 18 inches for a bench with no back. James and James gives 15 to 20, and says anything past 20 may be too deep to sit on comfortably.', '<b>People.</b> Allow 24 inches for each adult. James and James goes down to 18 inches, which suits kids or a quick meal.')}
<h2>Chairs with arms</h2><p>Arms have to clear the underside of the table or the chair will never push in. Lakeland puts most arms at 65 to 70 cm from the floor, about 25 1/2 to 27 1/2 inches. A 30 inch table with a 1 inch top leaves 29 inches, so they slide under. Add a 4 inch rail and only 25 inches is left, so most will not. Measure both before you order.</p>
<p>If arms do not fit, use armless chairs along the sides and put the armchairs at the ends. They can stand clear of the table there. They still need floor space, so check the ${a('dining-room-size.html', 'dining room size')}.</p>
<h2>Bench or chairs?</h2>${table(['', 'Bench', 'Chairs'], [['Small room', 'Tucks fully under the table', 'Backs always stick out'], ['Getting up', 'The middle person has to ask', 'Everyone moves freely'], ['Long meals', 'No back to lean on', 'More comfortable'], ['Kids', 'Easy to add one more', 'One seat each']])}
<p>A common mix is a bench on the wall side and chairs on the side people walk past.</p>`,
    faq: [
      ['How high should a dining chair be?', `${s30.lo} to ${s30.hi} inches from the floor to the top of the seat, for a 30 inch table. Leave 10 to 12 inches between the seat and the underside of the table.`],
      ['What size bench goes with a 72 inch table?', `Up to ${b72} inches long if the legs sit about 4 inches in from the ends. It seats two adults with room, or three close together.`],
      ['How long should a bench be for an 8 ft table?', `Up to ${b96} inches, which is 6 inches shorter than the table at each end. It seats three adults. Measure between the legs first.`],
      ['What seat height do I need for a 36 inch table?', `${T.seatFor(36, 1).lo} to ${T.seatFor(36, 1).hi} inches with a 1 inch top. Counter seats are usually sold at 24 to 26 inches, so 24 is the one to look for. A standard dining chair is too low.`],
      ['Can dining chairs be too wide for a table?', 'Yes. Two 24 inch armchairs need 52 inches between the legs with 2 inches to spare for each. A 6 ft table with an end seat at both ends has room for only one of them on a side.'],
    ],
  };
};
