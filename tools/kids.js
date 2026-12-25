/* Kids table and chair height from age or height. Seat and table pairs follow US school charts; the height bands follow EN 1729. Inches. */
(function (root) {
  const make = ({ ft, cm, num, opt }) => {
    /** Average height at each birthday from 2 to 14: middle of the CDC boys' and girls' 50th percentile lines. */
    const AVG = [33.8, 37.3, 40, 42.7, 45.4, 47.9, 50.4, 52.5, 54.5, 56.6, 59.1, 61.7, 63.9];
    const tall = (age) => { const a = Math.min(14, Math.max(2, age)) - 2, i = Math.min(11, Math.floor(a)); return AVG[i] + (AVG[i + 1] - AVG[i]) * (a - i); };
    /** from = shortest child for this set. seat and top in inches, range = what the school charts allow for that seat. */
    const SIZES = [
      { from: 0, seat: 8, top: 16, range: '16', ages: '2' }, { from: 36.6, seat: 10, top: 18, range: '18', ages: '3' },
      { from: 39.5, seat: 12, top: 20, range: '18 to 20', ages: '4 to 6' }, { from: 46.9, seat: 14, top: 22, range: '20 to 22', ages: '7 to 8' },
      { from: 52.4, seat: 16, top: 25, range: '23 to 26', ages: '9 to 11' }, { from: 57.5, seat: 18, top: 28, range: '26 to 30', ages: '12 to 13' },
      { from: 62.6, seat: 18, top: 29, range: '26 to 30', ages: '14 and up' }];
    const pick = (h) => SIZES.filter((s) => h >= s.from).pop();
    const n = (x) => String(Math.round(x * 10) / 10);
    function draw(h, s) {
      const th = .085 * h, tw = .125 * h, k = Math.min(1, Math.max(0, (h - 34) / 30)), hd = h / (5 + 2.2 * k), crown = s.seat + (.57 - .05 * k) * h;
      const chair = .3 * h, knee = .35 * h, tx = .29 * h, len = Math.max(26, .5 * h), content = tx + len + 2, W = content * 1.64, fs = W / 22, m = 4.6 * fs, hi = Math.max(crown, 31) + fs, H = hi + 3;
      const X = (x) => n(m + x), Y = (y) => n(hi - y), line = (p, w, c = '#56614d') => `<path d="M${p.map(([x, y]) => X(x) + ' ' + Y(y)).join('L')}" fill="none" stroke="${c}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
      const hip = [tw / 2 + 1, s.seat + th / 2], sh = [tw / 2 + 2, crown - hd * 1.12 - tw / 2], hand = [tx + .13 * h, s.top + .025 * h], ua = .175 * h, fa = .19 * h;
      const dx = hand[0] - sh[0], dy = hand[1] - sh[1], d = Math.min(Math.hypot(dx, dy), (ua + fa) * .995), g = Math.atan2(dy, dx) - Math.acos((ua * ua + d * d - fa * fa) / (2 * ua * d)), elbow = [sh[0] + ua * Math.cos(g), sh[1] + ua * Math.sin(g)], end = [sh[0] + dx * d / Math.hypot(dx, dy), sh[1] + dy * d / Math.hypot(dx, dy)];
      const arm = [sh, elbow, end], ank = [knee - .01 * h, .035 * h], t = (x, y, s1, a = 'start') => `<text x="${n(x)}" y="${n(y)}" text-anchor="${a}" style="font-size:${n(fs)}px">${s1}</text>`;
      const rule = (x, y, dir) => `<path d="M${n(x)} ${Y(0)}V${Y(y)}M${n(x - 1)} ${Y(y)}h2M${n(x - 1)} ${Y(0)}h2" fill="none" stroke="#252522" stroke-width="${n(fs / 14)}"/>${t(x + dir * fs * .5, hi - y / 2 - fs * .15, `${y} in`, dir < 0 ? 'end' : 'start')}${t(x + dir * fs * .5, hi - y / 2 + fs, dir < 0 ? 'seat' : 'table', dir < 0 ? 'end' : 'start')}`;
      const ghost = s.top <= 25 ? `<path d="M${X(tx + len * .3)} ${Y(29)}H${X(tx + len)}V${Y(s.top + .6)}" fill="none" stroke="#8b877d" stroke-width="${n(fs / 12)}" stroke-dasharray="${n(fs / 3)} ${n(fs / 3)}"/>${t(m + tx + len, hi - 29 - fs * .4, 'Adult table 29 in', 'end')}` : '';
      const wood = (x, y, w, hh) => `<rect class="tbl" x="${X(x)}" y="${Y(y)}" width="${n(w)}" height="${n(hh)}"/>`;
      return `<div class="plan sz-plan"><svg viewBox="0 0 ${n(W)} ${n(H)}" role="img" aria-label="Side view of a child ${ft(h)} tall on a ${s.seat} inch chair at a ${s.top} inch high table">`
        + `<path d="M0 ${Y(0)}H${n(W)}" stroke="#8b877d" stroke-width="${n(fs / 14)}"/>${ghost}`
        + line([[-.5, s.seat], [-2, s.seat + .3 * h]], 1, '#252522') + line([[0, s.seat - .5], [-1.5, .5]], 1, '#252522') + line([[chair - 2, s.seat - .5], [chair - 1, .5]], 1, '#252522') + line([[0, s.seat - .5], [chair, s.seat - .5]], 1, '#252522')
        + line([hip, [knee, s.seat + th / 2]], th) + line([[knee, s.seat + th / 2 - .01 * h], ank], .062 * h) + line([ank, [knee + .085 * h, .022 * h]], .044 * h) + line([hip, sh], tw) + line([sh, [sh[0] + .3, crown - hd * .6]], .055 * h)
        + `<ellipse cx="${X(sh[0] + .02 * h)}" cy="${Y(crown - hd / 2)}" rx="${n(hd * .41)}" ry="${n(hd / 2)}" fill="#56614d"/>`
        + wood(tx + 2, s.top - 1, 1.4, s.top - 1) + wood(tx + len - 3.4, s.top - 1, 1.4, s.top - 1) + wood(tx, s.top, len, 1)
        + line(arm, .066 * h, '#e9ece3') + line(arm, .046 * h)
        + rule(m - fs * .9 - 1.5, s.seat, -1) + rule(m + content + fs * .3, s.top, 1) + '</svg></div>';
    }
    return {
      title: 'Find the right height', SIZES, tall, pick,
      fields: [opt('shape', 'Size by', 'age', [['age', 'Age'], ['height', 'Height']]), Object.assign(num('age', 'Age', 5, 2, 14, 'years'), { only: 'age' }), Object.assign(num('h', 'Child’s height', 43, 30, 72), { only: 'height' })],
      calc(v) {
        const by = v.shape === 'age', h = by ? tall(v.age) : v.h, s = pick(h), next = SIZES[SIZES.indexOf(s) + 1], a = s.seat === 8 || s.seat === 18 ? 'an' : 'a';
        return {
          say: `${by ? `An average ${n(v.age)}-year-old is about ${ft(h)} tall and fits` : `A child ${ft(h)} tall fits`} ${a} ${s.seat} in chair at a ${s.top} in table.`,
          stats: [['Chair seat', `${s.seat} in`, cm(s.seat) + ', feet flat on the floor'], ['Table top', `${s.top} in`, `${cm(s.top)}, ${s.top - s.seat} in above the seat`], ['Good until', next ? ft(Math.ceil(next.from)) : 'Grown', next ? `Then ${next.seat === s.seat ? 'a' : `${next.seat} in chair,`} ${next.top} in table` : 'This is adult dining size']],
          plan: draw(h, s),
        };
      },
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['kids', make]);
})(typeof window !== 'undefined' ? window : globalThis);
