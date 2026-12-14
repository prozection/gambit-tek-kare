import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {V,makeAssembly,makeDetail,harness,disposeLayer,guides,floorShadow} from './objects.js'
import {parts,closeup,codes,nominal,tokenName,resistance,selectToken,id} from './data.js'
import {budget} from './budget.js'
import {startSchematic} from './wiring.js'
const $=s=>document.getElementById(s),all=s=>[...document.querySelectorAll(s)],on=(s,f)=>$(s).onclick=f
const ico=k=>ASSETS.icons[k],canvas=$('canvas'),stage=$('stage')
let renderer,ctx,gl
try{
 gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'})
 if(gl)renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true,preserveDrawingBuffer:true})
}catch(e){console.warn(e)}
const fallback=!renderer
if(fallback)ctx=canvas.getContext('2d')
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,2200)
const ray=new T.Raycaster(),XYZ=V(0,0,0)
const screenLight=new T.HemisphereLight(0xfffcf6,0xc0d7d0,.89)
const key=new T.DirectionalLight(0xfff8ea,1.28),fill=new T.DirectionalLight(0xe4f6ff,.5)
key.position.set(45,180,75);fill.position.set(-80,65,-105)
scene.add(key,fill,screenLight)
if(renderer){
 const env=new RoomEnvironment(),pm=new T.PMREMGenerator(renderer)
 scene.environment=pm.fromScene(env,.04).texture;scene.environmentIntensity=.43
 pm.dispose();env.dispose()
}
const tree=[makeAssembly(),makeDetail(0,codes[0])]
budget(ico)
let ground=floorShadow();scene.add(ground)
let cableSet=null,lastWire=-200,lines=null,lastLines=''
for(let a of tree)for(let [i,g] of a.entries()){g.userData.which=i;scene.add(g)}
const offsets=[[242,177,117,63,18,-84,-84,-84,-198,-279],[21,15,7,0,-7.7,-16]]
const names=[parts,closeup]
const saved=[
 {hidden:new Set(),pick:-1,solo:-1,f:0,labels:true,wires:false,inside:false},
 {hidden:new Set(),pick:-1,solo:-1,f:.92,labels:true,wires:false}
]
let mode=0,s=saved[mode],node=tree[0],piece=0,pitch=.486,yaw=.48,zoom=1,panX=0,panY=0
let W=0,H=0,dpr=1,cx=0,cy=0,scale=1,angle='3B',raf=0,spin=false,motion=null,turn=null,previous=0,wantPNG=false
let anchor=V(),scratch=V(),extent={w:0,h:0},visible=[],pinNodes=[],hover=-1
const viewModes={'3B':[.48,.486],'Üst':[0,Math.PI/2-.0001],'Ön':[0,0],'Sağ':[Math.PI/2,0],'Alt':[0,-Math.PI/2+.0001]}
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
const ease=t=>t*t*(3-2*t)
const signNum=i=>id(i)
const thumbKey=(m,i)=>m+'-'+i+(m===1&&i<2&&piece?'-p'+piece:'')
const images={}
function pic(m,i,a){
 const k=thumbKey(m,i)+'-'+a
 if(!images[k]&&ASSETS.renders[k]){
  let im=images[k]=new Image();im.onload=request;im.src=ASSETS.renders[k].url
 }
 return images[k]
}
function toast(msg,ms=2400){
 clearTimeout(toast.timeout);$('toast').hidden=false;$('toast').textContent=msg
 toast.timeout=setTimeout(()=>$('toast').hidden=true,ms)
}
const visibility=i=>s.solo!==-1?s.solo===i:!s.hidden.has(i)
function changePiece(i){
 if(piece===i)return
 piece=i
 for(const o of tree[1]){scene.remove(o);disposeLayer(o)}
 tree[1]=makeDetail(piece,codes[piece])
 tree[1].forEach((o,j)=>{o.userData.which=j;scene.add(o)})
 if(mode===1){node=tree[1];refreshList();request()}
}
function changePage(idx){
 if(mode!==idx){stopMotion();stopSpin();turn=null;hover=-1}
 mode=idx;all('nav [data-mode]').forEach((b,i)=>{b.classList.toggle('on',i===idx);b.setAttribute('aria-pressed',String(i===idx))})
 $('viewer').hidden=mode===2;$('circuit').hidden=mode!==2
 if(idx===2){schema.open(piece);window.scrollTo(0,0);return}
 s=saved[mode];node=tree[mode]
 $('quick').hidden=mode!==0;$('pieceType').hidden=mode===0;$('wireSwitch').hidden=mode!==0
 $('asideTitle').textContent=mode?'Taşın yapısı':'Parçalar'
 if(mode){$('pieceType').innerHTML='<select aria-label="Taş türü" id="type"></select>';selectToken($('type'),piece);$('type').onchange=e=>changePiece(+e.target.value)}
 refreshList();home(true);resize();window.scrollTo(0,0)
}
const schema=startSchematic(changePage,changePiece,ico)
all('nav [data-mode]').forEach(b=>b.onclick=()=>changePage(+b.dataset.mode))
const defaultMsg='Kasa içi görünümünde Pi kartını,, okuyucuyu ve kablo yollarını görebilirsin. Parçaya çift dokunarak tek başına incele.'
function details(){
 const i=s.pick,row=names[mode][i]
 let link=i>=0&&row[4],a=mode===1?resistance(piece)+'  /  '+nominal[piece]+' mV':null
 if(!row){
 $('info').innerHTML=mode?'<div class="kicker">TAŞ KODU &nbsp; / &nbsp; '+ 'PNBRQKpnbrqk'[piece]+'</div><h2>'+tokenName(piece)+'</h2><p>Disk direnci '+resistance(piece)+'. Ölçüm için yazılımdaki nominal değer '+nominal[piece]+' mV.</p><div class="links"><button id="nextLink">'+ico('waypoints')+'Devrede gör</button></div>':'<div class="kicker">15,6 İNÇ &nbsp; / &nbsp; PROTOTİP</div><h2>'+(s.inside?'Gövde içindeki bağlantılar':'398 × 252 × 50 mm')+'</h2><p>'+(s.inside?'Mavi hat görüntüyü, gri hat dokunmayı, turuncu hat taş verisini taşır. A ekranın, B Raspberry Pi’nin güç girişidir.':'Tahta 192 × 192 mm. USB güç kaynakları dışarıda. İç bağlantıları görmek için Kasa içi düğmesini seç.')+'</p><div class="values"><span>24 mm kare</span><span>Ø 18 mm</span><span>Haricî güç</span></div>'
 if(mode)on('nextLink',()=>changePage(2))
 return
 }
 const sub=(mode===1&&i===1)?a:row[2]
 $('info').innerHTML='<div class="kicker">'+id(i)+' &nbsp; / &nbsp; '+sub+'</div><h2>'+row[1]+'</h2><p>'+row[3]+'</p><div class="links"><button class="primary" id="isolate">'+ico(s.solo===i?'layers':'focus')+(s.solo===i?'Tümü':'Yalnız göster')+'</button>'+(link?'<button id="nextLink">'+row[4]+ico('arrow-right')+'</button>':'')+'</div>'
 on('isolate',()=>isolate(i))
 if(link)on('nextLink',()=>changePage(!mode&&[0,1,4].includes(i)?1:2))
}
function refreshList(){
 const rows=names[mode],num=rows.length
 $('amount').textContent=String(num-s.hidden.size)+' / '+num
 $('list').innerHTML=rows.slice(0,num).map((p,i)=>{
 const thumb=ASSETS.renders[thumbKey(mode,i)+'-3B']
 return '<div class="part" data-idx="'+i+'"><button class="selectPart" title="'+p[1]+'"><span class="thumb">'+(thumb?'<img alt="" src="'+thumb.url+'">':ico('layers'))+'</span><span class="num">'+id(i)+'</span><strong>'+p[1]+'</strong></button><button class="visibility"></button></div>'
 }).join('')
 $('labels').innerHTML=rows.map((p,i)=>'<button class="pin" data-part="'+i+'"><b>'+signNum(i)+'</b><span>'+p[0]+'</span></button>').join('')
 pinNodes=all('.pin')
 all('.part').forEach((r,i)=>{
  const b=r.firstElementChild
  b.onclick=()=>pick(i);b.ondblclick=()=>isolate(i);r.lastElementChild.onclick=()=>toggle(i)
  r.onmouseenter=()=>{hover=i;request()};r.onmouseleave=()=>{hover=-1;request()}
 })
 pinNodes.forEach((b,i)=>{b.onclick=()=>pick(i);b.ondblclick=()=>isolate(i)})
 update()
}
function update(){
 if(mode>1)return
 all('.part').forEach((r,i)=>{
  const v=visibility(i),b=r.lastElementChild
  r.classList.toggle('active',i===s.pick);r.classList.toggle('invisible',!v)
  r.firstElementChild.setAttribute('aria-pressed',String(s.pick===i))
  b.innerHTML=ico(v?'eye':'eye-off');b.title=names[mode][i][1]+(v?' gizle':' göster')
  b.setAttribute('aria-label',b.title)
 })
 $('amount').textContent=node.filter((_,i)=>visibility(i)).length+' / '+node.length
 for(const [b,on] of [['labelSwitch',s.labels],['wireSwitch',s.wires],['spin',spin]]){
  $(b).classList.toggle('on',on);$(b).setAttribute('aria-pressed',String(on))
 }
 $('wireSwitch').disabled=s.solo!==-1;$('single').hidden=s.solo<0;$('control').hidden=s.solo!==-1
 $('labelSwitch').disabled=s.solo>=0
 details();track();request()
}
function pick(i){
 if(i===s.pick&&s.solo<0)i=-1
 if(i<0){if(s.solo>=0)return;s.pick=-1}
 else{s.hidden.delete(i);s.pick=i;if(s.solo>=0){s.solo=i;home(true);}}
 update()
}
function isolate(i){
 if(s.solo===i){s.solo=-1;s.pick=-1}else{s.pick=s.solo=i;s.hidden.delete(i)}
 stopMotion();hover=-1;home(true);update()
}
function toggle(i){
 if(s.solo>=0){
  const was=s.solo;s.solo=-1
  if(i===was)s.hidden.add(i)
  else{s.hidden.clear();node.forEach((g,j)=>{if(j!==i&&j!==was)s.hidden.add(j)})}
  home(true)
 }else if(s.hidden.has(i))s.hidden.delete(i)
 else if(node.filter((g,j)=>visibility(j)).length>1)s.hidden.add(i)
 else return toast('En az bir parçayı görünür bırak.')
 if(s.hidden.has(s.pick))s.pick=-1;hover=-1;update()
}
function markQuick(p){
 for(let [k,v] of [['inside',s.inside],['sealed',!s.inside&&!p&&!s.hidden.size],['loose',!s.inside&&p>50&&!s.hidden.size]]){
  const active=!!v&&s.solo<0
  $(k).classList.toggle('on',active);$(k).setAttribute('aria-pressed',String(active))
 }
}
function exitInside(){
 s.inside=false;s.hidden.clear();s.pick=-1;s.wires=false;home(false);update()
}
function siteView(type){
 stopMotion();stopSpin();s.solo=s.pick=hover=-1;s.hidden.clear()
 s.inside=type==='inside';s.wires=type==='inside';s.labels=true
 if(s.inside){
  for(let i=0;i<5;i++)s.hidden.add(i)
  s.f=0;preset('Üst',true)
  if(!fallback){pitch=1.21;yaw=.10;markCamera('')}
 }else{
  home(false);animateSpread(type==='sealed'?0:1)
 }
 update()
}
on('sealed',()=>siteView('sealed'));on('inside',()=>siteView('inside'));on('loose',()=>siteView('loose'))
on('resetParts',()=>{s.pick=s.solo=hover=-1;s.hidden.clear();s.labels=true;s.inside=false;s.wires=false;s.f=mode?.92:.9;stopMotion();refreshList();home(true)})
on('all',()=>{s.solo=-1;s.hidden.clear();s.pick=-1;s.inside=false;home(true);update()})
on('labelSwitch',()=>{s.labels=!s.labels;update()})
on('wireSwitch',()=>{
 if(!s.inside&&(!s.f||fallback)){siteView('inside');return}
 s.wires=!s.wires
 if(s.wires){s.hidden.delete(5);s.hidden.delete(6);s.hidden.delete(7)}
 update()
 if(s.wires&&s.f)toast('Kablolar açıklığı göstermek için uzar. Gerçek yerleşim için Kasa içi görünümünü seç.',2600)
})

function track(){
 const percent=Math.round(100*s.f)
 if(!mode)markQuick(percent)
 $('spread').value=percent;$('spread').style.setProperty('--v',percent+'%')
 $('out').textContent='%'+percent
}
function stopMotion(){motion=null;$('run').innerHTML=ico('play');$('run').title='Açılma ve kapanma animasyonu'}
function animateSpread(to){
 if(s.solo>=0||mode===2)return
 if(!mode&&s.inside)exitInside()
 if(Math.abs(to-s.f)<.001){stopMotion();return}
 motion={from:s.f,to,start:performance.now(),duration:Math.max(330,Math.abs(to-s.f)*1950)}
 $('run').innerHTML=ico('pause');$('run').title='Animasyonu duraklat';request()
}
on('run',()=>motion?stopMotion():animateSpread(s.f>.5?0:1))
on('open',()=>animateSpread(1));on('closed',()=>animateSpread(0))
$('spread').oninput=e=>{const val=e.target.value/100;stopMotion();if(!mode&&s.inside)exitInside();s.f=val;track();request()}
function stopSpin(){spin=false;$('spin').classList.remove('on');$('spin').setAttribute('aria-pressed','false')}
function markCamera(c){angle=c;all('[data-cam]').forEach(b=>b.classList.toggle('on',b.dataset.cam===c))}
function home(instant=false){preset('3B',instant)}
function preset(name,instant=false){
 stopSpin();let [az,el]=viewModes[name]
 if(mode&&name==='3B')el=.42
 markCamera(name);turn=null
 if(instant||fallback){yaw=az;pitch=el;zoom=1;panX=panY=0}
 else turn={az:yaw,el:pitch,d:yaw+Math.atan2(Math.sin(az-yaw),Math.cos(az-yaw)),b:el,t:performance.now(),x:panX,y:panY,z:zoom}
 request()
}
all('[data-cam]').forEach(b=>b.onclick=()=>preset(b.dataset.cam))
on('fit',()=>home());on('spin',()=>{if(fallback)return;spin=!spin;turn=null;if(spin){markCamera('');if(Math.abs(pitch)>1.3)pitch=.52}update()})
function zoomBy(mult,x=cx,y=cy){
 const z=clamp(zoom*mult,.48,6.5);turn=null
 panX=(panX-(x-cx))*z/zoom+(x-cx);panY=(panY-(y-cy))*z/zoom+(y-cy);zoom=z;request()
}
on('plus',()=>zoomBy(1.25));on('minus',()=>zoomBy(.8))
function resize(){
 if(mode>1)return
 W=stage.clientWidth;H=stage.clientHeight
 if(!W||!H)return
 dpr=Math.min(devicePixelRatio||1,2)
 if(renderer){renderer.setPixelRatio(dpr);renderer.setSize(W,H,false)}
 else {canvas.width=Math.ceil(W*dpr);canvas.height=Math.ceil(H*dpr)}
 $('leaders').setAttribute('viewBox','0 0 '+W+' '+H)
 request()
}
const bySize=new ResizeObserver(resize);bySize.observe(stage)
function cleanup(o){if(!o)return;scene.remove(o);o.traverse(c=>{if(c.geometry)c.geometry.dispose()})}
function layout(){
 const f=s.f
 for(let arr of tree)for(let g of arr)g.visible=false
 visible=[]
 node.forEach((g,i)=>{
  g.position.y=f*offsets[mode][i]
  g.visible=visibility(i)
  if(g.visible)visible.push(g)
 })
 const wire=!mode&&s.wires&&s.solo<0&&visibility(5)&&visibility(6)&&visibility(7)
 if(wire&&!fallback&&(Math.abs(f-lastWire)>.003||f===0&&lastWire!==0||f===1&&lastWire!==1)){
   cleanup(cableSet);cableSet=harness(f);scene.add(cableSet);lastWire=f
 }
 if(cableSet)cableSet.visible=wire

 const showLines=s.solo<0&&f>.12&&s.labels&&visible.length>1&&Math.abs(pitch)<1.32
 const lineKey=[mode,Math.round(f*200),showLines,...s.hidden].join()
 if(lineKey!==lastLines){
  if(lines){lines.material.dispose();cleanup(lines);lines=null}
  lastLines=lineKey
  if(showLines){
   let pts=[]
   function corners(x,z,ox,oz,y0,y1){for(let i of [-1,1])for(let j of [-1,1])pts.push(V(ox+x*i,y0,oz+z*j),V(ox+x*i,y1,oz+z*j))}
   if(!mode){
    corners(187,117,-13,0,-24-198*f,8+63*f)
    corners(95,95,-72,0,6+18*f,7+177*f)
   }else{
    corners(11.6,11.6,0,0,-.8-16*f,.8)
    for(let x of [0,6.5])pts.push(V(x,.5-7.7*f,0),V(x,3+21*f,0))
   }
   lines=guides(pts);if(mode){lines.material.dashSize=.14;lines.material.gapSize=.13}scene.add(lines)
  }
 }
 ground.visible=!mode&&s.solo<0&&visibility(8)&&pitch>.1
 ground.position.set(-13,-37.4-(visibility(9)?279:198)*f,0)
 const dir=V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
 camera.position.copy(dir).multiplyScalar(750);camera.lookAt(XYZ);camera.updateMatrixWorld()
 const h=V(1,0,0).applyQuaternion(camera.quaternion),v=V(0,1,0).applyQuaternion(camera.quaternion)
 let xmin=1e5,xmax=-1e5,ymin=1e5,ymax=-1e5
 for(let g of visible){
  const {min:a,max:b}=g.userData.bounds
  for(let x of [a.x,b.x])for(let y of [a.y,b.y])for(let z of [a.z,b.z]){
   scratch.set(x,y,z).add(g.position)
   const xx=scratch.dot(h),yy=scratch.dot(v)
   xmin=Math.min(xmin,xx);xmax=Math.max(xmax,xx);ymin=Math.min(ymin,yy);ymax=Math.max(ymax,yy)
  }
 }
 const mobile=W<=610
 const spacing=s.labels&&s.solo<0?(s.inside?1:ease(clamp(f/.52,0,1))):0
 const pad=mobile?24+23*spacing:67+(Math.min(W*.209,176)-67)*spacing
 let top=mode?(mobile?61:77):W<840?(mobile?104:119):77,bottom=s.solo<0?(mobile?99:128):102
 const availH=H-top-bottom
 const mx=(xmin+xmax)/2,my=(ymin+ymax)/2
 extent.w=xmax-xmin;extent.h=ymax-ymin
 scale=zoom*Math.min((W-pad*2)/extent.w,availH/extent.h)
 cx=W/2-(mobile?4:5);cy=(top+H-bottom)/2
 anchor.copy(h).multiplyScalar(mx-panX/scale+(W/2-cx)/scale).addScaledVector(v,my+panY/scale+(cy-H/2)/scale)
 camera.position.copy(anchor).addScaledVector(dir,750)
 camera.left=-W/2/scale;camera.right=-camera.left;camera.top=H/2/scale;camera.bottom=-camera.top
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
function project(v){v.project(camera);return {x:(1+v.x)*W/2,y:(1-v.y)*H/2}}
function toScreen(o){return project(o.userData.bounds.getCenter(V()).add(o.position))}
function pointFor(o,right){
 const box=o.userData.bounds,pos=o.position,{min:a,max:b}=box
 const center=box.getCenter(V()).add(pos),size=box.getSize(V()),h=V(1,0,0).applyQuaternion(camera.quaternion)
 const v=V(0,1,0).applyQuaternion(camera.quaternion)
 const sign=right?1:-1
 if(Math.abs(h.x)>.001||Math.abs(h.z)>.001){
  const edge=Math.min(size.x/(2*Math.abs(h.x)||.0001),size.z/(2*Math.abs(h.z)||.0001))
  center.addScaledVector(h,sign*edge*.96)
 }
 center.y+=pitch>=0?(b.y-a.y)*.35:-(b.y-a.y)*.35
 return project(center)
}
let pinDraw=[]
function overlay(){
 let segments='',low=W<=610,top=low?70:89,bottom=H-(low?106:140)
 let showPins=s.labels&&s.solo<0&&(s.f>.115||s.inside)
 let sides=[[],[]];pinDraw=[]
 pinNodes.forEach(b=>b.hidden=true)
 const best=hover>=0?hover:s.pick
 if(showPins||best>=0&&s.solo<0)for(let g of visible){
  let i=g.userData.which
  if(!showPins&&i!==best)continue
  let side=!mode&&i===7?0:(i%2===1)?1:0
  if(!mode&&i<3&&Math.cos(yaw)<0)side=1-side
  const p=pointFor(g,!!side)
  if(p.y<top-42||p.y>bottom+42||p.x<-4||p.x>W+4)continue
  sides[side].push({i,p,b:pinNodes[i],on:i===best||s.pick===i})
 }
 for(let side of [0,1]){
  const list=sides[side].sort((a,b)=>a.p.y-b.p.y)
  const spacing=low?29:35
  for(let j=0;j<list.length;j++){
   let a=list[j]
   a.y=clamp(a.p.y,top,bottom-(list.length-1-j)*spacing)
   a.y=Math.max(a.y,j?list[j-1].y+spacing:top)
  }
  for(const item of list){item.b.hidden=false;item.b.classList.toggle('chosen',item.on)}
  for(const item of list){
   let {i,p,b,on,y}=item
   const w=b.offsetWidth,sw=side?1:-1
   const edge=side?(W-(low?11:24)-((low&&y>H-272)?41:(!low&&Math.abs(y-H*.5)<104)?51:0)):low?10:24
   const idealLine=low?30:clamp(W*.085,46,124)
   let x=side?Math.min(edge-w,p.x+idealLine):Math.max(edge,p.x-idealLine-w)
   if(sw*((side?x:x+w)-p.x)<7&&!on){b.hidden=true;continue}
   b.style.left=x+'px';b.style.top=y+'px'
   let end=side?x:x+w,knee=p.x+sw*Math.min(Math.abs(end-p.x)*.6,Math.max(12,Math.abs(y-p.y)))
   const col=on?'#d85c1b':'#597269',d='M'+p.x+' '+p.y+'L'+knee+' '+y+'H'+end
   segments+='<path d="'+d+'" stroke="#ffffff" stroke-width="2.9" fill="none" opacity=".8"/><path d="'+d+'" stroke="'+col+'" stroke-width="'+(on?1.8:1.15)+'" fill="none"/><circle cx="'+p.x+'" cy="'+p.y+'" r="'+(on?4.6:3.3)+'" fill="'+col+'" stroke="white" stroke-width="1.3"/>'
   pinDraw.push({x,y,w,d,col,i,on,p})
  }
 }
 $('leaders').innerHTML=segments
 let q=camera.quaternion.clone().invert(),ax=[['X',V(1,0,0),'#be6335'],['Y',V(0,1,0),'#127d5c'],['Z',V(0,0,1),'#527ba3']]
 $('gizmo').innerHTML=ax.map(([name,v,col])=>{
  v.applyQuaternion(q)
  if(v.x*v.x+v.y*v.y<.03)return ''
  return '<path d="M46 46l'+v.x*25+' '+(-v.y*25)+'" stroke="'+col+'" stroke-width="2" stroke-linecap="round"/><text text-anchor="middle" x="'+(46+v.x*36)+'" y="'+(50-v.y*36)+'" fill="'+col+'" font-size="12" font-weight="800">'+name+'</text>'
 }).join('')+'<circle cx="46" cy="46" r="3" fill="#20483d"/>'
}
function fallbackView(){
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H)
 for(let g of [...visible].sort((a,b)=>(a.position.y-b.position.y||b.userData.which-a.userData.which)*(pitch<0?-1:1))){
  const p=toScreen(g),r=ASSETS.renders[thumbKey(mode,g.userData.which)+'-'+angle],img=pic(mode,g.userData.which,angle)
  if(img?.complete&&img.naturalWidth){
   const w=r.w*scale,h=r.h*scale
   ctx.drawImage(img,p.x-w/2,p.y-h/2,w,h)
  }
 }
}
function draw(){
 if(mode===2||W===0||H===0)return
 layout()
 if(renderer){
  for(const g of visible){
   const state=g.userData.which===s.pick||g.userData.which===hover
   for(let obj of g.children){
    if(!obj.material.isMeshStandardMaterial)continue
    if(!obj.userData.base)obj.userData.base=obj.material
    if(state&&!obj.userData.mark){
     let m=obj.userData.base.clone();m.emissive=new T.Color(0xf37f35);m.emissiveIntensity=.24;obj.userData.mark=m
    }
    obj.material=state?obj.userData.mark:obj.userData.base
    if(!mode&&obj.material.transparent){
     const ix=g.userData.which,vis=ease(clamp(s.f/.24,0,1))
     if(ix===1)obj.material.opacity=.42+vis*.52
     if(ix===2&&obj.material.opacity<.65)obj.material.opacity=.2+vis*.28
    }
   }
  }
  renderer.render(scene,camera)
 }else {fallbackView();if(!mode&&s.wires&&s.solo<0&&!visibility(4)&&visibility(5)&&visibility(6)&&visibility(7)){const a=ASSETS.renders['0-10-'+angle],img=pic(0,10,angle);if(a&&img?.complete&&img.naturalWidth){let p=project(V(...a.c).add(V(0,-84*s.f,0)));ctx.drawImage(img,p.x-a.w*scale/2,p.y-a.h*scale/2,a.w*scale,a.h*scale)}}}
 overlay()
}
function request(){if(!raf)raf=requestAnimationFrame(frame)}
function frame(now){
 raf=0;if(mode===2)return
 let dt=Math.min(.06,(now-previous)/1000);previous=now
 if(spin)yaw+=dt*.32
 if(motion){
  let t=clamp((now-motion.start)/motion.duration,0,1)
  s.f=motion.from+(motion.to-motion.from)*ease(t);track()
  if(t===1)stopMotion()
 }
 if(turn){
  const f=ease(clamp((now-turn.t)/480,0,1));yaw=turn.az+(turn.d-turn.az)*f;pitch=turn.el+(turn.b-turn.el)*f
  panX=turn.x*(1-f);panY=turn.y*(1-f);zoom=turn.z*(1-f)+f
  if(f===1)turn=null
 }
 draw()
 if(spin||motion||turn)request()
}
function partAt(x,y){
 if(!renderer){
  for(const g of [...visible].sort((a,b)=>(a.userData.which-b.userData.which)*(pitch<0?-1:1))){
   let p=toScreen(g),i=g.userData.which,r=ASSETS.renders[thumbKey(mode,i)+'-'+angle]
   if(!r)continue
   let u=(x-p.x)/scale/r.w+.5,v=(y-p.y)/scale/r.h+.5
   if(u<0||u>=1||v<0||v>=1)continue
   const im=pic(mode,i,angle)
   if(im?.complete){
    const t=document.createElement('canvas').getContext('2d');t.drawImage(im,-Math.floor(u*im.width),-Math.floor(v*im.height))
    if(t.getImageData(0,0,1,1).data[3]>15)return i
   }
  }return -1
 }
 ray.setFromCamera(new T.Vector2(x*2/W-1,1-y*2/H),camera)
 const hit=ray.intersectObjects(visible,true)[0]
 return hit?hit.object.parent.userData.which:-1
}
let drag=null,pointers=new Map(),lastTap=0,lastPart=-1
const local=e=>{const b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.addEventListener('wheel',e=>{e.preventDefault();zoomBy(Math.exp(clamp(-e.deltaY*.0011,-.38,.38)),...local(e))},{passive:false})
function pair(){
 const [a,b]=pointers.values()
 return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(3,Math.hypot(a[0]-b[0],a[1]-b[1]))]
}
canvas.onpointerdown=e=>{
 if(e.button>2)return
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,local(e));turn=null;stopSpin()
 let [x,y]=local(e);drag={x,y,ox:x,oy:y,pan:e.shiftKey||e.button!==0||fallback,moved:pointers.size>1}
 if(pointers.size>=2)drag.pair=pair();canvas.classList.add('moving')
}
canvas.onpointermove=e=>{
 if(!drag||!pointers.has(e.pointerId))return
 const [x,y]=local(e);pointers.set(e.pointerId,[x,y])
 if(pointers.size>=2){
  let [u,v,d]=pair(),[a,b,c]=drag.pair;zoomBy(d/c,a,b);panX+=u-a;panY+=v-b
  drag.pair=[u,v,d];drag.moved=true
 }else{
  if(!drag.moved&&Math.hypot(x-drag.ox,y-drag.oy)<4)return
  drag.moved=true
  if(drag.pan){panX+=x-drag.x;panY+=y-drag.y}
  else {yaw-=(x-drag.x)*.008;pitch=clamp(pitch+(y-drag.y)*.007,-1.57069,1.57069);markCamera('')}
  drag.x=x;drag.y=y
 }
 request()
}
canvas.onpointerup=e=>{
 if(!drag)return
 const [x,y]=local(e)
 if(!drag.moved&&pointers.size===1){
  const i=partAt(x,y),now=performance.now()
  if(i>=0&&now-lastTap<340&&lastPart===i){isolate(i);lastTap=0}
  else{pick(i);lastTap=now;lastPart=i}
 }
 pointers.delete(e.pointerId)
 if(pointers.size===0){drag=null;canvas.classList.remove('moving')}
 else{let [x,y]=pointers.values().next().value;drag.x=x;drag.y=y;drag.moved=true}
}
canvas.onpointercancel=()=>{drag=null;pointers.clear();canvas.classList.remove('moving')}
on('help',()=>$('manual').showModal());on('close',()=>$('manual').close())
$('lic').textContent=ASSETS.licenses
on('full',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{if(mode<2)toast('Tam ekran için tarayıcının tam ekran menüsünü kullan.')}})
document.addEventListener('fullscreenchange',()=>{$('full').innerHTML=ico(document.fullscreenElement?'minimize':'maximize');resize()})
document.addEventListener('keydown',e=>{
 if(mode===2||$('costModal').open||$('manual').open||['BUTTON','INPUT','SELECT'].includes(e.target.tagName)||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.key===' '){e.preventDefault();$('run').click()}else if(e.key==='r'||e.key==='R')home()
 else if(e.key==='Escape'&&s.solo>=0)$('all').click()
 else if(e.key==='+'||e.key==='=')zoomBy(1.15)
 else if(e.key==='-')zoomBy(.85)
 else if(e.key==='ArrowUp'||e.key==='ArrowDown'){stopMotion();if(!mode&&s.inside)exitInside();s.f=clamp(s.f+(e.key==='ArrowUp'?.05:-.05),0,1);track();request();e.preventDefault()}
})
function download(c,name){
 c.toBlob(blob=>{if(!blob)return;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Gambit-156-'+name+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),12000)})
}
on('save',async()=>{
 if(mode===2)return schema.save(download)
 draw()
 const c=document.createElement('canvas'),r=Math.min(3,Math.max(1.5,2100/W));c.width=W*r;c.height=H*r
 const p=c.getContext('2d');p.scale(r,r);p.fillStyle='#f6f7f3';p.fillRect(0,0,W,H)
 if(renderer){renderer.setPixelRatio(r);renderer.setSize(W,H,false);renderer.render(scene,camera)}
 p.drawImage(canvas,0,0,W,H)
 if(renderer){renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);request()}
 for(let {x,y,w,d,col,i,on,p:pos} of pinDraw){
  p.lineWidth=1;p.strokeStyle=col;p.stroke(new Path2D(d));p.fillStyle=col;p.beginPath();p.arc(pos.x,pos.y,3,0,Math.PI*2);p.fill()
  p.fillStyle=on?'#c55724':'#17463b';p.beginPath();p.roundRect(x,y-13,w,26,6);p.fill();p.fillStyle='#fff';p.font='bold 11px Manrope,Arial';p.fillText(id(i)+(W>610?'   '+names[mode][i][0]:''),x+5,y+4,w-10)
 }
 p.fillStyle='#17463b';p.font='800 16px Manrope,Arial';p.fillText('Gambit 15.6    /    '+(mode?tokenName(piece):'Montaj'),20,36)
 p.font='600 12px Manrope,Arial';p.fillText('XL   ·   Dijital prototip   ·   Donanım testi gerekli',20,H-18)
 download(c,mode?'Tas':'Montaj')
})
/*BAKE*/
if(fallback){$('spin').hidden=true;$('under').textContent='Sabit açılar · Sürükleyerek kaydır · Tekerlekle yakınlaş';toast('WebGL kapalı. Beş hazır açıdan birini seçebilirsin.',4500)}
changePage(0);draw();$('loading').hidden=true

