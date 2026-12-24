/* Card and poker tables: players and table type give the size, the space each player gets and the room. */
(function (root) {
  // Small drawing kit. Everything is in inches. Text is sized to stay readable on a phone.
  const n1 = (x) => String(Math.round(x * 10) / 10);
  const EM = 22;
  const kit = (W, H, pad) => {
    const [top, right, bottom, left] = pad, wide = Math.max(W, H / 1.02), fs = wide / (EM - left - right), vw = fs * EM, x0 = left * fs + (wide - W) / 2, y0 = top * fs, vh = H + (top + bottom) * fs;
    const X = (x) => n1(x + x0), Y = (y) => n1(y + y0), font = `font-size:clamp(${n1(vw / 42)}px, calc(${n1(vw * .0634)}px - ${(vw * .00451).toFixed(3)}vw), ${n1(fs)}px)`;
    const text = (x, y, t, more = '', css = '') => `<text x="${X(x)}" y="${Y(y)}" text-anchor="middle" dominant-baseline="central" style="${font};${css}" ${more}>${t}</text>`;
    const line = (x1, y1, x2, y2, more = '') => `<path d="M${X(x1)} ${Y(y1)}L${X(x2)} ${Y(y2)}" fill="none" stroke="#8b877d" stroke-width="1.3" vector-effect="non-scaling-stroke" ${more}/>`;
    const tick = fs * .3;
    return { fs, X, Y, text, line,
      rect: (x, y, w, h, r, more) => `<rect x="${X(x)}" y="${Y(y)}" width="${n1(w)}" height="${n1(h)}" rx="${n1(r)}" ${more}/>`,
      circle: (x, y, r, more) => `<circle cx="${X(x)}" cy="${Y(y)}" r="${n1(r)}" ${more}/>`,
      poly: (pts, more) => `<path d="M${pts.map(([x, y]) => X(x) + ' ' + Y(y)).join('L')}Z" ${more}/>`,
      across: (x1, x2, y, t) => line(x1, y, x2, y) + line(x1, y - tick, x1, y + tick) + line(x2, y - tick, x2, y + tick) + text((x1 + x2) / 2, y - fs * .8, t),
      down: (x, y1, y2, t) => line(x, y1, x, y2) + line(x - tick, y1, x + tick, y1) + line(x - tick, y2, x + tick, y2) + text(x - fs * .8, (y1 + y2) / 2, t, `transform="rotate(-90 ${X(x - fs * .8)} ${Y((y1 + y2) / 2)})"`),
      /** A chair or a seated person. (x, y) is on the table edge, deg is the way it faces away from the table: 0 is down. */
      at: (x, y, deg, body) => `<g transform="translate(${X(x)} ${Y(y)}) rotate(${n1((deg + 360) % 360)})">${body}</g>`,
      /** A chair from above, seat front on (x, y), as path points so it can face any way. */
      chair: (x, y, deg, fill = '#fff', edge = '#56614d') => { const a = (deg * Math.PI) / 180, P = (u, w) => X(x + Math.cos(a) * u - Math.sin(a) * w) + ' ' + Y(y + Math.sin(a) * u + Math.cos(a) * w), m = (u) => 0 - u, st = `stroke="${edge}" stroke-linecap="round" vector-effect="non-scaling-stroke"`;
        return `<path d="M${P(9, 0)}L${P(9, 15)}Q${P(9, 18)} ${P(6, 18)}L${P(m(6), 18)}Q${P(m(9), 18)} ${P(m(9), 15)}L${P(m(9), 0)}Z" fill="${fill}" ${st} stroke-width="1.2"/><path d="M${P(11, 6)}L${P(11, 13)}Q${P(11, 22)} ${P(0, 22)}Q${P(m(11), 22)} ${P(m(11), 13)}L${P(m(11), 6)}" fill="none" ${st} stroke-width="2.6"/>`; },
      done: (label, body) => `<div class="plan sz-plan"><svg viewBox="0 0 ${n1(vw)} ${n1(vh)}" role="img" aria-label="${label}"><g>${body}</g></svg></div>` };
  };
  const CLEAR = 36;
  // Oval sizes and players: Sawyer Twain and Designing Idea. Octagons are measured flat side to flat side.
  const OVAL = [[72, 42, 6], [84, 42, 8], [96, 44, 10]];
  const LIMIT = { card: 4, oct: 8, round: 8, oval: 10 };
  const rim = (t) => t.kind === 'card' ? 4 * t.L : t.kind === 'oct' ? 8 * t.L * Math.tan(Math.PI / 8) : t.kind === 'round' ? Math.PI * t.L : 2 * (t.L - t.W) + Math.PI * t.W;
  const make = (H) => {
    const ft = H.ft;
    function table(kind, n) {
      const max = LIMIT[kind], m = Math.min(n, max);
      if (kind === 'oval') { const o = OVAL.find((x) => x[2] >= m); return { kind, L: o[0], W: o[1], max }; }
      const L = kind === 'card' ? 34 : kind === 'oct' ? (m <= 6 ? 48 : 54) : Math.max(48, H.roundFor(m, 24));
      return { kind, L, W: L, max };
    }
    /** Edge for each player. Card tables and octagons seat one to a side, so the side is what you get. */
    const each = (t, n) => t.kind === 'card' ? t.L : t.kind === 'oct' ? Math.round(t.L * Math.tan(Math.PI / 8)) : Math.floor(Math.min(36, rim(t) / n));
    const label = (t) => t.kind === 'card' ? '34 in square' : t.kind === 'oct' ? `${t.L} in octagon` : t.kind === 'round' ? `${t.L} in round` : `${t.L} × ${t.W} in oval`;
    /** Seat points around the table: [x, y, deg] from the middle. */
    function seats(t, n) {
      const out = [];
      if (t.kind === 'oval') {
        const r = t.W / 2, s = t.L - t.W, P = rim(t);
        for (let i = 0; i < n; i++) {
          let d = (P * i) / n + (n % 2 ? 0 : P / n / 2); // from bottom middle, going left
          d = (d + P) % P; const arc = Math.PI * r;
          if (d < s / 2) out.push([0 - d, r, 0]);
          else if (d < s / 2 + arc) { const a = (d - s / 2) / r; out.push([0 - s / 2 - Math.sin(a) * r, Math.cos(a) * r, (a * 180) / Math.PI]); }
          else if (d < s * 1.5 + arc) out.push([0 - s / 2 + (d - s / 2 - arc), 0 - r, 180]);
          else if (d < s * 1.5 + 2 * arc) { const a = Math.PI + (d - s * 1.5 - arc) / r; out.push([s / 2 - Math.sin(a) * r, Math.cos(a) * r, (a * 180) / Math.PI]); }
          else out.push([P - d, r, 0]);
        }
        return out;
      }
      const spots = t.kind === 'card' ? { 2: [0, 2], 3: [0, 1, 3], 4: [0, 1, 2, 3] }[n].map((i) => i * 90) : t.kind === 'oct' ? ({ 2: [0, 4], 3: [0, 3, 5], 4: [0, 2, 4, 6], 5: [0, 2, 3, 5, 6], 6: [0, 1, 3, 4, 5, 7], 7: [0, 1, 2, 3, 5, 6, 7], 8: [0, 1, 2, 3, 4, 5, 6, 7] })[n].map((i) => i * 45) : Array.from({ length: n }, (_, i) => (360 * i) / n);
      for (const g of spots) { const a = (g * Math.PI) / 180; out.push([0 - Math.sin(a) * (t.L / 2), Math.cos(a) * (t.L / 2), g]); }
      return out;
    }
    function draw(t, n, words) {
      const W = t.L + 2 * CLEAR, D = t.W + 2 * CLEAR, k = kit(W, D, [2, .5, .5, 2]), cx = W / 2, cy = D / 2, felt = 'fill="#56614d" stroke="#fff" stroke-opacity=".5" stroke-width="1" vector-effect="non-scaling-stroke"', wood = 'class="tbl"', soft = t.kind === 'card' ? 1.5 : 4;
      let s = k.rect(0, 0, W, D, 0, 'fill="#fff" stroke="#252522" stroke-width="2" vector-effect="non-scaling-stroke"');
      const list = seats(t, n), pull = (x, y, g, by) => { const a = (g * Math.PI) / 180; return [cx + x - Math.sin(a) * by, cy + y + Math.cos(a) * by]; };
      for (const [x, y, g] of list) { const p = pull(x, y, g, 0 - 3); s += k.chair(p[0], p[1], g, '#e9ece3', '#56614d'); }
      const oct = (d) => Array.from({ length: 8 }, (_, i) => { const a = (Math.PI * (i + .5)) / 4, r = d / 2 / Math.cos(Math.PI / 8); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
      if (t.kind === 'card') s += k.rect(cx - 17, cy - 17, 34, 34, 2, wood) + k.rect(cx - 17 + soft, cy - 17 + soft, 34 - 2 * soft, 34 - 2 * soft, 1, felt);
      else if (t.kind === 'oct') s += k.poly(oct(t.L), wood) + k.poly(oct(t.L - 2 * soft), felt);
      else s += k.rect(cx - t.L / 2, cy - t.W / 2, t.L, t.W, t.W / 2, wood) + k.rect(cx - t.L / 2 + soft, cy - t.W / 2 + soft, t.L - 2 * soft, t.W - 2 * soft, t.W / 2 - soft, felt);
      // Two cards in front of each player, a real card is 2.5 x 3.5 in
      for (const [x, y, g] of list) for (const o of [0 - 1.7, 1.7]) {
        const a = (g * Math.PI) / 180, p = pull(x, y, g, 0 - soft - 3.6), q = (u, w) => [p[0] + Math.cos(a) * (u + o) - Math.sin(a) * w, p[1] + Math.sin(a) * (u + o) + Math.cos(a) * w];
        s += k.poly([q(0 - 1.25, 0 - 1.75), q(1.25, 0 - 1.75), q(1.25, 1.75), q(0 - 1.25, 1.75)], 'fill="#fff" stroke="#56614d" stroke-width=".3"');
      }
      s += k.text(cx, cy, t.kind === 'oval' ? `${t.L} × ${t.W} in` : `${t.L} in`, '', 'fill:#fff');
      s += k.across(0, W, 0 - k.fs * .6, ft(W)) + k.down(0 - k.fs * .6, 0, D, ft(D));
      return k.done(words, s);
    }
    return { title: 'Size your card table', data: { table, each, label, rim, LIMIT, seats },
      fields: [H.num('n', 'Players', 8, 2, 10, ''), H.opt('kind', 'Table', 'oval', [['oval', 'Oval poker'], ['round', 'Round'], ['oct', 'Octagon'], ['card', 'Folding card']])],
      calc(v) {
        const t = table(v.kind, v.n), n = Math.min(v.n, t.max), over = v.n > t.max, e = each(t, n), room = [t.L + 2 * CLEAR, t.W + 2 * CLEAR];
        const swap = v.n > 8 ? label(table('oval', v.n)) : v.kind === 'card' ? label(table('oct', v.n)) : label(table('oval', v.n));
        return { say: over ? `Too small. A ${label(t)} table stops at ${t.max} players. For ${v.n}, look for ${/^8/.test(swap) ? 'an' : 'a'} ${swap}.` : `${/^8/.test(label(t)) ? 'An' : 'A'} ${label(t)} table seats ${v.n}${e < 21 && v.n > 4 ? ', but it is snug' : ''}.`, bad: over, stats: [
          ['Table', label(t), t.kind === 'card' ? '28 to 30 in high' : '29 to 30 in high'],
          ['Each player gets', `${e} in`, t.kind === 'card' || t.kind === 'oct' ? 'One full side' : e >= 36 ? 'Or more, along the edge' : 'Along the edge'],
          ['Smallest room', room[0] === room[1] ? ft(room[0]) + ' square' : `${ft(room[0])} × ${ft(room[1])}`, '36 in clear all around']],
          plan: draw(t, n, `${label(t)} table with ${n} players in a room ${ft(room[0])} by ${ft(room[1])}`) };
      } };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['cards', make]);
})(typeof window !== 'undefined' ? window : globalThis);
