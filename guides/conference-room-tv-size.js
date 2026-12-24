module.exports = ({ S, ft, a, table, list, SRC, ART }) => {
  const T = S.TOOLS.screen, M = S.TOOLS.meetroom, d = S.defaults('screen'), high = T.high, wide = T.wide;
  const reach = (s, k) => ft(high(s) * k), name = (p) => p.tv ? p.tv + ' in' : `${p.diag} in picture`;
  const epson = a('https://blog.epson.com/hilumens-nurture-em3/', 'Epson'), avixa = a('https://www.avixa.org/standards/discas-calculators/discas/both', 'AVIXA'), logi = a('https://logitech.com/en-gb/business/resource-center/article/setting-up-video-meeting-space/best-practices.html', 'Logitech'), mi = a('https://umaec.umich.edu/desguide/5.0-SBA/SBA5.18.pdf', 'University of Michigan');
  const people = [4, 6, 8, 10, 12, 16].map((n) => { const r = M.size({ ...S.defaults('meetroom'), n }), far = 48 + r.t.L + 6; return [n, far, ...[4, 6, 8].map((k) => T.pick(far / 12, k, 9))]; });
  // Four screens on one wall with their bottom edges 49 in up, a 30 in table and a seated person for scale.
  const floor = 164, xs = [], set = [55, 65, 75, 98]; let x = 16; for (const s of set) { xs.push(x); x += wide(s) + 14; }
  const total = x + 30, { h, v, box, svg } = ART;
  const pic = svg(total, set.map((s, i) => `<rect x="${xs[i]}" y="${(floor - 49 - high(s)).toFixed(1)}" width="${wide(s).toFixed(1)}" height="${high(s).toFixed(1)}" rx="1.500" fill="#252522"/><text class="on" style="stroke:#252522" x="${(xs[i] + wide(s) / 2).toFixed(1)}" y="${(floor - 49 - high(s) / 2).toFixed(1)}" dy=".35em">${s}″</text>`).join('')
    + `<path class="ln" d="M0 ${floor}H${total}"/><rect class="tb" x="60" y="${floor - 30}" width="180" height="3"/><path class="ln" d="M84 ${floor - 27}V${floor}M216 ${floor - 27}V${floor}"/>` + v(total - 22, floor - 49, floor, '49″') + `<text x="150" y="${floor + 14}" dy=".35em">Table, 30″ high</text>`);
  const at = (dd, k) => T.pick(dd, k, 9);
  return {
    file: 'conference-room-tv-size.html', tool: 'screen', group: 'events', updated: 'December 24, 2026',
    short: 'Conference room TV size', title: 'Conference Room TV Size Calculator & Chart | TableSizer',
    desc: 'What size TV for a conference room? Enter the farthest seat and what you show to get the screen size, mounting height and the gap to the table.',
    h1: 'What size TV for a conference room?', lede: `Measure from the screen to the farthest seat. If that is 16 ft, a ${at(16, 6).tv} inch screen works for slides, but spreadsheets need a ${at(16, 4).tv} inch one. Leave at least 36 inches between the screen and the table.`,
    card: ['screen', 'Conference room TV', '65 in, slides to 16 ft'],
    related: ['conference-room-size.html', 'desk-height-calculator.html', 'event-space-calculator.html', 'folding-table-sizes.html'],
    body: `<h2>Conference room TV size chart</h2>${table(['Screen', 'Width × height', 'Spreadsheets, up to', 'Slides, up to', 'Video, up to'], T.SIZES.map((s) => [s + ' in', `${Math.round(wide(s))} × ${Math.round(high(s))} in`, reach(s, 4), reach(s, 6), reach(s, 8)]))}
<p>The distances are to the farthest seat, not the middle of the table. The chart stops at 98 inches. Past that, look at a projector, a video wall or a second screen down the room.</p>
<h2>The 4, 6, 8 rule</h2><p>Screens are sold by the diagonal, but what people read depends on the height. ${epson} sets the farthest seat at no more than 4 times the picture height for small text and spreadsheets, 6 times for presentations, and 8 times for video. ${avixa}, the audiovisual trade body, has its own screen size standard. Its calculators also compare the farthest viewer with the picture height, but they add the screen resolution for detailed work and the size of the text for everything else. Treat 4, 6, 8 as a quick guide, and run the AVIXA calculator if people have to read fine detail.</p>
<p>To do it by hand, take the farthest seat in inches and divide by 4, 6 or 8. That is the height you need. For a normal widescreen TV, double the height to get close to the diagonal. ${logi} skips the choice and tells buyers to divide by 4 every time. Do the same if budgets or drawings come up in most of your meetings.</p>
<h2>Screen size by number of people</h2>${table(['People', 'Farthest seat', 'Spreadsheets', 'Slides', 'Video'], people.map(([n, far, s, sl, vi]) => [String(n), ft(far), name(s), name(sl), name(vi)]))}
<p>This uses a table with 36 inches for each person and 48 inches from the screen wall to the table, the same as our ${a('conference-room-size.html', 'conference room size calculator')}. If the group is at the edge of a size, buy the next one up.</p>
<h2>How high to mount it</h2>
<figure style="margin:0 0 24px;max-width:42rem">${pic}<figcaption class="note">55, 65, 75 and 98 inch screens to scale, with their bottom edges 49 inches off the floor.</figcaption></figure>
<p>The ${mi} puts the bottom of the screen 49 inches above the floor in its conference rooms, centered on the table. That also helps the far seats see over the people along the sides. Eye level for a seated person averages 46 to 50 inches, according to ${logi}.</p>
<p>Video calls pull the other way. When the camera sits on top of the screen, Logitech wants the bottom edge as close to table height as possible. It prefers the camera near eye level, and a lower screen brings it down. Decide which matters more in your room. For a big screen under a low ceiling, the calculator lowers it to leave 6 inches at the top and warns you when the bottom drops below 36 inches. Those two limits are our own rule of thumb.</p>
<h2>How far from the table</h2><p>Michigan recommends an aisle of at least 36 inches between the table and the screen, with no seat at that end. Where space is short it accepts a table pushed against the screen wall, but warns that the closest people may be out of the camera’s view. We would leave 48 inches if people walk through there or present standing up. The seats closest to the screen should not have to turn their heads hard to see it, so a wide screen in a narrow room needs the bigger gap.</p>
<h2>Before you drill</h2>${list('<b>Tape the outline</b> on the wall and sit in the worst seat. Hold a printed page at arm\'s length and compare it with your real slides on a laptop at the front.', '<b>Check the windows.</b> A screen facing direct sun is hard to read at any size.', '<b>Find power and data</b> behind the screen and under the table before the mount goes up.', '<b>Look at the shape of the wall.</b> A 98 inch screen is over 7 ft wide. Measure between the door trim and the corner.')}
<p>For seating plans that point everyone at the screen, see the ${a('conference-room-layout-guide.html', 'conference room layout guide')}.</p>`,
    faq: [
      ['What size TV do I need for a 20 ft conference room?', `If the farthest seat is about 16 ft from the screen, ${at(16, 6).tv} inches for slides and ${at(16, 4).tv} inches for spreadsheets. Measure to the seat, not to the back wall.`],
      ['Is a 65 inch TV big enough for a conference room?', 'For slides, up to about 16 ft from the farthest seat. For spreadsheets and small text it is only good to about 10 ft 6 in.'],
      ['How high should a TV be mounted in a conference room?', 'About 49 inches from the floor to the bottom edge, so people at the back can see over the people in front. Go lower if a camera sits on top of the screen and most meetings are video calls.'],
      ['How far should a conference table be from the TV?', 'At least 36 inches, with nobody seated at that end. 48 inches is better if people walk past or stand up to present.'],
      ['Should I use two screens in a long room?', 'Yes, once the farthest seat is past what one screen can cover. For spreadsheets a 98 inch screen reaches about 16 ft.'],
    ],
  };
};
