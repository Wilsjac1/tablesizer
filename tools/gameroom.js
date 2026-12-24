/* Game room: which games fit in a room, each drawn to scale with the space players need. */
(function (root) {
  const CUE = 58; // the standard cue: 58 in, or 4 ft 10 in for snooker
  // Playing surface and players' space. need = [tight, comfortable], each [long side, short side] of the room in inches.
  const POOL = [['9 ft', 100, 50], ['Pro 8 ft', 92, 46], ['8 ft', 88, 44], ['7 ft', 76, 38]];
  const AIR = [['8 ft', 99.5, 51.25], ['7 ft', 85.5, 45.5]];
  const SHUFFLE = [22, 20, 18, 16, 14, 12, 9];
  const around = (L, W, a) => [L + 2 * a, W + 2 * a];
  const GAMES = {
    foosball: { name: 'Foosball', sizes: [{ size: 'Standard', L: 56, W: 30, turn: true, need: [[102, 84], [114, 108]] }] },
    air: { name: 'Air hockey', sizes: AIR.map(([size, L, W]) => ({ size, L, W, need: [[L + 48, W + 24], [L + 72, W + 48]] })) },
    shuffle: { name: 'Shuffleboard', sizes: SHUFFLE.map((f) => ({ size: f + ' ft', L: f * 12, W: 30, need: [[f * 12 + 60, 54], [f * 12 + 72, 78]] })) },
    pong: { name: 'Ping pong', sizes: [{ size: 'Full size', L: 108, W: 60, need: [[228, 132], [336, 162]] }] },
    pool: { name: 'Pool', sizes: POOL.map(([size, L, W]) => ({ size, L, W, need: [around(L, W, CUE), around(L, W, CUE + 6)] })) },
    snooker: { name: 'Snooker', sizes: [{ size: '12 ft', L: 140.5, W: 70, need: [around(140.5, 70, CUE), around(140.5, 70, CUE + 6)] }, { size: '10 ft', L: 120, W: 60, need: [[240, 180], [252, 192]] }] },
  };
  const fit = (room, need) => room.L >= need[0] && room.W >= need[1];
  /** The biggest size of a game that fits, or null. */
  const biggest = (g, room, easy) => GAMES[g].sizes.find((s) => fit(room, s.need[easy ? 1 : 0])) || null;
  const n1 = (x) => String(Math.round(x * 10) / 10);
  /** Players as [x, y] offsets from the middle of the table, in the room's own direction. */
  const players = (g, t) => {
    const a = t.L / 2, b = t.W / 2;
    if (g === 'foosball') return [[b + 14, 0 - 12], [b + 14, 12], [0 - b - 14, 0 - 12], [0 - b - 14, 12]];
    if (g === 'shuffle') return [[0 - a - 13, 0], [a + 13, 0]];
    if (g === 'pool' || g === 'snooker') return [[0 - a - 26, 6]];
    return [[0 - a - (g === 'pong' ? 24 : 11), 0], [a + (g === 'pong' ? 24 : 11), 0]];
  };
  function draw(g, room, s, ok, need, label) {
    const W = Math.max(room.L, s.turn ? s.W : s.L) + 12, D = Math.max(room.W, s.turn ? s.L : s.W) + 12, cx = W / 2, cy = D / 2, tw = s.turn ? s.W : s.L, th = s.turn ? s.L : s.W, x = cx - tw / 2, y = cy - th / 2, thin = 'vector-effect="non-scaling-stroke"';
    const R = (x1, y1, w, h, r, more) => `<rect x="${n1(x1)}" y="${n1(y1)}" width="${n1(w)}" height="${n1(h)}" rx="${r}" ${more}/>`, line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${thin}/>`;
    let o = R(cx - room.L / 2, cy - room.W / 2, room.L, room.W, 0, `fill="#fff" stroke="${ok ? '#252522' : '#9b3324'}" stroke-width="2" ${thin}`);
    if (ok) o += R(cx - need[0] / 2, cy - need[1] / 2, need[0], need[1], 0, `fill="#e9ece3" stroke="#56614d" stroke-width="1.2" stroke-dasharray="4 4" ${thin}`);
    const wood = ok ? '#8a6f5b' : '#8b877d', felt = ok ? '#56614d' : '#b9b5aa';
    if (g === 'pool' || g === 'snooker') {
      o += R(x - 5, y - 5, tw + 10, th + 10, 3, `fill="${wood}"`) + R(x, y, tw, th, 0, `fill="${felt}"`);
      for (const px of [x, cx, x + tw]) for (const py of [y, y + th]) o += `<circle cx="${n1(px)}" cy="${n1(py)}" r="2.6" fill="#252522"/>`;
      if (ok) o += line(`M${n1(x - 40)} ${n1(cy)}H${n1(x + 18)}`, '#252522', 1.8) + `<circle cx="${n1(x + 21)}" cy="${n1(cy)}" r="2" fill="#fff"/>`;
    } else if (g === 'pong') o += R(x, y, tw, th, 0, `fill="${felt}"`) + line(`M${n1(x)} ${n1(cy)}H${n1(x + tw)}`, '#fff', 1) + line(`M${n1(cx)} ${n1(y - 6)}V${n1(y + th + 6)}`, '#252522', 1.8);
    else if (g === 'air') o += R(x, y, tw, th, 8, `fill="${wood}"`) + R(x + 4, y + 4, tw - 8, th - 8, 5, 'fill="#fff"') + line(`M${n1(cx)} ${n1(y + 4)}V${n1(y + th - 4)}`, felt, 1.2) + `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="7" fill="none" stroke="${felt}" stroke-width="1.2" ${thin}/>` + [x + 14, x + tw - 14].map((p) => `<circle cx="${n1(p)}" cy="${n1(cy)}" r="2.6" fill="${felt}"/>`).join('');
    else if (g === 'shuffle') { o += R(x, y, tw, th, 2, `fill="${felt}"`) + R(x + 8, y + 5, tw - 16, 20, 0, `fill="${ok ? '#8a6f5b' : '#e6e3dc'}"`) + line(`M${n1(x + 20)} ${n1(y + 5)}v20M${n1(x + tw - 20)} ${n1(y + 5)}v20`, '#fff', 1); for (const [p, q] of [[.3, 9], [.36, 15], [.72, 20]]) o += `<circle cx="${n1(x + tw * p)}" cy="${n1(y + q)}" r="1.9" fill="#fff"/>`; }
    else {
      o += R(x, y, tw, th, 2, `fill="${wood}"`) + R(x + 3, y + 4, tw - 6, th - 8, 0, `fill="${felt}"`);
      for (let i = 0; i < 8; i++) { const ry = y + 7 + (i * (th - 14)) / 7, side = i % 2 ? 1 : 0; o += line(`M${n1(x - (side ? 4 : 12))} ${n1(ry)}H${n1(x + tw + (side ? 12 : 4))}`, '#252522', .9); }
    }
    if (ok) for (const [px, py] of players(g, s)) o += `<circle cx="${n1(cx + px)}" cy="${n1(cy + py)}" r="7" fill="#56614d" stroke="#fff" stroke-width="1" ${thin}/>`;
    return `<svg viewBox="0 0 ${n1(W)} ${n1(D)}" role="img" aria-label="${label}">${o}</svg>`;
  }
  const make = (H) => {
    const ft = H.ft, nm = (need) => `${ft(need[0])} × ${ft(need[1])}`;
    return { title: 'Which games fit your room?', data: { GAMES, biggest, fit },
      fields: [H.num('rl', 'Room length', 20, 8, 40, 'ft'), H.num('rw', 'Room width', 14, 8, 30, 'ft'), H.opt('c', 'Space to play', '0', [['0', 'Just enough'], ['1', 'Comfortable']])],
      calc(v) {
        const room = H.feet(v), easy = v.c === '1', ids = Object.keys(GAMES), got = ids.map((g) => [g, biggest(g, room, easy)]), yes = got.filter((x) => x[1]), no = got.filter((x) => !x[1]).map((x) => GAMES[x[0]].name.toLowerCase());
        const pick = (g) => { const b = biggest(g, room, easy); return b ? b.size : 'None'; }, join = (a) => a.length < 3 ? a.join(' and ') : a.slice(0, a.length - 1).join(', ') + ' and ' + a[a.length - 1];
        const an = [8, 11, 18].includes(Math.floor(room.L / 12)) ? 'an' : 'a', say = yes.length === ids.length ? `All six games fit ${an} ${ft(room.L)} × ${ft(room.W)} room, one at a time.` : !yes.length ? `None of these games fit ${an} ${ft(room.L)} × ${ft(room.W)} room with space to play. Look at a mini or tabletop version.` : `${yes.length} of 6 ${yes.length === 1 ? 'game fits' : 'games fit'}, one at a time. No room for ${join(no)}.`;
        return { say, bad: !yes.length, stats: [['Games that fit', `${yes.length} of 6`, `In ${ft(room.L)} × ${ft(room.W)}`], ['Longest shuffleboard', pick('shuffle'), 'Table length'], ['Largest pool table', pick('pool'), 'With a 58 in cue']],
          plan: `<ul class="setups">${got.map(([g, b]) => { const s = b || GAMES[g].sizes[GAMES[g].sizes.length - 1], need = s.need[easy ? 1 : 0], full = `${GAMES[g].name}${GAMES[g].sizes.length > 1 ? ', ' + s.size : ''}`; return `<li>${draw(g, room, s, !!b, need, `${full} in a room ${ft(room.L)} by ${ft(room.W)}: ${b ? 'fits' : 'does not fit'}`)}<b>${full}</b><span class="n"${b ? '' : ' style="color:#9b3324"'}>${b ? 'Fits' : 'Too big'}</span><span>Needs ${nm(need)}</span></li>`; }).join('')}</ul>` };
      } };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else (root.TABLESIZER_TOOLS = root.TABLESIZER_TOOLS || []).push(['gameroom', make]);
})(typeof window !== 'undefined' ? window : globalThis);
