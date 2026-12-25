/* Dining light size and hanging height from the table and the ceiling. All inches unless named ft. */
(function (root) {
  const TOP = 30; // table height used in the drawing and the drop
  // Drawing helpers. Everything is drawn in inches from the top left corner; text is bigger on a phone so it stays readable.
  const r1 = (n) => String(Math.round(n * 10) / 10);
  const CSS = '<style>.sz-plan .sv text{font-size:calc(var(--u)*.043);stroke:#f5f4f0;stroke-width:.45em;stroke-linejoin:round;paint-order:stroke}.sz-plan .sv text.on{fill:#fff;stroke:none}.sz-plan .sv text.in{stroke:none}@media(min-width:600px){.sz-plan .sv text{font-size:calc(var(--u)*.029)}}</style>';
  const pic = (w, h, label, body) => `<div class="plan sz-plan"><svg class="sv" style="--u:${r1(w)}px" viewBox="0 0 ${r1(w)} ${r1(h)}" role="img" aria-label="${label}">${CSS}${body}</svg></div>`;
  const txt = (x, y, t, cls = '', anchor = 'middle') => `<text x="${r1(x)}" y="${r1(y)}" dy=".35em" text-anchor="${anchor}" class="${cls}">${t}</text>`;
  const hd = (x1, x2, y, t, f = 0) => { const m = (x1 + x2) / 2, g = f ? Math.min((x2 - x1) / 2, t.length * f * .27 + 1) : 0; return `<path d="M${r1(x1)} ${r1(y)}H${r1(m - g)}M${r1(m + g)} ${r1(y)}H${r1(x2)}M${r1(x1)} ${r1(y - 2.5)}v5M${r1(x2)} ${r1(y - 2.5)}v5" fill="none" stroke="#252522" stroke-width=".7"/>${txt(m, y, t)}`; };
  const vd = (x, y1, y2, t, f = 0) => { const m = (y1 + y2) / 2, g = f ? Math.min((y2 - y1) / 2, f * .7) : 0; return `<path d="M${r1(x)} ${r1(y1)}V${r1(m - g)}M${r1(x)} ${r1(m + g)}V${r1(y2)}M${r1(x - 2.5)} ${r1(y1)}h5M${r1(x - 2.5)} ${r1(y2)}h5" fill="none" stroke="#252522" stroke-width=".7"/>${txt(x, m, t)}`; };
  const half = (n) => Math.round(n * 2) / 2;
  /** kind: 1, 2 or 3 hanging lights, or 'l' for one long linear light. */
  function light(L, W, ceiling, kind) {
    const up = Math.max(0, ceiling - 8) * 3, hang = [Math.round(30 + up), Math.round(36 + up)], drop = hang.map((h) => Math.round(ceiling * 12 - TOP - h)).reverse();
    if (kind === 'l') return { hang, drop, size: [Math.round(L / 3), Math.min(Math.round(L * 2 / 3), Math.floor(L - 12))], step: 0, ok: true };
    const n = +kind;
    if (n === 1) { const hi = Math.min(Math.round(W * 2 / 3), Math.floor(W - 12), 48); return { hang, drop, size: [Math.min(Math.round(W / 2), hi, 36), hi], step: 0, ok: true }; }
    const even = L / (n + 1), step = Math.min(36, Math.floor(even)), hi = Math.max(2, Math.floor(Math.min(step / 2, W / 2))); // as much open air as light
    return { hang, drop, size: [Math.floor(hi * 2 / 3), hi], step, ok: even >= 24 };
  }
  const make = ({ ft, num, opt }) => ({
    title: 'Size your light',
    light,
    fields: [opt('shape', 'Table shape', 'rect', [['rect', 'Rectangle'], ['round', 'Round']]), num('L', 'Length or diameter', 72, 36, 168), Object.assign(num('W', 'Width', 40, 24, 60), { only: 'rect' }), num('c', 'Ceiling height', 8, 7, 16, 'ft'), opt('n', 'Lights', '1', [['1', 'One'], ['2', 'Two'], ['3', 'Three'], ['l', 'Linear']])],
    calc(v) {
      const round = v.shape === 'round', L = Math.round(v.L), W = round ? L : Math.round(v.W), c = v.c, r = light(L, W, c, v.n), [lo, hi] = r.size, many = v.n === '2' || v.n === '3', n = many ? +v.n : 1;
      const range = (a, b) => a === b ? a + ' in' : a + ' to ' + b + ' in', name = v.n === '2' ? 'two' : 'three', fewer = v.n === '3' && L >= 72 ? 'two lights' : 'one light';
      const say = !r.ok ? `This table is too short for ${name} lights in a row. Use ${fewer}, or a linear light.`
        : many ? `Hang ${name} lights, each ${range(lo, hi)} across, with centers ${r.step} in apart.`
        : v.n === 'l' ? `Use a linear light ${range(lo, hi)} long, hung ${range(...r.hang)} above the table.`
        : `Use a light ${range(lo, hi)} across, hung ${range(...r.hang)} above the table.`;
      const stats = [[many ? 'Each light' : v.n === 'l' ? 'Length' : 'Diameter', r.ok ? range(lo, hi) : 'None', r.ok ? (many ? 'Leaves open space between lights' : v.n === 'l' ? 'One to two thirds of the table' : W > 72 ? 'We stop at 48 in' : 'Half to two thirds of the table width') : `Centers would be ${Math.floor(L / (n + 1))} in apart`], ['Above the table', range(...r.hang), 'Tabletop to the bottom of the light'], ['Below the ceiling', range(...r.drop), 'Light, chain and canopy together']];
      // Elevation: the long side of the table, a person seated at each end, the light at the middle of its range.
      const H = c * 12, U = Math.max(L + 124, (H + 26) * 1.05), f = U * .043, X = (U - L) / 2, mid = U / 2, top = 6, G = top + H, S = G - TOP;
      const hang = Math.min((r.hang[0] + r.hang[1]) / 2, H - TOP - 10), by = S - hang, size = r.ok ? Math.round((lo + hi) / 2) : 10, linear = v.n === 'l';
      const xs = Array.from({ length: n }, (_, i) => mid + (i - (n - 1) / 2) * r.step), body = Math.min(linear ? 5 : Math.min(18, size * .55), by - top - 4);
      const ink = r.ok ? '#252522' : '#9b3324', shade = (x) => { const w = size / 2, t = by - body; return linear
        ? `<path d="M${r1(x - w * .7)} ${top}V${r1(t)}M${r1(x + w * .7)} ${top}V${r1(t)}" stroke="#252522" stroke-width=".8"/><rect x="${r1(x - w)}" y="${r1(t)}" width="${r1(size)}" height="${r1(body)}" rx="1.5" fill="#252522"/><rect x="${r1(x - w + 2)}" y="${r1(by - .8)}" width="${r1(size - 4)}" height="1.6" fill="#fff" stroke="#8b877d" stroke-width=".4"/>`
        : `<path d="M${r1(x)} ${top}V${r1(t)}" stroke="#252522" stroke-width=".8"/><rect x="${r1(x - 2.5)}" y="${top}" width="5" height="1.8" fill="${ink}"/><path d="M${r1(x - w)} ${r1(by)}Q${r1(x - w)} ${r1(t)} ${r1(x)} ${r1(t)}Q${r1(x + w)} ${r1(t)} ${r1(x + w)} ${r1(by)}Z" fill="${ink}"/><ellipse cx="${r1(x)}" cy="${r1(by)}" rx="${r1(w)}" ry="1.3" fill="#fff" stroke="#8b877d" stroke-width=".5"/>`; };
      // People: eyes 48 in off the floor, seat 18 in. Drawn once facing right at the left end and once mirrored.
      const person = (m) => { const p = (dx) => r1(m > 0 ? X - 4 + dx : X + L + 4 - dx), y = (h) => r1(G - h), at = (dx, h) => p(dx) + ' ' + y(h);
        const chair = `<path d="M${p(-17)} ${y(34)}L${p(-15)} ${y(18)}H${p(3)}M${p(-15)} ${y(18)}L${p(-17)} ${y(0)}M${p(2)} ${y(18)}V${y(0)}" fill="none" stroke="#56614d" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
        return chair + `<g fill="none" stroke="#c9c4b8" stroke-linecap="round" stroke-linejoin="round"><path d="M${at(-9, 36)}L${at(-9, 23)}" stroke-width="10"/><path d="M${at(-8, 22)}H${p(9)}V${y(3)}H${p(13)}" stroke-width="5"/><path d="M${at(-8, 37)}L${at(-3, 28)}L${at(7, 32.5)}" stroke-width="3.4"/></g><circle cx="${p(-7)}" cy="${y(48)}" r="4.6" fill="#c9c4b8"/>`; };
      const legs = round ? `<path d="M${r1(mid - 2.5)} ${r1(S + 1.8)}h5V${r1(G - 2)}H${r1(mid + 2.5 + L / 6)}V${r1(G)}H${r1(mid - 2.5 - L / 6)}V${r1(G - 2)}H${r1(mid - 2.5)}Z" class="tbl"/>` : `<path d="M${r1(X + 14)} ${r1(S + 1.8)}h3.4V${r1(G)}H${r1(X + 14.6)}ZM${r1(X + L - 17.4)} ${r1(S + 1.8)}h3.4L${r1(X + L - 14.6)} ${r1(G)}H${r1(X + L - 17.4)}Z" class="tbl"/>`;
      const rx = U - f * 2.8, ends = size / 2 + (n - 1) / 2 * r.step;
      const guide = (x1, x2, y) => `<path d="M${r1(x1)} ${r1(y)}H${r1(x2)}" stroke="#8b877d" stroke-width=".5" stroke-dasharray="2 2"/>`;
      const labels = r.ok ? guide(mid - ends - 4, rx - 3, by) + vd(mid, by + 1.5, S - .5, r.hang.join(' to ') + '″', f) + vd(rx, top, by, r.drop.join(' to ') + '″', f)
        + (many ? hd(xs[0], xs[1], top + (by - body - top) * .5, r.step + '″', f) : '') + txt(mid + ends + 3, by - Math.max(body / 2, f * .75), size + '″', '', 'start') : '';
      const label = `Side view: ${r.ok ? `${many ? name + ' lights' : v.n === 'l' ? 'a linear light' : 'one light'} ${size} inches ${linear ? 'long' : 'across'}, ${r.hang[0]} to ${r.hang[1]} inches above` : `${name} lights crowded over`} a ${L} inch table under a ${ft(H)} ceiling`;
      return { say, bad: !r.ok, stats, plan: pic(U, G + f * 1.9, label, `<path d="M2 ${top}H${r1(U - 2)}M2 ${r1(G)}H${r1(U - 2)}" stroke="#8b877d" stroke-width="1.4"/>` + person(1) + person(0) + legs + `<rect x="${r1(X)}" y="${r1(S)}" width="${r1(L)}" height="1.8" class="tbl"/>` + xs.map(shade).join('') + labels + hd(X, X + L, G + f, ft(L) + ' table', f)) };
    },
  });
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['chandelier', make]);
})(typeof window !== 'undefined' ? window : globalThis);
