/* What sellers list, from data/table-sizes.json. DATA is written from the file by
   require('./guides/table-sizes-on-sale.js').pack, and tests/onsale.js fails if the two ever differ. */
(function (root) {
  // long: [length, width, stated seats or 0, tables]. round: [width across, stated seats or 0, tables].
  const DATA = {"dining":{"long":[[47.25,35.5,0,1],[48,27.5,0,1],[48,36,0,2],[48,38,0,1],[48,42,0,1],[48,42,4,1],[50.25,27.75,0,1],[54,38,0,1],[57,36,6,1],[60,35.5,6,1],[60,36,0,4],[60,36,6,1],[60,38,0,1],[60,42,0,6],[62,42,0,1],[63,31.5,6,1],[63,35.5,6,1],[64,34,4,1],[64,57,8,1],[66,40,0,1],[66,42,0,1],[68,32.5,0,1],[68,38,6,1],[68.5,32.3,6,1],[69,34,8,1],[69.3,33.9,6,1],[69.9,31.5,6,1],[70,31.5,6,1],[71,39,0,1],[72,36,0,3],[72,36,6,2],[72,36.1,8,1],[72,38,6,1],[72,38,8,1],[72,40,0,1],[72,42,0,14],[72,42,6,4],[72,44,0,1],[72,48,0,1],[72.12,36.06,0,1],[74,46,0,1],[75,36,8,1],[76,36,0,1],[76,36,6,1],[76,44,0,1],[76,46,0,1],[78,36,0,2],[78,38,0,1],[78,41.75,0,1],[78,42,0,1],[79,35,0,1],[79.14,42.92,8,1],[79.75,40,0,1],[79.87,40,6,1],[80,42.25,0,1],[81,38,8,1],[81.25,44,6,1],[84,36,0,1],[84,38,0,1],[84,39,6,1],[84,39,7,1],[84,39,8,1],[84,40,0,1],[84,40,6,1],[84,42,0,3],[84,42,8,1],[84,44,0,1],[84,48,0,2],[84.5,36,8,1],[86,39,10,1],[86,42,0,3],[86,42,8,1],[86,44,8,2],[88,42,0,1],[88,46,0,1],[90,42,0,1],[90,42,8,2],[92,42,0,1],[94.5,44.25,0,1],[96,39,8,2],[96,40,0,1],[96,40,8,1],[96,42,10,1],[96,48,0,3],[98,44,0,1],[98,44,8,1],[108,42,8,1],[108,48,0,1],[110.3,39.5,10,1],[120,42,0,1]],"round":[[34.5,0,1],[36,0,3],[36,2,1],[37.75,0,1],[41.25,4,1],[42,0,4],[42,4,6],[44,4,1],[47,0,1],[47,4,1],[47,6,1],[48,0,12],[48,4,11],[48,6,1],[54,0,11],[54,4,1],[54,6,1],[55,0,1],[59,6,1],[60,0,7],[60,4,2],[60,6,10],[71,10,1],[72,6,2]]},"conference":{"long":[[60,30,4,1],[60,36,0,1],[60,40,6,1],[71,36,0,1],[71,42,0,1],[71.5,41.25,6,2],[71.53,35.98,0,1],[72,36,0,7],[72,47.24,0,1],[84,34,0,1],[84,36,0,2],[84,42,0,1],[84,48,0,1],[94.48,43.3,0,1],[94.5,47.25,0,1],[95,44,0,3],[96,36,0,1],[96,42,0,2],[96,44,0,1],[96,47.2,0,1],[96,47.24,0,1],[96,47.25,0,2],[96,48,0,9],[96,48,8,1],[96,60,0,1],[108,36,0,2],[108,42,0,1],[108,60,0,1],[120,36,0,1],[120,42,0,1],[120,48,0,17],[120,48,10,1],[120,60,0,2],[132,30,0,1],[144,47.25,0,2],[144,48,0,6],[144,48,12,1],[144,48,14,1],[168,48,0,1],[180,60,0,1],[189,47.25,0,1],[192,47.25,0,2],[192,48,0,1],[216,48,0,1],[288,60,0,1],[432,60,0,1]],"round":[[35.5,4,1],[41.38,0,2],[42,0,4],[47,0,1],[48,0,3],[60,0,1]]}};
  const nf = (x) => String(Math.round(x * 100) / 100);
  /** Middle value of [value, count] pairs. */
  function median(pairs) {
    const s = pairs.flatMap(([v, c]) => Array(c).fill(v)).sort((x, y) => x - y), m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }
  const count = (rows) => rows.reduce((t, r) => t + r[r.length - 1], 0);
  const col = (rows, i) => rows.map((r) => [r[i], r[r.length - 1]]);
  const span = (rows, i) => { const v = rows.map((r) => r[i]), lo = Math.min(...v), hi = Math.max(...v); return lo === hi ? nf(lo) : `${nf(lo)} to ${nf(hi)}`; };
  const many = (n) => n === 1 ? '1 table' : `${n} tables`;
  const make = ({ num, opt, diningLength, diningSeats, roundSeats, roundFor }) => {
    // A chair centered on (x, y), turned a quarter at a time or to any angle. Coordinates start past zero so none is negative.
    const seat = (x, y, deg, w) => `<rect x="${nf(x - w / 2)}" y="${nf(y - 7)}" width="${nf(w)}" height="14" rx="4" class="seat" transform="rotate(${nf(deg)} ${nf(x)} ${nf(y)})"/>`;
    /** Long table with n chairs, one at each end once there are more than two. */
    function long(x, y, L, W, n) {
      const ends = n > 2 ? 2 : 0, a = Math.ceil((n - ends) / 2), b = n - ends - a, put = (k, yy, deg) => Array.from({ length: k }, (_, i) => seat(x + L * (i + .5) / k, yy, deg, Math.min(18, L / k - 3))).join('');
      return put(a, y + W + 5, 0) + put(b, y - 5, 0) + (ends ? seat(x - 5, y + W / 2, 90, 18) + seat(x + L + 5, y + W / 2, 90, 18) : '') + `<rect x="${nf(x)}" y="${nf(y)}" width="${nf(L)}" height="${nf(W)}" rx="2" class="tbl"/>`;
    }
    const disc = (cx, cy, D, n) => Array.from({ length: n }, (_, i) => { const t = Math.PI * 2 * i / n, r = D / 2 + 5; return seat(cx + Math.sin(t) * r, cy - Math.cos(t) * r, t * 180 / Math.PI, Math.min(18, Math.PI * D / n - 3)); }).join('') + `<circle cx="${nf(cx)}" cy="${nf(cy)}" r="${nf(D / 2)}" class="tbl"/>`;
    /** One or two tables drawn to the same scale. Each is { L, W, n, t: label }; W missing means round. */
    function picture(list, label) {
      const isRound = !list[0].W, big = Math.max(...list.map((q) => q.L)), V = isRound ? Math.max(200, list.length * (big + 48)) : Math.max(150, big + 44), T = V / 24, mid = (x, y, t) => `<text x="${nf(x)}" y="${nf(y)}" text-anchor="middle" style="font-size:${nf(T)}px">${t}</text>`;
      let y = T * 1.4, out = '';
      if (isRound) {
        const c = V / list.length;
        list.forEach((q, i) => { const cx = c * (i + .5); out += mid(cx, y, q.t[0]) + mid(cx, y + T * 1.35, q.t[1]) + disc(cx, y + T * 2 + 20 + big / 2, q.L, q.n); });
        y += T * 2 + big + 40;
      } else list.forEach((q) => { out += mid(V / 2, y, q.t.join(', ')) + long((V - q.L) / 2, y + T * .7 + 14, q.L, q.W, q.n); y += q.W + T * 2.6 + 30; });
      return `<div class="plan sz-plan"><svg viewBox="0 0 ${nf(V)} ${nf(isRound ? y : y - T * 1.2)}" role="img" aria-label="${label}">${out}</svg></div>`;
    }
    const chairs = (n) => `${n} chairs`;
    const byPeople = (n, isRound) => {
      const S = isRound ? 1 : 2, all = (isRound ? DATA.dining.round : DATA.dining.long).filter((r) => r[S]), kind = isRound ? 'round' : 'long', across = isRound ? 'across' : 'long';
      const stated = [...new Set(all.map((r) => r[S]))].sort((x, y) => x - y), use = stated.find((s) => s >= n) || stated[stated.length - 1], hit = all.filter((r) => r[S] === use), k = count(hit), exact = use === n;
      const L = median(col(hit, 0)), W = isRound ? 0 : median(col(hit, 1)), ours = isRound ? roundFor(n, 24) : diningLength(n, 24), size = isRound ? `${nf(L)} in across` : `${nf(L)} × ${nf(W)} in`;
      const gap = L - ours, more = Math.abs(gap) < .01 ? `the same as our 24 inch rule` : `${nf(Math.abs(gap))} inches ${gap < 0 ? (isRound ? 'smaller' : 'shorter') : (isRound ? 'bigger' : 'longer')} than our 24 inch rule`;
      const top = use < n;
      const say = exact ? `The ${kind} ${k === 1 ? 'table' : 'tables'} sold for ${n} ${k === 1 ? 'is' : 'are typically'} ${nf(L)} inches ${across}, ${more}.` : top ? `No ${kind} table in our data claims ${n} seats. The most any page states is ${use}, at ${nf(L)} inches ${across}.` : `No ${kind} table in our data is sold for exactly ${n}. The next stated size up seats ${use} and is ${nf(L)} inches ${across}.`;
      return {
        say, bad: false,
        stats: [[exact ? 'What sellers list' : `Listed for ${use}`, size, `${k === 1 ? 'One table only' : `Median of ${many(k)}, ${span(hit, 0)} in`}`], ['Our 24 in rule', isRound ? `${nf(ours)} in across` : `${nf(ours)} in long`, `Smallest for ${n} people`], ['Edge per person', `${nf(Math.round(isRound ? Math.PI * L / use : 2 * (L + W) / use))} in`, `Full edge of the listed table, divided by ${use}`]],
        plan: picture([{ L, W, n: use, t: [`Listed for ${use}`, isRound ? `${nf(L)} in across` : `${nf(L)} in long`] }, { L: ours, W: W, n, t: [`Our rule for ${n}`, isRound ? `${nf(ours)} in across` : `${nf(ours)} in long`] }], say),
      };
    };
    // Conference seats use the same math as the planner's size chart: a full 30 inches along the side, plus the ends.
    const bySize = (x, isRound, group) => {
      const all = DATA[group][isRound ? 'round' : 'long'], S = isRound ? 1 : 2, sp = group === 'conference' ? 30 : 24, across = isRound ? 'across' : 'long', what = group === 'conference' ? 'long conference tables' : isRound ? 'round dining tables' : 'long dining tables';
      const reach = Math.min(...all.map((r) => Math.abs(r[0] - x))), tol = Math.max(3, reach), hit = all.filter((r) => Math.abs(r[0] - x) <= tol), k = count(hit), near = reach <= 3, W = isRound ? 0 : median(col(hit, 1));
      const said = hit.filter((r) => r[S]), ks = count(said), theirs = ks ? Math.round(median(col(said, S))) : 0, ours = isRound ? roundSeats(x, sp) : group === 'conference' ? 2 * Math.floor(x / sp) + 2 : diningSeats(x, sp), size = isRound ? `${nf(x)} in across` : `${nf(x)} in long`;
      const say = !near ? `None of the ${count(all)} ${what} we recorded is within 3 inches of ${nf(x)} inches. The closest is ${span(hit, 0).replace(' to ', ' or ')} inches.`
        : ks ? `${ks === 1 ? 'The one page' : 'Pages'} that ${ks === 1 ? 'gives' : 'give'} a seat count near ${nf(x)} inches ${ks === 1 ? 'says' : 'typically say'} ${theirs}. Our ${sp} inch rule says ${ours}.` : `${k} of the ${count(all)} ${what} we recorded ${k === 1 ? 'is' : 'are'} about ${nf(x)} inches ${across}. None states a seat count.`;
      const list = near && ks ? [{ L: x, W, n: theirs, t: ['Sellers say', chairs(theirs)] }] : [];
      list.push({ L: x, W, n: ours, t: [`Our ${sp} in rule`, chairs(ours)] });
      return {
        say, bad: false,
        stats: [[near ? 'Listed near this size' : 'Closest listed size', near ? `${k} of ${count(all)}` : `${span(hit, 0).replace(' to ', ' or ')} in`, isRound ? (near ? 'Within 3 inches' : many(k)) : `${near ? 'Within 3 inches, typical' : 'Typical'} width ${nf(W)} in`], ['Sellers say it seats', near && ks ? (span(said, S) === String(theirs) ? `${theirs} people` : `${span(said, S)} people`) : 'Not stated', near && ks ? `Stated by ${many(ks)}` : 'No seat count at this size'], [`Our ${sp} in rule`, `${ours} people`, size]],
        plan: picture(list, say),
      };
    };
    return {
      title: 'What is sold for your size?',
      fields: [
        opt('shape', 'Look up', 'lp', [['lp', 'Long table by people'], ['rp', 'Round table by people'], ['lz', 'Long table by length'], ['rz', 'Round table by width'], ['cz', 'Conference table by length']]),
        Object.assign(num('n', 'People', 6, 2, 14, ''), { only: 'lp rp' }),
        Object.assign(num('L', 'Table length', 72, 30, 240), { only: 'lz cz' }),
        Object.assign(num('D', 'Width across', 48, 24, 96), { only: 'rz' }),
      ],
      calc(v) {
        if (v.shape === 'lp' || v.shape === 'rp') return byPeople(Math.round(v.n), v.shape === 'rp');
        return v.shape === 'rz' ? bySize(v.D, true, 'dining') : bySize(v.L, false, v.shape === 'cz' ? 'conference' : 'dining');
      },
    };
  };
  Object.assign(make, { DATA, median, count, col });
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['onsale', make]);
})(typeof window !== 'undefined' ? window : globalThis);
