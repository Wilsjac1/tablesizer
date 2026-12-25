/* How many placemats fit on a table without overlapping. Mats sit at the table edge, 24 in or more from center to center. All inches. */
(function (root) {
  // w is along the edge, d is toward the middle; round mats have r
  const MATS = { r18: { name: '12 × 18 in', w: 18, d: 12 }, r20: { name: '14 × 20 in', w: 20, d: 14 }, s13: { name: '13 in square', w: 13, d: 13 }, c15: { name: '15 in round', w: 15, d: 15, r: 7.5 } };
  // Drawing helpers. Everything is drawn in inches from the top left corner; text is bigger on a phone so it stays readable.
  const r1 = (n) => String(Math.round(n * 10) / 10);
  const CSS = '<style>.sz-plan .sv text{font-size:calc(var(--u)*.043);stroke:#f5f4f0;stroke-width:.45em;stroke-linejoin:round;paint-order:stroke}.sz-plan .sv text.on{fill:#fff;stroke:none}.sz-plan .sv text.in{stroke:none}@media(min-width:600px){.sz-plan .sv text{font-size:calc(var(--u)*.029)}}</style>';
  const pic = (w, h, label, body) => `<div class="plan sz-plan"><svg class="sv" style="--u:${r1(w)}px" viewBox="0 0 ${r1(w)} ${r1(h)}" role="img" aria-label="${label}">${CSS}${body}</svg></div>`;
  const txt = (x, y, t, cls = '', anchor = 'middle') => `<text x="${r1(x)}" y="${r1(y)}" dy=".35em" text-anchor="${anchor}" class="${cls}">${t}</text>`;
  const hd = (x1, x2, y, t, f = 0) => { const m = (x1 + x2) / 2, g = f ? Math.min((x2 - x1) / 2, t.length * f * .27 + 1) : 0; return `<path d="M${r1(x1)} ${r1(y)}H${r1(m - g)}M${r1(m + g)} ${r1(y)}H${r1(x2)}M${r1(x1)} ${r1(y - 2.5)}v5M${r1(x2)} ${r1(y - 2.5)}v5" fill="none" stroke="#252522" stroke-width=".7"/>${txt(m, y, t)}`; };
  const PLACE = 24, down = (n) => Math.floor(n * 2 + 1e-6) / 2;
  function rect(L, W, m) {
    const sides = W >= 2 * m.d ? 2 : 1, fit = (len, cap) => Math.max(0, Math.min(cap, Math.floor((len - m.w) / PLACE + 1 + 1e-9)));
    const withEnds = W >= m.w && sides === 2 ? { side: fit(L - 2 * m.d, Math.floor((L - 24) / PLACE)), ends: 2 } : null, plain = { side: fit(L, Math.floor(L / PLACE)), ends: 0 };
    const count = (x) => x.side * sides + x.ends, best = withEnds && count(withEnds) >= count(plain) ? withEnds : plain;
    return { n: count(best), side: best.side, ends: best.ends, sides, between: best.side > 1 ? down((best.ends ? L - 24 : L) / best.side - m.w) : null, middle: Math.floor(!best.side ? L - 2 * m.d : W - sides * m.d) };
  }
  function round(D, m) {
    const R = D / 2, seats = Math.floor((Math.PI * D) / PLACE + .15);
    if (m.r) { const c = R - m.r, chord = (n) => 2 * c * Math.sin(Math.PI / n); let n = 2; while (n < seats && chord(n + 1) >= 2 * m.r - .25) n++; return { n, seats, at: c, between: Math.max(0, down(chord(n) - 2 * m.r)), middle: Math.max(0, Math.floor(2 * (R - 2 * m.r))) }; }
    // A straight mat sits with its outer corners on the table edge; its inner corners must stay inside its own slice.
    const out = Math.sqrt(R * R - m.w * m.w / 4), inn = out - m.d, gap = (n) => 2 * (inn * Math.sin(Math.PI / n) - m.w / 2 * Math.cos(Math.PI / n));
    let n = 2; while (n < seats && gap(n + 1) >= 0) n++;
    return { n, seats, at: out, between: Math.max(0, down(gap(n))), middle: Math.floor(2 * inn) };
  }
  const count = (shape, L, W, id) => shape === 'round' ? round(L, MATS[id]) : rect(L, W, MATS[id]);
  const make = ({ num, opt, spots }) => ({
    title: 'How many will fit?',
    count, MATS,
    fields: [opt('shape', 'Table shape', 'rect', [['rect', 'Rectangle'], ['round', 'Round']]), num('L', 'Length or diameter', 72, 36, 144), Object.assign(num('W', 'Width', 38, 24, 60), { only: 'rect' }), opt('mat', 'Placemat', 'r18', [['r18', '12 × 18'], ['r20', '14 × 20'], ['s13', '13 square'], ['c15', '15 round']])],
    calc(v) {
      const rd = v.shape === 'round', L = down(v.L), W = rd ? L : down(v.W), m = MATS[v.mat], r = count(v.shape, L, W, v.mat), one = !rd && r.sides === 1;
      const alt = rd && !m.r ? count('round', L, L, 'c15').n : 0, few = rd && r.n < r.seats;
      const say = one ? `Too narrow for two rows of these mats. ${r.n} fit along one side.` : `${r.n} placemats fit ${r.between === 0 ? 'edge to edge' : 'without overlapping'}.${few ? alt > r.n ? ` The table seats ${r.seats}, and 15 in round mats would fit ${alt}.` : ` The table seats ${r.seats}, so mats are the limit.` : ''}`;
      const stats = [['Place settings', String(r.n), one ? 'Along one side only' : m.name + (m.r || v.mat === 's13' ? '' : ' mats')], ['Between mats', r.between === null ? 'Plenty' : r.between + ' in', rd ? r.between ? 'At the closest point' : 'They just touch' : r.between === null ? 'One on each side' : 'Along the long sides'], ['Open middle', r.middle ? r.middle + ' in' : 'None', one ? 'Left behind the mats' : r.middle >= 10 ? 'For dishes and flowers' : 'Tight for serving dishes']];
      // From above: every mat with a 10 1/2 in plate, fork, knife and glass, drawn in its own frame and turned into place.
      const U = Math.max(L, 60) + 52, f = U * .043, X = (U - L) / 2, Y = f * 1.9 + 21, mid = X + L / 2, cy = Y + W / 2;
      const place = (x, y, deg) => { // (x, y) = middle of the mat's outer edge, table below that edge once turned
        const seat = `<rect x="${r1(x - 9)}" y="${r1(y + 1)}" width="18" height="13" rx="4" class="seat"/><path d="M${r1(x - 9)} ${r1(y + 16)}Q${r1(x)} ${r1(y + 20)} ${r1(x + 9)} ${r1(y + 16)}" fill="none" stroke="#56614d" stroke-width="3" stroke-linecap="round"/>`;
        const p = m.r ? y - m.r : y - Math.max(m.d / 2, 6.25), wide = m.w >= 18, off = wide ? 7.3 : 6.4;
        const mat = m.r ? `<circle cx="${r1(x)}" cy="${r1(y - m.r)}" r="${m.r}"/>` : `<rect x="${r1(x - m.w / 2)}" y="${r1(y - m.d)}" width="${m.w}" height="${m.d}" rx=".8"/>`;
        return [seat, `<g fill="#e9ece3" stroke="#56614d" stroke-width=".6">${mat}</g><g fill="none" stroke="#8b877d" stroke-width=".7" stroke-linecap="round"><path d="M${r1(x - off)} ${r1(p + 3.6)}V${r1(p - 3.4)}M${r1(x + off)} ${r1(p + 3.6)}V${r1(p - 3.4)}"/></g><circle cx="${r1(x)}" cy="${r1(p)}" r="5.25" fill="#fff" stroke="#8b877d" stroke-width=".5"/><circle cx="${r1(x)}" cy="${r1(p)}" r="3.6" fill="none" stroke="#dedad1" stroke-width=".5"/>`].map((g) => `<g transform="rotate(${r1((deg + 360) % 360)} ${r1(mid)} ${r1(cy)})">${g}</g>`); };
      let g = [];
      if (rd) for (let i = 0; i < r.n; i++) g.push(place(mid, cy + (m.r ? L / 2 : r.at), (360 * (i + (r.n % 2 ? 0 : .5))) / r.n));
      else {
        const inset = r.ends ? 12 : 0, xs = r.side ? spots(r.side, X + inset, L - 2 * inset) : [];
        // the far side is the near side turned half way round, so mirror its x to keep pairs facing
        for (const x of xs) { g.push(place(x, Y + W, 0)); if (r.sides === 2) g.push(place(x, Y + W, 180)); }
        if (r.ends) for (const deg of [90, 270]) g.push(place(mid, cy + L / 2, deg));
      }
      const top = rd ? `<circle cx="${r1(mid)}" cy="${r1(cy)}" r="${r1(L / 2)}" class="tbl"/>` : `<rect x="${r1(X)}" y="${r1(Y)}" width="${r1(L)}" height="${r1(W)}" rx="1.5" class="tbl"/>`;
      const room = r.middle >= f * 1.3 && !one ? txt(mid, cy, r.middle + (r.middle >= f * 6 || r.side ? '″ open' : '″'), 'on') : '';
      const label = `${r.n} place settings on ${m.name} mats, drawn to scale on a ${rd ? L + ' inch round table' : L + ' by ' + W + ' inch table'}`;
      return { say, bad: one, stats, plan: pic(U, Y + W + 23, label, g.map((x) => x[0]).join('') + top + g.map((x) => x[1]).join('') + room + hd(X, X + L, f * .9, rd ? L + '″ across' : L + ' × ' + W + '″', f)) };
    },
  });
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['placemat', make]);
})(typeof window !== 'undefined' ? window : globalThis);
