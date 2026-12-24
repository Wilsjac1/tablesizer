module.exports = ({ S, ft, a, table, list, ART }) => {
  const D = S.TOOLS.cards.data, STDIBS = a('https://www.1stdibs.com/answers/what-size-should-a-bridge-table-be', '1stDibs'), MISS = a('https://missmahjong.com/blogs/news/the-ultimate-guide-to-choosing-the-perfect-american-mahjong-table', 'Miss Mahjong'),
    ST = a('https://www.sawyertwain.com/blog/how-big-is-a-poker-table-a-comprehensive-guide/', 'Sawyer Twain'), ST2 = a('https://www.sawyertwain.com/blog/what-size-poker-table-works-best-for-your-space/', 'room guide'), IDEA = a('https://designingidea.com/poker-table-dimensions', 'Designing Idea');
  const room = (t) => t.L === t.W ? ft(t.L + 72) + ' square' : `${ft(t.L + 72)} × ${ft(t.W + 72)}`, row = (kind, n) => { const t = D.table(kind, n); return [String(n), D.label(t), D.each(t, n) + ' in', room(t)]; };
  const c8 = 24 / Math.cos(Math.PI / 8), oct = Array.from({ length: 8 }, (_, i) => { const g = Math.PI * (i + .5) / 4; return `${(98 + Math.cos(g) * c8).toFixed(1)} ${(62 + Math.sin(g) * c8).toFixed(1)}`; }).join('L');
  const pic = ART.svg(262, ART.box(18, 45, 34, 34, 1.5) + `<path class="tb" d="M${oct}Z"/>` + ART.box(150, 41, 96, 44, 22) + `<g style="font-size:10.5px">` + ART.h(18, 52, 104, '34″') + ART.h(74, 122, 104, '48″') + ART.h(150, 246, 104, '96 × 44″') + '<text x="35" y="132">4 play</text><text x="98" y="132">6 play</text><text x="198" y="132">10 play</text></g>');
  return {
    file: 'card-poker-table-size.html', tool: 'cards', group: 'games', updated: 'December 24, 2026',
    short: 'Card and poker table size', title: 'Card Table Size & Poker Table Dimensions | TableSizer',
    desc: 'A card table is 34 inches square and seats 4. A poker table for 8 is about 84 × 42 inches, and for 10 about 96 × 44. Pick your players to see size and room.',
    h1: 'Card table size and poker table dimensions',
    lede: `A standard folding card table is 34 inches square, 28 to 30 inches high, and seats four. A poker table for 8 players is about 84 × 42 inches and one for 10 is about 96 × 44 inches. Aim for about 24 inches of edge for each player and 36 inches behind the chairs.`,
    card: ['cards', 'Poker table', '96 × 44 in, seats 10'],
    related: ['game-table-sizes.html', 'round-table-sizes.html', 'pool-table-sizes.html', 'dining-table-dimensions.html'],
    body: `<h2>Poker table size by number of players</h2>${table(['Players', 'Table', 'Each player gets', 'Smallest room'], [row('oct', 6), row('oval', 6), row('round', 6), row('oct', 8), row('round', 8), row('oval', 8), row('oval', 10)])}
<p>Oval sizes follow ${IDEA} and the ranges at ${ST}, who list 72 to 84 inches of length for six players, 84 to 96 for eight and 96 to 108 for nine or ten. On an octagon each player gets one flat side, so that side is the real limit. Designing Idea allows about 24 inches a person. The octagons here give 20 to 22, so expect a closer fit.</p>
<p>Sources do not agree on small tables. Designing Idea calls a 54 inch round or octagon right for only four or five players and lists a 48 inch folding octagon for four. By edge length a 54 inch round holds seven. Go by the bigger table if your games run long.</p>
<h2>Card, octagon and oval tables compared</h2><figure style="margin:0 0 24px;max-width:42rem">${pic}<figcaption class="note">A folding card table, a 48 inch octagon and a 10 player oval, drawn to the same scale.</figcaption></figure>
${list(`<b>Folding card table.</b> The usual top is 34 inches square (${STDIBS}). Four people fit, one to a side. It suits bridge, hearts, rummy and puzzles.`, '<b>Octagon.</b> A common home poker shape. Everyone has a side and a cup holder, and many fold. By our count of one player to a side, a 48 inch one takes up to six, at 20 inches each. With eight you want 54 inches.', '<b>Round.</b> Everyone can reach the middle, and it still looks like a normal table between games.', '<b>Oval.</b> The one to buy for eight or more. A dealer can sit in the middle of a long side and reach every player.')}
<h2>What size is a mahjong table?</h2><p>${MISS} suggests a table around 36 inches square, and says a little smaller or larger works. The average mahjong mat is 32.5 inches, so a 34 inch card table holds one with less than an inch to spare on each side. Each player also needs space at the edge for a rack. If you play often, get the 36.</p>
<h2>Height, rail and felt</h2>${table(['Part', 'Size', 'Why it matters'], [['Poker table height', '29 to 30 in', 'Takes normal dining chairs'], ['Card table height', '28 to 30 in', 'Works with folding chairs'], ['Padded rail', '3 to 4 in wide', 'Comes off the playing area'], ['Room behind chairs', '36 in', 'Add 6 to 12 in to walk past']])}
<p>Rail, poker height and space figures are from ${ST}. Card table height is from 1stDibs. The rail is easy to forget. A 42 inch wide table with a 4 inch rail has 34 inches of felt. When you compare tables, check if the maker's size is the outside or the playing surface.</p>
<h2>Does a dealer change the size?</h2><p>Yes, count the dealer as one more player. Eight players and a dealer need the space of nine, so move up to the 96 inch oval. In most home games the players take turns dealing and nobody needs an extra seat.</p>
<h2>How much room do you need?</h2><p>Add 6 ft to the length and the width of the table. That leaves 36 inches on every side for a chair and the person getting out of it, the figure both ${ST} and ${IDEA} use. Sawyer Twain's ${ST2} is roomier: 14 × 18 ft for a full-size table and 12 × 16 ft for a medium one. That leaves space for a side table with food and drinks.</p>
<p>Already have a dining table? A 6 ft one is the same length as a six-player poker table, and a loose felt or rubber topper turns it into one. Check the size in ${a('dining-table-dimensions.html', 'dining table dimensions')}. If the room has to hold a pool table or foosball too, try the ${a('game-table-sizes.html', 'game room calculator')}.</p>`,
    faq: [
      ['What size is a standard card table?', '34 inches square and 28 to 30 inches high. It seats four, one on each side.'],
      ['What are the dimensions of a 10 person poker table?', 'About 96 inches long and 44 inches wide. Some run up to 108 inches long. Each of ten players gets about 24 inches at the 96 inch size.'],
      ['How big is an 8 person poker table?', 'About 84 by 42 inches for an oval, or a 54 inch octagon if you do not mind sitting closer together.'],
      ['How high is a poker table?', '29 to 30 inches, the same as a dining table, so ordinary chairs work.'],
      ['How big a room do I need for a poker table?', `At least ${room(D.table('oval', 8)).replace(' × ', ' by ')} for an 84 inch oval and ${room(D.table('oval', 10)).replace(' × ', ' by ')} for a 96 inch one. That leaves 36 inches on every side.`],
    ],
  };
};
