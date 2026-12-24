(function (root) {
  const make = ({ ft, num, opt }) => {
    const SIZES = [43, 50, 55, 65, 75, 85, 98], GAP = 36, BOTTOM = 49, LOW = 36, HEAD = 6;
    const high = (d) => d * 9 / Math.sqrt(337), wide = (d) => d * 16 / Math.sqrt(337); // a 16:9 screen from its diagonal
    const f1 = (x) => (Math.round(x * 10) / 10).toString();
    /** d = farthest seat in ft, k = how many screen heights away it may be, ceil = ceiling in ft. The 1% covers rounding in the rule (a 65 in screen is 31.9 in tall, not 32). */
    function pick(d, k, ceil) {
      const need = d * 12 / k, tv = SIZES.find((s) => high(s) >= need * .99) || null, H = tv ? high(tv) : need;
      const bottom = Math.min(BOTTOM, Math.floor(ceil * 12 - HEAD - H));
      return { need, tv, H, W: H * 16 / 9, diag: tv || Math.ceil(need / high(1)), bottom, low: bottom < LOW, far: d * 12, table: Math.floor((d * 12 - GAP - 6) / 6) * 6, reach: (s, m) => high(s) * m };
    }
    function draw(r, d, ceil, say) {
      const C = ceil * 12, fs = Math.max((r.far + 40) / 19, 9), left = fs * 3.4, W = r.far + 30, top = fs * .6, Y = (h) => C - h, tx = GAP, seated = [], lw = fs / 11;
      // people down the near side of the table, 36 in apart, drawn softly; the farthest one is solid
      for (let x = r.far - 42; x > tx + 12; x -= 36) seated.push(x);
      // someone seated, seen from the side, facing the screen, eyes 48 in up
      const man = (x, soft) => { const e = Y(48), c = soft ? '#c3c8b9' : '#56614d'; return `<g><circle cx="${f1(x)}" cy="${f1(e)}" r="5.5" fill="${c}"/><path d="M${f1(x - 5)} ${f1(Y(20))}V${f1(Y(37))}Q${f1(x - 4)} ${f1(Y(40.5))} ${f1(x + 1)} ${f1(Y(40.5))}Q${f1(x + 7)} ${f1(Y(40.5))} ${f1(x + 7)} ${f1(Y(34))}V${f1(Y(18))}H${f1(x - 14)}V${f1(Y(2))}H${f1(x - 19)}V${f1(Y(24))}H${f1(x - 5)}Z" fill="${c}"/></g>`; };
      const chair = (x) => `<path d="M${f1(x + 10)} ${f1(Y(38))}V${f1(Y(17))}H${f1(x - 10)}M${f1(x)} ${f1(Y(17))}V${f1(Y(2))}M${f1(x - 9)} ${f1(Y(1))}H${f1(x + 9)}" fill="none" stroke="#252522" stroke-width="2"/>`;
      const T = (x, y, s, how = 'middle') => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${how}" style="font-size:${f1(fs)}px">${s}</text>`, tk = fs / 3.5;
      const hd = (a, b, y) => `<path d="M${f1(a)} ${f1(y)}H${f1(b)}M${f1(a)} ${f1(y - tk)}V${f1(y + tk)}M${f1(b)} ${f1(y - tk)}V${f1(y + tk)}" fill="none" stroke="#252522" stroke-width="${f1(lw)}"/>`;
      const vd = (x, a, b) => `<path d="M${f1(x)} ${f1(a)}V${f1(b)}M${f1(x - tk)} ${f1(a)}H${f1(x + tk)}M${f1(x - tk)} ${f1(b)}H${f1(x + tk)}" fill="none" stroke="#252522" stroke-width="${f1(lw)}"/>`;
      const st = Y(r.bottom + r.H), sb = Y(r.bottom), eye = [r.far, Y(48)], tl = Math.max(24, r.far - 6 - tx);
      const vx = left - fs * .55, y1 = C + fs * 1.1, y2 = C + fs * 2.5, gapText = `${GAP} in to the table`;
      return `<div class="plan sz-plan"><svg viewBox="0 0 ${f1(left + W + fs * .4)} ${f1(top + C + fs * 3.9)}" role="img" aria-label="${say}"><g transform="translate(${f1(left)} ${f1(top)})">`
        + `<rect width="${f1(W)}" height="${C}" class="floor" stroke-width="${f1(fs / 5)}"/>`
        + `<path d="M4 ${f1(Math.max(st, 2))}L${f1(eye[0] - 6)} ${f1(eye[1])}L4 ${f1(sb)}Z" fill="#e9ece3"/>`
        + seated.map((x) => man(x, true)).join('')
        + `<rect x="0" y="${f1(Math.max(st, 1))}" width="4" height="${f1(sb - Math.max(st, 1))}" fill="${r.low ? '#9b3324' : '#252522'}"/>`
        + chair(r.far + 3) + man(r.far, false)
        + `<rect x="${tx}" y="${f1(Y(30))}" width="${f1(tl)}" height="2.5" class="tbl"/><rect x="${f1(tx + tl * .14)}" y="${f1(Y(27.5))}" width="4" height="27.5" class="tbl"/><rect x="${f1(tx + tl * .86 - 4)}" y="${f1(Y(27.5))}" width="4" height="27.5" class="tbl"/>`
        + `</g><g transform="translate(${f1(left)} ${f1(top)})">${hd(0, GAP, y1)}${T(GAP + fs * .6, y1 + fs * .35, gapText, 'start')}${hd(0, r.far, y2)}${T(r.far / 2, y2 + fs * 1.15, ft(r.far) + ' to the farthest seat')}</g>`
        + `<g transform="translate(0 ${f1(top)})">${vd(vx, Math.max(st, 1), sb)}${vd(vx, sb, C)}${T(vx - fs * .55, (Math.max(st, 1) + sb) / 2 + fs * .35, Math.round(r.H) + ' in', 'end')}${T(vx - fs * .55, (sb + C) / 2 + fs * .35, r.bottom + ' in', 'end')}</g></svg></div>`;
    }
    return {
      title: 'Size the screen', SIZES, high, wide, pick,
      fields: [num('d', 'Farthest seat to screen', 16, 7, 40, 'ft'), opt('k', 'Mostly showing', '6', [['4', 'Spreadsheets'], ['6', 'Slides'], ['8', 'Video']]), opt('c', 'Ceiling', '9', [['8', '8 ft'], ['9', '9 ft'], ['10', '10 ft'], ['12', '12 ft']])],
      calc(v) {
        const r = pick(v.d, +v.k, +v.c), what = { 4: 'spreadsheets', 6: 'slides', 8: 'video' }[v.k], top = Math.round(r.bottom + r.H);
        if (r.bottom < 12) { // nothing sensible fits under this ceiling
          const best = SIZES.filter((s) => +v.c * 12 - HEAD - high(s) >= LOW).pop(), reach = Math.floor(high(best) * +v.k / 12);
          const b = { ...pick(reach, +v.k, +v.c), far: v.d * 12, H: high(best), bottom: Math.min(BOTTOM, Math.floor(+v.c * 12 - HEAD - high(best))) };
          const say = `One screen cannot do it. For ${what} at ${ft(v.d * 12)} the picture must be ${Math.round(r.need)} in tall, which is too much for this ceiling.`;
          return { say, bad: true, stats: [['Largest that fits', `${best} in`, `Good for ${what} to about ${reach} ft`], ['Screens needed', String(Math.ceil(v.d / reach)), 'Spaced down the room'], ['Gap to the table', '36 in', 'At least, with no seat at that end']], plan: draw(b, v.d, +v.c, `${say} The drawing shows a ${best} inch screen.`) };
        }
        const say = r.tv ? `For ${what} with the last seat at ${ft(r.far)}, hang a ${r.tv} in screen${r.low ? ', but this ceiling pushes it low, behind people’s heads' : r.tv === 43 ? ' or larger' : ''}.` : `This is past a single TV. You need a picture about ${r.diag} in corner to corner${r.low ? ', and it would hang low, behind people’s heads' : ''}. Use a projector or a video wall.`;
        return { say, bad: r.low, stats: [[r.tv ? 'Screen size' : 'Picture size', `${r.diag} in`, `${Math.round(r.W)} in wide, ${Math.round(r.H)} in tall`], ['Bottom of screen', `${r.bottom} in up`, `Top edge at ${top} in`], ['Gap to the table', '36 in', `At least. Leaves room for a ${ft(r.table)} table`]], plan: draw(r, v.d, +v.c, say) };
      },
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['screen', make]);
})(typeof window !== 'undefined' ? window : globalThis);
