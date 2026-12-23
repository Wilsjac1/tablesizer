/* The scale model. Draws the room, the table and the chairs in inches: x runs along the room, z across it, y is up.
   When nothing moves it keeps adding light from the sun and from every part of the sky, so shadows settle the way they do in a photo. */
import * as T from './vendor/three.module.min.js';

export const WALL = 108, THICK = 6, CUT = 3;
export const FINISH = {
  top: { walnut: ['Walnut', '#6d4e3b'], oak: ['White oak', '#c4a784'], smoked: ['Smoked oak', '#46382e'], black: ['Black oak', '#2b2927'], stone: ['Honed stone', '#d8d4cb'] },
  base: { black: ['Black steel', '#222120'], bronze: ['Dark bronze', '#574536'], match: ['Same wood', '#8a6a52'] },
  chair: { cream: ['Cream boucle', '#e6dfd2'], olive: ['Olive wool', '#666a52'], saddle: ['Saddle leather', '#7a5a45'], charcoal: ['Charcoal wool', '#3b3a39'], blue: ['Slate wool', '#5b6670'] },
  floor: { oak: ['Oak plank', '#c2aa8a'], dark: ['Dark plank', '#6f5a48'], concrete: ['Concrete', '#aaa7a1'], carpet: ['Wool carpet', '#a69f94'] },
  wall: { white: ['Gallery white', '#eeebe5'], clay: ['Limewash', '#cfc1ae'], olive: ['Deep olive', '#585d49'], ink: ['Soft black', '#393836'] },
};
const TEX = { walnut: 1, oak: 1, smoked: 1, black: 1 };
const rad = Math.PI / 180;

/* ---------- shapes ---------- */
function rounded(w, d, r) { // rectangle outline centered on 0,0
  const s = new T.Shape(), x = w / 2, y = d / 2; r = Math.min(r, x, y);
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s;
}
/** An outline given height. The shape's y becomes z in the room. */
function slab(shape, h, bevel = .3, seg = 3, curve = 24) {
  const g = new T.ExtrudeGeometry(shape, { depth: Math.max(.01, h - 2 * bevel), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: seg, curveSegments: curve });
  g.translate(0, 0, bevel); g.rotateX(Math.PI / 2); g.translate(0, h, 0); return g; // y: 0 to h
}
const box = (w, h, d, x = 0, y = 0, z = 0, b = .12) => { const g = slab(rounded(w, d, Math.min(.4, w / 4, d / 4)), h, Math.min(b, h / 3, w / 4, d / 4), 2, 4); g.translate(x, y, z); return g; };
const cyl = (r0, r1, h, x = 0, y = 0, z = 0, n = 48) => { const g = new T.CylinderGeometry(r0, r1, h, n); g.translate(x, y + h / 2, z); return g; };
function merge(list) {
  const p = [], n = [], u = []; list.forEach((g) => { g = g.index ? g.toNonIndexed() : g; p.push(g.attributes.position.array); n.push(g.attributes.normal.array); u.push(g.attributes.uv ? g.attributes.uv.array : new Float32Array(g.attributes.position.count * 2)); });
  const cat = (a, k) => { const o = new Float32Array(a.reduce((s, x) => s + x.length, 0)); let i = 0; a.forEach((x) => { o.set(x, i); i += x.length; }); return new T.BufferAttribute(o, k); };
  const g = new T.BufferGeometry(); g.setAttribute('position', cat(p, 3)); g.setAttribute('normal', cat(n, 3)); g.setAttribute('uv', cat(u, 2)); return g;
}
/** Wood photo laid along the length at true scale (the picture covers 110 by 55 inches), wrapped over the edges. */
function grain(g, vertical) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), up = Math.abs(n.getY(i)) > .6;
    if (vertical && !up) { uv[i * 2] = y / 110; uv[i * 2 + 1] = (Math.abs(n.getX(i)) > .7 ? z : x) / 55; } else { uv[i * 2] = x / 110 + .5; uv[i * 2 + 1] = (z + (up ? 0 : y)) / 55 + .5; }
  }
  g.setAttribute('uv', new T.BufferAttribute(uv, 2)); return g;
}
export function tableShape(sh, t) {
  const L = t.L, W = t.W, s = new T.Shape();
  if (sh === 'seat') return [rounded(L, W, 4.4)];
  if (sh === 'round') { s.absarc(0, 0, L / 2, 0, Math.PI * 2); return [s]; }
  if (sh === 'racetrack') return [rounded(L, W, W / 2)];
  if (sh === 'boat') { const x = L / 2, y = W / 2, e = 1.5; s.moveTo(-x + e, -y); s.quadraticCurveTo(0, -y - 6, x - e, -y); s.quadraticCurveTo(x, -y, x, -y + e); s.lineTo(x, y - e); s.quadraticCurveTo(x, y, x - e, y); s.quadraticCurveTo(0, y + 6, -x + e, y); s.quadraticCurveTo(-x, y, -x, y - e); s.lineTo(-x, -y + e); s.quadraticCurveTo(-x, -y, -x + e, -y); return [s]; }
  if (sh === 'u') { const x = L / 2, y = W / 2, A = 24; s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, -y + A); s.lineTo(-x + A, -y + A); s.lineTo(-x + A, y - A); s.lineTo(x, y - A); s.lineTo(x, y); s.lineTo(-x, y); s.closePath(); return [s]; }
  if (sh === 'v') { const c = Math.cos(30 * rad), k = Math.sin(30 * rad), f = L * c / 2; return [-1, 1].map((q) => { const v = new T.Shape(); if (q < 0) { v.moveTo(-f - 12 * k, -12 * c + 0); v.lineTo(-f + L * c - 12 * k, -L * k - 12 * c); v.lineTo(-f + L * c + 12 * k, -L * k + 12 * c); v.lineTo(-f + 12 * k, 12 * c); } else { v.moveTo(-f + 12 * k, -12 * c); v.lineTo(-f + L * c + 12 * k, L * k - 12 * c); v.lineTo(-f + L * c - 12 * k, L * k + 12 * c); v.lineTo(-f - 12 * k, 12 * c); } v.closePath(); return v; }); }
  return [rounded(L, W, 1.2)];
}
/** Bases sized to the top. A solid panel, an open steel frame or a drum. */
function baseParts(sh, t, wood) {
  const H = 28.4, L = t.L, W = t.W, out = [];
  if (sh === 'round') { const r = Math.max(9, L * .2), fl = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; fl.push(cyl(r * .085, r * .085, H - 1.2, Math.cos(a) * r, 1.2, Math.sin(a) * r, 10)); } fl.push(cyl(r, r, H, 0, 0, 0, 64), cyl(r * 1.16, r * 1.16, 1.2, 0, 0, 0, 72)); return [merge(fl)]; }
  if (sh === 'u' || sh === 'v') { const legs = [], bar = (x, z, a) => { const g = box(2, H, 18); g.rotateY(a); g.translate(x, 0, z); legs.push(g); };
    if (sh === 'u') { const x = L / 2, z = W / 2 - 12, n = Math.max(1, Math.round((L - 24) / 66)); for (let i = 0; i <= n; i++) { const p = -x + 24 + i * (L - 30) / n; bar(p, z, 0); bar(p, -z, 0); } const m = Math.max(1, Math.round((W - 48) / 66)); for (let i = 0; i <= m; i++) bar(-x + 12, -z + 14 + i * (W - 52) / m, Math.PI / 2); }
    else { const c = Math.cos(30 * rad), k = Math.sin(30 * rad), f = L * c / 2, n = Math.max(1, Math.round(L / 66)); for (let i = 0; i <= n; i++) { const d = 7 + i * (L - 14) / n; bar(-f + d * c, d * k, -30 * rad); bar(-f + d * c, -d * k, 30 * rad); } }
    return [merge(legs)]; }
  const n = L > 192 ? 3 : 2, inset = Math.min(40, Math.max(18, L * .2)), w = W * .6;
  for (let i = 0; i < n; i++) { const x = -L / 2 + inset + i * (L - 2 * inset) / (n - 1);
    if (wood || sh === 'racetrack' || sh === 'boat') { const g = slab(rounded(sh === 'racetrack' || sh === 'boat' ? 13 : 5, w, sh === 'racetrack' || sh === 'boat' ? 6.5 : 1), H, .2, 2, 16); g.translate(x, 0, 0); out.push(g); }
    else { const s = new T.Shape(), a = w / 2, q = 3; s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(a, H); s.lineTo(-a, H); s.closePath(); const h = new T.Path(); h.moveTo(-a + q, q * .5); h.lineTo(-a + q, H - q * .5); h.lineTo(a - q, H - q * .5); h.lineTo(a - q, q * .5); h.closePath(); s.holes.push(h);
      const g = new T.ExtrudeGeometry(s, { depth: 4.6, bevelEnabled: true, bevelThickness: .12, bevelSize: .12, bevelOffset: -.12, bevelSegments: 2 }); g.translate(0, 0, -2.3); g.rotateY(Math.PI / 2); g.translate(x, 0, 0); out.push(g); } }
  return [merge(out)];
}
/** A meeting chair, facing +z: a thin wrapped shell, a loose seat cushion with a welt, and a four-point swivel base. */
function chairParts() {
  const th = 1.55, a = 11.9, r = 12.6, s = new T.Shape(), front = 5.2;
  const arc = (r, c, rev) => { const pts = []; for (let i = 0; i <= 32; i++) { const q = Math.PI * i / 32, e = .66; pts.push([-c * Math.sign(Math.cos(q)) * Math.abs(Math.cos(q)) ** e, .6 - r * Math.sin(q) ** e]); } return rev ? pts.reverse() : pts; };
  s.moveTo(-a, front); arc(r, a).forEach(([x, y]) => s.lineTo(x, y)); s.lineTo(a, front); s.lineTo(a - th, front); arc(r - th, a - th, true).forEach(([x, y]) => s.lineTo(x, y)); s.lineTo(-a + th, front); s.closePath();
  const shell = slab(s, 18, .7, 5, 12), p = shell.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i), k = T.MathUtils.smoothstep(z, -10.5, 1.5), lift = y / 18; p.setXYZ(i, p.getX(i) * (1 + .035 * lift), 14.6 + y * (1 - .54 * k), z - lift * 2.1 * (1 - k)); }
  shell.computeVertexNormals();
  const seat = slab(rounded(19.6, 20, 4.4), 3.5, 1.25, 6, 14); seat.translate(0, 15.6, 1.2);
  const ring = rounded(19.8, 20.2, 4.5).getSpacedPoints(80).map((q) => new T.Vector3(q.x, 17.5, q.y + 1.2)), welt = new T.TubeGeometry(new T.CatmullRomCurve3(ring.slice(0, -1), true), 120, .17, 6, true);
  const legs = [cyl(1.15, 1.15, 11, 0, 3.4, 0, 24), cyl(1.9, 1.6, 2.4, 0, 1.9, 0, 24), box(15, .9, 15, 0, 14.6, 1)];
  for (let i = 0; i < 4; i++) { const g = new T.CylinderGeometry(.62, 1.05, 11.4, 14); g.rotateX(Math.PI / 2 + .07); g.scale(1, .78, 1); g.translate(0, 2.35, 5.9); g.rotateY(Math.PI / 4 + i * Math.PI / 2); const f = cyl(.95, 1.05, 1.9, 0, 0, 11.4, 16); f.rotateY(Math.PI / 4 + i * Math.PI / 2); legs.push(g, f); }
  return { cloth: merge([shell, seat, welt]), legs: merge(legs) };
}
/** A small olive tree: three thin stems and a few hundred narrow leaves. */
function plantPart() {
  const list = [], leaf = new T.SphereGeometry(1, 7, 5); leaf.scale(.85, .12, 2.5); let k = 7; const rnd = () => { k = (k * 16807) % 2147483647; return k / 2147483647; };
  for (let i = 0; i < 520; i++) { const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = Math.cbrt(.25 + .75 * rnd()), q = Math.sqrt(1 - u * u), lobe = i % 4, c = [[0, 62, 0, 12.5], [-6, 52, 4, 9], [7, 55, -3, 9.5], [1, 46, 6, 8]][lobe], g = leaf.clone(); g.rotateX(-1.1 + rnd() * 1.5); g.rotateY(a); g.translate(c[0] + Math.cos(a) * q * r * c[3], c[1] + u * r * c[3] * .95, c[2] + Math.sin(a) * q * r * c[3]); list.push(g); }
  const stem = []; for (const [x, z, h] of [[0, 0, 56], [-5, 3, 46], [6, -2, 49]]) stem.push(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(x * .15, 13, z * .15), new T.Vector3(x * .1, 30, z * .1), new T.Vector3(x, h, z)), 14, .5, 7));
  return { leaf: merge(list), stem: merge(stem) };
}

export class Model {
  constructor(host, { onFrame } = {}) {
    this.host = host; this.onFrame = onFrame;
    const gl = this.gl = new T.WebGLRenderer({ antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1.03; host.prepend(gl.domElement);
    this.small = Math.min(innerWidth, innerHeight) < 700; this.goal = this.small ? 64 : 160;
    const sc = this.scene = new T.Scene(); sc.background = new T.Color('#e9e6df');
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 4000);
    this.yaw = 38 * rad; this.pitch = 37 * rad; this.view = { yaw: this.yaw, pitch: this.pitch, zoom: 1 };
    const L = () => { const l = new T.DirectionalLight(0xffffff, 0); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -.0004; l.shadow.normalBias = .3; sc.add(l, l.target); return l; };
    this.sun = L(); this.sun.color.set('#fff0df'); this.sky = L(); this.sky.color.set('#eaf0f7'); this.sky.shadow.mapSize.set(1024, 1024); this.sky.shadow.normalBias = .5;
    this.hemi = new T.HemisphereLight('#eef2f7', '#d8c9b4', 0); sc.add(this.hemi);
    const env = new T.Scene(); env.background = new T.Color('#8d8983'); const panel = (x, y, z, w, h, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
    panel(-6, 5, -5, 7, 5, 7); panel(6, 6, 3, 5, 4, 3); panel(0, 9, 0, 6, 6, 4); const pm = new T.PMREMGenerator(gl); sc.environment = pm.fromScene(env, .03).texture; sc.environmentIntensity = .3;
    this.loader = new T.TextureLoader(); this.pics = {};
    const std = (o) => new T.MeshStandardMaterial({ roughness: .8, ...o });
    this.mat = { top: std({ roughness: .6, envMapIntensity: .55 }), base: std({ roughness: .42 }), cloth: std({ roughness: .95 }), legs: std({ color: '#393632', roughness: .38, metalness: .35 }), floor: std({ roughness: .62 }), wall: std({ color: '#eeebe5', roughness: .95 }), poche: std({ color: '#6b655b', roughness: .95 }), rug: std({ color: '#d5cfc4', roughness: 1 }), trim: std({ color: '#4a4239', roughness: .55 }), bark: std({ color: '#6f6253', roughness: .95 }), day: new T.MeshBasicMaterial({ map: this.daylight(), toneMapped: false }), bowl: std({ color: '#3a3733', roughness: .55 }), leaf: std({ color: '#66705a', roughness: .75 }), pot: std({ color: '#d9d2c6', roughness: .9 }), screen: std({ color: '#2a2927', roughness: .3, emissive: '#2c2b29', emissiveIntensity: .7 }), door: std({ color: '#6b5a4c', roughness: .5 }), glass: new T.MeshStandardMaterial({ color: '#dfe9ee', transparent: true, opacity: .14, roughness: .05 }) };
    const cloth = this.weave(); this.mat.cloth.bumpMap = cloth; this.mat.cloth.bumpScale = .8; this.mat.rug.bumpMap = cloth; this.mat.rug.bumpScale = 2.4;
    this.ground = new T.Mesh(new T.PlaneGeometry(6000, 6000), new T.ShadowMaterial({ opacity: .11, color: '#4a3d30' })); this.ground.rotation.x = -Math.PI / 2; this.ground.position.y = -5.2; this.ground.receiveShadow = true; sc.add(this.ground);
    this.room = new T.Group(); this.table = new T.Group(); sc.add(this.room, this.table);
    const cp = chairParts(); this.chairGeo = cp; this.leafGeo = plantPart();
    // light collector
    const q = new T.PlaneGeometry(2, 2); this.qcam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
    this.add = new T.ShaderMaterial({ uniforms: { a: { value: null }, b: { value: null }, k: { value: 1 } }, vertexShader: vs, fragmentShader: 'uniform sampler2D a,b;uniform float k;varying vec2 v;void main(){gl_FragColor=mix(texture2D(a,v),texture2D(b,v),k);}', toneMapped: false, depthTest: false, depthWrite: false });
    this.show = new T.ShaderMaterial({ uniforms: { a: { value: null } }, vertexShader: vs, fragmentShader: 'uniform sampler2D a;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(a,v).rgb,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}', depthTest: false, depthWrite: false });
    this.quad = new T.Mesh(q, this.add); this.qscene = new T.Scene(); this.qscene.add(this.quad);
    this.type = gl.extensions.has('EXT_color_buffer_float') ? T.FloatType : T.HalfFloatType;
    this.n = 0; this.raf = 0; this.now = {};
    new ResizeObserver(() => this.size()).observe(host); this.size();
  }
  /** What the windows look out on: pale sky above, soft garden haze below. */
  daylight() { const c = document.createElement('canvas'); c.width = 4; c.height = 128; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128); [[0, '#eef1ef'], [.45, '#fbf8f0'], [.68, '#e6e5d8'], [1, '#c9ccba']].forEach(([a, b]) => g.addColorStop(a, b)); x.fillStyle = g; x.fillRect(0, 0, 4, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
  weave() { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), d = x.createImageData(128, 128); for (let i = 0; i < 128 * 128; i++) { const v = 110 + Math.random() * 90; d.data.set([v, v, v, 255], i * 4); } x.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(.12, .12); return t; }
  pic(n) { if (!this.pics[n]) { const t = this.pics[n] = this.loader.load(`img/tex/${n}.webp`, () => this.touch()); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = n.startsWith('floor') ? T.RepeatWrapping : T.MirroredRepeatWrapping; t.anisotropy = 8; } return this.pics[n]; }
  targets(w, h) { const o = { type: this.type, minFilter: T.NearestFilter, magFilter: T.NearestFilter }; return { shot: new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: 4 }), a: new T.WebGLRenderTarget(w, h, { ...o, depthBuffer: false }), b: new T.WebGLRenderTarget(w, h, { ...o, depthBuffer: false }) }; }
  size() {
    const w = this.host.clientWidth, h = this.host.clientHeight; if (!w || !h || this.busy) return; this.snapTo = true; const pr = Math.min(devicePixelRatio || 1, 2);
    this.w = w; this.h = h; this.gl.setPixelRatio(pr); this.gl.setSize(w, h, false); if (this.rt) Object.values(this.rt).forEach((t) => t.dispose()); this.rt = this.targets(Math.round(w * pr), Math.round(h * pr)); this.touch();
  }
  /** Something changed: draw a quick frame now, then let the light build up again. */
  touch() { this.n = 0; if (!this.raf) this.raf = requestAnimationFrame(() => this.tick()); }
  finish(f) {
    const m = this.mat, wood = (mt, k) => { const has = TEX[k]; mt.map = has ? this.pic(k) : null; mt.color.set(has ? (k === 'walnut' ? '#eadfd2' : '#ffffff') : FINISH.top[k][1]); mt.roughness = has ? .62 : .32; mt.needsUpdate = true; };
    wood(m.top, f.top); if (f.base === 'match') wood(m.base, f.top); else { m.base.map = null; m.base.color.set(FINISH.base[f.base][1]); m.base.roughness = .42; m.base.metalness = .25; m.base.needsUpdate = true; }
    m.cloth.color.set(FINISH.chair[f.chair][1]); m.cloth.roughness = f.chair === 'saddle' ? .55 : .95; m.cloth.bumpScale = f.chair === 'saddle' ? .15 : .9;
    const plank = f.floor === 'oak' || f.floor === 'dark'; m.floor.map = plank ? this.pic('floor-oak') : null; m.floor.color.set(f.floor === 'dark' ? '#86705f' : plank ? '#f3f1f2' : FINISH.floor[f.floor][1]); m.floor.roughness = f.floor === 'carpet' ? 1 : .6; m.floor.bumpMap = f.floor === 'carpet' ? this.mat.cloth.bumpMap : null; m.floor.needsUpdate = true;
    m.wall.color.set(FINISH.wall[f.wall][1]); m.wall.emissive.set(FINISH.wall[f.wall][1]); m.wall.emissiveIntensity = f.wall === 'white' || f.wall === 'clay' ? .2 : .06; m.door.map = null; this.touch();
  }
  mesh(g, m, parent, cast = true) { const o = new T.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; }
  clear(g) { for (const c of [...g.children]) { c.traverse((o) => { if (o.geometry && !o.userData.keep) o.geometry.dispose(); }); g.remove(c); } }
  /** Room: s = { RL, RW, door:{wall,at}|null, windows, credenza, screen, rug, plant } */
  buildRoom(s) {
    const g = this.room; this.clear(g); this.walls = []; const { RL, RW } = s, x = RL / 2, z = RW / 2, m = this.mat; this.s = s;
    const fg = new T.PlaneGeometry(RL, RW); fg.rotateX(-Math.PI / 2); const p = fg.attributes.position, uv = fg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 192, p.getZ(i) / 192); this.mesh(fg, m.floor, g, false);
    this.mesh(box(RL + 2 * THICK, 5, RW + 2 * THICK, 0, -5.05, 0, .1), m.wall, g);
    // walls: 0 back (-z), 1 right (+x), 2 front (+z), 3 left (-x). Each has a full and a cut version; the camera decides which shows.
    const D = s.door, winOn = s.windows;
    for (let i = 0; i < 4; i++) {
      const len = i % 2 ? RW : RL, full = new T.Group(), low = new T.Group(), holes = [];
      if (D && D.wall === i) holes.push([D.at - D.w / 2, 0, D.w, 84, 'door']);
      if (winOn && i === 0) { const clear = holes[0], span = [-len / 2 + 16, len / 2 - 16], n = Math.max(1, Math.floor((span[1] - span[0]) / 62)), ww = Math.min(62, (span[1] - span[0]) / n) - 10; for (let k = 0; k < n; k++) { const c = span[0] + (k + .5) * (span[1] - span[0]) / n; if (clear && c + ww / 2 > clear[0] - 5 && c - ww / 2 < clear[0] + clear[2] + 5) continue; holes.push([c - ww / 2, 20, ww, 76, 'win']); } }
      const out = len / 2 + (i % 2 ? 0 : THICK), sh = new T.Shape(); // the long walls run past the corners
      const doors = holes.filter((h) => h[4] === 'door'); sh.moveTo(-out, 0); doors.forEach((h) => { sh.lineTo(h[0], 0); sh.lineTo(h[0], h[3]); sh.lineTo(h[0] + h[2], h[3]); sh.lineTo(h[0] + h[2], 0); }); sh.lineTo(out, 0); sh.lineTo(out, WALL); sh.lineTo(-out, WALL); sh.closePath();
      holes.filter((h) => h[4] === 'win').forEach((h) => { const q = new T.Path(); q.moveTo(h[0], h[1]); q.lineTo(h[0], h[1] + h[3]); q.lineTo(h[0] + h[2], h[1] + h[3]); q.lineTo(h[0] + h[2], h[1]); q.closePath(); sh.holes.push(q); });
      const wg = new T.ExtrudeGeometry(sh, { depth: THICK, bevelEnabled: false }); wg.translate(0, 0, -THICK); this.mesh(wg, m.wall, full);
      const cap = new T.BoxGeometry(out * 2, .25, THICK); cap.translate(0, WALL + .12, -THICK / 2); this.mesh(cap, m.poche, full, false);
      holes.filter((h) => h[4] === 'win').forEach((h) => { const [a, y, w, hh] = h, F = .95, fr = (cx, cy, fw, fh) => { const b = new T.BoxGeometry(fw, fh, 2.2); b.translate(cx, cy, -THICK * .6); return b; }; this.mesh(merge([fr(a + F / 2, y + hh / 2, F, hh), fr(a + w - F / 2, y + hh / 2, F, hh), fr(a + w / 2, y + F / 2, w, F), fr(a + w / 2, y + hh - F / 2, w, F), fr(a + w / 2, y + hh / 2, F * .8, hh)]), m.trim, full); const gl = new T.PlaneGeometry(w, hh); gl.translate(a + w / 2, y + hh / 2, -THICK * .6); this.mesh(gl, m.day, full, false).receiveShadow = false; const sill = new T.BoxGeometry(w + 2, 1, 5.4); sill.translate(a + w / 2, y - .5, -1.2); this.mesh(sill, m.wall, full); });
      // low version with dark cut faces
      const segs = [], bits = doors.length ? [[-out, doors[0][0]], [doors[0][0] + doors[0][2], out]] : [[-out, out]]; bits.forEach(([a, b]) => { if (b - a < .1) return; const c = new T.BoxGeometry(b - a, CUT, THICK); c.translate((a + b) / 2, CUT / 2, -THICK / 2); segs.push(c); }); if (segs.length) this.mesh(merge(segs), m.poche, low);
      holes.filter((h) => h[4] === 'win').forEach((h) => { const b = new T.BoxGeometry(h[2], .3, 2); b.translate(h[0] + h[2] / 2, CUT + .15, -THICK / 2); this.mesh(b, m.wall, low, false); });
      if (doors.length) { const d = doors[0], leaf = new T.Group(), lg = box(d[2], 83, 1.75, d[2] / 2, .3, -.9, .1), hinge = D.hinge < 0 ? 0 : 1; // leaf swings into the room, open 78 degrees
        if (hinge) lg.translate(-d[2], 0, 0); this.mesh(lg, m.door, leaf); const kn = new T.SphereGeometry(1.1, 16, 12); kn.translate((hinge ? -1 : 1) * (d[2] - 3), 37, 1); this.mesh(kn, m.trim, leaf); leaf.position.set(hinge ? d[0] + d[2] : d[0], 0, 0); leaf.rotation.y = (hinge ? 1 : -1) * 78 * rad; 
        const L2 = leaf.clone(); full.add(leaf); const lowLeaf = new T.BoxGeometry(d[2], CUT, 1.75); lowLeaf.translate((hinge ? -1 : 1) * d[2] / 2, CUT / 2, -.9); L2.clear(); this.mesh(lowLeaf, m.door, L2); low.add(L2); }
      this.place(full, i, x, z); this.place(low, i, x, z); g.add(full, low); this.walls.push({ full, low, n: [[0, -1], [1, 0], [0, 1], [-1, 0]][i] });
    }
    // the short left wall carries the screen and the credenza
    const W3 = this.walls[3].full;
    if (s.screen) { const w = Math.min(75, RW * .36), h = w * .5625; this.mesh(box(w, 1.2, h, 0, 0, 0, .2).rotateX(Math.PI / 2).translate(0, 42 + h / 2, 1.3), m.screen, W3); }
    if (s.credenza) { const len = Math.min(84, RW - 56), d = 20, cz = new T.Group(), body = grain(box(d, 25, len, -x + d / 2 + .6, 4, 0, .15), true); this.mesh(body, m.top, cz); for (let k = 0; k < 4; k++) { const q = len / 4; this.mesh(grain(box(.7, 24, q - .5, -x + d + .85, 4.5, -len / 2 + q * (k + .5), .1), true), m.top, cz); } this.mesh(merge([-1, 1].flatMap((a) => [box(1, 4, 1, -x + 4, 0, a * (len / 2 - 5)), box(1, 4, 1, -x + d - 3, 0, a * (len / 2 - 5))])), m.trim, cz); g.add(cz); }
    if (s.plant) { const px = -x + 17, pz = -z + 17; if (!(D && ((D.wall === 0 && D.at < -x + 60) || (D.wall === 3 && D.at < -z + 60)))) { this.mesh(cyl(8.4, 6.6, 15, px, 0, pz), m.pot, g); const l = this.leafGeo.leaf.clone(), st = this.leafGeo.stem.clone(); l.translate(px, 0, pz); st.translate(px, 0, pz); this.mesh(l, m.leaf, g); this.mesh(st, m.bark, g); } }
    this.touch();
  }
  place(o, i, x, z) { if (i === 0) o.position.z = -z; if (i === 2) { o.position.z = z; o.rotation.y = Math.PI; } if (i === 1) { o.position.x = x; o.rotation.y = -Math.PI / 2; } if (i === 3) { o.position.x = -x; o.rotation.y = Math.PI / 2; } }
  /** Table and chairs. t = {L,W}, at = [x,z] of the middle, chairs = [{x,y,a}] measured from the middle. */
  buildTable(sh, t, at, chairs, base, rug, turn) {
    const g = this.table; this.clear(g); const spin = (o) => { if (turn) o.rotation.y = Math.PI; return o; }; g.position.set(at[0], 0, at[1]); const m = this.mat, key = `${sh}`;
    const T0 = 1.6; tableShape(sh, t).forEach((s) => { const k = slab(s, T0, .28, 3, 64); k.translate(0, 28.4, 0); spin(this.mesh(grain(k), m.top, g)); });
    baseParts(sh, t, base === 'match').forEach((b) => spin(this.mesh(base === 'match' ? grain(b, true) : b, m.base, g)));
    const n = chairs.length; [['cloth', this.chairGeo.cloth, m.cloth], ['legs', this.chairGeo.legs, m.legs]].forEach(([, geo, mt]) => { const im = new T.InstancedMesh(geo, mt, n), M = new T.Matrix4(), Q = new T.Quaternion(), up = new T.Vector3(0, 1, 0); im.castShadow = im.receiveShadow = true; im.userData.keep = true; chairs.forEach((c, i) => { M.compose(new T.Vector3(c.x, 0, c.y), Q.setFromAxisAngle(up, -c.a * rad), new T.Vector3(1, 1, 1)); im.setMatrixAt(i, M); }); im.frustumCulled = false; g.add(im); });
    if (rug) { const r = slab(rounded(rug[0], rug[1], 1), .7, .25, 2, 4); this.mesh(r, m.rug, g); }
    if (sh !== 'u' && sh !== 'v') { const b = new T.LatheGeometry([[0, .5], [3.2, .5], [5.4, 1.4], [7.2, 3.1], [7.6, 3.1], [5.8, 1], [3.4, 0], [0, 0]].map(([a, q]) => new T.Vector2(a, q)), 56); b.translate(0, 30.05, 0); this.mesh(b, m.bowl, g); }
    this.touch();
  }
  /** Frame the room. pad = pixels kept clear for the controls: [top, right, bottom, left]. */
  aim(pad) { this.pad = pad; if (this.busy) return; this.touch(); }
  setView(plan, instant) { this.plan = plan; this.want = plan ? { yaw: 0, pitch: 89.9 * rad } : { yaw: this.yaw, pitch: this.pitch }; if (instant) Object.assign(this.view, this.want); this.touch(); }
  camera(j) {
    const v = this.view, c = this.cam, s = this.s, d = 1500, dir = new T.Vector3(Math.sin(v.yaw) * Math.cos(v.pitch), Math.sin(v.pitch), Math.cos(v.yaw) * Math.cos(v.pitch));
    const up = v.pitch > 80 * rad ? new T.Vector3(-Math.sin(v.yaw), 0, -Math.cos(v.yaw)) : new T.Vector3(0, 1, 0); c.up.copy(up); c.position.copy(dir).multiplyScalar(d); c.lookAt(0, 0, 0); c.updateMatrixWorld();
    // extents of the model on screen
    const inv = c.matrixWorld.clone().invert(), p = new T.Vector3(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const X = s.RL / 2 + THICK, Z = s.RW / 2 + THICK, m = this.plan ? 27 : 20;
    for (const a of [-1, 1]) for (const b of [-1, 1]) { for (const h of [0, 1]) { const back = (a * dir.x < 0 || b * dir.z < 0); p.set(a * X, h && back && !this.plan ? WALL : 0, b * Z).applyMatrix4(inv); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); } }
    x0 -= m; x1 += m; y0 -= m; y1 += m * .4;
    const [pt, pr, pb, pl] = this.pad || [0, 0, 0, 0], w = this.w - pl - pr, h = this.h - pt - pb, K = Math.max((x1 - x0) / w, (y1 - y0) / h) / v.zoom; // inches per pixel
    // While a wall is dragged the frame stays still, so the wall follows the hand. Then it glides to the new fit.
    const to = { k: K, cx: (x0 + x1) / 2 + (pr - pl) / 2 * K, cy: (y0 + y1) / 2 + (pt - pb) / 2 * K }; let F = this.frame; this.gliding = false;
    if (!F || this.busy || this.snapTo) { F = to; if (!this.busy) { this.frame = to; this.snapTo = false; } } else if (!this.hold && !j) { const d = Math.abs(to.k / F.k - 1) + (Math.abs(to.cx - F.cx) + Math.abs(to.cy - F.cy)) / F.k / 400; if (d > .002) { F = { k: F.k + (to.k - F.k) * .2, cx: F.cx + (to.cx - F.cx) * .2, cy: F.cy + (to.cy - F.cy) * .2 }; this.gliding = true; } else F = to; this.frame = F; }
    const { k, cx, cy } = F, jx = j ? (j[0] - .5) * k / 1 : 0, jy = j ? (j[1] - .5) * k : 0;
    c.left = cx - this.w / 2 * k + jx; c.right = cx + this.w / 2 * k + jx; c.top = cy + this.h / 2 * k + jy; c.bottom = cy - this.h / 2 * k + jy; c.near = 1; c.far = 3200; c.updateProjectionMatrix(); this.k = k;
    this.walls.forEach((o) => { const back = o.n[0] * dir.x + o.n[1] * dir.z < -.02 && !this.plan; o.full.visible = back; o.low.visible = !back; });
  }
  project(x, y, z) { const p = new T.Vector3(x, y, z).project(this.cam); return [(p.x + 1) / 2 * this.w, (1 - p.y) / 2 * this.h]; }
  light(i) {
    const R = Math.hypot(this.s.RL, this.s.RW) / 2 + 24, fit = (l) => { const c = l.shadow.camera; c.left = c.bottom = -R; c.right = c.top = R; c.near = 10; c.far = 1400; c.updateProjectionMatrix(); };
    const hal = (n, b) => { let f = 1, r = 0; while (n > 0) { f /= b; r += f * (n % b); n = Math.floor(n / b); } return r; };
    const live = i === 0, a = hal(i, 2), b = hal(i, 3), sd = new T.Vector3(...(this.plan ? [-.5, 1, -.42] : [-.42, .86, -.66])).normalize();
    if (!live) { const w = .13; sd.x += (a - .5) * w * 2; sd.z += (b - .5) * w * 2; sd.normalize(); }
    this.sun.position.copy(sd).multiplyScalar(700); fit(this.sun); this.sun.intensity = 2.25;
    const e = live ? 0 : hal(i, 5), z = live ? 1 : .12 + .88 * e, t = 2 * Math.PI * hal(i, 7), r = Math.sqrt(1 - z * z); this.sky.position.set(Math.cos(t) * r * 700, z * 700, Math.sin(t) * r * 700); fit(this.sky);
    this.sky.visible = !live; this.sky.intensity = 3.7; this.hemi.intensity = live ? 2.3 : .95;
    return [hal(i, 11), hal(i, 13)];
  }
  pass(rt, i) { const j = this.light(i), gl = this.gl; this.camera(i > 0 ? j : null); gl.setRenderTarget(rt.shot); gl.render(this.scene, this.cam);
    this.quad.material = this.add; const u = this.add.uniforms; u.a.value = rt.a.texture; u.b.value = rt.shot.texture; u.k.value = i === 0 ? 1 : i === 1 ? .25 : 1 / (i + 3 * Math.max(0, 1 - i / 24)); gl.setRenderTarget(rt.b); gl.render(this.qscene, this.qcam); [rt.a, rt.b] = [rt.b, rt.a]; }
  present(rt) { this.quad.material = this.show; this.show.uniforms.a.value = rt.a.texture; this.gl.setRenderTarget(null); this.gl.render(this.qscene, this.qcam); }
  tick() {
    this.raf = 0; if (!this.s || !this.w || this.busy) return;
    const v = this.view, w = this.want || v; let moving = false; for (const k of ['yaw', 'pitch']) { const g = w[k] - v[k]; if (Math.abs(g) > .001) { v[k] += g * .16; moving = true; } else v[k] = w[k]; }
    if (moving) this.n = 0;
    // Settle as fast as this computer allows: more light samples per frame while frames stay quick.
    const now = performance.now(), gap = now - (this.last || 0); this.last = now; this.per = Math.max(1, Math.min(6, (this.per || 1) + (gap < 19 ? 1 : gap > 27 ? -2 : 0)));
    this.pass(this.rt, this.n); if (this.n > 1 && !moving) for (let i = 1; i < this.per && this.n < this.goal - 1; i++) this.pass(this.rt, ++this.n); this.present(this.rt); if (this.n === 0) this.onFrame && this.onFrame(this); if (this.gliding) { moving = true; this.gliding = false; this.n = -1; }
    this.n++; if (moving || this.n < this.goal) this.raf = requestAnimationFrame(() => this.tick());
  }
  /** A finished picture at any size, as a canvas. */
  async photo(w, h, { plan = this.plan, n = 56, step } = {}) {
    while (this.busy) await new Promise((r) => setTimeout(r, 60)); this.busy = true;
    const keep = { w: this.w, h: this.h, pad: this.pad, view: { ...this.view }, plan: this.plan, pr: this.gl.getPixelRatio() }, rt = this.targets(w, h);
    this.w = w; this.h = h; this.pad = [h * .06, w * .05, h * .06, w * .05]; if (plan !== this.plan) { this.plan = plan; Object.assign(this.view, plan ? { yaw: 0, pitch: 89.9 * rad } : { yaw: this.yaw, pitch: this.pitch }); }
    for (let i = 0; i < n; i++) { this.pass(rt, i); if (i % 4 === 3) { step && step(i / n); await new Promise((r) => setTimeout(r)); } } this.camera(null); const px = (x, y, z) => this.project(x, y, z), o = px(0, 0, 0), ax = px(100, 0, 0), az = px(0, 0, 100), at = (x, z) => [o[0] + ((ax[0] - o[0]) * x + (az[0] - o[0]) * z) / 100, o[1] + ((ax[1] - o[1]) * x + (az[1] - o[1]) * z) / 100], ppi = 1 / this.k, marks = this.markers ? this.markers(px, this) : null;
    this.gl.setPixelRatio(1); this.gl.setSize(w, h, false); this.present(rt); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(this.gl.domElement, 0, 0);
    Object.values(rt).forEach((t) => t.dispose()); this.w = keep.w; this.h = keep.h; this.pad = keep.pad; this.view = keep.view; this.plan = keep.plan; this.gl.setPixelRatio(keep.pr); this.gl.setSize(keep.w, keep.h, false); this.busy = false; this.size(); return { canvas: c, marks, at, k: ppi };
  }
}
