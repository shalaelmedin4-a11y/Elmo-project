import { THREE, V, ss, clamp, lerp, mesh } from './lib.js';
export function ll(lat, lon, r = 1) { const p = (90 - lat) * Math.PI / 180, t = (lon + 180) * Math.PI / 180; return V(-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t)); }
const NOISE = `float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float r=0.,q=.5;for(int i=0;i<5;i++){r+=q*n3(p);p=p*2.03+7.1;q*=.5;}return r;}`;
export async function makeEarth(places) {
  const L = new THREE.TextureLoader(), load = async (f, srgb) => { const t = await L.loadAsync('assets/' + f); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; return t; };
  const [day, night, topo, clouds, water, stars] = await Promise.all([load('day.jpg', 1), load('night.jpg', 1), load('topo.png'), load('clouds.jpg'), load('water.jpg'), load('stars.png', 1)]);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 9 / 16, .01, 4000);
  const U = { day: { value: day }, night: { value: night }, topo: { value: topo }, clouds: { value: clouds }, water: { value: water }, sun: { value: V(1, 0, 0) }, t: { value: 0 }, eye: { value: V(0, 0, 3) } };
  const vs = 'varying vec2 u;varying vec3 p;void main(){u=uv;p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}';
  const globe = new THREE.Mesh(new THREE.SphereGeometry(1, 160, 100), new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: `varying vec2 u;varying vec3 p;uniform sampler2D day,night,topo,clouds,water;uniform vec3 sun,eye;uniform float t;${NOISE}
  void main(){vec3 n=normalize(p),v=normalize(eye-p);float dist=length(eye-p);
   vec3 T=normalize(cross(vec3(0,1,0),n)),B=cross(n,T);float e=1./2048.;
   float hx=texture2D(topo,u+vec2(e,0)).r-texture2D(topo,u-vec2(e,0)).r,hy=texture2D(topo,u+vec2(0,2.*e)).r-texture2D(topo,u-vec2(0,2.*e)).r;
   vec3 nb=normalize(n-3.2*(T*hx+B*hy));
   float w=texture2D(water,u).r;vec3 c=texture2D(day,u).rgb;
   float near=1.-smoothstep(.25,1.1,dist);float fine=fb(p*90.);float fine2=fb(p*260.);
   c*=1.+near*(1.-w)*((fine-.48)*.9+(fine2-.48)*.6);c=pow(c,vec3(.88))*1.25;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.18);
   float d=dot(n,sun),db=dot(nb,sun);float lit=smoothstep(-.06,.32,d)*clamp(.35+.9*db,0.,1.4);
   vec2 cu=u+vec2(t*.0007,0.);float cl=texture2D(clouds,cu).r;cl=smoothstep(.12,.95,cl*(.72+.6*fb(p*22.+t*.02)));
   float cs=texture2D(clouds,cu+vec2(.0022,.0012)).r;cl*=1.-.55*near;
   vec3 col=c*lit*(1.-.35*smoothstep(.2,.9,cs));
   vec3 hv=normalize(v+sun);col+=w*pow(max(dot(n,hv),0.),90.)*vec3(1.,.85,.6)*.22*lit+w*vec3(.01,.03,.07)*lit;
   vec3 ni=texture2D(night,u).rgb;col+=pow(ni,vec3(1.6))*vec3(1.6,1.15,.7)*3.*(1.-smoothstep(-.15,.12,d))+ni*vec3(.02,.03,.06);
   col=mix(col,vec3(1.,.98,.95)*(lit*1.08+.012),cl*.88);
   col+=vec3(1.,.42,.15)*.10*smoothstep(.11,.0,abs(d-.04))*(.15+cl);
   float fr=pow(1.-max(dot(n,v),0.),3.2);col+=vec3(.25,.55,1.)*fr*1.15*smoothstep(-.2,.35,d);
   gl_FragColor=vec4(col,1.);}` })); scene.add(globe);
  const atm = new THREE.Mesh(new THREE.SphereGeometry(1.16, 96, 64), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide, vertexShader: vs, fragmentShader: `varying vec3 p;uniform vec3 sun,eye;void main(){vec3 r=normalize(p-eye);float b=length(cross(eye,r));vec3 c=normalize(eye+r*dot(-eye,r));float k=exp(-(max(b,1.)-1.)*24.)*step(.99,b);float d=smoothstep(-.35,.5,dot(c,sun));gl_FragColor=vec4((vec3(.2,.5,1.)*1.1+vec3(1.,.4,.15)*.7*smoothstep(.45,.0,abs(dot(c,sun)-.02)))*k*d,1.);}` })); scene.add(atm);
  stars.wrapS = stars.wrapT = THREE.RepeatWrapping;
  const sm = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { k: { value: 1 }, mw: { value: .5 }, bn: { value: V(.5, .78, .12) } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform float k,mw;uniform vec3 bn;${NOISE}
   float st(vec3 n,float s,float th){vec3 g=floor(n*s),f=fract(n*s)-.5;float r=h(g);vec3 o=(vec3(h(g+1.),h(g+2.),h(g+4.))-.5)*.5;return smoothstep(th,1.,r)*smoothstep(.22,.0,length(f-o))*(.5+2.5*pow(h(g+3.),4.));}
   void main(){vec3 n=normalize(d);float b=exp(-pow(dot(n,normalize(bn))*3.4,2.));float w=fb(n*4.+2.),w2=fb(n*11.+w*2.);
   vec3 c=vec3(1.,.94,.86)*(st(n,110.,.982)*2.+st(n,210.,.97-.05*b)*1.5+st(n,380.,.96-.12*b)*.8);
   c+=mw*b*(w*w*vec3(.34,.30,.52)+pow(w2,3.)*vec3(.9,.55,.4)*1.1)*(1.-.75*smoothstep(.5,.66,fb(n*7.-3.))*b);c+=vec3(.004,.006,.014);gl_FragColor=vec4(c*k,1.);}` });
  const starS = new THREE.Mesh(new THREE.SphereGeometry(2500, 48, 32), sm); scene.add(starS);
  // Orte + goldene Spur
  const pins = places.map(p => { const g = new THREE.Group(); g.position.copy(ll(p.lat, p.lon, 1.004)); g.lookAt(0, 0, 0);
    const b = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.9, .6), transparent: true, depthWrite: false }), b2 = b.clone(); const c = new THREE.Mesh(new THREE.CircleGeometry(.011, 24), b), r = new THREE.Mesh(new THREE.RingGeometry(.017, .0205, 40), b2); b.side = b2.side = 2; g.add(c, r); g.c = c; g.r = r; scene.add(g); return g; });
  const arcs = places.slice(1).map((p, i) => { const a = ll(places[i].lat, places[i].lon).normalize(), b = ll(p.lat, p.lon).normalize(), ang = a.angleTo(b), pts = []; const ax = a.clone().cross(b).normalize();
    for (let k = 0; k <= 80; k++) { const q = a.clone().applyAxisAngle(ax, ang * k / 80); pts.push(q.multiplyScalar(1.004 + Math.sin(Math.PI * k / 80) * ang * .075)); }
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, .0028, 6); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.35, .45), transparent: true, opacity: .9 })); m.n = geo.index.count; scene.add(m); return m; });
  return { scene, cam, U, sm, starS, pins, arcs, dirs: places.map(p => ll(p.lat, p.lon).normalize()) };
}
