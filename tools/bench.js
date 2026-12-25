/* Seats for a dining table: seat height from table height, chairs per side from chair width, bench length from table length. All inches. */
(function (root) {
  const make = ({ num }) => {
    const n1 = (x) => String(Math.round(x * 10) / 10), half = (n) => Math.round(n * 2) / 2;
    /** Seat top sits 10 to 12 in under the lowest part of the table. */
    const seatFor = (h, t) => ({ lo: half(h - t - 12), hi: half(h - t - 10) });
    /** One place is 24 in, or the chair plus 2 in. 12 in of table stays free at each end for the end seat, and chairs must fit between the legs. */
    function perSide(L, leg, c) {
      const open = L - 2 * leg, place = Math.max(24, c + 2);
      return open < c + 2 ? 0 : Math.max(1, Math.floor(Math.min(L - 24, open) / place));
    }
    /** Bench: 6 in shorter than the table at each end, and 2 in clear of each leg so it slides under. */
    const benchFor = (L, leg) => Math.max(0, Math.floor(Math.min(L - 12, L - 2 * leg - 4)));
    const benchSeats = (b) => Math.floor(b / 24);
    const line = (d, w = 1.2) => `<path d="${d}" fill="none" stroke="#8b877d" stroke-width="${w}" vector-effect="non-scaling-stroke"/>`;
    const text = (x, y, s, fs, at = 'middle') => `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${at}" style="font-size:${n1(fs)}px">${s}</text>`;
    /** Seen from the end: a chair on the left, a bench on the right, heights marked. */
    function side(v, s) {
      const low = s.hi < 16, seat = low ? 18 : (s.lo + s.hi) / 2, gap = v.h - v.t - seat, vw = 150, fs = 6.6, y0 = 13 + Math.max(0, seat + 20 - v.h), floor = y0 + v.h, y = (x) => floor - x, tx = 58, tw = 38, wood = 'fill="#8a6f5b"', g = 'fill="#56614d"';
      const hv = (x, a, b, t, at) => line(`M${x} ${n1(y(a))}V${n1(y(b))}M${n1(x - 1.8)} ${n1(y(a))}H${n1(x + 1.8)}M${n1(x - 1.8)} ${n1(y(b))}H${n1(x + 1.8)}`) + text(at === 'end' ? x - 3.5 : x + 3.5, (y(a) + y(b)) / 2 + fs * .35, t, fs, at);
      const cy = y(seat);
      return `<svg viewBox="0 0 ${vw} ${n1(floor + 5)}" style="max-width:34rem" role="img" aria-label="End view: ${n1(v.h)} inch table with ${low ? 'standard 18 inch seats' : `seats ${n1(s.lo)} to ${n1(s.hi)} inches high`}">`
        + `<rect x="42" y="${n1(cy)}" width="18" height="2.4" rx="1" ${g}/><path d="M43.500 ${n1(cy + 1)}L40 ${n1(cy - 18)}" stroke="#56614d" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M44 ${n1(cy + 2)}L42.500 ${n1(floor)}M58 ${n1(cy + 2)}V${n1(floor)}" stroke="#56614d" stroke-width="1.8" fill="none"/>`
        + `<rect x="92" y="${n1(cy)}" width="16" height="2.4" rx=".6" ${g}/><path d="M94.500 ${n1(cy + 2)}V${n1(floor)}M105.500 ${n1(cy + 2)}V${n1(floor)}" stroke="#56614d" stroke-width="1.8" fill="none"/>`
        + `<rect x="${tx}" y="${n1(y0)}" width="${tw}" height="1.2" rx=".4" ${wood}/>` + `<rect x="${tx + 2}" y="${n1(y0)}" width="${tw - 4}" height="${n1(v.t)}" rx=".4" ${wood}/>` + `<rect x="${tx + 4}" y="${n1(y0)}" width="2.6" height="${n1(v.h)}" ${wood} opacity=".55"/><rect x="${tx + tw - 6.6}" y="${n1(y0)}" width="2.6" height="${n1(v.h)}" ${wood} opacity=".55"/>`
        + line(`M4 ${n1(floor)}H146`, 2) + hv(31, 0, seat, `${n1(seat)} in`, 'end') + (gap >= 6.5 ? hv(75, seat, v.h - v.t, `${n1(gap)}`, 'start') : '') + hv(121, 0, v.h, `${n1(v.h)} in`, 'start')
        + text(42, 9, 'Chair', fs) + text(77, 9, 'Table', fs) + text(108, 9, 'Bench', fs) + '</svg>';
    }
    /** Seen from above: chairs along the top edge, a bench along the bottom, legs dashed. */
    function above(v, k, b) {
      const L = v.L, W = 38, vw = (L + 40) / (1 - 1 / 23), fs = vw / 23, ox = (vw - L) / 2, oy = fs * 2 + 20, by = oy + W, place = k ? Math.min(L - 24 >= Math.max(24, v.c + 2) ? L - 24 : L, L - 2 * v.g) / k : 0, x0 = ox + (L - place * k) / 2;
      const chair = (x, y, d, w) => `<g transform="rotate(${d} ${n1(x)} ${n1(y)})"><rect x="${n1(x - w / 2)}" y="${n1(y - 4)}" width="${n1(w)}" height="19" rx="4" fill="#e9ece3" stroke="#56614d" stroke-width=".9"/><rect x="${n1(x - w / 2 + .5)}" y="${n1(y + 13)}" width="${n1(w - 1)}" height="4" rx="2" fill="#56614d"/></g>`;
      const dim = (a, z, y, s, ty) => line(`M${n1(a)} ${n1(y)}H${n1(z)}M${n1(a)} ${n1(y - fs * .3)}V${n1(y + fs * .3)}M${n1(z)} ${n1(y - fs * .3)}V${n1(y + fs * .3)}`) + text((a + z) / 2, ty, s, fs);
      const leg = (x, y) => `<rect x="${n1(x)}" y="${n1(y)}" width="3" height="3" fill="none" stroke="#f5f4f0" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`, lx = Math.max(1, v.g - 3), bx = ox + (L - b) / 2;
      let c = ''; for (let i = 0; i < k; i++) c += chair(x0 + place * (i + .5), oy, 180, v.c);
      if (L >= 48) c += chair(ox, oy + W / 2, 90, Math.min(v.c, 24)) + chair(ox + L, oy + W / 2, 270, Math.min(v.c, 24));
      const end = by + (b ? 12 : 0) + fs * .7;
      return `<svg viewBox="0 0 ${n1(vw)} ${n1(end + fs * 1.7)}" style="max-width:42rem" role="img" aria-label="Top view: ${n1(L)} inch table with ${k} chair${k === 1 ? '' : 's'} on one side${b ? ` and a ${b} inch bench on the other` : ''}">`
        + c + (b ? `<rect x="${n1(bx)}" y="${n1(by - 4)}" width="${b}" height="15" rx="1.5" fill="#e9ece3" stroke="#56614d" stroke-width=".9"/>` : '') + `<rect x="${n1(ox)}" y="${n1(oy)}" width="${n1(L)}" height="${W}" rx="1.5" class="tbl"/>`
        + (v.g > 0 ? leg(ox + lx, oy + 2) + leg(ox + L - lx - 3, oy + 2) + leg(ox + lx, by - 5) + leg(ox + L - lx - 3, by - 5) : '')
        + dim(ox, ox + L, fs * 1.5, `Table ${n1(L)} in`, fs * .95) + (b ? dim(bx, bx + b, end, `Bench ${b} in`, end + fs * 1.3) : text(vw / 2, end + fs * .9, 'No room for a bench', fs)) + '</svg>';
    }
    return {
      title: 'Match seats to your table',
      fields: [num('h', 'Table height', 30, 26, 44), num('t', 'Top, plus any rail', 1, 0.5, 6), num('L', 'Table length', 72, 36, 192), num('g', 'Legs, in from each end', 4, 0, 30), num('c', 'Chair width', 18, 14, 30)],
      seatFor, perSide, benchFor, benchSeats,
      calc(v) {
        const s = seatFor(v.h, v.t), k = perSide(v.L, v.g, v.c), b0 = benchFor(v.L, v.g), b = b0 >= 24 ? b0 : 0, bn = benchSeats(b), low = s.hi < 16, std = v.h - v.t - 18;
        const kids = Math.floor(b / 20), sit = `${n1(s.lo)} to ${n1(s.hi)} in`;
        const say = !k ? `${v.c >= 18 && v.c < 19 ? 'An' : 'A'} ${n1(v.c)} in chair will not fit between the legs. Look for narrower chairs, or seat people at the ends.`
          : low ? `This table needs a low seat, ${sit}. A standard 18 in chair leaves only ${n1(Math.max(0, std))} in for your legs.`
          : `Look for seats ${sit} high. ${k} chair${k > 1 ? 's fit' : ' fits'} on each side${b ? `, or a bench up to ${b} in long` : ''}.`;
        return { say, bad: !k || low, stats: [['Seat height', sit, low ? 'Lower than most dining chairs' : '10 to 12 in under the table'], ['Chairs per side', k ? String(k) : 'None', k ? `Between the legs, ${n1(Math.max(24, v.c + 2))} in each` : `Only ${n1(Math.max(0, v.L - 2 * v.g))} in between the legs`], ['Longest bench', b ? b + ' in' : 'None', b ? `Seats ${bn}${kids > bn ? `, or ${kids} close together` : ''}` : 'Too little room between the legs']],
          plan: `<div class="plan sz-plan" style="display:grid;gap:28px">${above(v, k, b)}${side(v, s)}</div>` };
      },
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['bench', make]);
})(typeof window !== 'undefined' ? window : globalThis);
