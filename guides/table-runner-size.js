module.exports = ({ S, ft, a, table, list, SRC, ART }) => {
  const T = S.TOOLS.runner, r = (L, W, h) => T.runner(L, W, h);
  const got = (x) => x.best ? `${x.best} in, hangs ${x.drop} in` : `Custom, ${x.want} in`, short = (x) => x.best ? `${x.best} in` : 'Custom';
  const star = a('https://www.missouriquiltco.com/blogs/missouri-star-blog/how-long-should-a-table-runner-be', 'Missouri Star Quilt Company');
  const beija = a('https://beijaflorworld.com/a/answers/home-decoration/recommended-dimensions-for-table-runners', 'Beija Flor');
  const setting = a('https://www.dimensions.com/element/individual-dining-settings', 'Dimensions.com'), solino = a('https://solinohome.com/collections/table-runners', 'Solino Home');
  // Two runners across a 72 x 36 table, each shared by the pair of people facing each other.
  const cloth = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e9ece3" stroke="#56614d" stroke-width="1.2"/>`, dish = (x, y) => `<circle cx="${x}" cy="${y}" r="5.25" fill="#fff" stroke="#8b877d" stroke-width="1.2"/>`;
  const X = [81, 117].map((c) => c), across = ART.svg(198, X.map((c) => ART.chair(c, 82) + ART.chair(c, 40, 180)).join('') + ART.box(63, 43, 72, 36) + X.map((c) => cloth(c - 9, 37, 18, 48) + dish(c, 50) + dish(c, 72)).join('') + ART.v(36, 37, 85, '48″') + ART.h(72, 90, 124, '18″') + ART.h(63, 135, 12, '72″')).replace(/font-size:[^"]+/, 'font-size:7.4px').replace(/viewBox="[^"]+"/, 'viewBox="0 0 198 132"');
  return {
    file: 'table-runner-size.html', tool: 'runner', group: 'dining', updated: 'December 24, 2026',
    short: 'Table runner size', title: 'Table Runner Size Chart & Length Calculator | TableSizer',
    desc: 'Table runner length is your table plus 12 inches, for a 6 inch hang at each end. See the size for your table, the closest common length and the right width.',
    h1: 'Table runner size chart and calculator',
    lede: `A table runner should be about 12 inches longer than the table, so it hangs 6 inches at each end, and about a third as wide. A 6 ft table wants 84 inches, and the closest common length is ${r(72, 36, 6).best} inches.`,
    card: ['runner', 'Table runner', `12 × ${r(72, 36, 6).best} in for a 6 ft table`],
    related: ['tablecloth-size-chart.html', 'placemat-size.html', 'dining-table-dimensions.html', 'round-table-sizes.html'],
    body: `<h2>Table runner length by table size</h2>${table(['Table', 'Exact, 6 in hang', 'Closest common length', 'Stops short of the ends'], [48, 60, 72, 84, 96, 108, 120, 144].map((L) => { const x = r(L, 38, 6); return [`${L}&nbsp;in`, x.want + ' in', got(x), short(r(L, 38, -6))]; }))}
<p>We check 36, 54, 72, 90, 108, 120 and 144 inches. ${solino} sells linen runners in all of these but the 54, which other brands make. ${star} gives 6 to 12 inches as the usual hang at each end. We accept 4 to 12, so that more tables match a ready-made length. ${beija} prefers no more than 6. If you side with them, use the exact column and have the runner hemmed.</p>
<h2>How wide should a runner be?</h2><p>A third of the table width is the usual answer. ${star} allows a third to a half, and lists its own patterns at 15 to 22 inches wide. ${beija} gives 10 to 15 inches.</p>${table(['Table width', 'Runner width', 'Left on each side'], [30, 36, 42, 48].map((W) => { const x = r(72, W, 6); return [W + ' in', x.width + ' in', x.side + ' in']; }))}
<p>The last column decides whether dinner fits. ${setting} draws its smallest place setting 24 inches wide and 16 inches deep. On a 36 inch table you have 12 inches beside the runner, so a 10 1/2 inch plate set 1 inch in clears it, and glasses sit on the cloth. That is fine with a flat cloth. On a 30 inch table, skip the long runner for meals or run it across instead.</p>
<h2>Runners across the table</h2><figure style="margin:0 0 24px;max-width:42rem">${across}<figcaption class="note">Two runners laid across a 72 × 36 inch table. Each one serves the two people facing each other, in place of two placemats.</figcaption></figure>
<p>Measure the table width instead of the length and add the hang twice. A 36 inch table with 6 inches of hang needs runners 48 inches long. Pick them about 18 inches wide, the same as a common placemat, so a plate and flatware fit on the cloth. Use one for each facing pair, and leave the end seats with a placemat or bare wood.</p>
<h2>Round, square and oval tables</h2>${list('<b>Round.</b> Lay the runner through the middle and measure the full diameter. ' + `A 48 inch round takes a ${r(48, 48, 6).want} inch runner at a 6 inch hang. The closest common one is ${r(48, 48, 6).best} inches and hangs ${r(48, 48, 6).drop}.`, '<b>Square.</b> Use the same math as a rectangle. Two runners crossed in the middle look planned and give you four ends.', '<b>Oval.</b> Measure the longest line down the middle. The ends curve in, so a wide runner can show its corners past the edge. Stay near a third of the width.')}
<h2>Before you buy</h2>${list('<b>Measure the table as you use it.</b> With the leaf in, a 72 inch table may be 90 inches, and the runner that hung nicely will now stop at the edge.', '<b>Check the end seats.</b> A 10 or 12 inch hang falls into the lap of anyone sitting at the end. Choose 6 inches or a runner that stops short.', '<b>Look at the tablecloth.</b> If you use both, keep the runner hanging no lower than the cloth. The ' + a('tablecloth-size-chart.html', 'tablecloth size chart') + ' gives you that number.', '<b>Count the fringe.</b> Some listings include tassels in the length and some do not. Ask, or measure when it arrives.', '<b>Sewing your own?</b> Cut it longer than the finished size to allow for hems and shrinking, and wash the fabric first.')}`,
    faq: [
      ['How long should a table runner be?', 'About 12 inches longer than the table, which gives a 6 inch hang at each end. A runner can also stop about 6 inches short of each end, which keeps cloth out of the end seats.'],
      ['What size table runner do I need for a 6 ft table?', `84 inches for a 6 inch hang. The closest common length is ${r(72, 36, 6).best} inches, which hangs ${r(72, 36, 6).drop} inches at each end.`],
      ['What size runner fits an 8 ft table?', `${r(96, 40, 6).best} inches. It hangs ${r(96, 40, 6).drop} inches at each end of a 96 inch table.`],
      ['How wide is a table runner?', 'Many are 10 to 15 inches wide, and some run to 22. A third of the table width is a good target: 12 inches on a 36 inch table and 14 inches on a 42 inch table.'],
      ['Does a table runner have to hang over the edge?', 'No. A shorter runner works well on a coffee table, a sideboard or a dining table with people at both ends. Leave the same bare gap at each end, about 6 inches.'],
    ],
  };
};
