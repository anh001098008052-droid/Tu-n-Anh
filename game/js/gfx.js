/* NỀN TẢNG ĐỒ HỌA: renderer, vật liệu tô bóng, bầu trời, hậu kỳ, hạt sáng. */
const T3 = THREE, V3 = T3.Vector3, S = 1 / 40; // 40 đơn vị game = 1 đơn vị 3D
const G = { q: 2, time: 0, shake: 0, flash: 0 };
const uTime = { value: 0 };
const col = (h, k = 1) => new T3.Color(h).multiplyScalar(k);

/* ---------- Dựng khối: gộp nhiều hình thành một lưới có màu theo đỉnh ---------- */
const _m = new T3.Matrix4(), _q = new T3.Quaternion(), _e = new T3.Euler();
class Mold {
  constructor() { this.g = []; }
  add(geo, c, p = [0, 0, 0], r = [0, 0, 0], s = 1, glow = 1, c2) {
    geo = geo.index ? geo.toNonIndexed() : geo.clone();
    s = typeof s === 'number' ? [s, s, s] : s;
    _m.compose(new V3(...p), _q.setFromEuler(_e.set(...r)), new V3(...s));
    const pos = geo.attributes.position, n = pos.count, a = new Float32Array(n * 3), A = col(c, glow), B = c2 ? col(c2, glow) : A, t = new T3.Color();
    geo.computeBoundingBox(); const { min, max } = geo.boundingBox;
    for (let i = 0; i < n; i++) { t.copy(A); if (c2) t.lerp(B, (pos.getY(i) - min.y) / (max.y - min.y || 1)); a[i * 3] = t.r; a[i * 3 + 1] = t.g; a[i * 3 + 2] = t.b; }
    geo.setAttribute('color', new T3.BufferAttribute(a, 3)); geo.deleteAttribute('uv'); geo.applyMatrix4(_m);
    this.g.push(geo); return this;
  }
  merge() { const g = T3.mergeGeometries(this.g); this.g.forEach(x => x.dispose()); this.g = []; return g; }
}
const cacheG = {}, memo = (k, f) => cacheG[k] || (cacheG[k] = f());
const sph = (d = 14) => memo('s' + d, () => new T3.SphereGeometry(1, d, Math.max(6, d * .7 | 0)));
const cap = (r, l, d = 10) => memo(`c${r},${l},${d}`, () => new T3.CapsuleGeometry(r, l, 4, d));
const cyl = (a, b, h, d = 12) => memo(`y${a},${b},${h},${d}`, () => new T3.CylinderGeometry(a, b, h, d));
const box = (x, y, z, r = .04) => memo(`b${x},${y},${z},${r}`, () => new T3.RoundedBoxGeometry(x, y, z, 2, r));
const tor = (R, r, d = 18, arc = TAU) => memo(`t${R},${r},${d},${arc}`, () => new T3.TorusGeometry(R, r, 8, d, arc));
const lathe = (pts, d = 14) => memo('l' + pts + d, () => new T3.LatheGeometry(pts.map(p => new T3.Vector2(...p)), d));
/* gai/sợi tóc cong: gốc ở 0, ngọn cong về +z */
const spike = (r, h, bend = 0, d = 8, flat = 1) => memo(`k${r},${h},${bend},${d},${flat}`, () => {
  const g = new T3.SphereGeometry(1, d, 9), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = (p.getY(i) + 1) / 2, w = r * Math.sin(Math.min(1, v * 2.4 + .35) * Math.PI / 2) * (1 - v ** 1.6), l = Math.hypot(p.getX(i), p.getZ(i)) || 1; p.setXYZ(i, p.getX(i) / l * w, v * h, p.getZ(i) / l * w * flat + bend * v * v); }
  g.computeVertexNormals(); return g;
});
const rock = (seed = 1, d = 1) => memo(`r${seed},${d}`, () => {
  const g = new T3.IcosahedronGeometry(1, d), p = g.attributes.position, R = rng(seed), m = {};
  for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(2)).join(), f = m[k] || (m[k] = .75 + R() * .4); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f); }
  g.computeVertexNormals(); return g;
});

/* ---------- Vật liệu ---------- */
const ramp = (() => { const d = new Uint8Array([105, 105, 150, 215, 255, 255, 255, 255]), t = new T3.DataTexture(d, 8, 1, T3.RedFormat); t.minFilter = t.magFilter = T3.LinearFilter; t.needsUpdate = true; return t; })();
function toonMat(rim = '#ffffff') {
  const m = new T3.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
  m.u = { uFlash: { value: 0 }, uRim: { value: col(rim) }, uRimK: { value: .32 }, uTint: { value: new T3.Color(1, 1, 1) } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.u);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFlash,uRimK;uniform vec3 uRim,uTint;')
      .replace('#include <opaque_fragment>', `float rm=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);rm=smoothstep(.25,.6,rm);
        outgoingLight=outgoingLight*uTint+uRim*rm*uRimK*(.45+.55*max(0.,normal.y));outgoingLight=mix(outgoingLight,vec3(1.25),uFlash);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'toon'; return m;
}
const lineMat = new T3.ShaderMaterial({
  side: T3.BackSide, uniforms: { w: { value: .017 }, c: { value: col('#1a0f2b') } },
  vertexShader: 'uniform float w;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);p.xyz+=n*w*(1.+max(0.,-p.z-14.)*.03);gl_Position=projectionMatrix*p;}',
  fragmentShader: 'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}',
});
const envMat = new T3.MeshLambertMaterial({ vertexColors: true });
const flatMat = new T3.MeshLambertMaterial({ vertexColors: true, flatShading: true });
/* vật liệu có gió: đung đưa theo độ cao */
const windMat = (() => { const m = new T3.MeshLambertMaterial({ vertexColors: true, side: T3.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.uTime = uTime; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', `vec3 transformed=position;
  #ifdef USE_INSTANCING
  vec3 ip=instanceMatrix[3].xyz;
  #else
  vec3 ip=vec3(0.);
  #endif
  float wv=sin(uTime*1.7+ip.x*.6+ip.z*.4)+.5*sin(uTime*3.9+ip.x*1.7);transformed.x+=wv*.05*position.y*position.y/(1.+position.y*.6);`); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);'); }; return m; })();
const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}`;
/* năng lượng: mode 0 = quả cầu, 1 = luồng, 2 = hào quang, 3 = vòng sóng, 4 = vệt chém */
function energyMat(c, mode, k = 2) {
  return new T3.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneMinusSrcAlphaFactor, side: mode === 0 ? T3.FrontSide : T3.DoubleSide,
    uniforms: { uTime, c: { value: col(c) }, k: { value: k }, a: { value: 1 }, mode: { value: mode } },
    vertexShader: 'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader: `uniform float uTime,k,a;uniform vec3 c;uniform int mode;varying vec2 u;varying vec3 n,v;${NOISE}
    void main(){float f=abs(dot(n,v)),z=0.;vec3 q=c;
    if(mode==0){float t=fbm(u*vec2(9.,5.)+uTime*1.6);z=pow(f,2.)*1.3+pow(1.-f,2.)*.7+t*.5;q=mix(c,vec3(1.),smoothstep(.72,1.,f)*.65);}
    else if(mode==1){float t=vn(vec2(u.x*12.,u.y*7.-uTime*16.));z=pow(f,1.5)*(.75+t*.6)*smoothstep(0.,.03,u.y);q=mix(c,vec3(1.),smoothstep(.8,1.,f)*.5);}
    else if(mode==2){float t=fbm(vec2(u.x*14.,u.y*3.5-uTime*3.2));z=smoothstep(.32+u.y*.45,.75+u.y*.3,t+.25)*(1.-u.y)*pow(1.-f,.8)*1.5;}
    else if(mode==3){z=smoothstep(0.,.75,u.y)*smoothstep(1.,.85,u.y);}
    else{z=smoothstep(0.,.9,u.x)*smoothstep(0.,.5,u.y)*smoothstep(1.,.7,u.y);q=mix(c,vec3(1.),smoothstep(.6,1.,u.x));}
    float w=clamp(z*a,0.,1.);gl_FragColor=vec4(q*(.45+k*.36)*w,w*.82);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,
  });
}

/* ---------- Renderer và hậu kỳ ---------- */
const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(34, 1, .5, 420);
let R3, composer, bloom, grade, rtLight, hemi, fxLight, sky;
function initGfx(cv) {
  R3 = new T3.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  R3.toneMapping = T3.ACESFilmicToneMapping; R3.toneMappingExposure = 1.12;
  R3.shadowMap.enabled = true; R3.shadowMap.type = T3.PCFSoftShadowMap;
  rtLight = new T3.DirectionalLight('#fff', 2.6); rtLight.castShadow = true; rtLight.shadow.mapSize.set(2048, 2048);
  Object.assign(rtLight.shadow.camera, { left: -17, right: 17, top: 14, bottom: -8, near: 1, far: 70 }); rtLight.shadow.bias = -.0006; rtLight.shadow.normalBias = .04;
  hemi = new T3.HemisphereLight('#fff', '#888', 1.5); fxLight = new T3.PointLight('#fff', 0, 14, 1.4);
  scene.add(rtLight, rtLight.target, hemi, fxLight); scene.fog = new T3.Fog('#fff', 22, 130);
  sky = new T3.Mesh(new T3.SphereGeometry(300, 32, 20), new T3.ShaderMaterial({
    side: T3.BackSide, depthWrite: false, depthTest: false, fog: false,
    uniforms: { uTime, a: { value: col('#fff') }, b: { value: col('#fff') }, c: { value: col('#fff') }, sc: { value: col('#fff') }, sd: { value: new V3(.35, .3, -1).normalize() }, dark: { value: 0 }, sun: { value: 1 }, storm: { value: 0 } },
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float uTime,dark,sun,storm;uniform vec3 a,b,c,sc,sd;varying vec3 d;${NOISE}
    void main(){vec3 n=normalize(d);float y=n.y;vec3 q=mix(c,b,smoothstep(-.03,.11,y));q=mix(q,a,smoothstep(.08,.36,y));
    float s=max(0.,dot(n,sd));q+=sc*sun*(pow(s,900.)*6.+pow(s,60.)*.45+pow(s,8.)*.18);
    vec2 p=n.xz/(abs(y)+.22);float m=fbm(p*1.3+vec2(uTime*.012,0.)),e=fbm(p*1.3+vec2(uTime*.012,0.)+sd.xy*.12);
    float cl=smoothstep(.5,.78,m)*smoothstep(-.02,.12,y);
    q=mix(q,mix(b*.8,mix(vec3(1.)+sc*.25,c*1.15,dark),clamp(.6+(m-e)*5.,0.,1.)),cl*.85*(1.-dark*.75));
    if(dark>.02){float neb=fbm(p*.9-uTime*.01);q+=dark*c*smoothstep(.45,.85,neb)*.45*smoothstep(-.05,.3,y);
      vec2 g=n.xy/(abs(n.z)+.3)*46.;vec2 i=floor(g);float r=h21(i);vec2 o=fract(g)-.5-(vec2(h21(i+3.),h21(i+7.))-.5)*.6;q+=dark*vec3(1.,.95,1.)*step(.86,r)*smoothstep(.13,0.,length(o))*(1.2+.8*sin(uTime*2.+r*90.))*smoothstep(0.,.25,y);}
    float st=fbm(p*1.6+vec2(uTime*.12,uTime*.05));q=mix(q,mix(vec3(.02,.02,.07),vec3(.2,.12,.34),st),storm*.93);
    q+=storm*vec3(.5,.7,1.)*step(.985,vn(vec2(uTime*3.,1.)))*st*1.4;
    gl_FragColor=vec4(q,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`,
  }));
  sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
  const rt = new T3.WebGLRenderTarget(4, 4, { type: T3.HalfFloatType, samples: 4 });
  composer = new T3.EffectComposer(R3, rt); composer.addPass(new T3.RenderPass(scene, cam));
  bloom = new T3.UnrealBloomPass(new T3.Vector2(256, 256), .34, .5, 1.1); composer.addPass(bloom); composer.addPass(new T3.OutputPass());
  grade = new T3.ShaderPass({
    uniforms: { tDiffuse: { value: null }, flash: { value: 0 }, hurt: { value: 0 }, ab: { value: 0 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D tDiffuse;uniform float flash,hurt,ab;varying vec2 u;void main(){vec2 d=u-.5;float r=dot(d,d);
    vec3 q=texture2D(tDiffuse,u).rgb;if(ab>.001){q.r=texture2D(tDiffuse,u-d*ab*r).r;q.b=texture2D(tDiffuse,u+d*ab*r).b;}
    float l=dot(q,vec3(.3,.59,.11));q=mix(vec3(l),q,1.14);q=mix(q,q*q*(3.-2.*q),.22);q*=1.-r*.55;q=mix(q,vec3(.75,.05,.1),hurt*r*1.5);q=mix(q,vec3(1.),flash);gl_FragColor=vec4(q,1.);}`,
  }); composer.addPass(grade);
}
/* q: 0 thấp, 1 vừa, 2 cao */
function setQuality(q) {
  G.q = q; const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, [1, 1.4, 2][q]);
  R3.setPixelRatio(pr); R3.setSize(w, h, false); composer.setPixelRatio(pr); composer.setSize(w, h);
  bloom.resolution.set(w / 2, h / 2); rtLight.castShadow = q > 0; const ms = q > 1 ? 2048 : 1024;
  if (rtLight.shadow.mapSize.x !== ms) { rtLight.shadow.mapSize.set(ms, ms); rtLight.shadow.map?.dispose(); rtLight.shadow.map = null; }
  cam.aspect = w / h; cam.updateProjectionMatrix();
}
function setSky(th) {
  const u = sky.material.uniforms; u.a.value.set(th.sky[0]); u.b.value.set(th.sky[1]); u.c.value.set(th.sky[2]); u.dark.value = th.dark ? 1 : 0;
  u.sc.value.set(th.sun || th.moon || th.sky[2]); u.sun.value = th.sun ? 1 : th.moon ? .7 : .25; u.storm.value = 0;
  scene.fog.color.set(th.sky[2]).lerp(col(th.sky[1]), th.dark ? .8 : .72); scene.fog.near = th.dark ? 22 : 30; scene.fog.far = th.dark ? 105 : 185;
  rtLight.color.set(th.sun || th.moon || '#ffffff').lerp(col('#fff'), .4); rtLight.intensity = th.dark ? 1.9 : 2.7;
  hemi.color.set(th.sky[0]).lerp(col('#fff'), .55); hemi.groundColor.set(th.gnd[1]).lerp(col(th.sky[2]), .3); hemi.intensity = th.dark ? 1.9 : 1.7;
}
function drawFrame() { if (G.q === 0) R3.render(scene, cam); else composer.render(); }

/* ---------- Hạt sáng ---------- */
const PN = 1400, PT = { i: 0, d: new Array(PN) };
const pGeo = new T3.BufferGeometry(), pPos = new Float32Array(PN * 3), pCol = new Float32Array(PN * 4), pSz = new Float32Array(PN);
pGeo.setAttribute('position', new T3.BufferAttribute(pPos, 3)); pGeo.setAttribute('c', new T3.BufferAttribute(pCol, 4)); pGeo.setAttribute('s', new T3.BufferAttribute(pSz, 1));
const pMat = new T3.ShaderMaterial({
  transparent: true, depthWrite: false, blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneMinusSrcAlphaFactor, uniforms: { h: { value: 800 } },
  vertexShader: 'attribute vec4 c;attribute float s;varying vec4 q;uniform float h;void main(){q=c;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=s*h/-p.z;gl_Position=projectionMatrix*p;}',
  fragmentShader: 'varying vec4 q;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,r);a*=a;gl_FragColor=vec4(q.rgb*a*(1.+step(q.a,.5)*smoothstep(.5,0.,r)),a*q.a);}',
});
const points = new T3.Points(pGeo, pMat); points.frustumCulled = false; points.renderOrder = 5; scene.add(points);
/* tọa độ game. o: vx,vy,vz,life,size,c,g(trọng lực),drag,solid,z */
function part(x, y, o) { PT.d[PT.i] = { x: x * S, y: y * S, z: o.z || 0, vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, l: o.life || .5, L: o.life || .5, s: o.size || .2, c: o.col || (o.col = col(o.c || '#fff', o.k ?? 2)), g: o.g || 0, dr: o.drag || 0, so: o.solid || 0, sw: o.sway || 0 }; PT.i = (PT.i + 1) % PN; }
function burst(x, y, c, n = 12, sp = 4, o = {}) { n = Math.ceil(n * [.4, .7, 1][G.q]); const k = col(c, o.k ?? 2.2); for (let i = 0; i < n; i++) { const a = rnd(TAU), v = sp * rnd(.3, 1); part(x, y, { z: rnd(-.2, .4), vx: Math.cos(a) * v, vy: Math.sin(a) * v + (o.up || 0), vz: rnd(-1, 1) * sp * .4, life: rnd(.25, .6) * (o.life || 1), size: rnd(.1, .3) * (o.size || 1), col: k, g: o.g ?? 6, drag: 2.5, solid: o.solid }); } }
function stepParts(dt) {
  for (let i = 0; i < PN; i++) {
    const p = PT.d[i]; if (!p) continue; p.l -= dt; if (p.l <= 0) { PT.d[i] = null; pSz[i] = 0; continue; }
    const k = 1 - p.dr * dt; p.vx *= k; p.vy = p.vy * k - p.g * dt; p.vz *= k; p.x += (p.vx + (p.sw ? Math.sin(G.time * 2 + i) * p.sw : 0)) * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    const a = Math.min(1, p.l / p.L * 2) * Math.min(1, (p.L - p.l) * 12); pPos.set([p.x, p.y, p.z], i * 3); pCol.set([p.c.r * a, p.c.g * a, p.c.b * a, p.so * a], i * 4); pSz[i] = p.s * (p.so ? 1 : .5 + .5 * a);
  }
  for (const k of ['position', 'c', 's']) pGeo.attributes[k].needsUpdate = true;
}
