/* Stool finder: surface height in, seat height and stools that fit out. Seat sits 10 to 12 in below the top; one place is never under 24 in. */
(function (root) {
  const make = ({ half, cm, num }) => {
    const KINDS = [[20.5, 'dining chairs', 'A dining chair'], [22.75, 'adjustable stools', 'Between chair and counter stool'], [27.8, 'counter stools', 'Sold as counter height'], [32.25, 'bar stools', 'Sold as bar height'], [99, 'extra-tall stools', 'Sold as extra tall or spectator']];
    /** 10 to 12 in under the top, and at least 9 in under a thick top or rail. */
    function seat(H, under) { const hi = Math.floor(2 * Math.min(H - 10, H - under - 9)) / 2; return { hi, lo: half(Math.min(H - 12, hi - 1.5)) }; }
    const gapFor = (w) => w <= 18 ? 6 : 8, pitch = (w) => Math.max(24, w + gapFor(w)), count = (R, w) => Math.floor(R / pitch(w));
    function draw(H, under, s, R, w, n, label) {
      const wide = Math.max(R, 58), fs = wide * .081, pad = fs * .3, x0 = fs * 4.4 + (wide - R) / 2, W = wide + fs * 8.6, top = fs * 2.1, F = top + H, y = (h) => F - h, f = (v) => String(Math.round(v * 100) / 100), ink = '#252522', pick = s.show;
      const t = (x, yy, str, a = 'middle') => `<text x="${f(x)}" y="${f(yy)}" text-anchor="${a}" style="font-size:${f(fs)}px">${str}</text>`, line = (d, c = ink, sw = fs / 14) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(sw)}"/>`, k = fs * .28;
      const vd = (x, a, b) => line(`M${f(x)} ${f(y(a))}V${f(y(b))}M${f(x - k)} ${f(y(a))}H${f(x + k)}M${f(x - k)} ${f(y(b))}H${f(x + k)}`);
      const stool = (cx) => { const r = w / 2 - 1, sy = y(pick), foot = y(Math.max(5, pick * .36)); return line(`M${f(cx - r + 1.5)} ${f(sy + 1)}L${f(cx - r)} ${f(F)}M${f(cx + r - 1.5)} ${f(sy + 1)}L${f(cx + r)} ${f(F)}M${f(cx - r + .6)} ${f(foot)}H${f(cx + r - .6)}`, ink, 1.1) + `<rect x="${f(cx - w / 2)}" y="${f(sy)}" width="${f(w)}" height="2.4" rx="1" class="seat"/>`; };
      let s1 = `<rect x="${f(x0 + 1.5)}" y="${f(top + 1)}" width="${f(R - 3)}" height="${f(H - 1)}" fill="#e6e3dc"/>` + (under > 1.5 ? `<rect x="${f(x0 + 1)}" y="${f(top + 1)}" width="${f(R - 2)}" height="${f(under - 1)}" fill="#8b877d"/>` : '')
        + `<rect x="${f(x0)}" y="${f(top)}" width="${f(R)}" height="${f(Math.min(1.5, under))}" class="tbl"/>` + line(`M${f(pad)} ${f(F)}H${f(W - pad)}`, ink, fs / 9);
      for (let i = 0; i < n; i++) s1 += stool(x0 + R * (i + .5) / n);
      const lx = x0 - fs * .6, rx = x0 + R + fs * .6, ty = top - fs * .65;
      s1 += vd(lx, 0, H) + t(lx - fs * .5, y(H / 2) + fs * .35, H + ' in', 'end') + vd(rx, 0, pick) + t(rx + fs * .5, y(pick / 2) + fs * .35, pick + ' in', 'start');
      s1 += line(`M${f(x0)} ${f(ty)}H${f(x0 + R)}M${f(x0)} ${f(ty - k)}V${f(ty + k)}M${f(x0 + R)} ${f(ty - k)}V${f(ty + k)}`) + t(x0 + R / 2, ty - fs * .5, R + ' in');
      return `<div class="plan sz-plan"><svg viewBox="0 0 ${f(W)} ${f(F + fs * .4)}" style="max-width:560px" role="img" aria-label="${label}">${s1}</svg></div>`;
    }
    return {
      title: 'Find your stool',
      fields: [num('H', 'Counter or table height', 36, 28, 47), num('u', 'Top thickness, with any rail', 1.5, .5, 6), num('R', 'Length to fill', 72, 36, 240), num('w', 'Stool width, with arms', 17, 14, 26)],
      calc(v) {
        const H = half(v.H), u = Math.min(6, Math.max(.5, v.u)), R = Math.round(v.R), w = Math.round(v.w), s = seat(H, u), mid = (s.lo + s.hi) / 2, kind = KINDS.find((k) => mid <= k[0]), n = count(R, w);
        s.show = [18, 24, 26, 30, 34].find((x) => x >= s.lo && x <= s.hi) || s.lo;
        const say = `Look for ${kind[1]} with a seat ${s.lo} to ${s.hi} in high. ${n === 1 ? 'One fits' : n + ' fit'} along ${R} in.`, gap = Math.round(R / n - w);
        return { say, stats: [['Seat height', `${s.lo} to ${s.hi} in`, `${Math.round(s.lo * 2.54)} to ${cm(s.hi)}. ${kind[2]}`], ['Stools', String(n), `${pitch(w)} in or more for each`], ['Knee room', `${half(H - u - s.hi)} to ${half(H - u - s.lo)} in`, 'Seat to the underside']],
          plan: draw(H, u, s, R, w, n, `Front view of ${n} stool${n > 1 ? 's' : ''}, ${w} in wide with ${s.show} in seats, at a surface ${H} in high and ${R} in long`), lo: s.lo, hi: s.hi, n, kind: kind[1], pitch: pitch(w), gap };
      },
    };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['stool', make]);
})(typeof window !== 'undefined' ? window : globalThis);
