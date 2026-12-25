/* Table sizes in inches, feet and centimeters, and the nearest standard size on the other side of the Atlantic. */
(function (root) {
  const make = ({ ft, num, opt }) => {
    const n1 = (x) => { const s = String(Math.round(x * 10) / 10); return s === '-0' ? '0' : s; }, IN = 2.54, WOOD = '#8a6f5b', OLIVE = '#56614d';
    // Common sizes, length x width. Europe in centimeters, the United States in inches.
    const EU = { rect: [[120, 80], [140, 80], [160, 90], [180, 90], [200, 100], [220, 100], [240, 100], [300, 100]], round: [90, 100, 120, 150, 180] };
    const US = { rect: [[48, 30], [48, 36], [60, 36], [72, 36], [84, 40], [96, 42], [108, 44], [120, 44]], round: [36, 42, 48, 54, 60, 72] };
    /** Seats from centimeters at 60 cm each: one at each end, the rest down the sides. */
    const seats = (L, W, round) => round ? Math.max(2, Math.floor(Math.PI * L / 60 + .15)) : L < 119.5 ? 2 : 2 * Math.floor((Math.max(L, W) - 59.5) / 60) + 2;
    /** A length in inches as a tape measure reads it, to the nearest eighth. */
    function eighth(i) { const e = Math.round(i * 8), w = Math.floor(e / 8), r = e % 8, f = r ? (r % 4 === 0 ? '1/2' : r % 2 === 0 ? r / 2 + '/4' : r + '/8') : ''; return (w || !f ? w : '') + (w && f ? ' ' : '') + f + ' in'; }
    /** Nearest size in a list, by how far length and width are off. Everything in centimeters. */
    const nearest = (L, W, round, list, k) => { const c = round ? list.round.map((d) => ({ L: d * k, W: d * k, t: [d] })) : list.rect.map(([a, b]) => ({ L: a * k, W: b * k, t: [a, b] })); return c.sort((x, y) => Math.abs(x.L - L) + Math.abs(x.W - W) - Math.abs(y.L - L) - Math.abs(y.W - W))[0]; };
    function match(fromCm, round, a, b) {
      const k = fromCm ? 1 : IN; let L = a * k, W = (round ? a : b) * k; if (W > L) [L, W] = [W, L];
      const near = nearest(L, W, round, fromCm ? US : EU, fromCm ? IN : 1);
      return { L, W, round, near, n: seats(L, W, round), nn: seats(near.L, near.W, round) };
    }
    const text = (x, y, s, fs, rot, fill = 'currentColor') => `<text x="${n1(x)}" y="${n1(y)}" text-anchor="middle" style="font-size:${n1(fs)}px;fill:${fill}"${rot ? ` transform="rotate(-90 ${n1(x)} ${n1(y)})"` : ''}>${s}</text>`;
    const chair = (x, y, d) => `<g transform="rotate(${n1(d)} ${n1(x)} ${n1(y)})"><rect x="${n1(x - 23)}" y="${n1(y - 10)}" width="46" height="48" rx="10" style="fill:#e9ece3;stroke:${OLIVE};stroke-width:2.2"/><rect x="${n1(x - 21.5)}" y="${n1(y + 33)}" width="43" height="10" rx="5" style="fill:${OLIVE}"/></g>`;
    const top = (t, cx, cy, round, st) => round ? `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(t.L / 2)}" style="${st}"/>` : `<rect x="${n1(cx - t.L / 2)}" y="${n1(cy - t.W / 2)}" width="${n1(t.L)}" height="${n1(t.W)}" rx="3" style="${st}"/>`;
    const DL = (x1, x2, y, t, col) => `<path d="M${n1(x1)} ${n1(y)}H${n1(x2)}M${n1(x1)} ${n1(y - t)}v${n1(2 * t)}M${n1(x2)} ${n1(y - t)}v${n1(2 * t)}" style="fill:none;stroke:${col};stroke-width:1.4;vector-effect:non-scaling-stroke"/>`;
    const DV = (y1, y2, x, t, col) => `<path d="M${n1(x)} ${n1(y1)}V${n1(y2)}M${n1(x - t)} ${n1(y1)}h${n1(2 * t)}M${n1(x - t)} ${n1(y2)}h${n1(2 * t)}" style="fill:none;stroke:${col};stroke-width:1.4;vector-effect:non-scaling-stroke"/>`;
    /** Two sizes on one center, drawn in centimeters: yours solid, the nearest standard one as an outline. */
    function overlay(m, mine, other) {
      const L = Math.max(m.L, m.near.L), W = Math.max(m.W, m.near.W), body = Math.max(L, 170), vw = body / (1 - 5.4 / 22), fs = vw / 22, t = fs * .3, cx = vw / 2, cy = fs * 1.9 + W / 2, bottom = cy + W / 2, dy = bottom + 48 + fs * .5, B = '#6d5646';
      return `<svg viewBox="0 0 ${n1(vw)} ${n1(dy + fs * 1.6)}" role="img" aria-label="Your table ${mine.full} with the nearest standard size ${other.full} drawn over it to scale" style="display:block;width:100%;height:auto">${chair(cx, bottom, 0)}${top(m, cx, cy, m.round, `fill:${WOOD}`)}${top(m.near, cx, cy, m.round, `fill:#e9ece3;fill-opacity:.4;stroke:${OLIVE};stroke-width:3;vector-effect:non-scaling-stroke`)}`
        + DL(cx - m.L / 2, cx + m.L / 2, fs * 1.35, t, B) + text(cx, fs * .8, mine.L, fs, false, B) + DL(cx - m.near.L / 2, cx + m.near.L / 2, dy, t, OLIVE) + text(cx, dy + fs * 1.2, other.L, fs, false, OLIVE)
        + DV(cy - m.W / 2, cy + m.W / 2, cx - L / 2 - fs * .7, t, B) + text(cx - L / 2 - fs * 1.25, cy, mine.W, fs, true, B) + DV(cy - m.near.W / 2, cy + m.near.W / 2, cx + L / 2 + fs * .7, t, OLIVE) + text(cx + L / 2 + fs * 1.9, cy, other.W, fs, true, OLIVE) + '</svg>';
    }
    /** What to tape on the floor: the table, then a second line 36 in out for the chairs. */
    function tape(m) {
      const Z = 36 * IN, vw = (m.L + 2 * Z) / (1 - 4.6 / 22), fs = vw / 22, x = fs * .5, y = fs * 1.9, w = m.L + 2 * Z, h = m.W + 2 * Z, cx = x + w / 2, cy = y + h / 2, st = `fill:none;stroke-width:3;stroke-dasharray:9 5;vector-effect:non-scaling-stroke;stroke:`;
      const zone = m.round ? `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(w / 2)}" style="fill:#fff"/><circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(w / 2)}" style="${st}${OLIVE}"/>` : `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" style="fill:#fff"/><rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" style="${st}${OLIVE}"/>`;
      return `<svg viewBox="0 0 ${n1(vw)} ${n1(y + h + fs * .5)}" role="img" aria-label="Tape plan: the table ${ft(m.L / IN)} by ${ft(m.W / IN)} and an outer line ${ft(w / IN)} by ${ft(h / IN)}" style="display:block;width:100%;height:auto">${zone}${top(m, cx, cy, m.round, `${st}${WOOD}`)}${chair(cx, cy + m.W / 2 + 14, 0)}`
        + DL(x, x + w, fs * 1.35, fs * .3, 'currentColor') + text(cx, fs * .8, ft(w / IN), fs) + DV(y, y + h, x + w + fs * .7, fs * .3, 'currentColor') + text(x + w + fs * 1.9, cy, ft(h / IN), fs, true)
        + DV(y, y + Z, cx, fs * .25, 'currentColor') + `<rect x="${n1(cx - fs * 1.7)}" y="${n1(y + Z / 2 - fs * .8)}" width="${n1(fs * 3.4)}" height="${n1(fs * 1.5)}" style="fill:#fff"/>` + text(cx, y + Z / 2 + fs * .33, '36 in', fs) + '</svg>';
    }
    const cap = (s) => `<p style="margin:10px 0 0;font-size:.9375rem;line-height:1.4">${s}</p>`, chip = (c, m = '') => `<span style="display:inline-block;width:.75em;height:.75em;border-radius:2px;background:${c};margin-right:.35em${m}"></span>`;
    const size = (t, round, cm) => { const a = cm ? t.L : t.L / IN, b = cm ? t.W : t.W / IN, u = cm ? ' cm' : ' in'; return { L: n1(a) + u, W: n1(b) + u, full: round ? `${n1(a)}${u} round` : `${n1(a)} × ${n1(b)}${u}` }; };
    return {
      title: 'Convert a table size',
      fields: [opt('shape', 'You have', 'cm', [['cm', 'Centimeters'], ['in', 'Inches'], ['cmr', 'Round, cm'], ['inr', 'Round, in']]),
        Object.assign(num('L', 'Length', 180, 60, 400, 'cm'), { only: 'cm' }), Object.assign(num('W', 'Width', 90, 50, 180, 'cm'), { only: 'cm' }), Object.assign(num('Li', 'Length', 72, 24, 160), { only: 'in' }), Object.assign(num('Wi', 'Width', 36, 20, 72), { only: 'in' }),
        Object.assign(num('D', 'Diameter', 120, 50, 250, 'cm'), { only: 'cmr' }), Object.assign(num('Di', 'Diameter', 48, 20, 100), { only: 'inr' })],
      calc(v) {
        const cm = v.shape.startsWith('cm'), round = v.shape.endsWith('r'), m = round ? match(cm, true, cm ? v.D : v.Di) : match(cm, false, cm ? v.L : v.Li, cm ? v.W : v.Wi);
        const mine = size(m, round, cm), other = size(m.near, round, !cm), conv = round ? (cm ? eighth(m.L / IN) : n1(m.L) + ' cm') : cm ? `${eighth(m.L / IN).replace(' in', '')} × ${eighth(m.W / IN)}` : `${n1(m.L)} × ${n1(m.W)} cm`;
        const dl = m.near.L - m.L, dw = m.near.W - m.W, off = (d) => cm ? eighth(Math.abs(d) / IN) : n1(Math.abs(d)) + ' cm', u = cm ? .0625 * IN : .05;
        const parts = [Math.abs(dl) >= u && `${off(dl)} ${round ? (dl > 0 ? 'wider' : 'narrower') : dl > 0 ? 'longer' : 'shorter'}`, !round && Math.abs(dw) >= u && `${off(dw)} ${dw > 0 ? 'wider' : 'narrower'}`].filter(Boolean);
        return { say: `${mine.full} is ${conv}. ${Math.abs(dl) + Math.abs(dw) > 30 ? `No common ${cm ? 'US' : 'European'} size is close. The nearest is` : `The closest common ${cm ? 'US' : 'European'} size is`} ${other.full}.`,
          stats: [['In feet', round ? ft(m.L / IN) : `${ft(m.L / IN)} × ${ft(m.W / IN)}`, 'Rounded to the inch'], [`Nearest ${cm ? 'US' : 'European'} size`, other.full.replace(' round', ''), parts.length ? parts.join(', ') : 'The same size'], ['Seats', m.n === m.nn ? String(m.n) : `${m.n}, and ${m.nn}`, m.n === m.nn ? 'Both sizes, at 60 cm or 24 in each' : 'Yours, then the standard one']],
          plan: `<div class="plan sz-plan" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:24px 32px;max-width:880px;align-items:start;padding-top:22px"><div>${overlay(m, mine, other)}${cap(`${chip(WOOD)}Yours ${chip(OLIVE, ';margin-left:.8em')}Nearest ${cm ? 'US' : 'European'} size`)}</div><div>${tape(m)}${cap('Tape it out: the inner line is your table, the outer line is 36 in (91 cm) further out for the chairs.')}</div></div>` };
      },
      EU, US, match, eighth, seats,
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else {
    (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['metric', make]);
    // show only the fields for the first choice until another is picked
    root.document.querySelectorAll('[data-tool="metric"] [data-only]').forEach((x) => { x.hidden = x.dataset.only !== 'cm'; });
  }
})(typeof window !== 'undefined' ? window : globalThis);
