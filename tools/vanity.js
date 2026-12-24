/* Makeup vanity height, stool and mirror from the person's height. Body shares are US Army survey means (3,982 people), plus 1 in for shoes. Inches. */
(function (root) {
  const make = ({ ft, half, cm, num, opt }) => {
    /** seat: back of the knee. knee: top of the bent knee. eye: seated eye height above the seat. Vanity top is 12 in over the seat: a 1 in top and 11 in of lap room. */
    const fit = (h, top) => {
      const own = half(h * .243 + 1), best = own + 12, t = top || best, seat = t - 12, lift = Math.max(0, seat - own), knee = lift + h * .317 + 1;
      return { own, best, top: t, seat, lift, knee, clear: half(knee + 1), eye: half(seat + h * .452) };
    };
    const n = (x) => String(Math.round(x * 10) / 10);
    function draw(h, f) {
      const th = .078 * h, tw = .115 * h, hd = .132 * h, crown = f.seat + .521 * h, tx = .3 * h, dep = 18, wall = tx + dep + 1, content = wall + 1, W = content * 1.78, fs = W / 22, m = 4 * fs, hi = Math.max(crown, f.eye + 12) + fs * .8, H = hi + 2;
      const X = (x) => n(m + x), Y = (y) => n(hi - y), line = (p, w, c = '#56614d') => `<path d="M${p.map(([x, y]) => X(x) + ' ' + Y(y)).join('L')}" fill="none" stroke="${c}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
      const hy = f.seat + th / 2, hip = [tw / 2 + 1, hy], sh = [tw / 2 + 2, crown - hd * 1.18 - tw / 2], face = [sh[0] + .035 * h, crown - hd / 2], knee = .335 * h, ky = Math.max(hy, f.knee - th / 2), foot = f.lift;
      const ua = .18 * h, fa = .185 * h, hand = [face[0] + .075 * h, face[1] - .03 * h], dx = hand[0] - sh[0], dy = hand[1] - sh[1], d = Math.min(Math.hypot(dx, dy), (ua + fa) * .99), g = Math.atan2(dy, dx) - Math.acos((ua * ua + d * d - fa * fa) / (2 * ua * d)), elbow = [sh[0] + ua * Math.cos(g), sh[1] + ua * Math.sin(g)], arm = [sh, elbow, hand];
      const t = (x, y, s, a = 'start') => `<text x="${n(x)}" y="${n(y)}" text-anchor="${a}" style="font-size:${n(fs)}px">${s}</text>`, thin = `fill="none" stroke="#252522" stroke-width="${n(fs / 14)}"`;
      const rx = m + content + fs * .5, lx = m - fs * .5, mark = (y, a, b) => `<path d="M${n(rx - 1)} ${Y(y)}h2" ${thin}/>${t(rx + fs * .5, hi - y - fs * .1, a)}${t(rx + fs * .5, hi - y + fs * 1.05, b)}`;
      const lo = Math.max(f.top + 1, f.eye - 12), rect = (x, y, w, hh, c, e = '') => `<rect x="${X(x)}" y="${Y(y)}" width="${n(w)}" height="${n(hh)}" fill="${c}"${e}/>`;
      return `<div class="plan sz-plan"><svg viewBox="0 0 ${n(W)} ${n(H)}" role="img" aria-label="Side view of a person ${ft(h)} tall at a ${n(f.top)} inch vanity on a ${n(f.seat)} inch stool, mirror centered ${n(f.eye)} inches up">`
        + `<path d="M0 ${Y(0)}H${n(W)}" stroke="#8b877d" stroke-width="${n(fs / 14)}"/>` + rect(wall, hi, 1, hi, '#8b877d')
        + rect(wall - .9, f.eye + 12, .9, f.eye + 12 - lo, '#252522')
        + `<path d="M${X(face[0] + hd * .42)} ${Y(f.eye)}H${X(wall - 1.2)}" fill="none" stroke="#8b877d" stroke-width="${n(fs / 12)}" stroke-dasharray="${n(fs / 4)} ${n(fs / 4)}"/>`
        + (f.lift > 1 ? rect(knee - .06 * h, f.lift, .17 * h, f.lift, '#dedad1', ' stroke="#8b877d" stroke-width=".3"') : '')
        + line([[1.5, f.seat - 1], [.5, .5]], 1, '#252522') + line([[.27 * h - 1.5, f.seat - 1], [.27 * h - .5, .5]], 1, '#252522') + rect(-.5, f.seat, .27 * h + 1, 1.6, '#252522', ' rx=".8"')
        + line([hip, [knee, ky]], th) + line([[knee, ky], [knee + .005 * h, foot + .035 * h]], .056 * h) + line([[knee + .005 * h, foot + .022 * h], [knee + .085 * h, foot + .02 * h]], .038 * h) + line([hip, sh], tw) + line([sh, [face[0] - .012 * h, crown - hd * .6]], .05 * h)
        + `<ellipse cx="${X(face[0])}" cy="${Y(crown - hd / 2)}" rx="${n(hd * .4)}" ry="${n(hd / 2)}" fill="#56614d"/>`
        + `<rect class="tbl" x="${X(tx)}" y="${Y(f.top)}" width="${dep}" height="1"/><rect class="tbl" x="${X(wall - 2.6)}" y="${Y(f.top - 1)}" width="1.4" height="${n(f.top - 1)}"/><rect class="tbl" x="${X(tx + .6)}" y="${Y(f.top - 1)}" width="1.4" height="${n(f.top - 1)}" opacity=".45"/>`
        + line(arm, .06 * h, '#e9ece3') + line(arm, .042 * h)
        + `<path d="M${n(lx)} ${Y(0)}V${Y(f.seat)}M${n(lx - 1)} ${Y(0)}h2M${n(lx - 1)} ${Y(f.seat)}h2M${n(rx)} ${Y(0)}V${Y(f.eye)}M${n(rx - 1)} ${Y(0)}h2" ${thin}/>`
        + t(lx - fs * .5, hi - f.seat / 2 - fs * .1, n(f.seat) + ' in', 'end') + t(lx - fs * .5, hi - f.seat / 2 + fs * 1.05, 'stool', 'end') + mark(f.top, n(f.top) + ' in', 'top') + mark(f.eye, n(f.eye) + ' in', 'mirror') + '</svg></div>';
    }
    return {
      title: 'Fit it to your height', fit,
      fields: [num('hf', 'Your height, feet', 5, 4, 6, 'ft'), num('hi', 'and inches', 6, 0, 11, 'in'), opt('top', 'Vanity', 'best', [['best', 'Built to fit'], ['30', '30 in high'], ['32', '32 in high'], ['36', '36 in bathroom']])],
      calc(v) {
        const h = v.hf * 12 + v.hi, f = fit(h, v.top === 'best' ? 0 : +v.top), low = f.own - f.seat;
        const say = v.top === 'best' ? `At ${ft(h)}, a vanity ${n(f.top)} in high with ${f.seat === 18 ? 'an' : 'a'} ${n(f.seat)} in stool suits you.` : f.lift > 1 ? `A ${v.top} in vanity needs a ${n(f.seat)} in stool. That is ${n(f.lift)} in higher than your legs, so add a footrest.` : low > 1 ? `A ${v.top} in vanity is ${n(f.best - f.top)} in low for you. Use ${f.seat === 18 ? 'an' : 'a'} ${n(f.seat)} in stool, and avoid a drawer over your lap.` : `A ${v.top} in vanity suits you well with ${f.seat === 18 ? 'an' : 'a'} ${n(f.seat)} in stool.`;
        return { say, bad: f.lift > 8, stats: [['Vanity top', `${n(f.top)} in`, `Leave ${n(f.clear)} in clear under it for your knees`], ['Stool seat', `${n(f.seat)} in`, f.lift > 1 ? `Footrest about ${Math.round(f.lift)} in high` : cm(f.seat) + ', feet flat on the floor'], ['Mirror center', `${n(f.eye)} in`, 'Your eye level when seated']], plan: draw(h, f) };
      },
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['vanity', make]);
})(typeof window !== 'undefined' ? window : globalThis);
