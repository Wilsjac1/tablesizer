(function (root) {
  const make = ({ ft, num, opt }) => {
    // sf: square feet of dining floor per seat, [tight, roomy]. t: tables as [seats, width along the row, depth], people face each other across the depth.
    // gap: clear space between tables in a row. row: table edge to table edge between rows, [least, best].
    const STYLE = {
      quick: { name: 'quick service', sf: [9, 11], t: { 2: [24, 24], 4: [48, 24], 6: [60, 30] }, gap: 18, row: [42, 54], say: ['24 × 24', '48 × 24', '60 × 30'] },
      casual: { name: 'casual', sf: [12, 15], t: { 2: [24, 30], 4: [48, 30], 6: [72, 30] }, gap: 24, row: [48, 60], say: ['24 × 30', '48 × 30', '72 × 30'] },
      fine: { name: 'fine dining', sf: [18, 20], t: { 2: [30, 30], 4: [42, 42], 6: [60, 60] }, gap: 30, row: [54, 66], say: ['30 × 30', '42 × 42', '60 round'] },
    };
    const MIX = { couples: [.5, .4, .1], even: [.3, .5, .2], groups: [.14, .5, .36] };
    const AISLE = 44, WALL = 30;
    const f1 = (x) => (Math.round(x * 10) / 10).toString();
    /** Whole tables that use up to `seats` seats in the wanted mix. */
    function tables(seats, mix) {
      const m = MIX[mix], six = Math.floor(seats * m[2] / 6 + .2), four = Math.floor((seats - six * 6) * (m[1] / (m[0] + m[1])) / 4 + .3), two = Math.max(0, Math.floor((seats - six * 6 - four * 4) / 2));
      return { 2: two, 4: four, 6: six, seats: two * 2 + four * 4 + six * 6 };
    }
    /** Real footprint in the row: fine dining fours and rounds have chairs at the sides too. */
    const wide = (S, k, st) => S.t[k][0] + (st === 'fine' && k > 2 ? 40 : 0);
    /** Put the tables in rows. Returns null when they do not fit at this row gap. */
    function rows(st, cnt, L, W, gapRow) {
      const S = STYLE[st], out = []; let list = [];
      for (const k of [6, 4, 2]) for (let i = 0; i < cnt[k]; i++) list.push(k);
      const X0 = WALL, X1 = L - AISLE; let y = WALL + 6, prev = 0;
      while (list.length) {
        const depth = S.t[list[0]][1]; let x = X0; const row = [];
        for (let i = 0; i < list.length;) { const k = list[i], w = wide(S, k, st); if (x + w <= X1) { row.push([k, x, w]); x += w + S.gap; list.splice(i, 1); } else { do i++; while (i < list.length && list[i] === k); } }
        if (!row.length || y + depth > W - WALL - 6) return null;
        const used = x - S.gap - X0, extra = row.length > 1 ? Math.min(30, (X1 - X0 - used) / (row.length - 1)) : 0;
        out.push({ y, depth, row: row.map(([k, a, w], i) => [k, a + i * extra + w / 2]) });
        y += depth + gapRow; prev = y - gapRow;
      }
      return { out, bottom: prev };
    }
    function solve(area, st, mix) {
      const S = STYLE[st], W = Math.sqrt(area * 144 / 1.4), L = W * 1.4, most = Math.floor(area / S.sf[1]);
      for (let s = most; s >= 2; s--) {
        const cnt = tables(s, mix); if (!cnt.seats) continue;
        if (!rows(st, cnt, L, W, S.row[0])) continue;
        let g = S.row[0]; while (g < S.row[1] && rows(st, cnt, L, W, g + 1)) g++;
        const r = rows(st, cnt, L, W, g), slack = Math.min(24, (W - WALL - 6 - r.bottom) / Math.max(1, r.out.length));
        r.out.forEach((o, i) => { o.y += slack * (i + .5); });
        return { cnt, L, W, gap: Math.floor(g + slack), rows: r.out, most, high: Math.floor(area / S.sf[0]) };
      }
      return null;
    }
    const chair = (x, y, deg) => `<rect x="${f1(x - 8.5)}" y="${f1(y - 8)}" width="17" height="16" rx="4.500" class="seat"${deg ? ` transform="rotate(${Math.round(deg)} ${f1(x)} ${f1(y)})"` : ''}/>`;
    function draw(r, st, say) {
      const S = STYLE[st], fs = Math.max(r.L / 21, 9), ox = fs * 2, oy = fs * 1.8, c = [], t = [];
      for (const o of r.rows) for (const [k, cx] of o.row) {
        const [w, d] = S.t[k], y = o.y + (o.depth - d) / 2, cy = y + d / 2;
        if (st === 'fine' && k === 6) { for (let i = 0; i < 6; i++) { const q = Math.PI * i / 3; c.push(chair(cx + Math.cos(q) * 37, cy + Math.sin(q) * 37, q * 180 / Math.PI + 90)); } t.push(`<circle cx="${f1(cx)}" cy="${f1(cy)}" r="30" class="tbl"/>`); continue; }
        if (st === 'fine' && k === 4) c.push(chair(cx, y - 7), chair(cx, y + d + 7), chair(cx - w / 2 - 7, cy, 90), chair(cx + w / 2 + 7, cy, 90));
        else for (let i = 0; i < k / 2; i++) { const x = cx - w / 2 + w * (i + .5) / (k / 2); c.push(chair(x, y - 7), chair(x, y + d + 7)); }
        t.push(`<rect x="${f1(cx - w / 2)}" y="${f1(y)}" width="${w}" height="${d}" rx="1.500" class="tbl"/>`);
      }
      const T = (x, y, s, e = '') => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" style="font-size:${f1(fs)}px" ${e}>${s}</text>`;
      return `<div class="plan sz-plan"><svg viewBox="0 0 ${f1(r.L + ox + fs * .4)} ${f1(r.W + oy + fs * 2.2)}" role="img" aria-label="${say}"><g transform="translate(${f1(ox)} ${f1(oy)})"><rect width="${f1(r.L)}" height="${f1(r.W)}" class="floor" stroke-width="${f1(fs / 3.5)}"/>`
        + `<rect x="${f1(r.L - AISLE + 4)}" y="${f1(fs / 5)}" width="${f1(AISLE - 4 - fs / 5)}" height="${f1(r.W - fs / 2.5)}" fill="#e9ece3"/><path d="M${f1(r.L)} ${f1(r.W - 44)}V${f1(r.W - 6)}" stroke="#fff" stroke-width="${f1(fs / 2.8)}"/>`
        + c.join('') + t.join('') + `</g>${T(ox + r.L / 2, oy - fs * .6, ft(r.L))}${T(ox - fs * .6, oy + r.W / 2, ft(r.W), `transform="rotate(-90 ${f1(ox - fs * .6)} ${f1(oy + r.W / 2)})"`)}${T(ox + r.L / 2, oy + r.W + fs * 1.5, `Shaded strip: ${AISLE} in main aisle`)}</svg></div>`;
    }
    return {
      title: 'Seat your dining room', STYLE, solve, tables, AISLE,
      fields: [num('a', 'Dining area only', 1200, 200, 4000, 'sq ft'), opt('st', 'Service', 'casual', [['quick', 'Quick'], ['casual', 'Casual'], ['fine', 'Fine dining']]), opt('mix', 'Mostly', 'even', [['couples', 'Couples'], ['even', 'A mix'], ['groups', 'Groups']])],
      calc(v) {
        const S = STYLE[v.st], r = solve(v.a, v.st, v.mix), c = r.cnt, n = c[2] + c[4] + c[6], code = Math.floor(v.a / 15);
        const parts = [[2, 'for two'], [4, 'for four'], [6, 'for six']].filter(([k]) => c[k]).map(([k, w]) => `${c[k]} ${w}`);
        const say = `About ${c.seats} seats at ${n} table${n > 1 ? 's' : ''}: ${parts.join(', ')}.${c.seats > code ? ` Many codes start at 15 sq ft each, or ${code} people here, so ask your fire marshal first.` : ''}`;
        return { say, stats: [['Seats', String(c.seats), `${f1(Math.round(v.a / c.seats * 10) / 10)} sq ft each`], r.rows.length > 1 ? ['Between rows', `${r.gap} in`, 'Table edge to table edge'] : ['Rows', '1', 'Too shallow for a second row'], ['Main aisle', `${AISLE} in`, 'Kept clear to the door']], plan: draw(r, v.st, `${say} Floor plan of a dining room ${ft(r.L)} by ${ft(r.W)}.`) };
      },
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['restaurant', make]);
})(typeof window !== 'undefined' ? window : globalThis);
