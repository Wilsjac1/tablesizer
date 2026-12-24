/* Desk size from screens, kind of work, shape and wall. All math in inches. Drawn from above, to scale. */
(function (root) {
  const make = ({ ft, num, opt }) => {
    // Body width of one screen with its frame, and the eye distance to stay inside.
    const SCREEN = { 24: { w: 21.5, D: 24, max: 28, name: '24 in' }, 27: { w: 24, D: 30, max: 30, name: '27 in' }, 32: { w: 28.5, D: 30, max: 33, name: '32 in' }, 34: { w: 32, D: 30, max: 35, arm: true, name: '34 in ultrawide' } };
    const WIDTHS = [48, 60, 66, 72, 78, 84, 90, 96, 102, 108, 114], RETURN = 24, SIDE = 42, CHAIR = 36, GUEST = 48;
    const rad = (d) => (d * Math.PI) / 180;
    /** Screens side by side, turned toward you: two at 12 degrees, the outer two of three at 30. */
    const span = (n, w) => n === 0 ? 14 : n === 1 ? w : n === 2 ? 2 * w * Math.cos(rad(12)) : w + 2 * w * Math.cos(rad(30));
    function size(n, s, work, shape) {
      const t = SCREEN[s], sp = span(n, t.w), ell = shape === 'ell', guest = work === 'guest';
      const c0 = ell ? Math.max(RETURN + 15, sp / 2 + 4) : 0, need = ell ? c0 + sp / 2 + 6 : sp + 12 + (work === 'paper' ? 12 : 0);
      const W = WIDTHS.find((x) => x >= Math.max(need - 0.5, ell ? 60 : guest ? 72 : 48));
      const D = guest ? 36 : Math.max(n ? t.D : 24, work === 'paper' ? 30 : 24);
      // Eyes sit about 4 in behind the front edge. A stand holds the screen about 6 in off the back edge, an arm about 3.
      const back = n && t.arm ? 3 : 6, see = Math.round(Math.min(D + 4 - back, n ? t.max : 24));
      const cx = ell ? c0 : work === 'paper' ? Math.max(18, sp / 2 + 6) : W / 2;
      return { W, D, see, cx, sp, side: ell ? D + SIDE : 0, behind: ell ? SIDE : CHAIR, front: guest ? GUEST : 0, floor: D + (ell ? SIDE : CHAIR) + (guest ? GUEST : 0) };
    }
    const screens = (n, s) => n === 0 ? 'a laptop' : n === 1 ? `one ${SCREEN[s].name} screen` : `${n === 2 ? 'two' : 'three'} ${SCREEN[s].name} screens`;
    function draw(d, n, s, ell, guest, wall, label) {
      const r = (x) => String(Math.round(x * 10) / 10 || 0), over = wall < d.W, ext = Math.min(24, Math.max(0, wall - d.W) / (ell ? 1 : 2));
      const f = (d.W + 2 * ext + 6) / 17.6, x0 = -(ell ? 0 : ext) - 3, x1 = d.W + ext + 3 + f * 3.6, yT = -d.front - 3, y0 = yT - f * 2.5, y1 = d.D + d.behind + 3 + f * 2.1;
      // Every point moves by (ox, oy) so the drawing starts at 0 0. Paths use capital letters only.
      const ox = -x0, oy = -y0, X = (x) => r(x + ox), Y = (y) => r(y + oy);
      const move = (p, dx = 0, dy = 0) => p.replace(/([MLQHV])([^A-Z]*)/g, (_, c, n) => c + (n.match(/-?[\d.]+/g) || []).map((q, i) => (c === 'V' || (c !== 'H' && i % 2)) ? Y(+q + dy) : X(+q + dx)).join(' '));
      const rect = (x, y, w, h, fill, rx = 0, more = '') => `<rect x="${X(x)}" y="${Y(y)}" width="${r(w)}" height="${r(h)}" rx="${rx}" style="fill:${fill}" ${more}/>`;
      const text = (x, y, t, a = 'middle', c = '') => `<text x="${X(x)}" y="${Y(y)}" dy=".35em" text-anchor="${a}" style="font-size:${r(f)}px${c ? ';fill:' + c : ''}">${t}</text>`;
      const line = (p, c = '#8b877d', w = f / 14, dash = '') => `<path d="${move(p)}" style="fill:none;stroke:${c};stroke-width:${r(w)}${dash ? ';stroke-dasharray:' + dash : ''}"/>`;
      const tick = f / 4, H = (a, b, y, t) => { const half = t.length * f * 0.29, m = (a + b) / 2; return line(`M${r(a)} ${r(y)}H${r(m - half)}M${r(m + half)} ${r(y)}H${r(b)}M${r(a)} ${r(y - tick)}V${r(y + tick)}M${r(b)} ${r(y - tick)}V${r(y + tick)}`) + text(m, y, t); };
      const xd = d.W + ext + 3 + f * 0.5, V = (a, b, t) => line(`M${r(xd)} ${r(a)}V${r(b)}M${r(xd - tick)} ${r(a)}H${r(xd + tick)}M${r(xd - tick)} ${r(b)}H${r(xd + tick)}`) + text(xd + f * 0.45, (a + b) / 2, t, 'start');
      const wy = guest ? d.D + d.behind : -3, wa = over ? (ell ? 0 : (d.W - wall) / 2) : ell ? -3 : -ext, wb = over ? wa + wall : d.W + ext;
      let g = rect(ell ? 0 : -ext, -d.front, d.W + ext * (ell ? 1 : 2), d.front + d.D + d.behind, '#fff');
      g += rect(wa, wy, wb - wa, 3, over ? '#9b3324' : '#252522');
      if (ell) g += rect(-3, guest ? 0 : -3, 3, d.D + d.behind + 3, '#252522');
      const chair = (x, y, deg) => `<g transform="rotate(${deg} ${X(x)} ${Y(y)})">${rect(x - 10, y, 20, 19, '#56614d', 5)}<path d="${move('M-12 6V15Q-12 23 -4 23H4Q12 23 12 15V6', x, y)}" style="fill:none;stroke:#56614d;stroke-width:2.4"/></g>`;
      if (guest) g += chair(d.W / 2 - 17, -8, 180) + chair(d.W / 2 + 17, -8, 180);
      g += chair(d.cx, d.D + 3, 0);
      g += ell ? `<path d="${move(`M0 0H${d.W}V${d.D}H${RETURN}V${d.side}H0`)}Z" class="tbl"/>` + line(`M0 ${d.D}H${RETURN}`, '#fff', 0.5, '2 2') : rect(0, 0, d.W, d.D, '#8a6f5b', 1);
      const sy = d.D + 4 - d.see, w = SCREEN[s].w, scr = (x, y, deg, right) => rect(right ? x - w : x, y - 2, w, 2, '#252522', 0.6, `transform="rotate(${deg} ${X(x)} ${Y(y)})"`);
      let ty;
      if (n === 0) { g += rect(d.cx - 7, sy, 14, 9, '#e6e3dc', 1) + rect(d.cx - 7, sy - 1.4, 14, 1.4, '#252522'); ty = (sy + 9 + d.D) / 2; }
      else {
        if (n === 1) g += scr(d.cx - w / 2, sy, 0);
        if (n === 2) g += scr(d.cx, sy, 12) + scr(d.cx, sy, -12, true);
        if (n === 3) g += scr(d.cx - w / 2, sy, 0) + scr(d.cx + w / 2, sy, 30) + scr(d.cx - w / 2, sy, -30, true);
        const kb = d.D - 8.5; g += rect(d.cx - 8.5, kb, 17, 5.5, '#f5f4f0', 1) + rect(d.cx + 10.5, kb + 0.5, 2.8, 4.5, '#f5f4f0', 1.4); ty = (sy + kb) / 2;
      }
      g += line(`M${r(d.cx)} ${r(sy)}V${r(Math.max(sy, ty - f * 0.6))}`, '#fff', f / 14) + text(d.cx, ty, d.see + ' in', 'middle', '#fff');
      g += `<ellipse cx="${X(d.cx)}" cy="${Y(d.D + 8)}" rx="9.5" ry="4.6" style="fill:#252522"/><circle cx="${X(d.cx)}" cy="${Y(d.D + 6.5)}" r="4" style="fill:#e6e3dc;stroke:#252522;stroke-width:.8"/>`;
      if (d.papers) { const [px, py] = d.papers; g += rect(px, py, 8.5, 11, '#fff', 0.4, `transform="rotate(354 ${X(px + 4)} ${Y(py + 5)})"`); }
      g += H(0, d.W, yT - f * 1.1, `${d.W} in`) + V(0, d.D, d.D + ' in') + V(d.D, d.D + d.behind, d.behind + ' in') + (guest ? V(-d.front, 0, d.front + ' in') : '');
      g += text((x0 + d.W + ext) / 2, y1 - f * 0.9, over ? `Wall is only ${ft(wall)}` : `Your wall: ${ft(wall)}`, 'middle', over ? '#9b3324' : '');
      return `<div class="plan sz-plan"><svg viewBox="0 0 ${r(x1 - x0)} ${r(y1 - y0)}" role="img" aria-label="${label}">${g}</svg></div>`;
    }
    return {
      title: 'Size your desk', size, SCREEN,
      fields: [opt('n', 'Screens', '2', [['0', 'Laptop only'], ['1', '1'], ['2', '2'], ['3', '3']]), opt('s', 'Screen size', '27', [['24', '24 in'], ['27', '27 in'], ['32', '32 in'], ['34', '34 in wide']]), opt('work', 'Kind of work', 'screen', [['screen', 'Mostly on screen'], ['paper', 'Screen and paper'], ['guest', 'Guests across']]), opt('shape', 'Desk shape', 'straight', [['straight', 'Straight'], ['ell', 'L-shaped']]), num('wall', 'Wall length', 10, 3, 30, 'ft')],
      calc(v) {
        const n = +v.n, ell = v.shape === 'ell', guest = v.work === 'guest', wall = Math.round(v.wall * 12), d = size(n, v.s, v.work, v.shape), bad = d.W > wall;
        if (v.work === 'paper') d.papers = ell ? [7, d.D + 8] : d.W - (d.cx + d.sp / 2) >= 10.5 ? [d.W - 10.5, 6] : null;
        const what = `${ell ? 'An L-shaped desk' : 'A desk'} ${d.W} in wide and ${d.D} in deep`;
        let say = `${what} holds ${screens(n, v.s)}${v.work === 'paper' ? (ell ? ', with the return free for paper' : ' with room to write') : guest ? ' and seats guests across from you' : ''}.`;
        if (bad) {
          let alt = null;
          for (const sh of ell ? ['ell', 'straight'] : ['straight']) for (const wk of guest ? ['guest', 'screen'] : [v.work, 'screen']) for (let m = n; m >= 0; m--) if (!alt) { const x = size(m, v.s, wk, sh); if (x.W <= wall) alt = { x, m, sh }; }
          say = `${what} is ${ft(d.W - wall)} too long for this wall. ${alt ? `A ${alt.sh === 'ell' ? '' : 'straight '}${alt.x.W} × ${alt.x.D} in ${alt.sh === 'ell' ? 'L-shaped ' : ''}desk fits and holds ${screens(alt.m, v.s)}.` : 'It takes a compact desk under 48 in wide, for a laptop only.'}`;
        }
        const label = `Desk from above, ${d.W} by ${d.D} in${ell ? `, with a return that runs ${d.side} in along the side wall` : ''}, ${screens(n, v.s)}, ${d.see} in from your eyes${bad ? '. It is longer than the wall' : ''}`;
        return { say, bad, stats: [ell ? ['Desk size', `${d.W} × ${d.side} in`, `Main top ${d.D} in deep, return ${RETURN} in deep`] : ['Desk size', `${d.W} × ${d.D} in`, 'Width by depth'], ['Eyes to screen', `${d.see} in`, n && SCREEN[v.s].arm && !guest ? 'With the screen on an arm' : 'About an arm’s length'], ['Floor it needs', `${ft(d.W)} × ${ft(d.floor)}`, guest ? `${d.behind} in behind you, ${GUEST} in for guests` : `With ${d.behind} in for ${ell ? 'the return and chair' : 'your chair'}`]], plan: draw(d, n, v.s, ell, guest, wall, label) };
      },
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['desksize', make]);
})(typeof window !== 'undefined' ? window : globalThis);
