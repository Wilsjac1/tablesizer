// Nightstand height and the widest pair that fits beside a bed. All math in inches.
(function (root) {
  const make = ({ ft, num, opt }) => {
    // Mattress width, and a nightstand width that looks in scale with it
    const BED = { twin: { name: 'twin', W: 38, good: 18 }, full: { name: 'full', W: 54, good: 20 }, queen: { name: 'queen', W: 60, good: 24 }, king: { name: 'king', W: 76, good: 28 }, cal: { name: 'California king', W: 72, good: 28 } };
    const GAP = 4, WALL = 2, LEAST = 12;
    /** Widest nightstand on each side with the bed centered, or on one side with the bed 2 in from the wall. */
    const widest = (bed, wall) => ({ pair: Math.floor((wall - BED[bed].W) / 2 - GAP - WALL), one: Math.floor(wall - BED[bed].W - GAP - 2 * WALL) });
    const n = (x) => String(Math.round(x * 10) / 10);
    const rect = (x, y, w, h, rx, fill, st) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" fill="${fill}"${st ? ` stroke="${st}" stroke-width=".8"` : ''}/>`;
    /** A nightstand from the front, top at height h, standing on the floor line. */
    const stand = (x, floor, w, h, wood = '#8a6f5b') => { const d = (h - 8) / 2; return rect(x + 1.5, floor - 6, 2, 6, 0, wood) + rect(x + w - 3.5, floor - 6, 2, 6, 0, wood) + rect(x, floor - h, w, h - 5, .8, wood) + [0, 1].map((i) => rect(x + 1.5, floor - h + 2 + i * d, w - 3, d - 1, .5, 'none', '#e6e3dc') + `<circle cx="${n(x + w / 2)}" cy="${n(floor - h + 2 + (i + .5) * d - .5)}" r=".9" fill="#e6e3dc"/>`).join(''); };
    const lamp = (x, y) => rect(x - 3, y - 1, 6, 1, .4, '#252522') + rect(x - .6, y - 12, 1.2, 12, 0, '#252522') + `<path d="M${n(x - 4)} ${n(y - 21)}H${n(x + 4)}L${n(x + 6.5)} ${n(y - 11)}H${n(x - 6.5)}Z" fill="#e6e3dc" stroke="#8b877d" stroke-width=".8"/>`;
    /** A made bed seen from its foot, mattress top at height h. */
    const bed = (x, floor, w, h) => { const k = w < 50 ? 1 : 2, pw = Math.min(27, w / k - 4); return rect(x - 1, floor - h - 20, w + 2, h + 14, 2, '#dedad1', '#8b877d') + Array.from({ length: k }, (_, i) => rect(x + w * (i + .5) / k - pw / 2, floor - h - 9, pw, 14, 4, '#fff', '#8b877d')).join('') + rect(x + 1, floor - 6, 3, 6, 0, '#252522') + rect(x + w - 4, floor - 6, 3, 6, 0, '#252522') + rect(x, floor - h, w, h - 5, 2, '#56614d') + `<path d="M${n(x + 1)} ${n(floor - h + 5)}H${n(x + w - 1)}" stroke="#e9ece3" stroke-width=".8"/>`; };
    function draw(v, r) {
      const b = BED[v.bed], W = v.w * 12, over = b.W > W, span = Math.max(W, b.W), f = (span + 40) * .051, m = f * 2.1, x = m + (span - W) / 2, top = f * 2, H = 90, floor = top + H, w = span + 2 * m, h = floor + f * 3.9;
      const bx = r.count === 1 ? x + W - WALL - b.W : x + (W - b.W) / 2, sides = r.count === 2 ? [[bx - GAP - r.w, bx - GAP - r.ghost], [bx + b.W + GAP, bx + b.W + GAP]] : r.count ? [[bx - GAP - r.w, bx - GAP - r.ghost]] : [];
      const t = f * .3, line = (d, dash) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${n(f / 12)}"${dash ? ` stroke-dasharray="${n(f / 4)} ${n(f / 4)}" opacity=".6"` : ''}/>`;
      const across = (a, c, y, label, up) => line(`M${n(a)} ${n(y)}H${n(c)}M${n(a)} ${n(y - t)}V${n(y + t)}M${n(c)} ${n(y - t)}V${n(y + t)}`) + `<text x="${n((a + c) / 2)}" y="${n(up ? y - f * .45 : y + f * 1.1)}" text-anchor="middle" class="nsf">${label}</text>`;
      const hx = m - f * .7, hy = floor - v.h;
      const say = over ? `A ${b.name} bed is wider than the wall` : r.count ? `A ${b.name} bed with ${r.count === 2 ? 'two nightstands' : 'one nightstand'} ${r.w} inches wide and ${v.h} inches high on a wall ${ft(W)} wide` : `A ${b.name} bed on a wall ${ft(W)} wide with no room for nightstands`;
      return `<div class="plan sz-plan"><svg viewBox="0 0 ${n(w)} ${n(h)}" role="img" aria-label="${say}"><style>.sz-plan .nsf{font-size:${n(f)}px}@media(min-width:700px){.sz-plan .nsf{font-size:${n(f * .7)}px}}</style>${rect(x, top, W, H, 0, '#fff', over ? '#9b3324' : '#dedad1')}${bed(bx, floor, b.W, v.h)}${sides.map(([sx, gx]) => (r.ghost > r.w + 1 ? `<rect x="${n(gx)}" y="${n(hy)}" width="${n(r.ghost)}" height="${n(v.h)}" fill="none" stroke="#8b877d" stroke-width="${n(f / 14)}" stroke-dasharray="${n(f / 4)} ${n(f / 4)}"/>` : '') + stand(sx, floor, r.w, v.h) + lamp(sx + r.w / 2, hy)).join('')}${line(`M${n(Math.min(x, bx) - f * .3)} ${n(floor)}H${n(Math.max(x + W, bx + b.W) + f * .3)}`)}${across(x, x + W, top - f * .7, ft(W) + ' wall', 1)}${line(`M${n(hx)} ${n(hy)}V${n(floor)}M${n(hx - t)} ${n(hy)}H${n(hx + t)}M${n(hx - t)} ${n(floor)}H${n(hx + t)}`)}${sides.length ? line(`M${n(hx + t)} ${n(hy)}H${n(sides[0][0])}`, 1) : line(`M${n(hx + t)} ${n(hy)}H${n(bx)}`, 1)}<text transform="translate(${n(hx - f * .45)} ${n(floor - v.h / 2)}) rotate(-90)" text-anchor="middle" class="nsf">${v.h} in</text>${sides.map(([sx]) => across(sx, sx + r.w, floor + f * .7, r.w + ' in')).join('')}${across(bx, bx + b.W, floor + f * 2.4, `${b.W} in bed`)}</svg></div>`;
    }
    return {
      title: 'Size your nightstands', BED, widest, stand, lamp, bed,
      fields: [num('h', 'Floor to mattress top', 25, 14, 40), opt('bed', 'Bed', 'queen', [['twin', 'Twin'], ['full', 'Full'], ['queen', 'Queen'], ['king', 'King'], ['cal', 'Cal king']]), num('w', 'Wall behind the bed', 11, 5, 24, 'ft')],
      calc(v) {
        const b = BED[v.bed], W = v.w * 12, fit = widest(v.bed, W), count = fit.pair >= LEAST ? 2 : fit.one >= LEAST ? 1 : 0, max = count === 2 ? fit.pair : fit.one, w = count ? Math.min(max, b.good) : 0, r = { count, w, ghost: Math.min(36, max) };
        const high = `${v.h} to ${v.h + 2} in`, over = b.W > W, big = max > 36 ? '36 in or more' : max + ' in';
        const say = over ? `A ${b.name} bed is ${b.W} in wide, so it does not fit this wall.` : count === 2 ? `Look for a pair ${v.h} to ${v.h + 2} in high and up to ${Math.min(36, max)} in wide.` : count ? `There is no room for a pair. Push the bed to one side and one nightstand up to ${Math.min(36, max)} in wide fits.` : 'No nightstand fits beside this bed. Use a small wall shelf or a headboard with a ledge.';
        return { say, bad: count < 2, stats: [['Height', high, 'Level with the mattress or just above'], [count === 1 ? 'Widest, one side' : 'Widest pair', count ? big + (count === 2 && max <= 36 ? ' each' : '') : 'None', count ? '4 in to the bed, 2 in to the wall' : 'Under 12 in is left'], ['Good width', count ? w + ' in' : 'None', count ? w < b.good ? 'As wide as this wall allows' : `In scale with a ${b.name} bed` : `Needs a wall of ${ft(b.W + 2 * (GAP + WALL + LEAST))}`]], plan: draw(v, r) };
      },
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['nightstand', make]);
})(typeof window !== 'undefined' ? window : globalThis);
