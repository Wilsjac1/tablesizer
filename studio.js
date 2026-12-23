/* Joins the planner (app.js) to the 3D model: dragging, dimension lines and the files you can take away. */
import { Model, THICK, FINISH } from './model3d.js';
import { sheetPdf, dxf, lanes } from './sheets.js';
import { drawPlan } from './plan.js';
const A = window.TableSizer, host = document.getElementById('stage'), $ = (s) => document.querySelector(s), svg = $('#marks'), phone = () => innerWidth < 900;
A.names = (k) => (FINISH[k][A.S[k === 'wall' ? 'paint' : k]] || [''])[0];
let model, plan = false, color = true, flat = null, drag = null, last = '', furn = '';
const NS = 'http://www.w3.org/2000/svg', H = 30;

/** Every line and number drawn over the model. p projects inches to pixels. */
function marks(p, all) {
  const S = A.S, R = A.R, X = S.l / 2, Z = S.w / 2, o = 15 + THICK, out = [], line = (a, b, text, kind, id) => { const q = p(...a), r = p(...b); out.push({ a: q, b: r, text, kind, id }); };
  line([-X, 0, Z + o], [X, 0, Z + o], A.fmt(S.l), 'room', 'l'); line([X + o, 0, Z], [X + o, 0, -Z], A.fmt(S.w), 'room', 'w');
  const [x, z] = R.at, fx = R.f.x / 2, fz = R.f.y / 2, c = R.clear, k = (v) => v >= S.c - .6 ? 'ok' : v >= 30 ? 'tight' : 'bad', L = -X + (S.wall ? 20 : 0), n = lanes(A);
  const add = (side, a, b) => { const q = k(c[side]); if (all || q !== 'ok') line(a, b, A.fmt(Math.max(0, c[side])), q); };
  if (c.front > 3) add('front', [x + n.front, 0, z + fz], [x + n.front, 0, Z]); if (c.right > 3) add('right', [x + fx, 0, z + n.right], [X, 0, z + n.right]);
  if (c.back > 3) add('back', [x + n.back, 0, z - fz], [x + n.back, 0, -Z]); if (c.left > 3) add('left', [x - fx, 0, z + n.left], [L, 0, z + n.left]);
  return out;
}
/** The drawn plan sits over the model and fades in once the camera is straight above. */
function paper(m) {
  if (!flat) { flat = document.createElement('canvas'); flat.className = 'flat2d'; flat.setAttribute('aria-hidden', 'true'); svg.before(flat); } const on = plan && m.view.pitch > 1.55; flat.classList.toggle('on', on); if (!on) return;
  const r = Math.min(devicePixelRatio || 1, 2), W = Math.round(m.w * r), Hh = Math.round(m.h * r); if (flat.width !== W || flat.height !== Hh) { flat.width = W; flat.height = Hh; } const c = flat.getContext('2d'); c.setTransform(r, 0, 0, r, 0, 0); c.fillStyle = color ? getComputedStyle(host).getPropertyValue('--stage') : '#ffffff'; c.fillRect(0, 0, m.w, m.h); host.classList.toggle('line', !color);
  drawPlan(c, A, (x, z) => m.project(x, 0, z), 1 / m.k, color, () => model.touch());
}
const el = (n, at, parent) => { const e = document.createElementNS(NS, n); for (const k in at) e.setAttribute(k, at[k]); parent.append(e); return e; };
function draw(m) {
  const p = (x, y, z) => m.project(x, y, z), S = A.S, R = A.R, list = marks(p, plan || !!drag); svg.setAttribute('viewBox', `0 0 ${m.w} ${m.h}`); svg.replaceChildren(); paper(m);
  for (const d of list) {
    const g = el('g', { class: 'dim ' + d.kind }, svg), [x1, y1] = d.a, [x2, y2] = d.b, L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L * 5, ny = (x2 - x1) / L * 5;
    el('path', { d: `M${x1} ${y1}L${x2} ${y2}M${x1 - nx} ${y1 - ny}L${x1 + nx} ${y1 + ny}M${x2 - nx} ${y2 - ny}L${x2 + nx} ${y2 + ny}` }, g);
    const w = d.text.length * 7.4 + 16, mx = (x1 + x2) / 2, my = (y1 + y2) / 2; el('rect', { x: mx - w / 2, y: my - 12, width: w, height: 24, rx: 12 }, g); const t = el('text', { x: mx, y: my + 4.5, 'text-anchor': 'middle' }, g); t.textContent = d.text;
    if (d.id) { g.classList.add('edit'); g.dataset.edit = d.id; }
  }
  // drag points
  const X = S.l / 2, Z = S.w / 2, [x, z] = R.at, dot = (id, pt, label) => { const q = p(...pt), g = el('g', { class: 'grip', 'data-grip': id }, svg); el('circle', { cx: q[0], cy: q[1], r: 20, class: 'hit' }, g); el('circle', { cx: q[0], cy: q[1], r: id[0] === 'r' || id === 'door' ? 7 : 5.5 }, g); el('title', {}, g).textContent = label; };
  dot('rx', [X + THICK / 2, 3, -Z * .55], 'Drag to change the room length'); dot('rz', [-X * .55, 3, Z + THICK / 2], 'Drag to change the room width'); dot('tx', [x + R.f.x / 2, H, z], 'Drag to change the table length'); if (S.sh !== 'round' && S.sh !== 'v') dot('tz', [x, H, z + R.f.y / 2], 'Drag to change the table width');
  if (R.door) { const d = R.door, q = d.wall === 0 ? [d.at, 0, -Z] : d.wall === 2 ? [-d.at, 0, Z] : d.wall === 1 ? [X, 0, d.at] : [-X, 0, -d.at]; dot('door', [q[0], 1, q[2]], 'Drag the door along any wall'); }
}
/** Where a pointer lands on a level plane, in inches. */
function hit(e, y) { const b = host.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top, o = model.project(0, y, 0), a = model.project(100, y, 0), c = model.project(0, y, 100), ax = (a[0] - o[0]) / 100, ay = (a[1] - o[1]) / 100, cx = (c[0] - o[0]) / 100, cy = (c[1] - o[1]) / 100, q = ax * cy - ay * cx, dx = px - o[0], dy = py - o[1]; return [(dx * cy - dy * cx) / q, (dy * ax - dx * ay) / q]; }
const snap = (v, g) => Math.round(v / g) * g;
function overTable(e) { const [x, z] = hit(e, H), R = A.R; return Math.abs(x - R.at[0]) < R.f.x / 2 + 20 && Math.abs(z - R.at[1]) < R.f.y / 2 + 20; }
function down(e) {
  if (e.button) return; const ed = e.target.closest && e.target.closest('[data-edit]'); if (ed) { edit(ed.dataset.edit, ed); return; }
  const g = e.target.closest && e.target.closest('[data-grip]'), S = A.S, R = A.R, id = g ? g.dataset.grip : overTable(e) ? 'table' : 'turn';
  if (id === 'turn' && plan) return; if (id === 'turn' && phone() && e.pointerType === 'touch' && e.isPrimary === false) return;
  drag = { id, x: e.clientX, y: e.clientY, from: hit(e, id === 'table' || id[0] === 't' ? H : 0), S: { ...S }, t: { ...R.t }, f: { ...R.f }, at: [...R.at], yaw: model.yaw, pitch: model.pitch }; model.hold = true; host.setPointerCapture(e.pointerId); host.dataset.drag = id; hint(); if (id !== 'turn') model.touch(); e.preventDefault();
}
function move(e) {
  if (!drag) { if (e.pointerType === 'mouse') host.dataset.over = e.target.closest && e.target.closest('[data-grip],[data-edit]') ? '' : overTable(e) ? 'table' : plan ? '' : 'turn'; return; }
  const d = drag, s = d.S; if (d.id === 'turn') { model.yaw = d.yaw - (e.clientX - d.x) * .006; model.pitch = Math.max(.42, Math.min(1.25, d.pitch + (e.clientY - d.y) * .004)); model.want = null; model.view.yaw = model.yaw; model.view.pitch = model.pitch; model.touch(); return; }
  const g = s.u === 'met' ? 100 / 25.4 : 6, small = s.u === 'met' ? 50 / 25.4 : 3, top = d.id === 'table' || d.id === 'tx' || d.id === 'tz', now = hit(e, top ? H : 0), dx = now[0] - d.from[0], dz = now[1] - d.from[1]; d.moved = true;
  // Rooms and tables grow from the middle, so an edge moving 1 inch adds 2.
  if (d.id === 'rx') A.set({ l: Math.max(s.w, snap(s.l + dx * 2, g)) }, true);
  if (d.id === 'rz') A.set({ w: Math.min(s.l, snap(s.w + dz * 2, g)) }, true);
  if (d.id === 'tx') { const L = Math.max(36, Math.min(s.l - 48, snap(d.t.L + dx * 2, 6))); A.set({ tl: L, tw: s.sh === 'round' || s.sh === 'v' ? 0 : d.t.W }, true); }
  if (d.id === 'tz') A.set({ tl: d.t.L, tw: Math.max(30, Math.min(s.w - 48, snap(d.t.W + dz * 2, s.sh === 'u' ? 6 : 2))) }, true);
  if (d.id === 'table') { const cz = s.wall ? 10 : 0; let x = snap(d.at[0] - cz + dx, small), z = snap(d.at[1] + dz, small); if (Math.abs(x) < 5) x = 0; if (Math.abs(z) < 5) z = 0; const mx = Math.max(0, (s.l - 2 * cz - d.f.x) / 2 - 4), mz = Math.max(0, (s.w - d.f.y) / 2 - 4); A.set({ ox: Math.max(-mx, Math.min(mx, x)), oy: Math.max(-mz, Math.min(mz, z)) }, true); }
  if (d.id === 'door') { const X = s.l / 2, Z = s.w / 2, [x, z] = now, gaps = [Math.abs(z + Z), Math.abs(x - X), Math.abs(z - Z), Math.abs(x + X)], w = gaps.indexOf(Math.min(...gaps)), at = Math.round(snap([x, z, -x, -z][w], 3)); A.set({ door: `${w}.${at}.${(A.R.door || { hinge: 1 }).hinge}` }, true); }
}
function up() { if (!drag) return; const d = drag; drag = null; model.hold = false; delete host.dataset.drag; if (d.moved) A.set({}); else if (d.id === 'door') { const q = A.R.door; A.set({ door: `${q.wall}.${q.at}.${-q.hinge}` }); } else model.touch(); }
function edit(id, g) { // type a room size straight onto its dimension line
  const b = g.querySelector('rect').getBoundingClientRect(), h = host.getBoundingClientRect(), i = document.createElement('input'); i.className = 'dimedit'; i.value = A.fmt(A.S[id]); i.setAttribute('aria-label', id === 'l' ? 'Room length' : 'Room width'); i.style.left = b.left - h.left + b.width / 2 + 'px'; i.style.top = b.top - h.top + b.height / 2 + 'px'; host.append(i); i.focus(); i.select();
  let done = false; const end = (ok) => { if (done) return; done = true; const v = i.value; i.remove(); if (ok) { const f = $(id === 'l' ? '#rl' : '#rw'); f.value = v; f.dispatchEvent(new Event('change')); } }; i.addEventListener('blur', () => end(true)); i.addEventListener('keydown', (e) => { if (e.key === 'Enter') end(true); if (e.key === 'Escape') end(false); e.stopPropagation(); });
}
function hint() { const h = $('#hint'); if (h) h.remove(); }
function pads() { const b = host.getBoundingClientRect(), i = $('#inspector').getBoundingClientRect(); model.aim($('#planner').classList.contains('present') ? [40, 40, 56, 40] : phone() ? [16, 12, 12, 12] : plan ? [72, 34, 100, i.right - b.left + 26] : [64, 30, 66, i.right - b.left + 26]); }
function sync(S, R, live) {
  model.finish({ top: S.top in TOPS ? S.top : 'walnut', base: S.base, chair: S.chair, floor: S.floor, wall: S.paint });
  const room = JSON.stringify([S.l, S.w, S.door, S.win, S.scr, S.wall, S.plant]); if (room !== last) { last = room; model.buildRoom({ RL: S.l, RW: S.w, door: R.door, windows: S.win, credenza: S.wall, screen: S.scr, plant: S.plant }); }
  const f = JSON.stringify([S.sh, R.t, R.chairs, S.s, S.base === 'match', S.rug, S.l, S.w]); if (f !== furn) { furn = f; const rx = Math.min(S.l - 24, R.f.x + 66), rz = Math.min(S.w - 24, R.f.y + 66); model.buildTable(S.sh, R.t, R.at, R.chairs, S.base, S.rug ? [rx, rz] : null, R.turn); }
  model.table.position.set(R.at[0], 0, R.at[1]); model.touch();
}
const TOPS = { walnut: 1, oak: 1, smoked: 1, black: 1, stone: 1 };
function view(p) { plan = p; host.classList.toggle('drawn', p); if (!p) host.classList.remove('line'); const ps = $('#planStyle'); if (ps) ps.hidden = !p; document.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.view === 'plan') === p))); pads(); model.setView(p, matchMedia('(prefers-reduced-motion:reduce)').matches); }

function save(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const file = (x) => (A.S.name || 'tablesizer-room').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + x;
/** Draws the dimension lines onto an exported picture. */
function ink(ph, w, bg = '#e6e3dc') {
  const c = ph.canvas.getContext('2d'), k = w / 1100; c.font = `500 ${13 * k}px Geist, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const d of ph.marks) { const [x1, y1] = d.a, [x2, y2] = d.b, L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L * 5 * k, ny = (x2 - x1) / L * 5 * k; c.strokeStyle = '#6b675f'; c.lineWidth = k; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.moveTo(x1 - nx, y1 - ny); c.lineTo(x1 + nx, y1 + ny); c.moveTo(x2 - nx, y2 - ny); c.lineTo(x2 + nx, y2 + ny); c.stroke(); const m = c.measureText(d.text).width + 16 * k, x = (x1 + x2) / 2, y = (y1 + y2) / 2; c.fillStyle = bg; c.fillRect(x - m / 2, y - 11 * k, m, 22 * k); c.fillStyle = '#252522'; c.fillText(d.text, x, y + k); }
}
let working = false;
async function act(what) {
  if (working) return; working = true; try { await make(what); } finally { working = false; }
}
async function make(what) {
  const step = (f) => A.toast(`Finishing the picture, ${Math.round(f * 100)}%`);
  A.toast(what === 'dxf' ? 'Saving the CAD file.' : 'Finishing the picture.'); await new Promise((r) => setTimeout(r, 60)); if (window.tsTrack) window.tsTrack('plan_download', { tool: what });
  if (what === 'png') { const ph = await model.photo(2400, 1500, plan ? { plan, n: 1 } : { plan, step }); if (plan) { const c = ph.canvas.getContext('2d'); c.fillStyle = '#ffffff'; c.fillRect(0, 0, 2400, 1500); drawPlan(c, A, ph.at, ph.k, color); } ink(ph, 2400, plan ? '#ffffff' : '#e6e3dc'); ph.canvas.toBlob((b) => save(b, file('.png')), 'image/png'); }
  if (what === 'pdf') { const ph = await model.photo(1500, 1100, { plan: false, step }); save(sheetPdf(A, ph.canvas), file('.pdf')); }
  if (what !== 'dxf') A.toast('Saved to your downloads.');
  if (what === 'dxf') save(new Blob([dxf(A)], { type: 'application/dxf' }), file('.dxf'));
}
try {
  model = window.__model = new Model(host, { onFrame: draw }); model.markers = (p) => marks(p, plan);
  A.on(sync); pads(); view(false); model.setView(false, true); new ResizeObserver(pads).observe($('#inspector')); addEventListener('resize', pads);
  host.addEventListener('pointerdown', down); host.addEventListener('pointermove', move); host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);
  document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => view(b.dataset.view === 'plan'))); document.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => act(b.dataset.act)));
  document.querySelectorAll('[data-plan]').forEach((b) => b.addEventListener('click', () => { color = b.dataset.plan === 'color'; document.querySelectorAll('[data-plan]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); model.touch(); }));
  const show = (on) => { $('#planner').classList.toggle('present', on); pads(); model.snapTo = true; model.touch(); }; $('#present').addEventListener('click', () => show(true)); $('#presentOff').addEventListener('click', () => show(false)); addEventListener('keydown', (e) => { if (e.key === 'Escape') show(false); });
  addEventListener('keydown', (e) => { if (!/INPUT|TEXTAREA/.test(e.target.tagName) && !e.metaKey && !e.ctrlKey && e.key.toLowerCase() === 'p') view(!plan); });
  A.thumb = async () => { const p = await model.photo(320, 208, { n: 10 }); return p.canvas.toDataURL('image/jpeg', .72); };
  host.dataset.ready = '1';
} catch (err) { // no 3D on this device: the scaled drawing does the same job
  host.dataset.flat = '1'; console.warn(err); import('./sheets.js').then((m) => { A.on(() => { svg.outerHTML = m.flatSvg(A); }); }); document.querySelectorAll('[data-act="png"],[data-act="pdf"],[data-view]').forEach((b) => { b.disabled = true; });
  document.querySelector('[data-act="dxf"]').addEventListener('click', () => save(new Blob([dxf(A)], { type: 'application/dxf' }), file('.dxf')));
}
