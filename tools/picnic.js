/* Picnic tables: people and shape give the table, its footprint with benches, and the level ground it needs. */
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
  // Rectangles: 24 in of bench each, 30 in top, 60 in across the benches. Rounds: a maker's published sizes (top, across the benches, bench length, diners).
  const ROUND = [[40.25, 71.5, 34, 4], [46, 78.625, 36, 6], [54, 80.625, 43, 8], [57.5, 82, 50, 10], [66, 84.625, 54, 12]];
  const HEX = { top: 42, over: 74, bench: 11.5, seats: 6 }; // across the flats
  const BENCH = 11.5;
  function size(shape, n) {
    if (shape === 'rect') { const side = Math.max(2, Math.ceil(n / 2)); return { count: 1, each: n, seats: side * 2, L: side * 24, W: 30, over: 60, fL: side * 24, fW: 60 }; }
    if (shape === 'hex') { const count = Math.ceil(n / 6), D = HEX.over, cor = D / Math.cos(Math.PI / 6); return { count, each: Math.ceil(n / count), seats: 6, L: HEX.top, W: HEX.top, fL: cor, fW: D }; }
    const count = Math.ceil(n / 12), each = Math.ceil(n / count), r = ROUND.find((x) => x[3] >= each);
    return { count, each, seats: r[3], L: r[0], W: r[0], bench: r[2], fL: r[1], fW: r[1] };
  }
  /** Level ground: tables in a row, the clear space shared between neighbors. */
  const ground = (t, clear) => ({ L: t.count * t.fL + (t.count + 1) * clear, W: t.fW + 2 * clear });
  const person = '<ellipse cx="0" cy="0" rx="8.6" ry="4" fill="#56614d" stroke="#fff" stroke-width=".9"/><circle cx="0" cy="0" r="3.7" fill="#56614d" stroke="#fff" stroke-width=".9"/>';
  function draw(shape, n, clear, t, g, label) {
    const k = kit(g.L, g.W, [2, .4, .5, 2]), wood = 'class="tbl"', plank = 'stroke="#fff" stroke-opacity=".45" stroke-width=".8" fill="none"', bench = 'fill="#8a6f5b" stroke="#fff" stroke-width="1"';
    let s = k.rect(0, 0, g.L, g.W, 0, 'fill="#e9ece3" stroke="#56614d" stroke-width="2" vector-effect="non-scaling-stroke"');
    let left = n;
    for (let q = 0; q < t.count; q++) {
      const here = Math.ceil(left / (t.count - q)), cx = clear + t.fL / 2 + q * (t.fL + clear), cy = g.W / 2; left -= here;
      if (shape === 'rect') {
        const x = cx - t.L / 2;
        for (const x1 of [x + 14, x + t.L - 14]) s += k.rect(x1 - 1.5, cy - 27, 3, 54, 0, 'fill="#6f5846"');
        for (const y of [cy - 30, cy + 30 - BENCH]) s += k.rect(x, y, t.L, BENCH, 1, bench);
        s += k.rect(x, cy - 15, t.L, 30, 1, wood);
        for (let i = 1; i < 3; i++) s += `<path d="M${k.X(x)} ${k.Y(cy - 15 + i * 10)}H${k.X(x + t.L)}" ${plank}/>`;
        const a = Math.ceil(here / 2), b = here - a;
        for (let i = 0; i < a; i++) s += k.at(x + (t.L * (i + .5)) / a, cy + 30 - BENCH / 2, 0, person);
        for (let i = 0; i < b; i++) s += k.at(x + (t.L * (i + .5)) / b, cy - 30 + BENCH / 2, 180, person);
        s += k.text(cx, cy, `${t.L / 12} ft`, '', 'fill:#fff');
      } else {
        const sides = shape === 'hex' ? 6 : 4, R = t.fW / 2;
        for (let i = 0; i < sides / 2; i++) s += (() => { const a = (i * 2 * Math.PI) / sides, dx = Math.sin(a) * (R - 5), dy = Math.cos(a) * (R - 5); return `<path d="M${k.X(cx - dx)} ${k.Y(cy - dy)}L${k.X(cx + dx)} ${k.Y(cy + dy)}" stroke="#6f5846" stroke-width="3"/>`; })();
        for (let i = 0; i < sides; i++) {
          const a = (i * 2 * Math.PI) / sides, ux = Math.sin(a), uy = Math.cos(a), px = uy, py = -ux; // outward, along
          const P = (o, w) => [cx + ux * o + px * w, cy + uy * o + py * w];
          const out = shape === 'hex' ? R : R - .5, deep = shape === 'hex' ? BENCH : 9, inn = out - deep, tan = Math.tan(Math.PI / 6);
          const half = shape === 'hex' ? [inn * tan - .8, out * tan - .8] : [t.bench / 2, t.bench / 2];
          s += k.poly([P(inn, half[0] * -1), P(inn, half[0]), P(out, half[1]), P(out, half[1] * -1)], bench);
          const here1 = Math.floor(here / sides) + (i < here % sides ? 1 : 0);
          const span = shape === 'hex' ? half[0] * 2 : Math.max(t.bench, here1 * 17);
          for (let j = 0; j < here1; j++) { const p = P(out - deep / 2, span * ((j + .5) / here1 - .5)); s += k.at(p[0], p[1], 360 - (i * 360) / sides, person); }
        }
        if (shape === 'hex') { const c = t.L / 2 / Math.cos(Math.PI / 6); s += k.poly(Array.from({ length: 6 }, (_, i) => [cx + c * Math.cos((i * Math.PI) / 3), cy + c * Math.sin((i * Math.PI) / 3)]), wood); }
        else s += k.circle(cx, cy, t.L / 2, wood);
        if (t.L > k.fs * 3.4) s += k.text(cx, cy, `${Math.round(t.L)} in`, '', 'fill:#fff');
      }
    }
    const x = clear + t.fL / 2, edge = g.W / 2 + t.fW / 2;
    s += k.across(0, g.L, 0 - k.fs * .6, ft(g.L)) + k.down(0 - k.fs * .6, 0, g.W, ft(g.W)) + k.line(x, edge, x, g.W, 'stroke-dasharray="3 2"') + k.text(x + k.fs * 1.9, (edge + g.W) / 2, clear + ' in');
    return k.done(label, s);
  }
  let ft;
  const make = (H) => {
    ft = H.ft;
    return {
      title: 'Size your picnic table', data: { size, ground, HEX, ROUND },
      fields: [H.num('n', 'People', 6, 2, 14, ''), H.opt('shape', 'Shape', 'rect', [['rect', 'Rectangle'], ['round', 'Round'], ['hex', 'Hexagon']]), H.opt('c', 'Clear space around it', '36', [['36', '36 in'], ['48', '48 in, easy to pass']])],
      calc(v) {
        const c = +v.c, t = size(v.shape, v.n), g = ground(t, c), two = t.count > 1, name = v.shape === 'rect' ? ft(t.L) : v.shape === 'hex' ? 'hexagon' : `${Math.round(t.L)} in round`;
        const num = ['', 'One', 'Two', 'Three'][t.count];
        const say = two ? `${num} ${name} tables seat ${v.n}. ${v.shape === 'hex' ? 'A hexagon stops at 6 people.' : 'A round stops at 12 people.'}` : `A ${name} picnic table seats ${v.n}${t.seats > v.n ? ` with room to spare` : ''}.`;
        return { say, stats: [
          v.shape === 'rect' ? ['Table', `${t.L} × 30 in`, '30 in high, bench 17 to 18 in'] : ['Tabletop', v.shape === 'hex' ? '42 in' : `${Math.round(t.L)} in`, v.shape === 'hex' ? 'Flat side to flat side, 30 in high' : 'Across, 30 in high'],
          ['With benches', `${Math.round(t.fL)} × ${Math.round(t.fW)} in`, two ? 'Each table' : 'The space it really takes'],
          ['Level ground', Math.round(g.L) === Math.round(g.W) ? ft(g.L) + ' square' : `${ft(g.L)} × ${ft(g.W)}`, `${c} in clear past the benches`]],
          plan: draw(v.shape, v.n, c, t, g, `${num} ${name} picnic table${two ? 's' : ''} for ${v.n} people on ${ft(g.L)} by ${ft(g.W)} of level ground`) };
      },
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['picnic', make]);
})(typeof window !== 'undefined' ? window : globalThis);
