import * as THREE from 'three';
export { THREE };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const mats = {};
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o);
  return mats[k] || (mats[k] = new THREE.MeshStandardMaterial({ color, roughness: .82, metalness: 0, ...o, ...(o.emissive ? { emissive: new THREE.Color(o.emissive) } : {}) }));
}
export function mesh(geo, m, x = 0, y = 0, z = 0, parent) {
  const r = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m);
  r.position.set(x, y, z); r.castShadow = r.receiveShadow = true;
  if (parent) parent.add(r); return r;
}
export const box = (w, h, d, m, x, y, z, p) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z, p);
export const cyl = (a, b, h, m, x, y, z, p, n = 28) => mesh(new THREE.CylinderGeometry(a, b, h, n), m, x, y, z, p);
export const sph = (r, m, x, y, z, p, n = 28) => mesh(new THREE.SphereGeometry(r, n, Math.round(n * .7)), m, x, y, z, p);
export const lathe = (pts, m, x, y, z, p, n = 36) => mesh(new THREE.LatheGeometry(pts.map(a => new THREE.Vector2(a[0], a[1])), n), typeof m === 'string' ? mat(m, { side: 2 }) : m, x, y, z, p);

export function canvasTex(w, h, fn, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = o.linear ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 8;
  if (o.rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...o.rep); } return t;
}
// Himmel: Verlauf + Sonne
export function sky(top, mid, low, sunDir, sunCol = '#fff2cc', sunSize = .9994, glow = 1, stars = 0) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(mid) }, c: { value: new THREE.Color(low) }, s: { value: sunDir.clone().normalize() }, sc: { value: new THREE.Color(sunCol) }, sz: { value: sunSize }, gl: { value: glow }, st: { value: stars }, seed: { value: 0 } },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 a,b,c,s,sc;uniform float sz,gl,st,seed;
    float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.5453);}
    float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float fb(vec3 p){float r=0.,q=.5;for(int i=0;i<5;i++){r+=q*n3(p);p=p*2.03+7.1;q*=.5;}return r;}
    void main(){vec3 n=normalize(d);float y=max(n.y,0.);
    vec3 k=mix(c,b,smoothstep(0.,.22,y));k=mix(k,a,smoothstep(.15,.75,y));
    float q=max(dot(n,s),0.);k*=.8;k+=sc*gl*(.2*pow(q,12.)+.28*pow(q,140.));k+=sc*1.5*smoothstep(sz,sz+.0004,q);
    float cl=fb(vec3(n.x*3.,n.y*11.,n.z*3.)+seed);cl=smoothstep(.52,.78,cl)*smoothstep(.02,.16,y)*(1.-smoothstep(.45,.8,y));
    k=mix(k,mix(b,sc,.35+.4*pow(q,3.))*1.12,cl*.6*(1.-st));
    if(st>0.){vec3 g=floor(n*210.);float r=h(g);vec3 f=fract(n*210.)-.5;float m=smoothstep(.988,1.,r)*smoothstep(.34,.0,length(f));
     float mw=exp(-pow(dot(n,normalize(vec3(.75,.35,.45)))*3.6,2.));float w=fb(n*5.+3.);
     k+=st*(m*vec3(1.,.95,.88)*(2.2+3.*h(g+3.))+mw*w*w*vec3(.32,.30,.46)*.95+mw*smoothstep(.55,.8,w)*vec3(.35,.22,.2)*.4);}
    gl_FragColor=vec4(k,1.);}` });
  const r = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 32), m); r.frustumCulled = false; r.renderOrder = -10; return r;
}
export function lights(scene, dir, sun = '#ffd9a0', si = 3, hs = '#bcd4ff', hg = '#7a6248', hi = 1.1, size = 11) {
  const d = new THREE.DirectionalLight(sun, si); d.position.copy(dir.clone().normalize().multiplyScalar(40));
  d.castShadow = true; d.shadow.mapSize.set(2048, 2048); d.shadow.radius = 4; d.shadow.bias = -.0004; d.shadow.normalBias = .03;
  const c = d.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = 1; c.far = 90;
  scene.add(d, d.target); const h = new THREE.HemisphereLight(hs, hg, hi); scene.add(h); return { d, h };
}

// ---------- Figuren ----------
const UP = V(0, 1, 0), tmp = V(), tmq = new THREE.Quaternion();
function bone(m, a, b) { m.position.copy(a).add(b).multiplyScalar(.5); tmp.copy(b).sub(a).normalize(); m.quaternion.setFromUnitVectors(UP, tmp); }
function ik(root, target, l1, l2, pole) { // -> Gelenk, Ende
  const d = target.clone().sub(root); let L = d.length(); const mx = (l1 + l2) * .995; if (L > mx) { d.multiplyScalar(mx / L); L = mx; }
  const end = root.clone().add(d), n = d.clone().normalize(), a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const p = pole.clone().addScaledVector(n, -pole.dot(n)).normalize();
  return [root.clone().addScaledVector(n, a).addScaledVector(p, h), end];
}
const cap = (r, l, m, p) => mesh(new THREE.CapsuleGeometry(r, l, 8, 18), m, 0, 0, 0, p);

/* o: skin, top, bottom, shoe, hair, hairCol, robe (Länge 0..1), sash, beard, hat, h (Größe), fem, smile */
export function person(o = {}) {
  o = { skin: '#e9b48c', top: '#c0392b', bottom: '#2c3e50', shoe: '#2b2320', hair: 'short', hairCol: '#1d1613', h: 1, smile: 1, ...o };
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); g.scale.setScalar(o.h);
  const skin = mat(o.skin, { roughness: .62 }), top = mat(o.top), bot = mat(o.bottom), hairM = mat(o.hairCol, { roughness: .7 });
  const hipY = .8, L1 = .365, L2 = .365, A1 = .29, A2 = .28;
  const f = o.fem ? 1 : 0;
  const torso = new THREE.Group(); torso.position.y = hipY; body.add(torso);
  lathe(f ? [[0, -.06], [.165, -.05], [.185, .03], [.15, .2], [.155, .3], [.185, .42], [.17, .5], [.09, .56], [0, .57]]
    : [[0, -.06], [.165, -.05], [.185, .03], [.18, .2], [.2, .36], [.21, .45], [.18, .53], [.09, .58], [0, .59]], top, 0, 0, 0, torso).scale.z = .78;
  cyl(.06, .07, .14, skin, 0, .6, 0, torso);
  if (o.robe) { const k = o.robe, y = -.8 * k; const s = lathe([[.18, .06], [.2, 0], [.24, y * .45], [.29 + (o.flare || 0), y]], mat(o.robeCol || o.top, { side: 2 }), 0, 0, 0, torso); s.scale.z = .85; g.skirt = s; }
  if (o.sash) { const s = cyl(.193, .2, .1, o.sash, 0, .06, 0, torso); s.scale.z = .83; }
  if (o.collar) { for (const s of [-1, 1]) { const c = box(.045, .34, .02, o.collar, s * .05, .4, .155, torso); c.rotation.z = s * .3; c.rotation.x = -.08; } }
  if (o.tie) { box(.12, .3, .02, '#ffffff', 0, .42, .148, torso).rotation.x = -.06; box(.045, .27, .02, o.tie, 0, .4, .162, torso).rotation.x = -.06; }
  // Kopf
  const head = new THREE.Group(); head.position.y = .84; torso.add(head);
  const R = .215; const sk = sph(R, skin, 0, 0, 0, head, 36); sk.scale.set(.95, 1.08, .97);
  const jaw = sph(.15, skin, 0, -.1, .035, head); jaw.scale.set(1, .85, 1);
  for (const s of [-1, 1]) {
    sph(.045, skin, s * .205, -.01, 0, head, 12).scale.set(.5, 1, .8);
    const e = new THREE.Group(); e.position.set(s * .078, .012, .192); head.add(e); (head.eyes = head.eyes || []).push(e);
    sph(.034, mat('#ffffff', { roughness: .35 }), 0, 0, -.006, e, 18).scale.set(.95, 1.1, .5);
    sph(.0245, mat(o.eye || '#2a1a12', { roughness: .2 }), 0, 0, .006, e, 16).scale.set(.9, 1.1, .5);
    sph(.0075, mat('#ffffff', { emissive: '#ffffff' }), .008, .011, .017, e, 8);
    const b = box(.075, .015, .02, o.hair === 'none' ? hairM : mat(o.browCol || o.hairCol), s * .08, .073, .196, head); b.rotation.z = -s * (.1); b.rotation.y = s * .3; (head.brows = head.brows || []).push(b);
    if (o.blush !== 0) { const c = sph(.032, mat('#e8705f', { transparent: true, opacity: .28 }), s * .118, -.055, .163, head, 12); c.scale.set(1, .7, .4); c.castShadow = false; }
  }
  sph(.026, skin, 0, -.03, .218, head, 14).scale.set(.9, 1, 1);
  const mo = mesh(new THREE.TorusGeometry(.05, .0085, 8, 20, Math.PI * .8), mat('#7c2f26'), 0, -.065, .186, head); mo.rotation.z = Math.PI * 1.1; mo.rotation.x = -.0; mo.scale.y = .75 * o.smile || .1; head.mouth = mo;
  // Haare
  const capHair = (r, th, rx, sx = 1) => { const c = mesh(new THREE.SphereGeometry(r, 36, 20, 0, Math.PI * 2, 0, th), new THREE.MeshStandardMaterial({ color: o.hairCol, roughness: .7, side: 2 }), 0, .012, -.012, head); c.rotation.x = rx; c.scale.set(.99 * sx, 1.08, 1.02); return c; };
  if (o.hair === 'short') { capHair(.232, 1.92, -.78); for (let i = 0; i < 9; i++) { const a = -1.15 + i * .29; const q = sph(.062, hairM, Math.sin(a) * .185, .165 + .03 * Math.cos(a * 2) + (i % 2) * .012, Math.cos(a) * .165 - .01, head, 12); q.scale.set(1.1, .8, .9); q.rotation.z = -a * .5; } }
  if (o.hair === 'long') { capHair(.234, 1.7, -.55); const l = mesh(new THREE.CapsuleGeometry(.17, .3, 8, 24), hairM, 0, -.16, -.1, head); l.scale.set(1.12, 1, .62); for (const s of [-1, 1]) { const q = mesh(new THREE.CapsuleGeometry(.045, .22, 6, 12), hairM, s * .2, -.1, .035, head); q.rotation.z = s * .06; } }
  if (o.hair === 'bun') { capHair(.232, 1.65, -.55); sph(.1, hairM, 0, .2, -.13, head); }
  if (o.hair === 'tails') { capHair(.232, 1.65, -.5); for (const s of [-1, 1]) { sph(.085, hairM, s * .22, .13, -.06, head); sph(.03, '#e63946', s * .17, .11, -.04, head, 10); } }
  if (o.hair === 'curly') { capHair(.228, 1.9, -.75); const r = rng(4); for (let i = 0; i < 90; i++) { const a = r() * 6.28, p = Math.acos(1 - r() * 1.25); const v = V(Math.sin(p) * Math.cos(a), Math.cos(p), Math.sin(p) * Math.sin(a)); if (v.y < .62 && v.z > v.y * .9 - .12) continue; sph(.065, hairM, v.x * .2, v.y * .21 + .03, v.z * .2 - .015, head, 10); } }
  if (o.hair === 'bald') { const c = capHair(.226, 1.75, -1.15); }
  if (o.beard) { const b = mesh(new THREE.SphereGeometry(.165, 28, 16, 0, Math.PI * 2, Math.PI * .5, Math.PI * .5), mat(o.beard, { side: 2 }), 0, -.075, .045, head); b.scale.set(1.12, o.beardL || 1.05, 1.02);
    const m2 = box(.12, .024, .03, o.beard, 0, -.066, .2, head); m2.rotation.x = .1; mo.position.z = .212; mo.position.y = -.075; if (!o.showMouth) mo.scale.y *= .8; }
  if (o.hat === 'turban') { for (let i = 0; i < 4; i++) { const t = mesh(new THREE.TorusGeometry(.17 - i * .025, .064, 12, 32), mat(o.hatCol || '#f4efe2'), 0, .1 + i * .045, -.012, head); t.rotation.x = Math.PI / 2 + (i % 2 ? .1 : -.1); } sph(.12, o.hatCol || '#f4efe2', 0, .22, -.01, head); }
  if (o.hat === 'hijab') { const c = mesh(new THREE.SphereGeometry(.245, 36, 24, 0, Math.PI * 2, 0, 2.0), mat(o.hatCol, { side: 2 }), 0, .012, -.03, head); c.rotation.x = -.62; c.scale.set(1, 1.08, 1.04);
    lathe([[.12, .02], [.2, -.03], [.25, -.12], [.27, -.22]], mat(o.hatCol, { side: 2 }), 0, -.13, -.01, head).scale.z = .9; const n = mesh(new THREE.TorusGeometry(.16, .045, 10, 28), mat(o.hatCol), 0, -.16, .02, head); n.rotation.x = Math.PI / 2 + .25; }
  if (o.hat === 'cap') { const c = cyl(.19, .2, .09, o.hatCol, 0, .19, -.02, head); c.rotation.x = -.1; }
  if (o.hat === 'straw') { const c = cyl(.15, .19, .12, o.hatCol || '#e2c27a', 0, .21, 0, head); cyl(.36, .36, .015, o.hatCol || '#e2c27a', 0, .15, 0, head); }
  // Glieder
  const mk = (r, l, m, p) => cap(r, l, m, p);
  const P = { g, body, torso, head, o, arms: {}, legs: {} };
  for (const s of [-1, 1]) {
    const sm = o.sleeve === 'none' ? skin : top, lm = o.sleeve === 'long' || o.sleeve === undefined ? top : skin;
    const a = P.arms[s] = { u: mk(.058, A1 - .04, sm, torso), l: mk(.047, A2 - .06, lm, torso), h: sph(.058, skin, 0, 0, 0, torso, 18), s: V(s * .2, .47, 0) };
    if (o.wide) { a.w = lathe([[.055, .13], [.075, 0], [.088, -.13]], mat(o.top, { side: 2 }), 0, 0, 0, torso); }
    const m2 = o.shorts ? skin : bot;
    P.legs[s] = { u: mk(.08, L1 - .06, o.robe && o.robe > .6 ? bot : (o.shorts ? bot : m2), body), l: mk(.062, L2 - .06, m2, body), f: mesh(new THREE.CapsuleGeometry(.055, .12, 6, 14), mat(o.shoe), 0, 0, 0, body), s: V(s * .095, hipY - .03, 0) };
  }
  // Ziele in Torso-Koordinaten (Ursprung Hüfte)
  P.arm = (s, x, y, z, pole) => { const a = P.arms[s]; const [e, h] = ik(a.s, V(x, y, z), A1, A2, pole || V(s * .8, -.7, -.5)); bone(a.u, a.s, e); bone(a.l, e, h); a.h.position.copy(h).addScaledVector(h.clone().sub(e).normalize(), .035); if (a.w) { bone(a.w, h, e); a.w.position.copy(e).lerp(h, .62); } a.end = a.h.position; return P; };
  // Fußziele in Körper-Koordinaten (y = Fußknöchel)
  P.leg = (s, x, y, z, pitch = 0, pole) => { const l = P.legs[s]; const root = V(s * .095, torso.position.y - .03, torso.position.z); const [k, e] = ik(root, V(x, y, z), L1, L2, pole || V(s * .12, .1, 1)); bone(l.u, root, k); bone(l.l, k, e); l.f.position.copy(e).add(V(0, -.025, .045)); l.f.rotation.set(Math.PI / 2 + pitch, 0, 0); return P; };
  P.stand = () => { torso.position.set(0, hipY, 0); torso.rotation.set(0, 0, 0); for (const s of [-1, 1]) { P.leg(s, s * .11, .06, 0); P.arm(s, s * .27, -.04, .06); } return P; };
  P.sit = (seat = .45) => { torso.position.set(0, seat + .1, 0); for (const s of [-1, 1]) { P.leg(s, s * .13, .06, .42); P.arm(s, s * .16, .12, .33); } if (g.skirt) g.skirt.visible = false; return P; };
  P.walk = (ph, amp = 1, run = 0) => { torso.position.y = hipY - .03 * amp + Math.abs(Math.sin(ph)) * .03 * (1 + run); torso.rotation.x = .06 + .16 * run; for (const s of [-1, 1]) { const q = Math.sin(ph + (s > 0 ? Math.PI : 0)), c = Math.cos(ph + (s > 0 ? Math.PI : 0)); P.leg(s, s * .09, .06 + Math.max(0, c) * .14 * (1 + run), q * .27 * amp * (1 + run * .4), -c * .3); P.arm(s, s * .27, .02 + run * .16, -q * .22 * amp + .05 + run * .1); } return P; };
  P.at = (x, z, ry = 0, y = 0) => { g.position.set(x, y, z); g.rotation.y = ry; return P; };
  P.look = (yaw, pitch = 0, roll = 0) => { head.rotation.set(pitch, yaw, roll); return P; };
  P.blink = t => { const k = (t * .31 + (o.seed || 0) * .37) % 1; const c = k > .965 ? .1 : 1; head.eyes.forEach(e => e.scale.y = c); };
  P.stand(); return P;
}
export function palm(h = 6, seed = 1) {
  const g = new THREE.Group(), r = rng(seed); let x = 0; const lean = (r() - .5) * .18;
  for (let i = 0; i < 12; i++) { const c = cyl(.13 - i * .004, .17 - i * .005, h / 12 * 1.06, i % 2 ? '#8a6746' : '#7b5a3c', x, h / 12 * (i + .5), 0, g, 10); x += lean * i * .05; }
  const m = mat('#4f7f3a', { side: 2 }), m2 = mat('#6d9a45', { side: 2 });
  for (let i = 0; i < 16; i++) { const L = 2.1 + r() * .5, geo = new THREE.PlaneGeometry(.55, L, 4, 10); const p = geo.attributes.position; for (let j = 0; j < p.count; j++) { const y = (p.getY(j) + L / 2) / L, w = Math.sin(Math.PI * Math.min(1, y * .92 + .08)); const px = p.getX(j) * w; p.setXYZ(j, px, (y * .75 - y * y * 1.15) * L * .75 - Math.abs(px) * .5, y * L * .85); } geo.computeVertexNormals(); const f = mesh(geo, i % 3 ? m : m2, x, h + .05, 0, g); f.rotation.y = i / 16 * 6.283 + r() * .3; f.rotation.x = -(i % 2) * .35; }
  for (let i = 0; i < 6; i++) sph(.1, '#a3622c', x + Math.cos(i) * .2, h - .15, Math.sin(i) * .2, g, 10); return g;
}
// weiche Partikel
export function dots(n, color, size, seed, spread, o = {}) {
  const r = rng(seed), p = new Float32Array(n * 3), geo = new THREE.BufferGeometry(); const base = [];
  for (let i = 0; i < n; i++) base.push([(r() - .5) * spread[0], r() * spread[1], (r() - .5) * spread[2], r(), r()]);
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const tex = canvasTex(64, 64, (c) => { const q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(.35, 'rgba(255,255,255,.7)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); });
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, map: tex, transparent: true, depthWrite: false, opacity: o.opacity ?? .8, blending: o.add === false ? THREE.NormalBlending : THREE.AdditiveBlending })); pts.frustumCulled = false;
  pts.upd = fn => { base.forEach((b, i) => { const v = fn(b, i); p[i * 3] = v[0]; p[i * 3 + 1] = v[1]; p[i * 3 + 2] = v[2]; }); geo.attributes.position.needsUpdate = true; };
  return pts;
}
export const wrap = (x, L) => ((x % L) + L) % L;
