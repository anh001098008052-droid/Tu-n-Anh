// Bộ tự chỉnh độ nét phản ứng thế nào với từng tốc độ máy. Nhịp khung giả lập, không vẽ thật, nên kết quả không phụ thuộc GPU.
// GAME=<thư mục game> node tools/test/nhip_khung.js
// Mô hình máy: khung = cpu + gpu × (độ nét)² × hệ số mức đồ họa (Cao 1, Vừa 0,8, Thấp 0,45).
const {chromium}=require('playwright');(async()=>{setTimeout(()=>{console.log('QUÁ GIỜ');process.exit(1)},100000);const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const G='file://'+require('path').resolve(process.env.GAME||__dirname+'/../../game')+'/index.html';
for(const [ten,cpu,gpu,kieu] of [['60 hình/giây',4,8],['khóa 30 (tiết kiệm pin)',33.3,0],['CPU 20 ms, màn 60 Hz nên rơi về 30',20,3,'vs'],['25 hình/giây',6,34],['12 hình/giây',8,75],['9 hình/giây, nghẽn GPU',10,100],['5 hình/giây, nghẽn GPU',20,180],['8 hình/giây, nghẽn CPU',120,5],['máy tốt, giật 1 khung 400 ms mỗi 2 giây',4,8,'giat'],['máy tốt, 6 khung 250 ms lúc vào cảnh',4,8,'vao'],['máy tốt, ẩn thẻ 30 giây',4,8,'an']]){
 const c=await b.newContext({viewport:{width:844,height:390}}),p=await c.newPage();await p.goto(G);await p.waitForFunction(()=>typeof titleScene!=='undefined'&&titleScene,null,{timeout:60000});
 const r=await p.evaluate(([cpu,gpu,kieu])=>{window.requestAnimationFrame=()=>0;const s=newSave('lam','A',0);s.cn.p0=1;s.map='xich3';startGame(s);OPT.q=2;OPT.auto=1;setQuality(2);drawFrame=()=>{};UI.overlay=()=>{};UI.hud=()=>{};update=dt=>{G.time+=dt};stepEnv=()=>{};music=()=>{};UI.modal=null;
  let t=performance.now(),t0=t,n=0,moc=null,mq=null;last=t;const K=[1/2.2,.8,1],ms=()=>{const q=Math.min(2,OPT.q);let v=cpu*(kieu==='vs'?[.7,.8,1][q]:1)+gpu*RS*RS*K[q];if(cpu!==33.3)v=Math.max(16.7,v);if(kieu==='vs')v=Math.ceil(v/16.7-.01)*16.7;if(kieu==='giat'&&n%120===119)v=400;if(kieu==='vao'&&n<6)v=250;if(kieu==='an'&&n===600)v=30000;return v};const v0=ms();
  while(t-t0<90000&&n<6000){t+=ms();n++;frame(t);UI.modal=null;if(moc===null&&RS<.99)moc=(t-t0)/1000;if(mq===null&&OPT.q<2)mq=(t-t0)/1000}
  n=1;return{khung_dau:+v0.toFixed(1),RS:+RS.toFixed(2),san:+minRS().toFixed(2),muc:['Thấp','Vừa','Cao'][OPT.q],giam_net_sau_s:moc&&+moc.toFixed(1),ha_muc_sau_s:mq&&+mq.toFixed(1),khung_cuoi:+ms().toFixed(1)}},[cpu,gpu,kieu]);
 console.log(ten.padEnd(42),JSON.stringify(r));await c.close()}process.exit(0)})()
