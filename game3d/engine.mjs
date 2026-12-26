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
fs.writeFileSync('hanhdong-plus.html',html.replace(marker,'<script src="vendor/pho-physics.js"></script>'+marker));
