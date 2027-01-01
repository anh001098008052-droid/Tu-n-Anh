// Đối chứng trận golem: cùng chỉ số, đồ, hạt ngẫu nhiên và cách chơi; chỉ khác có quái thường ở bước 3 hay không.
// GAME=<thư mục game có ?thu=lo-ren> node doi_chung.js <J|chieu> <co|khong> [tai] ; "tai" = tải lại trang khi golem còn dưới nửa máu
// Bot phản ứng theo tình huống với độ trễ 0,4 giây, nên chuỗi phím không giống hệt nhau khi hai trận diễn biến khác nhau.
const {chromium}=require('playwright');const [,,ST0='chieu',QU='co',TAI='']=process.argv;(async()=>{setTimeout(()=>{console.log('QUÁ GIỜ');process.exit(1)},112000);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});const U='file://'+require('path').resolve(process.env.GAME||__dirname+'/../../game')+'/index.html?thu=lo-ren';
for(const seed of (process.env.HAT||'1,2,3').split(',').map(Number)){const c=await b.newContext({viewport:{width:320,height:200}}),p=await c.newPage();p.on('pageerror',e=>console.log('LỖI',e.message));
 const mo=async()=>{await p.waitForFunction(()=>typeof P!=='undefined'&&P&&P1&&W?.map,null,{timeout:50000})};await p.goto(U);await mo();
 const tay=a=>p.evaluate(async([a,seed,st,qu])=>{window.requestAnimationFrame=()=>0;let z=seed*7919;Math.random=()=>{z=(z+0x6D2B79F5)|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  if(a.moi){P.sm=27440;P.tn=0;for(let i=0;i<QI.a10;i++)if(QUESTS[i].rw.gear)UI.give({gear:QUESTS[i].rw.gear});UI.modal=null;for(const g of [...P.bag])if(!P.eq[g.slot]){P.eq[g.slot]=g;P.bag.splice(P.bag.indexOf(g),1)}}
  P.st={hp:26,ki:26,dmg:26};recalc();P1.hp=ST.hp;P1.ki=ST.ki;
  const L={sm_dau:P.sm,do:Object.values(P.eq).map(g=>g.slot+g.tier+'.'+g.rar).join(' '),mau:Math.round(ST.hp),dmg:Math.round(ST.dmg)};let len=0,quai=0,dap=0,lo=100,t=0,mo=0,was=0,see=0;
  const g0=gainExp;gainExp=function(n){const r=realm(P.sm),o=g0(n);if(realm(P.sm)>r)len++;return o};const h0=hitMe;hitMe=function(d,...x){const v=P1.hp;h0(d,...x);const l=Math.max(0,v-P1.hp);x[1]?.big?dap+=l:quai+=l};
  const don=()=>{if(qu==='khong')for(const f of foes.filter(f=>!f.boss)){f.m?.root?.removeFromParent();foes.splice(foes.indexOf(f),1)}};
  const buoc=()=>{update(1/60);lo=Math.min(lo,P1.hp/ST.hp*100)},toi=x=>{for(let i=0;i<1500&&Math.abs(P1.x-x)>70&&!P1.dead;i++){keys.left=+(P1.x>x);keys.right=+(P1.x<x);buoc()}keys.left=keys.right=0};
  if(a.moi){for(let i=0;i<120;i++)buoc();$('beat').click();toi(510);$('beat').click();toi(1060);$('beat').click();L.di_duong={sm:P.sm,len,mau_mat:Math.round(quai+dap),mau_con:Math.round(P1.hp/ST.hp*100)}}
  if((P.forgeBeatV1|0)!==3){L.dung='bước '+P.forgeBeatV1+(P1.dead?', chết trên đường':'');return L}
  L.sm_vao=P.sm;L.mau_vao=Math.round(P1.hp/ST.hp*100);len=quai=dap=0;lo=P1.hp/ST.hp*100;let f=null;for(let i=0;i<300&&!(f=foes.find(f=>f.forge&&!f.dead));i++){don();buoc()}L.golem=Math.round(f.max);
  for(;t<150*60;t++){if(P1.dead||f.dead||(P.forgeBeatV1|0)!==3)break;if(a.dung&&f.hp<f.max/2)break;don();keys.left=keys.right=keys.atk=0;const d=P1.x-f.x;
   if(f.open>0){if(!was){was=1;mo++;see=0}see+=1/60;if(see>.4){if(Math.abs(d)>70)keys[d>0?'left':'right']=1;keys.atk=1;if(st==='chieu')for(let i=1;i<8;i++)if(P.sk[i]&&!(P1.cds[i]>0)){useSkill(i);break}}}
   else{was=0;if(f.pulse>=2.4){const m=P1.x-f.mark;if(Math.abs(m)<120)keys[m>=0?'right':'left']=1}else if(f.pulse<2&&Math.abs(d)>150)keys[d>0?'left':'right']=1}buoc()}
  keys.left=keys.right=keys.atk=0;if(a.dung)save();return{...L,ket:P1.dead?'THUA':f.dead?'THẮNG':a.dung?'DỪNG':'HẾT GIỜ',giay:Math.round(t/60),luot_mo:mo,sm_cuoi:P.sm,len_canh_gioi:len,mau_thap:Math.round(lo),mat_vi_quai:Math.round(quai),mat_vi_dap:Math.round(dap),golem_con:Math.round(Math.max(0,f.hp/f.max*100))}},[a,seed,ST0,QU]);
 console.log(ST0,QU,'hạt',seed,JSON.stringify(await tay({moi:1,dung:!!TAI})));
 if(TAI){await p.reload();await mo();console.log(ST0,QU,'hạt',seed,'SAU TẢI LẠI',JSON.stringify(await tay({moi:0})))}await c.close()}
process.exit(0)})()
