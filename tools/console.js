// Console, sofa and end tables: behind a sofa, in an entry or hall, or beside a sofa arm. All math in inches.
(function (root) {
  const make = ({ ft, num, opt }) => {
    const PATH = 36;
    /** Behind a sofa: half to three-quarters of its length (two-thirds is the target), level with the back or up to 2 in lower. */
    const sofa = (s, b) => ({ lo: Math.round(s / 2), mid: Math.round((s * 2) / 3), hi: Math.round(s * .75), low: b - 2, high: b });
    /** In a hall: whatever depth is left after a 36 in walkway, 16 in at most. Half to two-thirds of the open wall, 72 in at most. */
    const entry = (wall, hall) => ({ deep: Math.min(16, Math.floor(hall - PATH)), lo: Math.min(60, Math.round(wall / 2)), hi: Math.min(72, Math.round((wall * 2) / 3)) });
    const n = (x) => String(Math.round(x * 10) / 10);
    const rect = (x, y, w, h, rx, fill, st, sw = .8) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" fill="${fill}"${st ? ` stroke="${st}" stroke-width="${sw}"` : ''}/>`;
    const OLIVE = '#56614d', PALE = '#e9ece3', INK = '#252522', WOOD = '#8a6f5b';
    const lamp = (x, y) => rect(x - 3, y - 1, 6, 1, .4, INK) + rect(x - .6, y - 12, 1.2, 12, 0, INK) + `<path d="M${n(x - 4)} ${n(y - 21)}H${n(x + 4)}L${n(x + 6.5)} ${n(y - 11)}H${n(x - 6.5)}Z" fill="#e6e3dc" stroke="#8b877d" stroke-width=".8"/>`;
    const books = (x, y) => rect(x, y - 2, 11, 2, .3, '#e6e3dc', '#8b877d', .5) + rect(x + 1, y - 4, 9, 2, .3, '#8b877d') + rect(x + .5, y - 6, 9.5, 2, .3, '#e6e3dc', '#8b877d', .5);
    /** An open table from the side: top, two legs and a low shelf. */
    const open = (x, floor, w, h, wood = WOOD) => rect(x + 1, floor - h + 1, 1.8, h - 1, 0, wood) + rect(x + w - 2.8, floor - h + 1, 1.8, h - 1, 0, wood) + rect(x + 1, floor - 7, w - 2, 1.2, 0, wood) + rect(x, floor - h, w, 1.8, .4, wood);
    const back = (x, floor, s, b, c = OLIVE, l = PALE) => rect(x + 4, floor - 5, 3, 5, 0, INK) + rect(x + s - 7, floor - 5, 3, 5, 0, INK) + rect(x, floor - b + 7, s, b - 11, 3, c, l) + rect(x + 5, floor - b, s - 10, b - 4, 3, c, l);
    /** The end of a sofa from the front, arm at x. */
    const front = (x, floor, arm, c = OLIVE, l = PALE) => { const w = 66, top = Math.max(33, arm + 5), seat = Math.min(18, arm - 3); return rect(x + 3, floor - 4, 3, 4, 0, INK) + rect(x + w - 6, floor - 4, 3, 4, 0, INK) + rect(x + 4, floor - top, w - 8, top - 6, 3, c, l) + rect(x + 8, floor - seat, (w - 16) / 2, 6, 1.5, c, l) + rect(x + w / 2, floor - seat, (w - 16) / 2, 6, 1.5, c, l) + rect(x + 8, floor - seat + 6, w - 16, seat - 10, 0, c, l) + rect(x, floor - arm, 8, arm - 4, 2, c, l) + rect(x + w - 8, floor - arm, 8, arm - 4, 2, c, l); };
    function pen(f) {
      const t = f * .3, line = (d, dash) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${n(f / 12)}"${dash ? ` stroke-dasharray="${n(f / 4)} ${n(f / 4)}" opacity=".6"` : ''}/>`;
      return { line,
        across: (a, c, y, label, up) => line(`M${n(a)} ${n(y)}H${n(c)}M${n(a)} ${n(y - t)}V${n(y + t)}M${n(c)} ${n(y - t)}V${n(y + t)}`) + `<text x="${n((a + c) / 2)}" y="${n(up ? y - f * .45 : y + f * 1.1)}" text-anchor="middle" class="ctf">${label}</text>`,
        down: (a, c, x, label, left) => line(`M${n(x)} ${n(a)}V${n(c)}M${n(x - t)} ${n(a)}H${n(x + t)}M${n(x - t)} ${n(c)}H${n(x + t)}`) + `<text transform="translate(${n(left ? x - f * .45 : x + f * .45)} ${n((a + c) / 2)}) rotate(${left ? -90 : 90})" text-anchor="middle" class="ctf">${label}</text>` };
    }
    const sheet = (w, h, f, label, body) => `<div class="plan sz-plan"><svg viewBox="0 0 ${n(w)} ${n(h)}" role="img" aria-label="${label}"><style>.sz-plan .ctf{font-size:${n(f)}px}@media(min-width:700px){.sz-plan .ctf{font-size:${n(f * .7)}px}}</style>${body}</svg></div>`;
    function drawSofa(s, b, r) {
      const f = s * .064, m = f * 2.1, h = b - 1, floor = b + 26, p = pen(f), x = m, L = r.mid, tx = x + (s - L) / 2;
      return sheet(s + 2 * m, floor + f * 3.9, f, `A ${L} inch console table ${h} inches high behind a ${s} inch sofa with a ${b} inch back`, back(x, floor, s, b, '#dfe3d2', '#8b927a') + open(tx, floor, L, h) + lamp(tx + 9, floor - h) + books(tx + L - 16, floor - h) + p.line(`M${n(m * .5)} ${n(floor)}H${n(s + 1.5 * m)}`) + p.down(floor - b, floor, m - f * .7, b + ' in', 1) + p.down(floor - h, floor, x + s + f * .7, h + ' in') + p.line(`M${n(tx + L)} ${n(floor - h)}H${n(x + s + f * .4)}`, 1) + p.across(tx, tx + L, floor + f * .7, L + ' in table') + p.across(x, x + s, floor + f * 2.4, s + ' in sofa'));
    }
    function drawEnd(arm) {
      const f = 7, m = 15, h = arm - 1, tw = 22, sx = m + tw + 3, floor = Math.max(arm + 5, 33, h + 21) + 5, p = pen(f), end = sx + 66;
      return sheet(end + m, floor + f * 1.2, f, `An end table ${h} inches high beside a sofa arm ${arm} inches high`, front(sx, floor, arm) + open(m, floor, tw, h) + lamp(m + tw / 2, floor - h) + p.line(`M${m - 5} ${n(floor)}H${n(end + 5)}`) + p.down(floor - h, floor, m - f * .7, h + ' in', 1) + p.down(floor - arm, floor, end + f * .7, arm + ' in'));
    }
    function drawEntry(wall, hall, r, ok) {
      const f = Math.max((wall + 24) * .058, hall * .027), m = f * 2.1, p = pen(f), d = ok ? r.deep : 10, L = r.hi, x = m, y = m, cx = x + wall / 2, tx = cx - L / 2, floor = y + hall, RED = '#9b3324', left = hall - d, py = y + d + left / 2, st = n(f / 3);
      const person = `<g transform="translate(${n(cx)} ${n(py)})"><path d="M4 2H10A2 2 0 0 1 10 6H4Z" fill="${INK}"/><path d="M4 2H11A2 2 0 0 1 11 6H4Z" fill="${INK}" transform="rotate(180)"/><ellipse rx="5" ry="9.5" fill="#8b877d"/><circle r="4.2" fill="${INK}"/></g>`;
      return sheet(wall + 2 * m, hall + m + f * 2.2, f, ok ? `Hall ${hall} inches wide from above with a console ${L} by ${d} inches and ${n(left)} inches left to walk` : `Hall ${hall} inches wide from above. A 10 inch console would leave only ${n(left)} inches to walk`,
        `<rect x="${n(x)}" y="${n(y)}" width="${n(wall)}" height="${n(hall)}" class="floor" style="stroke:none"/>` + person + (ok ? rect(tx, y, L, d, .6, WOOD) + rect(cx - 5, y + d / 2 - 3, 10, 6, 3, '#e6e3dc') : `<rect x="${n(tx)}" y="${n(y)}" width="${n(L)}" height="${d}" fill="#fff" stroke="${RED}" stroke-width="${n(f / 9)}" stroke-dasharray="${n(f / 3)} ${n(f / 4)}"/>`)
        + `<path d="M${n(x)} ${n(y)}H${n(x + wall)}M${n(x)} ${n(floor)}H${n(x + wall)}" stroke="${INK}" stroke-width="${st}"/>` + p.across(x, x + wall, y - f * .7, ft(wall) + ' wall', 1) + p.down(y, floor, m - f * .7, n(hall) + ' in hall', 1) + p.line(`M${n(tx + L)} ${n(y + d)}H${n(x + wall + f * .4)}M${n(tx)} ${n(y + d)}V${n(floor + f * .4)}M${n(tx + L)} ${n(y + d)}V${n(floor + f * .4)}`, 1) + `<g${ok ? '' : ` style="color:${RED}"`}>` + p.down(y + d, floor, x + wall + f * .7, n(left) + ' in') + '</g>' + p.across(tx, tx + L, floor + f * .7, L + ' in table'));
    }
    const only = (f, k) => Object.assign(f, { only: k });
    return {
      title: 'Size your table', sofa, entry, back, open, front, lamp, books,
      fields: [opt('shape', 'Where it goes', 'sofa', [['sofa', 'Behind sofa'], ['entry', 'Entry or hall'], ['end', 'Beside sofa']]), only(num('s', 'Sofa length', 84, 48, 144), 'sofa'), only(num('b', 'Sofa back height', 33, 24, 44), 'sofa'), only(num('wl', 'Open wall', 6, 3, 14, 'ft'), 'entry'), only(num('hw', 'Hall width, wall to wall', 50, 36, 144), 'entry'), only(num('ah', 'Sofa arm height', 25, 18, 34), 'end')],
      calc(v) {
        if (v.shape === 'end') return { say: `Look for an end table ${v.ah - 2} to ${v.ah} in high.`, bad: false, stats: [['Height', `${v.ah - 2} to ${v.ah} in`, 'Level with the arm or just under'], ['Highest', `${v.ah + 2} in`, '2 in over the arm is the limit'], ['Depth', '18 to 24 in', 'And never deeper than the sofa']], plan: drawEnd(v.ah) };
        if (v.shape === 'entry') {
          const wall = v.wl * 12, r = entry(wall, v.hw), ok = r.deep >= 10, depth = r.deep > 10 ? `10 to ${r.deep} in` : '10 in';
          return { say: ok ? `Look for a table up to ${r.deep} in deep and ${r.lo} to ${r.hi} in long. That leaves ${n(v.hw - r.deep)} in to walk.` : 'This hall is too narrow for a console table. Use a shallow wall shelf or hooks and keep the floor clear.', bad: !ok, stats: [['Depth', ok ? depth : 'None', ok ? 'Keeps a walkway of 36 in or more' : 'A 10 in table needs a 46 in hall'], ['Length', ok ? `${r.lo} to ${r.hi} in` : 'None', ok ? 'About half to two-thirds of the wall' : 'A shelf can be any length'], ['Height', '30 to 34 in', ok ? 'Easy to drop keys on standing up' : 'A good height for a shelf too']], plan: drawEntry(wall, v.hw, r, ok) };
        }
        const r = sofa(v.s, v.b);
        return { say: `Look for a table about ${r.mid} in long and ${n(r.low)} to ${n(r.high)} in high.`, bad: false, stats: [['Length', `${r.lo} to ${r.hi} in`, `Two-thirds of the sofa is ${r.mid} in`], ['Height', `${n(r.low)} to ${n(r.high)} in`, 'No taller than the sofa back'], ['Depth', '10 to 15 in', 'At least 12 in for a lamp']], plan: drawSofa(v.s, v.b, r) };
      },
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['console', make]);
})(typeof window !== 'undefined' ? window : globalThis);
