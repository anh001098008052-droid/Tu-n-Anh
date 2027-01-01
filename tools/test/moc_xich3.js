// Người chơi thật có bao nhiêu sức mạnh khi tới Lò Rèn Cổ? Tính từ nhiệm vụ và công thức trong game: node moc_xich3.js
const {chromium}=require('playwright');(async()=>{setTimeout(()=>process.exit(1),70000);const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:320,height:200}});await p.goto('file://'+require('path').resolve(__dirname,'../../game/index.html'));await p.waitForFunction(()=>typeof titleScene!=='undefined'&&titleScene,null,{timeout:55000});
const r=await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const out=[];
 for(const race of ['xich','lam'])for(const kieu of ['toi_thieu','co_tinh_anh']){const s=newSave(race,'A',0);s.cn.p0=1;startGame(s);const H=PLANETS[race].maps,moc=[];let e=0;
  // điểm trung bình mỗi quái: gọi đúng hàm sinh quái của game nhiều lần để có tỉ lệ tinh anh thật
  const tb=t=>{if(kieu==='toi_thieu')return F.mobTn(t);const m=MAPS[H[t+1]].mobs[0];let x=0;for(let i=0;i<150;i++){const f=wild(m,1500,t);x+=F.mobTn(t)*(f.hpx||1);f.m?.root?.removeFromParent?.();foes.splice(foes.indexOf(f),1)}return x/150};
  const chi=()=>{for(;;){const k=Object.keys(P.st).sort((a,b)=>P.st[a]-P.st[b])[0],c=F.statCost(P.st[k]);if(c>P.tn)break;P.tn-=c;P.st[k]++}for(const g of [...P.bag])if(!P.eq[g.slot]||P.eq[g.slot].tier<g.tier){P.eq[g.slot]=g;P.bag.splice(P.bag.indexOf(g),1)}recalc()};
  const ghi=n=>{chi();moc.push({moc:n,sm:Math.round(P.sm),canh_gioi:REALMS[realm(P.sm)][1],st:{...P.st},hp:Math.round(ST.hp),dmg:Math.round(ST.dmg)})};
  for(let i=0;i<=QI.a10;i++){P.q=i;const q=QUESTS[i];if(q.id==='a9')ghi('vua_mo_ban_do');if(q.id==='a10'){ghi('gap_boss');break}if(q.t==='kill'||q.t==='collect'){const t=+q.map[1]-1,n=Math.round(q.c/(q.p||1)),v=tb(t);for(let j=0;j<n;j++)gainExp(v)}UI.give(q.rw);UI.modal=null}
  out.push({race,kieu,moc})}
 return {out,nguong:REALMS.slice(0,5),quai:F.mobTn(2),boss:F.mobTn(2)*22,need:MAPS.xich3.need,a9:QI.a9}});
for(const o of r.out)for(const m of o.moc)console.log(o.race,o.kieu,JSON.stringify(m));console.log(JSON.stringify({nguong:r.nguong,quai:r.quai,boss:r.boss,mo_o_nhiem_vu:r.need,a9:r.a9}));process.exit(0)})()
