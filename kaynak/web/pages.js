import {pieces,mv,keys,ohms,nets} from './pins.js'
const $=s=>document.getElementById(s),I=k=>ASSETS.icons[k],a=(t,u,c='chip')=>'<a class="'+c+'" href="'+u+'">'+t+'</a>',git='https://github.com/prozection/gambit-tek-kare'
const hw=[
 ['ESP32-C3 Super Mini','1','4 MB, USB-C, GPIO0 dışarıda. Üstten erkek pinleri lehimli iste.','239,31','https://alkatronik.com/tr/product/esp32-c3-super-mini-940'],
 ['CD74HC4067 modülü','1','3,3 V ile çalışabilen HC modeli. 16 kanal. HCT veya TCA9548A uygun değil.','37,70','https://www.direnc.net/cd74hc4067-16-channel-analog-digital-multiplexer'],
 ['170 delik mini breadboard','1','17 sütun × 10 satır, 2,54 mm aralık. Büyük boyda da aynı beşli grupları kullanabilirsin.'],
 ['10 kΩ ve 1 kΩ direnç','1 + 1','%1 metal film, ince bacaklı. 10 kΩ kartta kalır. 1 kΩ beyaz piyon içindir.'],
 ['100 nF seramik kondansatör','1','104 işaretli, en az 10 V. Modülün VCC ve GND uçları arasına.'],
 ['Jumper kablo','8 + 4','8 dişi–erkek ve 4 dişi–dişi. 10–15 cm yeterli. Lehimli erkek pinler gerekebilir.'],
 ['İnce tel ve bakır folyo','2 tel','İki ucu deney kartına giren ince tel, bakır bant, yalıtkan bant, plastik veya karton ve Ø18 mm disk. Yapışkanın iletken olduğunu varsayma.'],
 ['USB veri kablosu','1','Bilgisayarına uygun, kart tarafı USB-C. Yalnızca şarj kablosu çalışmaz.'],
 ['Ölçü ve montaj','Gerekirse','Cetvel, multimetre, havya ve lehim. İlk elektrik testi için pinleri lehimli alırsan bakır yüzeye geçene kadar lehim gerekmez.']
]
const intro=(t,d)=>'<div class="mast"><div class="eyebrow">Gambit &nbsp; / &nbsp; Tek kare</div><h1>'+t+'</h1><p>'+d+'</p></div>'
const tbl=(head,rows)=>'<div class="scroll"><table><thead><tr>'+head.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const links=()=>'<div class="wrap">'+a('Arduino kodu · ZIP','TekKare-Arduino.zip','chip primary')+a('Kurulum rehberi',git+'#kurulum')+a('1∶1 şablon','Sablon.html')+'</div>'
function shop(){return intro('Alışveriş listesi','İlk hedef tek bir beyaz piyonu okumak. Bu aşamada ekran, Raspberry Pi, pil veya 32 taş satın almana gerek yok.')+
 '<div class="grid"><section class="card full"><h2>İlk kare için gerekenler</h2>'+tbl(['Parça','Adet','Seçim ayrıntısı','Örnek fiyat'],hw.map(([t,n,d,p,u])=>[u?a(t,u,''):t,n,d,p?p+' TL':'—']))+'<div class="note"><b>İki kartın ilan toplamı yaklaşık 277 TL</b>Diğer parçalar, aletler ve kargo dahil değil. Bağlantılar Türkiye’deki örnek ilanlardır. Mağazadan model, stok, pin lehimi ve teslimatı doğrula. '+a('Alemdar Teknik’te','https://www.alemdarteknik.com/tr','')+' tam iki modelin stokunu doğrulayamadık.</div></section>'+
 '<section class="card"><h2>Taş kodları</h2><p>Diğer taşları daha sonra deneyebilirsin. Ölçüler yaklaşık değerlerdir. 12 türün hepsini yaparsan karttaki dirençle birlikte toplam iki adet 10 kΩ gerekir.</p>'+tbl(['Kod','Taş','Direnç','mV'],pieces.map((p,i)=>[keys[i],p,ohms[i]+' kΩ',mv[i]]))+'</section>'+
 '<section class="card"><h2>Bağlantı listesi</h2><p>C3 kontrol kartını, MUX çoklayıcıyı ifade eder. 100 nF bileşeninin bir bacağı VCC, diğeri GND üzerindedir.</p>'+tbl(['Adım','Başlangıç','Bitiş'],nets.map(([s,k,x,y])=>[s,x,y]))+'</section></div>'+links()}
function project(){
 return intro('Gambit dosyaları','Tek kareyi masada dene, ardından 15,6 inçlik tahta projesini incele. Donanım henüz fiziken doğrulanmadı.')+
 '<div class="grid"><section class="card full"><h2>Tek kare · ESP32-C3</h2><p>GambitTekKare.ino dosyasını Okuma.h ile aynı klasörde tut. USB CDC açıldıktan sonra Test sekmesi karta bağlanabilir.</p>'+links()+'<div class="wrap">'+a('Hazır imaj · C3 4 MB','TekKare-C3-4MB.bin')+a('SHA-256','SHA256.txt')+a('GitHub deposu',git)+a('Tüm dosyalar · ZIP',git+'/archive/refs/heads/main.zip')+'</div></section>'+
 '<section class="card tile"><img alt="Gambit 15.6 kapalı model" src="tahta/Gambit-156-Kapali.png"><h2>Gambit 15.6 · 3B model</h2><p>Katmanları ayır, kabloları ve 64 kareli bağlantı şemasını incele. Ekran ve devre ölçülerinin bir kısmı tahminidir.</p><div class="wrap">'+a('3B modeli aç','tahta/Gambit-156-3B.html','chip primary')+a('Birebir şablon','tahta/Gambit-156-Olcek.html')+'</div></section>'+
 '<section class="card tile"><img alt="Kamerasız satranç yazılımı" src="tahta/Gambit-156-Oyun.png"><h2>Satranç ve oyun incelemesi</h2><p>Bot, iki oyuncu, saat, PGN ve kısa analiz. Tek kare kodu bu oyunu kontrol etmez. Tam tahta için ayrı okuyucu ve yerel köprü bulunur.</p><div class="wrap">'+a('Oyunu aç','tahta/Gambit-156-Oyun.html','chip primary')+a('Teknik rapor',git+'/blob/main/tahta/Gambit-156-Ikinci-Gorus.md')+'</div></section></div>'
}
let serial=null,reader=null,interval=0,turn=0
export async function disconnect(){
 clearInterval(interval);turn++
 let r=reader,s=serial;reader=serial=null
 if(r){try{await r.cancel()}catch{}}
 if(s)try{await s.close()}catch{}
}
function test(){
 $('flat').innerHTML=intro('Tek kareyi dene','Kart olmadan örnek veriyi inceleyebilir veya yazılımı yükledikten sonra USB üzerinden kendi ölçümünü okuyabilirsin.')+
 '<div class="grid"><section class="card" id="readout"><div class="eyebrow" id="kind">BENZETİM · GERÇEK ÖLÇÜM YOK</div><div class="num"><span id="volt">—</span> <small>mV</small></div><b id="signal">Taş bekleniyor</b><canvas class="graph" width="900" height="230" id="graph"></canvas><p id="status"></p><div id="event"></div></section>'+
 '<section class="card"><h2>Okuma kontrolü</h2><label for="which">Beklediğin taş</label><select id="which">'+pieces.map((v,i)=>'<option value="'+i+'">'+v+' · '+ohms[i]+' kΩ</option>').join('')+'</select><div id="goal"></div><div class="wrap"><button class="primary" id="usb">'+I('usb')+' USB ile bağlan</button><button class="chip" id="fake">Örnek taşı koy</button></div><p class="minor" id="notice"></p><div class="note"><b id="stat">0 doğru · 0 hatalı</b>Her sayım için önce boş kareyi, sonra taşı kararlı görmeli. Taşı en az 1 saniye beklet ve tamamen kaldır. Kararsız okumaları da not et.</div><div class="wrap"><button id="restart">'+I('rotate-ccw')+' Sayacı sıfırla</button></div></section>'+
 '<section class="card full"><h2>İlk yükleme</h2><ol><li>Arduino kodu ZIP dosyasını çıkar. Arduino IDE’ye Espressif Systems’in esp32 paketini kur. GambitTekKare.ino dosyasını aç.</li><li>Kartı ESP32C3 Dev Module, Flash Size değerini 4 MB, USB CDC On Boot seçeneğini Enabled yap. Kartın portunu seçip yükle. Bu işlem mevcut yazılımı değiştirir.</li><li>Seri monitörü kapat. Bilgisayarda Chrome veya Edge ile USB bağlantısını aç. Alternatif olarak seri monitörde 115200 baud seç ve TK1 satırlarını oku.</li><li>Boş karede noktayı, 1 kΩ ile P kodunu bekle. Tahmini değer 327 mV. Doğrudan direnç denemesi geçince bakır yüzeyde 20 kez tekrarla.</li></ol>'+links()+'</section></div>'
 const ctx=$('graph').getContext('2d')
 let vals=[],good=0,bad=0,armed=false,last=0,real=false,put=false
 function stat(){ $('stat').textContent=good+' doğru · '+bad+' hatalı'+(good>=20&&!bad?' · 20 deneme tamam':'') }
 function measure(v,k){
  last=Date.now();$('volt').textContent=v===null?'—':v
  const i=keys.indexOf(k)
  $('signal').textContent=i>=0?pieces[i]+' · '+k:({'.':'Boş kare','~':'Dengeleniyor','!':'Düşük giriş','?':'Belirsiz temas','-':'Veri bekleniyor'})[k]
  $('status').textContent=i>=0?'Beklenen kod '+keys[+$('which').value]+' · Okunan kod '+k:({'.':'Taşı yerleştir. Boşta voltaj ölçüm sınırında kalabilir.','~':'Taşı oynatmadan bekle.','!':'USB’yi çıkarıp SIG ile GND arasında kısa devre veya eksik çekme direnci kontrolü yap.','?':'Temasları ve direnç değerini kontrol et.','-':'Karttan TK1 satırı gelmedi. Kablo ve yüklemeyi kontrol et.'})[k]
  if(k==='.')armed=true
  else if(k!=='~'&&k!=='-'&&armed){armed=false;if(k===keys[+$('which').value])good++;else bad++;stat()}
  if(v!=null){vals.push(v);if(vals.length>140)vals.shift()}
  ctx.clearRect(0,0,900,230);ctx.strokeStyle='#39635a';ctx.lineWidth=1.5
  for(let y=15;y<230;y+=50){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(900,y);ctx.stroke()}
  ctx.strokeStyle='#8de4b1';ctx.lineWidth=4;ctx.beginPath();vals.forEach((v,i)=>ctx.lineTo(900-(vals.length-1-i)*6.45,215-Math.min(v,2700)/13.5));ctx.stroke()
 }
 function demo(){if(!real)measure(put?mv[+$('which').value]:2500,put?keys[+$('which').value]:'.')}
 function reset(){good=bad=0;vals=[];armed=false;put=false;stat();$('fake').textContent='Örnek taşı koy';$('goal').textContent='Nominal değer yaklaşık '+mv[+$('which').value]+' mV';demo()}
 $('which').onchange=reset;$('restart').onclick=reset
 $('fake').onclick=()=>{put=!put;$('fake').textContent=put?'Örnek taşı kaldır':'Örnek taşı koy';demo()}
 $('notice').textContent='Benzetim, donanımın çalıştığını göstermez.'
 reset();interval=setInterval(()=>{if(real&&Date.now()-last>1300){armed=false;measure(null,'-')}else demo()},120)
 $('usb').onclick=async()=>{
  if(real){await disconnect();if(location.hash==='#test')test();return}
  if(!navigator.serial){$('notice').textContent='Web Serial yok. Masaüstü Chrome veya Edge kullan ya da seri monitörü aç.';return}
  const n=++turn
  let port=null,r=null,reason='Bağlantı kesildi.'
  try{
   port=await navigator.serial.requestPort()
   if(n!==turn)return
   await port.open({baudRate:115200});if(n!==turn)return
   serial=port;real=true;reset();measure(null,'-')
   $('fake').hidden=true;$('usb').textContent='Bağlantıyı kes';$('kind').textContent='USB · KART VERİSİ';$('notice').textContent='Ölçüm için taşın altı kuru ve temiz olmalı.'
   const dec=new TextDecoder();let buf=''
   reader=r=port.readable.getReader()
   while(n===turn){
    const {value,done}=await r.read();if(done||n!==turn)break
    let lines=(buf+dec.decode(value,{stream:true})).split('\n');buf=lines.pop().slice(-96)
    for(let line of lines){
     let m=/^TK1,\d{1,10},(\d{1,4}),([PNBRQKpnbrqk.~?!])$/.exec(line.trim())
     if(m&&+m[1]<=3500){measure(+m[1],m[2]);$('event').textContent=line.trim()}
    }
   }
  }catch(e){reason='Bağlantı kurulamadı veya kesildi. Seri monitörü kapatıp tekrar dene.'}
  finally{
   if(r)try{r.releaseLock()}catch{}
   if(port)try{await port.close()}catch{}
   if(n===turn&&$('notice')){serial=reader=null;real=false;$('notice').textContent=reason+' Örnek verilere dönüldü.';$('usb').textContent='USB ile bağlan';$('kind').textContent='BENZETİM · GERÇEK ÖLÇÜM YOK';$('fake').hidden=false;$('event').textContent='';reset()}
  }
 }
}
export function page(n){if(n==3){clearInterval(interval);test()}else $('flat').innerHTML=n==2?shop():project()}
