/* Will a table fit through a door, around a corner, into an elevator, up a stair. Plain geometry on a box L x W x T, in inches.
   A piece is carried with one side up (q), one side along the floor (p) and one side as its thickness from above (r).
   Leaning it lifts one end: seen from above it is then p cos + q sin long, and it stands p sin + q cos tall. */
(function (root) {
  const make = ({ ft, num, opt }) => {
    const { sin, cos, min, max, abs, PI, asin, sqrt } = Math, WALL = 5, SLOPE = 38 * PI / 180;
    /** Best tilt of a p x q rectangle inside an a x b one. s is the room left over on the tighter side; it fits when s >= 0. */
    function tilt(p, q, a, b) {
      let best = { s: -1e9, t: 0 };
      const at = (t) => { const s = min(a - p * cos(t) - q * sin(t), b - p * sin(t) - q * cos(t)); if (s > best.s + 1e-6) best = { s, t }; };
      at(0); if (best.s >= 0) return best; at(PI / 2 - 1e-12); if (best.s >= 0) return best;
      for (let d = .5; d < 90; d += .5) at(d * PI / 180);
      const c = best.t; for (let d = -.5; d <= .5; d += .02) at(max(0, min(PI / 2, c + d * PI / 180)));
      return best;
    }
    /** Longest rectangle, t thick, that turns a right-angle corner between halls a and b, and the angle where it jams. */
    function corner(t, a, b) {
      if (t > min(a, b)) return { l: 0, t: PI / 4 };
      const f = (x) => (a * sin(x) + b * cos(x) - t) / (sin(x) * cos(x));
      let lo = .01, hi = PI / 2 - .01;
      for (let i = 0; i < 34; i++) { const m = lo + (hi - lo) * .382, n = lo + (hi - lo) * .618; if (f(m) < f(n)) hi = n; else lo = m; }
      const x = (lo + hi) / 2; return { l: max(f(x), max(a, b)), t: x };
    }
    /** Turning out of a hall h wide into a door w wide in a wall 5 in thick, with an open room behind it. The hard moment is when the
        front corner reaches the far jamb: the piece must be steep enough to pass between the jambs while its tail still fits the hall. */
    function doorTurn(l, t, w, h) {
      if (t > w) return false; if (l <= w || l <= h) return true;
      for (let i = 0; i <= 5; i++) { const s = WALL * i / 5, k = min(1, (h + s) / l); if (w * k - s * sqrt(1 - k * k) < t) return false; }
      return true;
    }
    const ways = (L, W, T) => [[L, W, T], [W, L, T], [L, T, W], [T, L, W], [W, T, L], [T, W, L]];
    /** A piece can only stand on end where the ceiling lets it be tipped up: the diagonal has to clear. */
    const stands = (p, q, r, c) => (q > p && q > r ? sqrt(q * q + min(p, r) ** 2) : q) <= c;
    /** Ways to carry a box under a ceiling c: flat runs plus the steepest lean, as { p, q, r, a: lean, e: length from above }. */
    function carries(L, W, T, c) {
      const out = [];
      for (const [p, q, r] of ways(L, W, T)) {
        if (stands(p, q, r, c)) out.push({ p, q, r, a: 0, e: p });
        const hyp = sqrt(p * p + q * q), peak = Math.atan2(p, q);
        if (p > q && q <= c && hyp > c) { const a = peak - Math.acos(min(1, c / hyp)); if (a > .01) out.push({ p, q, r, a, e: p * cos(a) + q * sin(a) }); }
      }
      return out.filter((x) => x.e >= x.r - 1e-9);
    }
    const PATH = {
      door(L, W, T, v) {
        const d = [L, W, T].sort((x, y) => y - x), face = tilt(d[1], d[2], v.dh, v.dw), turn = carries(L, W, T, v.dh).filter((x) => !x.a && doorTurn(x.e, x.r, v.dw, v.hall)).sort((x, y) => x.r - y.r)[0];
        return { ok: face.s >= 0 && (!!turn || v.hall >= d[0]), face, d, turn };
      },
      hall(L, W, T, v) {
        let best = null; // with 3 in to spare the simplest carry wins: level, then leaned, then on end
        for (const c of carries(L, W, T, v.ceil)) { const k = corner(c.r, v.a, v.b), s = c.r > min(v.a, v.b) ? -1e3 - c.r : k.l - c.e, rank = min(s, 3) - (c.a ? .02 : c.q > c.p && c.q > c.r ? .04 : 0); if (!best || rank > best.rank) best = { c, k, s, rank }; }
        return { ok: !!best && best.s >= 0, best };
      },
      lift(L, W, T, v) {
        let best = null; const d = [L, W, T].sort((x, y) => y - x);
        for (const [p, q, r] of ways(L, W, T)) for (let g = 0; g <= 90; g += p > q ? 2 : 100) {
          const a = g * PI / 180, high = p * sin(a) + q * cos(a), e = p * cos(a) + q * sin(a); if ((g === 90 && !stands(q, p, r, v.ch)) || (!g && !stands(p, q, r, v.ch))) continue;
          const f = tilt(e, r, v.cw, v.cd), s = min(f.s, v.ch - high), cost = (g ? .6 : 0) + (f.t > .01 && f.t < 1.56 ? .3 : 0) + 1.5 * e * r / (v.cw * v.cd);
          if (!best || (s >= 0 && best.s >= 0 ? min(s, 2) - cost > min(best.s, 2) - best.cost : s > best.s)) best = { p, q, r, a, high, e, f, s, cost };
        }
        const face = tilt(d[1], d[2], v.eh, v.ew);
        return { ok: best.s >= 0 && face.s >= 0, best, face, d };
      },
      stair(L, W, T, v) {
        const d = [L, W, T].sort((x, y) => y - x), run = tilt(d[1], d[2], v.sw, v.head * cos(SLOPE)), t = PATH.hall(L, W, T, { a: v.sw, b: v.land, ceil: v.head });
        return { ok: run.s >= 0 && t.ok, run, turn: t, d };
      },
    };
    /** Largest whole-inch length that still makes it, same width and thickness. 0 when none does. */
    function longest(v) { let lo = 0; for (const s of [64, 32, 16, 8, 4, 2, 1]) while (lo + s <= 240 && PATH[v.shape](lo + s, v.W, v.T, v).ok) lo += s; return lo; }
    /** Padding the piece can take, added to every side length, before it jams. */
    function spare(v) { if (!PATH[v.shape](v.L, v.W, v.T, v).ok) return 0; if (PATH[v.shape](v.L + 12, v.W + 12, v.T + 12, v).ok) return 12; let lo = 0, hi = 12; for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; PATH[v.shape](v.L + m, v.W + m, v.T + m, v).ok ? lo = m : hi = m; } return Math.floor(lo * 4 + .05) / 4; }

    /* ---- drawing: shapes in inches, fitted into a 320 x 250 view, labels at a fixed size ---- */
    const VW = 320, VH = 250, n1 = (x) => { const s = (Math.round(x * 10) / 10).toFixed(1).replace(/\.0$/, ''); return s === '-0' ? '0' : s; };
    const INK = '#252522', WOOD = '#8a6f5b', BRICK = '#9b3324', OLIVE = '#56614d', STONE = '#e6e3dc', GRAY = '#8b877d';
    const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    /** A rectangle l x t with one corner at (x, y), its long side running at angle a, body to the right of travel on screen. */
    const slab = (x, y, l, t, a) => { const c = cos(a), s = sin(a); return [[x, y], [x + l * c, y + l * s], [x + l * c - t * s, y + l * s + t * c], [x - t * s, y + t * c]]; };
    const person = (x, floor, h = 69, fill = '#cfcabd') => [{ c: [x, floor - h + 5, 5], fill }, { p: [[x - 8, floor - h + 13], [x + 8, floor - h + 13], [x + 9, floor - h * .5], [x + 5.5, floor - h * .47], [x + 5, floor], [x + .8, floor], [x, floor - h * .42], [x - .8, floor], [x - 5, floor], [x - 5.5, floor - h * .47], [x - 9, floor - h * .5]], fill }];
    function scene(label, items, pad = [30, 26, 30, 26]) {
      const pts = items.flatMap((i) => i.p || i.l || (i.c ? [[i.c[0] - i.c[2], i.c[1] - i.c[2]], [i.c[0] + i.c[2], i.c[1] + i.c[2]]] : []));
      const x0 = min(...pts.map((p) => p[0])), x1 = max(...pts.map((p) => p[0])), y0 = min(...pts.map((p) => p[1])), y1 = max(...pts.map((p) => p[1]));
      const k = min((VW - pad[1] - pad[3]) / (x1 - x0), (VH - pad[0] - pad[2]) / (y1 - y0)), ox = pad[3] + (VW - pad[1] - pad[3] - (x1 - x0) * k) / 2, oy = pad[0] + (VH - pad[0] - pad[2] - (y1 - y0) * k) / 2;
      const X = (x) => ox + (x - x0) * k, Y = (y) => oy + (y - y0) * k, P = (a) => a.map((p) => n1(X(p[0])) + ',' + n1(Y(p[1]))).join(' ');
      const st = (i) => ` style="fill:${i.fill || 'none'}${i.stroke ? `;stroke:${i.stroke};stroke-width:${i.sw || 1.5}` : ''}${i.dash ? ';stroke-dasharray:5 4' : ''}${i.op ? ';fill-opacity:' + i.op : ''};stroke-linejoin:round"`;
      const T = (x, y, t, rot, fill = 'currentColor', w = 500) => `<text x="${n1(x)}" y="${n1(y)}" text-anchor="middle" style="font-size:14px;font-weight:${w};fill:${fill}"${rot ? ` transform="rotate(-90 ${n1(x)} ${n1(y)})"` : ''}>${t}</text>`;
      const body = items.map((i) => {
        if (i.p) return `<polygon points="${P(i.p)}"${st(i)}/>`;
        if (i.l) return `<polyline points="${P(i.l)}"${st(i)}/>`;
        if (i.c) return `<circle cx="${n1(X(i.c[0]))}" cy="${n1(Y(i.c[1]))}" r="${n1(i.px || i.c[2] * k)}"${st(i)}/>`;
        // dimension: h is [x1, x2, y, side], v is [y1, y2, x, side]; side below 0 puts it above or left
        if (i.h) { const [a, b, y, s] = i.h, yy = Y(y) + s * 9; return `<path d="M${n1(X(a))} ${n1(yy)}H${n1(X(b))}M${n1(X(a))} ${n1(yy - 4)}v8M${n1(X(b))} ${n1(yy - 4)}v8" style="fill:none;stroke:currentColor;stroke-width:1"/>` + T(max(34, min(VW - 34, X((a + b) / 2))), yy + (s < 0 ? -7 : 17), i.t); }
        if (i.v) { const [a, b, x, s] = i.v, xx = X(x) + s * 9; return `<path d="M${n1(xx)} ${n1(Y(a))}V${n1(Y(b))}M${n1(xx - 4)} ${n1(Y(a))}h8M${n1(xx - 4)} ${n1(Y(b))}h8" style="fill:none;stroke:currentColor;stroke-width:1"/>` + T(xx + (s < 0 ? -7 : 17), Y((a + b) / 2), i.t, true); }
        return '';
      }).join('');
      return `<svg viewBox="0 0 ${VW} ${VH}" role="img" aria-label="${label}" style="display:block;width:100%;height:auto;border-radius:10px">${body}</svg>`;
    }
    const pair = (views) => `<div class="plan sz-plan" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:22px 24px;max-width:${views.length > 1 ? 880 : 420}px">${views.map(([svg, cap]) => `<div>${svg}<p style="margin:8px 0 0;font-size:.9375rem;line-height:1.4">${cap}</p></div>`).join('')}</div>`;
    const inch = (x) => (Math.round(x * 100) / 100) + ' in';
    /** The piece, corners in order with side a from 0 to 1 and side b from 1 to 2. An assembled table shows its top and legs inside its box. */
    const piece = (p, ok, a, b, v) => {
      const fill = ok ? WOOD : BRICK, legs = v.T > 6 && (a === v.T) !== (b === v.T);
      if (!legs) return [{ p, fill, stroke: '#fff', sw: 1 }];
      const [o, e, f] = b === v.T ? [p[0], p[1], p[3]] : [p[1], p[2], p[0]], wide = b === v.T ? b === v.T && a : b, q = (i, j) => [o[0] + (e[0] - o[0]) * i / wide + (f[0] - o[0]) * j / v.T, o[1] + (e[1] - o[1]) * i / wide + (f[1] - o[1]) * j / v.T], part = (x, y, w, h) => ({ p: [q(x, y), q(x + w, y), q(x + w, y + h), q(x, y + h)], fill });
      return [{ p, fill, op: .16, stroke: fill, sw: 1.2, dash: true }, part(0, 0, wide, 2), part(1.5, 2, 3, v.T - 2), part(wide - 4.5, 2, 3, v.T - 2)];
    };
    const ghost = (p) => ({ p, stroke: GRAY, sw: 1.3, dash: true, fill: WOOD, op: .12 });
    /** Piece inside a box, tilted: polygon of a p x q rectangle centered in a box a wide and b high, at tilt t. */
    const inside = (p, q, t, cx, cy) => { const c = cos(t), s = sin(t); return [[-p / 2, -q / 2], [p / 2, -q / 2], [p / 2, q / 2], [-p / 2, q / 2]].map(([x, y]) => [cx + x * c + y * s, cy - x * s + y * c]); };

    function faceView(d, f, w, h, ok, what, v) {
      // f.t tilts d1 away from vertical; stand the piece on the floor of the opening
      const tall = f.t > 1.5, straight = f.t < .01 || tall, pw = tall ? d[1] : d[2], ph = tall ? d[2] : d[1];
      const poly = straight ? rect(w / 2 - pw / 2, -ph, pw, ph) : (() => { const q = inside(d[1], d[2], PI / 2 - f.t, w / 2, 0), low = max(...q.map((x) => x[1])); return q.map(([x, y]) => [x, y - low]); })();
      const side = max(w + 24, w / 2 + pw / 2 + 24);
      return scene(what, [{ p: rect(-side + w / 2 - 16, -h - 14, 2 * side + 32, h + 14), fill: STONE }, { p: rect(0, -h, w, h), fill: '#fff' }, { l: [[0, 0], [0, -h], [w, -h], [w, 0]], stroke: INK, sw: 3 }, ...person(w + min(24, side - w / 2 - 4) + 2, 0), ...piece(poly, ok, straight ? pw : d[1], straight ? ph : d[2], v), { l: [[-side + w / 2 - 16, 0], [side + w / 2 + 16, 0]], stroke: INK, sw: 2 }, { h: [0, w, 0, 1], t: inch(w) }, { v: [-h, 0, -side + w / 2 - 16, -1], t: inch(h) }], [14, 14, 32, 34]);
    }
    function cornerView(l, t, a, b, ang, ok, what, v) {
      const E1 = max(b + 34, l * sin(ang) + 14, l * .82), E2 = max(a + 34, l * cos(ang) + 14, l * .82), at = (x) => { const px = l * cos(x), py = l * sin(x); return [[0, py], [px, 0], [px + t * sin(x), t * cos(x)], [t * sin(x), py + t * cos(x)]]; };
      const g = [], can = (x) => a * sin(x) + b * cos(x) - l * sin(x) * cos(x) >= t - .01;
      for (const x of [ang * .38, ang + (PI / 2 - ang) * .62]) if (can(x)) g.push(ghost(at(x).map(([m, n]) => [min(m, E2), min(n, E1)])));
      return scene(what, [{ p: [[0, 0], [E2, 0], [E2, b], [a, b], [a, E1], [0, E1]], fill: '#fff' }, { p: [[a, b], [E2, b], [E2, E1], [a, E1]], fill: STONE }, ...g, ...piece(at(ang), ok, l, t, v), { l: [[E2, 0], [0, 0], [0, E1]], stroke: INK, sw: 4 }, { l: [[E2, b], [a, b], [a, E1]], stroke: INK, sw: 4 }, { c: [a, b, 1], px: 4.5, fill: ok ? OLIVE : BRICK, stroke: '#fff', sw: 1.5 }, { h: [0, a, E1, 1], t: inch(a) }, { v: [0, b, E2, 1], t: inch(b) }], [14, 34, 32, 14]);
    }
    /** The piece leaned or level under a ceiling, seen from the side. */
    function sideView(c, ceil, ok, what, v, span) {
      const w = max(span || 0, c.e + 50), x = (w - c.e) / 2, poly = inside(c.p, c.q, c.a, 0, 0), low = max(...poly.map((p) => p[1])), hi = low - min(...poly.map((p) => p[1])), lift = c.a || span ? 0 : min(8, max(0, ceil - hi) / 2);
      return scene(what, [{ p: rect(0, -ceil, w, ceil), fill: '#fff' }, ...person(min(x * .5, 14) + 2, 0), ...person(w - min(x * .5, 14) - 2, 0), ...piece(poly.map(([a, b]) => [w / 2 + a, b - low - lift]), ok, c.p, c.q, v), { l: [[0, -ceil], [w, -ceil]], stroke: INK, sw: 3 }, { l: [[0, 0], [w, 0]], stroke: INK, sw: 3 }, { v: [-ceil, 0, w, 1], t: inch(ceil) }, { h: [w / 2 - c.e / 2, w / 2 + c.e / 2, 0, 1], t: (Math.round(c.e * 10) / 10) + ' in' }], [14, 34, 32, 14]);
    }
    const hold = (c, v) => c.a > .01 ? 'one end tipped up' : c.q === v.T ? (v.T > 6 ? 'right way up' : 'flat') : c.q === v.L && v.L > v.W ? 'standing on end' : v.T > 6 ? 'on its side' : 'on edge';
    const DRAW = {
      door(r, v) {
        const views = [[faceView(r.d, r.face, v.dw, v.dh, r.face.s >= 0, `Door opening ${inch(v.dw)} by ${inch(v.dh)} seen from the front, with the end of the table in it`, v), r.face.s < 0 ? 'The opening from the front. No tilt gets this through.' : r.face.t > .01 && r.face.t < 1.5 ? 'The opening from the front. It has to be tilted to clear.' : 'The opening from the front, with the end of the piece going through.']];
        const c = r.turn || { p: r.d[0], r: r.d[2], e: r.d[0] }, l = c.e, t = c.r, w = v.dw, h = v.hall, ok = !!r.turn || h >= l;
        if (r.face.s >= 0) {
          // hall runs left to right at the bottom, the room is above; the front corner is at the far jamb
          const k = min(1, (h + WALL) / l), a = l <= h ? PI / 2 : asin(ok ? max(k * .97, t / w) : k), H = (y) => 0 - y, dir = [cos(a), 0 - sin(a)], nor = [0 - sin(a), 0 - cos(a)];
          let fx = w - 1, fy = H(h + WALL); if (a > 1.5) { fx = w / 2 + t / 2; fy = H(max(h * .6, l * .5) + l * .5); }
          const tail = [fx - dir[0] * l, fy - dir[1] * l], at = (m) => [[tail[0] + dir[0] * m, tail[1] + dir[1] * m], [fx + dir[0] * m, fy + dir[1] * m], [fx + dir[0] * m + nor[0] * t, fy + dir[1] * m + nor[1] * t], [tail[0] + dir[0] * m + nor[0] * t, tail[1] + dir[1] * m + nor[1] * t]];
          const now = at(0), X0 = min(-30, ...now.map((p) => p[0])) - 8, X1 = w + 40, Y0 = min(H(h + WALL + 34), ...now.map((p) => p[1] - 8)), next = at(l * .32), show = ok && min(...next.map((p) => p[1])) > Y0 - 40;
          const top = show ? min(Y0, ...next.map((p) => p[1] - 6)) : Y0, right = show ? max(X1, ...next.map((p) => p[0] + 6)) : X1;
          views.push([scene(`The turn from a ${inch(h)} deep space into the door, seen from above`, [{ p: rect(X0, top, right - X0, 0 - top), fill: '#fff' }, { p: rect(X0, H(h + WALL), 0 - X0, WALL), fill: INK }, { p: rect(w, H(h + WALL), right - w, WALL), fill: INK }, ...(show ? [ghost(next)] : []), ...piece(now, ok, c.p, t, v), { l: [[X0, 0], [right, 0]], stroke: INK, sw: 4 }, { h: [0, w, top, -1], t: inch(w) }, { v: [H(h), 0, right, 1], t: inch(h) }], [32, 34, 14, 14]), ok ? (l <= h ? 'From above. There is room to go straight in.' : `From above. Carried ${hold(c, v)}, the front goes in at an angle and the tail follows.`) : 'From above. The tail hits the wall behind you before the front clears the door.']);
        }
        return views;
      },
      hall(r, v) {
        const { c, k } = r.best;
        return [[cornerView(c.e, c.r, v.a, v.b, k.t, r.ok, `Corner between halls ${inch(v.a)} and ${inch(v.b)} wide, seen from above at the tightest moment`, v), r.ok ? 'From above, at the tightest moment. The dot is the inside corner.' : 'From above. It jams on the inside corner here.'],
          [sideView(c, v.ceil, r.ok, `The piece from the side under a ${inch(v.ceil)} ceiling`, v), `From the side: carried ${hold(c, v)}.`]];
      },
      lift(r, v) {
        const b = r.best, ok = b.s >= 0, m = 8, plan = inside(b.e, b.r, b.f.t, v.cw / 2, v.cd / 2), x = (v.cw - v.ew) / 2;
        const out = [[scene(`Elevator cab ${inch(v.cw)} by ${inch(v.cd)} seen from above`, [{ p: rect(0, 0, v.cw, v.cd), fill: '#fff' }, ...piece(plan, ok, b.p, b.r, v), { l: [[x, v.cd], [0, v.cd], [0, 0], [v.cw, 0], [v.cw, v.cd], [v.cw - x, v.cd]], stroke: INK, sw: 4 }, { l: [[x, v.cd + m], [v.cw - x, v.cd + m]], stroke: GRAY, sw: 1.3, dash: true }, { h: [0, v.cw, min(0, ...plan.map((p) => p[1])), -1], t: inch(v.cw) }, { v: [0, v.cd, max(v.cw, ...plan.map((p) => p[0])), 1], t: inch(v.cd) }], [32, 34, 14, 14]), `The cab from above. The dashed line is the ${inch(v.ew)} door.`],
          [sideView({ p: b.p, q: b.q, r: b.r, a: b.a, e: b.e }, v.ch, ok, `The piece from the side in a cab ${inch(v.ch)} high`, v, min(v.cw / max(.01, cos(b.f.t)), v.cd / max(.01, sin(b.f.t)))), `From the side: ${b.a > .01 && b.a < 1.56 ? 'leaned back to clear the ceiling and the walls' : 'resting ' + hold({ ...b, q: b.a > 1.5 ? b.p : b.q, a: 0 }, v)}.`]];
        if (r.face.s < 0) out[0] = [faceView(r.d, r.face, v.ew, v.eh, false, 'Elevator door from the front', v), 'The elevator door from the front. It does not go through.'];
        return out;
      },
      stair(r, v) {
        const rise = 7.75, tread = 7.75 / Math.tan(SLOPE), l = max(v.L, v.W, v.T), th = r.run.t > 1.5 ? r.d[2] : r.run.t < .01 ? r.d[1] : 0, tilted = !th, deep = th || min(v.head * cos(SLOPE), r.d[1] * sin(r.run.t) + r.d[2] * cos(r.run.t));
        // tilt() was asked for d1 across the stair; at 0 d1 lies across and the depth off the steps is d2
        const off = r.run.t < .01 ? r.d[2] : r.run.t > 1.5 ? r.d[1] : deep, steps = Math.ceil((l * cos(SLOPE) + 40) / tread), st = [[0, 0]];
        for (let i = 0; i < steps; i++) st.push([i * tread, 0 - (i + 1) * rise], [(i + 1) * tread, 0 - (i + 1) * rise]);
        const W0 = steps * tread, line = (x) => 0 - rise - x * Math.tan(SLOPE), x0 = 24, base = [x0, line(x0) - 1], dir = [cos(SLOPE), 0 - sin(SLOPE)], up = [0 - sin(SLOPE), 0 - cos(SLOPE)], ok = r.run.s >= 0;
        const s = [[0, 0], [l, 0], [l, off], [0, off]].map(([a, b]) => [base[0] + dir[0] * a + up[0] * b, base[1] + dir[1] * a + up[1] * b]);
        const t = r.turn.best;
        return [[scene(`Stair from the side with ${inch(v.head)} of headroom`, [{ p: [[0, line(0) - v.head], ...st, [W0, line(W0) - v.head]], fill: '#fff' }, { p: [...st, [W0, 0]], fill: STONE }, { l: st, stroke: INK, sw: 2 }, { l: [[0, line(0) - v.head], [W0, line(W0) - v.head]], stroke: INK, sw: 3 }, ...piece(s, ok, l, off, v), { v: [line(W0) - v.head, line(W0), W0, 1], t: inch(v.head) }], [14, 34, 14, 14]), ok ? 'From the side, going up with the slope of the stair.' : 'From the side. It is too big for the stair itself.'],
          t ? [cornerView(t.c.e, t.c.r, v.sw, v.land, t.k.t, r.turn.ok, `Turning on a landing ${inch(v.land)} deep, seen from above`, v), r.turn.ok ? `The landing from above, carried ${hold(t.c, v)}.` : 'The landing from above. It jams on the inside corner.'] : ['', 'It is too tall for the headroom.']].filter((x) => x[0]);
      },
    };
    const PLACE = { door: 'the door', hall: 'the corner', lift: 'the elevator', stair: 'the stairs' };
    const tool = {
      title: 'Will it fit?',
      fields: [opt('shape', 'The tight spot', 'door', [['door', 'Door'], ['hall', 'Hallway corner'], ['lift', 'Elevator'], ['stair', 'Stairs']]),
        num('L', 'Table length', 96, 24, 192), num('W', 'Table width', 42, 18, 84), num('T', 'Thickness of the top, or full height', 2, 1, 44),
        Object.assign(num('dw', 'Door clear width', 30, 20, 96), { only: 'door' }), Object.assign(num('dh', 'Door clear height', 79, 60, 120), { only: 'door' }), Object.assign(num('hall', 'Space in front of the door', 36, 24, 240), { only: 'door' }),
        Object.assign(num('a', 'First hall width', 36, 24, 120), { only: 'hall' }), Object.assign(num('b', 'Second hall width', 36, 24, 120), { only: 'hall' }), Object.assign(num('ceil', 'Ceiling height', 96, 72, 144), { only: 'hall' }),
        Object.assign(num('cw', 'Cab width', 80, 30, 120), { only: 'lift' }), Object.assign(num('cd', 'Cab depth', 51, 30, 120), { only: 'lift' }), Object.assign(num('ch', 'Cab height', 88, 72, 144), { only: 'lift' }), Object.assign(num('ew', 'Elevator door width', 42, 24, 96), { only: 'lift' }), Object.assign(num('eh', 'Elevator door height', 84, 66, 120), { only: 'lift' }),
        Object.assign(num('sw', 'Stair width', 36, 24, 72), { only: 'stair' }), Object.assign(num('head', 'Headroom', 80, 66, 144), { only: 'stair' }), Object.assign(num('land', 'Landing depth', 36, 24, 120), { only: 'stair' })],
      calc(v) {
        const r = PATH[v.shape](v.L, v.W, v.T, v), sp = spare(v), most = longest(v), far = most < 24 ? 0 : most, top = v.T > 6, off = top && !r.ok && PATH[v.shape](v.L, v.W, 2, v).ok, place = PLACE[v.shape], it = top ? 'the assembled table' : 'the top';
        const say = r.ok ? (sp < 1 ? `Only just. ${top ? 'The assembled table' : 'The top'} clears ${place} with almost no room for hands or padding.` : `Yes. ${top ? 'The assembled table' : 'The top'} makes it ${v.shape === 'door' ? 'through the door' : v.shape === 'hall' ? 'around the corner' : v.shape === 'lift' ? 'into the elevator' : 'up the stairs and around the landing'}.`)
          : off ? `Not in one piece. Take the legs off: a top 2 in thick this size does fit.`
            : v.shape === 'door' && r.face.s >= 0 ? `It fits the opening but cannot make the turn. It needs more space in front of the door.` : `No. At this size ${it} does not make it past ${place}.`;
        const how = v.shape === 'door' ? (r.turn ? hold(r.turn, v) : 'straight in') : v.shape === 'hall' ? r.best && hold(r.best.c, v) : v.shape === 'lift' ? (r.best.a > .01 && r.best.a < 1.56 ? 'leaned' : hold({ ...r.best, q: r.best.a > 1.5 ? r.best.p : r.best.q, a: 0 }, v)) : r.turn.best && hold(r.turn.best.c, v);
        const Up = (s) => ({ 'standing on end': 'On end', 'one end tipped up': 'One end up' }[s] || s[0].toUpperCase() + s.slice(1));
        return { say, bad: !r.ok, stats: [['Longest that fits', far >= 240 ? 'Over 20 ft' : far ? far + ' in' : 'None', far ? `At ${inch(v.W)} wide and ${inch(v.T)} thick` : 'Too wide or too thick at any length'], ['Carry it', r.ok ? Up(how) : off ? 'Legs off' : 'None works', r.ok ? 'The easiest of the ways that work' : off ? 'Top and base as two loads' : 'Look for a wider route'], ['Room for padding', r.ok ? (sp >= 12 ? 'Over 12 in' : inch(sp)) : 'None', 'Blanket and hands, both sides together']], plan: pair(DRAW[v.shape](r, v)) };
      },
      fit: (v) => PATH[v.shape](v.L, v.W, v.T, v), longest, corner, tilt, doorTurn, scene, faceView, cornerView,
    };
    return tool;
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else {
    (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['doorfit', make]);
    // show only the door's fields until another tight spot is picked
    root.document.querySelectorAll('[data-tool="doorfit"] [data-only]').forEach((x) => { x.hidden = x.dataset.only !== 'door'; });
  }
})(typeof window !== 'undefined' ? window : globalThis);
