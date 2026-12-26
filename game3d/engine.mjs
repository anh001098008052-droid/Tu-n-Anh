// Run from game3d: npm install --no-save three@0.180.0 three-mesh-bvh@0.9.2 jolt-physics@1.1.2 esbuild@0.25.9
// Then node engine.mjs. Open hanhdong-plus.html. No CDN needed.
import {build} from 'esbuild';
import fs from 'node:fs';
const source = `
import init from 'jolt-physics/wasm-compat';
import {MeshBVH} from 'three-mesh-bvh';
import {BufferGeometry,Float32BufferAttribute,Ray,DoubleSide} from 'three';
let J, grid, size, tree;
const ray=new Ray();
function walls(map){
 const boxes=new Set(), points=[];
 for(const cell of map.values())for(const o of cell)
   if(o.hx>.06 && o.hz>.06 && o.y1>o.y0) boxes.add(o);
 for(const o of boxes){
   const p=[];
   for(let i=0;i<8;i++){
     const a=(i&1?1:-1)*o.hx,b=(i&2?1:-1)*o.hz;
     p.push([o.x+a*o.c+b*o.s,i&4?o.y1:o.y0,o.z-a*o.s+b*o.c]);
   }
   for(const i of [0,1,2,2,1,3,4,5,6,6,5,7,0,1,4,4,1,5,2,3,6,6,3,7,0,2,4,4,2,6,1,3,5,5,3,7])points.push(...p[i]);
 }
 if(!points.length)return null;
 const geo=new BufferGeometry();
 geo.setAttribute('position',new Float32BufferAttribute(points,3));
 return new MeshBVH(geo);
}
function limit(map,x,y,z,fx,fy,fz,d){
 if(grid!==map||size!==map.size){
   grid=map;size=map.size;tree=null;
   try{tree=walls(map)}catch(e){console.warn(e)}
 }
 if(!tree)return d;
 ray.origin.set(x,y,z); ray.direction.set(-fx,-fy,-fz).normalize();
 const hit=tree.raycastFirst(ray,DoubleSide,.02,d+.24);
 return hit?Math.min(d,Math.max(.35,hit.distance-.24)):d;
}
function launch(s,seat,h){
 if(!J||!seat)return;
 const w=Math.max(-4,Math.min(4,s.w||0)), c=Math.cos(h), t=Math.sin(h);
 const spin=new J.Vec3(0,w,0),arm=new J.Vec3(c*seat[0]+t*seat[2],seat[1],c*seat[2]-t*seat[0]);
 const tangent=spin.Cross(arm);
 try{return [.92*s.vx+tangent.GetX(),.92*s.vz+tangent.GetZ(),Math.max(-.55,Math.min(.55,w*.14))]}
 finally{J.destroy(tangent);J.destroy(arm);J.destroy(spin)}
}
globalThis.PhoPhysics={limit,launch,ready:init().then(j=>{J=j;return true}).catch(()=>false)};
`;
const result=await build({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,minify:true,format:'iife',external:['node:module'],platform:'browser',write:false});
const licenses=['three','three-mesh-bvh','jolt-physics'].map(n=>fs.readFileSync('node_modules/'+n+'/LICENSE','utf8')).join('\n');
fs.mkdirSync('vendor',{recursive:true});
fs.writeFileSync('vendor/pho-physics.js','/*\n'+licenses+'\n*/\n'+result.outputFiles[0].text);
const html=fs.readFileSync('hanhdong.html','utf8');
const marker='<script src="js/hd/nhanvat.js">';
if(!html.includes(marker))throw Error('Missing player script');

// Reuse the existing input map and vehicle transitions. Never overwrite the base game.
let player=fs.readFileSync('js/hd/nhanvat.js','utf8');
const edits=[
  [
    "batRag(d, s.vx * 1.02, 2.2 + v * .12, s.vz * 1.02, .5);",
    "const launch = globalThis.PhoPhysics?.launch(s, gheXe(x).p, x.h);\n  batRag(d, launch?.[0] ?? s.vx*.92, Math.min(3.1,.65+Math.abs(v)*.09), launch?.[1] ?? s.vz*.92, launch?.[2] ?? .35*Math.cos(x.h)*Math.sign(s.vx||1)); "
  ],
  [
    "let L = MQ.d; for (let q = .3; q < MQ.d;",
    "let L=globalThis.PhoPhysics?.limit(VAT,ox,oy,oz,fx,fy,fz,MQ.d) ?? MQ.d; for (let q=.3;q<L;"
  ],
  [
    "MQ.dt = L < MQ.dt ? damp(MQ.dt, L, 26, dt) : damp(MQ.dt, L, 4, dt);",
    "MQ.dt = phoSpring(MQ.dt,L,dt);"
  ],
  [
    "if (e.repeat || e.metaKey) return;",
    "if (e.repeat || e.metaKey || (e.code==='KeyV' && (e.ctrlKey || e.altKey))) return;"
  ]
];
for(const [from,to] of edits){
 if(player.split(from).length!==2)throw Error('Unexpected Phố Biển revision: '+from);
 player=player.replace(from,to);
}
player+="\n/* Adapted from Sketchbook src/ts/core/FunctionLibrary.ts, spring.\nMIT License\n\nCopyright (c) 2020 swift502\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE.\n*/\nfunction phoSpring(source,dest,dt) {\n  if (!Number.isFinite(source) || source >= dest) {\n    MQ.springV = MQ.springT = 0;\n    return dest;\n  }\n  let v=MQ.springV||0, t=(MQ.springT||0)+Math.min(dt,.1);\n  while(t>=1/60){\n    v=(v+(dest-source)/32)*.72;\n    source=Math.min(dest,source+v);\n    if(source===dest) v=0;\n    t-=1/60;\n  }\n  MQ.springT=t; MQ.springV=v;\n  return source;\n}\n";
new Function(player);
fs.writeFileSync('js/hd/nhanvat-plus.js',player);
fs.writeFileSync('hanhdong-plus.html',html.replace(marker,'<script src="vendor/pho-physics.js"></script><script src="js/hd/nhanvat-plus.js">'));
