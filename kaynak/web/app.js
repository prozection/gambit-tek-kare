import {T,V} from './base.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {assembly,layers} from './model.js'
import {steps,nets,colors,intro,detail} from './pins.js'
import {page,disconnect} from './pages.js'
const $=s=>document.getElementById(s),all=s=>[...document.querySelectorAll(s)],I=k=>ASSETS.icons[k],on=(s,f)=>$(s).onclick=f
const keys=['baglanti','tas','parcalar','test','proje']
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,1500),view=$('surface'),cv=$('cv')
const {scene:main,pawn,wireMeshes,pins}=assembly(),{all:cut,parts}=layers()
scene.add(main,cut)
let mode=0,step=0,selected=-1,labels=true,pieceLift=true,open=74,det=1,angle=0,ren,controls,anim=0
let light=new T.HemisphereLight(0xfffcf6,0xc0d7d0,.97),key=new T.DirectionalLight(0xfff8ea,1.35),fill=new T.DirectionalLight(0xe4f6ff,.58)
key.position.set(45,180,75);fill.position.set(-80,65,-105);scene.add(light,key,fill)
try{
 if(!cv.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true}))throw Error()
 ren=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});ren.setPixelRatio(Math.min(2,devicePixelRatio))
 const pm=new T.PMREMGenerator(ren),env=new RoomEnvironment()
 scene.environment=pm.fromScene(env,.04).texture;scene.environmentIntensity=.43
 controls=new OrbitControls(camera,cv);controls.enablePan=true;controls.zoomSpeed=.84;controls.minZoom=.42;controls.maxZoom=6
 controls.addEventListener('change',draw)
 controls.addEventListener('start',()=>{angle=-1;markView()})
}catch(e){
 ren=null;cv.hidden=true;$('fallback').hidden=false
 $('gesture').textContent='WebGL kapalı · Sabit görünümler'
 document.querySelector('.zoom').hidden=true
 for(let id of ['names','shot'])$(id).hidden=true
}
function draw(){
 if(mode>1)return
 if(!ren){let v=Math.max(angle,0);$('fallback').src=ASSETS.images[mode?10+v:step&&v===0?3+step:v]||ASSETS.images[0]||'';return}
 ren.render(scene,camera)
 const w=view.clientWidth,h=view.clientHeight,box=[]
 function tag(p,str,col){
  const u=V(...p).project(camera),x=(u.x+1)*w/2,y=(1-u.y)*h/2
  if(x>15&&x<w-15&&y>35&&y<h-39)box.push('<span class="tag" style="--tag:'+col+';left:'+x+'px;top:'+y+'px">'+str+'</span>')
 }
 if(labels&&angle!==3){
  if(mode===1){
   if(open>33){const i=det;tag([19,parts[i].position.y+[15,2,.8,1,0,-1][i],-10],intro[i],'#bd5b24')}
  }else if(selected>=0&&angle!==2){
   const [,k,a,b]=nets[selected]
   for(let id of [a,b]){let p=pins[id]||pins['MUX · VCC'];tag([p[0],p[1]+4,p[2]+(id===a?-6:6)],id,colors[k])}
  }else if(angle===0||angle===1){
   tag([-44,2,-23.5],'ESP32-C3','#143f35');tag([0,2,-37.4],'CD74HC4067','#2274be');tag([46,2,-23],'24 × 24 mm','#c2682c');tag([0,0,42],'170 delik','#316550')
  }
 }
 $('marks').innerHTML=box.join('')
}
function resize(){
 if(mode>1||!ren)return
 let w=view.clientWidth,h=view.clientHeight,ar=w/h
 const H=mode?Math.max(92,62/ar):Math.max(105,149/ar)
 camera.left=-H*ar/2;camera.right=H*ar/2;camera.top=H/2;camera.bottom=-H/2;camera.updateProjectionMatrix()
 ren.setSize(w,h,false);draw()
}
function markView(){all('[data-view]').forEach((el,i)=>el.classList.toggle('active',angle===i))}
function orient(i){
 angle=i;markView()
 if(!ren){draw();return}
 camera.zoom=1
 let t=mode?V(0,12,0):V(2,3,6)
 const d=[mode?V(105,65,194):V(27,205,127),V(0,245,.001),V(0,1,245),V(0,-245,.001)][i]
 controls.target.copy(t);camera.position.copy(t).add(d);camera.updateProjectionMatrix();controls.update();draw()
}
function paint(){
 const focus=step>0
 for(let [i,g] of wireMeshes.entries())g.visible=mode===0&&(selected>=0?i===selected:!focus||nets[i][0]===step)
 pawn.position.y=pieceLift?5.8:0
 for(let [i,o] of parts.entries())o.position.y=open/100*[23,20,10,1,-8,-16][i]
 main.visible=!mode;cut.visible=!!mode;draw()
}
function repanel(){
 let base=mode?'TAŞ KESİTİ':'TEK KARE',title=mode?'Piyonun içi':step?steps[step][0]:'Sensör kurulumu'
 let html='<div class="eyebrow">'+base+' &nbsp; / &nbsp; '+(mode?'6 KATMAN':step?step+' / 5':'ESP32-C3')+'</div><h1>'+title+'</h1>'
 let foot=''
 if(!mode){
  html+='<p>'+steps[step][1]+'</p><div class="list">'
  if(!step){
   html+=steps.map(([title],i)=>i?'<button class="step" data-step="'+i+'"><em>0'+i+'</em>'+title+I('chevron-right')+'</button>':'').join('')
  }else{
   html+=nets.map(([s,k,a,b],i)=>s===step?'<button class="row '+(selected===i?'pick':'')+'" style="--c:'+colors[k]+'" data-wire="'+i+'"><i></i><b>'+a+'</b>'+I('arrow-right')+' '+b+'</button>':'').join('')
   html+='<small class="minor">Tek hattı görmek için satırı seç. Tüm adım için tekrar dokun.</small>'
  }
  html+='</div>'
  if(step)html+='<button class="chip" data-step="0">'+I('cable')+' Tüm bağlantılar</button>'
  foot=step?'<div class="note"><b>Deney kartını okuma</b>A–E arasında aynı sütundaki beş delik bağlıdır. Örneğin A10, C10 ve E10 aynı hattır. Orta yarığın karşı tarafı ayrıdır.</div>':'<div class="warn"><b>USB en son takılır</b>Kabloları enerjisiz bağla. Besleme 3V3. C3 üzerindeki 5V pinini kullanma. Modeldeki soket konumları temsilidir.</div>'
  foot+='<button class="primary" data-step="'+(step+1)+'">'+(step===5?'Test ekranını aç':step?'Sonraki adım':'Kuruluma başla')+I('arrow-right')+'</button>'
  $('float').innerHTML='<button data-step="0" class="'+(!step?'current':'')+'">Tümü</button>'+[1,2,3,4,5].map(i=>'<button class="'+(step===i?'current':'')+'" data-step="'+i+'">'+i+'</button>').join('')+(ren?'<button id="lift">'+(pieceLift?'Taşı indir':'Taşı kaldır')+'</button>':'')
 }else{
  html+='<p>Taşı bastırmadan okuyabilmek için iki elektrot aynı anda değmeli.</p><div class="list">'+intro.map((s,i)=>'<button data-det="'+i+'" class="step '+(i===det?'chosen':'')+'"><em>0'+(i+1)+'</em>'+s+I('chevron-right')+'</button>').join('')+'</div>'
  foot='<div class="note"><b>'+intro[det]+'</b>'+detail[det]+'</div><a class="chip primary" href="Sablon.html" target="_blank">'+I('download')+' 1∶1 şablonu aç</a>'
  $('float').innerHTML=ren?'<button id="shut">Birleştir</button><input id="spread" aria-label="Katmanların açıklığı" type="range" min="0" max="100" value="'+open+'"><button id="peel">Ayır</button>':'<b>6 katman · sabit görünüm</b>'
 }
 $('rail').innerHTML=html+'<footer>'+foot+'</footer>'
 all('[data-step]').forEach(el=>el.onclick=()=>{
  step=+el.dataset.step;selected=-1;if(step>5){step=0;location.hash='test';return}
  repanel();paint()
 })
 all('[data-wire]').forEach(el=>el.onclick=()=>{let i=+el.dataset.wire;selected=selected===i?-1:i;repanel();paint()})
 all('[data-det]').forEach(el=>el.onclick=()=>{det=+el.dataset.det;repanel();paint()})
 if($('lift'))on('lift',()=>{pieceLift=!pieceLift;repanel();paint()})
 if($('spread')){
  $('spread').oninput=e=>{cancelAnimationFrame(anim);open=+e.target.value;paint()}
  function slide(v){cancelAnimationFrame(anim);const t=performance.now(),o=open;function f(now){let u=Math.min((now-t)/580,1);open=o+(v-o)*u*u*(3-2*u);if(!$('spread'))return;$('spread').value=open;paint();if(u<1)anim=requestAnimationFrame(f)}anim=requestAnimationFrame(f)}
  on('peel',()=>slide(100));on('shut',()=>slide(0))
 }
}
function go(){
 let m=Math.max(0,keys.indexOf(location.hash.slice(1)))
 if(mode===3&&m!==3)disconnect()
 mode=m;all('[data-nav]').forEach((b,i)=>b.classList.toggle('active',mode===i))
 $('more').classList.toggle('primary',mode===4)
 $('viewer').hidden=mode>1;$('flat').hidden=mode<=1
 if(mode<=1){selected=-1;step=0;repanel();paint();resize();orient(0);$('rail').scrollTop=0}
 else page(mode)
 window.scrollTo(0,0)
}
all('[data-nav]').forEach((el,i)=>el.onclick=()=>{if(mode===i){if(mode!==3)go()}else location.hash=keys[i]})
all('[data-view]').forEach((el,i)=>el.onclick=()=>orient(i))
on('names',()=>{labels=!labels;$('names').classList.toggle('on',labels);draw()})
for(const [id,k] of [['plus',1.25],['minus',.8]])on(id,()=>{camera.zoom=Math.max(.42,Math.min(6,camera.zoom*k));camera.updateProjectionMatrix();draw()})
on('home',()=>orient(0))
on('shot',()=>{draw();let a=document.createElement('a');a.href=cv.toDataURL();a.download='Gambit-'+(mode?'Tas':'Baglanti')+'.png';a.click()})
new ResizeObserver(resize).observe(view);window.addEventListener('hashchange',go);go()
