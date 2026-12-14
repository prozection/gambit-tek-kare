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
export function disposeLayer(g){g.traverse(o=>{if(o.isMesh)o.geometry.dispose()})}
function screw(g,x,y,z,r=1.6){
 disk(g,x,y,z,r,.52,silver,24,r*1.1);disk(g,x,y+.27,z,r*.8,.08,mat(0x7d8c8d,.54));for(const a of [-.35,Math.PI/2-.35])rnd(g,x,y+.32,z,r*1.25,.04,r*.21,black).rotation.y=a
}
function post(g,x,y,z,h){
 disk(g,x,y,z,2.4,h,gold,6);disk(g,x,y+h/2+.03,z,1.25,.12,ink,16)
}
function chip(g,x,y,z,w,d,n=10){
 rnd(g,x,y+.67,z,w,1.23,d,black,.19)
 for(let side of [-1,1])for(let i=0;i<n;i++)rnd(g,x+w*(i+.5-n/2)/n,y+.28,z+side*(d/2+.32),w/n*.56,.44,1.05,silver)
 disk(g,x-w*.38,y+1.3,z-d*.32,.38,.04,0xa0abb2,12)
}
function usb(g,x,y,z){
 rnd(g,x,y,z,9.3,3.55,7,silver,.72)
 rnd(g,x,y,z+3.46,7.99,2.32,.23,black,.1)
 rnd(g,x,y,z+3.61,6.6,.59,.22,0x596668)
}
function port(g,x,y,z,w=10){
 rnd(g,x,y+1.5,z,w,3,5,0xf2f1e2,.16);rnd(g,x,y+2,z+1,w-1.6,2.1,3.2,dark)
 for(let i=0;i<4;i++)rnd(g,x-3+i*2,y+2,z+1,.45,.5,3.7,gold)
}
function routeTex(key,bw,bd,seed=51){
 return texture('pcb'+key,1400,800,(c,w,h)=>{
 c.scale(w/bw,h/bd)
 const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 for(let i=0;i<74;i++){
  const x=rand()*bw,z=rand()*bd,dir=rand()>.5?1:-1,length=(.1+rand()*.32)*bw
  c.lineWidth=.21;c.strokeStyle=i%3?'#98dbbd60':'#bbdc7770'
  for(let j=0;j<3;j++){
   let yy=z+j*.57;c.beginPath();c.moveTo(x,yy);c.lineTo(x+dir*length*.4,yy);c.lineTo(x+dir*length*.65,yy+dir*length*.25);c.lineTo(x+dir*length,yy+dir*length*.25);c.stroke()
   c.fillStyle='#b3d4b28a';c.beginPath();c.arc(x,yy,.44,0,TAU);c.fill()
  }
 }
 c.strokeStyle='#e7efdf99';c.lineWidth=.27;c.strokeRect(1,1,bw-2,bd-2)
 })
}
function makeLCD(){
 return texture('lcd',1600,960,c=>{
 c.scale(2,2)
 const rect=(x,y,w,h,fill,r=0)=>{c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 const text=(x,y,s,sz,col='#f4f4e3')=>{c.font='700 '+sz+'px "Segoe UI",Arial';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)}
 rect(0,0,800,480,'#0e201f');rect(448,5,347,232,'#1c3730',14);rect(448,244,347,232,'#1c3730',14)
 for(let j=0;j<8;j++){
  for(let k=0;k<8;k++)rect(22+52*k,12+56*j,52,56,(j+k)%2?'#7fa68f':'#fcf8de')
  text(11,40+56*j,String(8-j),16);text(48+52*j,468,'abcdefgh'[j],16)
 }
 rect(230,68,52,56,'#ffb75a');rect(230,180,52,56,'#80e5b3')
 text(571,36,'GAMBIT MINI',29);text(736,36,'BOT',20,'#ffc56b')
 rect(462,66,154,65,'#f8f6df',8);rect(627,66,154,65,'#284b40',8)
 text(539,98,'09:56',37,'#17322d');text(704,98,'09:53',37)
 rect(462,150,154,58,'#f4af53',7);rect(627,150,154,58,'#284b40',7)
 text(539,179,'Fiziksel',23,'#19332a');text(704,179,'Dokunmatik',20)
 text(551,282,'Hamleler',26);text(738,281,'PGN',20,'#a4d5ba')
 rect(465,310,313,2,'#54816c');text(489,347,'1.',23);text(565,347,'e4',27);text(707,347,'e5',27,'#ffc169')
 rect(462,395,319,56,'#335649',8);text(621,421,'Oyunu incele',24)
 })
}
function reader(g){
 slab(g,-14,-30,29,134,46,1.6,2,mat(0x195344,.23),[],0)
 plane(g,-14,-29.17,29,133,45,routeTex('sensor',133,45,102))
 for(let i of [-78,50])for(let z of [8.8,49]){disk(g,i,-29.04,z,2,.25,gold);screw(g,i,-28.9,z,1.45)}
 for(let j=0;j<4;j++){
  const x=-54+(j%2)*45,z=j<2?18:39.5,y=-25
  rnd(g,x,-28,z,34,2.25,14,black,.25)
  slab(g,x,-25.8,z,40,18,1.6,.6,blue,[],0)
  chip(g,x,y,z,14.4,6.64,12)
  for(let k=0;k<16;k++){
   let xx=x-19.05+2.54*k
   disk(g,xx,y+.075,z+7,.78,.15,gold,12);disk(g,xx,y+.17,z+7,.39,.09,black,10)
  }
  for(let k=0;k<8;k++){
   const xx=x-8.89+2.54*k
   disk(g,xx,y+.07,z-7,.8,.16,gold,12);disk(g,xx,y+.2,z-7,.4,.15,black,10)
  }
  stamp(g,x,y+1.36,z,12,2.45,'4067')
  stamp(g,x-13,y+.1,z,7,4.1,'U'+(j+1))
  for(let k=0;k<3;k++)rnd(g,x+13,y+.55,z+3.4-k*3.4,4,1,1.6,k===0?0xc0ad8e:silver)
 }
 const x=29,y=-24,z=29
 rnd(g,x,-27.6,z,19,3.1,14,black,.55)
 slab(g,x,y-.8,z,22.52,18,1.6,.85,0x142627,[],0)
 chip(g,x-1,y,z,6.3,6.7,9);stamp(g,x-1,y+1.35,z,5.1,2.7,'C3')
 for(let i=0;i<8;i++)for(let s of [-1,1]){
  const X=x-8.89+i*2.54
  disk(g,X,y+.1,z+s*7.62,.87,.23,silver,14);disk(g,X,y+.25,z+s*7.62,.5,.13,ink,12)
 }
 rnd(g,x-9,y+.86,z,2.7,1.7,7.5,0xa7422a)
 rnd(g,x+8.1,y+1.74,z,6.8,3.48,8.8,silver,.52);rnd(g,x+11.52,y+1.74,z,.1,2.4,7.5,black,.05)
 for(let i=0;i<4;i++){let x=14,z=13+i*10;rnd(g,x,-28.2,z,4.2,1.9,2.37,silver);rnd(g,x,-28.08,z,2.55,2,2.37,black);stamp(g,x,-27,z,2,1.33,'103')}
 stamp(g,30,-29,43.5,24,4.6,'ESP32-C3')
 for(let j=0;j<4;j++){
  const xx=-72-30+j*20+33
  rnd(g,xx,-25.82,50.43,10.25,6.64,2.8,ink,.2)
  rnd(g,xx,-22.46,50.43,9.25,.11,2.27,gold)
 }
for(let o of g.children){o.position.add(V(-62,4,34))}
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
function tokenSet(g){
 const order=[3,1,2,4,5,2,1,3]
 for(let j of [0,1,6,7])for(let k=0;k<8;k++){
  const i=(j===0||j===7?order[k]:0)+(j<2?6:0),x=bx-84+k*24,z=-84+j*24+((j===1||j===6)&&k===4?(j===1?48:-48):0)
  chessman(g,x,6.975,z,i)
  disk(g,x,6.765,z,1.9,.38,cu,24);ring(g,x,6.765,z,7.9,5.1,.38,gold,32)
 }
}
function stencil(g){
 const holes=[];for(let i=0;i<64;i++)holes.push([-84+(i%8)*24,-84+(i>>3)*24,9.5])
 slab(g,bx,7.25,0,192,192,1.15,1.75,mat(0x85bcab,.15,.41,.81),holes,0,14)
}
function film(g){
 slab(g,bx,6.23,0,192,192,.35,1,mat(0x599a91,.12,.47,.44))
 for(let i=0;i<64;i++){
  const col=i%8,row=i>>3,x=bx-84+24*col,z=-84+24*row
  disk(g,x,6.49,z,1.44,.16,cu,20);rnd(g,x+6.5,6.49,z,1.6,.16,2.43,gold)
  const lane=x-3-(7-row)*.65
  rnd(g,lane,6.27,(z+95.5)/2,.18,.04,95.5-z,cu)
  rnd(g,(x+lane)/2,6.27,z,x-lane,.04,.16,cu)
  rnd(g,x+6.5,6.18,0,.2,.04,191,gold)
  for(const u of [0,6.5])disk(g,x+u,6.30,z,.14,.24,u?gold:cu,10)
 }
 for(let j=0;j<4;j++){
  const x=bx-72+j*48
  rnd(g,x,6.21,95,9.85,.3,1.92,ink)
  for(let i=0;i<17;i++)rnd(g,x+(i-8)*.5,6.4,95,.26,.04,1.9,gold)
 }
}
function bezel(g){
 slab(g,-13,9.84,0,398,252,3,12,housing,[[13,0,348,199,3.5]],0,12)
 slab(g,-13,11.405,0,396,250,.1,11,lip,[[13,0,349.24,200.24,3.8]],0,12)
 slab(g,-13,11.51,0,394.9,249,.1,10.5,housing,[[13,0,351,202,4.7]],0,12)
 for(let x of [-200,174])for(let z of [-117,117]){
  disk(g,x,11.63,z,3.18,.12,dark);screw(g,x,11.89,z,2.12)
 }
 stamp(g,92,11.65,112,68,6.5,'G A M B I T','#f9efcb')
 rnd(g,131,11.64,112,1,.08,7,cu)
 stamp(g,145,11.65,112,18,6.25,'15.6','#efb369')
 for(let j=0;j<7;j++)rnd(g,-192,11.64,72-j*5.15,12,.09,1.4,dark)
 for(let j=0;j<2;j++){let x=-108+54*j;stamp(g,x,11.66,-115,33,4.4,j?'B    /    PI':'A    /    LCD','#d6e4d7');rnd(g,x,11.67,-121.4,10,.07,1.34,j?cu:gold)}
 for(let x of [-148,-48,64,143])rnd(g,x,7.15,-105,34,2,5,black,.66)
 for(let x of [-120,-72,-24,42,112])rnd(g,x,7.15,105,24,2,5,black,.66)
}
function display(g){
 slab(g,0,1.34,0,355,220,9.28,5.2,black,[],0,12)
 slab(g,0,1.16,0,355.09,220.09,1.04,5.3,0x3e4c4a,[],0)
 const lcd=texture('a1t-screen',1920,1080,c=>{
  c.fillStyle='#0c211d';c.fillRect(0,0,1920,1080)
  c.drawImage(makeLCD().map.image,22*2,12*2,416*2,448*2,24,6,1068,1068)
  c.drawImage(makeLCD().map.image,444*2,0,356*2,960,1112,0,808,1080)
  c.fillStyle='#1b3d34';c.fillRect(1134,44,744,83)
  c.fillStyle='#fff3d4';c.font='bold 54px Arial';c.fillText('GAMBIT  15.6',1162,104)
  c.font='bold 42px Arial';c.fillStyle='#ffb865';c.fillText('BOT',1731,103)
 })
 lcd.transparent=false;lcd.depthWrite=true
 plane(g,0,6,0,345.35,194.26,lcd)
 for(let z of [-56,-31,-6]){
  rnd(g,-177.57,1.2,z,.17,3.58,z===-6?13:9.55,silver,.07)
  rnd(g,-177.7,1.2,z,.11,2.52,z===-6?11.8:8.4,black,.04)
 }
 rnd(g,0,-3.39,48,276,.15,75,0x303b3c,.06)
 stamp(g,0,-3.57,-26,86,8,'A1T   /   1920 × 1080','#c3d6c9',Math.PI/2)
}
function pi(g){
 const cx=60,z=-27
 let holes=[];for(let xx of [-39,19])for(let zz of [-24.5,24.5])holes.push([xx,zz,1.35])
 slab(g,cx,-26,z,85,56,1.6,3,mat(0x23744e,.12,.48),holes,0,10)
 plane(g,cx,-25.17,z,83,54,routeTex('pi',83,54,110))
 for(let xx of [-39,19])for(let zz of [-24.5,24.5])ring(g,cx+xx,-25,z+zz,2.49,1.4,.33,gold,20)
 rnd(g,50,-23.9,-51.5,50.7,2.46,5.25,black)
 for(let i=0;i<20;i++)for(let d of [-1,1])rnd(g,25.87+2.54*i,-20.4,-51.5+1.27*d,.55,9.5,.55,gold)
 rnd(g,41,-24.12,-29,15.2,2,15.2,silver,.65)
 rnd(g,41,-22.09,-29,17.4,1.88,17.4,ink)
 for(let j=0;j<9;j++)rnd(g,33+2*j,-18.68,-29,.93,6.09,17,0x37484e,.14)
 chip(g,60,-25.2,-28,12,12,10)
 stamp(g,59,-23.73,-27,9,3.53,'RAM')
 chip(g,76,-25.2,-32,7.8,7.8,7)
 for(let i=0;i<3;i++){
  const zz=[-46,-28,-9][i],d=i===2?16.2:13.6
  rnd(g,97.75,-17.8,zz,16.9,14.25,d,silver,.56)
  for(let j=0;j<(i===2?1:2);j++){
   let yy=i===2?-17.6:-21.22+6.7*j
   rnd(g,106.34,yy,zz,.29,i===2?10.3:5.4,d-1.7,black)
   rnd(g,106.52,yy-1,zz,.16,1.46,d-2.87,i===1?0x20539c:0x303e3f)
  }
 }
 for(const x of [28,44,57]){
  rnd(g,x,-23.07,-1.69,8.55,4.01,6.67,silver,.55)
  rnd(g,x,-23.07,1.7,7.31,2.65,.21,black,.095)
 }
 rnd(g,70,-22.18,-4,6,6,11,black)
 rnd(g,23,-26.96,-27,11,.27,12,silver)
 stamp(g,70,-25.02,-15,21,4.04,'PI  4B','#f9fdea')
}
function ports(g){
 for(let i=0;i<2;i++){
  const x=-108+i*54
  rnd(g,x,-15,-116,19.5,12,19.8,ink,1.25)
  rnd(g,x,-15,-125.95,15.73,8.22,.13,i?cu:gold)
  rnd(g,x,-15,-126.09,10,4.33,.16,black,.07)
  rnd(g,x,-15,-126.19,7.25,.78,.08,silver)
  stamp(g,x,-8.93,-116,13,4.45,i?'B  PI':'A  LCD','#eedcc1')
 }
}
function tray(g){
 // Rear power ports have two real openings rather than a solid back wall.
 for(let x of [-210.5,184.5])rnd(g,x,-11.5,0,3,39.6,246,housing,.86)
 rnd(g,-13,-11.5,124.5,398,39.6,3,housing,.75)
 let rear=[[-95,3.5,20.78,13.14,1.2],[-41,3.5,20.78,13.14,1.2]]
 for(let j=0;j<19;j++)rear.push([32+j*5.1,-.4,2.2,16,1])
 const o=slab(g,-13,-10,-126,398,39.6,3,2,housing,rear,0)
 o.rotation.x=Math.PI/2
 for(let x of [-200,174])for(let z of [-117,117])post(g,x,-11.61,z,39.42)
 for(let [x,z] of [[-156,-106],[-133,-106],[0,-106],[144,-106],[143,106],[40,106],[11,106],[-164,106]]){
  rnd(g,x,-17.5,z,19,27.7,5.4,lip,.73)
 }
 for(let x of [21,79])for(let z of [-51.5,-2.5])post(g,x,-29.17,z,4.1)
 for(let x of [-140,-12])for(let z of [42.8,83])post(g,x,-29.17,z,4.12)
}
function base(g){
 let vents=[]
 for(let j=0;j<21;j++)vents.push([43+4.73*j,-27,2.17,30,.93])
 for(let j=0;j<20;j++)vents.push([-110+4.7*j,63,2.2,25,.86])
 slab(g,-13,-32.88,0,398,252,3,3.1,housing,vents,0)
 for(let x of [-198,172])for(let z of [-113,113])disk(g,x,-35.74,z,8,2.6,black,42,7)
 stamp(g,74,-34.42,50,100,11,'GAMBIT  /  15.6','#cccfae',Math.PI/2)
}
function loom(g,pts,r,col){
 const v=pts.map(p=>V(...p)),path=new T.CurvePath();let last=v[0]
 for(let k=1;k<v.length-1;k++){
  let b=v[k],radius=Math.min(9,v[k-1].distanceTo(b)*.4,b.distanceTo(v[k+1])*.4)
  const a=b.clone().add(v[k-1].clone().sub(b).setLength(radius)),c=b.clone().add(v[k+1].clone().sub(b).setLength(radius))
  path.add(new T.LineCurve3(last,a));path.add(new T.QuadraticBezierCurve3(a,b,c));last=c
 }
 path.add(new T.LineCurve3(last,v.at(-1)))
 shape(g,new T.TubeGeometry(path,100,r,7),col,0,0,0)
}
export function harness(f=0){
 const g=new T.Group(),a=-84*f,h=117*f,m=18*f
 const cPower=mat(0x223337,.12),video=mat(0x357da1,.17),touch=mat(0x8eabb0,.36)
 for(let z of [-56,-31,-6])rnd(g,-186.36,1.2+m,z,16.8,6.6,z===-6?15.6:12.4,black,1.1)
 for(let x of [28,44])rnd(g,x,-23.07+a,9.63,11.2,6,15.45,black,.77)
 for(let z of [-46,-28])rnd(g,116.8,-21.22+a,z,20,6.61,12.1,black,.66)
 // independent rear power inputs A and B
 loom(g,[[-108,-15+a,-105.28],[-108,-15+a,-99],[-190,-15+a,-99],[-199,-8+m,-91],[-199,1.2+m,-56],[-192,1.2+m,-56]],1.45,cPower)
 loom(g,[[-54,-15+a,-105.28],[-54,-21+a,-80],[5,-21+a,-80],[5,-22+a,24],[28,-23.07+a,24],[28,-23.07+a,14]],1.5,cPower)
 // video and USB touch go to two separate Pi sockets
 loom(g,[[-192,1.2+m,-6],[-201,1.2+m,-6],[-201,-10+a,29],[-183,-10+a,33],[44,-10+a,33],[44,-23.07+a,24],[44,-23.07+a,14]],1.64,video)
 loom(g,[[-192,1.2+m,-31],[-190,-11+a,-46],[-188,-11+a,-70],[142,-11+a,-70],[142,-21.22+a,-46],[123,-21.22+a,-46]],1.24,touch)
 rnd(g,-13.52,-18.26+a,63,15.33,6.16,12,black,.8)
 loom(g,[[123,-21.22+a,-28],[135,-21.22+a,-28],[135,-23+a,63],[-12,-18.26+a,63]],1.25,cPower)
 for(let j=0;j<2;j++){
  const x=30.95+j*5.08
  loom(g,[[x,-15.15+a,-52.77],[x,-8+a,-52.77],[x,-8+a,-61-j*2.7],[-59+j*2.54,-8+a,-61-j*2.7],[-59+j*2.54,-8+a,47],[-41.9+j*2.54,-10+a,47],[-41.9+j*2.54,-18.93+a,55.38]],.56,j?0xeb8b31:0x223134)
 }
 for(let j=0;j<4;j++)for(let k=0;k<17;k++){
  const x=bx-72+48*j+(k-8)*.50,u=bx-30+j*20-62+33+(k-8)*.50
  loom(g,[[x,6.56+h,96.32],[x,6.56+h,117],[x,-11+a,117],[u,-15+a,100],[u,-16+a,89],[u,-18+a,84.43]],.135,k===16?ink:k%2?cu:gold)
 }
 return fuse(g)
}
export function makeAssembly(){return [tokenSet,stencil,film,bezel,display,pi,reader,ports,tray,base].map(fn=>{const g=new T.Group();fn(g);return fuse(g)})}
export function makeDetail(index,code){
 const out=[]
 function layer(fn){let g=new T.Group();fn(g);out.push(fuse(g))}
 layer(g=>chessman(g,0,3,0,index))
 layer(g=>{
  rnd(g,3.25,1.89,0,3.16,1.15,1.7,black,.1)
  for(let i of [-1,1])rnd(g,3.25+i*1.41,1.88,0,.49,1.21,1.8,silver,.07)
  stamp(g,3.25,2.49,0,1.95,.89,code)
  for(let i of [0,6.5]){disk(g,i,1.421,0,.25,.819,cu,18);rnd(g,i?5.71:.79,1.775,0,1.75,.22,.33,cu)}
 })
 layer(g=>{disk(g,0,.80,0,1.9,.38,cu,60);ring(g,0,.80,0,7.9,5.1,.38,gold,64)})
 layer(g=>slab(g,0,1.07,0,24,24,1.15,.42,mat(0x81b3a5,.18,.48,.86),[[0,0,9.5]],0,36))
 layer(g=>{
  slab(g,0,.22,0,24,24,.35,.32,mat(0x9bcdbd,.1,.26,.52))
  disk(g,0,.51,0,1.44,.16,cu,52);rnd(g,6.5,.51,0,1.6,.16,2.43,gold,.04)
  rnd(g,-6,.15,0,12,.05,.17,cu);rnd(g,9,.15,0,6,.05,.17,gold)
  for(let x of [0,6.5])disk(g,x,.24,0,.18,.32,cu)
 })
 layer(g=>{
  slab(g,0,-.37,0,24,24,.7,.5,mat(0xc6e8f4,.12,.19,.56))
  slab(g,0,-1.48,0,24,24,1.5,.5,mat(0x315d4e,.14,.27))
  slab(g,0,-2.98,0,24,24,1.38,.54,dark)
 })
 return out
}


export function guides(points){
 const g=new T.BufferGeometry().setFromPoints(points)
 const seg=new T.LineSegments(g,new T.LineDashedMaterial({color:0x77998d,transparent:true,opacity:.6,dashSize:1.55,gapSize:1.5,depthWrite:false}))
 seg.computeLineDistances();return seg
}
export function floorShadow(){let g=new T.Group();shadow(g,0,0,0,559,361,.26);shadow(g,0,.01,0,488,309,.21);return g}

