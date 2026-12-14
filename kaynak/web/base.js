import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const V=(...v)=>new T.Vector3(...v)
const TAU=Math.PI*2
const mats=new Map(),geos=new Map(),texs=new Map()
function mat(hex,metalness=.06,roughness=.55,opacity=1){
 if(hex?.isMaterial)return hex
 const k=[hex,metalness,roughness,opacity].join()
 if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:hex,metalness,roughness,opacity,transparent:opacity<1,depthWrite:opacity>=1}))
 return mats.get(k)
}
function shape(g,geom,m,x,y,z){
 const o=new T.Mesh(geom,mat(m));g.add(o);o.position.set(x,y,z);return o
}
function geometry(k,fn){if(!geos.has(k))geos.set(k,fn());return geos.get(k)}
const rnd=(g,x,y,z,w,h,d,m,r=0)=>shape(g,geometry(['box',w,h,d,r].join(),()=>r?new RoundedBoxGeometry(w,h,d,r>1?3:1,r):new T.BoxGeometry(w,h,d)),m,x,y,z)
function disk(g,x,y,z,r,h,m,n=32,r2=r){return shape(g,geometry(['disc',r,h,n,r2].join(),()=>new T.CylinderGeometry(r,r2,h,n)),m,x,y,z)}
function ring(g,x,y,z,ro,ri,h,m,n=48){
 const geom=geometry(['ring',ro,ri,h,n].join(),()=>{const p=new T.Shape();p.absarc(0,0,ro,0,TAU,false);const i=new T.Path();i.absarc(0,0,ri,0,TAU,true);p.holes.push(i);return new T.ExtrudeGeometry(p,{depth:h,bevelEnabled:false,curveSegments:n/2}).rotateX(-Math.PI/2)})
 return shape(g,geom,m,x,y-h/2,z)
}
function rectpath(w,d,r,x=0,z=0,rev=false){
 const a=x-w/2,b=-z-d/2,c=x+w/2,e=-z+d/2,sh=rev?new T.Path():new T.Shape()
 sh.moveTo(a+r,b);sh.lineTo(c-r,b);sh.quadraticCurveTo(c,b,c,b+r);sh.lineTo(c,e-r);sh.quadraticCurveTo(c,e,c-r,e);sh.lineTo(a+r,e);sh.quadraticCurveTo(a,e,a,e-r);sh.lineTo(a,b+r);sh.quadraticCurveTo(a,b,a+r,b);sh.closePath();return sh
}
function slab(g,x,y,z,w,d,h,r,m,holes=[],bev=0,seg=6){
 const path=rectpath(w,d,r)
 for(let p of holes){if(p.length===3){let hole=new T.Path();hole.absarc(p[0],-p[1],p[2],0,TAU,true);path.holes.push(hole)}
 else path.holes.push(rectpath(p[2],p[3],p[4],p[0],p[1],true))}
 const geom=new T.ExtrudeGeometry(path,{depth:h-2*bev,bevelEnabled:!!bev,bevelSegments:3,bevelSize:bev,bevelThickness:bev,curveSegments:seg}).rotateX(-Math.PI/2)
 return shape(g,geom,m,x,y-h/2+bev,z)
}
function cable(g,coords,r,m,segments=16,poly=false){
 const vs=coords.map(p=>V(...p));let curve
 if(poly){curve=new T.CurvePath();for(let i=1;i<vs.length;i++)curve.add(new T.LineCurve3(vs[i-1],vs[i]))}
 else curve=new T.CatmullRomCurve3(vs)
 return shape(g,new T.TubeGeometry(curve,segments,r,8),m,0,0,0)
}
const gold=mat(0xe39c42,.64,.34),cu=mat(0xce6028,.50,.42),silver=mat(0xd1d7d9,.74,.3),housing=mat(0x144137,.25,.4),lip=mat(0x28594d,.27,.39),black=mat(0x131b1c,.17,.42),ink=mat(0x1e3231,.2),dark=mat(0x132625),pcb=mat(0x096657,.24,.46),blue=mat(0x236e94,.27,.38),silk=0xc4e4cb,ivory=mat(0xf3e7c7,.06,.52)
const bx=-72,bz=0
function texture(tag,w,h,draw){
 if(texs.has(tag))return texs.get(tag)
 const ca=document.createElement('canvas');ca.width=w;ca.height=h;const c=ca.getContext('2d');draw(c,w,h)
 const t=new T.CanvasTexture(ca);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.03,depthWrite:false,side:T.DoubleSide})
 texs.set(tag,m);return m
}
function plane(g,x,y,z,w,d,m,rot=-Math.PI/2){
 const q=shape(g,geometry(['plane',w,d].join(),()=>new T.PlaneGeometry(w,d)),m,x,y,z);q.rotation.x=rot;return q
}
const stamp=(g,x,y,z,w,d,str,color='#f5fbef',rot=-Math.PI/2)=>plane(g,x,y,z,w,d,texture('t'+str+color,Math.max(96,Math.round(96*w/d)),96,(c,W,H)=>{c.fillStyle=color;c.font='bold 77px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(str,W/2,H/2,W-6)}),rot)
function shadow(g,x,y,z,w,d,k=.5){
 const m=texture('sh'+k,128,128,c=>{let grad=c.createRadialGradient(64,64,5,64,64,64);grad.addColorStop(0,'rgba(9,24,17,'+k+')');grad.addColorStop(1,'rgba(9,24,17,0)');c.fillStyle=grad;c.fillRect(0,0,128,128)})
 return plane(g,x,y,z,w,d,m)
}
function fuse(g){
 g.updateMatrixWorld(true)
 const list=new Map()
 g.traverse(o=>{if(!o.isMesh)return
  let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
  geo.applyMatrix4(o.matrixWorld)
  let a=list.get(o.material)||[];a.push(geo);list.set(o.material,a)
 })
 g.clear()
 for(let [m,a] of list){
  let merged=a.length===1?a[0]:mergeGeometries(a,false)
  const o=new T.Mesh(merged,m);g.add(o);if(a.length>1)for(let geo of a)geo.dispose()
 }
 const b=new T.Box3().setFromObject(g)
 g.userData.bounds=b
 return g
}
// All dimensions in mm. Display glass centred at x=z=0, top face at Y=6.
function ball(g,x,y,z,r,m,fy=1){
 const o=shape(g,geometry('sph'+r,()=>new T.SphereGeometry(r,20,14)),m,x,y,z);o.scale.y=fy;return o
}
const darkPiece=mat(0x263336,.2,.3),whitePiece=mat(0xffedc5,.08,.42)
function chessman(g,x,y,z,index){
 const k=index%6,col=index<6?whitePiece:darkPiece,accent=index<6?cu:gold
 const hh=[13,14,18,16,22,25][k]
 function revolve(points){
  const geom=geometry('xl'+JSON.stringify(points),()=>new T.LatheGeometry(points.map(([r,a])=>new T.Vector2(r,a)),32))
  shape(g,geom,col,x,y,z)
 }
 revolve([[0,0],[8.65,0],[9,.36],[9,1.52],[8.56,1.9],[8.68,2.38],[8,3.04],[7,3.72],[6.68,4.35],[6.69,4.85],[5.6,5.25],[4.12,hh*.52],[3.3,hh*.73],[3.48,hh-1.6],[5.7,hh-1.1],[6,hh-.48],[5.62,hh],[0,hh]])
 disk(g,x,y+1.79,z,8.94,.39,accent,32)
 disk(g,x,y+hh+.25,z,4.95,.58,accent,32)
 const Y=hh+y
 if(k===0)ball(g,x,Y+4.41,z,5.08,col)
 if(k===1){
  const path=new T.Shape()
  const outline=[[-6,0],[-5,4],[-1,8],[.45,8],[.88,7],[3,6],[5,4.9],[7.25,6],[7.48,8.76],[4.3,12.77],[3.1,13.91],[2,17],[-.4,15.4],[-3.9,14.4],[-6,11.45],[-7.1,6],[-6.59,2],[-6,0]]
  outline.forEach(([a,b],n)=>n?path.lineTo(a,b):path.moveTo(a,b))
  const o=shape(g,geometry('horse',()=>new T.ExtrudeGeometry(path,{depth:4.7,bevelEnabled:true,bevelSegments:2,bevelSize:.52,bevelThickness:.75}).translate(0,0,-2.35)),col,x,Y+.41,z)
  const angle=index<6?1.16:-1.98
  o.rotation.y=angle
  for(let side of [-1,1])ball(g,x+Math.cos(angle)*1.57+Math.sin(angle)*3.09*side,Y+12.6,z-Math.sin(angle)*1.57+Math.cos(angle)*3.09*side,.62,accent)
 }
 if(k===2){
  ball(g,x,Y+5.25,z,5.25,col,1.25)
  disk(g,x,Y+10.34,z,1.13,5.1,col,28,4.93);ball(g,x,Y+13.3,z,1.52,accent)
  cable(g,[[x-2.8,Y+6.6,z+4.4],[x-.2,Y+8.8,z+4.92],[x+2.6,Y+11,z+2.97]],.46,accent,9)
 }
 if(k===3){
  disk(g,x,Y+3.46,z,6.65,6.4,col,32,5.26);disk(g,x,Y+7.13,z,7.15,1.55,col)
  for(let n=0;n<6;n++){const q=n*Math.PI/3;rnd(g,x+Math.sin(q)*5.65,Y+9,z+Math.cos(q)*5.65,3.8,3,2.58,col,.32).rotation.y=q}
 }
 if(k===4){
  disk(g,x,Y+4,z,6.66,7.9,col,36,3.8);disk(g,x,Y+7.65,z,6.92,1,accent)
  for(let q=0;q<8;q++)ball(g,x+5.9*Math.sin(q*.7854),Y+8.7,z+5.9*Math.cos(q*.7854),1.25,col)
  ball(g,x,Y+8.67,z,3.74,col);ball(g,x,Y+12.64,z,1.53,accent)
 }
 if(k===5){
  disk(g,x,Y+3.62,z,5,6.74,col,28,3.4);ball(g,x,Y+6.33,z,5.5,col,.75)
  rnd(g,x,Y+13,z,2.6,8.8,2.6,accent,.45);rnd(g,x,Y+14.5,z,7,2.5,2.6,accent,.38)
 }
}

export {T,mat,shape,rnd,disk,ring,slab,cable,stamp,plane,texture,shadow,fuse,chessman,gold,cu,silver,black,ink,blue,pcb,ivory,ball}
