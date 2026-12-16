const $=s=>document.getElementById(s), cv=$('screen'),ctx=cv.getContext('2d',{alpha:false})
const dec=new TextDecoder(),enc=new TextEncoder(),unpack=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
const rgb={0x08e3:'#081e1c',0x1125:'#102c29',0x21e7:'#21453f',0x0924:'#122f29',0xffde:'#f9faf3',0xae58:'#a0c5ba',0xb757:'#b5edcb',0x8795:'#77e9aa',0xfe0a:'#ffb34e',0xfbac:'#ff8c77',0xf79b:'#faf3d9',0x7d12:'#80aa96',0xfef1:'#f9d881',0x1b29:'#155849',0xb501:'#b56d14',0x42a5:'#3c482e'}
const color=n=>rgb[n]||'rgb('+[(n>>11)*255/31,(n>>5&63)*255/63,(n&31)*255/31].join(',')+')'
const X=x=>1112+(x-444)*808/356,Y=y=>y*2.25
function get(k,d){try{return localStorage.getItem('g156.'+k)||d}catch{return d}}
function set(k,v){try{localStorage.setItem('g156.'+k,v)}catch{$('err').hidden=false;$('err').textContent='Kayıt alanına erişilemedi. PGN dosyanı indir.'}}
let api,ww=+get('w',1068),hh=+get('h',1068),ox,oy,start,active=false,pending,server
const cells=[],slots=['',''],paths={}
for(const [k,s] of Object.entries(shapes))paths[k]=s.map(d=>new Path2D(d))
function piece(c,x,y,w,h){
 const type=c.toLowerCase(),white=c!==type
 if(!paths[type])return
 const [a,b]=paths[type]
 ctx.save();ctx.translate(x+w*.04,y+h*.04);ctx.scale(.0092*w,.0092*h)
 ctx.lineJoin=ctx.lineCap='round'
 const grad=ctx.createLinearGradient(36,8,66,95)
 grad.addColorStop(0,white?'#fff':'#3c454b');grad.addColorStop(.68,white?'#fffdf7':'#222c33');grad.addColorStop(1,white?'#dee1d5':'#101a23')
 ctx.fillStyle=grad;ctx.lineWidth=3.4;ctx.strokeStyle='#121f25'
 ctx.fill(a);ctx.stroke(a)
 if(type=='q')for(const [cx,cy] of [[14,26],[30,19],[50,12],[70,19],[86,26]]){ctx.beginPath();ctx.arc(cx,cy,5.4,0,Math.PI*2);ctx.fill();ctx.stroke()}
 ctx.lineWidth=white?3.2:2.6;ctx.strokeStyle=white?'#121f25':'#eef1ec';ctx.stroke(b)
 ctx.restore()
}
function cell(i,id,flip){
 cells[i]=[i,id,flip]
 const col=i%8,row=i>>3,x=Math.round(ox+col*ww/8),y=Math.round(oy+row*hh/8),w=Math.round(ox+(col+1)*ww/8)-x,h=Math.round(oy+(row+1)*hh/8)-y
 ctx.fillStyle=color(id>>>16);ctx.fillRect(x,y,w,h)
 if(id&256)piece(String.fromCharCode(id&255),x,y,w,h)
 ctx.font='800 19px Manrope,Arial';ctx.fillStyle=((row+col)%2&&(id>>>16)===0x7d12)?'#f2f1d7':'#41685c'
 ctx.textBaseline='middle'
 if(col===0){ctx.textAlign='left';ctx.fillText(flip?row+1:8-row,x+5,y+13)}
 if(row===7){ctx.textAlign='right';ctx.fillText('abcdefgh'[flip?7-col:col],x+w-5,y+h-13)}
 function border(n){ctx.strokeStyle=color(n);ctx.lineWidth=7;ctx.strokeRect(x+4,y+4,w-8,h-8)}
 if(id&512)border(0xf306)
 if(id&2048)border(0xb501)
 if(id&1024){if((id&255)==46){ctx.fillStyle='#13553cb8';ctx.beginPath();ctx.arc(x+w/2,y+h/2,w*.13,0,Math.PI*2);ctx.fill()}else border(0x1b29)}
}
function layout(){
 if(!(ww>=800&&ww<=1080&&hh>=800&&hh<=1080))ww=hh=1068
 ox=Math.round(558-ww/2);oy=Math.round(540-hh/2)
 ctx.fillStyle=color(0x08e3);ctx.fillRect(0,0,1112,1080)
 cells.forEach(v=>cell(...v))
}
function box(x,y,w,h,r,c){
 if(!w||!h)return
 ctx.fillStyle=color(c);ctx.beginPath()
 ctx.roundRect(X(x),Y(y),X(x+w)-X(x),Y(h),2.25*r);ctx.fill()
}
function text(x,y,ptr,fg,bg){
 const v=new Uint8Array(api.memory.buffer,ptr,180),s=dec.decode(v.subarray(0,v.indexOf(0)))
 ctx.fillStyle=color(fg);ctx.textAlign='center';ctx.textBaseline='middle'
 const size=y==22?32:y===151?33:35
 ctx.font='750 '+size+'px Manrope,Arial'
 let limit=y==22?451:Math.min(724,Math.max(108,2*Math.min(X(x)-1138,1895-X(x))))
 if(y===151)limit=264
 if(y===87||y===124)limit=Math.min(limit,350)
 ctx.fillText(s,X(x),Y(y)+1,limit)
}
function downloadPGN(){
 const s=dec.decode(new Uint8Array(api.memory.buffer,api.pgnptr(),api.info(12)))
 api.ack()
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:'application/x-chess-pgn'}));a.download='Gambit-156.pgn';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
// A frame timestamp can predate a pointer event already processed this frame.
// Always sample the same monotonic clock when the callback actually runs.
function gameTime(){return Math.floor(performance.now()-start)+10}
function tick(now){
 const want=api.info(0)||api.info(2),has=!!(want&&pending&&performance.now()-pending.at<140)
 if(has)new Uint8Array(api.memory.buffer,api.scanptr(),70).set(enc.encode(pending.body+'\n\0'))
 pending=null
 api.tick(now,has?1:0)
 if(api.info(12))downloadPGN()
 $('gear').hidden=!!api.info(13)
 for(let j=0;j<2;j++){
  const n=api.size(j,-1);if(!n)continue
  const a=new Uint8Array(api.memory.buffer,api.mem(j),n),sig=String.fromCharCode(...a.subarray(12,16))
  if(slots[j]!==sig){slots[j]=sig;set('save'+j,btoa(String.fromCharCode(...a)))}
 }
}
let lastFrame=0
function frame(){
 const now=gameTime()
 if(now-lastFrame>14){lastFrame=now;tick(now)}
 requestAnimationFrame(frame)
}
cv.onpointerdown=e=>{if(e.isPrimary&&e.button===0){active=true;cv.setPointerCapture(e.pointerId)}}
cv.onpointercancel=()=>active=false
cv.onpointerup=e=>{
 if(!e.isPrimary||!active||!api)return
 active=false
 let r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*1920/r.width,y=(e.clientY-r.top)*1080/r.height
 if(x>=1112){x=444+(x-1112)*356/808;y=y/2.25}
 else{
  if(x<ox||x>=ox+ww||y<oy||y>=oy+hh)return
  x=22+(x-ox)*416/ww;y=12+(y-oy)*448/hh
 }
 const now=gameTime()
 api.tap(Math.floor(x),Math.floor(y),now)
 tick(now)
}
const local=location.origin==='http://127.0.0.1:8765'
$('gear').onclick=()=>{
 $('note').textContent='';$('full').textContent=document.fullscreenElement?'Tam ekrandan çık':'Tam ekrana geç'
 $('state').textContent=local?(api.info(3)?'Okuyucudan geçerli veri geliyor.':'Yerel köprü açık. Sensör testi için Menü → Sensör testi yolunu izle.'):'Bu dosyayı doğrudan açtığında dokunmatik oyun çalışır. Sensörler için paketteki pi.cjs dosyasını Raspberry Pi üzerinde başlat ve yerel sayfayı aç.'
 $('settings').showModal()
}
$('close').onclick=()=>$('settings').close()
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();$('settings').close()}catch{$('note').textContent='Tam ekran için tarayıcı menüsünü veya F11 tuşunu kullan.'}}
function apply(w,h){
 if(!Number.isFinite(w+h)||Math.min(w,h)<800||Math.max(w,h)>1080){$('note').textContent='Ölçü ekrana sığmıyor. Tam ekranı ve ölçünü kontrol et. Gerekirse plakayı yeniden boyutlandır.';return}
 ww=w;hh=h;set('w',ww);set('h',hh);layout();$('w').value=$('h').value=192;$('settings').close()
}
$('apply').onclick=()=>apply(Math.round(ww*192/$('w').valueAsNumber),Math.round(hh*192/$('h').valueAsNumber))
$('reset').onclick=()=>apply(1068,1068)
async function boot(){
 await document.fonts.load('750 35px Manrope','Beyaz oynar Şah işi')
 const r=await WebAssembly.instantiate(unpack('__WASM__'),{ui:{cell,box,text},wasi_snapshot_preview1:{random_get:(p,n)=>{crypto.getRandomValues(new Uint8Array(api.memory.buffer,p,n));return 0}}})
 api=r.instance.exports;api._initialize();layout()
 for(let j=0;j<2;j++)try{
  const a=unpack(get('save'+j,''));if(a.length>0&&a.length<4096){new Uint8Array(api.memory.buffer,api.mem(j),a.length).set(a);api.size(j,a.length)}
 }catch{}
 api.boot();start=performance.now()
 if(local){
  server=new EventSource('/sensors')
  server.onmessage=e=>{if(/^S:[.PNBRQKpnbrqk?]{64}[0-9A-F]{2}$/.test(e.data))pending={body:e.data,at:performance.now()}}
  server.onerror=()=>pending=null
 }
 requestAnimationFrame(frame)
}
boot().catch(e=>{$('err').hidden=false;$('err').textContent='Oyun başlatılamadı. '+e.message;console.error(e)})
