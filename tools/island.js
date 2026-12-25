/* Kitchen island: stools, height, depth and open floor in; island size, overhang and aisles out. Clearances are the NKBA planning guidelines. */
(function (root) {
  const make = ({ ft, num, opt, feet }) => {
    const KNEE = { 30: 18, 36: 15, 42: 12 }, PLACE = 24, COOK = 42, END = 36, BACK = 32;
    const len = (n) => Math.max(48, n * PLACE);
    /** Try the island both ways round in the open floor. x runs along the island, y across it. */
    function place(L, D, room) {
      const go = (X, Y) => { const over = Y - D, cook = over >= 48 + 44 ? 48 : COOK, back = over - cook, end = (X - L) / 2; return { X, Y, cook, back, end, ok: back >= BACK && end >= END }; };
      const a = go(room.L, room.W), b = go(room.W, room.L);
      return a.ok || !b.ok ? a : b;
    }
    function draw(p, L, D, ov, n, label) {
      const cab = 25, bad = !p.ok, X = Math.max(p.X, L), over = (X - p.X) / 2, fs = (X + 20) * .0535, m = fs * .5, W = X + m * 2 + fs * 3.3, f = (v) => String(Math.round(v * 10) / 10);
      const rx = m + over, ry = m + cab, ix = m + (X - L) / 2, iy = ry + Math.min(p.cook, Math.max(0, p.Y - D)), bottom = Math.max(ry + p.Y, iy + D + (bad ? 14 : 0)), red = '#9b3324', ink = '#252522';
      const t = (x, y, s, a = 'middle', c = ink) => `<text x="${f(x)}" y="${f(y)}" text-anchor="${a}" style="font-size:${f(fs)}px" fill="${c}">${s}</text>`;
      const line = (d, c = ink) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(fs / 14)}"/>`, k = fs * .3;
      const vd = (y1, y2, s, c) => { const x = m + X + fs * .6; return line(`M${f(x)} ${f(y1)}V${f(y2)}M${f(x - k)} ${f(y1)}H${f(x + k)}M${f(x - k)} ${f(y2)}H${f(x + k)}`, c) + t(x + fs * .5, (y1 + y2) / 2 + fs * .35, s, 'start', c); };
      const hy = bottom + fs * .7, hd = (x1, x2, s, c) => line(`M${f(x1)} ${f(hy)}H${f(x2)}M${f(x1)} ${f(hy - k)}V${f(hy + k)}M${f(x2)} ${f(hy - k)}V${f(hy + k)}`, c) + t((x1 + x2) / 2, hy + fs * 1.35, s, 'middle', c);
      const stools = Array.from({ length: n }, (_, i) => { const x = ix + L * (i + .5) / n, y = iy + D + 5; return `<rect x="${f(x - 8.5)}" y="${f(y - 8.5)}" width="17" height="17" rx="6" class="seat"/>`; }).join('');
      let s = `<rect x="${f(rx)}" y="${f(m)}" width="${f(p.X)}" height="${cab}" fill="#e6e3dc" stroke="#8b877d"/>` + `<rect x="${f(rx)}" y="${f(ry)}" width="${f(p.X)}" height="${f(p.Y)}" class="floor" stroke-width="2"/>` + stools
        + `<rect x="${f(ix)}" y="${f(iy)}" width="${f(L)}" height="${f(D)}" class="tbl" rx="1"${bad ? ` style="stroke:${red};stroke-width:3"` : ''}/><path d="M${f(ix + 2)} ${f(iy + D - ov)}H${f(ix + L - 2)}" stroke="#fff" stroke-width="1.4" stroke-dasharray="4 3" fill="none"/>`;
      if (fs < 21) s += t(m + X / 2, m + 12.5 + fs * .35, 'Counter');
      if (bad) s += vd(iy, iy + D, D + ' in', red) + hd(ix, ix + L, L + ' in', red);
      else s += vd(ry, iy, Math.round(p.cook) + ' in') + vd(iy, iy + D, D + ' in') + vd(iy + D, ry + p.Y, Math.round(p.back) + ' in') + hd(rx, ix, Math.round(p.end) + ' in') + hd(ix, ix + L, L + ' in') + hd(ix + L, rx + p.X, Math.round(p.end) + ' in');
      return `<div class="plan sz-plan"><svg viewBox="0 0 ${f(W)} ${f(hy + fs * 1.8)}" style="max-width:520px" role="img" aria-label="${label}">${s}</svg></div>`;
    }
    return {
      title: 'Size your island',
      fields: [num('n', 'Stools', 3, 1, 8, ''), opt('h', 'Height', '36', [['30', 'Table 30 in'], ['36', 'Counter 36 in'], ['42', 'Bar 42 in']]), num('D', 'Island depth', 42, 30, 60), num('rl', 'Open floor, length', 14, 8, 30, 'ft'), num('rw', 'Open floor, width', 11, 6, 24, 'ft')],
      calc(v) {
        const n = v.n, L = len(n), D = Math.round(v.D), ov = KNEE[v.h], base = D - ov, room = feet(v), p = place(L, D, room), need = { L: L + 2 * END, W: D + COOK + BACK };
        const top = `${L} × ${D} in`, back = Math.floor(p.back);
        let say, alt = 0;
        if (p.ok) say = `Yes. A ${top} island seats ${n} and fits, with ${back} in behind the stools${back >= 44 ? ', enough to walk past' : back >= 36 ? ', enough to edge past' : '. That works only if nobody walks behind them'}.`;
        else {
          for (let i = n - 1; i > 0 && !alt; i--) if (place(len(i), D, room).ok) alt = i;
          const thin = ov + 24;
          say = alt ? `Not with ${n} stools. This floor takes a ${len(alt)} × ${D} in island with ${alt}.` : D > thin && place(L, thin, room).ok ? `Too deep for this floor. An island ${thin} in deep would fit.` : 'No. An island with stools would block the aisles here. Try stools at a peninsula or a wall counter.';
        }
        const stats = [['Island top', top, `${Math.round(L / n)} in of edge for each stool`], ['Overhang', ov + ' in', base >= 24 ? `Leaves ${base} in for cabinets` : `Leaves ${base} in below, too shallow for 24 in cabinets`],
          p.ok ? ['Behind the stools', back + ' in', `And ${p.cook} in on the cook’s side`] : ['Open floor needed', `${ft(need.L)} × ${ft(need.W)}`, 'Smallest that works, one cook']];
        const label = p.ok ? `Plan of a ${top} island with ${n} stool${n > 1 ? 's' : ''}: ${p.cook} in on the cook's side, ${back} in behind the stools and ${Math.floor(p.end)} in at each end` : `Plan: a ${top} island with ${n} stool${n > 1 ? 's' : ''} does not fit the open floor`;
        return { say, bad: !p.ok, stats, plan: draw(p, L, D, ov, n, label), L, D, ov, need, back: p.back, cook: p.cook, end: p.end, alt };
      },
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['island', make]);
})(typeof window !== 'undefined' ? window : globalThis);
