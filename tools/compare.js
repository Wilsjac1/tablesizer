/* Two tables of any size and shape, laid over each other to scale, with what changes: seats, top, reach and room. All inches. */
(function (root) {
  const make = ({ ft, num, opt, diningSeats, roundSeats }) => {
    const n1 = (x) => { const s = String(Math.round(x * 10) / 10); return s === '-0' ? '0' : s; };
    const WOOD = '#8a6f5b', OLIVE = '#56614d', NAME = { rect: 'rectangle', oval: 'oval', round: 'round' };
    const around = (L, W) => { const a = L / 2, b = W / 2; return Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b))); };
    /** Seats at 24 in each, the same counts as the seating, square and oval calculators. */
    const seats = (s, L, W) => s === 'round' ? roundSeats(L, 24) : s === 'oval' ? Math.max(roundSeats(W, 24), Math.min(diningSeats(L, 24), Math.floor(around(L, W) / 24 + .15))) : L === W ? Math.max(2, 4 * Math.floor((L - 12) / 24)) : diningSeats(L, 24);
    /** Everything we compare about one table. reach is from the nearest edge to the middle. */
    function about(s, L, W) {
      if (s === 'round') W = L; if (W > L) [L, W] = [W, L];
      return { s, L, W, n: seats(s, L, W), area: (s === 'rect' ? L * W : Math.PI * L * W / 4) / 144, reach: W / 2, room: { L: L + 72, W: W + 72 } };
    }
    const name = (t) => t.s === 'round' ? `${n1(t.L)} in round` : `${n1(t.L)} × ${n1(t.W)} in${t.s === 'oval' ? ' oval' : ''}`;
    /** Chairs as [x, y, degrees] on the table edge, from its middle. 0 degrees sits below the table, facing up. */
    function chairs(t) {
      const a = t.L / 2, b = t.W / 2, out = [];
      if (t.s === 'rect') {
        if (t.n === 2) return [[0, b, 0], [0, 0 - b, 180]];
        const sq = t.L === t.W, k = sq ? t.n / 4 : (t.n - 2) / 2;
        for (let i = 0; i < k; i++) { const p = 12 + (t.L - 24) * (i + .5) / k - a; out.push([p, b, 0], [p, 0 - b, 180]); if (sq) out.push([0 - a, p, 90], [a, p, 270]); }
        if (!sq) out.push([0 - a, 0, 90], [a, 0, 270]);
        return out;
      }
      const pts = [[0, 0]], N = 720; let len = 0;
      for (let i = 1; i <= N; i++) { const p = 2 * Math.PI * i / N, q = p - 2 * Math.PI / N; len += Math.hypot(a * (Math.cos(p) - Math.cos(q)), b * (Math.sin(p) - Math.sin(q))); pts.push([p, len]); }
      for (let i = 0; i < t.n; i++) { const p = pts.find((x) => x[1] >= len * i / t.n - 1e-6)[0]; out.push([a * Math.cos(p), b * Math.sin(p), Math.atan2(a * Math.sin(p), b * Math.cos(p)) * 180 / Math.PI - 90]); }
      return out;
    }
    const chair = (x, y, d) => `<g transform="rotate(${n1(d)} ${n1(x)} ${n1(y)})"><rect x="${n1(x - 9)}" y="${n1(y - 4)}" width="18" height="19" rx="4" style="fill:#e9ece3;stroke:${OLIVE};stroke-width:.9"/><rect x="${n1(x - 8.5)}" y="${n1(y + 13)}" width="17" height="4" rx="2" style="fill:${OLIVE}"/></g>`;
    const top = (t, cx, cy, st) => t.s === 'rect' ? `<rect x="${n1(cx - t.L / 2)}" y="${n1(cy - t.W / 2)}" width="${n1(t.L)}" height="${n1(t.W)}" rx="1.5" style="${st}"/>` : `<ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="${n1(t.L / 2)}" ry="${n1(t.W / 2)}" style="${st}"/>`;
    const text = (x, y, s, fs, rot, fill = 'currentColor') => `<text x="${n1(x)}" y="${n1(y)}" text-anchor="middle" style="font-size:${n1(fs)}px;fill:${fill}"${rot ? ` transform="rotate(-90 ${n1(x)} ${n1(y)})"` : ''}>${s}</text>`;
    /** Both tops on one center. The first is solid wood, the second an olive outline, one chair for scale. */
    function overlay(A, B, la, lb) {
      const L = Math.max(A.L, B.L), W = Math.max(A.W, B.W), body = Math.max(L, 72), vw = body / (1 - 5.4 / 22), fs = vw / 22, tick = fs * .3, cx = vw / 2, cy = fs * 1.9 + W / 2;
      const across = (t, y, up, col, s) => `<path d="M${n1(cx - t.L / 2)} ${n1(y)}H${n1(cx + t.L / 2)}M${n1(cx - t.L / 2)} ${n1(y - tick)}v${n1(2 * tick)}M${n1(cx + t.L / 2)} ${n1(y - tick)}v${n1(2 * tick)}" style="fill:none;stroke:${col};stroke-width:1.4;vector-effect:non-scaling-stroke"/>` + text(cx, y + (up ? 0 - fs * .55 : fs * 1.2), s, fs, false, col);
      const down = (t, x, left, col, s) => `<path d="M${n1(x)} ${n1(cy - t.W / 2)}V${n1(cy + t.W / 2)}M${n1(x - tick)} ${n1(cy - t.W / 2)}h${n1(2 * tick)}M${n1(x - tick)} ${n1(cy + t.W / 2)}h${n1(2 * tick)}" style="fill:none;stroke:${col};stroke-width:1.4;vector-effect:non-scaling-stroke"/>` + text(left ? x - fs * .55 : x + fs * 1.2, cy, s, fs, true, col);
      const bottom = cy + W / 2, dy = bottom + 20 + fs * .5;
      return `<svg viewBox="0 0 ${n1(vw)} ${n1(dy + fs * 1.6)}" role="img" aria-label="${la.full} and ${lb.full} laid over each other to scale" style="display:block;width:100%;height:auto">`
        + chair(cx, bottom, 0)
        + top(A, cx, cy, `fill:${WOOD}`) + top(B, cx, cy, `fill:#e9ece3;fill-opacity:.45;stroke:${OLIVE};stroke-width:3;vector-effect:non-scaling-stroke`)
        + across(A, fs * 1.35, true, '#6d5646', la.L) + across(B, dy, false, OLIVE, lb.L)
        + down(A, cx - L / 2 - fs * .7, true, '#6d5646', la.W) + down(B, cx + L / 2 + fs * .7, false, OLIVE, lb.W) + '</svg>';
    }
    /** The two set for a meal at the same scale, side by side when they are short and stacked when they are long. */
    function pairOf(A, B, la, lb) {
      const stack = A.L + B.L > 150, bw = stack ? Math.max(A.L, B.L) + 40 : A.L + B.L + 84, vw = bw + 8, fs = vw / 22, hA = A.W + 40, hB = B.W + 40, gap = fs * 2.1;
      const at = stack ? [[vw / 2, hA / 2], [vw / 2, hA + gap + hB / 2]] : [[4 + 20 + A.L / 2, Math.max(hA, hB) / 2], [vw - 24 - B.L / 2, Math.max(hA, hB) / 2]], vh = stack ? hA + hB + 2 * gap : Math.max(hA, hB) + gap;
      const one = (t, [x, y], col, st, ly, s) => chairs(t).map(([a, b, d]) => chair(x + a, y + b, d)).join('') + top(t, x, y, st) + text(x, ly, s, fs, false, col);
      return `<svg viewBox="0 0 ${n1(vw)} ${n1(vh)}" role="img" aria-label="${la.full} with ${A.n} chairs and ${lb.full} with ${B.n} chairs, same scale" style="display:block;width:100%;height:auto">`
        + one(A, at[0], '#6d5646', `fill:${WOOD}`, stack ? hA + fs * 1.1 : vh - fs * .5, `Seats ${A.n}`) + one(B, at[1], OLIVE, `fill:#a7ae9c;stroke:${OLIVE};stroke-width:2;vector-effect:non-scaling-stroke`, stack ? vh - fs * .5 : vh - fs * .5, `Seats ${B.n}`) + '</svg>';
    }
    const cap = (s) => `<p style="margin:10px 0 0;font-size:.9375rem;line-height:1.4">${s}</p>`, chip = (c) => `<span style="display:inline-block;width:.75em;height:.75em;border-radius:2px;background:${c};margin-right:.35em"></span>`;
    const label = (t) => ({ L: n1(t.L) + ' in', W: n1(t.W) + ' in', full: name(t) });
    const views = (A, B, la, lb) => `<div class="plan sz-plan" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:24px 32px;max-width:880px;align-items:start;padding-top:22px"><div>${overlay(A, B, la, lb)}${cap(`${chip(WOOD)}First ${chip(OLIVE).replace('margin-right', 'margin-left:.8em;margin-right')}Second. The chair is 18 in wide.`)}</div><div>${pairOf(A, B, la, lb)}${cap('Set for dinner at 24 in each, drawn to one scale.')}</div></div>`;
    const more = (d) => `${Math.abs(d)} ${d > 0 ? 'more' : 'fewer'} ${Math.abs(d) === 1 ? 'person' : 'people'}`;
    return {
      title: 'Compare two tables',
      fields: [opt('shape', 'First table', 'rect', [['rect', 'Rectangle'], ['oval', 'Oval'], ['round', 'Round']]), num('L', 'First length or diameter', 72, 24, 180), Object.assign(num('W', 'First width', 36, 20, 72), { only: 'rect oval' }),
        opt('shape2', 'Second table', 'round', [['rect', 'Rectangle'], ['oval', 'Oval'], ['round', 'Round']]), num('L2', 'Second length or diameter', 60, 24, 180), num('W2', 'Second width', 42, 20, 72)],
      calc(v) {
        const A = about(v.shape, v.L, v.W), B = about(v.shape2, v.L2, v.W2), d = B.n - A.n, pct = Math.round((B.area / A.area - 1) * 100);
        const dl = B.room.L - A.room.L, dw = B.room.W - A.room.W, side = (x, w) => `${ft(Math.abs(x))} ${x > 0 ? w[0] : w[1]}`, same = Math.abs(dl) < .5 && Math.abs(dw) < .5;
        const room = same ? 'needs the same room' : 'needs a room ' + [Math.abs(dl) >= .5 && side(dl, ['longer', 'shorter']), Math.abs(dw) >= .5 && side(dw, ['wider', 'narrower'])].filter(Boolean).join(dl * dw < 0 ? ' but ' : ' and ');
        return { say: `The second table ${d ? `seats ${more(d)}` : 'seats the same number'} and ${room}.`,
          stats: [['Seats', `${A.n} and ${B.n}`, 'First and second, 24 in each'], ['Table top', `${n1(A.area)} and ${n1(B.area)}`, `sq ft. The second is ${pct === 0 ? 'the same' : Math.abs(pct) + '% ' + (pct > 0 ? 'bigger' : 'smaller')}`], ['Reach to the middle', `${n1(A.reach)} and ${n1(B.reach)} in`, `Rooms: ${ft(A.room.L)} × ${ft(A.room.W)} and ${ft(B.room.L)} × ${ft(B.room.W)}`]],
          plan: views(A, B, label(A), label(B)) };
      },
      about, name, views,
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else {
    (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['compare', make]);
    // a round second table has no width to fill in
    root.document.querySelectorAll('[data-tool="compare"]').forEach((el) => {
      const w = el.querySelector('[data-k="W2"]'), set = el.querySelector('fieldset[data-k="shape2"]'), hide = () => { const b = set.querySelector('[aria-pressed="true"]'); w.closest('.field').hidden = b && b.dataset.v === 'round'; };
      hide(); set.addEventListener('click', () => setTimeout(hide));
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
