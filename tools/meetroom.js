(function (root) {
  const make = ({ ft, up6, num, opt }) => {
    const CLEAR = 48, CREDENZA = 20;
    // Same rules as the planner (calc.js): one seat at each end, 30, 36 or 42 in of edge each, lengths rounded up to 6 in.
    const width = (L) => L <= 72 ? 42 : L <= 120 ? 48 : L <= 192 ? 54 : L <= 264 ? 60 : 66;
    const table = (n, sp, round) => {
      if (round) { const d = Math.max(36, up6(n * sp / Math.PI)); return { L: d, W: d, round: true }; }
      const L = Math.max(48, up6(Math.max(1, Math.ceil((n - 2) / 2)) * sp));
      return { L, W: L < 60 ? 36 : width(L) };
    };
    const f1 = (x) => (Math.round(x * 10) / 10).toString();
    const chair = (x, y, deg) => `<g transform="rotate(${Math.round(deg)} ${f1(x)} ${f1(y)})"><rect x="${f1(x - 9)}" y="${f1(y + 1)}" width="18" height="17" rx="4" class="seat"/><path d="M${f1(x - 11)} ${f1(y + 6)}V${f1(y + 13)}Q${f1(x - 11)} ${f1(y + 21)} ${f1(x)} ${f1(y + 21)}T${f1(x + 11)} ${f1(y + 13)}V${f1(y + 6)}" fill="none" stroke="#56614d" stroke-width="2.5"/></g>`;
    function draw(t, n, empty, credenza, RL, RW, say) {
      // The room is drawn at its rounded size. The table sits CLEAR from the screen wall (or the credenza) and centered across.
      const x0 = (credenza ? CREDENZA : 0) + (RL - (credenza ? CREDENZA : 0) - t.L) / 2, y0 = (RW - t.W) / 2, cy = RW / 2, fs = Math.max(RL, 200) / 21, mx = fs * 2, my = fs * 2, c = [];
      if (t.round) {
        const seats = n + (empty ? 1 : 0), r = t.L / 2;
        for (let i = 0; i < seats; i++) { if (empty && i === 0) continue; const a = Math.PI + Math.PI * 2 * i / seats; c.push(chair(x0 + r + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3), a * 180 / Math.PI - 90)); }
      } else {
        const ends = empty ? 1 : 2, side = n - ends, top = Math.ceil(side / 2), bot = side - top;
        const row = (k, y, deg) => { for (let i = 0; i < k; i++) c.push(chair(x0 + t.L * (i + .5) / k, y, deg)); };
        row(top, y0 + 3, 180); row(bot, y0 + t.W - 3, 0);
        c.push(chair(x0 + t.L - 3, cy, -90)); if (!empty) c.push(chair(x0 + 3, cy, 90));
      }
      const T = (x, y, s, extra = '') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" style="font-size:${fs.toFixed(1)}px" ${extra}>${s}</text>`;
      const line = `fill="none" stroke="#252522" stroke-width="${(fs / 12).toFixed(1)}"`, tk = fs / 3, dx = x0 + t.L + (t.round ? 30 : 6), scr = Math.min(76, RW * .5);
      return `<div class="plan sz-plan"><svg viewBox="0 0 ${(RL + mx + fs * .6).toFixed(1)} ${(RW + my + fs * 2.2).toFixed(1)}" role="img" aria-label="${say}"><g transform="translate(${f1(mx)} ${f1(my)})">`
        + `<rect width="${RL}" height="${RW}" class="floor" stroke-width="${(fs / 3).toFixed(1)}"/>`
        // door in the far corner
        + `<path d="M${RL} ${RW - 40}V${RW - 4}" stroke="#fff" stroke-width="${(fs / 2.4).toFixed(1)}"/><path d="M${RL} ${RW - 4}H${RL - 36}A36 36 0 0 1 ${RL} ${RW - 40}" fill="none" stroke="#8b877d" stroke-width="${(fs / 12).toFixed(1)}"/>`
        + (credenza ? `<rect x="1" y="${(cy - Math.min(48, RW * .32)).toFixed(1)}" width="${CREDENZA - 1}" height="${(2 * Math.min(48, RW * .32)).toFixed(1)}" fill="#e6e3dc" stroke="#8b877d"/>` : '')
        + `<rect x="0" y="${(cy - scr / 2).toFixed(1)}" width="4" height="${scr.toFixed(1)}" class="screen"/>`
        + c.join('')
        + (t.round ? `<circle cx="${(x0 + t.L / 2).toFixed(1)}" cy="${cy}" r="${t.L / 2}" class="tbl"/>` : `<rect x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${t.L}" height="${t.W}" rx="2" class="tbl"/>`)
        + `<text x="${(x0 + t.L / 2).toFixed(1)}" y="${cy.toFixed(1)}" dy=".35em" text-anchor="middle" style="font-size:${Math.min(fs, t.L / 5).toFixed(1)}px;fill:#fff">${t.round ? t.L + ' in' : ft(t.L)}</text>`
        // the clear strip beside the table, marked in the free corner at the end of the table
        + `<path d="M${dx.toFixed(1)} 2V${y0.toFixed(1)}M${f1(dx - tk)} ${f1(y0)}h${f1(2 * tk)}" ${line}/><path d="M${(dx - tk).toFixed(1)} 2h${2 * tk}" ${line}/>`
        + '</g>' + T(mx + RL / 2, my - fs * .7, ft(RL)) + T(mx - fs * .7, my + cy, ft(RW), `transform="rotate(-90 ${f1(mx - fs * .7)} ${f1(my + cy)})"`)
        + T(mx + RL / 2, my + RW + fs * 1.5, `${Math.floor(y0)} in from table to side walls`)
        + `</svg></div>`;
    }
    return {
      title: 'Size the room',
      fields: [num('n', 'People', 10, 2, 22, ''), opt('type', 'Room', 'meeting', [['huddle', 'Huddle'], ['meeting', 'Meeting'], ['board', 'Boardroom']]), opt('sp', 'Space each', '36', [['30', '30 in'], ['36', '36 in'], ['42', '42 in']]), opt('end', 'Seat at the screen end', 'use', [['use', 'Use it'], ['skip', 'Leave it empty']])],
      size(v) {
        const over = v.type === 'huddle' && v.n > 6, round = v.type === 'huddle' && !over, empty = v.end === 'skip', cred = v.type === 'board';
        const t = table(v.n + (empty ? 1 : 0), +v.sp, round), L = t.L + 2 * CLEAR + (cred ? CREDENZA : 0), W = t.W + 2 * CLEAR;
        return { t, over, empty, cred, L, W, RL: Math.ceil(L / 12), RW: Math.ceil(W / 12) };
      },
      calc(v) {
        const r = this.size(v), { t, RL, RW } = r, area = RL * RW, name = { huddle: 'huddle room', meeting: 'meeting room', board: 'boardroom' }[v.type];
        const say = r.over ? `${v.n} people is past a huddle room. Plan a ${RL} × ${RW} ft meeting room instead.` : `A ${name} for ${v.n} needs about ${RL} × ${RW} ft.`;
        return { say, bad: r.over, stats: [['Room', `${RL} × ${RW} ft`, `48 in clear all around${r.cred ? ', plus a 20 in deep credenza' : ''}`], ['Table', t.round ? `${t.L} in round` : `${ft(t.L)} × ${t.W} in`, `${v.sp} in of edge each`], ['Floor area', `${area} sq ft`, `${Math.round(area / v.n)} sq ft per person`]], plan: draw(t, v.n, r.empty, r.cred, RL * 12, RW * 12, `${say} Floor plan with a ${t.round ? t.L + ' inch round table' : ft(t.L) + ' by ' + t.W + ' inch table'}, ${v.n} chairs and a screen on the short wall.`) };
      },
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['meetroom', make]);
})(typeof window !== 'undefined' ? window : globalThis);
