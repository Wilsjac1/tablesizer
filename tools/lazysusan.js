/* Lazy Susan size: table width less the space each place setting needs on both sides. All inches. */
(function (root) {
  const SIZES = [12, 14, 16, 18, 20, 22, 24, 27, 30, 36, 42, 48];
  // Drawing helpers. Everything is drawn in inches from the top left corner; text is bigger on a phone so it stays readable.
  const r1 = (n) => String(Math.round(n * 10) / 10);
  const CSS = '<style>.sz-plan .sv text{font-size:calc(var(--u)*.043);stroke:#f5f4f0;stroke-width:.45em;stroke-linejoin:round;paint-order:stroke}.sz-plan .sv text.on{fill:#fff;stroke:none}.sz-plan .sv text.in{stroke:none}@media(min-width:600px){.sz-plan .sv text{font-size:calc(var(--u)*.029)}}</style>';
  const pic = (w, h, label, body) => `<div class="plan sz-plan"><svg class="sv" style="--u:${r1(w)}px" viewBox="0 0 ${r1(w)} ${r1(h)}" role="img" aria-label="${label}">${CSS}${body}</svg></div>`;
  const txt = (x, y, t, cls = '', anchor = 'middle') => `<text x="${r1(x)}" y="${r1(y)}" dy=".35em" text-anchor="${anchor}" class="${cls}">${t}</text>`;
  const hd = (x1, x2, y, t, f = 0) => { const m = (x1 + x2) / 2, g = f ? Math.min((x2 - x1) / 2, t.length * f * .27 + 1) : 0; return `<path d="M${r1(x1)} ${r1(y)}H${r1(m - g)}M${r1(m + g)} ${r1(y)}H${r1(x2)}M${r1(x1)} ${r1(y - 2.5)}v5M${r1(x2)} ${r1(y - 2.5)}v5" fill="none" stroke="#252522" stroke-width=".7"/>${txt(m, y, t)}`; };
  /** A dining chair from above. (x, y) is the middle of the table edge it serves; deg 0 sits below the table. */
  const chair = (x, y, deg) => `<g transform="rotate(${r1((deg + 360) % 360)} ${r1(x)} ${r1(y)})"><rect x="${r1(x - 9)}" y="${r1(y - 6)}" width="18" height="18" rx="4" class="seat"/><path d="M${r1(x - 9)} ${r1(y + 14)}Q${r1(x)} ${r1(y + 18)} ${r1(x + 9)} ${r1(y + 14)}" fill="none" stroke="#56614d" stroke-width="3" stroke-linecap="round"/></g>`;
  const row = (n, len) => Array.from({ length: n }, (_, i) => (len * (i + .5)) / n);
  /** W is the diameter, or the width of a rectangle. room is the bare table kept in front of each person. */
  function susan(W, room) {
    const max = Math.floor(W - 2 * room), size = SIZES.filter((s) => s <= max).pop() || 0, left = Math.round((W - size)) / 2;
    return { max: Math.max(0, max), size, left, far: size > 0 && left > 20 };
  }
  /** Round serving dishes, 10 in across, that stand in a ring on a turntable without overlapping. */
  const dishes = (d, dish = 10) => { const c = (d - dish) / 2; if (d < dish) return 0; if (c < dish / 2) return 1; return Math.floor(Math.PI / Math.asin(Math.min(1, dish / 2 / c)) + 1e-6); };
  const make = ({ num, opt, half, diningSeats, roundSeats }) => ({
    title: 'Find the turntable size',
    susan, dishes,
    fields: [opt('shape', 'Table shape', 'round', [['round', 'Round'], ['rect', 'Rectangle']]), num('L', 'Diameter or length', 60, 36, 144), Object.assign(num('W', 'Width of a rectangle', 42, 30, 60), { only: 'rect' }), num('n', 'People', 8, 2, 18, ''), opt('room', 'Space for plates', '15', [['15', 'Easy 15 in'], ['12', 'Snug 12 in']])],
    calc(v) {
      const rd = v.shape === 'round', L = rd ? half(v.L) : half(Math.max(v.L, v.W)), W = rd ? L : half(Math.min(v.L, v.W)), room = +v.room, r = susan(W, room), seats = rd ? roundSeats(L, 24) : diningSeats(L, 24), full = v.n > seats;
      const pair = !rd && r.size > 0 && L >= 84 && L >= 2 * (r.size + room) + 4, ring = dishes(r.size), size = r.far ? 0 : r.size;
      const tight = susan(W, 12), say = full ? `At 24 in each this table seats ${seats}, not ${v.n}.${size ? ` ${size === 18 ? 'An' : 'A'} ${size} in turntable suits it.` : ''}`
        : r.far ? `Common turntables stop at 48 in, which would sit ${half(r.left)} in from each person. Have one made, up to ${r.max} in.`
        : !size ? (room === 15 && tight.size ? `No turntable leaves 15 in for plates here. At 12 in, a ${tight.size} in one fits.` : 'This table is too narrow for a turntable and plates on both sides.')
        : `Use ${size === 18 ? 'an' : 'a'} ${size} in turntable${pair ? ', or two of them on a table this long' : ''}. Each person keeps ${half(r.left)} in for a plate and glass.`;
      const show = r.far ? r.max : size, stats = [['Turntable', show ? show + ' in' : 'None', r.far ? 'Made to order' : size ? `Rounded down, ${r.max} in is the limit` : `Only ${r.max} in is free`], ['Space for plates', `${half(show ? (W - show) / 2 : W / 2)} in`, show ? 'Table edge to turntable' : 'Edge to the middle'], ['Dishes it holds', String(show ? dishes(show) : 0), show >= 30 ? '10 in dishes around the rim, plus the middle' : dishes(show) === 1 ? 'One 10 in serving dish' : '10 in serving dishes, side by side']];
      // From above: chairs, 10 1/2 in plates 1 in from the edge, glasses, and the turntable with its dishes.
      const n = Math.min(v.n, seats), U = Math.max(L, 56) + 56, f = U * .043, X = (U - L) / 2, Y = f * 1.9 + 21, mid = X + L / 2, cy = Y + W / 2;
      const spots = []; // [x, y, deg] on the table edge
      if (rd) for (let i = 0; i < n; i++) { const t = (Math.PI * 2 * (i + .5)) / n; spots.push([mid + Math.cos(t) * L / 2, cy + Math.sin(t) * L / 2, t * 180 / Math.PI + 270]); }
      else { const ends = Math.min(2, Math.max(0, n - 2 * ((seats - 2) / 2))) || (n % 2), side = n - ends, near = Math.ceil(side / 2);
        for (const x of row(near, L - 24)) spots.push([X + 12 + x, Y + W, 0]);
        for (const x of row(side - near, L - 24)) spots.push([X + 12 + x, Y, 180]);
        if (ends) spots.push([X + L, cy, 270]); if (ends > 1) spots.push([X, cy, 90]); }
      const disc = (x, y, q, fill, s = '#8b877d', w = .6) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(q)}" fill="${fill}" stroke="${s}" stroke-width="${w}"/>`;
      const setting = ([x, y, deg]) => `<g transform="rotate(${r1((deg + 360) % 360)} ${r1(x)} ${r1(y)})">${disc(x, y - 6.25, 5.25, '#fff')}${disc(x, y - 6.25, 3.6, 'none', '#dedad1')}${disc(x + 6.8, y - 10.6, 1.4, '#e9ece3')}</g>`;
      const turn = (x) => { const q = show / 2, k = dishes(show), c = k > 1 ? q - 5.4 : 0; return disc(x, cy, q, '#e6e3dc', '#252522', .9) + Array.from({ length: k }, (_, i) => { const t = (Math.PI * 2 * (i + .5)) / k, dx = x + Math.cos(t) * c, dy = cy + Math.sin(t) * c; return disc(dx, dy, Math.min(5, q - 1), '#fff') + disc(dx, dy, Math.min(3.8, q - 2), i % 2 ? '#e9ece3' : '#56614d', '#8b877d', .4); }).join(''); };
      const top = rd ? `<circle cx="${r1(mid)}" cy="${r1(cy)}" r="${r1(L / 2)}" class="tbl"/>` : `<rect x="${r1(X)}" y="${r1(Y)}" width="${r1(L)}" height="${r1(W)}" rx="1.5" class="tbl"/>`;
      const px = Math.max(L * .27, room + show / 2), at = pair ? [X + px, X + L - px] : [mid], B = Y + W + 24, edge = at[0] - show / 2;
      // Two measures under the table: the turntable, and the table itself above.
      const dims = hd(X, X + L, f * .9, rd ? L + '″ table' : L + ' × ' + W + '″ table', f) + (show ? `<path d="M${r1(edge)} ${r1(cy)}V${r1(B)}M${r1(edge + show)} ${r1(cy)}V${r1(B)}" stroke="#252522" stroke-width=".5" stroke-dasharray="2 2"/>` + hd(edge, edge + show, B, show + '″', f) : '');
      const label = `${show ? `A ${show} inch turntable` : 'No turntable fits'} on a ${rd ? L + ' inch round table' : L + ' by ' + W + ' inch table'} set for ${n}, seen from above and drawn to scale`;
      return { say, bad: full || r.far || !size, stats, plan: pic(U, B + f * .9, label, spots.map((s) => chair(...s)).join('') + top + spots.map(setting).join('') + (show ? at.map(turn).join('') : '') + dims) };
    },
  });
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['lazysusan', make]);
})(typeof window !== 'undefined' ? window : globalThis);
