const esbuild=require('esbuild'),fs=require('fs')
const js=esbuild.buildSync({entryPoints:['objects.js'],bundle:true,format:'cjs',platform:'node',write:false,external:['three']}).outputFiles[0].text
const geo={},T=require('three'),{MeshBVH}=require('three-mesh-bvh')
const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(target,k)=>target[k]||(()=>{})})
const doc={createElement:()=>({getContext:()=>ctx})}
new Function('module','require','document',js)(geo,require,doc)
const {makeAssembly,harness,makeDetail}=geo.exports
const layers=[...makeAssembly(),harness(0)]
const names=['Taşlar','Yuva','PET','Çerçeve','Ekran','Pi','C3','Güç girişleri','Gövde','Taban','Kablo']
const mm=x=>+x.toFixed(3),box=g=>new T.Box3().setFromObject(g)
function dim(g){let a=box(g);return [a.min.toArray().map(mm),a.max.toArray().map(mm)]}
const I=new T.Matrix4()
function scan(a,b){
 let hits=[]
 for(let u of a.children)for(let v of b.children){
  if(!box(u).intersectsBox(box(v)))continue
  for(let m of [u,v])if(!m.geometry.boundsTree)m.geometry.boundsTree=new MeshBVH(m.geometry,{maxLeafTris:10})
  u.geometry.boundsTree.bvhcast(v.geometry.boundsTree,I,{intersectsTriangles:(t,w)=>{
    if(t.getArea()<1e-10||w.getArea()<1e-10||!t.intersectsTriangle(w))return false
    const z=new T.Box3().setFromPoints([t.a,t.b,t.c]).intersect(new T.Box3().setFromPoints([w.a,w.b,w.c]))
    if(z.isEmpty())return false
    if(process.env.TRIS&&hits.length<1)console.log([t.a,t.b,t.c,w.a,w.b,w.c].map(p=>p.toArray().map(mm).join()).join('|'))
    hits.push([u.material.color.getHexString(),v.material.color.getHexString(),...z.getCenter(new T.Vector3()).toArray().map(mm)])
    return true
  }})
 }
 return hits
}
const data={pairs:0,tests:[],intersections:[],bounds:layers.map((l,i)=>[names[i],...dim(l)])}
for(const [list,kind] of [[layers,'Montaj'],[makeDetail(0,'1001'),'Disk']]){
 for(let i=0;i<list.length-1;i++)for(let j=i+1;j<list.length;j++){
  const hits=scan(list[i],list[j]),pair=kind+' '+(kind==='Montaj'?names[i]+' / '+names[j]:i+' / '+j)
  data.pairs++;data.tests.push([pair,hits.length])
  if(hits.length){console.log(pair,JSON.stringify(hits.slice(0,4)));data.intersections.push({pair,hits})}
 }
}
console.log('Pairs',data.pairs,'intersections',data.intersections.length)
console.log(data.bounds.map(b=>b.join(' ')).join('\n'))
const w=box(layers[10]);data.clearances={front:mm(123-w.max.z),left:mm(w.min.x+209),under:mm(8.34-w.max.y)};console.log(data.clearances);fs.writeFileSync('report.json',JSON.stringify(data,null,1));if(data.intersections.length)process.exitCode=1
