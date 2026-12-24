/* Table runner size: length from the table and the hang, width from the table width. All inches. */
(function (root) {
  const LENGTHS = [36, 54, 72, 90, 108, 120, 144];
  // Drawing helpers. Everything is drawn in inches from the top left corner; text is bigger on a phone so it stays readable.
  const r1 = (n) => String(Math.round(n * 10) / 10);
  const CSS = '<style>.sz-plan .sv text{font-size:calc(var(--u)*.043);stroke:#f5f4f0;stroke-width:.45em;stroke-linejoin:round;paint-order:stroke}.sz-plan .sv text.on{fill:#fff;stroke:none}.sz-plan .sv text.in{stroke:none}@media(min-width:600px){.sz-plan .sv text{font-size:calc(var(--u)*.029)}}</style>';
  const pic = (w, h, label, body) => `<div class="plan sz-plan"><svg class="sv" style="--u:${r1(w)}px" viewBox="0 0 ${r1(w)} ${r1(h)}" role="img" aria-label="${label}">${CSS}${body}</svg></div>`;
  const txt = (x, y, t, cls = '', anchor = 'middle') => `<text x="${r1(x)}" y="${r1(y)}" dy=".35em" text-anchor="${anchor}" class="${cls}">${t}</text>`;
  const hd = (x1, x2, y, t, f = 0) => { const m = (x1 + x2) / 2, g = f ? Math.min((x2 - x1) / 2, t.length * f * .27 + 1) : 0; return `<path d="M${r1(x1)} ${r1(y)}H${r1(m - g)}M${r1(m + g)} ${r1(y)}H${r1(x2)}M${r1(x1)} ${r1(y - 2.5)}v5M${r1(x2)} ${r1(y - 2.5)}v5" fill="none" stroke="#252522" stroke-width=".7"/>${txt(m, y, t)}`; };
  /** A dining chair from above. (x, y) is the middle of the table edge it serves; deg 0 sits below the table. */
  const chair = (x, y, deg) => `<g transform="rotate(${r1((deg + 360) % 360)} ${r1(x)} ${r1(y)})"><rect x="${r1(x - 9)}" y="${r1(y - 6)}" width="18" height="18" rx="4" class="seat"/><path d="M${r1(x - 9)} ${r1(y + 14)}Q${r1(x)} ${r1(y + 18)} ${r1(x + 9)} ${r1(y + 14)}" fill="none" stroke="#56614d" stroke-width="3" stroke-linecap="round"/></g>`;
  const row = (n, len) => Array.from({ length: n }, (_, i) => (len * (i + .5)) / n);
  /** Closest common length whose real hang is 4 to 12 in (or, for a runner that stops short, 3 to 12 in of bare table at each end). */
  function runner(L, W, hang) {
    const want = L + 2 * hang, drop = (s) => (s - L) / 2;
    const ok = LENGTHS.filter((s) => hang > 0 ? drop(s) >= 4 && drop(s) <= 12 : drop(s) <= -3 && drop(s) >= -12);
    const best = ok.sort((a, b) => Math.abs(a - want) - Math.abs(b - want) || b - a)[0] || null;
    const width = Math.min(18, Math.max(10, Math.round(W / 3)));
    return { want, best, drop: best ? drop(best) : hang, width, side: (W - width) / 2 };
  }
  const make = ({ num, opt, half, diningSeats, roundSeats }) => ({
    title: 'Find the runner size',
    runner,
    fields: [opt('shape', 'Table shape', 'rect', [['rect', 'Rectangle'], ['round', 'Round']]), num('L', 'Length or diameter', 72, 36, 160), Object.assign(num('W', 'Width', 36, 24, 60), { only: 'rect' }), opt('hang', 'At the ends', '6', [['6', 'Hang 6 in'], ['10', 'Hang 10 in'], ['-6', 'Stop short 6 in']])],
    calc(v) {
      const round = v.shape === 'round', L = half(v.L), W = round ? L : half(v.W), h = +v.hang, r = runner(L, W, h), len = r.best || r.want, d = r.drop, gap = half(Math.abs(d));
      const end = d > 0 ? `hangs ${gap} in at each end` : `stops ${gap} in short of each end`;
      const say = r.best ? `Look for a runner about ${r.width} × ${r.best} in. It ${end}.` : `No common length suits this table. Have one made ${r.want} in long${r.want > 72 ? ', or overlap two under a centerpiece' : ''}.`;
      const stats = [['Exact length', r.want + ' in', h > 0 ? `Table plus ${h} in at each end` : 'Table less 6 in at each end'], ['Closest common length', r.best ? r.best + ' in' : 'None', r.best ? (d > 0 ? `${gap} in of hang at each end` : `${gap} in of bare table at each end`) : 'Custom order'], ['Width', r.width + ' in', `Leaves ${half(r.side)} in on each side${round ? ', at the middle' : ''}`]];
      // Above: the table from the top with the runner laid flat. Below: the same table from the side, so the hang is real.
      const U = L + 80, f = U * .043, X = 40, Y = 20 + f * 1.8, w = r.width, over = Math.max(0, d), cut = Math.max(0, -d), R = X + L, mid = X + L / 2;
      const n = round ? Math.max(2, Math.floor(roundSeats(L, 24) / 2) * 2) : Math.max(1, (diningSeats(L, 24) - 2) / 2);
      const spots = round ? Array.from({ length: n }, (_, i) => (Math.PI * 2 * (i + .5)) / n) : row(n, L - 24).map((x) => X + 12 + x);
      const at = (t, q) => [mid + Math.cos(t) * q, Y + L / 2 + Math.sin(t) * q];
      const plate = (x, y) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="5.25" fill="#fff" stroke="#8b877d" stroke-width=".6"/><circle cx="${r1(x)}" cy="${r1(y)}" r="3.6" fill="none" stroke="#dedad1" stroke-width=".6"/>`;
      const seats = spots.map((t) => round ? chair(...at(t, L / 2), t * 180 / Math.PI + 270) : chair(t, Y, 180) + chair(t, Y + W, 0)).join('');
      const plates = spots.map((t) => round ? plate(...at(t, L / 2 - 6.25)) : plate(t, Y + 6.25) + plate(t, Y + W - 6.25)).join('');
      const top = round ? `<circle cx="${r1(mid)}" cy="${r1(Y + L / 2)}" r="${r1(L / 2)}" class="tbl"/>` : `<rect x="${X}" y="${r1(Y)}" width="${r1(L)}" height="${r1(W)}" rx="1.5" class="tbl"/>`;
      const y = Y + (W - w) / 2, ink = 'fill="none" stroke="#252522" stroke-width=".7"';
      const flap = (x) => over ? `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(over)}" height="${w}" fill="#f5f4f0" stroke="#56614d" stroke-width=".8" stroke-dasharray="2.5 2"/>` : '';
      const cover = `<rect x="${r1(X + cut)}" y="${r1(y)}" width="${r1(L - 2 * cut)}" height="${w}" fill="#e9ece3" stroke="#56614d" stroke-width=".8"/><path d="M${r1(X + cut + 2)} ${r1(y + 1.5)}V${r1(y + w - 1.5)}M${r1(R - cut - 2)} ${r1(y + 1.5)}V${r1(y + w - 1.5)}" stroke="#56614d" stroke-width=".5"/>`;
      const bx = X - over - 4, wide = round ? (L >= 48 ? txt(mid, Y + W / 2, w + '″ wide', 'in') : '') : `<path d="M${r1(bx)} ${r1(y)}V${r1(y + w)}M${r1(bx - 2)} ${r1(y)}h4M${r1(bx - 2)} ${r1(y + w)}h4" ${ink}/>${txt(bx - 3.5, Y + W / 2, w + '″', '', 'end')}`;
      const S = Y + W + 24 + f * .6, G = S + 30, leg = Math.min(8, L / 8);
      const base = round ? `<path d="M${r1(mid - 2.5)} ${r1(S + 1.8)}h5V${r1(G - 2)}H${r1(mid + 2.5 + L / 5)}V${r1(G)}H${r1(mid - 2.5 - L / 5)}V${r1(G - 2)}H${r1(mid - 2.5)}Z" class="tbl"/>` : `<path d="M${r1(X + leg)} ${r1(S + 1.8)}h3.2V${r1(G)}H${r1(X + leg + .6)}ZM${r1(R - leg - 3.2)} ${r1(S + 1.8)}h3.2L${r1(R - leg - .6)} ${r1(G)}H${r1(R - leg - 3.2)}Z" class="tbl"/>`;
      const drape = d > 0 ? `M${r1(X - .6)} ${r1(S + d)}V${r1(S - .6)}H${r1(R + .6)}V${r1(S + d)}` : `M${r1(X + cut)} ${r1(S - .6)}H${r1(R - cut)}`;
      const mark = d > 0 ? `<path d="M${r1(R + 5)} ${r1(S)}h5M${r1(R + 5)} ${r1(S + d)}h5M${r1(R + 7.5)} ${r1(S)}V${r1(S + d)}" ${ink}/>${txt(R + 13, S + d / 2, gap + '″', '', 'start')}` : `<path d="M${r1(R - cut)} ${r1(S - 6)}v4M${r1(R)} ${r1(S - 6)}v4M${r1(R - cut)} ${r1(S - 4)}H${r1(R)}" ${ink}/>${txt(R + 4, S - 4, gap + '″', '', 'start')}`;
      const side = `<path d="M6 ${r1(G)}H${r1(U - 6)}" stroke="#8b877d"/><rect x="${X}" y="${r1(S)}" width="${r1(L)}" height="1.8" class="tbl"/>${base}<path d="${drape}" fill="none" stroke="#56614d" stroke-width="1.8"/>${mark}`;
      const label = `Runner ${w} by ${len} inches on a ${round ? L + ' inch round table' : L + ' by ' + W + ' inch table'}, seen from above and from the side. It ${end}.`;
      return { say, bad: !r.best, stats, plan: pic(U, G + 3, label, seats + top + flap(X - over) + flap(R) + cover + plates + hd(X - over + cut, R + over - cut, f * .9, len + '″') + wide + side) };
    },
  });
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['runner', make]);
})(typeof window !== 'undefined' ? window : globalThis);
