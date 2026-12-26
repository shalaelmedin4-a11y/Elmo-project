import { THREE, V, clamp, lerp, ss, easeOut, rng, mat, mesh, box, cyl, sph, lathe, canvasTex, sky, lights, person, palm, dots, wrap } from './lib.js';
const ground = (scene, m, r = 260) => { const g = mesh(new THREE.CircleGeometry(r, 64), m, 0, 0, 0, scene); g.rotation.x = -Math.PI / 2; g.castShadow = false; return g; };
export function tree(leaf = '#e58fa3', seed = 1, h = 2.6) {
  const g = new THREE.Group(), r = rng(seed);
  const limb = (a, b, w) => { const L = a.distanceTo(b); const m = cyl(w * .7, w, L, '#4a3428', 0, 0, 0, g, 10); m.position.copy(a).lerp(b, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); };
  const top = V((r() - .5) * .4, h * .55, 0); limb(V(0, 0, 0), top, .13);
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + r(), e = top.clone().add(V(Math.cos(a) * h * .34, h * (.18 + r() * .28), Math.sin(a) * h * .34)); limb(top, e, .06); for (let j = 0; j < 7; j++) { const s = mesh(new THREE.IcosahedronGeometry(h * (.09 + r() * .075), 1), mat(j % 3 ? leaf : new THREE.Color(leaf).offsetHSL(0, 0, .07).getStyle(), { flatShading: true }), e.x + (r() - .5) * h * .3, e.y + (r() - .3) * h * .2, e.z + (r() - .5) * h * .3, g); } }
  return g;
}
function lantern(s = 1, col = '#d8261c') { const g = new THREE.Group(); const m = sph(.24, mat(col, { emissive: '#ff3a12', emissiveIntensity: 1.15 }), 0, 0, 0, g); m.scale.y = .82; m.castShadow = false; cyl(.11, .11, .05, '#d9a441', 0, .2, 0, g); cyl(.11, .11, .05, '#d9a441', 0, -.2, 0, g); cyl(.012, .03, .24, '#e2b13c', 0, -.34, 0, g, 8); cyl(.006, .006, .5, '#3a2a20', 0, .46, 0, g, 6); g.scale.setScalar(s); return g; }
function chinaRoof(w, d, h, col = '#3f5560') { // geschwungenes Dach
  const g = new THREE.Group(), N = 48, M = 16; const tile = canvasTex(64, 64, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 64, 64); const q = c.createLinearGradient(0, 0, 64, 0); q.addColorStop(0, '#4a4a4a'); q.addColorStop(.35, '#fff'); q.addColorStop(.65, '#ddd'); q.addColorStop(1, '#4a4a4a'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 56, 64, 8); }, { rep: [w * 3.2, 9] });
  const m = new THREE.MeshStandardMaterial({ color: col, map: tile, side: 2, roughness: .6 });
  for (const s of [1, -1]) { const geo = new THREE.PlaneGeometry(1, 1, N, M), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = .5 - p.getY(i); const x = u * w / 2 * (1 + .1 * v); p.setXYZ(i, x, h * Math.pow(1 - v, 1.55) + Math.pow(Math.abs(u), 5) * v * v * h * .42, s * v * d / 2 * (1 + .06 * Math.pow(Math.abs(u), 4))); } geo.computeVertexNormals(); mesh(geo, m, 0, 0, 0, g); }
  const r = mesh(new THREE.CapsuleGeometry(.11, w * .98, 6, 12), '#2f4048', 0, h + .05, 0, g); r.rotation.z = Math.PI / 2; for (const s of [-1, 1]) { const q = mesh(new THREE.TorusGeometry(.24, .08, 8, 16, Math.PI), '#2f4048', s * w * .49, h + .1, 0, g); q.rotation.z = s * -.6; }
  return g;
}

export function china() {
  const scene = new THREE.Scene(), sun = V(-.62, .5, .45); scene.fog = new THREE.FogExp2('#f0b98c', .012);
  const sk = sky('#4c77a8', '#f1b48a', '#ffdcae', V(-.35, .16, -1), '#ffd08a', .9988, .9); scene.add(sk); lights(scene, sun, '#ffcf96', 3.1, '#cfd8ff', '#8a5b44', 1.05);
  const stone = canvasTex(512, 512, (c) => { const r = rng(3); c.fillStyle = '#8d8172'; c.fillRect(0, 0, 512, 512); for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) { const q = 165 + r() * 34; c.fillStyle = `rgb(${q + 12},${q},${q - 20})`; c.fillRect(x * 128 + (y % 2) * 64 + 2, y * 64 + 2, 124, 60); } }, { rep: [7, 14] });
  const court = box(22, .1, 24, new THREE.MeshStandardMaterial({ map: stone, roughness: .9 }), 0, -.05, 0, scene); ground(scene, mat('#7f8f57')).position.y = -.09;
  const house = (x, z, w, ry, h = 3.1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); box(w, .35, 4.4, '#a89a88', 0, .17, 0, g); box(w - .7, h, 3, '#e9dcc3', 0, h / 2 + .3, -.3, g);
    const n = Math.round(w / 1.7); for (let i = 0; i <= n; i++) cyl(.12, .13, h, '#a5281e', lerp(-w / 2 + .35, w / 2 - .35, i / n), h / 2 + .3, 1.75, g); box(w, .28, .24, '#7b2a1e', 0, h + .2, 1.75, g); box(w, .12, .26, '#2f7f78', 0, h - .02, 1.75, g);
    for (let i = 0; i < n; i++) { const X = lerp(-w / 2 + .35, w / 2 - .35, (i + .5) / n); const door = i === Math.floor(n / 2) && n % 2; box(1.05, 2.1, .08, door ? '#7c1d15' : mat('#ffd890', { emissive: '#ff9c3a', emissiveIntensity: .75 }), X, 1.4, 1.24, g); if (!door) { for (let k = -2; k <= 2; k++) { box(.035, 2.1, .05, '#6b2a1c', X + k * .21, 1.4, 1.3, g); box(1.05, .035, .05, '#6b2a1c', X, 1.4 + k * .42, 1.3, g); } } else for (const s of [-1, 1]) sph(.05, '#e0b04a', X + s * .1, 1.4, 1.31, g, 12); }
    const r = chinaRoof(w + 1.8, 6.4, 1.9); r.position.set(0, h + .25, 0); g.add(r); return g; };
  house(0, -8.2, 11.9, 0, 3.4); house(-8.8, -.8, 9, Math.PI / 2, 2.8); house(8.8, -.8, 9, -Math.PI / 2, 2.8);
  const r = rng(12); for (let i = 0; i < 46; i++) { const a = -Math.PI * (r() * 1.0), d = 45 + r() * 100, h = 13 + r() * 30; const m = mesh(new THREE.SphereGeometry(1, 20, 14), mat(i % 2 ? '#6f8f86' : '#5d7f7c'), Math.cos(a) * d, 0, Math.sin(a) * d - 10, scene); m.scale.set(5 + r() * 6, h, 5 + r() * 6); m.castShadow = false; }
  for (const [x, z, s] of [[-4.3, -4.4, 1], [4.6, -4.6, 2], [-4.9, 3.2, 3], [5.2, 3.6, 5]]) { const t = tree('#f0a3b4', s, 3.4); t.position.set(x, 0, z); scene.add(t); lathe([[0, 0], [.8, 0], [.85, .3], [.7, .3]], '#9c8f80', x, 0, z, scene); }
  const lan = []; for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) { const l = lantern(1.05), u = i / 8 * 2 - 1; l.position.set(u * 6, 4.1 - (1 - u * u) * .65 - k * .15, -2.6 - k * 2.4); scene.add(l); lan.push(l); if (i < 8) { const v = (i + 1) / 8 * 2 - 1, a = V(u * 6, l.position.y + .7, l.position.z), b = V(v * 6, 4.1 - (1 - v * v) * .65 - k * .15 + .7, l.position.z), c = cyl(.012, .012, a.distanceTo(b), '#3a2a20', 0, 0, 0, scene, 5); c.position.copy(a).lerp(b, .5); c.quaternion.setFromUnitVectors(V(0, 1, 0), b.sub(a).normalize()); } }
  const pl = new THREE.PointLight('#ff9a4a', 9, 9); pl.position.set(0, 3, -1.4); scene.add(pl);
  // Tisch
  cyl(1.08, 1.08, .07, '#7a3520', 0, .74, 0, scene, 48); cyl(.14, .2, .7, '#5c2717', 0, .37, 0, scene); cyl(.5, .55, .06, '#5c2717', 0, .03, 0, scene); cyl(.55, .55, .035, '#9c4c2c', 0, .8, 0, scene, 40);
  const bowl = (x, z, s, f, y = .82) => { lathe([[.04, 0], [.07, .01], [.12, .07], [.13, .09]], '#f3efe6', x, y, z, scene).scale.setScalar(s); if (f) { const q = sph(.115 * s, f, x, y + .055 * s, z, scene, 16); q.scale.y = .42; } };
  bowl(0, 0, 1.7, '#c2582a'); bowl(.32, .2, 1.3, '#5e8c3a'); bowl(-.32, .18, 1.3, '#d9a13c'); bowl(-.22, -.27, 1.3, '#f1e7d2'); bowl(.25, -.27, 1.3, '#a83226');
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + .5; bowl(Math.cos(a) * .83, Math.sin(a) * .83, .85, '#fbf8ef', .78); } cyl(.09, .11, .15, '#2f6f73', .62, .86, -.45, scene); sph(.03, '#2f6f73', .62, .95, -.45, scene, 10);
  const seat = (a, d) => { const x = Math.sin(a) * d, z = Math.cos(a) * d; cyl(.2, .22, .42, '#8a3b24', x, .21, z, scene); return [x, z, a + Math.PI]; };
  const mk = (o, a, d = 1.42) => { const p = person({ seed: a, ...o }); const [x, z, ry] = seat(a, d); p.sit(.42); p.at(x, z, ry); scene.add(p.g); return p; };
  const oma = mk({ top: '#6d4a8a', bottom: '#3b2c4a', hair: 'bun', hairCol: '#d9d6d2', collar: '#e4c46a', fem: 1, h: .93, robe: 0 }, Math.PI + .42);
  const opa = mk({ top: '#2c5b6e', bottom: '#22323c', hair: 'bald', hairCol: '#e6e3df', beard: '#eeebe6', beardL: 1.35, collar: '#d8c48a', h: .98 }, Math.PI - .42);
  const ma = mk({ top: '#c93a3a', bottom: '#3a2430', hair: 'long', fem: 1, collar: '#f0cf74', h: 1 }, -Math.PI / 2 - .12, 1.48);
  const pa = person({ top: '#355c3a', bottom: '#2b2b33', collar: '#d9c27a', h: 1.06, seed: 2 }); seat(Math.PI / 2 + .1, 1.5); pa.sit(.42); pa.at(1.5, -.15, -Math.PI / 2 - .1); scene.add(pa.g);
  const boy = mk({ top: '#e8a02c', bottom: '#3a3f5c', h: .68, shoe: '#a03020' }, -.75, 1.42); boy.g.position.y = .14;
  const girl = person({ top: '#ef6a86', bottom: '#5a3b6b', hair: 'tails', h: .7, fem: 1, shoe: '#c22f3f' }); scene.add(girl.g);
  const stm = dots(40, '#fff', .32, 4, [.5, 1, .5], { opacity: .1, add: false }); scene.add(stm);
  const pet = dots(140, '#ffb7c8', .1, 7, [14, 6, 14], { opacity: .95, add: false }); scene.add(pet);
  const eat = (p, t, s) => { const k = .5 + .5 * Math.sin(t * 1.5); p.arm(1, lerp(.12, .06, k), lerp(.2, .3, k), .38); p.arm(-1, -.14, .22, .34); p.look(.2 * Math.sin(t * .7 + s), .08 + .05 * Math.sin(t * 2.1 + s)); };
  return { scene, high: 95, cam: (t, D) => { const k = ss(-1.5, D, t); return { p: V(lerp(-2.6, 1.3, k), lerp(4.2, 3.0, k), lerp(10.8, 8.3, k)), l: V(lerp(0, .15, k), lerp(1.5, 1.15, k), 0) }; },
    update: (t) => {
      sk.material.uniforms.seed.value = t * .02; lan.forEach((l, i) => l.rotation.z = Math.sin(t * 1.3 + i) * .06);
      for (const [p, s] of [[oma, 1], [opa, 2], [ma, 3]]) { eat(p, t + s * 1.7, s); p.blink(t); }
      oma.look(-.3 + .1 * Math.sin(t), .05); opa.look(.15 * Math.sin(t * .8), .02, .05 * Math.sin(t * 3)); boy.blink(t); boy.arm(1, .22, .45 + .1 * Math.sin(t * 7), .3).arm(-1, -.2, .42 + .1 * Math.sin(t * 7 + 1), .3); boy.look(.35 * Math.sin(t * 1.2), -.15);
      // Mädchen rennt zu Papa, Umarmung
      const T = 2.7, k = clamp((t + .6) / (T + .6)), a = V(3.2, 0, 5.6), b = V(1.42, 0, .42); const x = lerp(a.x, b.x, k), z = lerp(a.z, b.z, k); const hug = ss(T - .5, T + .3, t);
      girl.at(x, z, Math.atan2(b.x - a.x, b.z - a.z) + hug * .1);
      if (k < 1) { girl.walk(t * 11, 1.1, 1); } else { girl.stand(); }
      for (const s of [-1, 1]) if (hug > 0 || t > T - 1) { const q = ss(T - 1, T, t); girl.arm(s, s * lerp(.3, .13, hug), lerp(.2, .62, q), lerp(.1, .38, q)); } girl.look(0, -.25 * hug, .2 * hug); girl.blink(t);
      const turn = ss(.6, 2.2, t); pa.g.rotation.y = lerp(-Math.PI / 2 - .1, .02, turn); for (const s of [-1, 1]) pa.arm(s, s * lerp(lerp(.16, .5, turn), .13, hug), lerp(.12, lerp(.45, .32, hug), turn), .34 + .02 * hug); pa.torso.rotation.x = .22 * hug; pa.look(0, .3 * hug, -.22 * hug); pa.blink(t);
      stm.upd((b, i) => { const u = (b[3] + t * .35) % 1; return [b[0] * (.4 + u), .9 + u * .9, b[2] * (.4 + u)]; });
      pet.upd((b, i) => [wrap(b[0] + t * .5 + Math.sin(t + i) * .3, 14) - 7, wrap(b[1] - t * .45 * (.6 + b[3]), 6), wrap(b[2] + t * .2, 14) - 7]);
    } };
}

export function nyc() {
  const scene = new THREE.Scene(), sd = V(-.5, .32, -.8); scene.fog = new THREE.FogExp2('#8a5a78', .0042);
  const sk = sky('#1b2350', '#8d4f7c', '#ff9d5c', V(-.45, .06, -.9), '#ffb066', .9985, 1); scene.add(sk); const L = lights(scene, sd, '#ff9d62', 2.6, '#8c9cff', '#5a3a52', 1.25, 9);
  const front = new THREE.DirectionalLight('#ffd2ad', 2.8); front.position.set(4, 5, 8); scene.add(front);
  const win = (seed, warm) => { const w = 256, h = 512, r = rng(seed); const on = []; for (let i = 0; i < 16 * 32; i++) on.push(r() < warm ? r() : 0); const dr = (em) => canvasTex(w, h, c => { c.fillStyle = em ? '#000' : ['#4b5068', '#6b5a62', '#3c4660', '#7a6a66'][seed % 4]; c.fillRect(0, 0, w, h); for (let y = 0; y < 32; y++) for (let x = 0; x < 16; x++) { const o = on[y * 16 + x]; const col = o > .8 ? '#cfe3ff' : o > .4 ? '#ffd48a' : '#ffb35c'; c.fillStyle = em ? (o ? col : '#000') : (o ? '#d8b98a' : '#262c42'); c.globalAlpha = em && o ? .35 + o * .65 : 1; c.fillRect(x * 16 + 3, y * 16 + 3, 10, 11); c.globalAlpha = 1; } }, { rep: [1, 1] });
    return new THREE.MeshStandardMaterial({ map: dr(0), emissiveMap: dr(1), emissive: '#ffffff', emissiveIntensity: 1.5, roughness: .45, metalness: .2 }); };
  const W = [0, 1, 2, 3].map(i => win(i, [.4, .34, .5, .3][i])); const roofM = mat('#3b3a4c');
  const bld = (x, z, w, d, y0, y1, m, p = scene) => { const h = y1 - y0, g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv; const ox = Math.floor(x * 7 % 16) / 16, oy = Math.floor(Math.abs(z * 3) % 32) / 32; for (let i = 0; i < 24; i++) { const f = i >> 2; const s = f < 2 ? d : w; if (f === 2 || f === 3) uv.setXY(i, 0, 0); else uv.setXY(i, uv.getX(i) * Math.max(2, Math.round(s / 1.15)) / 16 + ox, uv.getY(i) * Math.round(h / 1.35) / 32 + oy); } const b = mesh(g, [m, m, roofM, roofM, m, m], x, (y0 + y1) / 2, z, p); b.castShadow = false; return b; };
  const r = rng(77), base = -75; const st = mesh(new THREE.PlaneGeometry(1200, 1200), '#2a2838', 0, base, 0, scene); st.rotation.x = -Math.PI / 2;
  const glowT = canvasTex(256, 256, c => { c.fillStyle = '#000'; c.fillRect(0, 0, 256, 256); const q = rng(5); for (let i = 0; i < 60; i++) { c.fillStyle = q() > .5 ? '#ffce85' : '#ff5a3c'; c.fillRect(q() * 256, 120 + q() * 16, 5, 3); c.fillRect(120 + q() * 16, q() * 256, 3, 5); } }, { rep: [75, 75] }); st.material = new THREE.MeshStandardMaterial({ color: '#2a2838', emissiveMap: glowT, emissive: '#fff', emissiveIntensity: 2.2 });
  for (let i = -10; i <= 10; i++) for (let j = -10; j <= 10; j++) { const x = i * 16, z = j * 16; if (Math.abs(i) < 1 && Math.abs(j) < 1) continue; const D = Math.hypot(i, j); let h = 30 + r() * 48; if (D > 3 && r() < .22) h += 22 + r() * 26; if (D < 2.3) h = 34 + r() * 26; if (D > 7) h *= .8; const w = 8 + r() * 4, d = 8 + r() * 4, m = W[Math.floor(r() * 4)]; const y = base + h; if (r() < .5) { bld(x, z, w, d, base, y - h * .22, m); bld(x, z, w * .72, d * .72, y - h * .22, y, m); } else bld(x, z, w, d, base, y, m); if (r() < .3 && D > 2) cyl(.08, .25, 7, '#555a70', x, y + 3.5, z, scene, 6); }
  // Empire-State- und Chrysler-artige Türme
  const emp = (x, z, s) => { const m = W[2]; bld(x, z, 15 * s, 12 * s, base, base + 42 * s, m); bld(x, z, 10.5 * s, 9 * s, base, base + 92 * s, m); bld(x, z, 7.5 * s, 6.5 * s, base, base + 100 * s, m); bld(x, z, 4 * s, 4 * s, base, base + 108 * s, m); cyl(.9 * s, 1.7 * s, 7 * s, mat('#ffe3b0', { emissive: '#ffc27a', emissiveIntensity: 1.6 }), x, base + 111 * s, z, scene); cyl(.1, .45 * s, 16 * s, '#cfd4e6', x, base + 122 * s, z, scene, 8); };
  emp(-19, -58, .92);
  { const x = 27, z = -72, m = W[1]; bld(x, z, 11, 11, base, base + 76, m); for (let i = 0; i < 7; i++) { const c = sph(5.2 - i * .72, mat('#dfe6f4', { metalness: .8, roughness: .25, emissive: '#ffcf96', emissiveIntensity: .35 }), x, base + 76 + i * 2.6, z, scene); c.scale.y = 1.05; } cyl(.05, .6, 17, '#e6ecf8', x, base + 101, z, scene, 8); }
  // Dachterrasse
  bld(0, 0, 11, 11, base, -.3, W[0]); box(11.4, .3, 11.4, '#4b4a5c', 0, -.15, 0, scene); const deck = canvasTex(256, 256, c => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#8a5f45' : '#7a5139'; c.fillRect(0, i * 32, 256, 30); c.fillStyle = '#3c271c'; c.fillRect(0, i * 32 + 30, 256, 2); } }, { rep: [3, 6] }); const dk = mesh(new THREE.PlaneGeometry(10.6, 10.6), new THREE.MeshStandardMaterial({ map: deck, roughness: .55 }), 0, .012, 0, scene); dk.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 4; i++) { const g = new THREE.Group(); g.rotation.y = i * Math.PI / 2; scene.add(g); const gl = box(10.8, 1, .04, new THREE.MeshStandardMaterial({ color: '#bcd8ff', transparent: true, opacity: .14, roughness: .1 }), 0, .55, 5.45, g); gl.castShadow = false; box(10.9, .05, .09, '#d9c6a2', 0, 1.07, 5.45, g); for (let k = -3; k <= 3; k++) box(.05, 1.05, .05, '#c9b591', k * 1.8, .53, 5.45, g); }
  for (const [x, z] of [[-4.4, -4.4], [4.4, -4.4], [-4.4, 4.4], [4.4, 4.4]]) { box(.9, .6, .9, '#2f3142', x, .3, z, scene); const b = mesh(new THREE.IcosahedronGeometry(.62, 2), mat('#3f6b4a', { flatShading: true }), x, 1.05, z, scene); }
  for (let i = 0; i < 9; i++) sph(.05, mat('#ffe2a8', { emissive: '#ffc566', emissiveIntensity: 4 }), -4 + i, .06, -5.15, scene, 10);
  const w = person({ top: '#26304f', bottom: '#26304f', skin: '#8a5a3c', hair: 'curly', hairCol: '#1a1110', fem: 1, tie: null, shoe: '#c23b3b', h: 1.04 }); box(.13, .3, .02, '#ffffff', 0, .4, .142, w.torso).rotation.x = -.06; for (const s of [-1, 1]) { const c = box(.06, .3, .025, '#1c2440', s * .07, .4, .146, w.torso); c.rotation.z = s * .28; } scene.add(w.g);
  const tro = new THREE.Group(), gold = mat('#ffc53d', { metalness: .75, roughness: .25, emissive: '#c97a10', emissiveIntensity: .45 }); lathe([[0, 0], [.09, 0], [.09, .04], [.025, .07], [.022, .15], [.08, .2], [.12, .3], [.125, .38], [.1, .38], [0, .24]], mat('#ffc53d', { side: 2, metalness: .75, roughness: .25, emissive: '#c97a10', emissiveIntensity: .45 }), 0, 0, 0, tro); for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(.055, .013, 8, 20), gold, s * .14, .3, 0, tro); scene.add(tro);
  // Koffer
  box(.5, .34, .14, '#6b3d24', -.62, .18, .1, scene); const kh = mesh(new THREE.TorusGeometry(.07, .015, 8, 16, Math.PI), '#d9b25e', -.62, .36, .1, scene);
  const heli = new THREE.Group(); const hb = sph(.7, '#23273a', 0, 0, 0, heli); hb.scale.set(1.5, .9, .9); const ht = cyl(.08, .2, 2.4, '#23273a', 1.9, .1, 0, heli); ht.rotation.z = -Math.PI / 2; const rot = box(4.4, .03, .16, '#8890a8', 0, .85, 0, heli); const hl = sph(.12, mat('#ff4030', { emissive: '#ff2010', emissiveIntensity: 6 }), 0, -.65, 0, heli); scene.add(heli);
  const du = dots(80, '#ffc98a', .07, 6, [9, 5, 9], { opacity: .55 }); scene.add(du);
  return { scene, high: 130, cam: (t, D) => { const k = ss(-.8, D * .82, t); const a = lerp(Math.PI * .96, Math.PI * .1, k), d = lerp(6.6, 5.9, k) - .5 * Math.sin(k * Math.PI); return { p: V(Math.sin(a) * d, lerp(2.3, 1.15, k), Math.cos(a) * d), l: V(0, lerp(1.2, 1.45, k), 0) }; }, focus: 180,
    update: t => {
      sk.material.uniforms.seed.value = t * .015; w.stand(); const up = ss(2.6, 4.2, t), b = Math.sin(t * 2) * .01; w.torso.position.y = .8 + b; w.at(0, 0, 0);
      w.arm(1, lerp(.24, .3, up), lerp(-.03, 1.0, up), lerp(.08, .1, up), V(.9, -.1, -.3)); w.arm(-1, lerp(-.21, -.21, up), lerp(.02, .02, up), .05, V(-1, 0, -.4)); w.leg(1, .13, .06, .03); w.leg(-1, -.13, .06, -.02);
      w.look(lerp(.25, .1, up) + .06 * Math.sin(t * .8), lerp(-.05, -.22, up)); w.blink(t);
      w.g.updateMatrixWorld(true); const h = w.arms[1].end.clone().applyMatrix4(w.torso.matrixWorld); tro.position.copy(h).add(V(0, .03, 0)); tro.rotation.y = t * .3;
      heli.position.set(-30 + t * 6, 9 + Math.sin(t) * .4, -34); heli.rotation.y = Math.PI; rot.rotation.y = t * 31; hl.visible = (t * 1.5 % 1) < .4;
      du.upd((b, i) => [b[0] + Math.sin(t * .4 + i), wrap(b[1] + t * .2, 5), b[2] + Math.cos(t * .3 + i)]);
    } };
}
