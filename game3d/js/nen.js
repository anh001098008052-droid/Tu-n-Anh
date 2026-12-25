/* NỀN: bộ vẽ, chất lượng, nhiễu, sương có nắng, hậu kỳ (tia nắng, quầng sáng, chỉnh màu) */
const T = THREE, V3 = T.Vector3, $ = id => document.getElementById(id), TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
let hat = 20261224; const rnd = (a = 1, b) => { hat = (hat * 1664525 + 1013904223) >>> 0; const v = hat / 4294967296; return b === undefined ? v * a : a + v * (b - a); };

/* ---- nhiễu ---- */
const PERM = (() => { const p = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = rnd(i + 1) | 0; [p[i], p[j]] = [p[j], p[i]]; } return Uint8Array.from([...p, ...p]); })();
function ns(x, y) { const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y, u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10), a = X & 255, b = Y & 255, g = (h, dx, dy) => { const k = PERM[h] & 7; return (k & 1 ? dx : -dx) * (k & 4 ? 1 : .6) + (k & 2 ? dy : -dy) * (k & 4 ? .6 : 1); }; return lerp(lerp(g(PERM[a] + b, fx, fy), g(PERM[a + 1] + b, fx - 1, fy), u), lerp(g(PERM[a] + b + 1, fx, fy - 1), g(PERM[a + 1] + b + 1, fx - 1, fy - 1), u), v); }
const fbm = (x, y, o = 5) => { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { s += a * ns(x * f, y * f); a *= .5; f *= 2.03; } return s; };
const ridge = (x, y, o = 5) => { let s = 0, a = .5, f = 1, w = 1; for (let i = 0; i < o; i++) { const n = (1 - Math.abs(ns(x * f, y * f) * 1.6)) ** 2; s += a * n * w; w = clamp(n * 1.6, 0, 1); a *= .5; f *= 2.1; } return s; };

/* ---- chất lượng: 0 nhẹ, 1 vừa, 2 đẹp ---- */
const DT = matchMedia('(pointer:coarse)').matches; const KHOA = window.HANHDONG ? 'hanhDongViet' : 'thatTinh3D'; /* bản hành động lưu riêng, không đụng hành trình cũ */
const CD = Object.assign({ muc: DT ? 1 : 2, am: 1 }, (() => { try { return JSON.parse(localStorage.getItem(KHOA + 'CD')) || {}; } catch { return {}; } })());
const MUC = [{ dpr: 1, bong: 1024, co: 7000, cay: .55, aa: 0, tia: 0, xa: 190 }, { dpr: 1.5, bong: 1536, co: 16000, cay: .85, aa: 2, tia: 1, xa: 260 }, { dpr: 2, bong: 2048, co: 34000, cay: 1, aa: 2, tia: 1, xa: 340 }, /* máy tính mạnh */ { dpr: 2, bong: 4096, co: 62000, cay: 1, aa: 4, tia: 1, xa: 520, sieu: 1 }];
const M = () => MUC[CD.muc === 2 && CD.sieu ? 3 : CD.muc];

/* ---- nắng và sương ---- hướng nắng cố định, thấp để bóng đổ dài */
const NANG = new V3(-.68, .37, -.64).normalize(), NANGA = NANG.clone(), NANGB = new V3(.27, .4, .88).normalize(); /* A: đảo, B: thung lũng */
const fv = v => v.toFixed(4);
/* bảng màu trời dùng chung cho mọi bộ đổ bóng có sương, troi.js đổi theo giờ và thời tiết. 0 hướng nắng; 1, 2, 3 chân trời lạnh, ấm, quầng nắng ở đảo; 4, 5 độ ấm và quầng nắng ở thung lũng; 6 (ướt, tuyết, hạt mưa); 7 sắc chung của trời, mây, nước; 8 (sức đèn, dải sương thấp, pha trôi); 9 đến 15 bảy ngọn đèn gần nhất; 16 (bóng mây trôi, cát phủ, màn sương che trời); 17 (độ dày hơi sương, bụi của vùng, pha trôi, cao độ chân sương); 18, 19 màu sương phía xuôi nắng và phía mặt trời */
/* sương và bụi của từng vùng (samac.js đặt): dày sát đất, loãng dần theo độ cao, có từng dải trôi. smMau là màu bụi theo góc với mặt trời: ngược nắng rực vàng, xuôi nắng xỉn nâu */
const SMK = `vec3 smMau(vec3 f){float a=dot(f,uKK[0]),b=pow(a*.5+.5,3.),c=max(a,0.);return(mix(uKK[18],uKK[19],b)+uKK[19]*vec3(1.1,1.,.75)*(pow(c,10.)*.18+pow(c,70.)*.28)*uKK[3].x*4.)*uKK[7];}
`;
const uKK = { value: new Float32Array([...NANG.toArray(), .50, .70, .80, .98, .74, .46, .26, .15, .03, 1, .72, .42, .55, .36, .14, 0, 0, 0, 1, 1, 1, ...Array(36).fill(-9999).fill(0, 0, 3).fill(0, 24)]) }, datKK = (i, a, b, c) => { const v = uKK.value; v[i * 3] = a; v[i * 3 + 1] = b; v[i * 3 + 2] = c; };
/* ánh sáng môi trường: ảnh trời sáu mặt (hdr.js chụp); uMK là (có dùng, số mức thu nhỏ, 0, 0). Để trong mảng thì bảng dùng chung không bị chép riêng */
const mtR = new T.WebGLCubeRenderTarget(64, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), uMT = { value: [mtR.texture] }, uMK = { value: new T.Vector4(0, 6, 0, 0) }; uMK.value.clone = function () { return this; };
for (const k in T.ShaderLib) if (T.ShaderLib[k].uniforms?.fogColor) Object.assign(T.ShaderLib[k].uniforms, { uKK, uMT, uMK }); T.ShaderChunk.common += '\nfloat nhamB=.80;/* độ nhám bề mặt, vật liệu nào có bản đồ nhám thì ghi lại */\n'; /* mảng số không bị chép riêng nên mọi vật liệu cùng đọc một bảng */
T.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vFogW;\n#endif';
T.ShaderChunk.fog_vertex = '#ifdef USE_FOG\nvFogW=mvPosition.xyz*mat3(viewMatrix);\n#endif';
T.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG
uniform vec3 fogColor;varying vec3 vFogW;uniform vec3 uKK[20];
${SMK}vec3 buiSM(vec3 c,vec3 r){float d=length(r);vec3 f=r/d;const float F=.026;float y=max(cameraPosition.y-uKK[17].z,-6.)*F,z=max(cameraPosition.y+r.y-uKK[17].z,-6.)*F,e=z-y,h=abs(e)>.01?(exp(-y)-exp(-z))/e:exp(-y);float t=uKK[17].y;vec2 p=cameraPosition.xz+r.xz*.72,q=vec2(dot(p,vec2(.8,.6)),dot(p,vec2(-.6,.8)));float n=sin(q.x*.013-t*.35+1.7*sin(q.y*.019+t*.05))*sin(q.y*.031+t*.11+1.2*sin(q.x*.009-t*.2)),m=sin(q.x*.041-t*.9+2.*sin(q.y*.027));return mix(c,smMau(f)*(1.+.10*n),1.-exp(-uKK[17].x*h*(max(d-14.,0.)*.0052+d*.0006)*(1.+.55*n+.18*m)));}
float daiS(vec3 r){if(uKK[8].y<.01)return 1.;vec3 p=cameraPosition+r*.6;float t=uKK[8].z,n=sin(p.x*.021+t+1.3*sin(p.z*.017-t*.7))*sin(p.z*.026+t*.6+sin(p.x*.031));return 1.+uKK[8].y*(.75*n+.9*exp(-max(p.y,0.)*.05));}
#ifdef FOG_EXP2
uniform float fogDensity;
vec3 chanTroi(vec3 e){float a=dot(normalize(e.xz+1e-5),normalize(uKK[0].xz+1e-5))*.5+.5;return mix(uKK[1],uKK[2],pow(a,4.));}
vec3 suong(vec3 c,vec3 r){float d=length(r);vec3 f=r/d;float y=cameraPosition.y+r.y,h=mix(.3,1.,exp(-max(0.,y)*.014)),k=1.-exp(-pow(d*fogDensity*daiS(r),1.4)*h);float s=pow(max(dot(f,uKK[0]),0.),5.);vec3 m=chanTroi(f);c=mix(c,m+uKK[3]*s,k);return uKK[17].x>.01?buiSM(c,r):c;}
#else
uniform float fogNear,fogFar; /* thung lũng: fogNear là độ đặc, fogFar là độ ấm về phía nắng */
vec3 chanTroi(vec3 e){return fogColor;}
vec3 suong(vec3 c,vec3 r){float d=length(r);vec3 f=r/d;float y=max(cameraPosition.y,0.)*.011,z=max(cameraPosition.y+r.y,0.)*.011,e=z-y,h=abs(e)>.01?(exp(-y)-exp(-z))/e:exp(-y),k=1.-exp(-d*(fogNear*h*daiS(r)+.00008));float s=max(dot(f,uKK[0]),0.);vec3 m=mix(fogColor,uKK[4],pow(s,2.4)*fogFar)+uKK[5]*pow(s,14.)*fogFar;return mix(c,m,min(k,.985));}
#endif
/* đèn lồng ban đêm rọi sáng quanh nó; ướt: sẫm lại; tuyết: phủ dần lên mặt ngửa. n là pháp tuyến trong hệ máy quay, kt và ku là mức nhận tuyết và nước */
void apTroi(inout vec3 c,vec3 n,float kt,float ku){if(uKK[8].x>.01){vec3 p=cameraPosition+vFogW;float s=0.;for(int i=9;i<16;i++){vec3 q=uKK[i]-p;float d=dot(q,q);s+=smoothstep(520.,60.,d)/(1.+d*.075);}c*=1.+vec3(1.,.50,.17)*s*uKK[8].x;}if(uKK[16].x>.01){vec3 p=cameraPosition+vFogW;float t=uKK[8].z*2.,n=sin(p.x*.011+t+1.7*sin(p.z*.013-t*.4))+sin(p.z*.017+t*.8+1.3*sin(p.x*.019))*.7+sin((p.x+p.z)*.041+t*2.)*.25;c*=1.-uKK[16].x*smoothstep(-.35,.75,n);}if(uKK[16].y>.01)c=mix(c,vec3(.62,.42,.20)*(.5+dot(c,vec3(.6))),uKK[16].y*(.22+.42*smoothstep(.2,.9,dot(n,viewMatrix[1].xyz))));float u=uKK[6].x*ku,t=uKK[6].y*kt;if(u+t<.004)return;float y=dot(n,viewMatrix[1].xyz);c*=mix(1.,.55,u*(.6+.4*smoothstep(-.2,.6,y)));if(t>.004){vec3 p=cameraPosition+vFogW;float w=exp(-dot(vFogW,vFogW)*.0012),q=.5+w*(.22*sin(p.x*2.3+1.7*sin(p.z*1.9))+.18*sin(p.z*3.1+1.3*sin(p.x*2.7+p.y*2.)))+.2*sin(p.x*.17+2.1*sin(p.z*.11)+p.y*.2)*sin(p.z*.23+1.6*sin(p.x*.07)),k=smoothstep(1.-t*.8,1.22-t*.62,y*.9+q*.26);c=mix(c,mix(vec3(.74,.79,.88),vec3(.88,.92,.98),q),k*min(1.,t*1.5)*.96);}}
/* lớp nước mỏng trên mặt ướt phản chiếu trời */
#if defined(LAMBERT)||defined(PHONG)
uniform samplerCube uMT[1];uniform vec4 uMK;
vec3 mtDoc(vec3 r,float l){vec3 c=min(textureLod(uMT[0],r,l).rgb,vec3(6.)),d=min(textureLod(uMT[0],normalize(vec3(r.x,.05,r.z)),5.).rgb,vec3(2.))*vec3(.30,.27,.20);return mix(d,c,smoothstep(-.22,.10,r.y));}
/* ánh trời tới từ mỗi phía một khác: phía hoàng hôn ấm, phía đối diện xanh */
vec3 mtTan(vec3 n){if(uMK.x<.5)return vec3(1.);vec3 N=n*mat3(viewMatrix);float h=length(N.xz);if(h<.02)return vec3(1.);vec3 e=vec3(N.x/h,.28,N.z/h),a=textureLod(uMT[0],normalize(e),4.6).rgb,b=textureLod(uMT[0],normalize(vec3(-e.x,.28,-e.z)),4.6).rgb;return mix(vec3(1.),2.*a/(a+b+.002),.72*h);}
/* phản chiếu theo độ nhám: trời quanh vật và nắng thẳng (GGX), dd là nắng tán xạ đã qua bóng đổ */
vec3 mtBong(vec3 n,vec3 al,vec3 dd){if(uMK.x<.5)return vec3(0.);vec3 N=n*mat3(viewMatrix),V=-normalize(vFogW),r=reflect(-V,N);float nv=clamp(dot(N,V),0.,1.),g=clamp(nhamB,.06,1.),F=.04+max(0.,(1.-g)*.9-.04)*pow(1.-nv,5.);vec3 o=mtDoc(r,g*(1.7-.7*g)*uMK.y)*F*(.06+.94*smoothstep(-.4,.4,N.y));
#ifdef LAMBERT
vec3 h=normalize(V+uKK[0]);float nh=max(dot(N,h),0.),q=g*g;q*=q;float d=nh*nh*(q-1.)+1.;o+=min(dd/(al+.05)*q/(d*d)*.25*(.04+.96*pow(1.-max(dot(V,h),0.),5.)),vec3(3.));
#endif
return o;}
#endif
vec3 bongUot(vec3 n,float k){float u=uKK[6].x*k*(1.-uKK[6].y);if(u<.01)return vec3(0.);vec3 N=n*mat3(viewMatrix),V=-normalize(vFogW),r=reflect(-V,N);float f=.035+min(.7,k*k*.4)*pow(1.-clamp(dot(N,V),0.,1.),5.);r.y=abs(r.y);return(chanTroi(r)*f*.75+uKK[7]*pow(max(dot(r,uKK[0]),0.),50.)*.5)*u;}
#endif`;
/* gợn tròn do hạt mưa rơi xuống mặt nước, dùng cho biển, sông và vũng nước */
const GONM = `vec2 gonMua(vec2 p){vec2 g=vec2(0.);for(int i=0;i<2;i++){vec2 q=p*(1.25+float(i)*.95)+float(i)*7.3,c=floor(q),f=fract(q)-.5;float h=fract(sin(dot(c,vec2(127.1,311.7)))*43758.5),t=fract(uT*1.35+h);vec2 d=f-(fract(h*vec2(17.3,31.7))-.5)*.5;float r=length(d),e=r-t*.36;g+=d/max(r,.01)*sin(e*52.)*smoothstep(.075,0.,abs(e))*(1.-t);}return g;}\n`;
T.ShaderChunk.lights_fragment_end += '\n#if defined(USE_FOG)&&(defined(LAMBERT)||defined(PHONG))\nreflectedLight.indirectDiffuse*=mtTan(normal);\n#endif\n';
T.ShaderChunk.opaque_fragment = '#if defined(USE_FOG)&&(defined(LAMBERT)||defined(PHONG))\noutgoingLight+=mtBong(normal,diffuseColor.rgb,reflectedLight.directDiffuse);\n#endif\n' + T.ShaderChunk.opaque_fragment;
T.ShaderChunk.fog_fragment = '#ifdef USE_FOG\ngl_FragColor.rgb=suong(gl_FragColor.rgb,vFogW);\n#endif';

const cv = $('cv'), R = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance', stencil: false });
R.toneMapping = T.NoToneMapping; R.outputColorSpace = T.LinearSRGBColorSpace; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.info.autoReset = false;
const scene = new T.Scene(); scene.fog = new T.FogExp2('#bcd3dd', .00135);
const cam = new T.PerspectiveCamera(58, 1, .15, 7000);
const den = new T.DirectionalLight('#ffe3b0', 3.3), troi = new T.HemisphereLight('#bcd8ff', '#7a6a48', 1.5); scene.add(den, den.target, troi);
den.castShadow = true; den.shadow.bias = -.0006; den.shadow.normalBias = .05; { const c = den.shadow.camera; c.left = c.bottom = -46; c.right = c.top = 46; c.near = 1; c.far = 260; }
const uT = { value: 0 }, uGio = { value: 1 }, uHuong = { value: new T.Vector2(.8, .6) }, uDe = { value: Array.from({ length: 10 }, () => new T.Vector4(0, 0, 1, 0)) }, uNhuom = { value: Array.from({ length: 4 }, () => new T.Vector4()) }, /* cỏ rạp: x, z, bán kính, sức ép; cỏ nhuốm: w từ 0 đến 1 là sương giá, âm là cháy sém, 1 đến 2 là đất nứt */ GIO = Object.assign(new V3(1.2, 0, .9), { s: 1, con: .5 }), /* gió chung cho tóc, áo, cây: vectơ là vận tốc (m/giây), s là sức gió (1 là gió nhẹ, 3 là giông), con là nhịp cơn giật 0 đến 1 */ CANH = { s: scene, b: 46, mo: 0 }; /* cảnh đang vẽ, nửa bề rộng vùng đổ bóng, độ nhòe chuyển động */

/* đèn đổ bóng bám theo người chơi, nhảy theo từng điểm ảnh của bản đồ bóng nên bóng không rung */
const _p = new V3(), _r = new V3(), _u = new V3(); function theoNang(p) { const s = CANH.b * 2 / den.shadow.mapSize.x; _r.crossVectors(new V3(0, 1, 0), NANG).normalize(); _u.crossVectors(NANG, _r); const a = Math.round(p.dot(_r) / s) * s, b = Math.round(p.dot(_u) / s) * s, c = p.dot(NANG); _p.set(0, 0, 0).addScaledVector(_r, a).addScaledVector(_u, b).addScaledVector(NANG, c); den.target.position.copy(_p); den.position.copy(_p).addScaledVector(NANG, 130); }

/* ---- hậu kỳ ---- */
let rtC, rtT, rtA; const hkS = new T.Scene(), hkC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), hkQ = new T.Mesh(new T.PlaneGeometry(2, 2)); hkS.add(hkQ); hkQ.frustumCulled = false;
const vsQ = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const tiaM = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { d: { value: null }, s: { value: new T.Vector3() } }, vertexShader: vsQ, fragmentShader: `uniform sampler2D d;uniform vec3 s;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5);}
void main(){vec2 e=(s.xy-v)/22.*.85;vec2 p=v+e*h(gl_FragCoord.xy);float a=0.,w=1.,t=0.;for(int i=0;i<22;i++){vec2 q=clamp(p,0.,1.);a+=step(.99999,texture2D(d,q).r)*w;t+=w;w*=.955;p+=e;}float r=length((s.xy-v)*vec2(1.5,1.));gl_FragColor=vec4(a/t*s.z*exp(-r*1.5));}` });
/* bóng khuất: chỗ hai mặt gần nhau (chân vật, nách áo, gốc cây, chân cỏ) tối đi, để vật bám vào đất. Tính ở nửa cỡ hình */
const khuatM = new T.ShaderMaterial({ defines: { SO: 10 }, depthTest: false, depthWrite: false, uniforms: { D: { value: null }, MAU: { value: null }, t: { value: new T.Vector2() }, px: { value: new T.Vector2() }, g: { value: new T.Vector2() }, nV: { value: new T.Vector4() } }, vertexShader: vsQ, fragmentShader: `uniform sampler2D D,MAU;uniform vec2 t,px,g;uniform vec4 nV;varying vec2 v;
float Z(vec2 u){float d=textureLod(D,u,0.).r;return g.x*g.y/(g.y-d*(g.y-g.x));}vec3 P(vec2 u){return vec3((u*2.-1.)*t,1.)*Z(u);}
void main(){vec3 p=P(v);if(p.z>120.){gl_FragColor=vec4(0.,0.,0.,1.);return;}vec2 X=vec2(px.x,0.),Y=vec2(0.,px.y);vec3 a=P(v+X)-p,b=p-P(v-X),c=P(v+Y)-p,d=p-P(v-Y);vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));if(dot(n,p)>0.)n=-n;
vec2 k=floor(mod(gl_FragCoord.xy,4.));float h=fract(52.98*fract(dot(k,vec2(.0671,.00584)))+dot(k,vec2(.25,.0625)));float s=0.;vec3 B=vec3(0.);for(int i=0;i<SO;i++){float f=(float(i)+h+.15)/float(SO),A=(float(i)*2.4)+h*6.283,r=f*f*1.5+.05;vec2 q=vec2(cos(A),sin(A))*r/(t*p.z)*.5;q=clamp(q,-.12,.12);vec3 w=P(v+q)-p;float l=dot(w,w);s+=max(0.,dot(n,w)-.012*p.z*.12-.015)/(l+.035)*smoothstep(3.2,.4,l);
#if SO>12
B+=min(textureLod(MAU,v+q,2.).rgb,vec3(1.6))*max(0.,dot(n,w))/(l+.12)*smoothstep(5.,.5,l);
#endif
}
float o=clamp(1.-s*1.7/float(SO),0.,1.);float x=smoothstep(50.,120.,p.z);/* bóng tiếp xúc: đi một đoạn ngắn về phía nắng trên bản đồ độ sâu, bù chỗ bản đồ bóng quá thô (chân, ngón tay, gốc cỏ, viền áo) */if(nV.w>.01&&p.z<70.){float e=dot(n,nV.xyz),R_=.22+p.z*.035,q=0.;if(e>.02){vec3 a0=p+n*(.012+p.z*.0022);for(int i=0;i<12;i++){float T=(float(i)+h+.2)/12.;vec3 w=a0+nV.xyz*R_*T;vec2 u=w.xy/(w.z*t)*.5+.5;if(any(greaterThan(abs(u-.5),vec2(.5))))break;float d=w.z-Z(u);if(d>.004+w.z*.0012&&d<.16+w.z*.012){q=1.-T*T*.8;break;}}o*=1.-q*.42*nV.w*smoothstep(.02,.18,e)*smoothstep(70.,35.,p.z);}}gl_FragColor=vec4(B/float(SO)*(1.-x),mix(o,1.,x));}` });
const cuoiM = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { c: { value: null }, r: { value: null }, A: { value: null }, ak: { value: 0 }, taa: { value: 0 }, xam: { value: 0 }, net: { value: new T.Vector4(6, 0, .15, 7000) }, k: { value: 1 }, tia: { value: new T.Color('#ffce86') }, px: { value: new T.Vector2() }, D: { value: null }, Vt: { value: null }, G: { value: null }, vk: { value: 0 }, gk: { value: 0 }, vc: { value: new T.Color() }, iVP: { value: new T.Matrix4() }, pVP: { value: new T.Matrix4() }, mb: { value: 0 }, nhu: { value: new T.Vector3(1, 1, 1) }, tp: { value: .38 }, son: { value: [0, 1, 2, 3].map(() => new T.Vector4()) }, chop: { value: 0 }, toi: { value: 0 }, sang: { value: 1 }, toc: { value: 0 }, dau: { value: 0 }, dem: { value: 0 }, uTime: uT, dp: { value: [0, 1, 2, 3].map(() => new T.Vector4(0, 0, 0, 1)) }, dm: { value: [0, 1, 2, 3].map(() => new V3()) } }, vertexShader: vsQ, fragmentShader: `uniform sampler2D c,r,D,A,Vt,G;uniform float ak,vk,gk;uniform vec3 vc;uniform float xam,taa;uniform vec4 net;uniform mat4 iVP,pVP;uniform float k,sang,toc,dau,dem,uTime,mb,tp,chop,toi;uniform vec4 son[4],dp[4];uniform vec3 tia,nhu,dm[4];uniform vec2 px;varying vec2 v;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 b(float l){vec2 e=px*exp2(l)*.6;return(textureLod(c,v+e*vec2(1.,.4),l).rgb+textureLod(c,v+e*vec2(-.4,1.),l).rgb+textureLod(c,v-e*vec2(1.,.4),l).rgb+textureLod(c,v-e*vec2(-.4,1.),l).rgb)*.25;}
void main(){vec2 m=v-.5,V=v;float sw=0.;for(int i=0;i<4;i++)if(son[i].w>0.){vec2 d=v-son[i].xy;d.x*=px.y/px.x;float r=length(d),e=(r-son[i].z)*(7.+5./(.2+son[i].z));/* mặt sóng: ép ở trước, giãn ở sau */V-=.55*d/max(r,.001)*(exp(-e*e)-.55*exp(-pow(e+1.7,2.)))*son[i].w;sw+=son[i].w;}vec4 a4=texture2D(c,V);if(sw>0.&&(a4.a<.5||texture2D(c,v).a<.5)){/* nhân vật chính luôn giữ nguyên hình */V=v;a4=texture2D(c,v);}else if(sw>0.){a4.r=texture2D(c,V+(V-v)*.12).r;a4.b=texture2D(c,V-(V-v)*.12).b;}vec3 a=a4.rgb;
if(mb>0.&&a4.a>.5){vec4 w=iVP*vec4(v*2.-1.,texture2D(D,v).r*2.-1.,1.);w/=w.w;vec4 q=pVP*w;vec2 u=(v-(q.xy/q.w*.5+.5))*mb;float l=length(u);u*=min(1.,.05/max(l,1e-5));if(l>.0006){float h=fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5,t=1.;vec3 s=a;for(int i=0;i<9;i++){vec4 g=texture2D(c,v+u*((float(i)+h)/8.-.5));float o=step(.5,g.a);s+=g.rgb*o;t+=o;}a=s/t;}}
else if(toc>.01){vec3 s=a;for(int i=1;i<7;i++)s+=texture2D(c,v-m*float(i)*.016*toc*dot(m,m)*4.).rgb;a=s/7.;}
if(net.y>.01){float d=texture2D(D,V).r,z=net.z*net.w/(net.w-d*(net.w-net.z)),q=smoothstep(net.x*2.5,net.x*14.,z)*net.y;if(q>.03){vec3 s=a;float t=1.;for(int i=0;i<14;i++){float A=float(i)*2.4,r=sqrt((float(i)+.5)/14.);vec2 p=V+vec2(cos(A),sin(A))*r*q*5.*px*max(1.,1./(px.y*1000.));float e=texture2D(D,p).r,y=net.z*net.w/(net.w-e*(net.w-net.z)),k=smoothstep(net.x*1.6,net.x*3.,y);s+=textureLod(c,p,.7).rgb*k;t+=k;}a=s/t;}}
if(ak>0.){/* mài nét: chênh lệch với bốn điểm kề, chặn trong khoảng sáng tối quanh nó nên không viền */vec3 x0=texture2D(c,V+vec2(px.x,0.)).rgb,x1=texture2D(c,V-vec2(px.x,0.)).rgb,x2=texture2D(c,V+vec2(0.,px.y)).rgb,x3=texture2D(c,V-vec2(0.,px.y)).rgb;a+=clamp((a-(x0+x1+x2+x3)*.25)*mix(.55,.80,taa),-.15*a-.01,.15*a+.01);}
if(gk>0.){vec4 g=texture2D(G,V);a=mix(a,g.rgb,g.a);}
if(ak>0.){vec2 e=px*2.;vec2 gA=floor(V/e+.5)*e;vec4 K=(texture2D(A,gA+e*vec2(1.,1.))+texture2D(A,gA+e*vec2(-1.,1.))+texture2D(A,gA+e*vec2(1.,-1.))+texture2D(A,gA+e*vec2(-1.,-1.)))*.25;float o=K.a;a+=K.rgb*a/(max(a.r,max(a.g,a.b))+.12)*.55;o=mix(o,1.,smoothstep(.9,2.,max(a.r,max(a.g,a.b))));a*=mix(vec3(1.),mix(vec3(.10,.10,.16),vec3(1.),o),ak);}
if(dot(dm[0]+dm[1]+dm[2]+dm[3],vec3(1.))>.004){float z=texture2D(D,V).r;if(z<1.){vec4 w=iVP*vec4(V*2.-1.,z*2.-1.,1.);w/=w.w;vec3 X=dFdx(w.xyz),Y=dFdy(w.xyz),N=normalize(cross(X,Y)+1e-7);for(int i=0;i<4;i++){if(dm[i].g+dm[i].r+dm[i].b<.003)continue;vec3 d=dp[i].xyz-w.xyz;float l=length(d);float t=max(0.,1.-l/dp[i].w);a+=(min(a,vec3(.8))*1.3+.010)*dm[i]*t*t*(.55+.45*max(dot(N,d/max(l,.01)),0.));}}}
vec3 g=max(b(3.)-.9,0.)*.5+max(b(4.)-.8,0.)*.55+max(b(5.)-.7,0.)*.6;a+=g*k*.4;a+=tia*texture2D(r,v).r*k*(vk>.5?.22:.5);
if(vk>.5){vec2 e=px*4.;float q=(texture2D(Vt,v+e*vec2(1.,.5)).r+texture2D(Vt,v+e*vec2(-.5,1.)).r+texture2D(Vt,v-e*vec2(1.,.5)).r+texture2D(Vt,v-e*vec2(-.5,1.)).r)*.25;a+=vc*q;}
{/* mắt quen sáng: cả hình tối thì mở ra, từng vùng râm cũng được nâng nhẹ */vec3 W=vec3(.3,.59,.11);float I=dot(textureLod(c,vec2(.5),9.).rgb,W),J=dot(textureLod(c,v,6.5).rgb,W);a*=mix(clamp(pow(.27/(I+.03),.32),.72,1.4)*clamp(pow(.27/(J+.05),.17),.84,1.3),1.,min(1.,max(dem*6.,toi)));}
if(toi>.004)a=mix(a,a*mix(vec3(.30,.31,.42),vec3(1.),smoothstep(.95,2.2,max(a.r,max(a.g,a.b)))),toi);a+=(a*1.5+vec3(.34,.3,.26))*chop*(1.-dot(m,m)*.9);a*=sang*nhu;{float M=max(a.r,max(a.g,a.b));if(M>1.)a*=(1.+(M-1.)/(1.+(M-1.)*.5))/M;/* cỏ lá bớt gắt */float x=max(0.,a.g-max(a.r,a.b));a.g-=x*.34;a.r+=x*.16;a.b+=x*.05;}a=aces(a*.88);float l=dot(a,vec3(.3,.59,.11));{float M=max(a.r,max(a.g,a.b)),m=min(a.r,min(a.g,a.b));a=mix(vec3(l),a,1.27-xam-tp*.16-.2*smoothstep(.55,1.,(M-m)/max(M,.01))*step(a.b,a.g));};a=mix(a,a*a*(3.-2.*a),tp);a=mix(a,a*vec3(1.05,1.,.93)+vec3(0.,.004,.014),.8);a=mix(a,a*vec3(.38,.5,.95),dem);
float w=dot(m,m);a*=1.-w*.62;a=mix(a,vec3(.55,.03,.02),dau*smoothstep(.12,.6,w));a=pow(max(a,0.),vec3(1./2.2));a+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2))+uTime)*43758.5)-.5)*.012;gl_FragColor=vec4(a,1.);}` });
function datCo() {
  const su = M().sieu, w = innerWidth, h = innerHeight, d = clamp(devicePixelRatio || 1, su ? 1.25 : 0, M().dpr) * (datCo.k || 1); if (khuatM.defines.SO !== (su ? 20 : 10)) { khuatM.defines.SO = su ? 20 : 10; khuatM.needsUpdate = true; } R.setPixelRatio(d); R.setSize(w, h, false); const W = Math.max(2, w * d | 0), H = Math.max(2, h * d | 0); rtC?.dispose(); rtT?.dispose(); rtC?.depthTexture?.dispose();
  rtC = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, samples: M().aa, generateMipmaps: !taaCo(), minFilter: taaCo() ? T.LinearFilter : T.LinearMipmapLinearFilter, depthTexture: new T.DepthTexture(W, H, T.UnsignedIntType) }); rtA?.dispose(); { const b = su ? 0 : 1; rtA = new T.WebGLRenderTarget(Math.max(2, W >> b), Math.max(2, H >> b), { depthBuffer: false, type: su ? T.HalfFloatType : T.UnsignedByteType }); khuatM.uniforms.px.value.set((1 + b) / W, (1 + b) / H); } rtT = new T.WebGLRenderTarget(Math.max(2, W >> 2), Math.max(2, H >> 2), { type: T.HalfFloatType, depthBuffer: false });
  coTaa(W, H); coSang(W, H); cam.aspect = w / h; cam.updateProjectionMatrix(); cuoiM.uniforms.px.value.set(1 / W, 1 / H); if (den.shadow.mapSize.x !== M().bong) { den.shadow.mapSize.set(M().bong, M().bong); den.shadow.map?.dispose(); den.shadow.map = null; }
}
const _s = new V3(), _d = new V3(), _vp = new T.Matrix4(), _vq = new T.Matrix4(), _vn = new T.Matrix4(); function ve() {
  let hinh; R.info.reset(); if (CANH.s === scene) bongXaBuoc(P.p); moiTruongBuoc(); _vn.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse.copy(cam.matrixWorld).invert()); lechCam(); { const co = rtH[0] && ve.co && ve.h; uTruocH.value = co ? ve.h.texture : null; co ? uMan.value.set(rtC.width, rtC.height) : uMan.value.set(1, 1); } R.setRenderTarget(rtC); R.clear(); R.render(CANH.s, cam); if (XAB.an.length) bongXaXong(); { const u = cuoiM.uniforms; _vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); u.iVP.value.copy(_vp).invert(); u.pVP.value.copy(ve.co ? _vq : _vn); hinh = ve.h = taaBuoc(u.iVP.value, u.pVP.value); _vq.copy(_vn); ve.co = 1; u.mb.value = BY.on ? CANH.mo : moBuoc(); u.D.value = rtC.depthTexture; } cam.getWorldDirection(_d); const nhin = _d.dot(NANG);
  _s.copy(cam.position).addScaledVector(NANG, 1000).project(cam); tiaM.uniforms.s.value.set(_s.x * .5 + .5, _s.y * .5 + .5, nhin > 0 && M().tia ? ss(0, .55, nhin) : 0); tiaM.uniforms.d.value = rtC.depthTexture; hkQ.material = tiaM; R.setRenderTarget(rtT); R.render(hkS, hkC);
  if (CD.muc > 0) { const u = khuatM.uniforms, t = 1 / cam.projectionMatrix.elements[5]; u.D.value = rtC.depthTexture; u.MAU.value = hinh.texture; u.nV.value.copy(_s.copy(NANG).transformDirection(cam.matrixWorldInverse)); u.nV.value.z *= -1; u.nV.value.w = Math.min(1, den.intensity / 2); u.t.value.set(t * cam.aspect, t); u.g.value.set(cam.near, cam.far); hkQ.material = khuatM; R.setRenderTarget(rtA); R.render(hkS, hkC); } cuoiM.uniforms.ak.value = CD.muc > 0 ? .8 : 0; cuoiM.uniforms.A.value = rtA.texture; sangBuoc(cuoiM.uniforms.iVP.value, _vp, hinh);
  cuoiM.uniforms.c.value = hinh.texture; cuoiM.uniforms.taa.value = hinh === rtC ? 0 : 1; cuoiM.uniforms.r.value = rtT.texture; hkQ.material = cuoiM; R.setRenderTarget(null); R.render(hkS, hkC); thaCam();
}

/* ---- tranh nhiễu lặp được, dùng cho đất, mây, nước ---- */
const nhieuTex = (() => { const n = 256, d = new Uint8Array(n * n * 4), L = [4, 8, 16, 32, 64], g = L.map(k => Float32Array.from({ length: k * k }, () => rnd())); const at = (i, x, y) => { const k = L[i], X = x / n * k, Y = y / n * k, a = X | 0, b = Y | 0, u = ss(0, 1, X - a), v = ss(0, 1, Y - b), G = g[i], q = (p, r) => G[(r % k) * k + p % k]; return lerp(lerp(q(a, b), q(a + 1, b), u), lerp(q(a, b + 1), q(a + 1, b + 1), u), v); };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, v = L.map((_, j) => at(j, x, y)); d[i] = (v[0] * .5 + v[1] * .25 + v[2] * .14 + v[3] * .07 + v[4] * .04) * 255; d[i + 1] = (v[2] * .4 + v[3] * .35 + v[4] * .25) * 255; d[i + 2] = (v[1] * .4 + v[3] * .3 + v[4] * .3) * 255; d[i + 3] = rnd(256); }
  const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; })();
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const cTex = (c, s = 1) => { const t = new T.CanvasTexture(c); t.colorSpace = s ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = 4; return t; };
