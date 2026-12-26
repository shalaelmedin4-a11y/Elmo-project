import { THREE, V, clamp, lerp, ss, easeOut } from './lib.js';
import { makeEarth } from './earth.js';
import { china, nyc } from './scenes1.js';
import { bagdad, greece, egypt, hill } from './scenes2.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
const PL = { china: [35.6, 117], nyc: [40.75, -74], bagdad: [33.3, 44.4], greece: [36.4, 25.4], egypt: [29.98, 31.1] }, names = Object.keys(PL);
const CARD = { china: ['Konfuzius', 'China · 551–479 v. Chr.'], nyc: ['Ayn Rand', 'New York · 1905–1982'], bagdad: ['Al-Ghazali', 'Bagdad · 1058–1111'], greece: ['Aristoteles', 'Griechenland · 384–322 v. Chr.'], egypt: ['Ramses II.', 'Ägypten · 13. Jh. v. Chr.'] };
const HILL = [50.5, 10];
window.init = async (W, H, T) => {
  await Promise.all(['Hiero', 'Bebas', 'Corm'].map(f => document.fonts.load(`40px ${f}`, f === 'Hiero' ? '𓇳' : 'A')));
  const R = new THREE.WebGLRenderer({ preserveDrawingBuffer: true, antialias: false }); R.setPixelRatio(1); R.setSize(W, H); document.body.prepend(R.domElement);
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.LinearSRGBColorSpace;
  const E = await makeEarth(names.map(n => ({ lat: PL[n][0], lon: PL[n][1] })));
  const S = { china: china(), nyc: nyc(), bagdad: bagdad(), greece: greece(), egypt: egypt(), hill: hill() }; for (const s of Object.values(S)) s.camera = new THREE.PerspectiveCamera(42, W / H, .1, 2000);
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }); const comp = new EffectComposer(R, rt); const rp = new RenderPass(E.scene, E.cam); comp.addPass(rp); const bl = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .38, .6, .95); comp.addPass(bl);
  const fin = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, cl: { value: 0 }, z: { value: 1 }, cc: { value: new THREE.Color('#fff') }, bk: { value: 0 }, expo: { value: 1 }, top: { value: 0 }, ar: { value: H / W } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u;uniform sampler2D tDiffuse;uniform float t,cl,z,bk,ar,expo,top;uniform vec3 cc;
   float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float r=0.,a=.5;for(int i=0;i<6;i++){r+=a*n(p);p=p*2.03+3.1;a*=.5;}return r;}
   vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
   void main(){vec2 q=(u-.5)*vec2(1.,ar);vec3 c=texture2D(tDiffuse,u).rgb;
   if(cl>0.){float a=0.;vec3 s=vec3(0.);for(int i=0;i<3;i++){float k=fract(z+float(i)/3.);vec2 p=q*mix(3.2,.7,k)+float(i)*7.3+floor(z+float(i)/3.)*3.7;float d=fb(p+fb(p*1.7)*.5);float w=smoothstep(0.,.3,k)*smoothstep(1.,.7,k);float e=smoothstep(.75-cl*.62,1.02-cl*.62,d+.1*length(q))*w;float sh=.62+.5*smoothstep(.3,.75,fb(p*1.5+.35));s=mix(s,cc*sh,e);a=max(a,e);}float full=smoothstep(.8,1.,cl);s=mix(s,cc*(.5+.62*smoothstep(.3,.7,fb(q*2.4+fb(q*3.)*.8+z))),full*(1.-a*.3));a=mix(a,1.,full);;c=mix(c,s,a);}
   c*=mix(1.,.62,top*smoothstep(.72,.95,u.y));c*=expo;c=aces(c*.92);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);c=mix(c,c*c*(3.-2.*c),.22);
   c*=1.-.42*smoothstep(.45,1.12,length(q*vec2(1.15,.95)));c+=(h(u*vec2(1080.,1920.)+fract(t)*91.)-.5)*.022;c*=1.-bk;gl_FragColor=vec4(c,1.);}` }); comp.addPass(fin); const F = fin.uniforms;
  const dir = n => E.dirs[names.indexOf(n)]; const phi = (a, b, k) => { const ang = a.angleTo(b); if (ang < 1e-4) return a.clone(); const ax = a.clone().cross(b).normalize(); return a.clone().applyAxisAngle(ax, ang * k); };
  const hdir = (() => { const p = (90 - HILL[0]) * Math.PI / 180, t = (HILL[1] + 180) * Math.PI / 180; return V(-Math.sin(p) * Math.cos(t), Math.cos(p), Math.sin(p) * Math.sin(t)); })(); const DD = n => n === 'hill' ? hdir : dir(n);
  { const e = DD('egypt'), sd = V(0, 1, 0).cross(e).normalize(), u2 = e.clone().cross(sd); E.sm.uniforms.bn.value.copy(sd).multiplyScalar(.62).addScaledVector(u2, .78); } const segs = T.segs, cloudCol = { china: '#ffe3cf', nyc: '#c79ab8', bagdad: '#fff0d8', greece: '#ffd9cc', egypt: '#fff0d6', hill: '#4a5a92' };
  const sub = document.getElementById('sub'), card = document.getElementById('card'), ttl = document.getElementById('ttl');
  const earth = (d, dist, o = {}) => { // Blick auf Richtung d
    const up = V(0, 1, 0); const side = up.clone().cross(d).normalize(), u2 = d.clone().cross(side).normalize(); E.cam.position.copy(d).multiplyScalar(dist).addScaledVector(u2, (o.lift || 0)).addScaledVector(side, o.sx || 0); E.cam.up.copy(u2); E.cam.lookAt(d.clone().multiplyScalar(o.aim ?? 0).addScaledVector(u2, o.ty || 0)); E.cam.rotateZ(o.roll || 0); E.cam.updateMatrixWorld();
    const s = o.sun || [-.62, .42, .75]; E.U.sun.value.copy(side).multiplyScalar(s[0]).addScaledVector(u2, s[1]).addScaledVector(d, s[2]).normalize(); E.U.eye.value.copy(E.cam.position); E.starS.position.copy(E.cam.position); };
  const sc = (id, t, seg) => { const s = S[id], D = seg.end - seg.start, tt = t - seg.start; s.update(tt, D); const c = s.cam(tt, D); let h = 0; if (tt < 0) h = 1 - easeOut(1 + tt / 1.35 * 1); h = tt < 0 ? Math.pow(clamp(-tt / 1.45), 2.2) : 0; if (t > seg.end && id !== 'hill') h = Math.pow(clamp((t - seg.end) / 1.25), 2.4);
    const A = c.l.clone().add(V(c.p.x * .5, s.high, 14)); const cam = s.camera; cam.position.copy(c.p).lerp(A, h); if (h > 0) cam.position.y = lerp(c.p.y, A.y, h); const l = c.l.clone(); l.y = lerp(l.y, 0, h); cam.up.set(0, 1, 0); cam.lookAt(l); cam.rotateZ(h * .5); if (s.scene.fog) { s.fd = s.fd || s.scene.fog.density; s.scene.fog.density = s.fd * (1 - .8 * ss(0, .3, h)); } rp.scene = s.scene; rp.camera = cam; bl.strength = .22; };
  window.frame = (t) => {
    F.t.value = t; F.bk.value = 0; F.top.value = 0; F.cl.value = 0; F.expo.value = 1; F.z.value = t * .6; E.U.t.value = t; bl.strength = .42; let i = segs.findIndex((s, j) => t < (segs[j + 1]?.fly ?? 1e9)); const g = segs[i], prev = segs[i - 1];
    const vis = names.map((n, j) => { const s = segs.find(q => q.id === n); return ss(s.fly + (s.start - s.fly) * .45, s.fly + (s.start - s.fly) * .68, t); });
    E.pins.forEach((p, j) => { p.visible = vis[j] > 0; p.scale.setScalar(.4 + .6 * vis[j]); p.c.material.opacity = vis[j]; const q = (t * .9 + j * .3) % 1; p.r.scale.setScalar(.7 + q * 1.6); p.r.material.opacity = vis[j] * (1 - q); });
    E.arcs.forEach((a, j) => { const s = segs.find(q => q.id === names[j + 1]), k = ss(s.fly + (s.start - s.fly) * .3, s.fly + (s.start - s.fly) * .66, t); a.visible = k > 0; a.material.opacity = .9 * (1 - (g.id === 'hill' ? ss(g.fly + 1.3, g.fly + 2.1, t) : 0)); a.geometry.setDrawRange(0, Math.floor(a.n * k / 36) * 36); });
    const space = segs.find(s => s.id === 'space'); E.sm.uniforms.k.value = 1; E.sm.uniforms.mw.value = .55;
    if (g.id === 'intro') { const k = t / g.end; const d = V(0, 0, 1).applyAxisAngle(V(0, 1, 0), 1.2 - t * .16).add(V(0, .22, 0)).normalize(); const kk = ss(0, 1, k); rp.scene = E.scene; rp.camera = E.cam; earth(d, lerp(2.15, 3.3, kk), { ty: lerp(.62, 0, kk), sun: [lerp(-.9, -.68, kk), .4, lerp(-.12, .6, kk)], roll: lerp(.28, 0, kk) }); }
    else {
      const u = clamp((t - g.fly) / (g.start - g.fly)), X = 1.25 / (g.start - g.fly), Y = 1 - 1.45 / (g.start - g.fly); const fromEarth = g.id === 'china', toSpace = g.id === 'space';
      if (t < g.start && !fromEarth && !(prev.id === 'space') && u < X) { sc(prev.id, t, prev); const k = u / X; F.cl.value = ss(.35, .98, k); F.z.value = -k * .9 + 5; F.cc.value.set(cloudCol[prev.id]); }
      else if (t < g.start && !toSpace && u > Y) { sc(g.id, t, g); const k = (u - Y) / (1 - Y); F.cl.value = 1 - ss(.02, .62, k); F.z.value = k * .9; F.cc.value.set(cloudCol[g.id]); }
      else if (t >= g.start && !toSpace) { sc(g.id, t, g); if (g.id === 'hill') F.bk.value = ss(g.end - .45, g.end - .02, t); }
      else { rp.scene = E.scene; rp.camera = E.cam; const nyS = [-.85, .3, .35], dS = [-.62, .42, .75];
        if (toSpace) { const x0 = g.fly + 1.25, k = clamp((t - x0) / (g.end - x0)); const d0 = DD('egypt'), rot = d0.clone().applyAxisAngle(V(0, 1, 0), -.0 - (t - x0) * .05); const L2 = T.lines.find(l => l.text.includes('gar keinen')); const q = ss(L2.a - 1.0, g.end - 1, t); const a = ss(0, 2.6, t - x0); const dist = lerp(1.24, 3.4, a) + 70 * Math.pow(q, 2.2); earth(rot, dist, { sun: dS, ty: 0, roll: q * .5 }); E.sm.uniforms.mw.value = lerp(.55, .8, q); F.cl.value = 1 - ss(0, .7, t - x0); F.cc.value.set(cloudCol.egypt); F.z.value = 6 - (t - x0) * .4; }
        else { const x0 = fromEarth || prev.id === 'space' ? 0 : X, k = clamp((u - x0) / (Y - x0)), ke = k * k * (3 - 2 * k); let from, dist; const to = DD(g.id);
          if (fromEarth) { from = V(0, 0, 1).applyAxisAngle(V(0, 1, 0), 1.2 - segs[0].end * .16).add(V(0, .22, 0)).normalize(); dist = lerp(3.3, 1.2, Math.pow(ss(.15, 1, k) * .5 + .5 * k, 1.6)); const q = ss(0, .8, k); earth(phi(from, to, q), dist, { sun: [lerp(-.68, dS[0], k), .4, lerp(.6, dS[2], k)] }); }
          else if (prev.id === 'space') { const x = (prev.end - prev.fly - 1.25) * .05; from = DD('egypt').clone().applyAxisAngle(V(0, 1, 0), -x); dist = lerp(73.4, 0, 0); const lg = lerp(Math.log(72.4), Math.log(.2), Math.pow(k, .92)); dist = 1 + Math.exp(lg); const q = ss(.2, .9, k); const nS = [-.9, .25, -.12]; earth(phi(from, to, q), dist, { roll: .5 * (1 - q), sun: dS.map((v, j) => lerp(v, nS[j], q)) }); E.sm.uniforms.mw.value = lerp(.8, .55, k); }
          else { from = DD(prev.id); const ang = from.angleTo(to); const top = lerp(2.5, 3.2, clamp(ang / 1.6)); dist = 1.2 + (top - 1.2) * Math.pow(Math.sin(Math.PI * k), .85); const q = ss(.12, .88, k); const sA = prev.id === 'nyc' ? nyS : dS, sB = g.id === 'nyc' ? nyS : dS; earth(phi(from, to, q), dist, { sun: sA.map((v, j) => lerp(v, sB[j], q)), roll: .12 * Math.sin(Math.PI * 2 * k) }); }
          const tt = t - g.fly; if (x0 > 0) { const o = tt - 1.25; if (o < .5) { F.cl.value = 1 - ss(0, .5, o); F.cc.value.set(cloudCol[prev.id]); F.z.value = 6 - o * .5; } } const r = (Y - u) * (g.start - g.fly); if (r < .42) { F.cl.value = 1 - ss(0, .42, r); F.cc.value.set(cloudCol[g.id]); F.z.value = 8 - r * .8; } } }
    }
    // Text
    const first = T.lines[0], last = T.lines[T.lines.length - 1]; let w = null, wi = -1; for (let j = 0; j < T.words.length; j++) if (t >= T.words[j][1] - .02) wi = j; if (wi >= 0) { const nx = T.words[wi + 1]; w = T.words[wi]; if (t > Math.min(w[2] + .35, nx ? nx[1] : 1e9)) w = null; }
    const big = t < first.b + .25 ? first : t >= last.a - .1 ? last : null; if (big) w = null;
    ttl.style.opacity = 0; if (big) { const words = big === first ? ['Was ist der', 'Sinn des Lebens?'] : ['Welchen Sinn gibst du', 'deinem Leben?']; const k = big === first ? 1 - ss(first.b, first.b + .25, t) : ss(last.a - .1, last.a + .5, t); ttl.innerHTML = `<span>${words[0]}</span><b>${words[1]}</b>`; ttl.style.opacity = k; ttl.style.transform = `scale(${big === first ? 1 + t * .012 : 1.04 - .04 * k})`; ttl.className = big === first ? 'a' : 'z'; }
    if (w) { sub.textContent = w[0].replace(/[.,]/g, '').toUpperCase(); const k = easeOut((t - w[1] + .02) / .12); sub.style.opacity = .3 + .7 * k; sub.style.transform = `translate(-50%,-50%) scaleX(${1.12 - .12 * k})`; } else sub.style.opacity = 0;
    const c = CARD[g.id]; card.style.opacity = 0; if (c) { const ln = T.lines.filter(l => l.seg === g.id)[1]; const k = ss(ln.a - .1, ln.a + .5, t) * (1 - ss(g.end - .35, g.end, t)); card.innerHTML = `<b>${c[0]}</b><i style="width:${k * 220}px"></i><span>${c[1]}</span>`; card.style.opacity = k; F.top.value = k; card.style.transform = `translateY(${(1 - k) * 18}px)`; }
    comp.render();
  };
};
