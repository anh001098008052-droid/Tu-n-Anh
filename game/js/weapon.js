/* VŨ KHÍ VÀ HIỆU ỨNG TRANG BỊ trên người nhân vật.
   Một shader cho lưỡi, một shader cho quầng, đổi theo nấc cường hóa. Mỗi nấc là chất liệu và chuyển động khác, không chỉ đổi màu.
   Tổng cộng thêm nhiều nhất 6 lệnh vẽ cho một nhân vật. */
const WPL = 1.92, WPU = WPL / 400; /* dài thật (đơn vị cảnh) của khung hình 400 */
const gBlade = new T3.PlaneGeometry(100 * WPU, WPL); gBlade.translate(0, WPL / 2 - 62 * WPU, 0); /* tâm nắm tay cách chuôi 62 */
const gAuraB = new T3.PlaneGeometry(300 * WPU, 440 * WPU); gAuraB.translate(0, WPL / 2 - 62 * WPU + 14 * WPU, 0);
const wpTex = (sh, t, i) => texOf('bl' + sh + '|' + t + '|' + i, () => bladeCv(sh, t)[i]);
const WPV = 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const WPH = `uniform sampler2D map,msk;uniform float uTime,a,uK,uFl;uniform vec3 ca,cb;uniform int m;varying vec2 u;${NOISE}`;
function bladeMat() {
  const M = new T3.ShaderMaterial({ transparent: true, depthWrite: false, side: T3.DoubleSide, blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneMinusSrcAlphaFactor,
    uniforms: { map: { value: null }, msk: { value: null }, uTime, a: { value: 1 }, uK: { value: 1 }, uFl: { value: 0 }, ca: { value: new T3.Color() }, cb: { value: new T3.Color() }, m: { value: 0 } }, vertexShader: WPV,
    fragmentShader: WPH + `
    vec3 sky(vec2 p){vec2 q=p*vec2(3.,7.);float n=fbm(q+vec2(0.,-uTime*.25)),k=fbm(q*1.7+n*2.+vec2(uTime*.12,0.));vec3 c=mix(vec3(.03,.02,.14),cb*.85,smoothstep(.35,.8,n));c=mix(c,ca*1.05,smoothstep(.45,.85,k)*.8);vec2 s=p*vec2(26.,96.)+vec2(0.,-uTime*1.6),f=fract(s)-.5;float r=h21(floor(s));c+=vec3(1.3)*step(.86,r)*smoothstep(.3,0.,length(f))*(.4+.6*sin(uTime*5.+r*60.));return c;}
    void main(){vec4 t=texture2D(map,u);vec3 k=texture2D(msk,u).rgb,c=t.rgb;float y=(u.y-.25)/.75,l=dot(c,vec3(.33)),e=0.;
    float gl=smoothstep(.06,0.,abs(fract(y*.55+u.x*.22-uTime*.22)-.5)-.0);
    if(m>0){float w=.5+.5*sin(y*9.-uTime*4.);
      if(m<3){c=mix(c,ca*(l*.9+.12),k.g*.3);e=k.b*(.55+w*.9)+k.r*w*.8;}
      else if(m==3){c=mix(c,cb*(l*1.1),k.g*.42);float z=abs(vn(vec2(u.x*9.,y*13.-uTime*3.))-.5);e=k.r*(1.+.8*sin(uTime*9.+floor(y*9.)*2.))+k.g*smoothstep(.045,.0,z)*1.3*step(.45,vn(vec2(uTime*7.,floor(y*4.))))+k.b*.5;}
      else if(m==4){c=mix(c,ca*(l*1.25),k.g*.6);e=k.r*(.8+w*.7)+k.b*.55+k.g*gl*.6;}
      else if(m==5){float n=fbm(vec2(u.x*7.,y*8.-uTime*1.7));c=mix(c,mix(cb*.5,ca*1.3,smoothstep(.35,.75,n)),k.g*.78);e=k.g*smoothstep(.58,.8,n)*.9+k.b*.5+k.r*.6;}
      else if(m==6){c=mix(c,vec3(.13,.03,.07)+cb*l*.55,k.g*.8);float z=abs(vn(vec2(u.x*12.,y*16.-uTime*5.))-.5);e=k.g*smoothstep(.05,0.,z)*1.5+k.r*(1.+w)+k.b*.75;}
      else if(m==7){float q=abs(fract(y*5.+u.x*3.)-.5)+abs(fract(y*5.-u.x*3.)-.5);c=mix(c,ca*(.25+l*.8+smoothstep(.55,.7,q)*.5),k.g*.72);c=mix(c,cb*1.25,k.b*.9);e=k.r*w*1.2+k.b*.5+k.g*gl*.7;}
      else if(m==8){vec2 g=vec2(u.x*13.,y*34.);g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g)-.5;float s=smoothstep(.62,.35,length(f*vec2(1.,.9)+vec2(0.,.22)));c=mix(c,mix(cb*.45,ca*.95,s*(.5+l*.5)),k.g*.75);e=k.b*(.5+w*.6)+k.r*(1.+w)+k.g*s*smoothstep(.8,1.,sin(y*5.-uTime*2.6))*.7;}
      else if(m==9){c=mix(c,vec3(.035,.02,.07)+cb*l*.4,k.g*.93);c=mix(c,ca*(.7+l),k.b*.95);e=k.r*(1.+w*.6)+k.b*(.35+smoothstep(.75,1.,sin(y*6.-uTime*3.))*1.2);}
      else if(m==10){c=mix(c,sky(vec2(u.x,y)),k.g*.94);e=k.b*(.7+.4*w)+k.r*.5;}
      else {vec3 p=.62+.38*cos(6.283*(y*.8+u.x*.9-uTime*.12)+vec3(0.,2.1,4.2));c=mix(c,mix(ca*(l*.75+.4),p*1.05,.42),k.g*.85);c=mix(c,sky(vec2(u.x,y)),clamp(k.r*1.2,0.,1.)*k.g);e=k.b*(.8+.5*w)+k.g*gl*.8;}
    }
    c+=k.g*gl*.22;vec3 E=mix(ca,vec3(1.),clamp(e-.9,0.,.6));c=mix(c,c+E*e*uK*1.35,k.r+k.g*.95>0.02?1.:0.);c=mix(c,vec3(1.4),uFl*max(k.g,.3)*t.a);gl_FragColor=vec4(c*t.a,t.a)*a;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` }); return M;
}
function quangMat() {
  return new T3.ShaderMaterial({ transparent: true, depthWrite: false, side: T3.DoubleSide, blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneMinusSrcAlphaFactor, uniforms: { map: { value: null }, msk: { value: null }, uTime, a: { value: 1 }, uK: { value: 1 }, uFl: { value: 0 }, ca: { value: new T3.Color() }, cb: { value: new T3.Color() }, m: { value: 0 } }, vertexShader: WPV,
    fragmentShader: WPH + `
    float bl(vec2 p){vec2 q=vec2((p.x-.5)*3.+.5,(p.y*440.-6.)/400.);return q.x<0.||q.x>1.||q.y<0.||q.y>1.?0.:texture2D(msk,q).g;}
    void main(){float g=0.,n1=0.;for(int i=0;i<10;i++){float z=float(i)*.628;vec2 d=vec2(cos(z)*1.47,sin(z));g+=bl(u+d*.016)*.6+bl(u+d*.036)*.4;}g/=10.;float o=1.-bl(u),y=(u.y-.24)/.76;vec3 c=ca;float w=0.;
    if(m==0)w=0.;
    else if(m==1)w=g*.9*(.65+.35*sin(uTime*3.+y*7.));
    else if(m==2){n1=fbm(vec2(u.x*6.,u.y*5.-uTime*1.4));w=g*(.8+n1*1.1);}
    else if(m==3||m==6){float t=uTime*(m==3?9.:13.),s=floor(t),x=(u.x-.5)*3.;float p1=(vn(vec2(y*9.,s*3.1))-.5)*.62+(vn(vec2(y*24.,s*7.7))-.5)*.22,p2=(vn(vec2(y*8.+40.,s*5.3))-.5)*.8+(vn(vec2(y*22.,s*2.3))-.5)*.25;float b=smoothstep(.055,0.,abs(x-p1))+(m==6?smoothstep(.055,0.,abs(x-p2)):0.);b*=step(.35,h21(vec2(s,3.)))*smoothstep(-.02,.1,y)*smoothstep(1.02,.9,y);w=g*.95+b*1.1;c=mix(ca,vec3(1.),clamp(b,0.,1.)*.6);}
    else if(m==4){w=g*1.25+pow(max(0.,1.-abs(u.x-.5)*3.2),3.)*.16*smoothstep(0.,.3,y);}
    else if(m==5){float q=0.;vec2 f=vec2(u.x*9.,u.y*7.-uTime*3.6);n1=fbm(f)+fbm(f*2.)*.4;for(int i=1;i<5;i++)q=max(q,bl(u-vec2((n1-.65)*.07*float(i)*.5,.022*float(i)))*(1.15-float(i)*.19));w=smoothstep(.3,.95,q*(.45+n1))*1.1+g*.35;c=mix(cb,ca*1.2,smoothstep(.45,1.,q*n1*1.3));}
    else if(m==7){vec2 r=vec2(abs(u.x-.5)*8.,fract(y*3.-uTime*.35));w=g*.6+smoothstep(.12,.0,abs(r.x-.9+.4*cos(r.y*6.283)))*.0;c=mix(ca,cb,smoothstep(.3,.7,sin(y*6.+uTime*2.)*.5+.5)*.7);}
    else if(m==8){float a1=y*11.-uTime*3.2,x=(u.x-.5)*3.,s1=sin(a1)*.36,s2=sin(a1+3.14)*.36,z1=cos(a1);float b=smoothstep(.1,.0,abs(x-s1))*(.35+.65*step(0.,z1))+smoothstep(.1,0.,abs(x-s2))*(.35+.65*step(z1,0.));b*=smoothstep(.02,.16,y)*smoothstep(1.,.75,y);w=g*.6+b*.75;c=mix(ca,vec3(1.),b*.3);}
    else if(m==9){float x=(u.x-.5)*3.;n1=fbm(vec2(x*2.6+uTime*.4,y*6.-uTime*.8));float d=smoothstep(.28,.72,g+n1*.55)*smoothstep(1.,.35,abs(x));vec3 k=vec3(.03,.0,.07);float e=smoothstep(.2,.0,abs(g+n1*.5-.62));gl_FragColor=vec4((k*d*.8+ca*e*g*1.3)*o,(d*.72+e*g*.5)*o)*a*uK;
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      return;}
    else if(m==10){float x=(u.x-.5)*3.,r=h21(floor(vec2(x*9.,y*22.-uTime*1.3)));vec2 f=fract(vec2(x*9.,y*22.-uTime*1.3))-.5;w=g*.8+step(.9,r)*smoothstep(.28,0.,length(f))*smoothstep(1.,.2,abs(x))*(.5+.5*sin(uTime*6.+r*50.))*1.1;c=mix(ca,cb,smoothstep(.2,.8,fbm(vec2(x*2.,y*4.-uTime*.5))));}
    else{float x=(u.x-.5)*3.,z=.5+.5*sin(uTime*2.);c=mix(ca,.6+.4*cos(6.283*(y+uTime*.25)+vec3(0.,2.1,4.2)),.55);float hb=smoothstep(.05,0.,abs(abs(x)-(.42+.12*sin(y*14.-uTime*4.))))*smoothstep(0.,.2,y)*smoothstep(1.,.7,y);w=g*.95+hb*.4+pow(max(0.,1.-abs(x)),4.)*.16*z;}
    w=clamp(w*o*uK,0.,1.);gl_FragColor=vec4(c*w*1.25,w*.62)*a;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` });
}
/* vệt lưỡi kiếm: dải nối các vị trí lưỡi đã đi qua */
const TRN = 28, trMat = () => new T3.ShaderMaterial({ transparent: true, depthWrite: false, side: T3.DoubleSide, blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneMinusSrcAlphaFactor, uniforms: { uTime, ca: { value: new T3.Color('#fff') }, cb: { value: new T3.Color('#9cf') }, m: { value: 0 } }, vertexShader: WPV,
  fragmentShader: `uniform float uTime;uniform vec3 ca,cb;uniform int m;varying vec2 u;${NOISE}void main(){float n=fbm(vec2(u.x*5.-uTime*2.,u.y*5.)),e=smoothstep(.72,.97,u.y)*smoothstep(1.,.985,u.y),w=pow(u.x,1.5)*(smoothstep(.35,.95,u.y)*.5*(m>1?.3+n*1.3:.75)+e*1.1);if(m==5)w*=smoothstep(.2,.6,n+u.x*.4)*1.3;if(m==3||m==6)w+=pow(u.x,1.2)*smoothstep(.05,0.,abs(vn(vec2(u.x*9.,u.y*5.+floor(uTime*20.)))-.5))*.7*smoothstep(0.,.4,u.y);vec3 c=mix(cb,ca,smoothstep(.2,.9,u.x*u.y+n*.2));if(m==10){vec2 s=fract(u*vec2(16.,9.))-.5;w+=step(.88,h21(floor(u*vec2(16.,9.))))*smoothstep(.3,0.,length(s))*u.x;}if(m==11)c=mix(c,.6+.4*cos(6.283*(u.y+u.x*.5)+vec3(0.,2.1,4.2)),.5);c=mix(c,vec3(1.),e*.7);if(m==9)c=mix(c*.35,ca,e);w=clamp(w,0.,1.)*(m==0?.6:1.);gl_FragColor=vec4(c*w*1.3,w*(m==9?.95:.6));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` });
/* mảnh bay quanh người: tinh thể, mảnh vỡ, hành tinh. Quỹ đạo tính trong shader nên chỉ một lệnh vẽ */
const gOrb = (() => { const N = 9, p = [], q = [], ix = []; for (let i = 0; i < N; i++) { const b = i * 4; for (const [x, y] of [[0, 1], [-.5, 0], [.5, 0], [0, -1]]) { p.push(x, y, 0); q.push(i / N, i % 3, (i * 7 % 5) / 5); } ix.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setAttribute('q', new T3.Float32BufferAttribute(q, 3)); g.setIndex(ix); return g; })();
const orbMat = () => new T3.ShaderMaterial({ transparent: true, depthWrite: false, side: T3.DoubleSide, blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneMinusSrcAlphaFactor, uniforms: { uTime, ca: { value: new T3.Color() }, cb: { value: new T3.Color() }, m: { value: 7 } },
  vertexShader: `uniform float uTime;uniform int m;attribute vec3 q;varying vec2 p;varying float z,k;void main(){float a=q.x*6.283+uTime*(.9+q.y*.35)*(mod(q.y,2.)<.5?1.:-1.),r=.75+q.y*.16;z=sin(a);k=q.z;p=position.xy;float s=(m==10?.075:.1)*(.7+q.z*.6)*(1.+z*.25),t=m==9?uTime*1.5+q.x*20.:(m==10?0.:.25*sin(uTime+q.x*9.));vec2 v=mat2(cos(t),-sin(t),sin(t),cos(t))*position.xy*vec2(m==10?1.6:.9,1.)*s;vec3 o=vec3(cos(a)*r+v.x,1.05+(q.y-1.)*.42+z*.12+sin(uTime*1.7+q.x*12.)*.06+v.y,z*.3);gl_Position=projectionMatrix*modelViewMatrix*vec4(o,1.);}`,
  fragmentShader: `uniform vec3 ca,cb;uniform int m;varying vec2 p;varying float z,k;void main(){vec3 c;float a=1.;if(m==10){float r=length(p*vec2(1.,1.));a=smoothstep(.52,.46,r);c=mix(ca,cb,k)*(.45+.8*smoothstep(.5,-.4,p.x+p.y));c+=vec3(1.)*smoothstep(.2,.0,length(p-vec2(-.14,.16)))*.6;}else{float f=p.x<0.?1.15:.6;f*=p.y>0.?1.:.72;c=m==9?mix(vec3(.05,.02,.1),ca,smoothstep(.34,.5,abs(p.x)+abs(p.y)*.5))*f:mix(ca,vec3(1.),step(p.x,0.)*.3)*f;if(m==11)c=mix(ca,cb,k)*f*1.2;}float w=a*(z>0.?1.:.5);gl_FragColor=vec4(c*w*1.2,w);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` });
/* phần tam giác của bàn tay sau, vẽ đè lên cán kiếm */
const fistIx = (() => { const [a, b, i, j] = RIG.R.aNh; return RIG.ix.slice(i, j); })();

function weapon(O, tier, st) {
  const W0 = { tier, st, ang: -.9, w: 0, sheath: 0 }, g = new T3.Group(), bm = bladeMat(), qm = quangMat(), b = new T3.Mesh(gBlade, bm), q = new T3.Mesh(gAuraB, qm), PX = HERO_H / HR; let tx = []; const wk = HRO[O.b].w, hg = new T3.Group(); hg.scale.set(wk.sx, wk.sy, 1); hg.position.y = wk.y; let sf = null; if (O.b === 'luc') { const t = shaftTex(); t.ref++; sf = new T3.Mesh(gUnit, paintMat(t)); sf.scale.set(.17, 2.06, 1); sf.position.y = -.09; sf.renderOrder = 1.015; sf.frustumCulled = false; for (const k of ['uFlash', 'uTint', 'a']) sf.material.uniforms[k] = O.mat.u[k]; g.add(sf); }
  const fg = new T3.BufferGeometry(); for (const k of ['position', 'uv', 'sh']) fg.setAttribute(k, O.mesh.geometry.attributes[k]); fg.setIndex(O.fistIx || fistIx); const fist = new T3.Mesh(fg, O.mat); fist.frustumCulled = b.frustumCulled = q.frustumCulled = false; b.renderOrder = 1.02; q.renderOrder = 1.01; fist.renderOrder = 1.03; hg.add(q, b); g.add(hg); O.body.add(g, fist);
  W0.set = (t, s) => { tx.forEach(x => x.ref--); W0.tier = t; W0.st = s; const T = GODS[O.L?.th?.vk], V = T ? { ...ENH.st[s], a: T.a, b: T.b, m: T.bl, bl: 5 } : ENH.st[s]; W0.gv = T ? V : null; if (T) t = T.bt; tx = [wpTex(V.bl, t, 0), wpTex(V.bl, t, 1)]; tx[1].colorSpace = ''; tx.forEach(x => x.ref++); for (const m of [bm, qm]) { const u = m.uniforms; u.map.value = tx[0]; u.msk.value = tx[1]; u.m.value = V.m; u.ca.value.set(V.a); u.cb.value.set(V.b); } q.visible = V.m > 0; };
  W0.set(tier, st); let ang = 4.2, av = 0, first = 1, sh = 0;
  /* góc lưỡi: 0 dựng đứng, dương nghiêng ra trước. at: giá trị do động tác quyết định */
  W0.step = (B4, C, S9, dt, tgt, fast, sheath) => { const e = 1 - Math.exp(-dt * (fast ? 60 : 13)); if (first) { ang = tgt; first = 0; } if (fast && !W0.fs) { while (tgt - ang > Math.PI) ang += TAU; while (tgt - ang < -Math.PI) ang -= TAU; } W0.fs = fast; let d = tgt - ang; if (!fast) { while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; } if (fast) { const a0 = ang; ang += d * e; av = clamp((ang - a0) / Math.max(dt, .004), -16, 16); } else { const s = [ang, av]; ang = spr2(s, ang + d, 21, dt); av = s[1]; } if (!fast) ang = ((ang % TAU) + TAU) % TAU; sh += ((sheath ? 1 : 0) - sh) * (1 - Math.exp(-dt * 16)); const hx = B4[0] + B4[2] * 9, hy = B4[1] + B4[3] * 9, x = lerp(hx, C[0], sh), y = lerp(hy, C[1], sh), an = sheath ? S9 : ang; g.position.set(x * PX, y * PX, 0); g.rotation.z = -an; const bh = sheath || W0.bk; b.renderOrder = bh ? .952 : 1.02; q.renderOrder = bh ? .94 : 1.01; if (sf) sf.renderOrder = bh ? .945 : 1.015; fist.visible = !sheath; W0.ang = ang; W0.hx = x * PX; W0.hy = y * PX; W0.sheath = sheath; g.scale.setScalar(sheath ? .86 : 1); };
  /* điểm trên lưỡi trong không gian cảnh, k: 0 tại chắn tay, 1 tại mũi */
  W0.at = (k, v) => O.body.localToWorld(v.set(W0.hx + Math.sin(W0.ang) * (wk.y + (.18 + k * (WPL - .52)) * wk.sy), W0.hy + Math.cos(W0.ang) * (wk.y + (.18 + k * (WPL - .52)) * wk.sy), 0));
  W0.a = v => { bm.uniforms.a.value = qm.uniforms.a.value = v; }; W0.fl = v => { bm.uniforms.uFl.value = v; }; W0.k = v => { qm.uniforms.uK.value = v; }; W0.g = g; W0.dispose = () => { tx.forEach(x => x.ref--); if (sf) { sf.material.uniforms.map.value.ref--; sf.material.dispose(); } tx = []; bm.dispose(); qm.dispose(); fg.dispose(); };
  return W0;
}

/* ---------- Cánh ---------- */
function wingCv(tier, rar) { const c = document.createElement('canvas'); c.width = 384; c.height = 384; const x = c.getContext('2d'), { put, li, dk, ln } = GA, col1 = TIER_C[tier], a = rar > 1 ? RARE[rar][1] : '#d9a441'; x.scale(3.84, 3.84); const n = 9, X = 93, Y = 66, fe = (f, len, c0, w, k) => { len = Math.min(len, Math.cos(f) > .05 ? (Y - 3) / Math.cos(f) : 1e3, Math.sin(f) > .05 ? (X - 3) / Math.sin(f) : 1e3); const dx = -Math.sin(f), dy = -Math.cos(f), ex = X + dx * len, ey = Y + dy * len, nx = -dy * w, ny = dx * w; put(x, `M${X} ${Y}C${X + dx * len * .3 + nx * 1.1} ${Y + dy * len * .3 + ny * 1.1} ${X + dx * len * .8 + nx} ${Y + dy * len * .8 + ny} ${ex} ${ey}C${X + dx * len * .75 - nx * .7} ${Y + dy * len * .75 - ny * .7} ${X + dx * len * .3 - nx * .7} ${Y + dy * len * .3 - ny * .7} ${X} ${Y}Z`, c0, { w: 1.2, g: [X + dx * len * k, Y + dy * len * k, ex, ey] }); ln(x, `M${X + dx * len * .25} ${Y + dy * len * .25}L${X + dx * len * .92} ${Y + dy * len * .92}`, dk(c0, .5), .7, .55); };
  for (let i = n - 1; i >= 0; i--) { const t = i / (n - 1); fe(lerp(.5, 2.35, t), lerp(88, 40, t ** .8) * (i ? 1 : .94), i % 2 ? col1 : li(col1, .16), 6.4, .2); } for (let i = 6; i >= 0; i--) { const t = i / 6; fe(lerp(.62, 2.2, t), lerp(56, 27, t), li(col1, i % 2 ? .34 : .48), 5.6, .1); }
  put(x, `M97 71Q85 64 76 50Q67 37 63 24Q72 33 80 43Q89 53 99 60Z`, rar > 2 ? a : li(col1, .1), { m: 1, w: 1.4, g: [54, 8, 96, 70] }); if (rar > 2) GA.gem(x, 86, 55, 4, a); return c; }
const gWing = (() => { const g = new T3.PlaneGeometry(1.75, 1.75, 6, 4); g.translate(-.8, .28, 0); return g; })();
function wings(O, tier, rar, st) {
  const t = texOf(`cw${tier}|${rar}`, () => wingCv(tier, rar)); t.ref++; const mk = far => { const m = paintMat(t); m.uniforms.uW = { value: 0 }; m.uniforms.uT2 = { value: far ? .62 : 1 }; m.uniforms.uTime = uTime; m.uniforms.uE = { value: new T3.Color(ENH.st[st].a) }; m.uniforms.uEk = { value: st > 0 ? .35 + st * .07 : 0 }; m.vertexShader = 'varying vec2 u;uniform float uW;void main(){u=uv;vec3 p=position;float d=clamp(-p.x/1.6,0.,1.);p.y+=uW*d*d*.9;p.x*=1.-abs(uW)*.16-max(0.,uW)*.18*d;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}'; m.fragmentShader = `uniform sampler2D map;uniform float a,uT2,uTime,uEk,uFlash;uniform vec3 uE;uniform vec2 px;varying vec2 u;void main(){vec4 t=texture2D(map,u);float e=t.a*(1.-texture2D(map,u+vec2(-5.,5.)*px).a),d=1.-u.x;vec3 c=t.rgb*uT2+uE*uEk*(e*.9+t.a*.35*smoothstep(.75,1.,sin(d*7.-uTime*3.)))*uT2;c=mix(c,vec3(1.1)*t.a,uFlash);gl_FragColor=vec4(c,t.a)*a;\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`; const w = new T3.Mesh(gWing, m); w.frustumCulled = false; w.renderOrder = far ? .7 : .75; if (far) { w.scale.x = -.78; w.scale.y = .92; } O.body.add(w); return w; }, A = mk(0), B = mk(1); let ph = rnd(9), op = 0;
  return { step(C, up, dt, fly, on) { const PX = HERO_H / HR; ph += dt * (fly ? 9 : 2.1); op += ((on ? .35 : 1) - op) * (1 - Math.exp(-dt * 7)); const v = Math.sin(ph) * (fly ? .42 : .1) + (fly ? .08 : .02); for (const [w, s] of [[A, 0], [B, .35]]) { w.position.set(C[0] * PX, C[1] * PX, 0); w.rotation.z = -up * .8 + (s ? .1 : -.06) - (1 - op) * .55; w.material.uniforms.uW.value = v + s * .1; } }, dispose() { t.ref--; A.material.dispose(); B.material.dispose(); } };
}

/* ---------- Hiệu ứng ngoài cảnh cho người chơi ---------- */
const wpA = new V3(), wpB = new V3();
function fxGear(c) {
  const o = c.gfx || (c.gfx = { tr: null, orb: null, ring: null, last: [], foot: 0, tn: 0 }), w = c.m?.wp, V = w && (w.gv || ENH.st[w.st]), dt = Math.max(.001, uTime.value - (o.t0 || uTime.value)); o.t0 = uTime.value; o.live = w; if (!w) { gearFxOff(c); return; } const m = V.m, atk = c.atk < .62 && c.atk > .04 && !w.sheath && !c.cast || c.dA > .35 || c.sl;
  /* vệt chém */
  if (atk) { w.at(.28, wpA); w.at(1, wpB); const L = o.last, p = [wpA.x, wpA.y, wpB.x, wpB.y, w.ang, w.hx, w.hy]; if (L.length && Math.hypot(p[2] - L[L.length - 1][2], p[3] - L[L.length - 1][3]) > 3) L.length = 0; if (L.length) { const a = L[L.length - 1], n = Math.min(5, 1 + Math.abs(p[4] - a[4]) / .16 | 0), r = Math.hypot(p[2] - p[0], p[3] - p[1]), t0 = Math.atan2(a[3] - a[1], a[2] - a[0]); let t1 = Math.atan2(p[3] - p[1], p[2] - p[0]); while (t1 - t0 > Math.PI) t1 -= TAU; while (t1 - t0 < -Math.PI) t1 += TAU; for (let i = 1; i <= n; i++) { const k = i / n, bx = lerp(a[0], p[0], k), by = lerp(a[1], p[1], k), t = lerp(t0, t1, k); L.push([bx, by, bx + Math.cos(t) * r, by + Math.sin(t) * r, lerp(a[4], p[4], k)]); } } else L.push(p); while (L.length > TRN) L.shift(); } else if (o.last.length) o.last.splice(0, Math.ceil(dt * 150));
  if (o.last.length > 1) { if (!o.tr) { const g = new T3.BufferGeometry(), ix = []; g.setAttribute('position', new T3.BufferAttribute(new Float32Array(TRN * 6), 3)); g.setAttribute('uv', new T3.BufferAttribute(new Float32Array(TRN * 4), 2)); for (let i = 0; i < TRN - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); g.setIndex(ix); o.tr = new T3.Mesh(g, trMat()); o.tr.frustumCulled = false; o.tr.renderOrder = 3; scene.add(o.tr); } const L = o.last, P0 = o.tr.geometry.attributes.position, U = o.tr.geometry.attributes.uv, n = L.length; for (let i = 0; i < TRN; i++) { const q = L[Math.min(i, n - 1)], k = Math.min(1, i / (n - 1)); P0.setXYZ(i * 2, q[0], q[1], .06); P0.setXYZ(i * 2 + 1, q[2], q[3], .06); U.setXY(i * 2, k, 0); U.setXY(i * 2 + 1, k, 1); } P0.needsUpdate = U.needsUpdate = true; o.tr.visible = true; const u = o.tr.material.uniforms; u.ca.value.set(V.a); u.cb.value.set(V.b); u.m.value = m; } else if (o.tr) o.tr.visible = false;
  /* mảnh bay */
  const orb = m === 7 || m >= 9; if (orb && G.q > 0) { if (!o.orb) { o.orb = new T3.Mesh(gOrb, orbMat()); o.orb.frustumCulled = false; o.orb.renderOrder = 2; scene.add(o.orb); } o.orb.visible = !c.dead; o.orb.position.set(c.x * S, c.y * S, .05); const u = o.orb.material.uniforms; u.ca.value.set(V.a); u.cb.value.set(V.b); u.m.value = m; } else if (o.orb) o.orb.visible = false;
  /* vòng phép dưới chân */
  if (m >= 4 && m !== 9) { if (!o.ring) { o.ring = quad(V.a, 5, 2); o.ring.rotation.x = -1.49; Object.assign(o.ring.material, { polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -160 }); o.ring2 = quad(V.b, 5, 1.2); o.ring2.rotation.x = -1.49; scene.add(o.ring, o.ring2); } const g = Math.max(gnd(c.x), W.plats.length ? ground(c.x, c.y + 6, 0) : -999), h = clamp(1 - (c.y - g) / 120, 0, 1); for (const [r, s, k, cl] of [[o.ring, m < 7 ? .66 : .85, .85, V.a], [o.ring2, 1.2, .7, V.b]]) { r.position.set(c.x * S, g * S + .03, .1); r.scale.setScalar(s); r.material.uniforms.c.value.set(cl); r.material.uniforms.a.value = h * k * (c.dead ? 0 : 1); r.visible = h > .02 && (r === o.ring || m === 11); } } else if (o.ring) o.ring.visible = o.ring2.visible = false;
  /* hạt theo nấc */
  const pr = [0, .1, .3, .22, .2, .7, .35, .15, .3, .2, .35, .4][m] * [.3, .7, 1][G.q]; if (!w.sheath && Math.random() < pr * dt * 60) { w.at(rnd(.05, 1), wpA); const X = wpA.x / S, Y = wpA.y / S; if (m === 5) part(X, Y, { vx: rnd(-.6, .6), vy: rnd(1.4, 3.4), life: rnd(.3, .6), size: rnd(.08, .17), c: Math.random() < .5 ? V.a : V.b, k: 2.4 }); else if (m === 3 || m === 6) spark(X, Y, V.a, 2, 4, { life: .7 }); else part(X, Y, { vx: rnd(-.4, .4), vy: rnd(-.2, 1), life: rnd(.4, .9), size: rnd(.05, .12), c: m > 9 ? pick(['#fff', V.a, V.b]) : V.a, k: 2.2 }); }
  /* tàn ảnh khi lướt, chạy nhanh */
  if (m >= 5 && (c.dash || c.fly > 0 && Math.abs(c.vx) > 200) && (o.gh = (o.gh || 0) - dt) < 0) { o.gh = .07; E.ghost(c, V.a, .24); }
  /* bước chân theo ô giày */
  const gs = enhSt(enhLv('giay')); if (gs > 1 && P.eq.giay && c.on && Math.abs(c.vx) > 60 && (o.foot += Math.abs(c.vx) * dt) > 62) { o.foot = 0; const G2 = ENH.st[gs]; E.wave(c.x - c.dir * 8, c.y + 3, G2.a, 20 + gs * 2, .32, 1); part(c.x, c.y + 4, { vx: -c.dir * 1.2, vy: 1.4, life: .5, size: .12, c: G2.a, k: 2 }); }
  /* méo không gian ở nấc Hắc Kim */
  const d = grade.uniforms.dw?.value; if (d) { if (m === 9 || m === 11) { w.at(.55, wpA); wpA.project(cam); d.set((wpA.x + 1) / 2, (wpA.y + 1) / 2, m === 9 ? .17 : .12, m === 9 ? 1 : .45); } else d.w = 0; }
}
function gearFxOff(c) { const o = c?.gfx; if (!o) return; for (const k of ['tr', 'orb', 'ring', 'ring2']) if (o[k]) { scene.remove(o[k]); if (k === 'tr') o[k].geometry.dispose(); o[k].material.dispose(); o[k] = null; } o.last.length = 0; if (grade?.uniforms.dw) grade.uniforms.dw.value.w = 0; }
