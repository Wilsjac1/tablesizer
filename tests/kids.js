module.exports = (S, a) => {
  const T = S.TOOLS.kids, at = (h) => { const s = T.pick(h); return [s.seat, s.top]; };
  // Ages: Community Playthings and MooreCo charts, EN 1729 age ranges.
  for (const [age, seat, top] of [[2, 8, 16], [3, 10, 18], [4, 12, 20], [5, 12, 20], [6, 12, 20], [7, 14, 22], [8, 14, 22], [9, 16, 25], [10, 16, 25], [12, 18, 28], [14, 18, 29]]) a.deepEqual(at(T.tall(age)), [seat, top], 'age ' + age);
  a.deepEqual(at(43), [12, 20]); a.deepEqual(at(72), [18, 29]);
  a.ok(Math.abs(T.tall(10) - 54.5) < .01 && Math.abs(T.tall(5) * 2.54 - 108.5) < .5);
  let last = [0, 0];
  for (let h = 30; h <= 72; h += .5) { const [s, t] = at(h); a.ok(s >= last[0] && t >= last[1], 'never shrinks'); a.ok(t - s >= 8 && t - s <= 11); last = [s, t]; const r = S.results('kids', { shape: 'height', age: 5, h }); a.ok(!/NaN|undefined|null|Infinity|="-/.test(r), 'height ' + h); }
  for (let g = 2; g <= 14; g += .25) a.ok(!/NaN|undefined|null|Infinity|="-/.test(S.results('kids', { shape: 'age', age: g, h: 43 })), 'age ' + g);
};
