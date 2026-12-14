export const parts=[
 ['Taşlar','Satranç taşları','32 ADET · Ø 18 mm','Dik duran minyatür taşlar. Piyon yaklaşık 22 mm, şah yaklaşık 43 mm yüksekliğinde. Her tabanda bir merkez pulu, dış halka ve taş kodunu belirleyen direnç var.','Taş kesitini aç'],
 ['Yuva','Yuva plakası','192 × 192 mm','Çıkarılabilir ince plaka, 19 mm yuvalarla taşları ortalar. Taş ile yuva arasındaki 0,5 mm yan pay gerçek numunede sınanmalı.','Taş kesitini aç'],
 ['Temas filmi','Bakır temas filmi','64 SİNYAL + ORTAK GND','Dört yalıtılmış demet ön çerçevenin altından geçer. Her birinde 16 sinyal ve ortak GND bulunur. Konnektör aralığı 0,50 mm varsayıldı. Film uçlarının dağılımı temsilidir. Dokunmatik mod için filmi ve yuvayı birlikte çıkar.','Kanalları gör'],
 ['Çerçeve','Üst çerçeve','398 × 252 mm','Ekranın sol tarafında açılı görüntü ve USB fişleri için ek boşluk var. Arka kenardaki A ve B işaretleri iki ayrı haricî güç girişini gösterir.'],
 ['A1T','Dokunmatik ekran','ARZOPA A1T · 15,6 İNÇ','355 × 220 × 9,3 mm monitör. 1920 × 1080 görüntü mini HDMI üzerinden, dokunma verisi USB üzerinden gider. Stand kapalıdır. Soket merkezleri tahminidir.','Temas kesiti'],
 ['Raspberry Pi','Raspberry Pi 4 B','85 × 56 mm · 3 GB','Oyunu ve oyun incelemesini çalıştırır. Okuyucudan GPIO15 ile tek yönlü veri alır. Soğutucu ve alt hava kanalları için yer ayrıldı.','Veri hattı'],
 ['C3 ve çoklayıcılar','Taş okuyucu · C3','134 × 46 mm · TAŞIYICI','ESP32-C3, dört 16 kanallı modülden taş kodlarını okur. USB beslemesini Raspberry Pi verir.','Bağlantılar'],
 ['A / B girişleri','Haricî güç girişleri','ARKA KENAR · 2 USB-C','A monitöre, B bilgisayara gider. Bunlar ayrı 5 V beslemelerdir. Haricî kaynaklar çizimin dışında. Kartların besleme uçlarını birbirine bağlama.','Güç şeması'],
 ['Gövde','Gövde ve mesnetler','KASA · 3 mm DUVAR','Pil bölmesi yok. Güç soketleri arka duvardaki açıklıklarda durur. Monitör ve kart destekleri ön temas demetlerinden ayrıdır.'],
 ['Taban','Havalandırmalı taban','SÖKÜLEBİLİR KAPAK','Ayaklar tabanı masadan kaldırır. İki yarık grubu ve arka açıklık, kartların çevresinde hava dolaşımı için ayrıldı. Isı testi gerekli.']
]
export const closeup=[
 ['Gövde','Taş gövdesi','Ø 18 mm','Gövdeyi yalıtkan malzemeden üret. Alt yüzde direnç için bir yuva ve elektrot taşıyıcısı gerekir.'],
 ['Kod direnci','Kod direnci','%1 TOLERANS','Taşın türünü ve rengini belirler. Direnç iki elektrot arasındadır. Üstteki listeden taşı değiştirebilirsin.','Ölçümü gör'],
 ['Pul ve halka','Pul ve dış halka','EŞ MERKEZLİ','Merkez pulunun çapı 3,8 mm. Dış halka 5,1–7,9 mm yarıçapları arasında. Elektrotlar aynı düzlemde ve birbirinden yalıtılmış olmalı.','Ölçümü gör'],
 ['Yuva','Yalıtkan yuva','Ø 19 mm','24 mm karenin ortasındaki yuvada, taş tabanının her yanında nominal 0,5 mm pay var.'],
 ['PET ve bakır','Temas yüzeyi','MERKEZ + 6,5 mm','Merkez sinyal, sağdaki temas GND. Üst film ile LCD ayrı yüzeylerdir. Temaslar parmakla bastırmadan çalışmalı.','Kanal yolunu gör'],
 ['Ekran','Kapak camı ve LCD','24 × 24 mm','Tahta renkleri ve hamle vurguları alttaki ekrandan gelir. Görüntü işleme kullanılmaz.']
]

export const tokenNames=['Piyon','At','Fil','Kale','Vezir','Şah']
export const codes=['1001','1801','2701','3901','5101','6801','8201','1002','1202','1502','1802','2202']
export const amounts=[1,1.8,2.7,3.9,5.1,6.8,8.2,10,12,15,18,22]
export const nominal=[327,527,722,943,1129,1347,1497,1658,1807,1985,2126,2272]
export const tokenName=i=>(i<6?'Beyaz ':'Siyah ')+tokenNames[i%6].toLocaleLowerCase('tr')
export const resistance=i=>String(amounts[i]).replace('.',',')+' kΩ'
export const id=i=>String(i+1).padStart(2,'0')
export const selectToken=(sel,index)=>{sel.innerHTML=amounts.map((_,i)=>'<option value="'+i+'">'+tokenName(i)+' · '+resistance(i)+'</option>').join('');sel.value=''+index}

