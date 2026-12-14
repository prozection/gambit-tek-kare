const link=(text,url)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+text+' ↗</a>'
const source=[
 ['Arzopa A1T · 15,6 inç','n11 · Sepet fiyatı, teyit gerekli',5979.08,'https://www.n11.com/urun/arzopa-a1-t-156-full-hd-60hz-ips-ultra-ince-dokunmatik-tasinabi-78972126'],
 ['Raspberry Pi 4 B · 3 GB','SAMM · oyun bilgisayarı',5998.97,'https://market.samm.com/raspberry-pi-4-3gb'],
 ['ESP32-C3 Super Mini','Alkatronik · okuyucu',239.31,'https://alkatronik.com/tr/product/esp32-c3-super-mini-940'],
 ['4 × CD74HC4067','Direnç 9777 · 4 × 37,70 TL',150.80,'https://www.direnc.net/cd74hc4067-16-channel-analog-digital-multiplexer'],
 ['microSD ve soğutucu','32 GB veya üzeri, düşük profilli pasif soğutucu',650],
 ['Kasa ve bağlantı parçaları','Havalandırmalı levhalar, mesnetler, vida ve ayaklar',950],
 ['Taşlar ve algılama','32 taş, yuva, PET, temaslar, dirençler, taşıyıcı ve yedekler',1350],
 ['Kısa kablolar','Mikro HDMI → mini HDMI, USB veri ve güç, iki geçiş soketi, UART',850],
 ['Kargo ve sarf','Farklı mağazalar için tahmin',350],
 ['Haricî besleme · isteğe bağlı','2 × P16ZM · örnek fiyat. Uygun kaynağın varsa 0 gir.',2098,'https://karsilastirma.io/powerbank/xiaomi-lite-22-5w'],
 ['Ek masraf','Atölye, alet, ücretli işçilik veya diğer farklar',0]
]
const showTL=cents=>(cents/100).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})+' TL'
const dims=[
 ['Kasa','398 × 252 × yaklaşık 50 mm','Ayaklar dahil. En yüksek taşla birlikte yaklaşık 86,4 mm. Taşları taşıma sırasında ayrı kutuya al.'],
 ['Monitör','355 × 220 × 9,3 mm',link('Arzopa A1T','https://www.arzopa.com/products/arzopa-a1t-touch-portable-monitor')+' dış ölçüsü. 1920 × 1080 piksel. Etkin alan 15,6 inç ve 16:9 oranından yaklaşık 345,35 × 194,26 mm hesaplandı. Çerçeve payı, sol portlar ve kapalı standın konumu numuneden ölçülmeli.'],
 ['Oyun alanı','192 × 192 mm','Tahta 24 mm aralıkla dizilmiş 64 kareden oluşur. 18 mm tabanlı komşu taşlar arasında 6 mm boşluk kalır. OLED veya LCD üstünde basıncı sınırlamak için sökülebilir yalıtkan alt film kullan.'],
 ['Temaslar','6,5 mm merkez aralığı','Her karede bir sinyal ve bir ortak toprak teması var. Dış halka, taş döndürülse bile yan teması karşılar. Çizim elektriksel üretim dosyası değildir.'],
 ['Bilgisayar','85 × 56 mm',link('Raspberry Pi 4 B','https://pip-assets.raspberrypi.com/categories/545-raspberry-pi-4-model-b/documents/RP-008344-DS-7-raspberry-pi-4-product-brief.pdf')+' kart ölçüsü. Çıkıntılar, kısa fişler ve soğutucu için ayrılan hacimler temsilidir.'],
 ['Okuyucu','134 × 46 mm',link('C3 Super Mini','https://www.espboards.dev/blog/esp32-super-mini-comparison/')+' 22,52 × 18 mm. '+link('Çoklayıcı','https://www.robotizmo.net/cd-74hc4067-16-kanal-analog-dijital-coklayici')+' 40 × 18 mm. Satıcı revizyonunu teyit et.'],
 ['Arka panel','A · ekran    /    B · Pi','İki ayrı geçiş soketi. A ekranın ikinci USB-C portunu, B Raspberry Pi’nin güç portunu besler. Kaynakları doğrudan birbirine bağlama. Powerbank kasaya girmez.'],
 ['Haricî besleme','A için 5 V / 2 A, B için 5 V / 3 A','Örnekte iki ayrı '+link('Xiaomi Lite','https://www.mi.com/tr/product/xiaomi-power-bank-10000mah-22w-lite/specs/')+' kullanıldı. Tek ünitenin çoklu port çıkışı toplam 5 V / 3 A ile sınırlı. Tek kaynak istiyorsan eşzamanlı port değerlerini teyit et.']
]
const tests=[
 ['Monitör seçimi','Model kodunu kontrol et. A1T dokunmatik olmalı. Üreticinin Windows için verdiği destek Raspberry Pi OS uyumunu garanti etmez. Satın almadan önce Pi ile çoklu USB bağlantısında dokunma testi veya iade koşullarını doğrula.'],
 ['Ekran ve dokunma','Pi mikro HDMI → ekran mini HDMI. Pi USB-A → ekran tam işlevli USB-C. Aşağıdaki haricî güç bağlantılarını ayrı kullan. Ekranın dört köşesini ve sağ menüyü dene. Denemeyi yalıtılmış film örneği takılıyken ve çıkarıldığında tekrarla. Taşları hareket ettirirken sağ menü kullanılabilmeli. İstemsiz dokunuş ve ters koordinat olmamalı.'],
 ['Gerçek ölçü','Oyun dosyasını tam ekran aç. Ayar bölümünde renkli tahta alanını ölç ve 192 × 192 mm’ye ayarla. Önce kâğıt şablonla kıyasla. Aldığın ekranda gerçek yüksekliği buna yetmiyorsa teması yeniden ölçülendir.'],
 ['Taş okuyucu','GPIO21 → 1 kΩ → Pi GPIO15 (pin 10), ortak GND (pin 6). 3,3 V mantık. Önce a8 üzerinde 12 kodu ve boş durumu dene. Sonra dört çoklayıcıyı a8, a6, a4 ve a2 ile ayrı ayrı sına. Her taşı farklı açıyla 20 kez indirip kaldır. Hatalı veya kararsız okumada büyük katmana geçme.'],
 ['Haricî güç','A monitöre, B Pi’ye. Güç ve USB veri bağlantılarını cihazların kılavuzuna göre doğrula. Pi kapalıyken monitörden geri besleme olmamalı. Düşük voltaj uyarısı, titreşim veya aşırı ısı varsa dur. Gücü kesmeden önce Raspberry Pi OS’i kapat.'],
 ['Paketleme','Gerçek fişleri ve bükülme payını kontrol et. Modelde sol kablo ile iç duvar arasında yaklaşık 6,4 mm, ön şerit ile üst çerçeve altında 2 mm’den az pay var. Aynı katmandaki kablolar ayrıca kontrol edilmeli. Soğutucunun arka yüze basmadığını, her iki haricî fişin rahatça çıktığını ve havalandırmayı doğrula.']
]


export function budget(ico){
 const $=s=>document.getElementById(s),modal=$('costModal')
 modal.innerHTML='<header class="costTop"><div><div class="kicker">GAMBIT &nbsp; / &nbsp; 15.6</div><h1>Ölçü ve bütçe</h1></div><button id="leaveCost" aria-label="Kapat">'+ico('x')+'</button></header>'+
 '<div class="tabs3"><button class="on">Maliyet</button><button>Ölçüler</button><button>Doğrulama</button></div><div class="roll">'+
 '<section><div id="totalBox" aria-live="polite"></div><p>Her satırın toplamını TL olarak değiştirebilirsin. Bağlantılı satırlar ilan fiyatı, diğerleri tahmini gider. Tutarlar bu sayfa açıkken saklanır.</p>'+
 '<div class="prices">'+source.map(([title,desc,v,url],i)=>'<label><div><b>'+title+'</b><small>'+(url?link(desc,url):desc)+'</small></div><input inputmode="decimal" aria-label="'+title+' TL" value="'+v.toFixed(2).replace('.',',')+'" data-index="'+i+'"></label>').join('')+'</div><button class="small" id="resetCost">'+ico('rotate-ccw')+'İlk fiyatlara dön</button>'+
 '<p class="warning">Tutar sabit fiyat teklifi değildir. İlanlar farklı satıcılara aittir. Kasa ve temasların elde yapılacağı varsayıldı. Özel 192 × 192 mm film için teklif alınmadı. 1.350 TL yalnızca deneme payıdır. Özel PCB, baskı, alet satın alma ve ücretli işçilik için varsayılan tutar sıfırdır. İhtiyaç varsa ek masrafı güncelle.</p></section>'+
 '<section hidden><p>Ölçüler milimetre cinsindendir. Monitör dış sınırları üretici ölçülerinden alındı. Soket merkezleri tahminidir. Küçük bileşenler, el yapımı taşıyıcı ve kablolar sadeleştirildi.</p>'+
 dims.map(([a,b,c])=>'<article><div><strong>'+a+'</strong><b>'+b+'</b></div><p>'+c+'</p></article>').join('')+
 '<p class="warning">Kapalı montajda 55 grup çifti, taş kesitinde 15 grup çifti üçgen yüzeyler üzerinden tarandı. Gruplar arası kesişim bulunmadı. Toleranslar, aynı grubun içindeki parçalar, fiş kuvveti, ısınma ve tel esnemesi bu testin dışında.</p></section>'+
 '<section hidden><p class="warning">Donanım denemeleri yapılmadı. Aşağıdaki adımları gerçek parçalarla kontrol ettiğinde işaretle. Bu kontrol listesi satın alma onayı vermez.</p>'+
 tests.map(([t,d],i)=>'<article><label class="verify"><input type="checkbox"><strong>'+(i+1)+'. '+t+'</strong></label><p>'+d+'</p></article>').join('')+
 '<p>'+link('Pi besleme gereksinimleri','https://www.raspberrypi.com/documentation/computers/raspberry-pi.html')+' · '+link('Powerbank güvenliği','https://www.productsafety.gov.au/consumers/be-safe-around-the-home/safely-use-batteries-and-technology/power-banks-guide')+'</p></section></div>'
 const inputs=[...modal.querySelectorAll('.prices input')]
 function update(){
  let cents=0,bad=false,device=0
  for(const field of inputs){
   let val=field.value.trim().replace(/\s/g,'')
   if(val.includes(','))val=val.replace(/^(\d{1,3}(?:\.\d{3})+),(.*)$/,(_,a,b)=>a.replace(/\./g,'')+','+b)
   val=val.replace(',','.')
   const ok=/^\d{1,7}(\.\d{1,2})?$/.test(val)&&(+val>0||+field.dataset.index>=9)
   field.setAttribute('aria-invalid',!ok)
   bad||=!ok
   if(ok){cents+=Math.round(+val*100);if(+field.dataset.index!==9)device+=Math.round(+val*100)}
  }
  $('totalBox').classList.toggle('over',bad)
  $('totalBox').innerHTML=bad?'<b>Fiyatı kontrol et</b><span>1234,56 biçimini kullan.</span>':'<div><small>Haricî besleme hariç</small><b>'+showTL(device)+'</b></div><div><small>Genel tahmin</small><b>'+showTL(cents)+'</b></div>'
 }
 inputs.forEach(f=>f.oninput=update)
 $('resetCost').onclick=()=>{inputs.forEach(f=>f.value=f.defaultValue);update()}
 update()
 const pages=[...modal.querySelectorAll('section')],tabs=[...modal.querySelectorAll('.tabs3 button')]
 tabs.forEach((b,i)=>b.onclick=()=>{pages.forEach((s,j)=>{s.hidden=i!==j;tabs[j].classList.toggle('on',i===j)});modal.querySelector('.roll').scrollTop=0})
 $('fees').onclick=()=>modal.showModal()
 $('leaveCost').onclick=()=>modal.close()
}

