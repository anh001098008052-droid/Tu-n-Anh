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
const sph = (d = 14) => memo('s' + d, () => new T3.SphereGeometry(1, Math.ceil(d * 1.6), Math.max(8, d * 1.1 | 0)));
const cap = (r, l, d = 10) => memo(`c${r},${l},${d}`, () => new T3.CapsuleGeometry(r, l, d > 7 ? 5 : 3, d > 7 ? Math.ceil(d * 1.5) : d));
const cyl = (a, b, h, d = 12) => memo(`y${a},${b},${h},${d}`, () => new T3.CylinderGeometry(a, b, h, d >= 8 ? Math.ceil(d * 1.7) : d));
const box = (x, y, z, r = .04) => memo(`b${x},${y},${z},${r}`, () => new T3.RoundedBoxGeometry(x, y, z, 2, r));
const tor = (R, r, d = 18, arc = TAU) => memo(`t${R},${r},${d},${arc}`, () => new T3.TorusGeometry(R, r, 10, Math.ceil(d * 1.6), arc));
const lathe = (pts, d = 14) => memo('l' + pts + d, () => new T3.LatheGeometry(new T3.SplineCurve(pts.map(p => new T3.Vector2(...p))).getPoints(pts.length * 3).map(p => (p.x = Math.max(0, p.x), p)), Math.ceil(d * 1.8)));
/* gai/sợi tóc cong: gốc ở 0, ngọn cong về +z */
const spike = (r, h, bend = 0, d = 8, flat = 1) => memo(`k${r},${h},${bend},${d},${flat}`, () => {
  const g = new T3.SphereGeometry(1, Math.ceil(d * 1.6), 13), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = (p.getY(i) + 1) / 2, w = r * Math.sin(Math.min(1, v * 2.4 + .35) * Math.PI / 2) * (1 - v ** 1.6), l = Math.hypot(p.getX(i), p.getZ(i)) || 1; p.setXYZ(i, p.getX(i) / l * w, v * h, p.getZ(i) / l * w * flat + bend * v * v); }
  g.computeVertexNormals(); return g;
});
/* pháp tuyến mịn cho lưới không chỉ mục: cộng pháp tuyến các mặt chung đỉnh */
function smoothN(g) { const p = g.attributes.position, m = {}, key = i => `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`, a = new V3(), b = new V3(), c = new V3(); for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); b.cross(c); for (let k = 0; k < 3; k++) { const q = key(i + k); (m[q] || (m[q] = new V3())).add(b); } } const n = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { a.copy(m[key(i)]).normalize(); n.set([a.x, a.y, a.z], i * 3); } g.setAttribute('normal', new T3.BufferAttribute(n, 3)); return g; }
/* khối tròn mềm: k = độ gồ ghề, f = số múi */
const blob = (seed, d, k, f) => memo(`r${seed},${d},${k}`, () => { const g = new T3.IcosahedronGeometry(1, d), p = g.attributes.position, R = rng(seed), o = [0, 1, 2, 3, 4, 5].map(() => R() * 6.3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 1 - k * .5 + k * (.5 * Math.sin(x * f + o[0]) * Math.cos(y * f + o[1]) + .5 * Math.sin(z * f + o[2]) * Math.cos(x * f * .8 + o[3]) + .35 * Math.sin(y * f * 1.7 + o[4]) * Math.sin(z * f * 1.6 + o[5])); p.setXYZ(i, x * q, y * q, z * q); } return smoothN(g); });
const rock = (seed = 1) => blob(seed, 2, .22, 2.1), leafy = seed => blob(seed, 3, .1, 4.4);

/* ---------- Vật liệu ---------- */
const ramp = (() => { const d = new Uint8Array([118, 126, 150, 188, 224, 246, 255, 255]), t = new T3.DataTexture(d, 8, 1, T3.RedFormat); t.minFilter = t.magFilter = T3.LinearFilter; t.needsUpdate = true; return t; })();
function toonMat(rim = '#ffffff') {
  const m = new T3.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
  m.u = { uFlash: { value: 0 }, uRim: { value: col(rim) }, uRimK: { value: .32 }, uTint: { value: new T3.Color(1, 1, 1) } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.u);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFlash,uRimK;uniform vec3 uRim,uTint;')
      .replace('#include <opaque_fragment>', `float rm=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);rm=smoothstep(.12,.8,rm);
        outgoingLight=outgoingLight*uTint+uRim*rm*uRimK*(.45+.55*max(0.,normal.y));outgoingLight=mix(outgoingLight,vec3(1.25),uFlash);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'toon'; return m;
}
const lineMat = new T3.ShaderMaterial({
  side: T3.BackSide, uniforms: { w: { value: .0105 }, c: { value: col('#1a0f2b') } },
  vertexShader: 'uniform float w;attribute vec3 color;varying vec3 vc;void main(){vc=color;vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);p.xyz+=n*w*(1.+max(0.,-p.z-14.)*.03);gl_Position=projectionMatrix*p;}',
  fragmentShader: 'uniform vec3 c;varying vec3 vc;void main(){gl_FragColor=vec4(mix(c,vc*vc*.32,.62),1.);\n#include <colorspace_fragment>\n}',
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
float LN(float d,float w){return smoothstep(w,0.,abs(d));}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}`;
/* năng lượng: 0 quả cầu, 1 luồng, 2 hào quang, 3 vòng mảnh, 4 vệt chém, 5 vòng phép, 6 sóng nổ, 7 lóe sao, 8 nứt đất, 9 lửa, 10 khiên lục giác, 11 vệt đuôi */
/* làm màu năng lượng đậm lại để không bị bạc khi phát sáng; màu nóng giữ sắc cam. W trong shader là lõi nóng ngả theo màu chính, không trắng bệch */
function deep(c) { const m = Math.max(c.r, c.g, c.b) || 1, l = Math.min(c.r, c.g, c.b) / m; if (l > .97) return c; c.r = m * (c.r / m) ** 2.1; c.g = m * (c.g / m) ** (c.r === m && c.g > c.b ? 1.3 : 1.9); c.b = m * (c.b / m) ** 2.1; return c; }
function energyMat(c, mode, k = 2) {
  return new T3.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneMinusSrcAlphaFactor, side: mode === 0 ? T3.FrontSide : T3.DoubleSide,
    uniforms: { uTime, c: { value: deep(col(c)) }, k: { value: k }, a: { value: 1 }, mode: { value: mode } },
    vertexShader: 'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader: `uniform float uTime,k,a;uniform vec3 c;uniform int mode;varying vec2 u;varying vec3 n,v;${NOISE}
    void main(){float f=abs(dot(n,v)),z=0.;vec3 q=c,W=pow(max(c/max(max(c.r,max(c.g,c.b)),.001),.0005),vec3(.09));
    vec2 p=u*2.-1.;float r=length(p),g=atan(p.y,p.x);
    if(mode==0){float t=fbm(u*vec2(9.,5.)+uTime*1.6);z=pow(f,2.)*1.3+pow(1.-f,2.)*.7+t*.5;q=mix(c,W,smoothstep(.72,1.,f)*.65);}
    else if(mode==1){float t=fbm(vec2(u.x*10.,u.y*6.-uTime*9.)),s=smoothstep(.55,.8,vn(vec2(u.x*24.,u.y*3.-uTime*15.)));z=(pow(f,1.4)*(.55+t*.95)+s*.4*f)*smoothstep(0.,.03,u.y);q=mix(c,W,smoothstep(.75,1.,f)*.45+s*.3);}
    else if(mode==2){float t=fbm(vec2(u.x*14.,u.y*3.5-uTime*3.2));z=smoothstep(.32+u.y*.45,.75+u.y*.3,t+.25)*(1.-u.y)*pow(1.-f,.8)*1.5;}
    else if(mode==3){z=smoothstep(0.,.75,u.y)*smoothstep(1.,.85,u.y);}
    else if(mode==4){float t=fbm(vec2(u.x*5.-uTime*5.,u.y*13.)),e=smoothstep(.68,.92,u.y)*smoothstep(1.,.95,u.y);z=smoothstep(0.,.95,u.x)*smoothstep(1.,.9,u.x)*(smoothstep(0.,.45,u.y)*smoothstep(1.,.9,u.y)*(.25+t*1.1)+e*1.2);z*=smoothstep(1.-a*1.3,1.4-a*1.3,t+u.x*.6);q=mix(c,W,e*.85);}
    else if(mode==5){float o=g+uTime*.7,e=g-uTime*.45;z=LN(r-.95,.028)+LN(r-.865,.014)+LN(r-.55,.018);z+=step(.55,fract(o*7.639))*step(.89,r)*step(r,.925)*.9;
      float k1=e*2.865;vec2 h=vec2(fract(k1),(r-.6)/.2);if(h.y>0.&&h.y<1.&&h.x>.18&&h.x<.82)z+=step(.52,h21(floor(h*vec2(4.,4.))+floor(k1)*7.3))*.75;
      float cs=cos(uTime*.6),sn=sin(uTime*.6);vec2 m=mat2(cs,-sn,sn,cs)*p;float d1=max(m.y*-1.,max(dot(m,vec2(.866,.5)),dot(m,vec2(-.866,.5)))),d2=max(m.y,max(dot(m,vec2(.866,-.5)),dot(m,vec2(-.866,-.5))));
      z+=(LN(d1-.27,.016)+LN(d2-.27,.016))*step(r,.55)+max(0.,1.-r)*.16;z*=step(r,1.);q=mix(c,W,clamp(z-.8,0.,.5));}
    else if(mode==6){float t=fbm(p/max(r,.01)*2.6+r*2.-uTime*2.);z=(smoothstep(.72,.9,r)+.12*smoothstep(.2,.8,r))*smoothstep(1.,.92,r)*smoothstep(1.-a*1.2,1.35-a*1.2,t+.5)*1.5;q=mix(c,W,smoothstep(.84,.92,r)*.6);}
    else if(mode==7){float t=pow(abs(cos(g*2.)),50.)+.65*pow(abs(cos(g*3.+.7)),36.)+.4*pow(abs(cos(g*5.+2.)),24.);z=(t*pow(max(0.,1.-r),1.3)*1.5+pow(max(0.,1.-r*1.6),3.)*2.2)*step(r,1.);q=mix(c,W,smoothstep(.45,0.,r)*.8);}
    else if(mode==8){float t=abs(vn(p*3.4+5.)-.5)+abs(vn(p*8.+1.)-.5)*.45;z=smoothstep(.13,.02,t*(.7+r*.9))*smoothstep(1.,.25,r)*1.6+exp(-r*r*7.)*.35*a;q=mix(c,W,smoothstep(.05,0.,t)*.5);}
    else if(mode==9){float t=fbm(u*vec2(10.,6.)+vec2(0.,-uTime*2.4)),e=t+f*.42;z=smoothstep(1.02-a*.85,1.3-a*.85,e+.32)*1.35;z*=.35+.65*smoothstep(1.,.3,f)+.3*t;q=mix(c*.55,mix(c*1.25,vec3(1.,.95,.75),smoothstep(.7,1.05,e)),smoothstep(.4,.8,e));}
    else if(mode==10){vec2 h=u*vec2(26.,15.),s=vec2(1.,1.732),x=mod(h,s)-s*.5,y=mod(h-s*.5,s)-s*.5;x=abs(dot(x,x)<dot(y,y)?x:y);float e=smoothstep(.38,.49,max(dot(x,normalize(s)),x.x));z=pow(1.-f,2.2)*1.2+e*(.18+.5*pow(.5+.5*sin(uTime*3.+u.y*16.),4.));}
    else if(mode==12){z=.3+pow(1.-f,1.6)*.9;}
    else{z=u.x*smoothstep(0.,.45,u.y)*smoothstep(1.,.55,u.y)*1.5;q=mix(c,W,smoothstep(.55,1.,u.x)*smoothstep(.3,.5,u.y)*smoothstep(.7,.5,u.y)*.7);}
    float w=clamp(z*a,0.,1.);gl_FragColor=vec4(q*(.45+k*.36)*w,w*.82);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,
  });
}

/* ---------- Renderer và hậu kỳ ---------- */
const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(34, 1, .5, 420);
let R3, composer, bloom, grade, rtLight, hemi, fxLight, sky;
function initGfx(cv) {
  R3 = new T3.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  R3.toneMapping = T3.NeutralToneMapping; R3.toneMappingExposure = 1.0;
  R3.shadowMap.enabled = true; R3.shadowMap.type = T3.PCFSoftShadowMap;
  rtLight = new T3.DirectionalLight('#fff', 2.6); rtLight.castShadow = true; rtLight.shadow.mapSize.set(2048, 2048);
  Object.assign(rtLight.shadow.camera, { left: -17, right: 17, top: 14, bottom: -8, near: 1, far: 70 }); rtLight.shadow.bias = -.0006; rtLight.shadow.normalBias = .04;
  hemi = new T3.HemisphereLight('#fff', '#888', 1.5); fxLight = new T3.PointLight('#fff', 0, 14, 1.4);
  scene.add(rtLight, rtLight.target, hemi, fxLight); scene.fog = new T3.Fog('#fff', 22, 130);
  sky = new T3.Mesh(new T3.SphereGeometry(300, 32, 20), new T3.ShaderMaterial({
    side: T3.BackSide, depthWrite: false, fog: false,
    uniforms: { uTime, a: { value: col('#fff') }, b: { value: col('#fff') }, c: { value: col('#fff') }, sc: { value: col('#fff') }, sd: { value: new V3(.35, .3, -1).normalize() }, dark: { value: 0 }, sun: { value: 1 }, storm: { value: 0 } },
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',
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
  sky.renderOrder = 20; sky.frustumCulled = false; scene.add(sky);
  const rt = new T3.WebGLRenderTarget(4, 4, { type: T3.HalfFloatType, samples: Math.min(4, R3.capabilities.maxSamples) });
  composer = new T3.EffectComposer(R3, rt); composer.addPass(new T3.RenderPass(scene, cam));
  bloom = new T3.UnrealBloomPass(new T3.Vector2(256, 256), .34, .5, 1.1); composer.addPass(bloom); composer.addPass(new T3.OutputPass());
  grade = new T3.ShaderPass({
    uniforms: { tDiffuse: { value: null }, px: { value: new T3.Vector2(.001, .001) }, cas: { value: .5 }, flash: { value: 0 }, hurt: { value: 0 }, ab: { value: 0 }, focus: { value: 0 }, asp: { value: 1 }, dw: { value: new T3.Vector4(0, 0, .1, 0) }, br: { value: 1 }, sh: { value: [new T3.Vector4(0, 0, 0, 0), new T3.Vector4(0, 0, 0, 0)] } },
    vertexShader: 'varying vec2 u0;void main(){u0=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D tDiffuse;uniform vec2 px;uniform float cas,flash,hurt,ab,focus,asp,br;uniform vec4 sh[2],dw;varying vec2 u0;float hh(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}void main(){vec2 u=u0;for(int i=0;i<2;i++)if(sh[i].w>.0005){vec2 e=(u0-sh[i].xy)*vec2(asp,1.);float l=length(e)+1e-4,w=(l-sh[i].z)/.045;u-=e/l*exp(-w*w)*sh[i].w;}if(dw.w>.01){vec2 e=(u0-dw.xy)*vec2(asp,1.);float l=length(e),k=max(0.,1.-l/dw.z);k*=k*dw.w;u+=vec2(-e.y,e.x)*k*.55+e*k*.35*sin(l*90.);}vec2 d=u-.5;float r=dot(d,d);
    vec3 q=texture2D(tDiffuse,u).rgb;
    /* làm nét theo tương phản tại chỗ: vùng đã gắt thì ít đụng tới nên không sinh viền trắng */
    if(cas>.01){vec3 n=texture2D(tDiffuse,u+vec2(0.,px.y)).rgb,s=texture2D(tDiffuse,u-vec2(0.,px.y)).rgb,e=texture2D(tDiffuse,u+vec2(px.x,0.)).rgb,w=texture2D(tDiffuse,u-vec2(px.x,0.)).rgb,mn=min(q,min(min(n,s),min(e,w))),mx=max(q,max(max(n,s),max(e,w))),k=sqrt(clamp(min(mn,1.-mx)/max(mx,1e-3),0.,1.))*(-.19*cas);q=clamp((q+(n+s+e+w)*k)/(1.+4.*k),0.,1.);}
    if(ab>.001){q.r=texture2D(tDiffuse,u-d*ab*r).r;q.b=texture2D(tDiffuse,u+d*ab*r).b;}
    float l=dot(q,vec3(.3,.59,.11));float sa=max(q.r,max(q.g,q.b))-min(q.r,min(q.g,q.b));q=mix(vec3(l),q,1.06-sa*.24);q=mix(q,q*q*(3.-2.*q),.12);q*=1.-r*.2;q=mix(q,vec3(.75,.05,.1),hurt*r*1.5);q=mix(q,mix(vec3(l),q,.7)*(.62-r*.9),focus*smoothstep(.02,.3,r+.06));q=pow(max(q,0.),vec3(1./br))*mix(1.,br,.35);q=mix(q,vec3(1.),flash);q+=(hh(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(q,1.);}`,
  }); composer.addPass(grade);
}
/* q: 0 thấp, 1 vừa, 2 cao */
/* ĐỘ NÉT THẬT. Mức đồ họa quyết định vẽ bao nhiêu phần điểm ảnh gốc của màn hình: Thấp 75%, Vừa 90%, Cao 100%, Siêu 100% trở lên, Siêu+ 150%.
   RS là phần tự chỉnh khi máy nặng. pxCap giữ tổng số điểm ảnh trong sức bộ nhớ; không bao giờ tụt dưới mức sàn vì sẽ nhòe. */
const DPR = () => clamp(devicePixelRatio || 1, 1, 4), TOUCH = matchMedia('(pointer:coarse)').matches;
const QPR = [n => .75 * Math.min(n, 2), n => .9 * Math.min(n, 2.4), n => Math.min(n, 2.75), n => n, n => n * 1.5], QUP = [1, 1, 1.25, 1.5, 1], QLO = [.75, 1, 1, 1.25, 1.5];
const pxCap = () => { const m = Math.min(TOUCH ? 5.5e6 : 14.8e6, 1e12), L = R3 ? R3.capabilities.maxTextureSize : 4096, w = innerWidth, h = innerHeight; return Math.min(Math.sqrt(m / (w * h)), L / Math.max(w, h)); };
let RS = 1; const QN = () => G.u ? 2 + G.u : G.q, basePR = () => Math.min(QPR[QN()](DPR()), pxCap()), maxRS = () => Math.max(1, Math.min(DPR() < 1.6 ? QUP[QN()] : 1, pxCap() / basePR())), minRS = () => Math.min(1, Math.max(.55, Math.min(QLO[QN()], DPR() * .75) / basePR()));
function setScale(s) { RS = clamp(s, minRS(), maxRS()); const w = innerWidth, h = innerHeight, pr = basePR() * RS; R3.setPixelRatio(pr); R3.setSize(w, h, false); composer.setPixelRatio(pr); composer.setSize(w, h); grade.uniforms.asp.value = w / h; grade.uniforms.px.value.set(1 / Math.floor(w * pr), 1 / Math.floor(h * pr)); grade.uniforms.cas.value = OPT.net === 0 ? 0 : clamp(.62 - (pr / DPR() - .9) * .5, .3, .8) * (OPT.net === 2 ? 1.35 : 1); }
function setQuality(q) {
  G.q = q; const w = innerWidth, h = innerHeight; setScale(RS); rtLight.castShadow = q > 0 && !ART.on; const ms = q > 1 ? 2048 : 1024;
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
/* giữ sẵn chương trình shader của hiệu ứng để không phải biên dịch giữa trận */
let keepers = null, keepN = 0;
function warm() { if (!keepers) { keepers = new T3.Group(); const g = new T3.PlaneGeometry(.001, .001), add = m => { const o = new T3.Mesh(g, m); o.frustumCulled = false; keepers.add(o); return o; }; add(energyMat('#000000', 7, 0)); add(energyMat('#000000', 0, 0)); add(new T3.MeshBasicMaterial({ color: '#000' })); add(envMat); add(toonMat('#ffffff')); add(lineMat); } scene.add(keepers); keepN = 3; }
function drawFrame() { if (keepN > 0) { keepers.position.copy(cam.position).add(new V3(0, 0, -8)); if (--keepN === 0) scene.remove(keepers); } if (ART.on) stepBack(); if (G.q === 0) R3.render(scene, cam); else composer.render(); }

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
function burst(x, y, c, n = 12, sp = 4, o = {}) { n = Math.ceil(n * (G.hat ?? 1)); const k = col(c, o.k ?? 2.2); for (let i = 0; i < n; i++) { const a = rnd(TAU), v = sp * rnd(.3, 1); part(x, y, { z: rnd(-.2, .4), vx: Math.cos(a) * v, vy: Math.sin(a) * v + (o.up || 0), vz: rnd(-1, 1) * sp * .4, life: rnd(.25, .6) * (o.life || 1), size: rnd(.1, .3) * (o.size || 1), col: k, g: o.g ?? 6, drag: 2.5, solid: o.solid }); } }
function stepParts(dt) {
  for (let i = 0; i < PN; i++) {
    const p = PT.d[i]; if (!p) continue; p.l -= dt; if (p.l <= 0) { PT.d[i] = null; pSz[i] = 0; continue; }
    const k = 1 - p.dr * dt; p.vx *= k; p.vy = p.vy * k - p.g * dt; p.vz *= k; p.x += (p.vx + (p.sw ? Math.sin(G.time * 2 + i) * p.sw : 0)) * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    const a = Math.min(1, p.l / p.L * 2) * Math.min(1, (p.L - p.l) * 12); pPos.set([p.x, p.y, p.z], i * 3); pCol.set([p.c.r * a, p.c.g * a, p.c.b * a, p.so * a], i * 4); pSz[i] = p.s * (p.so ? 1 : .5 + .5 * a);
  }
  for (const k of ['position', 'c', 's']) pGeo.attributes[k].needsUpdate = true;
}
