/* Everyday table calculators: pool, ping pong, desk, dining, banquet, coffee, round, tablecloth, rug, dining room.
   Loaded by build.js (first result is in the HTML) and by the browser (updates as you type). All math in inches. */
(function (root) {
  const ft = (i) => { i = Math.round(i); const f = Math.floor(i / 12), r = i % 12; return f ? f + ' ft' + (r ? ' ' + r + ' in' : '') : r + ' in'; };
  const half = (n) => Math.round(n * 2) / 2;
  const up6 = (n) => Math.ceil(n / 6) * 6;
  const cm = (i) => Math.round(i * 2.54) + ' cm';

  const POOL = { 7: { name: '7 ft', L: 76, W: 38 }, 8: { name: '8 ft', L: 88, W: 44 }, 85: { name: 'Pro 8 ft', L: 92, W: 46 }, 9: { name: '9 ft', L: 100, W: 50 } };
  const CUES = [58, 52, 48];
  /** Smallest room for a level stroke from every rail: playing surface plus one cue on each side. */
  const poolRoom = (size, cue, extra = 0) => ({ L: POOL[size].L + 2 * (cue + extra), W: POOL[size].W + 2 * (cue + extra) });
  const PONG = { L: 108, W: 60, H: 30 };
  const PONG_ROOM = { tight: { L: 228, W: 132 }, comfortable: { L: 336, W: 162 }, match: { L: 551, W: 276 } };
  /** Elbow height as a share of standing height, US Army survey means (3,982 people), plus 1 in for shoes. */
  const desk = (h) => ({ sit: half(h * 0.376 + 1), stand: half(h * 0.612 + 1), seat: half(h * 0.243 + 1) });
  /** Dining: two people per place along the sides, one at each end, 12 in of table kept for each end seat. */
  const diningLength = (n, sp) => Math.max(1, Math.ceil((n - 2) / 2)) * sp + 24;
  const diningSeats = (L, sp) => L < 24 + sp ? 2 : 2 * Math.floor((L - 24) / sp) + 2;
  const roundSeats = (d, sp) => Math.floor((Math.PI * d) / sp + 0.15);
  const roundFor = (n, sp) => { let d = 36; while (roundSeats(d, sp) < n) d += 6; return d; };
  const EVENT = { r6: { name: '6 ft rectangle', L: 72, W: 30, seats: 6, max: 8 }, r8: { name: '8 ft rectangle', L: 96, W: 30, seats: 8, max: 10 }, o60: { name: '60 in round', D: 60, seats: 8, max: 8 }, o72: { name: '72 in round', D: 72, seats: 10, max: 10 } };
  /** Floor per table with 60 in between table edges on the seated sides and 36 in at unseated ends. */
  const eventArea = (t) => t.D ? ((t.D + 60) ** 2) / 144 : ((t.L + 36) * (t.W + 60)) / 144;
  const CLOTH = { rect: [[52, 70], [60, 84], [60, 102], [60, 120], [60, 144], [90, 132], [90, 156]], round: [60, 70, 90, 108, 120, 132] };
  const miss = (got, want) => got < want ? 2 * (want - got) : got - want; // a short cloth looks worse than a long one
  function cloth(shape, L, W, drop) {
    if (shape === 'round') {
      const want = L + 2 * drop, best = CLOTH.round.filter((d) => d > L).sort((a, b) => miss(a, want) - miss(b, want))[0];
      return { want: [want], best: best ? [best] : null, drops: best ? [(best - L) / 2] : null };
    }
    const want = [W + 2 * drop, L + 2 * drop], off = (c) => miss(c[0], want[0]) + miss(c[1], want[1]);
    const best = CLOTH.rect.filter((c) => c[0] > W && c[1] > L).sort((a, b) => off(a) - off(b))[0];
    return { want, best: best || null, drops: best ? [(best[0] - W) / 2, (best[1] - L) / 2] : null };
  }
  const RUGS = [[60, 96], [72, 108], [96, 120], [108, 144], [120, 168], [144, 180]], ROUND_RUGS = [72, 96, 108, 120, 144];
  function rug(shape, L, W, extra) {
    if (shape === 'round') { const min = L + 2 * extra; return { min: [min], best: ROUND_RUGS.filter((d) => d >= min - 1).slice(0, 1) }; }
    const min = [W + 2 * extra, L + 2 * extra];
    return { min, best: RUGS.find((r) => r[0] >= min[0] - 1 && r[1] >= min[1] - 1) || null };
  }
  /** Largest dining table a room allows, in 6 in steps. Null when no 36 in wide, 48 in long table fits. */
  function diningRoom(L, W, clear, side) {
    if (W > L) [L, W] = [W, L];
    const w = Math.min(44, W - 2 * clear - side), l = Math.min(180, Math.floor((L - 2 * clear) / 6) * 6);
    return w < 30 || l < 48 ? null : { L: l, W: Math.min(w, l < 84 ? 40 : 44), seats: diningSeats(l, 24) };
  }

  /** To-scale plan of a table in a room. */
  function plan(room, table, label) {
    const k = 560 / Math.max(room.L, room.W * 1.4), w = room.L * k, h = room.W * k, n = (x) => x.toFixed(1), over = table.L > room.L || table.W > room.W;
    const tl = table.L * k, tw = table.W * k, x = 40 + (w - tl) / 2, y = 34 + (h - tw) / 2;
    const top = table.round ? `<circle cx="${n(40 + w / 2)}" cy="${n(34 + h / 2)}" r="${n(tl / 2)}" fill="#b48a63" stroke="#8a6240"/>` : `<rect x="${n(x)}" y="${n(y)}" width="${n(tl)}" height="${n(tw)}" fill="#b48a63" stroke="#8a6240"/>`;
    return `<div class="plan sz-plan"><svg viewBox="0 0 ${n(w + 80)} ${n(h + 68)}" role="img" aria-label="${label}: room ${ft(room.L)} by ${ft(room.W)}, table ${ft(table.L)}${table.round ? ' round' : ' by ' + ft(table.W)}"><rect x="40" y="34" width="${n(w)}" height="${n(h)}" fill="#fff" stroke="${over ? '#8a3a1e' : '#222'}" stroke-width="2"/>${top}<text x="${n(40 + w / 2)}" y="22" text-anchor="middle" font-size="12">${ft(room.L)}</text><text x="${n(40 + w / 2)}" y="${n(h + 58)}" text-anchor="middle" font-size="12">${label}</text><text x="24" y="${n(34 + h / 2)}" text-anchor="middle" font-size="12" transform="rotate(-90 24 ${n(34 + h / 2)})">${ft(room.W)}</text></svg></div>`;
  }
  const num = (k, label, value, min, max, unit = 'in') => ({ k, label, value, min, max, unit });
  const opt = (k, label, value, items) => ({ k, label, value, items });
  const fits = (room, need) => Math.max(room.L, room.W) >= need.L && Math.min(room.L, room.W) >= need.W;
  const feet = (v) => ({ L: Math.max(v.rl, v.rw) * 12, W: Math.min(v.rl, v.rw) * 12 });

  const TOOLS = {
    pool: {
      title: 'Will it fit?', fields: [opt('size', 'Table', '8', [['7', '7 ft'], ['8', '8 ft'], ['85', 'Pro 8'], ['9', '9 ft']]), opt('cue', 'Cue length', '58', [['58', '58 in'], ['52', '52 in'], ['48', '48 in']]), num('rl', 'Room length', 18, 8, 60, 'ft'), num('rw', 'Room width', 14, 8, 60, 'ft')],
      calc(v) {
        const need = poolRoom(v.size, +v.cue), easy = poolRoom(v.size, +v.cue, 6), room = feet(v), t = POOL[v.size];
        const cue = CUES.find((c) => fits(room, poolRoom(v.size, c)));
        const say = fits(room, easy) ? `Yes. A ${t.name} table fits with room for a full backswing.` : fits(room, need) ? `Yes, but it is snug. A ${v.cue} in cue just clears, with little room for backswing.` : cue ? `Not with a ${v.cue} in cue. A ${cue} in cue would clear every wall.` : `No. Some shots would hit the wall even with a 48 in cue. Try a smaller table.`;
        return { say, bad: !fits(room, need), stats: [['Smallest room', `${ft(need.L)} × ${ft(need.W)}`, 'Playing surface plus one cue each side'], ['Comfortable room', `${ft(easy.L)} × ${ft(easy.W)}`, 'Adds 6 in of backswing each side'], ['Playing surface', `${t.L} × ${t.W} in`, 'Inside the rails']], plan: plan(room, t, 'Playing surface in your room') };
      } },
    pong: {
      title: 'Will it fit?', fields: [num('rl', 'Room length', 22, 9, 80, 'ft'), num('rw', 'Room width', 13, 5, 50, 'ft')],
      calc(v) {
        const room = feet(v), f = (r) => fits(room, r), behind = (room.L - PONG.L) / 2, beside = (room.W - PONG.W) / 2;
        const say = f(PONG_ROOM.comfortable) ? 'Yes. There is room to step back and play properly.' : f(PONG_ROOM.tight) ? 'Yes, for casual games. Hard players will want more room behind the table.' : behind < 36 || beside < 24 ? 'Not for a full game. Look at a mid-size table, or fold one half up and play solo.' : 'Barely. Expect to bump walls on longer rallies.';
        return { say, bad: !f(PONG_ROOM.tight), stats: [['Behind each end', behind > 0 ? ft(behind) : 'None', '5 ft or more is best'], ['Beside each edge', beside > 0 ? ft(beside) : 'None', '3 ft or more is best'], ['Table', '9 × 5 ft', '30 in high']], plan: plan(room, PONG, 'Table in your room') };
      } },
    desk: {
      title: 'Your desk height', fields: [num('hf', 'Your height, feet', 5, 4, 7, 'ft'), num('hi', 'and inches', 8, 0, 11, 'in')],
      calc(v) {
        const d = desk(v.hf * 12 + v.hi), gap = half(29 - d.sit);
        const say = gap > 0.5 ? `A standard 29 in desk is about ${gap} in too high for you. Raise the chair and add a footrest, or lower the desk.` : gap < -0.5 ? `A standard 29 in desk is about ${-gap} in low for you. Raise it on risers or pick an adjustable desk.` : 'A standard 29 in desk is close to right for you.';
        return { say, stats: [['Sitting', `${d.sit} in`, cm(d.sit) + ', at your elbow'], ['Standing', `${d.stand} in`, cm(d.stand) + ', at your elbow'], ['Chair seat', `${d.seat} in`, cm(d.seat) + ', feet flat']] };
      } },
    dining: {
      title: 'Size it by people', fields: [num('n', 'People', 6, 2, 16, ''), opt('shape', 'Shape', 'rect', [['rect', 'Rectangle'], ['round', 'Round']]), opt('sp', 'Space each', '24', [['24', '24 in'], ['28', '28 in']])],
      calc(v) {
        const sp = +v.sp, round = v.shape === 'round', L = round ? roundFor(v.n, sp) : diningLength(v.n, sp), W = round ? L : L < 84 ? 38 : 42, room = { L: L + 72, W: W + 72 };
        return { say: round && v.n > 8 ? 'A round this big is hard to reach across. A rectangle will feel closer.' : `${round ? 'A ' + L + ' in round' : 'A ' + ft(L) + ' table'} seats ${v.n}${sp > 24 ? ' with elbow room' : ''}.`, stats: [[round ? 'Diameter' : 'Length', ft(L), L + ' in, ' + cm(L)], round ? ['Height', '28 to 30 in', 'Standard dining height'] : ['Width', '36 to ' + (L < 84 ? 40 : 44) + ' in', 'Height 28 to 30 in'], ['Smallest room', `${ft(room.L)} × ${ft(room.W)}`, '36 in clear all around']], plan: plan(room, { L, W, round }, 'Table with 36 in clear') };
      } },
    event: {
      title: 'How many tables?', fields: [num('n', 'Guests', 80, 2, 1000, ''), opt('t', 'Table', 'o60', [['r6', '6 ft'], ['r8', '8 ft'], ['o60', '60 in round'], ['o72', '72 in round']])],
      calc(v) {
        const t = EVENT[v.t], q = Math.ceil(v.n / t.seats), area = Math.ceil((q * eventArea(t)) / 10) * 10;
        return { say: `${q} ${t.name} table${q > 1 ? 's' : ''} seat ${v.n} guests at ${t.seats} each.`, stats: [['Tables', String(q), t.max > t.seats ? `${Math.ceil(v.n / t.max)} if you squeeze ${t.max} at each` : `${t.seats} at each`], ['Chairs', String(v.n), 'Plus a few spares'], ['Seating floor', area.toLocaleString('en-US') + ' sq ft', 'Before stage, buffet or dance floor']] };
      } },
    coffee: {
      title: 'Match it to your sofa', fields: [num('s', 'Sofa length', 84, 40, 160), num('h', 'Seat height', 18, 12, 26)],
      calc(v) {
        const hi = Math.round((v.s * 2) / 3), lo = Math.round(v.s / 2);
        return { say: `Look for a table ${lo} to ${hi} in long and ${v.h - 2} to ${v.h} in high.`, stats: [['Length', `${lo} to ${hi} in`, 'Half to two-thirds of the sofa'], ['Height', `${v.h - 2} to ${v.h} in`, 'Level with the seat or just under'], ['Gap to sofa', '14 to 18 in', 'Close enough to reach']] };
      } },
    round: {
      title: 'Find the diameter', fields: [num('n', 'People', 6, 2, 14, ''), opt('sp', 'Space each', '24', [['24', '24 in dining'], ['30', '30 in work'], ['36', '36 in roomy']])],
      calc(v) {
        const d = roundFor(v.n, +v.sp), room = { L: d + 72, W: d + 72 };
        return { say: d > 72 ? `It takes ${ft(d)}, so the center is out of reach. Consider an oval or rectangle.` : `A ${d} in round seats ${v.n}.`, stats: [['Diameter', d + ' in', ft(d) + ', ' + cm(d)], ['Each person gets', Math.floor((Math.PI * d) / v.n) + ' in', 'Measured along the edge'], ['Smallest room', `${ft(room.L)} square`, '36 in clear all around']], plan: plan(room, { L: d, W: d, round: true }, 'Table with 36 in clear') };
      } },
    cloth: {
      title: 'Find the right cloth', fields: [opt('shape', 'Shape', 'rect', [['rect', 'Rectangle'], ['round', 'Round']]), num('L', 'Length or diameter', 72, 24, 160), Object.assign(num('W', 'Width', 36, 20, 72), { only: 'rect' }), opt('drop', 'Hang', '10', [['10', 'Casual 10 in'], ['15', 'Lap 15 in'], ['30', 'To the floor']])],
      calc(v) {
        const c = cloth(v.shape, v.L, v.W, +v.drop), best = c.best && (c.best.length === 1 ? c.best[0] + ' in round' : c.best.join(' × ') + ' in');
        const hang = c.drops && [...new Set(c.drops)].map((d) => d + ' in').join(' and ');
        return { say: best ? `The closest standard cloth is ${best}. It hangs ${hang}${Math.max(...c.drops) > 30 ? ', so it would drag. Hem it or order the exact size' : ''}.` : 'No common standard cloth covers this table. Use two cloths or order one cut to size.', bad: !best, stats: [['Exact size', c.want.length === 1 ? c.want[0] + ' in round' : c.want.join(' × ') + ' in', 'Table plus the hang on every side'], ['Closest standard', best || 'None', best ? 'Sold widely' : 'Custom order'], ['Real hang', hang || 'None', c.drops && c.drops.length > 1 ? 'Sides, then ends' : 'All around']] };
      } },
    rug: {
      title: 'Find the rug size', fields: [opt('shape', 'Shape', 'rect', [['rect', 'Rectangle'], ['round', 'Round']]), num('L', 'Table length or diameter', 72, 24, 160), Object.assign(num('W', 'Table width', 38, 20, 72), { only: 'rect' }), opt('x', 'Past the edge', '24', [['24', '24 in'], ['30', '30 in']])],
      calc(v) {
        const r = rug(v.shape, v.L, v.W, +v.x), rd = v.shape === 'round', b = r.best && r.best.length ? r.best : null, name = b && (rd ? b[0] / 12 + ' ft round' : b[0] / 12 + ' × ' + b[1] / 12 + ' ft');
        const out = { say: b ? `Buy ${rd && b[0] === 96 ? 'an' : name.startsWith('8') ? 'an' : 'a'} ${name} rug. Chairs stay on it when they slide back.` : 'This table needs a custom rug, or no rug at all.', bad: !b, stats: [['Smallest rug', rd ? ft(r.min[0]) + ' round' : `${ft(r.min[0])} × ${ft(r.min[1])}`, `Table plus ${v.x} in on every side`], ['Standard size', name || 'None', b ? 'Next size up that works' : 'Custom order']] };
        out.stats.push(['Room for it', b ? (rd ? ft(b[0] + 24) + ' square' : `${ft(b[0] + 24)} × ${ft(b[1] + 24)}`) : 'Measure first', 'Leaves 12 in of floor showing']);
        if (b) out.plan = plan({ L: rd ? b[0] : b[1], W: b[0] }, { L: v.L, W: rd ? v.L : v.W, round: rd }, 'Table on the rug');
        return out;
      } },
    droom: {
      title: 'What fits your room?', fields: [num('rl', 'Room length', 14, 7, 40, 'ft'), num('rw', 'Room width', 12, 7, 40, 'ft'), opt('c', 'Behind chairs', '36', [['36', '36 in'], ['44', '44 in to walk past']]), opt('s', 'Sideboard', '0', [['0', 'None'], ['18', 'Yes, 18 in deep']])],
      calc(v) {
        const room = feet(v), t = diningRoom(room.L, room.W, +v.c, +v.s);
        if (!t) return { say: 'A full table is too tight here. Try a small round, or push one side against a wall or bench.', bad: true, stats: [['Largest table', 'None', 'With this much space around it'], ['Try', '36 in round', 'Seats up to 4'], ['Needs', '9 ft square', '36 in clear all around']] };
        return { say: `The room takes a table up to ${ft(t.L)} long, which seats ${t.seats}.`, stats: [['Largest table', `${ft(t.L)} × ${t.W} in`, t.L >= 180 ? 'We stop at 15 ft' : 'Rounded down to 6 in'], ['Seats', String(t.seats), 'At 24 in each'], ['Behind chairs', v.c + ' in', 'Table edge to wall or sideboard']], plan: plan(room, t, 'Largest table in your room') };
      } },
  };
  const defaults = (id) => Object.fromEntries(TOOLS[id].fields.map((f) => [f.k, f.value]));
  function results(id, v) {
    const r = TOOLS[id].calc(v);
    return `<p class="${r.bad ? 'warn' : 'summary'}">${r.say}</p><div class="result sz-result">${r.stats.map(([a, b, c]) => `<div class="stat"><span>${a}</span><b>${b}</b><span>${c}</span></div>`).join('')}</div>${r.plan || ''}`;
  }
  function widget(id) {
    const t = TOOLS[id];
    const f = t.fields.map((x) => x.items
      ? `<fieldset data-k="${x.k}"><legend>${x.label}</legend><div class="opts-row">${x.items.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${v === x.value}">${l}</button>`).join('')}</div></fieldset>`
      : `<div class="field"${x.only ? ` data-only="${x.only}"` : ''}><label for="sz-${id}-${x.k}">${x.label}${x.unit ? ` <span>${x.unit}</span>` : ''}</label><input type="number" inputmode="decimal" id="sz-${id}-${x.k}" data-k="${x.k}" value="${x.value}" min="${x.min}" max="${x.max}"></div>`).join('');
    return `<section class="sizer" data-tool="${id}" aria-label="${t.title}"><div class="controls"><h2>${t.title}</h2>${f}</div><div class="output" aria-live="polite">${results(id, defaults(id))}</div></section>`;
  }
  const api = { ft, POOL, PONG, PONG_ROOM, EVENT, poolRoom, desk, diningLength, diningSeats, roundSeats, roundFor, eventArea, cloth, rug, diningRoom, TOOLS, defaults, results, widget };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.TABLESIZER_SIZES = api;
  document.querySelectorAll('.sizer').forEach((el) => {
    const id = el.dataset.tool, v = defaults(id), out = el.querySelector('.output'); let timer;
    const draw = () => {
      el.querySelectorAll('[data-only]').forEach((x) => { x.hidden = x.dataset.only !== v.shape; });
      out.innerHTML = results(id, v);
      clearTimeout(timer); timer = setTimeout(() => root.tsTrack && root.tsTrack('sizer_used', { tool: id }), 1500);
    };
    TOOLS[id].fields.forEach((f) => {
      if (f.items) {
        const set = el.querySelector(`fieldset[data-k="${f.k}"]`);
        set.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; v[f.k] = b.dataset.v; set.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); draw(); });
        return;
      }
      const input = el.querySelector(`input[data-k="${f.k}"]`);
      const read = (final) => {
        const n = parseFloat(input.value), ok = Number.isFinite(n) && n >= f.min && n <= f.max;
        if (ok) v[f.k] = f.unit === '' ? Math.round(n) : n; else if (final) { v[f.k] = Number.isFinite(n) ? Math.min(f.max, Math.max(f.min, n)) : f.value; input.value = v[f.k]; } else return;
        draw();
      };
      input.addEventListener('input', () => read(false)); input.addEventListener('change', () => read(true));
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
