module.exports = ({ S, ft, a, table, list, SRC, ART }) => {
  const T = S.TOOLS.seats, n = (shape, L, W, sp) => String(T.seat(shape, L, W || L, sp).n);
  const row = (name, shape, L, W) => [name, n(shape, L, W, 24), n(shape, L, W, 30), n(shape, L, W, 20), shape === 'rect' || shape === 'oval' ? `${ft(L + 72)} × ${ft(W + 72)}` : ft(L + 72) + ' square'];
  const head = (x) => [x, 'Dinner, 24 in', 'Work, 30 in', 'Close, 20 in', 'Smallest room'];
  const osu = a('https://holmes.osu.edu/sites/holmes/files/imce/BASIC%20GUIDELINES%20FOR%20TABLE%20SETTING.pdf', 'Ohio State University Extension'), houzz = a('https://www.houzz.com/magazine/how-to-choose-the-right-dining-table-stsetivw-vs~1344061', 'Houzz');
  const oak = a('https://www.oakfurnitureland.co.uk/page/dining-table-sizes-how-to-choose-the-right-table.html', 'Oak Furnitureland');
  const { chair, box, round, set, h, svg } = ART, sq = (x, y, s) => [18, 42].map((d) => chair(x + d, y + s - 5) + chair(x + d, y + 5, 180) + chair(x + 5, y + d, 90) + chair(x + s - 5, y + d, 270)).join('') + box(x, y, s, s);
  const pic = svg(360, set(26, 85, 72, 40, 2) + sq(148, 75, 60) + round(290, 105, 36, 9) + h(26, 98, 36, '72″') + h(148, 208, 36, '60″') + h(254, 326, 36, '72″')
    + [[62, 'seats 6'], [178, 'seats 8'], [290, 'seats 9']].map(([x, t]) => `<text x="${x}" y="190" dy=".35em">${t}</text>`).join(''));
  return {
    file: 'table-seating-calculator.html', tool: 'seats', group: 'tools', updated: 'December 24, 2026',
    short: 'Table seating calculator', title: 'How Many People Does a Table Seat? Calculator | TableSizer',
    desc: 'Enter any table, rectangle, square, round or oval, and see how many it seats with chairs drawn to scale. Seating charts for 36 to 144 inch tables.',
    h1: 'How many people does a table seat?',
    lede: `A 72 inch rectangular table seats ${n('rect', 72, 40, 24)}, a 72 inch round seats ${n('round', 72, 0, 24)}, and a 60 inch round or square seats ${n('round', 60, 0, 24)}. That gives each person 24 inches of table edge for dinner. Allow 30 inches each if people will work there.`,
    card: ['seats', 'Any table', `72 × 40 in, seats ${n('rect', 72, 40, 24)}`],
    related: ['dining-table-dimensions.html', 'round-table-sizes.html', 'square-oval-table-sizes.html', 'dining-chair-bench-size.html'],
    body: `<h2>Rectangle table seating chart</h2>${table(head('Table'), [[48, 30], [60, 36], [66, 36], [72, 36], [84, 40], [96, 40], [108, 44], [120, 44], [144, 48]].map(([L, W]) => row(`${L} × ${W} in`, 'rect', L, W)))}
<p>Every count of four or more includes one person at each end. If the ends stay empty, take off two. A 5 ft table is the tight one: two people can share a side, but only if the ends are empty or everyone sits close.</p>
<h2>Round, square and oval seating chart</h2>${table(head('Table'), [...[36, 42, 48, 54, 60, 72].map((d) => row(d + ' in round', 'round', d)), ...[36, 48, 54, 60, 72].map((d) => row(d + ' in square', 'square', d)), ...[[60, 42], [72, 42], [96, 44], [120, 44]].map(([L, W]) => row(`${L} × ${W} in oval`, 'oval', L, W))])}
<p>For events, plan on eight at a 60 inch round and ten at a 72 inch round, as the ${SRC.webst} does. ${SRC.stanford} lists the 72 inch round at 8 to 10, or 12 tightly. See ${a('round-table-sizes.html', 'round table sizes')} for more on rounds.</p>
<h2>Three shapes to the same scale</h2><figure style="margin:0 0 24px;max-width:42rem">${pic}<figcaption class="note">Each person gets at least 24 inches. The 72 inch round has no corners to waste, so it fits three more people than a rectangle of the same length. It also needs a room almost 3 ft wider.</figcaption></figure>
<h2>How the count works</h2>${list('<b>Rectangle.</b> Take 24 inches off the length for the two end seats. Divide what is left by the space each person needs and drop the fraction. Double it, then add two for the ends.', '<b>Square.</b> Take off 12 inches, 6 at each corner, then divide by the space each person needs. That is one side. Multiply by four. If not even one place fits on a side, we count two people facing each other.', '<b>Round.</b> Multiply the diameter by 3.14 and divide by the space each person needs.', '<b>Oval.</b> Count it like a rectangle of the same length. A short, wide oval is closer to a round, so the calculator checks both.')}
<p>Twenty-four inches is the ${SRC.nkba} allowance for each seated diner. ${osu} allows 20 to 24 inches for each place setting. Our close setting uses the low end. ${oak} would rather see 70 cm, about 28 inches, for elbow room, and accepts 50 cm for a special occasion. The 30 inches for work is our own planning number, to leave room for a laptop and papers.</p>
<h2>Why other charts say something else</h2><p>Some guides put four on each side of an 8 ft table and call it a table for ten. The ${SRC.webst} does, and ${houzz} also lists ten. The side chairs then run right to the corners, where the person at the end has their plate. It works for a holiday. For every night, eight is a better number. Our ${a('./', 'conference table planner')} also lets side chairs run closer to the corners, since a meeting has no plates to crowd.</p>
<h2>What takes seats away</h2>${list('<b>Wide chairs.</b> Measure the widest point, arms included. We add 2 inches so chairs do not rub. A 24 inch armchair needs 26 inches, so a 6 ft table drops from two on a side to one. Side chairs along the sides and armchairs at the ends solves it.', `<b>Corner legs.</b> Nobody can sit where a leg is. Check the ${a('dining-chair-bench-size.html', 'clear space between the legs')}.`, '<b>A wall.</b> Push one long side against it and you lose that whole side.', `<b>The room.</b> Leave 36 inches from the table to the wall. The ${a('dining-room-size.html', 'dining room calculator')} works back from your room.`)}`,
    faq: [
      ['How many people does a 72 inch table seat?', `A 72 inch rectangle seats ${n('rect', 72, 40, 24)}: two on each side and one at each end. A 72 inch round seats ${n('round', 72, 0, 24)} for dinner, or 10 at an event with chairs closer together.`],
      ['How many people does a 60 inch table seat?', `A 60 inch round or square seats ${n('round', 60, 0, 24)}. A 60 × 36 inch rectangle seats ${n('rect', 60, 36, 24)} with room, or six for a short meal if two share each side.`],
      ['How many people does a 48 inch round table seat?', `${n('round', 48, 0, 24) === '6' ? 'Six' : n('round', 48, 0, 24)} for dinner at about 25 inches each. Four or five is more relaxed, and five is the limit if everyone has a laptop.`],
      ['How many people does an 8 ft table seat?', `Eight: three on each side and one at each end, at 24 inches each. Ten can squeeze in with slim chairs and four on a side.`],
      ['How much space does each person need at a table?', '24 inches of edge for a meal, 30 inches for work, and about 20 inches at a squeeze. Chairs wider than 22 inches need more.'],
    ],
  };
};
