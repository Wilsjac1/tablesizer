module.exports = (S, a) => {
  const { GAMES, biggest } = S.TOOLS.gameroom.data, by = (g, s) => GAMES[g].sizes.find((x) => x.size === s);
  // Pool and ping pong must match the pages that own them
  for (const k in S.POOL) { const p = by('pool', S.POOL[k].name), tight = S.poolRoom(k, 58), easy = S.poolRoom(k, 58, 6); a.deepStrictEqual([p.L, p.W, ...p.need[0], ...p.need[1]], [S.POOL[k].L, S.POOL[k].W, tight.L, tight.W, easy.L, easy.W]); }
  a.strictEqual(GAMES.pool.sizes.length, Object.keys(S.POOL).length);
  const pp = GAMES.pong.sizes[0]; a.deepStrictEqual([pp.L, pp.W, ...pp.need[0], ...pp.need[1]], [S.PONG.L, S.PONG.W, S.PONG_ROOM.tight.L, S.PONG_ROOM.tight.W, S.PONG_ROOM.comfortable.L, S.PONG_ROOM.comfortable.W]);
  // Published: 22 ft shuffleboard needs 27 ft, 28 ft recommended. Foosball room 9 x 9 1/2 ft. Snooker 140.5 + 2 x 58 = 256.5
  a.deepStrictEqual(by('shuffle', '22 ft').need.map((n) => n[0]), [27 * 12, 28 * 12]); a.deepStrictEqual(by('shuffle', '9 ft').need.map((n) => n[0]), [14 * 12, 15 * 12]);
  a.deepStrictEqual(GAMES.foosball.sizes[0].need[1], [114, 108]); a.deepStrictEqual(by('snooker', '12 ft').need[0], [256.5, 186]);
  for (const g in GAMES) GAMES[g].sizes.forEach((s, i, all) => { a.ok(s.need[0][0] <= s.need[1][0] && s.need[0][1] <= s.need[1][1] && s.need[0][0] >= s.need[0][1], g); a.ok(s.need[0][0] > (s.turn ? s.W : s.L) && s.need[0][1] > (s.turn ? s.L : s.W), g); if (i) a.ok(s.L < all[i - 1].L); });
  for (const c of ['0', '1']) for (let rl = 8; rl <= 40; rl++) for (let rw = 8; rw <= 30; rw += 2) {
    const h = S.results('gameroom', { rl, rw, c }), r = { L: Math.max(rl, rw) * 12, W: Math.min(rl, rw) * 12 }, n = Object.keys(GAMES).filter((g) => biggest(g, r, c === '1')).length;
    a.ok(!/NaN|undefined|null|Infinity|-\d/.test(h.replace(/rotate\([^)]*\)/g, '')), `${rl} x ${rw}`); a.strictEqual((h.match(/>Fits</g) || []).length, n); a.ok(h.includes(`${n} of 6`));
    if (rl < 40) a.ok(Object.keys(GAMES).filter((g) => biggest(g, { L: Math.max(rl + 1, rw) * 12, W: Math.min(rl + 1, rw) * 12 }, c === '1')).length >= n, 'a bigger room never fits fewer');
  }
};
