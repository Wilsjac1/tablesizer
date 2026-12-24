/* Patio table and umbrella: the patio and the people give the table, the table gives the umbrella. */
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
  const CLEAR = 36, UMBRELLAS = [90, 96, 108, 120, 132, 156], names = { 90: '7 ft 6 in' };
  const make = (H) => {
    const ft = H.ft;
    /** Table for n people at 24 in each. */
    const tableFor = (shape, n) => { const L = shape === 'round' ? H.roundFor(n, 24) : H.diningLength(n, 24); return { round: shape === 'round', L, W: shape === 'round' ? L : L < 84 ? 38 : 42, n }; };
    const needs = (t) => ({ L: t.L + 2 * CLEAR, W: t.W + 2 * CLEAR });
    /** Shade reaches 24 in past the table: longest side plus 4 ft, rounded up to a size stores sell. Past 13 ft it takes two. */
    const umbrella = (t) => {
      const one = UMBRELLAS.find((d) => d >= t.L + 48);
      if (one) return { count: 1, d: one };
      return { count: 2, d: UMBRELLAS.find((d) => d >= Math.max((t.L + 48) / 2, t.W + 48)) };
    };
    const best = (room, shape, n) => { for (let m = n; m >= 2; m--) { const t = tableFor(shape, m); if (H.fits(room, needs(t))) return t; } return null; };
    const nm = (d) => names[d] || ft(d);
    const seat = (k, x, y, deg) => k.chair(x, y, deg);
    function draw(room, t, u, label) {
      const spread = u.count * u.d - (u.count > 1 ? u.count * u.d - (t.L + 48) : 0), W = Math.max(room.L, spread), D = Math.max(room.W, u.d), k = kit(W, D, [2, .5, 2.5, 2]), cx = W / 2, cy = D / 2, x0 = cx - room.L / 2, y0 = cy - room.W / 2;
      let s = k.rect(x0, y0, room.L, room.W, 0, `fill="#e6e3dc" stroke="#8b877d" stroke-width="2" vector-effect="non-scaling-stroke"`);
      for (let x = 24; x < room.L; x += 24) s += k.line(x0 + x, y0, x0 + x, y0 + room.W, 'style="stroke:#f5f4f0"');
      for (let y = 24; y < room.W; y += 24) s += k.line(x0, y0 + y, x0 + room.L, y0 + y, 'style="stroke:#f5f4f0"');
      if (t.round) for (let i = 0; i < t.n; i++) { const a = (360 * i) / t.n + (t.n % 2 ? 0 : 180 / t.n), r = (a * Math.PI) / 180; s += seat(k, cx - Math.sin(r) * (t.L / 2 - 5), cy + Math.cos(r) * (t.L / 2 - 5), a); }
      else {
        const sides = t.n - 2, a = Math.ceil(sides / 2), b = sides - a, x = cx - t.L / 2;
        for (let i = 0; i < a; i++) s += seat(k, x + 12 + ((t.L - 24) * (i + .5)) / a, cy + t.W / 2 - 5, 0);
        for (let i = 0; i < b; i++) s += seat(k, x + 12 + ((t.L - 24) * (i + .5)) / b, cy - t.W / 2 + 5, 180);
        s += seat(k, x + 5, cy, 90) + seat(k, x + t.L - 5, cy, 270);
      }
      s += t.round ? k.circle(cx, cy, t.L / 2, 'class="tbl"') : k.rect(cx - t.L / 2, cy - t.W / 2, t.L, t.W, 2, 'class="tbl"');
      const mids = u.count > 1 ? [cx - (t.L + 48) / 2 + u.d / 2, cx + (t.L + 48) / 2 - u.d / 2] : [cx];
      for (const m of mids) {
        s += k.circle(m, cy, u.d / 2, `fill="#56614d" fill-opacity=".16" stroke="#56614d" stroke-width="2.4" vector-effect="non-scaling-stroke"`);
        for (let i = 0; i < 8; i++) { const a = (Math.PI * (i + .5)) / 4; s += k.line(m + Math.cos(a) * 8, cy + Math.sin(a) * 8, m + (Math.cos(a) * u.d) / 2, cy + (Math.sin(a) * u.d) / 2, 'style="stroke:#56614d;stroke-opacity:.45"'); }
        s += k.circle(m, cy, Math.max(2, k.fs / 5), 'fill="#252522"');
      }
      s += k.across(x0, x0 + room.L, 0 - k.fs * .6, ft(room.L)) + k.down(0 - k.fs * .6, y0, y0 + room.W, ft(room.W));
      const lo = D + k.fs * 2; s += k.across(mids[0] - u.d / 2, mids[0] + u.d / 2, lo, `${nm(u.d)} umbrella`);
      return k.done(label, s);
    }
    return {
      title: 'Size the table and the shade', data: { tableFor, needs, umbrella, best, name: nm, UMBRELLAS },
      fields: [H.num('rl', 'Patio length', 14, 6, 30, 'ft'), H.num('rw', 'Patio width', 12, 6, 30, 'ft'), H.num('n', 'People', 6, 2, 12, ''), H.opt('shape', 'Table shape', 'rect', [['rect', 'Rectangle'], ['round', 'Round']])],
      calc(v) {
        const room = H.feet(v), want = tableFor(v.shape, v.n), got = best(room, v.shape, v.n), t = got || { round: true, L: 28, W: 28, n: 2 }, u = umbrella(t), need = needs(want);
        const size = (x) => x.round ? `${x.L} in round` : `${x.L} × ${x.W} in`, shade = u.count > 1 ? `two ${nm(u.d)} umbrellas` : `${u.d === 96 || u.d === 132 ? 'an' : 'a'} ${nm(u.d)} umbrella`;
        const say = !got ? `Too small for a dining table with room to pull out chairs. Use a 24 to 30 in bistro table for two.` : got.n < v.n ? `Not for ${v.n}. This patio has room for ${got.n} at ${got.L === 84 || (got.L < 90 && got.L >= 80) ? 'an' : 'a'} ${size(got)} table, with ${shade}.` : `A${got.L >= 80 && got.L < 90 ? 'n' : ''} ${size(got)} table seats ${v.n} and fits. Put ${shade} over it.`;
        return { say, bad: !got || got.n < v.n, stats: [
          ['Table', got ? size(got) : '24 to 30 in', got ? `Seats ${got.n}, 24 in each` : 'Bistro, seats 2'],
          ['Umbrella', (u.count > 1 ? 'Two, ' : '') + nm(u.d), u.d > room.W ? 'Hangs past the edge of this patio' : 'Shades 2 ft past the table'],
          [`Patio for ${v.n}`, Math.round(need.L) === Math.round(need.W) ? ft(need.L) + ' square' : `${ft(need.L)} × ${ft(need.W)}`, '36 in clear all around']],
          plan: draw(room, t, u, `Patio ${ft(room.L)} by ${ft(room.W)} with a ${size(t)} table for ${t.n} and ${shade}`) };
      },
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['patio', make]);
})(typeof window !== 'undefined' ? window : globalThis);
