module.exports = ({ S, ft, a, table, list, ART }) => {
  const { GAMES } = S.TOOLS.gameroom.data, nm = (n) => `${ft(n[0])} × ${ft(n[1])}`, by = (x) => x.replace(' × ', ' by '), row = (name, size, s) => [`<span style="font-size:1rem;letter-spacing:0;line-height:1.35;display:block">${name}</span>`, size, nm(s.need[0]), nm(s.need[1])];
  const foos = GAMES.foosball.sizes[0], [air8, air7] = GAMES.air.sizes, sn = GAMES.snooker.sizes, sh = GAMES.shuffle.sizes, sh22 = sh[0], sh9 = sh[sh.length - 1];
  const BAR = a('https://bargames101.com/foosballtabledimensions/', 'Bar Games 101'), GAR = a('https://garlando.com/products/the-classics/coin-operated-football-tables/world-champion', 'Garlando World Champion'),
    G8 = a('https://cdn.shopify.com/s/files/1/0843/2783/files/GSG_Tournament_Pro_Brochure.pdf', 'Tournament Pro'), G7 = a('https://cdn.shopify.com/s/files/1/0843/2783/files/7Ft-GSG_Home_Pro_Series_Brochure.pdf', '7 ft Home Pro'),
    MAN = a('https://mancaveadvisor.com/?p=1431', 'Man Cave Advisor'), HA = a('https://homenish.com/?p=21484', 'Homenish'), HS = a('https://www.homenish.com/?p=19501', 'Homenish shuffleboard guide'), MC = a('https://mccluretables.com/pages/shuffleboard-table-space-requirement', 'McClure Tables'),
    PTP = a('https://pooltableportfolio.com/blogs/magazine/how-big-is-a-shuffleboard-table-a-comprehensive-guide-to-shuffleboard-dimensions-and-table-options', 'Champion table'), WPBSA = a('https://ebsa.tv/wp-content/uploads/2019/09/WPBSA-Rules-of-Snooker-and-Billiards-2019-August.pdf', 'WPBSA rules'),
    PC = a('https://premiumcues.co.uk/pages/snooker-pool-room-size-and-cloth-cutting-guide', 'Premium Cues'), ST = a('https://www.sawyertwain.com/blog/snooker-and-pool-table-room-size-guide/', 'Sawyer Twain');
  const rods = Array.from({ length: 8 }, (_, i) => `M${i % 2 ? 65 : 57} ${35 + i * 6}H${i % 2 ? 111 : 103}`).join('');
  const man = (x, y) => `<circle cx="${x}" cy="${y}" r="7.5"/>`;
  const pic = ART.svg(168, '<rect class="gh" x="33" y="14" width="102" height="84"/>' + ART.box(69, 28, 30, 56, 2) + `<path class="ln" d="${rods}"/><g class="ch">${man(46, 45)}${man(46, 67)}${man(122, 45)}${man(122, 67)}</g>` + ART.h(33, 135, 105, '8½ ft side to side', 2) + ART.v(150, 28, 84, '56″', 2) + ART.h(69, 99, 21, '30″', 2));
  return {
    file: 'game-table-sizes.html', tool: 'gameroom', group: 'games', updated: 'December 24, 2026',
    short: 'Game table sizes', title: 'Game Table Sizes: Shuffleboard, Air Hockey & More | TableSizer',
    desc: 'Foosball, air hockey, shuffleboard and snooker table sizes, plus the room each one needs. Enter your game room to see which tables fit, drawn to scale.',
    h1: 'Game table sizes and the room they need',
    lede: `A foosball table is about 56 × 30 inches, an 8 ft air hockey table about 100 × 51 inches, and a tournament shuffleboard table 22 ft long. Foosball needs the least room, about ${by(nm(foos.need[0]))}. A full-size snooker table needs the most, about 22 by 16 ft.`,
    card: ['gameroom', 'Foosball table', '56 × 30 in'],
    related: ['pool-table-sizes.html', 'ping-pong-table-size.html', 'card-poker-table-size.html'],
    body: `<h2>Game table sizes and room sizes</h2>${table(['Game', 'Table', 'Smallest room', 'Roomy'], [
      row('Foosball', `${foos.L} × ${foos.W} in`, foos), row('Air hockey, 7 ft', `${air7.L} × ${air7.W} in`, air7), row('Air hockey, 8 ft', `${air8.L} × ${air8.W} in`, air8),
      row('Shuffleboard, 9 ft', '9 ft × 24 to 32 in', sh9), row('Shuffleboard, 22 ft', '22 ft × 30 in', sh22), row('Snooker, 12 ft', `${sn[0].L} × ${sn[0].W} in inside`, sn[0])])}
<p>Snooker is measured inside the cushions, the rest over the whole table. The two games most people ask about have their own pages: ${a('pool-table-sizes.html', 'pool table sizes')} and ${a('ping-pong-table-size.html', 'ping pong table size')}. The calculator above checks all six in your room.</p>
<h2>Foosball table size</h2><figure style="margin:0 0 24px;max-width:42rem">${pic}<figcaption class="note">A standard foosball table from above, to scale. The dashed line is the smallest space that works.</figcaption></figure>
<p>A regulation table is 56 inches long, 30 wide and 36 high, according to ${BAR}. The width is the part that catches people. The rods slide out past the cabinet and players stand at the long sides, so a foosball table needs more room across than along. Bar Games 101 asks for 3 to 4 ft on each side and a room about 9 × 9 1/2 ft. Our smallest size uses the 3 ft and leaves 14 inches at each end.</p>
<p>The rods matter more than the cabinet. The ${GAR}, an Italian table, is 77 cm wide but 120 cm with its rods, or about 47 inches. Smaller home tables around 48 × 24 inches can work in a 6 × 8 ft space.</p>
<h2>Air hockey table dimensions</h2><p>Names round up or down, so check the real size. Gold Standard Games lists its 8 ft ${G8} at 99 1/2 × 51 1/4 inches and its ${G7} at 85 1/2 × 45 1/2 inches, both 31 inches high. Not everyone agrees on what counts as regulation. ${HA} uses the word for a 7 × 4 ft arcade table. If you want to play in leagues, ask which size they use.</p>
<p>Players stand at the ends. ${MAN} adds 4 ft to the length for a tight fit and 6 ft for a comfortable one. The sides need less, about a foot to walk past and 2 ft to feel easy. You also need an outlet close by for the fan.</p>
<h2>Shuffleboard table dimensions</h2>${table(['Table', 'Smallest room length', 'Comfortable length', 'Good for'], sh.slice().reverse().map((s) => [s.size, ft(s.need[0][0]), ft(s.need[1][0]), { 9: 'Small rooms and kids', 12: 'Most home game rooms', 14: 'Homes with a long wall', 16: 'Serious home play', 18: 'Large basements', 20: 'Near full length', 22: 'Tournament length' }[parseInt(s.size, 10)]]))}
<p>Room lengths leave 2 1/2 or 3 ft at each end, the same as the ${MC} chart. The size in the name is the whole cabinet. On one ${PTP} the playing board is 16 inches shorter and sits 30 inches high. Cabinets run 24 to 32 inches wide, and the board itself is about 20 inches wide on long tables and 16 on short ones (${HS}).</p>
<p>Width is where shuffleboard wins. Everyone plays from the ends, so the table can sit near a wall. We allow 4 1/2 ft of width as a minimum, which leaves a 2 ft walkway on one side.</p>
<h2>Snooker table size</h2><p>The ${WPBSA} set the playing area at 11 ft 8 1/2 in × 5 ft 10 in and the height at 2 ft 10 in, each within half an inch. Add a 58 inch cue on every side and you get ${nm(sn[0].need[0])}. ${PC} and ${ST} both round that to 22 × 16 ft. A 10 ft table brings it down to ${nm(sn[1].need[0])}. A bar-size pool table is far easier to fit at home.</p>
<h2>Plan the whole game room</h2>${list('Tape each table on the floor, then tape the space for players around it. Two games can share walking space if nobody plays both at once.', 'Measure the stairs, doors and turns on the way in. Ask how the table ships. A long shuffleboard may come in one piece or two.', 'Check the ceiling in a basement. Cues, hanging lights and scoreboards all need headroom.', `Leave a corner for people who are waiting. A ${a('card-poker-table-size.html', '34 inch card table')} and four chairs take about 9 ft square.`)}`,
    faq: [
      ['How big is a shuffleboard table?', 'Home tables are usually 9 to 16 ft long and the tournament size is 22 ft. Most cabinets are 24 to 32 inches wide with a playing board 16 to 20 inches wide.'],
      ['What are the dimensions of an air hockey table?', 'An 8 ft table is about 99 1/2 by 51 1/4 inches and a 7 ft table about 85 1/2 by 45 1/2 inches. Both are around 31 inches high.'],
      ['How much space do you need for a foosball table?', `At least ${by(nm(foos.need[0]))} for a full-size table. ${by(nm(foos.need[1]))} is comfortable. Put the longer side of the space across the table, where the rods and players are.`],
      ['What size is a full-size snooker table?', 'It is called a 12 ft table. The playing area is 11 ft 8 1/2 in by 5 ft 10 in, and the table stands 2 ft 10 in high.'],
      ['Which game table fits a small room?', `Foosball. It fits in about ${by(nm(foos.need[0]))}. A 9 ft shuffleboard needs only ${ft(sh9.need[0][1])} of width, but ${ft(sh9.need[0][0])} of length.`],
    ],
  };
};
