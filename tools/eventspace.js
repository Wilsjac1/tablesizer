(function (root) {
  const make = ({ ft, num, opt, EVENT }) => {
    const GAP = 60, END = 36, WALL = 48, AROUND = 72, HEAD = { L: 192, W: 30, seats: 8 }, STAGE = { L: 192, W: 240 }, QUEUE = 96, PER = 4.5;
    const f1 = (x) => (Math.round(x * 10) / 10).toString();
    /** Dance floor from 3 ft panels, as near to square as we can get, with 4.5 sq ft for each person dancing at once. */
    function floor(dancers) {
      if (!dancers) return null;
      const need = dancers * PER; let best = null;
      for (let a = 9; a <= 60; a += 3) for (const b of [a, a + 3]) if (a * b >= need && (!best || a * b < best[0] * best[1])) best = [a, b];
      return { L: best[0] * 12, W: best[1] * 12, area: best[0] * best[1], text: `${best[0]} × ${best[1]} ft` };
    }
    /** Everything that has to go in the room, then the smallest room that takes it with the tables around it. x runs away from the front wall. */
    function solve(v) {
      const t = EVENT[v.t], head = v.front === 'head' || v.front === 'both', stage = v.front === 'stage' || v.front === 'both';
      const guests = Math.max(0, v.n - (head ? HEAD.seats : 0)), q = Math.ceil(guests / t.seats), d = floor(v.dance === 'none' ? 0 : Math.ceil(v.n * (v.dance === 'half' ? .5 : 1 / 3)));
      const bl = v.food === 'buffet' ? Math.ceil(v.n / 50) : 0, bLen = bl * 96 + Math.max(0, bl - 1) * 24;
      const ways = t.D ? [[t.D, t.D, t.D + GAP, t.D + GAP]] : [[t.L, t.W, t.L + END, t.W + GAP], [t.W, t.L, t.W + GAP, t.L + END]]; // long tables may run either way
      // the front: stage and head table side by side, the dance floor in front of them
      const fw = (stage ? STAGE.W : 0) + (head ? HEAD.L : 0) + (stage && head ? 72 : 0), depth = Math.max(stage ? STAGE.L : 0, head ? WALL + HEAD.W : 0), dx = depth ? depth + (stage ? 36 : AROUND) : (d ? 36 : 0);
      const right = bl ? 36 + 30 + QUEUE : WALL; let best = null;
      for (const [tx, ty, px, py] of ways) for (let ny = 1; ny <= 40; ny++) for (let nx = 1; nx <= 40; nx++) {
        const W = Math.max(2 * WALL + (ny - 1) * py + ty, fw + 72, d ? d.W + 72 : 0, bl ? bLen + 72 : 0), L = Math.max(WALL + (nx - 1) * px + tx + right, d ? dx + d.L + AROUND + (bl ? 66 : 0) : 0, depth + AROUND);
        if (best && !best.long && L * W >= best.L * best.W) continue;
        const x1 = L - right - tx / 2, block = [];
        if (fw) block.push([0, (W - fw) / 2 - 36, depth + (d ? 0 : AROUND), fw + 72]);
        if (d) block.push([0, (W - d.W) / 2 - AROUND, dx + d.L + AROUND, d.W + 2 * AROUND]);
        const y0 = (W - (ny - 1) * py) / 2, spots = [];
        for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
          const x = x1 - i * px, y = y0 + j * py; if (x - tx / 2 < WALL - .1) continue;
          if (block.some((b) => x + tx / 2 > b[0] && x - tx / 2 < b[0] + b[2] && y + ty / 2 > b[1] && y - ty / 2 < b[1] + b[3])) continue;
          spots.push([x, y]);
        }
        if (spots.length < q) continue;
        const long = Math.max(L / W, W / L) > 2;
        if (best && (long && !best.long || (long === best.long && L * W >= best.L * best.W))) continue;
        // keep the tables nearest the front, drop spares from the back corners
        const mid = [d ? dx + d.L / 2 : 0, W / 2]; spots.sort((a, b) => Math.hypot(a[0] - mid[0], a[1] - mid[1]) - Math.hypot(b[0] - mid[0], b[1] - mid[1]));
        best = { L, W, long, turned: !t.D && tx < ty, tables: spots.slice(0, q) };
      }
      const RL = Math.ceil(best.L / 12), RW = Math.ceil(best.W / 12);
      return { ...best, L: RL * 12, W: RW * 12, RL, RW, area: Math.ceil(RL * RW / 10) * 10, q, t, d, head, stage, bl, bLen, fw, depth, dx, guests, right };
    }
    function draw(r, v, say) {
      const { t } = r, fs = Math.max(r.L, r.W / 1.35) / 21, m = fs * 1.9, cy = r.W / 2, out = [], ch = [], key = [], left = r.guests;
      const chair = (x, y, deg) => `<rect x="${f1(x - 9)}" y="${f1(y - 8)}" width="18" height="16" rx="5" class="seat"${deg ? ` transform="rotate(${Math.round(deg)} ${f1(x)} ${f1(y)})"` : ''}/>`;
      const tag = (x, y, dark) => { const c = 'ABCD'[key.length], s = Math.min(fs * 1.25, 60); return `<text x="${f1(x)}" y="${f1(y + s * .35)}" text-anchor="middle" style="font-size:${f1(s)}px${dark ? ';fill:#fff' : ''}">${c}</text>`; };
      const y0 = cy - r.fw / 2;
      if (r.stage) { out.push(`<rect x="2" y="${f1(y0)}" width="${STAGE.L}" height="${STAGE.W}" fill="#252522"/>` + tag(STAGE.L / 2, y0 + STAGE.W / 2, true)); key.push('Band stage, 16 × 20 ft'); }
      if (r.head) {
        const hy = y0 + (r.stage ? STAGE.W + 72 : 0); for (let i = 0; i < 8; i++) ch.push(chair(WALL - 7, hy + 24 * i + 12, 90));
        out.push(`<rect x="${WALL}" y="${f1(hy)}" width="${HEAD.W}" height="${HEAD.L}" rx="2" class="tbl"/>` + tag(WALL + HEAD.W + fs * .8, hy + HEAD.L / 2)); key.push('Head table, 16 ft long, seats 8');
      }
      if (r.d) { let p = ''; for (let a = 36; a < r.d.L; a += 36) p += `M${f1(r.dx + a)} ${f1(cy - r.d.W / 2)}v${r.d.W}`; for (let b = 36; b < r.d.W; b += 36) p += `M${f1(r.dx)} ${f1(cy - r.d.W / 2 + b)}h${r.d.L}`; out.push(`<rect x="${f1(r.dx)}" y="${f1(cy - r.d.W / 2)}" width="${r.d.L}" height="${r.d.W}" fill="#e9ece3" stroke="#56614d" stroke-width="${f1(fs / 12)}"/><path d="${p}" fill="none" stroke="#c9cfbf" stroke-width="${f1(fs / 24)}"/>` + tag(r.dx + r.d.L / 2, cy)); key.push(`Dance floor, ${r.d.text}`); }
      if (r.bl) { const bx = r.L - 36 - 30; for (let i = 0; i < r.bl; i++) out.push(`<rect x="${f1(bx)}" y="${f1(cy - r.bLen / 2 + i * 120)}" width="30" height="96" fill="#e6e3dc" stroke="#8b877d" stroke-width="2"/>`); out.push(tag(bx - fs * .9, cy - r.bLen / 2 + 48)); key.push(`Buffet, ${r.bl === 1 ? 'one 8 ft table' : r.bl + ' tables, 8 ft each'}`); }
      let sit = left;
      for (const [x, y] of r.tables) {
        const k = Math.min(t.seats, sit); sit -= k;
        if (t.D) { for (let i = 0; i < k; i++) { const a = Math.PI * 2 * i / t.seats; ch.push(chair(x + Math.cos(a) * (t.D / 2 + 7), y + Math.sin(a) * (t.D / 2 + 7), a * 180 / Math.PI + 90)); } out.push(`<circle cx="${f1(x)}" cy="${f1(y)}" r="${t.D / 2}" class="tbl"/>`); }
        else { const h = t.seats / 2, a = ch.length, b = out.length; for (let i = 0; i < k; i++) ch.push(chair(x - t.L / 2 + t.L * (Math.floor(i / 2) + .5) / h, y + (i % 2 ? 1 : -1) * (t.W / 2 + 7))); out.push(`<rect x="${f1(x - t.L / 2)}" y="${f1(y - t.W / 2)}" width="${t.L}" height="${t.W}" rx="2" class="tbl"/>`); if (r.turned) { const g = `<g transform="rotate(90 ${f1(x)} ${f1(y)})">`; ch.push(g + ch.splice(a).join('') + '</g>'); out.push(g + out.splice(b).join('') + '</g>'); } }
      }
      const T = (x, y, s, e = '') => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" style="font-size:${f1(fs)}px" ${e}>${s}</text>`;
      return `<div class="plan sz-plan"><svg viewBox="0 0 ${f1(r.L + m + fs * .3)} ${f1(r.W + m + fs * .3)}" role="img" aria-label="${say}"><g transform="translate(${f1(m)} ${f1(m)})"><rect width="${r.L}" height="${r.W}" class="floor" stroke-width="${f1(fs / 3.5)}"/>${ch.join('')}${out.join('')}</g>${T(m + r.L / 2, m - fs * .65, r.RL + ' ft')}${T(m - fs * .65, m + cy, r.RW + ' ft', `transform="rotate(-90 ${f1(m - fs * .65)} ${f1(m + cy)})"`)}</svg>${key.length ? `<p class="note">${key.map((k, i) => `<b>${'ABCD'[i]}</b> ${k}`).join('<br>')}</p>` : ''}</div>`;
    }
    return {
      title: 'Plan the floor', solve, floor,
      fields: [num('n', 'Guests', 100, 20, 400, ''), opt('t', 'Tables', 'o60', [['o60', '60 in round'], ['o72', '72 in round'], ['r8', '8 ft'], ['r6', '6 ft']]), opt('dance', 'Dancing at once', 'third', [['none', 'None'], ['third', 'A third'], ['half', 'Half']]), opt('food', 'Food', 'plated', [['plated', 'Served'], ['buffet', 'Buffet']]), opt('front', 'Up front', 'none', [['none', 'Nothing'], ['head', 'Head table'], ['stage', 'Band stage'], ['both', 'Both']])],
      calc(v) {
        const r = solve(v), area = r.area.toLocaleString('en-US');
        const say = `${v.n} guests need about ${area} sq ft, such as a ${r.RL} × ${r.RW} ft room.`;
        return { say, stats: [['Floor needed', `${area} sq ft`, `${Math.round(r.area / v.n)} sq ft per guest`], ['Guest tables', String(r.q), `${r.t.name}, up to ${r.t.seats} at each`], ['Dance floor', r.d ? r.d.text : 'None', r.d ? `${r.d.area} sq ft in 3 ft panels` : 'More room for tables']], plan: draw(r, v, `${say} Floor plan with ${r.q} guest tables.`) };
      },
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['eventspace', make]);
})(typeof window !== 'undefined' ? window : globalThis);
