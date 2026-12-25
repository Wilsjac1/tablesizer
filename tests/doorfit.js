module.exports = (S, a) => {
  const T = S.TOOLS.doorfit, d = S.defaults('doorfit'), near = (x, y, m) => a.ok(Math.abs(x - y) < .01, `${m}: ${x} vs ${y}`);
  // Moving ladder: (a^2/3 + b^2/3)^3/2, and 2 root 2 in a unit hall
  near(T.corner(0, 1, 1).l, 2 * Math.SQRT2, 'unit hall'); near(T.corner(0, 60, 36).l, (60 ** (2 / 3) + 36 ** (2 / 3)) ** 1.5, 'uneven halls'); near(T.corner(2, 36, 36).l, 72 * Math.SQRT2 - 4, 'with thickness');
  // Carver: a thin 1 in panel in a 30 x 80 door. The 3-4-5 case: a line 50 long fits a 30 x 40 box exactly
  a.ok(T.tilt(49.9, .01, 30, 40).s >= 0); a.ok(T.tilt(50.2, .01, 30, 40).s < 0); a.ok(T.tilt(30, 36, 30, 36).s >= 0); a.ok(T.tilt(30.1, 36, 30, 36).s < 0);
  // Door turn: thin pieces go, a block as thick as the door needs its whole length in the hall
  a.ok(T.doorTurn(96, 2, 30, 36)); a.ok(!T.doorTurn(96, 30, 30, 36)); a.ok(T.doorTurn(36, 30, 30, 36)); a.ok(!T.doorTurn(40, 31, 30, 100));
  const ok = (o) => T.fit({ ...d, ...o }).ok;
  a.ok(ok({}) && !ok({ T: 30 }) && ok({ L: 60, W: 36, T: 30 })); a.ok(!ok({ L: 120, W: 84 }), 'an 84 in wide top cannot go through a 30 x 79 door: the diagonal is 84.5 but the top has thickness');
  a.ok(ok({ shape: 'hall' }) && !ok({ shape: 'hall', L: 99 })); a.ok(ok({ shape: 'lift' }) && !ok({ shape: 'lift', T: 30 })); a.ok(!ok({ shape: 'stair', sw: 24, T: 30, W: 40 }));
  // Bigger pieces never fit where smaller ones fail, wider openings never hurt, and every answer is clean
  const room = { door: ['dw', 'dh', 'hall'], hall: ['a', 'b', 'ceil'], lift: ['cw', 'cd', 'ch', 'ew', 'eh'], stair: ['sw', 'head', 'land'] };
  for (const shape in room) for (const L of [24, 60, 96, 144, 192]) for (const W of [18, 36, 48, 84]) for (const Th of [1, 2, 6, 24, 30, 44]) {
    const v = { ...d, shape, L, W, T: Th }, y = T.fit(v).ok, m = `${shape} ${L}x${W}x${Th}`;
    if (y) { for (const k of room[shape]) a.ok(T.fit({ ...v, [k]: v[k] + 7 }).ok, m + ' wider ' + k); for (const k of ['L', 'W', 'T']) a.ok(T.fit({ ...v, [k]: v[k] * .9 }).ok, m + ' smaller ' + k); }
    for (const e of ['min', 'max']) { const x = { ...v }; for (const f of T.fields) if (room[shape].includes(f.k)) x[f.k] = f[e]; for (const w of [v, x]) { const h = S.results('doorfit', w); a.ok(!/NaN|undefined|null|Infinity|-\d/.test(h.replace(/rotate\([^)]*\)/g, '')), m + e + h.slice(0, 200)); a.equal(/class="warn"/.test(h), !T.fit(w).ok, m); } }
  }
};
