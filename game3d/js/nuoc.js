/* TRỜI, BIỂN, HỒ, THÁC, MÂY */
const mauTroi = { dinh: new T.Color('#1c5fc6'), chan: new T.Color('#f3d9b0'), may: new T.Color('#fff6e8'), bong: new T.Color('#93a6c0') };
const CHAN = 'uniform vec3 uKK[20];\n' + T.ShaderChunk.fog_pars_fragment.match(/vec3 chanTroi[^\n]*/)[0] + '\n' + SMK;
/* troi.js điều khiển: mây dày thêm, độ rõ của mặt trời, chớp ở xa (hướng, độ sáng), đêm */
const uMayT = { value: 0 }, uSang = { value: 1 }, uSet = { value: new T.Vector4(0, 1, 0, 0) }, uDem = { value: 0 }, SAOT = `uniform float uMay,uSang;uniform vec4 uSet;
vec3 saoTroi(vec3 e,vec3 t){vec3 c=vec3(0.);for(int k=0;k<2;k++){vec3 p=e*(k<1?78.:150.),i=floor(p);float z=fract(sin(dot(i,vec3(12.99,78.23,37.72)))*43758.5),y=fract(z*917.3);vec3 f=fract(p)-.5-(vec3(y,fract(y*31.),fract(y*77.))-.5)*.5;c+=mix(vec3(.75,.85,1.2),vec3(1.2,1.,.75),fract(y*13.))*step(k<1?.958:.925,z)*smoothstep(k<1?.17:.2,0.,length(f))*(k<1?3.4*(.35+y):1.15)*(.7+.3*sin(uT*(1.+y*2.)+y*60.));}
float g=dot(e,normalize(vec3(.62,.30,-.52))),b=exp(-g*g*13.),n=texture2D(nh,e.xy*.55+e.z*.4).r,m=texture2D(nh,e.zy*1.3+e.x*.9).g;c+=mix(vec3(.10,.13,.25),vec3(.30,.22,.24),n)*b*smoothstep(.25,.75,n*.6+m*.5)*1.15*(1.-smoothstep(.5,.62,m)*exp(-g*g*70.)*.75);
float a=dot(e,t);vec2 q=vec2(dot(e,normalize(cross(t,vec3(0.,1.,0.)))),e.y-t.y)*26.;c*=1.-smoothstep(.9988,.99935,a);c+=vec3(1.,.96,.86)*smoothstep(.99925,.99938,a)*(1.05-.5*smoothstep(.42,.62,texture2D(nh,q*.16+.2).r))*1.7+vec3(.35,.42,.62)*(pow(max(a,0.),600.)*.5+pow(max(a,0.),40.)*.22);return c;}
`;
const troiM = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, uniforms: { nh: { value: nhieuTex }, uT, d: { value: mauTroi.dinh }, c: { value: mauTroi.chan }, m: { value: mauTroi.may }, b: { value: mauTroi.bong }, n: { value: NANG }, uKK, uMay: uMayT, uSang, uSet, dem: { value: 0 } }, vertexShader: 'varying vec3 r;void main(){r=position;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position.z=gl_Position.w;}', fragmentShader: `${CHAN}uniform sampler2D nh;uniform float uT,dem;uniform vec3 d,c,m,b,n;varying vec3 r;
${SAOT}float f(vec2 p){return texture2D(nh,p).r*.62+texture2D(nh,p*3.1+.3).r*.26+texture2D(nh,p*9.3).g*.12;}
void main(){vec3 e=normalize(r);float h=max(e.y,0.),s=max(dot(e,n),0.);vec3 H=chanTroi(e);vec3 a=mix(H,d,1.-exp(-h*3.4));a=mix(a,vec3(1.1,.78,.44),pow(s,5.)*.5*uSang);
vec2 p=e.xz/(h+.12)*.11+vec2(uT*.0011,uT*.0004);float k=f(p),g=f(p+n.xz*.035),q=smoothstep(.54-uMay,.72-uMay*.8,k)*smoothstep(.03-uMay*.1,.24-uMay*.35,h);vec3 w=mix(m*1.12,b,clamp((g-.52+uMay*.6)*2.2,0.,.85+uMay*.2));w+=m*pow(s,9.)*.9*(1.-q*.5)*uSang;{/* tầng cao: mây tơ mảnh trôi chậm */vec2 z=mat2(.8,.6,-.6,.8)*(e.xz/(h+.28)*.06+vec2(uT*.0005,0.))*vec2(1.,3.4);float t=smoothstep(.50,.80,f(z))*smoothstep(.10,.38,h)*.34;a=mix(a,m*1.05+m*pow(s,7.)*.5*uSang,t);}a=mix(a,w,q*.9);
if(uMay>.03){/* tầng thấp: mây dày, đáy sẫm, trôi nhanh khi trời xấu */vec2 z=e.xz/(h+.07)*.05+vec2(uT*.0031,uT*.0012);float t=f(z*1.3),g2=f(z*1.3+n.xz*.03),k2=smoothstep(.60-uMay*.8,.76-uMay*.7,t)*smoothstep(0.,.1,h)*smoothstep(.03,.16,uMay);a=mix(a,mix(m*.92,b*mix(.9,.62,smoothstep(.1,.34,uMay)),clamp((g2-.42)*3.2,0.,1.)),k2*.88);q=max(q,k2);}
a+=vec3(1.,.78,.45)*(smoothstep(.99935,.9997,s)*14.+pow(s,350.)*2.2+pow(s,24.)*.28)*(1.-q*.75)*uSang;
if(dem>.01)a+=saoTroi(e,n)*dem*(1.-min(1.,q*1.25))*smoothstep(-.02,.2,e.y);a=mix(a,H,uKK[16].z*(1.-.5*h));a+=vec3(.62,.70,1.)*uSet.w*(.12+q*.9)*(.12+pow(max(dot(e,uSet.xyz),0.),7.));
if(uKK[17].x>.01){float y=max(e.y,.015),o=uKK[17].x*exp(-max(cameraPosition.y-uKK[17].z,0.)*.026)*(.30/y+.95*min(1.,uKK[17].x)),g2=texture2D(nh,vec2(atan(e.x,e.z)*.9-uT*.004,e.y*1.6)).r;a=mix(a,smMau(e)*(.94+.14*g2),1.-exp(-o*(.7+.6*g2)));a+=vec3(4.6,3.9,2.7)*smoothstep(.99925,.99945,s)*exp(-o*.16)*uSang*uKK[7]*step(-.01,e.y);}
gl_FragColor=vec4(a,1.);}` });
const troiDom = new T.Mesh(new T.SphereGeometry(1, 32, 20), troiM); troiDom.frustumCulled = false; troiDom.renderOrder = -10; scene.add(troiDom);

const nuocM = (muc, bien) => new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: { fogColor: { value: new T.Color() }, fogDensity: { value: 0 }, fogNear: { value: 0 }, fogFar: { value: 0 }, nh: { value: nhieuTex }, da: { value: datTex }, uT, y: { value: muc }, d: { value: mauTroi.dinh }, c: { value: mauTroi.chan }, n: { value: NANG }, uKK, uSang, sau: { value: new T.Color(bien ? '#06416a' : '#0e5560') }, nong: { value: new T.Color(bien ? '#34c9c2' : '#46a892') } },
  vertexShader: '#include <fog_pars_vertex>\nvarying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;vec4 mvPosition=viewMatrix*p;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}', fragmentShader: `#include <fog_pars_fragment>
uniform sampler2D nh,da;uniform float uT,y,uSang;uniform vec3 d,c,n,sau,nong;varying vec3 w;
${GONM}void main(){vec2 p=w.xz;float D=length(cameraPosition-w);vec2 u=(p+${fv(NUA)})/${fv(RONG)};float ng=step(abs(u.x-.5),.5)*step(abs(u.y-.5),.5),h=mix(-12.,texture2D(da,u).r*20.-12.,ng),z=max(y-h,0.);
vec2 gm=uKK[6].z>.01&&D<70.?gonMua(p)*uKK[6].z*smoothstep(70.,20.,D):vec2(0.);
/* gợn: sóng lừng chạy vào bờ, gợn vừa và gợn nhỏ, gió thổi thành vệt chỗ lặng chỗ gợn; nhìn xa thì gợn nhỏ tan vào độ nhám */
vec2 pr=mat2(.809,.588,-.588,.809)*p,q0=p*vec2(.62,1.);float x1=smoothstep(30.,160.,D),x2=smoothstep(120.,900.,D),gi=texture2D(nh,pr*vec2(.0011,.0046)+uT*.0009).r*.6+texture2D(nh,p*vec2(.0031,.0013)-uT*.0007).g*.4;gi=mix(.55,1.35,smoothstep(.36,.64,gi));
vec2 a=(texture2D(nh,q0*.021+vec2(uT*.006,uT*.009)).rg-.5)*.26*(1.-x2*.75),b=(texture2D(nh,pr*.061-vec2(uT*.013,-uT*.017)).gr-.5)*.36*(1.-x2*.85),e=(texture2D(nh,p*.19+vec2(uT*.034,uT*.021)).gb+texture2D(nh,pr.yx*.31-uT*.027).ba-1.)*.40*(1.-x1*.85)*(1.-x2);
vec3 N=normalize(vec3((a+b+e)*gi*${bien ? '1.' : '.38'}*(1.+uKK[6].z*.5)+gm*.55,1.).xzy);
vec3 V=normalize(cameraPosition-w),r=reflect(-V,N);/* mặt sóng quay lưng về phía mắt bị sóng trước che, nên không cho góc nhìn tụt quá thấp, nếu không sẽ loang mảng trắng */r.y=max(r.y,.0)*.8+V.y*.2+.015;float nv=dot(N,V),lo=V.y*.72+.03;nv=lo+(nv-lo)*smoothstep(-.12,.2,nv-lo);float f=.02+.98*pow(1.-clamp(nv,0.,1.),5.);f=mix(f,min(f,.5),x2);vec3 sky=mix(chanTroi(r),d,1.-exp(-r.y*3.4));
/* màu nước: ánh sáng mất dần theo độ sâu, đỏ mất trước, xanh lam còn lại sau cùng */
float zz=z+(texture2D(nh,p*.0085).r-.5)*2.2*smoothstep(1.5,6.,z);vec3 s=mix(nong,sau,1.-exp(-zz*vec3(.34,.20,.155)));s*=(.52+.55*max(n.y,0.))*uKK[7]*(.94+.12*gi);s+=nong*uKK[7]*max(0.,b.x+e.x*.6)*exp(-z*.10)*(.35+.9*pow(max(dot(-V,normalize(vec3(n.x,.0,n.z))),0.),2.)*uSang);
vec3 o=mix(s,sky,min(f*.92,.74));{vec3 h=normalize(V+n);float t=max(dot(N,h),0.);o+=vec3(1.,.84,.56)*(pow(t,mix(520.,150.,x1))*mix(9.,3.4,x1)+pow(t,36.)*.12)*uSang*smoothstep(-.02,.12,n.y);}
/* bọt: từng lớp sóng tiến vào bờ, mép trước sắc, phía sau loang thành ren rồi tan */
float ren=texture2D(nh,p*.27+vec2(uT*.01,0.)).g*.55+texture2D(nh,pr*.71-uT*.014).b*.45+(texture2D(nh,p*2.3+uT*.03).b*.6+texture2D(nh,pr*4.9).g*.4-.5)*.55*smoothstep(45.,6.,D),m0=texture2D(nh,p*.013).r,ph=(z*1.05+(texture2D(nh,p*.043).g-.5)*1.5+uT*.17+m0*4.),fr=fract(ph),q=0.;if(z<5.){float g=smoothstep(3.6,.6,z)*smoothstep(.30,.58,texture2D(nh,p*.017+floor(ph)*.37).r);q=smoothstep(0.,.035,fr)*exp(-fr*5.2)*g*smoothstep(.40+fr*.55,.60+fr*.45,ren+.08);float mp=.20+.16*sin(uT*.8+m0*30.);q=max(q,smoothstep(mp+.16,mp-.10,z)*smoothstep(.34,.6,ren+.10));q*=${bien ? '1.' : '.35'};}
o=mix(o,vec3(.95,.975,.97)*uKK[7]*(.72+.38*max(n.y,0.)+.1*ren),clamp(q*1.15,0.,.94));
gl_FragColor=vec4(o,clamp(1.-exp(-z*.62)+f*.6+q,0.,.99));
#ifdef USE_FOG
gl_FragColor.rgb=suong(gl_FragColor.rgb,vFogW);
#endif
}` });
const thacM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, fog: true, uniforms: { fogColor: { value: new T.Color() }, fogDensity: { value: 0 }, fogNear: { value: 0 }, fogFar: { value: 0 }, uKK, nh: { value: nhieuTex }, uT }, vertexShader: '#include <fog_pars_vertex>\nvarying vec2 v;void main(){v=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}', fragmentShader: `#include <fog_pars_fragment>
uniform sampler2D nh;uniform float uT;varying vec2 v;void main(){float t=uT*.55;float a=texture2D(nh,vec2(v.x*1.3,v.y*.42+t)).r,b=texture2D(nh,vec2(v.x*3.7+.4,v.y*.9+t*1.5)).g,c=a*.6+b*.55;float e=smoothstep(0.,.16,v.x+(b-.5)*.12)*smoothstep(1.,.84,v.x+(b-.5)*.12);vec3 o=mix(vec3(.38,.66,.76),vec3(1.05,1.08,1.08),smoothstep(.42,.72,c));gl_FragColor=vec4(o*uKK[7],e*smoothstep(.2,.52,c+.22)*(.72+.28*v.y));
#ifdef USE_FOG
gl_FragColor.rgb=suong(gl_FragColor.rgb,vFogW);
#endif
}` });
/* tấm mềm luôn quay về người nhìn: mây, hơi nước, khói */
const mayM = o => new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: { fogColor: { value: new T.Color() }, fogDensity: { value: 0 }, fogNear: { value: 0 }, fogFar: { value: 0 }, nh: { value: nhieuTex }, uT, uKK, m: { value: mauTroi.may }, b: { value: mauTroi.bong }, al: { value: o } }, vertexShader: `#include <fog_pars_vertex>
attribute vec4 k;varying vec2 v;varying float s;uniform float uT;void main(){v=uv;s=k.w;vec4 mvPosition=viewMatrix*vec4(k.xyz+vec3(sin(uT*.05+k.w)*6.,0.,uT*0.),1.);mvPosition.xy+=position.xy;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}`, fragmentShader: `#include <fog_pars_fragment>
uniform sampler2D nh;uniform vec3 m,b;uniform float uT,al;varying vec2 v;varying float s;void main(){vec2 p=v-.5;float r=length(p)*2.,n=texture2D(nh,v*.5+vec2(s*.37+uT*.004,s*.71)).r*.7+texture2D(nh,v*1.7+s-uT*.006).r*.3,a=smoothstep(1.,.25,r+(.5-n)*1.5);vec3 o=mix(b*1.05,m*1.18,smoothstep(.25,.8,v.y+(n-.5)*.8));gl_FragColor=vec4(o,a*a*al*(1.-.9*min(1.,uKK[17].x)));
#ifdef USE_FOG
gl_FragColor.rgb=mix(gl_FragColor.rgb,suong(gl_FragColor.rgb,vFogW),.6);
#endif
}` });
function tamMay(L, al) { const g = new T.BufferGeometry(), P = [], U = [], K = [], I = []; L.forEach(([x, y, z, w, h], i) => { const s = rnd(40); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { P.push((a - .5) * w, (b - .5) * h, 0); U.push(a, b); K.push(x, y, z, s); } const e = i * 4; I.push(e, e + 1, e + 2, e + 2, e + 1, e + 3); }); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('k', new T.Float32BufferAttribute(K, 4)); g.setIndex(I); const m = new T.Mesh(g, mayM(al)); m.frustumCulled = false; m.renderOrder = 5; scene.add(m); return m; }
let bienMesh; const THAC = { x: 0, z: 0, y: HO };
function dungNuoc() {
  bienMesh = new T.Mesh(new T.CircleGeometry(6500, 64).rotateX(-Math.PI / 2), nuocM(0, 1)); bienMesh.renderOrder = 1; scene.add(bienMesh); for (const o of HOM) { const ho = new T.Mesh(new T.CircleGeometry(o.r, 40).rotateX(-Math.PI / 2), nuocM(o.y, 0)); ho.position.set(o.x, o.y, o.z); ho.renderOrder = 1; scene.add(ho); }
  /* thác: bám mép vách rồi rơi tự do xuống hồ */
  const [cx, cz] = DIEM.caoNguyen, dx = 22 - cx, dz = -18 - cz, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, L = []; let r = 60, y = cao(cx + ux * 60, cz + uz * 60) + .5, vy = 0; for (let i = 0; i < 90 && y > HO - .5; i++) { r += y > 50 ? 1.6 : .42; const g = cao(cx + ux * r, cz + uz * r) + .5; if (g < y - .6) { vy += .16; y = Math.max(g, y - vy); } else { y = Math.min(y, g + .2); vy *= .6; } L.push([cx + ux * r, y, cz + uz * r]); }
  const P = [], U = [], I = [], w = 11; let s = 0; L.forEach((p, i) => { if (i) s += Math.hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1], p[2] - L[i - 1][2]); for (let e = 0; e <= 6; e++) { const f = e / 6 - .5, b = Math.cos(f * Math.PI) * 1.3; P.push(p[0] - uz * f * w * 1.5 + ux * b, p[1], p[2] + ux * f * w * 1.5 + uz * b); U.push(f + .5, s / 22); } if (i) for (let e = 0; e < 6; e++) { const a = (i - 1) * 7 + e; I.push(a, a + 1, a + 7, a + 7, a + 1, a + 8); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); const m = new T.Mesh(g, thacM); m.renderOrder = 2; scene.add(m); const c = L[L.length - 1]; THAC.x = c[0]; THAC.z = c[2];
  tamMay(Array.from({ length: 9 }, () => [c[0] + rnd(-9, 9), HO + rnd(1, 7), c[2] + rnd(-9, 9), rnd(11, 20), rnd(8, 15)]), .34);
  /* mây quấn núi và biển mây xa */
  const n = [26, 44, 70][CD.muc], B = []; for (let i = 0; i < n; i++) { const a = rnd(TAU), d = rnd(95, 210); B.push([26 + Math.cos(a) * d, rnd(96, 150), -276 + Math.sin(a) * d, rnd(70, 150), rnd(24, 48)]); } for (let i = 0; i < n; i++) { const a = rnd(TAU), d = rnd(900, 2600); B.push([Math.cos(a) * d, rnd(60, 230), Math.sin(a) * d, rnd(260, 620), rnd(60, 150)]); } tamMay(B, .62);
  /* đảo và núi ở xa */
  const X = [[-3100, -2300, 640, 430], [-1500, -3500, 820, 610], [1300, -3400, 760, 520], [3300, -1700, 700, 420], [3500, 700, 520, 240], [-3500, 500, 600, 330], [2500, 2700, 460, 170], [-2600, 2700, 540, 230], [400, -4600, 1150, 840], [4600, -3400, 1000, 700], [-4900, -2900, 1050, 680]]; const xm = new T.MeshLambertMaterial({ vertexColors: true, flatShading: false });
  X.forEach(([x, z, r0, h], q) => { const g = new T.PlaneGeometry(r0 * 2, r0 * 2, 44, 44).rotateX(-Math.PI / 2), p = g.attributes.position, C = [], a = new T.Color(), xanh = new T.Color('#4c6d3a'), da = new T.Color('#6c6a68'), ty = new T.Color('#eef3ff'); for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getZ(i), d = Math.hypot(u, v) / r0, k = ss(1, 0, d + fbm(u * .006 + q, v * .006, 3) * .35), y = -20 + k ** 1.7 * h * (.5 + .9 * ridge(u * .0042 + q * 7, v * .0042, 5)); p.setY(i, y); a.copy(xanh).lerp(da, ss(h * .16, h * .42, y)).lerp(ty, h > 280 ? ss(h * .55, h * .72, y) : 0); C.push(a.r, a.g, a.b); } g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, xm); m.position.set(x, 0, z); m.matrixAutoUpdate = false; m.updateMatrix(); scene.add(m); });
}
