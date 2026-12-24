/* Bench, sewing, cutting and drafting table height from your own height. All math in inches. Side view, to scale. */
(function (root) {
  const make = ({ half, cm, num, opt }) => {
    // Hands sit this far above (+) or below (-) the elbow. lo and hi are the range the safety bodies give.
    const WORK = { heavy: { at: -10, lo: -16, hi: -8 }, general: { at: -3, lo: -4, hi: -2 }, precise: { at: 2, lo: 2, hi: 4 }, sewing: { at: 0, sit: true }, cutting: { at: -3, lo: -4, hi: -2, flat: true }, drafting: { at: 2, flat: true } };
    const BOARD = 24, TILT = Math.PI / 9, RISE = BOARD * Math.sin(TILT);
    /** Same body shares as the desk height calculator (US Army survey means, plus 1 in for shoes). */
    const body = (h) => ({ stand: half(h * 0.612 + 1), sit: half(h * 0.376 + 1), seat: half(h * 0.243 + 1) });
    /** Height of the top (front edge for a tilted board) for a person h tall and work t thick. */
    function height(h, kind, t) {
      const w = WORK[kind], b = body(h), thick = w.flat ? 0 : t;
      if (kind === 'sewing') { const legs = half(b.seat + h * 0.1 + 1), top = Math.max(legs, half(b.sit - thick)); return { top, elbow: b.sit, seat: b.seat, over: half(top + thick - b.sit), legs }; }
      if (kind === 'drafting') return { top: half(b.stand + w.at - RISE / 2), elbow: b.stand, back: half(b.stand + w.at + RISE / 2) };
      return { top: half(b.stand + w.at - thick), elbow: b.stand, lo: half(b.stand + w.lo - thick), hi: half(b.stand + w.hi - thick) };
    }
    function draw(h, kind, t, r, label) {
      const n = (x) => String(Math.round(x * 10) / 10 || 0), f = 5, G = h + 5, X = (x) => n(x + 42), Y = (y) => n(G - y), sit = kind === 'sewing', thick = WORK[kind].flat ? 0 : t;
      const seg = (pts, w, c) => `<path d="${pts.map(([x, y], i) => `${i ? 'L' : 'M'}${X(x)} ${Y(y)}`).join('')}" style="fill:none;stroke:${c};stroke-width:${n(w)};stroke-linecap:round;stroke-linejoin:round"/>`;
      const rect = (x, y, w, hh, c, rx = 0, more = '') => hh > 0 ? `<rect x="${X(x)}" y="${Y(y + hh)}" width="${n(w)}" height="${n(hh)}" rx="${rx}" style="fill:${c}${more}"/>` : '';
      const text = (x, y, s, a = 'middle') => `<text x="${X(x)}" y="${n(y)}" dy=".35em" text-anchor="${a}" style="font-size:${f}px">${s}</text>`;
      const V = (x, y) => `<path d="M${X(x)} ${Y(0)}V${Y(y)}M${X(x - 1.5)} ${Y(0)}H${X(x + 1.5)}M${X(x - 1.5)} ${Y(y)}H${X(x + 1.5)}" style="fill:none;stroke:#8b877d;stroke-width:.4"/>`;
      const olive = '#56614d', wood = '#8a6f5b', bx = 9, bw = 28, tp = kind === 'heavy' ? 3 : 1;
      const shoulder = r.elbow + 0.2 * h, hip = sit ? r.seat + 0.05 * h : 0.52 * h + 1, neck = shoulder + 0.03 * h, hr = 0.056 * h, head = Math.min(neck + 0.105 * h, sit ? 999 : h + 1 - hr);
      let g = '';
      if (sit) g += seg([[-1, r.seat - 1.2], [-1, 4]], 1.6, '#8b877d') + seg([[-8, 1.4], [7, 1.4]], 2, '#8b877d') + rect(-10, r.seat - 2, 19, 2, '#8b877d', 1) + seg([[-10.5, r.seat + 3], [-10.5, r.seat + 17]], 2, '#8b877d');
      // The table first, so the hands rest on top of it
      if (kind === 'drafting') {
        const dx = BOARD * Math.cos(TILT), mx = bx + dx / 2, my = r.top + RISE / 2;
        g += seg([[mx, my - 1.5], [mx, 1.5]], 2.2, wood) + seg([[mx - 9, 1.2], [mx + 9, 1.2]], 2.2, wood) + `<path d="M${X(bx)} ${Y(r.top)}L${X(bx + dx)} ${Y(r.top + RISE)}V${Y(r.top + RISE - 1.6)}L${X(bx)} ${Y(r.top - 1.6)}Z" class="tbl"/>` + seg([[bx + 4, r.top + 4 * Math.tan(TILT) + 0.5], [bx + 19, r.top + 19 * Math.tan(TILT) + 0.5]], 0.7, '#fff');
      } else {
        g += rect(bx, r.top - tp, bw, tp, wood, 0.4) + rect(bx + (sit ? 16 : 1.5), 0, 2.4, r.top - tp, wood) + rect(bx + bw - 3.9, 0, 2.4, r.top - tp, wood) + (sit ? '' : rect(bx + 3, Math.min(7, r.top / 4), bw - 6, 1.2, wood));
        const st = ';stroke:#8b877d;stroke-width:.5';
        if (sit) { const z = r.top + thick; g += rect(bx + 4, r.top, 18, thick, '#e6e3dc', 0.6, st) + `<path d="M${X(bx + 21)} ${Y(z)}V${Y(z + 10)}H${X(bx + 7)}V${Y(z + 3)}H${X(bx + 10)}V${Y(z + 6)}H${X(bx + 17)}V${Y(z)}Z" style="fill:#e6e3dc;stroke:#8b877d;stroke-width:.5"/><path d="M${X(bx + 8.5)} ${Y(z + 3)}V${Y(z)}" style="stroke:#252522;stroke-width:.5"/>`; }
        else if (kind === 'cutting') g += seg([[bx + 2, r.top + 0.4], [bx + bw - 2, r.top + 0.4]], 0.8, '#fff');
        else g += rect(bx + 2, r.top, kind === 'precise' ? 11 : 20, thick, '#e6e3dc', 0.4, st);
      }
      // Person: legs, body, head, then the near arm with a thin light edge
      if (sit) g += seg([[0, hip], [0.235 * h, hip]], 0.095 * h, olive) + seg([[0.235 * h, hip - 0.01 * h], [0.235 * h, 3]], 0.06 * h, olive) + seg([[0.235 * h, 1.6], [0.235 * h + 6, 1.6]], 3, olive);
      else g += seg([[-1.5, hip], [-2.5, 3]], 0.072 * h, olive) + seg([[1, hip], [1.5, 3]], 0.072 * h, olive) + seg([[-1.5, 1.6], [6, 1.6]], 3, olive);
      g += seg([[0, hip + 0.02 * h], [0, shoulder - 0.045 * h]], 0.125 * h, olive) + seg([[0, shoulder], [0.6, neck + 0.02 * h]], 0.05 * h, olive) + `<circle cx="${X(1)}" cy="${Y(head)}" r="${n(hr)}" style="fill:${olive}"/>`;
      const hx = Math.max(bx + 3.5, Math.sqrt(Math.max(0, (0.2 * h) ** 2 - 100))), hy = kind === 'drafting' ? r.top + (hx - bx) * Math.tan(TILT) + 1.5 : r.top + thick + 1.3, arm = [[0, shoulder - 0.03 * h], [0, r.elbow + 0.02 * h], [hx, hy]];
      g += seg(arm, 0.045 * h + 1, '#f5f4f0') + seg(arm, 0.045 * h, olive);
      g += `<path d="M${X(-24)} ${Y(r.elbow)}H${X(bx + bw + 4)}" style="fill:none;stroke:#252522;stroke-width:.45;stroke-dasharray:2 1.6"/><path d="M${X(-26)} ${Y(0)}H${X(42)}" style="stroke:#252522;stroke-width:.8"/>`;
      g += V(-22, r.elbow) + text(-24, G - r.elbow / 2, r.elbow + ' in', 'end') + V(43, r.top) + text(45, G - r.top / 2, r.top + ' in', 'start') + text(-22, G + 6, 'Your elbow') + text(43, G + 6, kind === 'drafting' ? 'Front edge' : sit || kind === 'cutting' ? 'Table top' : 'Bench top');
      return `<div class="plan sz-plan"><svg viewBox="0 0 107 ${n(G + 11)}" role="img" aria-label="${label}">${g}</svg></div>`;
    }
    return {
      title: 'Your bench height', height, WORK, body,
      fields: [num('hf', 'Your height, feet', 5, 4, 7, 'ft'), num('hi', 'and inches', 8, 0, 11, 'in'), opt('shape', 'Kind of work', 'general', [['heavy', 'Heavy hand work'], ['general', 'General'], ['precise', 'Precise'], ['sewing', 'Sewing'], ['cutting', 'Cutting fabric'], ['drafting', 'Drafting']]), Object.assign(num('t', 'Thickness of the work or machine bed', 2, 0, 8), { only: 'heavy general precise sewing' })],
      calc(v) {
        const h = v.hf * 12 + v.hi, k = v.shape, r = height(h, k, v.t), top = r.top;
        let say, bad = false, third;
        if (k === 'sewing') {
          bad = r.over > 2;
          say = bad ? `A machine bed this tall ends up ${r.over} in above your elbow, because the table cannot go lower than your legs. Set the machine down into the table.` : r.over > 0 ? `A ${top} in table is as low as your legs allow. The machine bed sits ${r.over} in above your elbow, which is close enough.` : `A ${top} in table puts the machine bed at your elbow.`;
          third = ['Chair seat', `${r.seat} in`, 'At a 29 in table, raise the chair and use a footrest'];
        } else if (k === 'drafting') {
          say = `Set the front edge at ${top} in and tilt the board. The middle of the sheet lands just above your elbow.`;
          third = ['Back edge', `${r.back} in`, `A ${BOARD} in deep board at 20 degrees`];
        } else {
          const off = half(top - 36), thing = k === 'cutting' ? 'table' : 'bench';
          bad = top < 24;
          say = bad ? `This works out to ${top} in, too low for a bench. Use low sawhorses, or stand on a sturdy platform beside a higher bench.` : `Make the ${thing} ${top} in high. A standard 36 in ${thing} is ${Math.abs(off) <= 0.5 ? 'close to right for you' : off > 0 ? `${off} in too low for you${off <= 6 ? (k === 'precise' ? ', so add a riser on top' : ', so raise it on blocks') : k === 'precise' ? '. Use a tall riser or build a higher one' : '. Build one to your height'}` : `${0 - off} in too high for this work`}.`;
          third = ['Good range', `${r.lo} to ${r.hi} in`, k === 'heavy' ? 'Lower gives more push' : k === 'precise' ? 'Rest your elbows if you go higher' : 'Pick the end that feels better'];
        }
        const what = k === 'drafting' ? 'Front edge' : k === 'sewing' || k === 'cutting' ? 'Table height' : 'Bench height';
        const label = `Side view of a person ${v.hf} ft ${v.hi} in tall. ${what} ${top} in, elbow ${r.elbow} in from the floor`;
        return { say, bad, stats: [[what, `${top} in`, cm(top)], ['Your elbow', `${r.elbow} in`, k === 'sewing' ? 'Sitting, with shoes on' : 'Standing, with shoes on'], third], plan: draw(h, k, v.t, r, label) };
      },
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['workbench', make]);
})(typeof window !== 'undefined' ? window : globalThis);
