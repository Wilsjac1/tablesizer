// Living room rug: sofa, room and how many legs sit on the rug. All math in inches.
(function (root) {
  const make = ({ ft, num, opt }) => {
    const SOFA = 36, CHAIR = 30, PAST = 6, FLOOR = 12;
    /** Rug [depth, length], long side along the sofa. under/chair: how far it runs under sofa and chairs; table and gap: coffee table depth and the space each side of it. */
    const FRONT = [[96, 120, 18, 18, 24, 18], [108, 144, 24, 24, 24, 18], [120, 168, 24, 24, 36, 18]];
    const ALL = [[120, 168, 35, 29, 24, 16]], MOST = [[108, 144, 35, 17, 24, 16]];
    const SMALL = [[72, 108, 12, 0, 24, 18], [60, 96, 12, 0, 24, 16]], TABLE = [[48, 72, 0, 0, 24, 16]];
    const kit = (k) => (r) => ({ k, D: r[0], W: r[1], under: r[2], chair: r[3], table: r[4], gap: r[5] });
    /** Best standard rug. L is the wall the sofa backs onto, R the distance to the facing wall. */
    function pick(s, L, R, legs) {
      const wide = (past) => (r) => r.W >= s + 2 * past && r.W + 2 * FLOOR <= L;
      const onWall = (r) => SOFA - r.under + r.D + FLOOR <= R, afloat = (r) => r.D + 2 * FLOOR <= R;
      const get = (k, rows, past, deep) => rows.map(kit(k)).find((r) => wide(past)(r) && deep(r));
      return (legs === 'all' && (get('all', ALL, PAST, afloat) || get('most', MOST, PAST, afloat)))
        || get('front', FRONT, PAST, onWall) || get('small', SMALL, PAST, onWall) || get('small', SMALL, 0, onWall) || get('short', [...SMALL.slice().reverse(), ...FRONT].reverse(), -12, onWall) || kit('table')(TABLE[0]);
    }
    const LIST = [[48, 72], [60, 96], [72, 108], [96, 120], [108, 144], [120, 168], [144, 180]];
    /** Largest standard rug that still shows 12 in of floor on every side. */
    const most = (L, R) => [...LIST].reverse().find((r) => r[1] + 24 <= L && r[0] + 24 <= R);
    const name = (r) => `${r[0] / 12} × ${r[1] / 12} ft`;
    const n = (x) => String(Math.round(x * 10) / 10);
    const HUE = { rug: '#dfe3d2', trim: '#aab09a', seat: '#56614d', line: '#e9ece3', wood: '#8a6f5b' };
    /** Sofa, rug, coffee table and two chairs from above. (cx, y) is the middle of the sofa back. */
    function group(s, r, cx, y, o = {}) {
      const c = { ...HUE, ...o }, box = (x, y, w, h, rx, f, st) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" fill="${f}"${st ? ` stroke="${st}" stroke-width="${o.sw || 1.2}"` : ''}/>`;
      const seats = (x, y, w, d, k, arm) => box(x, y, w, d, 5, c.seat, c.line) + box(x + arm, y + 9, w - 2 * arm, d - 9, 3, c.seat, c.line) + Array.from({ length: k - 1 }, (_, i) => `<path d="M${n(x + arm + (w - 2 * arm) * (i + 1) / k)} ${n(y + 9)}V${n(y + d)}" stroke="${c.line}" stroke-width="${o.sw || 1.2}"/>`).join('');
      const top = y + SOFA - r.under, tl = Math.min(s * .6, r.W - 20), ty = y + SOFA + r.gap, back = ty + r.table + r.gap, off = Math.max(20, Math.min(34, r.W / 2 - 22));
      const chairs = o.chairs === false ? '' : [-off, off].map((d) => `<g transform="rotate(180 ${n(cx + d)} ${n(back + CHAIR / 2)})">${seats(cx + d - 15, back, 30, CHAIR, 1, 5)}</g>`).join('');
      return box(cx - r.W / 2, top, r.W, r.D, 1, c.rug, c.trim) + box(cx - r.W / 2 + 4, top + 4, r.W - 8, r.D - 8, 0, 'none', c.trim) + seats(cx - s / 2, y, s, SOFA, s < 66 ? 2 : s < 110 ? 3 : 4, 7) + box(cx - tl / 2, ty, tl, r.table, 2, c.wood) + chairs;
    }
    const deep = (r) => SOFA + 2 * r.gap + r.table + CHAIR;
    function draw(s, L, R, r) {
      const float = r.k === 'all' || r.k === 'most', off = float ? (R - r.D) / 2 + r.under - SOFA : 0;
      const big = Math.max(L, s), f = Math.max((big + 90) * .049, R * .026), m = f * 2.1, x = m + (big - L) / 2, R0 = m, w = big + 2 * m, h = R + 2 * m;
      // Everything is measured from the room's top left corner (x, R0)
      const y = R0 + off, cx = x + L / 2, top = y + SOFA - r.under, rx = cx + r.W / 2, by = top + r.D, right = x + L, floor = R0 + R;
      const line = (d, dash) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${n(f / 12)}"${dash ? ` stroke-dasharray="${n(f / 4)} ${n(f / 4)}" opacity=".55"` : ''}/>`, t = f * .3;
      const across = (a, b, y, label, up) => line(`M${n(a)} ${n(y)}H${n(b)}M${n(a)} ${n(y - t)}V${n(y + t)}M${n(b)} ${n(y - t)}V${n(y + t)}`) + `<text x="${n((a + b) / 2)}" y="${n(up ? y - f * .45 : y + f * 1.12)}" text-anchor="middle" class="lrf">${label}</text>`;
      const down = (a, b, x, label, left) => line(`M${n(x)} ${n(a)}V${n(b)}M${n(x - t)} ${n(a)}H${n(x + t)}M${n(x - t)} ${n(b)}H${n(x + t)}`) + `<text transform="translate(${n(left ? x - f * .45 : x + f * .45)} ${n((a + b) / 2)}) rotate(${left ? -90 : 90})" text-anchor="middle" class="lrf">${label}</text>`;
      const over = s > L;
      return `<div class="plan sz-plan"><svg viewBox="0 0 ${n(w)} ${n(h)}" role="img" aria-label="${over ? `A ${s} inch sofa is longer than the wall` : `Floor plan: ${name([r.D, r.W])} rug with a ${s} inch sofa in a room ${ft(L)} by ${ft(R)}`}"><style>.sz-plan .lrf{font-size:${n(f)}px}@media(min-width:700px){.sz-plan .lrf{font-size:${n(f * .7)}px}}</style><g><rect x="${n(x)}" y="${n(R0)}" width="${n(L)}" height="${n(R)}" class="floor" style="stroke:${over ? '#9b3324' : 'currentColor'}" stroke-width="${n(f / 6)}"/>${group(s, r, cx, y, { chairs: deep(r) + off <= R, sw: f / 14 })}${across(x, right, m - f * .7, ft(L), 1)}${down(R0, floor, m - f * .7, ft(R), 1)}${over ? '' : line(`M${n(cx - r.W / 2)} ${n(by)}V${n(floor + f * .4)}M${n(rx)} ${n(by)}V${n(floor + f * .4)}M${n(rx)} ${n(top)}H${n(right + f * .4)}M${n(rx)} ${n(by)}H${n(right + f * .4)}`, 1) + across(cx - r.W / 2, rx, floor + f * .7, r.W / 12 + ' ft rug') + down(top, by, right + f * .7, r.D / 12 + ' ft')}</g></svg></div>`;
    }
    return {
      title: 'Find your rug size', chart: { TABLE, SMALL, FRONT, MOST, ALL }, kit, pick, group, name,
      fields: [num('s', 'Sofa length', 84, 48, 144), num('rl', 'Wall behind the sofa', 15, 8, 40, 'ft'), num('rw', 'Sofa wall to facing wall', 12, 8, 40, 'ft'), opt('legs', 'On the rug', 'front', [['front', 'Front legs'], ['all', 'All legs']])],
      calc(v) {
        const s = v.s, L = v.rl * 12, R = v.rw * 12, r = pick(s, L, R, v.legs), over = s > L, nm = name([r.D, r.W]), past = Math.floor((r.W - s) / 2), top = most(L, R), article = r.D === 96 ? 'An' : 'A', all = v.legs === 'all';
        const short = 'The room is too small for a rug that holds every leg.';
        const say = over ? `This sofa is longer than the wall. Check the numbers, or look at a sofa under ${ft(L - 24)}.`
          : r.k === 'all' ? `${article} ${nm} rug holds the sofa, the coffee table and both chairs, with every leg on it.`
          : r.k === 'most' ? `${short} ${article} ${nm} takes the whole sofa and the front legs of the chairs.`
          : r.k === 'front' ? `${all ? short + ' ' : ''}${article} ${nm} rug goes under the front legs of the sofa and the chairs.`
          : r.k === 'small' ? `${all ? short + ' ' : ''}${article} ${nm} rug is the one that fits. It goes under the front legs of the sofa${past < PAST ? ', and it ends close to level with the sofa' : ''}. Chairs sit off it.`
          : r.k === 'short' ? `${article} ${nm} is the largest rug that fits with this sofa, and it stops short of the sofa at each end. A shorter sofa would look better here.`
          : 'Only a 4 × 6 ft rug under the coffee table fits here. A bare floor may look better.';
        return { say, bad: over || r.k === 'table' || r.k === 'short' || (all && r.k !== 'all'), stats: over ? [['Rug', 'None', 'The sofa has to fit first'], ['Sofa', ft(s), 'End to end'], ['Wall', ft(L), 'Corner to corner']] : [['Rug', nm, `${r.D} × ${r.W} in, long side along the sofa`], ['Past the sofa', past > 0 ? past + ' in' : past === 0 ? 'Level' : 'Shorter', past >= PAST ? 'At each end. 6 in is the least' : 'We like 6 in or more at each end'], ['Room can take', name(top), top[0] > r.D ? 'Largest that leaves 12 in of floor' : 'You are at the limit, with 12 in of floor']], plan: draw(s, L, R, r) };
      },
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['livingrug', make]);
})(typeof window !== 'undefined' ? window : globalThis);
