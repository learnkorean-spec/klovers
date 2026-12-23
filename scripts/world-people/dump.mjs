import fs from "fs"; import path from "path";
const el=()=>({addEventListener(){},removeEventListener(){},setAttribute(){},style:{}});
globalThis.self=globalThis; globalThis.window=globalThis; globalThis.document={createElementNS:el,createElement:el};
const T=new URL("../../node_modules/three/",import.meta.url).href;
const THREE=await import(T+"build/three.module.js"); const {FBXLoader}=await import(T+"examples/jsm/loaders/FBXLoader.js");
export function load(f){ const w=console.warn; console.warn=()=>{}; const b=fs.readFileSync(f); const g=new FBXLoader().parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),""); console.warn=w; return g; }
const [,,f,out]=process.argv;
const g=load(f); g.updateMatrixWorld(true);
const meta={meshes:[],bones:[]}; const bufs={};
g.traverse(o=>{ if(o.isBone){ meta.bones.push({name:o.name,parent:o.parent?.isBone?o.parent.name:null,world:o.matrixWorld.toArray()}); }});
let mi=0;
g.traverse(o=>{ if(!o.isMesh) return; const ge=o.geometry; const k="m"+(mi++); const m={name:o.name,key:k,mats:[].concat(o.material).map(x=>x.name),groups:ge.groups,skinned:!!o.isSkinnedMesh,world:o.matrixWorld.toArray(),n:ge.attributes.position.count,index:!!ge.index};
  for(const a of ["position","normal","uv","skinIndex","skinWeight"]) if(ge.attributes[a]) { const A=Float32Array.from(ge.attributes[a].array); fs.writeFileSync(`${out}.${k}.${a}.bin`,Buffer.from(A.buffer)); }
  if(o.isSkinnedMesh){ m.bones=o.skeleton.bones.map(b=>b.name); m.inv=o.skeleton.boneInverses.map(x=>x.toArray()); m.bind=o.bindMatrix.toArray(); }
  if(ge.morphAttributes.position){ m.morphs=ge.morphAttributes.position.map((a,i)=>a.name||""); m.dict=o.morphTargetDictionary; m.rel=ge.morphTargetsRelative; const all=new Float32Array(m.n*3*m.morphs.length); ge.morphAttributes.position.forEach((a,i)=>all.set(a.array,i*m.n*3)); fs.writeFileSync(`${out}.${k}.morph.bin`,Buffer.from(all.buffer)); }
  meta.meshes.push(m); });
fs.writeFileSync(out+".json",JSON.stringify(meta));
console.log(f.split("/").pop(), meta.meshes.map(m=>`${m.name} n=${m.n} mats=${m.mats} groups=${JSON.stringify(m.groups)} idx=${m.index} morphs=${m.morphs?.length} bones=${m.bones?.length}`).join("\n  "));
if(process.argv[4]) { console.log(meta.bones.map(b=>b.name).join(" ")); console.log(Object.keys(meta.meshes[0].dict||{}).join(" ")); }
