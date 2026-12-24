// Line drawings for the page: every one is a plan view drawn in inches, so chairs, tables and gaps are all to scale.
const f = (n) => String(Math.round(n * 10) / 10);
const svg = (w, body) => `<svg class="art" viewBox="0 0 ${w} ${f(w * 2 / 3)}" style="font-size:${f(w / 23)}px" aria-hidden="true">${body}</svg>`;
/** A chair seen from above. (x, y) is the middle of the seat front, on the table edge; deg 0 sits below the table, facing up. */
const chair = (x, y, deg = 0, cls = 'ch') => `<g class="${cls}" transform="translate(${f(x)} ${f(y)}) rotate(${deg})"><path d="M-9 3Q-9 0-6 0H6Q9 0 9 3V15Q9 18 6 18H-6Q-9 18-9 15Z"/><path d="M-11 5V13Q-11 23 0 23T11 13V5" fill="none"/></g>`;
const box = (x, y, w, h, r = 1, cls = 'tb') => `<rect class="${cls}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}"/>`;
const along = (n, a, b) => Array.from({ length: n }, (_, i) => a + (b - a) * (i + .5) / n);
/** A table with n seats down each side and one at each end. */
const set = (x, y, L, W, n, r = 1) => along(n, x, x + L).map((c) => chair(c, y + W - 5) + chair(c, y + 5, 180)).join('') + chair(x + 5, y + W / 2, 90) + chair(x + L - 5, y + W / 2, 270) + box(x, y, L, W, r);
const boat = (x, y, L, W, end) => `<path class="tb" d="M${f(x)} ${f(y + (W - end) / 2)}Q${f(x + L / 2)} ${f(y - (W - end) / 2)} ${f(x + L)} ${f(y + (W - end) / 2)}V${f(y + (W + end) / 2)}Q${f(x + L / 2)} ${f(y + W + (W - end) / 2)} ${f(x)} ${f(y + (W + end) / 2)}Z"/>`;
const round = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => { const a = Math.PI * 2 * (i + .5) / n; return chair(cx + Math.sin(a) * (r - 5), cy - Math.cos(a) * (r - 5), a * 180 / Math.PI + 180); }).join('') + `<circle class="tb" cx="${cx}" cy="${cy}" r="${r}"/>`;
const h = (x1, x2, y, t, s = 4) => `<path class="dm" d="M${f(x1)} ${y}H${f(x2)}M${f(x1)} ${y - s}V${y + s}M${f(x2)} ${y - s}V${y + s}"/><text x="${f((x1 + x2) / 2)}" y="${y}" dy=".35em">${t}</text>`;
const v = (x, y1, y2, t, s = 4) => `<path class="dm" d="M${x} ${f(y1)}V${f(y2)}M${x - s} ${f(y1)}H${x + s}M${x - s} ${f(y2)}H${x + s}"/><text x="${x}" y="${f((y1 + y2) / 2)}" dy=".35em">${t}</text>`;
const u = (x, y, L, W, arm) => along(4, x, x + L - arm).map((c) => chair(c, y + 5, 180) + chair(c, y + W - 5)).join('') + along(3, y + 8, y + W - 8).map((c) => chair(x + L - 5, c, 270)).join('') + `<path class="tb" d="M${x} ${y}H${x + L}V${y + W}H${x}V${y + W - arm}H${x + L - arm}V${y + arm}H${x}Z"/>`;
const METHOD = {
  edge: svg(184, [[38, 30], [68, 36], [104, 42]].map(([x, w]) => chair(x + w / 2, 44) + h(x, x + w, 92, w + '″')).join('') + box(-6, 6, 196, 44, 0) + [38, 68, 104, 146].map((x) => `<path class="cut" d="M${x} 28V50"/>`).join('')),
  sides: svg(216, set(52, 50, 96, 48, 3) + h(52, 148, 12, '96″') + v(196, 50, 98, '48″')),
  round: svg(222, round(111, 74, 48, 8) + '<path class="cut" d="M63 74H159"/><text class="on" x="111" y="74" dy=".35em">96″</text>'),
  open: svg(288, '<path class="wl" d="M30 60V132"/>' + u(84, 33, 156, 126, 24)),
  width: svg(348, [[72, 42, 14, '36–42″'], [144, 54, 74, '48–54″'], [268, 62, 146, '60″']].map(([L, W, y, t]) => box(16, y, L, W, 1) + `<text class="s" x="${16 + L + 12}" y="${y + W / 2}" dy=".35em">${t}</text>`).join('')),
  wall: svg(184, chair(58, 25) + box(-6, -6, 196, 36, 0) + '<path class="wl" d="M-6 82H190"/><path class="fl" d="M-6 85H190V130H-6Z"/>' + v(126, 30, 79, '48″')),
};
const GUIDE = {
  'conference-table-size-chart.html': svg(330, set(129, 40, 72, 38, 2) + set(83, 142, 164, 48, 5)),
  'conference-table-dimensions.html': svg(236, box(26, 66, 150, 56) + h(26, 176, 36, '12′') + v(206, 66, 122, '54″')),
  'boardroom-table-sizes.html': svg(330, along(7, 45, 285).map((c) => { const k = 6 * (1 - ((c - 165) / 120) ** 2); return chair(c, 82 - k, 180) + chair(c, 138 + k); }).join('') + chair(50, 110, 90) + chair(280, 110, 270) + boat(45, 71, 240, 78, 60)),
  'conference-table-for-12-people.html': svg(290, set(49, 69, 192, 54, 6)),
  'round-conference-table-sizes.html': svg(216, round(108, 72, 40, 6)),
  'u-shaped-conference-room-layout.html': svg(288, '<path class="wl" d="M30 60V132"/>' + u(84, 33, 156, 126, 24)),
  'conference-table-height-clearance.html': svg(150, '<path class="wl thin" d="M0 86H150"/><path class="tb" d="M30 56H112V59.500H30Z"/><path class="ln" d="M38 59.500V86M104 59.500V86M8 40Q9 58 13 67H33M22 67V80M12 86L22 79 32 86"/>' + v(132, 56, 86, '30″', 3)),
  'boat-shaped-conference-table.html': svg(268, '<rect class="gh" x="24" y="62" width="220" height="54"/>' + boat(24, 50, 220, 78, 54) + '<path class="cut" d="M134 51V127M24 63V115M244 63V115"/>'),
  'conference-room-layout-guide.html': svg(330, '<path class="ln" d="M250 196H45V24H285V196H282"/><path class="ln" d="M250 196V164A32 32 0 0 1 282 196"/><path class="wl" d="M52 82V138"/>' + set(103, 86, 130, 48, 4)),
};
/** The big drawing beside the guide list: a 20 by 13 ft room with a 10 ft table, every gap marked. */
const LAYOUT = `<svg class="art big" viewBox="-44 -44 330 252" role="img" aria-label="Floor plan of a 20 by 13 foot meeting room with a 10 foot table, 54 inches behind the chairs and 60 inches at each end">`
  + '<path class="wl" d="M196 159H-3V-3H243V159H235"/><path class="ln" d="M197 157V121A36 36 0 0 1 233 157"/><path class="fl" d="M48 -5H98V-1H48ZM142 -5H192V-1H142Z"/><path class="ln" d="M3 48V108"/>'
  + '<rect class="gh" x="24" y="18" width="192" height="120" rx="20"/>' + set(60, 54, 120, 48, 4)
  + h(0, 240, -24, '20′') + v(-24, 0, 156, '13′') + v(150, 105, 156, '54″') + h(183, 240, 78, '60″') + h(60, 180, 78, '') + '<text class="on" x="120" y="78" dy=".35em">10′</text><text x="120" y="190">Dashed line: the way around the table</text></svg>';
module.exports = { METHOD, GUIDE, LAYOUT, svg, chair, box, along, set, boat, round, h, v, u };
