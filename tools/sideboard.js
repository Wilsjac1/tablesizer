/* Sideboard, buffet or credenza size from the table, the wall and the space between them. All math in inches. Drawn from above, to scale. */
(function (root) {
  const make = ({ ft, num, opt, spots }) => {
    // Height we plan on, the usual range, and the depths to try from deep to shallow.
    const PIECE = { sideboard: { name: 'sideboard', H: 34, range: '30 to 36', D: [20, 18, 16] }, buffet: { name: 'buffet', H: 36, range: '32 to 38', D: [20, 18] }, credenza: { name: 'credenza', H: 30, range: '24 to 34', D: [20, 18, 16] } };
    const MIN = 36, GOOD = 42, END = 6, MAX = 96, dn6 = (x) => Math.floor(x / 6) * 6;
    /** place: dining, conf or wall. L table length, wall and gap in inches. Three quarters of the table, shorter if the wall says so. */
    function size(place, piece, L, wall, gap) {
      const p = PIECE[piece], room = dn6(wall - 2 * END), want = place === 'wall' ? dn6(wall - 24) : Math.max(36, dn6(L * 0.75));
      const len = Math.min(MAX, Math.max(want, 36), room), D = p.D.find((d) => gap - d >= GOOD) || p.D.find((d) => gap - d >= MIN) || p.D[p.D.length - 1];
      return { len, D, H: p.H, walk: gap - D, fits: len >= 36, short: len < Math.min(want, MAX), capped: want > MAX && room >= MAX, lo: Math.round(L * 0.65), hi: Math.round(L * 0.85) };
    }
    function draw(r, place, L, wall, gap, name, label) {
      const tab = place !== 'wall', n = (x) => String(Math.round(x * 10) / 10 || 0), ln = r.fits ? r.len : 0;
      const span = Math.max(tab ? L + (place === 'conf' || L >= 48 ? 40 : 0) : 0, Math.min(wall, Math.max(ln, tab ? L : 0) + 48), 72), f = (span + 8) / 17, TW = tab ? (place === 'conf' ? 48 : 40) : 0;
      const ox = 3 + span / 2, oy = f * 2.4 + 3, X = (x) => n(x + ox), Y = (y) => n(y + oy), Wd = span + 6 + f * 4, bot = tab ? gap + TW + 22 : gap;
      const rect = (x, y, w, h, c, rx = 0, more = '') => `<rect x="${X(x)}" y="${Y(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" style="fill:${c}"${more}/>`;
      const text = (x, y, s, a = 'middle', c = '') => `<text x="${X(x)}" y="${Y(y)}" dy=".35em" text-anchor="${a}" style="font-size:${n(f)}px${c ? ';fill:' + c : ''}">${s}</text>`;
      const line = (d, c = '#8b877d', w = f / 14, dash = '') => `<path d="${d}" style="fill:none;stroke:${c};stroke-width:${n(w)}${dash ? ';stroke-dasharray:' + dash : ''}"/>`;
      const k = f / 4, H = (a, b, y, s) => { const h = s.length * f * 0.29, m = (a + b) / 2; return line(`M${X(a)} ${Y(y)}H${X(m - h)}M${X(m + h)} ${Y(y)}H${X(b)}M${X(a)} ${Y(y - k)}V${Y(y + k)}M${X(b)} ${Y(y - k)}V${Y(y + k)}`) + text(m, y, s); };
      const xd = span / 2 + f * 0.6, V = (a, b, s, c) => line(`M${X(xd)} ${Y(a)}V${Y(b)}M${X(xd - k)} ${Y(a)}H${X(xd + k)}M${X(xd - k)} ${Y(b)}H${X(xd + k)}`, c || '#8b877d') + text(xd + f * 0.45, (a + b) / 2, s, 'start', c);
      const ws = Math.min(wall, span);
      let g = rect(-span / 2, 0, span, bot, '#fff') + rect(-ws / 2, -3, ws, 3, wall < (r.fits ? r.len : 48) ? '#9b3324' : '#252522');
      const chair = (x, y, turn) => `<g${turn ? ` transform="rotate(${turn} ${X(x)} ${Y(y)})"` : ''}>${rect(x - 9, y, 18, 17, '#56614d', 4)}<path d="M${X(x - 10.5)} ${Y(y + 6)}V${Y(y + 14)}Q${X(x - 10.5)} ${Y(y + 20)} ${X(x - 4)} ${Y(y + 20)}H${X(x + 4)}Q${X(x + 10.5)} ${Y(y + 20)} ${X(x + 10.5)} ${Y(y + 14)}V${Y(y + 6)}" style="fill:none;stroke:#56614d;stroke-width:2"/></g>`;
      if (tab) {
        const each = place === 'conf' ? 30 : 24, side = Math.max(1, Math.floor((L - (place === 'conf' ? 0 : 24)) / each)), at = spots(side, place === 'conf' ? -L / 2 : -L / 2 + 12, L - (place === 'conf' ? 0 : 24));
        for (const x of at) g += chair(x, gap + 5, 180) + chair(x, gap + TW - 5, 0);
        g += chair(-L / 2 + 5, gap + TW / 2, 90) + chair(L / 2 - 5, gap + TW / 2, 270) + rect(-L / 2, gap, L, TW, '#8a6f5b', place === 'conf' ? 3 : 1.5) + text(0, gap + TW / 2, `${place === 'conf' ? 'Meeting' : 'Dining'} table ${ft(L)}`, 'middle', '#fff');
      } else g += line(`M${X(-span / 2)} ${Y(gap)}H${X(span / 2)}`, '#8b877d', f / 9, '3 2') + text(0, gap - f * 1.1, 'Next furniture or wall');
      if (r.fits) {
        // Doors open into the walkway, drawn as dashed swings
        const doors = r.len >= 72 ? 4 : r.len >= 48 ? 3 : 2, dw = r.len / doors, sw = Math.min(dw, 18);
        for (let i = 0; i < doors; i++) { const l = i % 2 === 0, x = -r.len / 2 + (l ? i : i + 1) * dw, e = l ? x + sw : x - sw; g += line(`M${X(x)} ${Y(r.D)}V${Y(r.D + sw)}Q${X(l ? x + sw * 0.55 : x - sw * 0.55)} ${Y(r.D + sw)} ${X(l ? x + sw * 0.8 : x - sw * 0.8)} ${Y(r.D + sw * 0.6)}T${X(e)} ${Y(r.D)}`, '#8b877d', f / 16, '2 1.6'); }
        g += rect(-r.len / 2, 0, r.len, r.D, '#8a6f5b', 0.8) + H(-r.len / 2, r.len / 2, -3 - f * 1.2, `${r.len} in`) + V(0, r.D, `${r.D} in`) + V(r.D, gap, `${r.walk} in`, r.walk < MIN ? '#9b3324' : '');
      } else g += H(-ws / 2, ws / 2, -3 - f * 1.2, `Wall ${wall} in`) + V(0, gap, `${gap} in`);
      return `<div class="plan sz-plan"><svg viewBox="0 0 ${n(Wd)} ${n(oy + bot + 3)}" role="img" aria-label="${label}">${g}</svg></div>`;
    }
    return {
      title: 'Size your sideboard', size, PIECE,
      fields: [opt('shape', 'Where it goes', 'dining', [['dining', 'By a dining table'], ['conf', 'In a meeting room'], ['wall', 'On a wall alone']]), opt('piece', 'Piece', 'sideboard', [['sideboard', 'Sideboard'], ['buffet', 'Buffet'], ['credenza', 'Credenza']]), Object.assign(num('L', 'Table length', 72, 48, 240), { only: 'dining conf' }), num('wall', 'Wall length', 12, 3, 40, 'ft'), num('gap', 'Wall to table edge, or next furniture', 62, 36, 120)],
      calc(v) {
        const wall = Math.round(v.wall * 12), gap = Math.round(v.gap), L = Math.round(v.L), p = PIECE[v.piece], tab = v.shape !== 'wall', r = size(v.shape, v.piece, L, wall, gap), tight = r.walk < MIN, bad = !r.fits || tight;
        const say = !r.fits ? `A ${ft(wall)} wall is too short for a ${p.name}. Use a narrow console or shelves.` : tight ? `Too tight. Even a ${r.D} in deep ${p.name} leaves only ${r.walk} in to walk through. You want at least ${MIN}.` : `A ${p.name} ${r.len} in long and ${r.D} in deep fits, with ${r.walk} in left ${tab ? 'to the table edge' : 'to walk through'}.`;
        const why = !r.fits ? 'The wall is too short' : r.capped ? 'Longest common size. Two in a row also work' : r.short ? 'As long as the wall allows' : tab ? `${r.lo} to ${r.hi} in suits this table` : 'Leaves wall showing at each end';
        const label = r.fits ? `Plan from above: ${p.name} ${r.len} by ${r.D} in on a ${ft(wall)} wall, ${r.walk} in of walkway${tab ? ` to a ${ft(L)} table` : ''}` : `Plan from above: a ${ft(wall)} wall, too short for a ${p.name}`;
        return { say, bad, stats: [['Length', r.fits ? `${r.len} in` : 'None', why], ['Height × depth', `${r.H} × ${r.D} in`, `Usually ${p.range} in high`], ['Walkway left', `${r.fits ? r.walk : gap} in`, !r.fits ? 'With nothing on the wall' : tight ? 'Under the 36 in minimum' : r.walk < GOOD ? 'Enough to pass. Serving wants 42 in' : 'Room to open doors and serve']], plan: draw(r, v.shape, L, wall, gap, p.name, label) };
      },
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['sideboard', make]);
})(typeof window !== 'undefined' ? window : globalThis);
