/* Massage table working height from the therapist's height, and the room around the table. Inches.
   Low end: closed hand hanging at the side (US Army survey means) plus 1 in for shoes. High end: half the therapist's height (AMTA). */
(function (root) {
  const make = ({ ft, half, cm, num, opt, feet }) => {
    const LONG = 73, FULL = 84; // table, and table with the face cradle on
    const heights = (h) => ({ low: half(h * .41 + 1), high: half(h / 2) });
    const space = (room, w) => ({ end: (room.L - FULL) / 2, side: (room.W - w) / 2 });
    const reach = (h) => (h <= 65 ? 28 : h <= 74 ? 30 : 32);
    const n = (x) => String(Math.round(x * 10) / 10);
    function side(h, w, t) {
      const W = 114, fs = W / 22, hi = h + 4, H = hi + 2, px = 17, tx = px + .1 * h + 2, tw = w, hd = .132 * h, X = n, Y = (y) => n(hi - y);
      const line = (p, wd, c = '#56614d') => `<path d="M${p.map(([x, y]) => X(x) + ' ' + Y(y)).join('L')}" fill="none" stroke="${c}" stroke-width="${n(wd)}" stroke-linecap="round" stroke-linejoin="round"/>`;
      const sh = .8 * h, hip = .5 * h, gap = Math.max(0, fs * 1.2 - (t.high - t.low)) / 2, rx = tx + tw + 5;
      const lab = (y, dy, t1) => `<path d="M${n(rx - 1.2)} ${Y(y)}h2.4" fill="none" stroke="#252522" stroke-width=".35"/><text x="${n(rx + 3)}" y="${n(hi - y + dy + fs * .35)}" style="font-size:${n(fs)}px">${t1}</text>`;
      return `<svg viewBox="0 0 ${W} ${n(H)}" role="img" aria-label="A therapist ${ft(h)} tall beside a massage table set at ${n(t.low)} inches, with ${n(t.high)} inches marked as the high setting">`
        + `<path d="M0 ${Y(0)}H${W}" stroke="#8b877d" stroke-width=".35"/><rect x="${n(tx)}" y="${Y(t.high)}" width="${tw}" height="${n(t.high - t.low)}" fill="#e9ece3" stroke="#8b877d" stroke-width=".35" stroke-dasharray="1.4 1.4"/>`
        + `<rect class="tbl" x="${n(tx + 2.5)}" y="${Y(t.low - 2)}" width="2" height="${n(t.low - 2)}"/><rect class="tbl" x="${n(tx + tw - 4.5)}" y="${Y(t.low - 2)}" width="2" height="${n(t.low - 2)}"/><rect class="tbl" x="${n(tx + 2.5)}" y="${Y(9)}" width="${tw - 5}" height="1.4"/><rect x="${n(tx)}" y="${Y(t.low)}" width="${tw}" height="3" rx="1.2" fill="#252522"/>`
        + line([[px - 1.5, hip], [px - 2, .035 * h]], .075 * h) + line([[px, hip], [px + 1.5, .035 * h]], .075 * h) + line([[px - 2, .02 * h], [px + .09 * h, .02 * h]], .036 * h) + line([[px, hip], [px, sh - .045 * h]], .115 * h) + line([[px, sh], [px + .8, h - hd * .7]], .05 * h)
        + `<ellipse cx="${n(px + 1.2)}" cy="${Y(h - hd / 2)}" rx="${n(hd * .4)}" ry="${n(hd / 2)}" fill="#56614d"/>`
        + line([[px, sh - .03 * h], [px + .5, .63 * h], [px + .055 * h, t.low + .02 * h]], .066 * h, '#e9ece3') + line([[px, sh - .03 * h], [px + .5, .63 * h], [px + .055 * h, t.low + .02 * h]], .044 * h)
        + `<path d="M${n(rx)} ${Y(0)}V${Y(t.high)}M${n(rx - 1.2)} ${Y(0)}h2.4" fill="none" stroke="#252522" stroke-width=".35"/>${lab(t.high, -gap, n(t.high) + ' in, light work')}${lab(t.low, gap, n(t.low) + ' in, deep work')}</svg>`;
    }
    function top(room, w, s) {
      const m = room.L / 12, fs = (room.L + m) / 21, L = room.L, W = room.W, fit = s.end >= 0 && s.side >= 0, ox = Math.max(0, -s.end) + fs * 1.3, oy = Math.max(0, -s.side) + fs * 1.35, x = ox + s.end, y = oy + s.side, cy = oy + W / 2, o = '#9b3324';
      const tt = (a, b, t, k = 'middle', r = '') => `<text x="${n(a)}" y="${n(b)}" text-anchor="${k}" style="font-size:${n(fs)}px"${r}>${t}</text>`, k = n(fs / 14), arrow = (d) => `<path d="${d}" fill="none" stroke="#252522" stroke-width="${k}"/>`;
      const table = `<rect x="${n(x + 11)}" y="${n(y)}" width="${LONG}" height="${w}" rx="4" fill="${fit ? '#8a6f5b' : o}"/><path d="M${n(x + 9)} ${n(cy - 2.5)}h3M${n(x + 9)} ${n(cy + 2.5)}h3" stroke="#252522" stroke-width="1"/><ellipse cx="${n(x + 5.5)}" cy="${n(cy)}" rx="4" ry="4.6" fill="none" stroke="#252522" stroke-width="3"/>`;
      const client = `<g fill="#e6e3dc"><rect x="${n(x + 14)}" y="${n(cy - 8)}" width="25" height="16" rx="7"/><rect x="${n(x + 32)}" y="${n(cy - 7)}" width="39" height="6.4" rx="3.2"/><rect x="${n(x + 32)}" y="${n(cy + .6)}" width="39" height="6.4" rx="3.2"/><rect x="${n(x + 16)}" y="${n(cy - 11.5)}" width="25" height="3.6" rx="1.8"/><rect x="${n(x + 16)}" y="${n(cy + 7.900)}" width="25" height="3.6" rx="1.8"/></g><ellipse cx="${n(x + 6.500)}" cy="${n(cy)}" rx="4.600" ry="3.700" fill="#e6e3dc"/>`;
      const px = x + 34, py = y + w + 7, person = s.side >= 16 ? `<ellipse cx="${n(px)}" cy="${n(py)}" rx="9.500" ry="4.800" class="seat"/><path d="M${n(px - 7.500)} ${n(py - 1)}L${n(px - 4)} ${n(py - 11)}M${n(px + 7.500)} ${n(py - 1)}L${n(px + 4)} ${n(py - 11)}" stroke="#56614d" stroke-width="3" stroke-linecap="round"/><circle cx="${n(px)}" cy="${n(py - 1)}" r="3.900" fill="#e9ece3" stroke="#56614d" stroke-width="1"/>` : '';
      const dx = x + 62, dims = fit ? (s.side >= fs * 1.3 ? arrow(`M${n(dx)} ${n(oy)}V${n(y)}M${n(dx - 2)} ${n(y)}h4`) + tt(dx + fs * .4, oy + s.side / 2 + fs * .35, n(s.side) + ' in', 'start') : '') + (s.end >= fs * 2.9 ? arrow(`M${n(x + FULL)} ${n(cy)}H${n(ox + L)}M${n(x + FULL)} ${n(cy - 2)}v4`) + tt(ox + L - s.end / 2, cy - fs * .45, n(s.end) + ' in') : '') : '';
      const lx = fs * .85;
      return `<svg viewBox="0 0 ${n(ox + L + Math.max(0, -s.end) + fs * .2)} ${n(oy + W + Math.max(0, -s.side) + fs * .2)}" role="img" aria-label="Floor plan of a room ${ft(L)} by ${ft(W)} with a ${w} inch wide massage table${fit ? `, ${n(s.side)} inches clear on each side and ${n(s.end)} at each end` : ' that does not fit'}"><rect x="${n(ox)}" y="${n(oy)}" width="${n(L)}" height="${n(W)}" class="floor" stroke-width="${n(fs / 6)}"/>${table}${client}${person}${dims}${tt(ox + L / 2, oy - fs * .45, ft(L))}${tt(lx, cy, ft(W), 'middle', ` transform="rotate(-90 ${n(lx)} ${n(cy)})"`)}</svg>`;
    }
    return {
      title: 'Fit the table and the room', heights, space, reach, LONG, FULL,
      fields: [num('hf', 'Therapist’s height, feet', 5, 4, 6, 'ft'), num('hi', 'and inches', 6, 0, 11, 'in'), opt('w', 'Table width', '30', [['25', '25 in'], ['28', '28 in'], ['30', '30 in'], ['32', '32 in']]), num('rl', 'Room length', 12, 6, 24, 'ft'), num('rw', 'Room width', 10, 5, 24, 'ft')],
      calc(v) {
        const h = v.hf * 12 + v.hi, w = +v.w, t = heights(h), room = feet(v), s = space(room, w), least = Math.min(s.end, s.side);
        const verdict = s.end < 0 || s.side < 0 ? 'The room is too small for this table.' : least >= 36 ? 'The room gives you 3 ft or more all the way around.' : least >= 30 ? 'The room works, with at least 30 in all the way around.' : `The room is tight. You get ${least ? `only ${n(least)} in` : 'no space'} ${s.end < s.side ? 'at each end' : 'on each side'}, and 30 in is the least to plan for.`;
        return {
          say: `Start with the table ${n(t.low)} in high and go up to about ${n(t.high)} in for lighter work. ${verdict}${w > reach(h) ? ` A ${w} in table is a long reach at your height.` : ''}`, bad: least < 30,
          stats: [['Working height', `${n(t.low)} to ${n(t.high)} in`, `${cm(t.low).replace(' cm', '')} to ${cm(t.high)}, floor to pad`], ['Table', `${LONG} × ${w} in`, `${FULL} in long with the face cradle`], ['Room to have', `${ft(FULL + 60)} × ${ft(w + 60)}`, `At least. ${ft(FULL + 72)} × ${ft(w + 72)} is easier`]],
          plan: `<div class="plan sz-plan" style="display:grid;gap:28px;max-width:560px">${side(h, w, t)}${top(room, w, s)}</div>`,
        };
      },
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['massage', make]);
})(typeof window !== 'undefined' ? window : globalThis);
