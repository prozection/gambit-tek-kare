import {T,V,mat,shape,rnd,disk,ring,slab,cable,stamp,plane,texture,shadow,fuse,chessman,gold,cu,silver,black,ink,blue,pcb,ivory,ball} from './base.js'
import {nets,colors} from './pins.js'
const group=()=>new T.Group(),P=2.54,pins={},wireMeshes=[],pale=0xf5f2e8,hole=0x304145,green=mat(0x125546,.1,.38)
function at(name,x,y,z){pins[name]=[x,y,z]}
function terminal(g,n,x,z,label,side){
 rnd(g,x,2.88,z,2.4,2.45,2.4,black,.16)
 rnd(g,x,5.6,z,.6,5.6,.6,gold,.04)
 ring(g,x,1.67,z,1.01,.36,.15,gold,16)
 at(n,x,4.11,z)
 if(side==='L'||side==='R')stamp(g,x+(side==='L'?2.54:-2.54),1.75,z,2.32,1.53,label)
 else stamp(g,x,1.78,z+(side==='T'?2.34:-2.34),2.42,1.55,label)
}
function board(g){
 const x=-43,z=-2
 slab(g,x,.87,z,18,22.52,1.6,.93,mat(0x172125,.05,.6))
 ;['5V','GND','3V3','0','1','2','3','4'].forEach((v,i)=>terminal(g,'C3 · '+(i<3?v:'GPIO'+v),x-7.62,z+(i-3.5)*P,v,'L'))
 ;[20,21,10,9,8,7,6,5].forEach((v,i)=>terminal(g,'C3 · GPIO'+v,x+7.62,z+(i-3.5)*P,''+v,'R'))
 rnd(g,x,3.04,z-9.2,8.94,3.31,6.6,silver,.64);rnd(g,x,3.05,z-12.55,7.45,2.27,.28,ink,.12)
 rnd(g,x,2.44,z+.1,6.48,1.47,6.48,black,.21)
 for(let j=0;j<4;j++)for(let i=-5;i<6;i++)rnd(g,x+(j%2?i*.52:3.34*(j-1)),2.02,z+.1+(j%2?3.34*(j-2):i*.52),j%2?.24:.56,.55,j%2?.56:.24,silver)
 stamp(g,x,3.21,z-.73,5.45,1.55,'ESP32');stamp(g,x,3.21,z+1,4,1.67,'C3')
 for(let j of [-1,1]){
  rnd(g,x+j*2.35,2.34,z+5.52,3.53,1.34,2.88,silver,.15)
  disk(g,x+j*2.35,3.31,z+5.52,.98,.79,ink)
  stamp(g,x+j*2.35,1.73,z+7.55,3.4,1,j===-1?'RST':'BOOT')
  for(let i=0;i<3;i++)rnd(g,x+3.1*j,1.93,z-4.1-.63*i,1.42,.51,.4,0xc79962)
 }
 rnd(g,x,2.41,z+9.85,7,1.33,1.7,0xb64920,.21);rnd(g,x,2.09,z-4.7,1.3,.77,1.66,0x3371bd)
}
function mux(g){
 const x=1,z=-21
 slab(g,x,.86,z,40.5,18,1.6,.69,mat(0x135b9c,.2,.4))
 for(let i=0;i<16;i++){
  const u=x+(7.5-i)*P
  terminal(g,'MUX · C'+i,u,z-7.62,'C'+i,'T')
  cable(g,[[u,1.675,z-4.25],[u*.64,1.675,z-2.85],[u*.56,1.675,z-.2]],.075,0x3387ba,5)
 }
 ;['GND','VCC','EN','S0','S1','S2','S3','SIG'].forEach((v,i)=>terminal(g,'MUX · '+v,x+(i-3.5)*P,z+7.62,v,'B'))
 rnd(g,x,2.72,z,15.4,2.14,6,black,.34)
 for(let j of [-1,1])for(let i=0;i<12;i++){
  let a=x+(i-5.5)*1.27
  rnd(g,a,2.13,z+j*3.54,.58,.68,1.39,silver,.08)
 }
 stamp(g,x,3.82,z,13.55,2.67,'CD74HC4067')
 for(let j of [-1,1]){
  ring(g,x+j*16.92,1.72,z+5.72,1.77,1.17,.16,silver)
  disk(g,x+j*16.92,1.79,z+5.72,1.16,.19,black)
  for(let i=0;i<4;i++){let u=x+j*(10.3+i*1.52);rnd(g,u,1.99,z+1.5,.87,.61,2.6,silver);rnd(g,u,2.07,z+1.5,.9,.72,1.8,i%2?black:0xc9a66c)}
 }
}
function bread(g){
 const z=19
 rnd(g,0,3,z,46.6,6,35.6,pale,.82)
 rnd(g,0,6.02,z,45.9,.05,3.53,0xb4bbb3)
 for(let side of [-1,1])rnd(g,0,6.18,z+side*2,46,.45,.68,0xe5e5dd)
 let labels='ABCDEFGHIJ'
 for(let r=0;r<10;r++){
  const zz=z+(r-4.5)*P+(r<5?-P/2:P/2)
  for(let side of [-1,1])stamp(g,22*side,6.09,zz,1.63,1.7,labels[r],'#354d46')
  for(let c=1;c<=17;c++){
   let x=(c-9)*P
   rnd(g,x,6.04,zz,1.62,.11,1.62,0xc0c7bf,.036);rnd(g,x,6.126,zz,.95,.08,.95,hole)
   at(labels[r]+c,x,6.19,zz)
   if(r==0||r==9)stamp(g,x,6.135,z+(r===0?-15.44:15.44),2.12,1.95,''+c,'#243b33')
  }
 }
 for(const [c,k] of [[2,'g'],[4,'v'],[10,'s'],[15,'w']]){
  let x=(c-9)*P
  for(let j of [-1,1])rnd(g,x+j*1.12,6.1,z-7.62,.17,.1,12.41,colors[k])
  rnd(g,x,6.13,z-1.42,2.38,.13,.26,colors[k])
 }
}
function eye(g,x,y,z,k,small=false){
 const r=small?1.14:1.55
 rnd(g,x,y+.77,z,r*1.27,1.5,r*1.27,black,.14);rnd(g,x,y+2.23,z,r*1.27,2.1,r*1.27,ink,.12)
 rnd(g,x,y+3.3,z,r*.95,.48,r*.95,colors[k],.17)
}
function resistor(g,x,y,z,R){
 const len=6.1
 const ax=(u,w,rad,m)=>{disk(g,x+u,y,z,rad,w,m,24).rotation.z=Math.PI/2}
 ax(0,len,1.07,0x699ec0)
 for(let i of [-1,1])ax(2.45*i,1.25,1.22,0x6da5c4)
 const stripe=[0x612f16,0x171d1d,0x171d1d,R===10?0xd33a22:0x763116,0x602712]
 stripe.forEach((v,i)=>ax([-2.28,-1.23,-.33,.68,2.34][i],.38,(i==0||i==4)?1.24:1.09,v))
}
function harness(n){
 let g=group(),[step,k,u,v]=nets[n]
 if(n===6){
  const [x,y,z]=pins['MUX · GND']
  for(let i=0;i<2;i++)cable(g,[[x+i*P,1.55,z],[x+i*P,3.2,z+2.5],[x+i*P,5.8,z+3.7]],.21,silver)
  rnd(g,x+P/2,6.15,z+3.72,4.46,4.15,1.85,0xd78b25,.74)
  stamp(g,x+P/2,8.26,z+3.72,2.85,1.2,'104','#592d10')
 }else if(n===12){
  const [x,y,z]=pins.C4
  resistor(g,x+P*3,y+1.68,z,10)
  for(let i of [-1,1])cable(g,[[x+3*P+i*3,y+1.68,z],[x+3*P+i*6.96,y+1.68,z],[x+3*P+i*7.58,y+1.29,z],[x+3*P+i*7.62,y,z]],.226,silver)
 }else{
  let [x,y,z]=pins[u],[a,b,c]=pins[v],end=n>13
  eye(g,x,y,z,k);if(!end)eye(g,a,b,c,k)
  let A=[x,y+3.4,z],B=[a,b+(end?0:3.4),c]
  let via=n<3?[[x-3,13+n*1.36,z+2],[-54+n*3,14+n*2,19+n*3],[(x+a)/2,14+n*1.67,22+n*3],[a,13.5,c+2]]:
    n<6?[[x,12,z+3.4],[a+n-5,13.63+n*.3,c-4.36],[a,12,c-1.72]]:
    n<11?[[x+2,13,z+3],[-25+(n-7)*2,13.2+(n-7)*1.87,z*0.49-1],[a-2,14.53,-6.5],[a,11.8,c+2]]:
    n===11?[[x,13,z+3],[5,14,-3],[a,12,c-2]]:
    n===13?[[x+3,12,z+1],[27,11,-16],[25,10,3],[a+2,11,c]]:
    n===14?[[x,12,z+1],[26,13,13],[32,7,8],[a-2,b,c]]:
    [[x,14,z+3],[x+5,16,29],[17,14.5,33],[46,7,29],[a,b+1,c+3]]
  cable(g,[A,...via,B],.55,mat(colors[k],.09,.39),54)
 }
 let q=fuse(g);q.userData.n=n;return q
}
export function assembly(){
 const body=group(),scene=group()
 board(body);mux(body);bread(body)
 const x=49,z=6
 slab(body,x,2.05,z,24,24,4,1.27,green)
 slab(body,x,4.19,z,24,24,.25,.68,0xf3ebd0)
 slab(body,x,4.95,z,24,24,1.14,.91,mat(0x72a594,.03,.43),[[0,0,9.5]],0,22)
 disk(body,x,4.44,z,1.44,.24,cu);rnd(body,x+6.5,4.44,z,1.6,.24,2.43,gold)
 for(let a of [[x-12,x],[x+6.5,x+12]])rnd(body,(a[0]+a[1])/2,4.05,z,a[1]-a[0],.06,.24,0xab693c)
 stamp(body,x-9,5.56,z+9.6,4.4,2.65,'a8')
 at('Merkez',x-11.94,3.37,z);at('Yan · GND',x+6.5,3.1,z+12)
 let pawn=group()
 chessman(pawn,x,5.07,z,0);disk(pawn,x,4.81,z,1.9,.5,cu);ring(pawn,x,4.81,z,7.9,5.1,.5,gold)
 for(let [x,z,w,d] of [[-43,-2,32,39],[1,-21,68,31],[0,19,71,55],[49,6,38,38]])shadow(body,x,-.1,z,w,d,.38)
 scene.add(fuse(body),fuse(pawn))
 for(let i=0;i<nets.length;i++){let q=harness(i);wireMeshes.push(q);scene.add(q)}
 return {scene,pawn,wireMeshes,pins}
}
export function layers(){
 let all=group(),parts=[]
 function add(draw){let g=group();draw(g);all.add(fuse(g));parts.push(g)}
 add(g=>chessman(g,0,3.42,0,0))
 add(g=>{
  resistor(g,3.25,2.12,0,1)
  for(let x of [0,6.5])cable(g,[[x,2.12,0],[x-.2,1.75,0],[x,1.02,0]],.174,silver)
 })
 add(g=>{disk(g,0,.8,0,1.9,.4,cu);ring(g,0,.8,0,7.9,5.1,.4,gold)})
 add(g=>slab(g,0,1.09,0,24,24,1.15,.79,mat(0x76a89a,.06,.47),[[0,0,9.5]],0,30))
 add(g=>{
  slab(g,0,.22,0,24,24,.35,.3,0xf5ebca)
  disk(g,0,.5,0,1.44,.2,cu);rnd(g,6.5,.5,0,1.6,.2,2.43,gold)
  for(let [x,w] of [[-6,12],[9.25,5.5]])rnd(g,x,.05,0,w,.04,.22,0x915431)
 })
 add(g=>slab(g,0,-1.37,0,24,24,2.78,.74,green))
 return {all,parts}
}
