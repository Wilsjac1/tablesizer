/* Table by height: dining 30 in, counter 36 in, bar 42 in. Seats at 24 in each, or standing guests at 30 in round cocktail tops. */
(function (root) {
  const make = ({ ft, num, opt, diningLength, roundFor, spots }) => {
    const KIND = { 30: { name: 'dining height', seat: '17 to 19 in', s: 18, w: 'Dining chairs' }, 36: { name: 'counter height', seat: '24 to 26 in', s: 24, w: 'Counter stools' }, 42: { name: 'bar height', seat: '28 to 32 in', s: 30, w: 'Bar stools' } };
    const STAND = 4, TOP = 30, WOOD = '#8a6f5b', INK = '#252522', GRAY = '#8b877d';
    function size(n, shape) {
      if (shape === 'round') { const d = n <= 3 ? 30 : roundFor(n, 24); return { L: d, W: d, round: true }; }
      const L = diningLength(n, 24); return { L, W: L < 84 ? 36 : 42 };
    }
    const share = (n) => { const q = Math.ceil(n / STAND); return Array.from({ length: q }, (_, i) => Math.floor(n / q) + (i < n % q ? 1 : 0)); };
    const f = (v) => String(Math.round(v * 10) / 10);
    const line = (d, w, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linejoin="round"/>`;
    /** Adult 66 in tall seen from the front, for scale. */
    const person = (x, F) => `<circle cx="${f(x)}" cy="${f(F - 61)}" r="4.8" fill="${GRAY}"/><path d="M${f(x - 6)} ${f(F - 52)}H${f(x + 6)}L${f(x + 4.4)} ${f(F - 30)}L${f(x + 4)} ${f(F - 1)}H${f(x + 1)}L${f(x)} ${f(F - 26)}L${f(x - 1)} ${f(F - 1)}H${f(x - 4)}L${f(x - 4.4)} ${f(F - 30)}Z" fill="${GRAY}" stroke="${GRAY}" stroke-width="2.4" stroke-linejoin="round"/><path d="M${f(x - 7)} ${f(F - 51)}L${f(x - 9)} ${f(F - 29)}M${f(x + 7)} ${f(F - 51)}L${f(x + 9)} ${f(F - 29)}" fill="none" stroke="${GRAY}" stroke-width="3" stroke-linecap="round"/>`;
    /** Side view above, plan view below, same scale. g = guests at each table. */
    function draw(T, h, cocktail, g, label) {
      const H = +h, k = KIND[h], { L, W, round } = T, q = g.length, pitch = L + 58, inner = cocktail ? q * pitch : L + 82, wide = Math.max(inner, 110), fs = wide * .066;
      const x0 = fs * 3 + (wide - inner) / 2, WW = wide + fs * 6, F = 70, y1 = F + fs * .9, y2 = y1 + fs * 1.8, kk = fs * .28;
      const t = (x, y, s, a = 'middle') => `<text x="${f(x)}" y="${f(y)}" text-anchor="${a}" style="font-size:${f(fs)}px">${s}</text>`;
      const vd = (x, a, b) => line(`M${f(x)} ${f(a)}V${f(b)}M${f(x - kk)} ${f(a)}H${f(x + kk)}M${f(x - kk)} ${f(b)}H${f(x + kk)}`, fs / 14), hd = (a, b, y, s) => line(`M${f(a)} ${f(y)}H${f(b)}M${f(a)} ${f(y - kk)}V${f(y + kk)}M${f(b)} ${f(y - kk)}V${f(y + kk)}`, fs / 14) + t((a + b) / 2, y + fs * 1.2, s);
      const table = (x) => (round ? line(`M${f(x + L / 2)} ${f(F - H + 1)}V${F - 1}`, 3.4, WOOD) + line(`M${f(x + L * .24)} ${F - 1}H${f(x + L * .76)}`, 2, WOOD) : line(`M${f(x + 3)} ${f(F - H + 1)}V${F}M${f(x + L - 3)} ${f(F - H + 1)}V${F}`, 2.8, WOOD)) + `<rect x="${f(x)}" y="${F - H}" width="${f(L)}" height="1.8" class="tbl"/>`;
      const seat = (cx, back) => { const y = F - k.s, b = back ? `M${f(cx + back * 7.5)} ${y}L${f(cx + back * 9)} ${y - 15}` : ''; return line(`M${f(cx - 6.5)} ${y}L${f(cx - 7.5)} ${F}M${f(cx + 6.5)} ${y}L${f(cx + 7.5)} ${F}${k.s > 20 ? `M${f(cx - 7)} ${f(F - k.s * .36)}H${f(cx + 7)}` : ''}${b}`, 1.3) + `<rect x="${f(cx - 8.5)}" y="${y - 1}" width="17" height="2.6" rx="1" class="seat"/>`; };
      const dot = (x, y) => cocktail ? `<circle cx="${f(x)}" cy="${f(y)}" r="8.5" fill="${GRAY}"/>` : `<rect x="${f(x - 8.5)}" y="${f(y - 8.5)}" width="17" height="17" rx="6" class="seat"/>`;
      let s = line(`M${f(fs * .3)} ${F}H${f(WW - fs * .3)}`, fs / 10), end;
      if (cocktail) {
        const cy = y2 + 20 + L / 2;
        g.forEach((n, i) => {
          const x = x0 + i * pitch + 29, cx = x + L / 2;
          s += person(x - 10, F) + (n > 1 ? person(x + L + 10, F) : '') + table(x);
          for (let j = 0; j < n; j++) { const an = Math.PI * (1 + 2 * j / n); s += dot(cx + Math.cos(an) * (L / 2 + 6), cy + Math.sin(an) * (L / 2 + 6)); }
          s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(L / 2)}" class="tbl"/>`;
        });
        s += hd(x0 + 29, x0 + 29 + L, y1, L + ' in'); end = cy + L / 2 + 17;
        s += vd(x0 + 4, F - H, F) + t(x0 + 4 - fs * .5, F - H / 2 + fs * .35, H + ' in', 'end');
      } else {
        const n = g[0], x = x0 + 26, cy = y2 + 19 + W / 2, cx = x + L / 2, sides = [];
        let top = '', two = '';
        if (round) for (let j = 0; j < n; j++) { const an = Math.PI * (1 + 2 * j / n), dx = Math.cos(an), dy = Math.sin(an); top += dot(cx + dx * (L / 2 + 5), cy + dy * (L / 2 + 5)); if (dy > .3) sides.push(cx + dx * (L / 2 - 4)); }
        else { const m = (n - 2) / 2, a = spots(Math.ceil(m), x + 12, L - 24), b = spots(Math.floor(m), x + 12, L - 24); for (const c of a) { top += dot(c, cy + W / 2 + 5); sides.push(c); } for (const c of b) top += dot(c, cy - W / 2 - 5); top += dot(x - 5, cy) + dot(x + L + 5, cy); }
        two = seat(x - 5, -1) + (round && n % 2 ? '' : seat(x + L + 5, 1));
        const px = x + L + 41;
        s += two + table(x) + sides.map((c) => seat(c, 0)).join('') + person(px, F) + top + (round ? `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(L / 2)}" class="tbl"/>` : `<rect x="${f(x)}" y="${f(cy - W / 2)}" width="${f(L)}" height="${W}" rx="1" class="tbl"/>`);
        s += hd(x, x + L, y1, L + ' in'); end = cy + W / 2 + 17;
        s += vd(x0 + 2, F - H, F) + t(x0 + 2 - fs * .5, F - H / 2 + fs * .35, H + ' in', 'end') + vd(px + 14, F - k.s, F) + t(px + 14 + fs * .5, Math.min(F - k.s / 2 - fs * .2, F - fs * 1.35), 'Seat', 'start') + t(px + 14 + fs * .5, Math.min(F - k.s / 2 + fs * .9, F - fs * .3), k.s + ' in', 'start');
        if (!round) s += vd(px, cy - W / 2, cy + W / 2) + t(px + fs * .5, cy + fs * .35, W + ' in', 'start');
      }
      return `<div class="plan sz-plan"><svg viewBox="0 0 ${f(WW)} ${f(end + 2)}" style="max-width:520px" role="img" aria-label="${label}">${s}</svg></div>`;
    }
    return {
      title: 'Pick a height and size',
      fields: [num('n', 'People', 4, 2, 12, ''), opt('h', 'Table height', '36', [['30', 'Dining 30 in'], ['36', 'Counter 36 in'], ['42', 'Bar 42 in']]), opt('shape', 'How you use it', 'rect', [['rect', 'Seated, rectangle'], ['round', 'Seated, round'], ['stand', 'Standing, cocktail']]), opt('kid', 'Small children', 'no', [['no', 'No'], ['yes', 'Yes']])],
      calc(v) {
        const n = v.n, k = KIND[v.h], H = +v.h, kid = v.kid === 'yes';
        if (v.shape === 'stand') {
          const g = share(n), q = g.length, bad = H !== 42;
          const say = bad ? `A ${H} in table is low for standing guests. Cocktail tables for standing are 42 in high.` : `Set out ${q === 1 ? 'one cocktail table' : q + ' cocktail tables'}, ${TOP} in round, for ${n} standing guests.`;
          return { say, bad, stats: [['Tables', String(q), `${TOP} in round, up to ${STAND} at each`], ['Height', H + ' in', bad ? 'Choose 42 in for standing' : 'No stools needed'], ['Floor-length cloth', `${TOP + 2 * H} in round`, 'Top plus the height, twice']],
            plan: draw({ L: TOP, W: TOP, round: true }, v.h, true, g, `${q} round cocktail table${q > 1 ? 's' : ''} ${TOP} in across and ${H} in high with ${n} people standing`), q, L: TOP, W: TOP };
        }
        const T = size(n, v.shape), dims = T.round ? `${T.L} in round` : `${T.L} × ${T.W} in`, far = T.round && T.L > 72, tall = H > 30;
        const say = kid && tall ? `Go with dining height. Seats at a ${H} in table are hard for small children to climb and easy to fall from.` : far ? `It takes a ${dims}, too wide to reach across. Choose a rectangle.` : `A ${dims} ${k.name} table seats ${n}.`;
        return { say, bad: (kid && tall) || far, stats: [['Table', dims, `${H} in high, 24 in for each person`], ['Seat height', k.seat, k.w], ['Smallest room', `${ft(T.L + 72)} × ${ft(T.W + 72)}`, '36 in clear all around']],
          plan: draw(T, v.h, false, [n], `A ${dims} table ${H} in high with ${n} seats ${k.s} in high, beside an adult 5 ft 6 in tall`), q: 1, L: T.L, W: T.W };
      },
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['counter', make]);
})(typeof window !== 'undefined' ? window : globalThis);
