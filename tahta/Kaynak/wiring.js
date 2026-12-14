import {tokenName,resistance,nominal,selectToken,codes} from './data.js'
const $=s=>document.getElementById(s)
const pins=[0,1,3,4],letters='abcdefgh',characters='PNBRQKpnbrqk'
const title=k=>letters[k%8]+(8-(k>>3))
const text=(x,y,t,size=14,color='#16493c',anchor='middle',weight=700)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" text-anchor="'+anchor+'" font-weight="'+weight+'">'+t+'</text>'
const box=(x,y,w,h,r,fill,stroke='none')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'"/>'
const circle=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>'
const path=(d,c,w=2,dots='')=>'<path d="'+d+'" stroke="'+c+'" stroke-linecap="round" fill="none" stroke-width="'+w+'" '+dots+'/>'
const ink='#103f36',orange='#d96321',copper='#ab4612',mint='#ecf4ee',grey='#59746c',pale='#b6cbc1'
function svg(w,h,inner){return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" font-family="Arial, sans-serif">'+inner+'</svg>'}
function table(headers,rows){return '<table><thead><tr>'+headers.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}
function resistor(x,y,w){return 'M'+x+' '+y+'h'+(w-30)/2+'l3 -5 6 10 6 -10 6 10 6 -10 3 5h'+(w-30)/2}
function divider(t){
 const b=box(0,0,290,152,12,'#f2f6f1')
 +text(60,22,'3,3 V',13)
 +path('M60 29v9l-5 3 10 6 -10 6 10 6 -10 6 5 3v32',ink)
 +text(79,58,'10 kΩ',13,ink,'start')+path('M60 100H31',ink)+text(31,83,'SIG',12)
 +path(resistor(60,100,182),orange,2.4)+path('M242 100v12m-12 0h24m-20 5h16m-12 5h8',ink)
 +circle(60,100,4,ink)+circle(102,100,5,orange)+circle(201,100,5,orange)
 +text(151,81,resistance(t),14,copper)+text(102,122,'Pul',12)+text(201,122,'Halka',12)+text(242,140,'GND',12)+text(151,141,'Taş',12,grey)
 return svg(290,152,b)
}
function board(k,t){
 const bank=k>>4,c=k%16,n=title(k),r=k>>3
 const row=b=>118+b*64
 let p=box(0,0,960,461,18,'#fff')
 p+=text(168,39,'Temas filmi',17)+text(427,39,'CD74HC4067',17)+text(648,39,'Taş okuyucu',17)+text(876,39,'Oyun bilgisayarı',17)
 p+=text(168,62,'8 × 8 temas çifti',13,grey)+text(427,62,'4 × 16 kanal',13,grey)+text(648,62,'Analog girişler',13,grey)+text(876,62,'15,6 inç  /  Full HD',13,grey)
 p+=box(35,81,266,266,8,ink)
 for(let i=0;i<8;i++){
  p+=text(56+i*32,365,letters[i],14,grey)+text(20,107+i*32,8-i,14,grey)
 }
 for(let i=0;i<64;i++){
  const x=40+i%8*32,y=86+(i>>3)*32,sel=k===i
  p+='<g data-cell="'+i+'" role="button" aria-label="'+title(i)+'" aria-pressed="'+sel+'" tabindex="'+(sel?0:-1)+'"><title>'+title(i)+' · U'+(1+(i>>4))+' / C'+(i%16)+'</title>'
  p+=box(x,y,32,32,0,sel?orange:(i%8+(i>>3))%2?'#8bb5a1':'#edf1e8')
  if(sel)p+=text(x+16,y+21,n,15,'#fff')
  else p+=circle(x+14,y+16,3.8,'#487e6b')+circle(x+23,y+16,1.9,'#487e6b')
  p+='</g>'
 }
 for(let b=0;b<4;b++){
  const hot=b===bank,y=row(b),color=hot?orange:pale
  p+=path('M302 '+y+'H357 M497 '+y+'H566',color,hot?3:2)
  p+=box(357,y-25,140,50,8,hot?'#fff0dd':mint,color)
  p+=text(372,y+5,'U'+(b+1),17,hot?copper:ink,'start')+text(483,y+5,hot?'Kanal '+c:(8-2*b)+' ve '+(7-2*b)+'. sıra',14,hot?copper:grey,'end')
  p+=text(531,y-10,'SIG',12,hot?copper:grey)
 }
 const x=56+(k%8)*32,y=102+r*32,route='M'+(x+16)+' '+y+'H325V'+row(bank)+'H357'
 p+='<g pointer-events="none">'+path(route,'#fff',5)+path(route,orange,3)+'</g>'
 p+=box(566,85,164,258,13,ink)+box(644,137,77,153,8,'#20584a')
 for(let b=0;b<4;b++){
  const v=row(b),hot=b===bank
  p+=circle(567,v,5,hot?'#ffa952':pale)+text(580,v+5,'IO'+pins[b],15,hot?'#ffc478':'white','start')
  p+=path('M622 '+v+'H635',hot?'#ffb96a':grey,2)
 }
 p+=text(682,184,'ESP32',16,'white')+text(682,208,'C3',20,'white')+text(682,241,nominal[t],15,'#ffc384')+text(682,257,'mV',12,'#d7e8df')
 p+=text(720,124,'TX · IO21',13,'#fff','end')
 p+=box(820,85,116,258,13,ink)+text(878,124,'GPIO15 · RX',13,'#fff')
 p+=text(878,174,'Pi 4 B',16,'white')+text(878,199,'HDMI + USB',14,'#deece2')
 p+=box(837,223,82,80,7,'#e1efda')+text(878,256,n,24,ink)+text(878,285,characters[t],22,copper)
 p+=path(resistor(730,149,90),orange,2.6)+text(775,126,'1 kΩ',14,copper)
 p+=circle(730,149,4,orange)+circle(820,149,4,orange)
 p+=text(775,189,'UART',13,grey)+text(775,209,'115200',13,grey)
 p+=path('M748 234H802m-7 -6l7 6 -7 6',orange,2.5)
 p+=path('M426 335V364H647V343',grey,2,'stroke-dasharray="4 4"')
 p+=text(537,385,'S3 … S0  /  '+c.toString(2).padStart(4,'0'),14)
 p+=text(878,366,'GPIO 15',13,grey)
 p+=box(23,399,914,45,10,'#edf4ed')
 p+=text(42,427,n+'  ·  '+tokenName(t)+'  /  '+resistance(t),15,ink,'start')
 p+=text(469,427,'U'+(bank+1)+' · C'+c+'   →   IO'+pins[bank]+'   →   '+nominal[t]+' mV',15,copper)
 p+=text(917,427,'Ortak GND   /   3,3 V mantık',14,ink,'end')
 p+='<g class="pulse" pointer-events="none" opacity="0">'+path(route+' M497 '+row(bank)+'H566 M730 149H820','#ffe199',3,'stroke-dasharray="7 12"')+'</g>'
 return svg(960,461,p)
}
export function startSchematic(changePage,changePiece,ico){
 let k=36,t=0,demo=false
 const diagram=$('diagram'),side=$('schemaSide'),route=$('routeDemo')
 function show(focus=false){
  const n=title(k),b=k>>4,c=k%16,addr=c.toString(2).padStart(4,'0'),x=12+24*(k%8),y=12+24*(k>>3)
  diagram.innerHTML=board(k,t)
  if(focus)diagram.querySelector('[aria-pressed=true]').focus({preventScroll:true})
  const steps=[['Kare',n,'Sıra indeksi '+k],['Çoklayıcı','U'+(b+1)+' · C'+c,'S3 … S0 = '+addr],['Okuma','GPIO'+pins[b],nominal[t]+' mV nominal'],['Pi 4 B','GPIO15','Taş kodu '+characters[t]]]
  $('pathNumbers').innerHTML=steps.map(a=>'<div><span>'+a[0]+'</span><b>'+a[1]+'</b><small>'+a[2]+'</small></div>').join('')
  side.innerHTML='<div class="cap"><h1>'+n+' karesi</h1><span>U'+(b+1)+' / C'+c+'</span></div><p>Sol üstteki tahta köşesinden ölçülen merkez '+x+' × '+y+' mm. Ortak toprak teması merkezin 6,5 mm sağında. Şerit J'+(1+((k%8)>>1))+' · uç '+(1+8*(k%2)+(k>>3))+'.</p><label for="load">Karedeki taş</label><select id="load"></select><div class="reading"><div class="kicker">NOMİNAL OKUMA</div><strong>'+nominal[t]+' <small>mV</small></strong><p>Taş kodu '+characters[t]+' · Direnç '+resistance(t)+'</p></div><h2>Seçili kanalın devresi</h2>'+divider(t)+'<p>Taşın direnci pul ile halkayı birleştirir. C3, seçilen SIG hattındaki gerilimi okur ve taş kodunu Raspberry Pi’ye gönderir.</p><p class="note">Değerler yazılımın referans tablosundan gelir. Gerçek devrede kalibrasyon gerekir.</p><button id="toToken" class="primary">'+ico('component')+'Taş kesitini aç'+ico('arrow-right')+'</button>'
  selectToken($('load'),t)
  $('load').onchange=e=>{t=+e.target.value;changePiece(t);show();$('load').focus({preventScroll:true})}
  $('toToken').onclick=()=>changePage(1)
 }
 diagram.onclick=e=>{const el=e.target.closest('[data-cell]');if(el){k=+el.dataset.cell;show()}}
 diagram.onkeydown=e=>{
  const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8}[e.key]
  if(!d)return;e.preventDefault()
  if(k+d<0||k+d>63||Math.abs(d)===1&&(k>>3)!==((k+d)>>3))return
  k+=d;show(true)
 }
 route.onclick=()=>{
  demo=!demo
  $('circuit').classList.toggle('tracing',demo)
  route.setAttribute('aria-pressed',String(demo))
  route.innerHTML=demo?ico('pause')+'Durdur':ico('play')+'Sinyali izle'
 }
 $('wireTable').innerHTML=table(['Bağlantı','Uçlar ve bileşenler'],[
  ['Film','a8 → h1 sırasıyla 64 ayrı merkez hattı. J1–J4 sırasıyla ab, cd, ef, gh sütunlarıdır. Şerit başına 16 hat ve 17. uçta ortak GND var. Her şerit kartta dört çoklayıcıya dağılır.'],
  ...pins.map((pin,i)=>['U'+(i+1)+' · C0–C15','a'+(8-i*2)+'–h'+(7-i*2)+'  /  SIG → ESP32-C3 GPIO'+pin]),
  ['Adres','Tüm modüllerde S0 → GPIO5, S1 → GPIO6, S2 → GPIO7, S3 → GPIO10.'],
  ['4 × CD74HC4067','VCC → C3 3V3. EN ve GND → ortak GND. Her modülde VCC ile GND arasına 100 nF.'],
  ['Ölçüm','Her SIG için ayrı 10 kΩ %1 direnç ile 3,3 V’a çekme. Analog hatlara 5 V bağlama.'],
  ['UART','C3 TX GPIO21 → 1 kΩ seri direnç → Pi 4 GPIO15 (RX, fiziksel pin 10). C3 GND → Pi GND (pin 6). 3,3 V mantık. Seri konsol kapalı, UART açık. 115200 baud, 8N1.'],
  ['Besleme','A girişi → monitör USB-C güç. B girişi → Raspberry Pi USB-C güç. İki girişe bağımsız 5 V kaynak. Pi USB → C3 beslemesi. Pi mikro HDMI → ekran mini HDMI. Pi USB veri → ekran USB-C dokunma. USB güç akışını ve geri besleme riskini ölçmeden montajı kapatma.']
 ])+'<h2>Taş dirençleri · %1</h2>'+table(['Taş','Direnç','SMD','Referans','Kod'],nominal.map((v,i)=>[tokenName(i),resistance(i),codes[i],v+' mV',characters[i]]))+'<p>Yazılım, yaklaşık 100 Ω ek yol direnciyle hesaplanan değerlerin ±63 mV çevresini tanır. 2390 mV ve üzeri boş kare sayılır. Arada kalan ölçümler belirsizdir.</p>'
 return {open(i){t=i;show()},async save(download){
  const im=new Image()
  const labels=[['Gambit 15.6  /  Bağlantı şeması',28,38,21],['Her SIG → 10 kΩ → 3,3 V     •     EN → GND     •     Her VCC ile GND arasına 100 nF',29,559,14],['C3 GPIO 5, 6, 7, 10 → S0, S1, S2, S3     •     A ve B ayrı 5 V girişler',29,585,14],['C3 TX GPIO21 → 1 kΩ → Pi RX GPIO15     •     115200 baud, 8N1     •     Ortak GND',29,611,14],['Tasarım önerisi  /  Değerler nominaldir. Gerçek donanımda kalibrasyon gerekir.',29,676,13]]
  const inner=box(0,0,960,707,0,'white')+labels.map(([s,x,y,sz])=>text(x,y,s,sz,ink,'start')).join('')+'<g transform="translate(0 53)">'+diagram.firstElementChild.innerHTML+'</g><g transform="translate(647 528)">'+divider(t)+'</g>'
  im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(960,707,inner))
  await im.decode();const a=document.createElement('canvas');a.width=2880;a.height=2121
  a.getContext('2d').drawImage(im,0,0,a.width,a.height);download(a,'Devre-'+title(k))
 }}
}
