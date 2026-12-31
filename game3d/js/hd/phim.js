/* KIỂU HÌNH "ĐIỆN ẢNH": vật liệu và người của bản tả thực, thêm màu phim, trời chạng vạng, đường luôn vừa tạnh mưa, đèn biển hiệu hắt màu lên tường.
   Bật bằng CD.tranh = 2 (mặc định). Hai kiểu cũ vẫn nguyên: 0 tả thực, 1 tranh vẽ. Nạp ngay sau tranh.js, trước mọi vật liệu */
document.documentElement.classList.toggle('phim-anh', !!window.PHIM);
if (window.PHIM) {
  const thay = (s, L) => { for (const [a, b] of L) { if (!s.includes(a)) throw Error('phim.js: không thấy ' + a.slice(0, 50)); s = s.replace(a, b); } return s; };
  /* ánh đèn phố: đèn đường dịu và ấm hơn, đèn biển hiệu có hai sắc đỏ hồng (kênh 2) và xanh ngọc (kênh 3), leo lên tới tầng ba */
  T.ShaderChunk.fog_pars_fragment = thay(T.ShaderChunk.fog_pars_fragment, [['(vec3(1.,.62,.29)*dr*', '(vec3(1.,.50,.19)*.50*dr*'], ['vec3(1.,.88,.70)*dg*', 'vec3(1.,.66,.36)*.85*dg*'],
    ['(1.9+1.5*max(0.,N.y))', '(1.95-.55*max(0.,N.y))'], ['(2.1-.7*max(0.,N.y))', '(2.1-1.35*max(0.,N.y))'], /* mặt đường tối, để dành sáng cho vệt nước phản chiếu */ ['+vec3(d.b,.12*d.b,.5*d.b)*smoothstep(7.,2.,y))', '+(vec3(1.,.27,.20)*d.b*d.b*2.0+vec3(.10,.78,.55)*d.a*d.a*1.9)*smoothstep(15.,4.,y)*(1.25-.80*max(0.,N.y)))'], ['c*=mix(1.,.56,min(1.,uKK[8].x))', 'c*=mix(1.,.50,min(1.,uKK[8].x))']]);
  /* màu cuối */
  { let f = cuoiM.fragmentShader; f = thay(f, [["a*=1.-w*.36;", `{float D=min(1.,dem*6.25);/* đêm: vùng tối ngả lam lục, vùng sáng ngả cam; tương phản kiểu phim */float q=dot(a,vec3(.3,.59,.11));a=max(mix(vec3(q),a,1.16),0.);a=mix(a,a*mix(vec3(.70,.96,1.20),vec3(1.10,1.0,.86),smoothstep(.03,.42,q))+vec3(.0015,.006,.011)*(1.-smoothstep(0.,.2,q)),D);a=mix(a,a*a*(3.-2.*a),.16*D);}a*=1.-w*mix(.40,.72,min(1.,dem*6.));`],
    ['*43758.5)-.5)*.012;', '*43758.5)-.5)*mix(.012,.026,min(1.,dem*6.));'],
    /* quầng đèn: lan rộng, ngả đỏ quanh nguồn sáng như phim nhựa */
    ['vec3 g=max(b(3.)-.9,0.)*.5+max(b(4.)-.8,0.)*.55+max(b(5.)-.7,0.)*.6;', 'float Dq=min(1.,dem*6.);vec3 g=max(b(3.)-mix(.9,.75,Dq),0.)*.5+max(b(4.)-mix(.8,.45,Dq),0.)*.6+max(b(5.)-mix(.7,.26,Dq),0.)*mix(.6,.95,Dq);g*=mix(vec3(1.),vec3(1.18,.92,.86),Dq);']]); cuoiM.fragmentShader = f; }
}
