module.exports = (S, a, fs) => {
  const G = require('../guides/table-sizes-on-sale.js'), make = require('../tools/onsale.js'), R = G.FILE.rows, D = R.filter((r) => r.group === 'dining');
  // The numbers inside the calculator are exactly what the data file gives.
  a.deepEqual(make.DATA, G.pack(R), 'tools/onsale.js is out of date with data/table-sizes.json');
  // The file: size, sellers, every row sourced, no repeats, sane numbers.
  a.ok(R.length >= 120 && new Set(D.map((r) => r.seller)).size >= 12);
  a.equal(new Set(R.map((r) => [r.url, r.product, r.length_in, r.width_in, r.height_in].join('|'))).size, R.length, 'a table is listed twice');
  for (const r of R) {
    a.ok(/^https:\/\/\S+$/.test(r.url) && r.product && r.seller, 'row ' + r.id); a.ok(r.length_in >= r.width_in && r.width_in >= 18 && r.length_in <= 480, 'row ' + r.id);
    a.ok(r.height_in === null || (r.height_in >= 24 && r.height_in <= 44), 'height, row ' + r.id); a.ok(r.seats_max === null || (Number.isInteger(r.seats_max) && r.seats_max >= 2 && r.seats_max <= 30 && (r.seats_min || 1) <= r.seats_max), 'seats, row ' + r.id);
    a.ok(!Object.keys(r).some((k) => /price|star|rating/i.test(k)));
    if (r.shape === 'round') a.equal(r.length_in, r.width_in, 'row ' + r.id);
  }
  // The CSV says the same as the JSON.
  const parse = (line) => [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)].map((m) => m[1].replace(/^"|"$/g, '').replace(/""/g, '"')).slice(0, 12);
  const [head, ...lines] = fs.readFileSync('data/table-sizes.csv', 'utf8').trim().split(/\r?\n/), keys = head.split(',');
  a.equal(lines.length, R.length); lines.forEach((l, i) => { const c = parse(l); keys.forEach((k, j) => { const want = R[i][k]; a.equal(c[j], want === null ? '' : k === 'extends' ? (want ? 'yes' : 'no') : String(want), `CSV row ${i + 1} ${k}`); }); });
  // Medians worked out a second way, straight from the rows.
  const med = (x) => { x = [...x].sort((p, q) => p - q); return (x[(x.length - 1) >> 1] + x[x.length >> 1]) / 2; };
  const calc = (v) => S.TOOLS.onsale.calc({ ...S.defaults('onsale'), ...v });
  for (const n of [4, 6, 8, 10]) { const x = D.filter((r) => r.seats_max === n && r.length_in > r.width_in), s = calc({ shape: 'lp', n }).stats; a.equal(s[0][1].split(' ')[0], String(med(x.map((r) => r.length_in)))); a.equal(s[1][1], S.diningLength(n, 24) + ' in long'); }
  a.ok(calc({ shape: 'lp', n: 6 }).stats[0][1].startsWith('72 ×') && calc({ shape: 'lp', n: 8 }).stats[0][1].startsWith('85.25 ×'));
  a.equal(calc({ shape: 'rp', n: 4 }).stats[0][1], '48 in across'); a.equal(calc({ shape: 'rp', n: 6 }).stats[0][1], '60 in across');
  a.ok(/No long table/.test(calc({ shape: 'lp', n: 14 }).say) && /exactly 5/.test(calc({ shape: 'lp', n: 5 }).say));
  a.ok(/^\d+ of \d+$/.test(calc({ shape: 'lz', L: 72 }).stats[0][1])); for (const [L, n] of [[60, 6], [90, 8], [120, 10], [240, 18]]) a.equal(calc({ shape: 'cz', L }).stats[2][1], n + ' people'); // same as the conference table size chart
  // Every input gives three clean stats and a drawing.
  const ok = (v) => { const r = calc(v), h = S.results('onsale', { ...S.defaults('onsale'), ...v }); a.equal(r.stats.length, 3); a.ok(!/NaN|undefined|null|Infinity/.test(h) && !/-\d/.test(h.replace(/rotate\([^)]*\)/g, '')), JSON.stringify(v)); a.ok(/aria-label="[^"]{20,}"/.test(r.plan)); };
  for (const shape of ['lp', 'rp']) for (let n = 2; n <= 14; n++) ok({ shape, n });
  for (const shape of ['lz', 'cz']) for (let L = 30; L <= 240; L += 1.5) ok({ shape, L });
  for (let W = 24; W <= 96; W += .5) ok({ shape: 'rz', D: W });
  // The page prints the same numbers and never a price.
  const p = fs.readFileSync('table-sizes-on-sale.html', 'utf8').split('<article')[1].split('</article>')[0];
  a.ok(p.includes(String(R.length)) && p.includes('convenience sample') && p.includes('data/table-sizes.csv') && p.includes('Cite this') && !/\$\d/.test(p));
  for (const s of new Set(R.map((r) => r.seller))) a.ok(p.includes(s), s + ' is missing from the sources table');
};
