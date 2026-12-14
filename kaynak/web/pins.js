export const pieces=['Beyaz piyon','Beyaz at','Beyaz fil','Beyaz kale','Beyaz vezir','Beyaz şah','Siyah piyon','Siyah at','Siyah fil','Siyah kale','Siyah vezir','Siyah şah']
export const ohms=['1','1,8','2,7','3,9','5,1','6,8','8,2','10','12','15','18','22']
export const mv=[327,527,722,943,1129,1347,1497,1658,1807,1985,2126,2272]
export const keys="PNBRQKpnbrqk"
export const colors={v:'#d33a2f',g:'#303b47',s:'#008574',w:'#cd6c11',a:'#9161cd',b:'#d78513',c:'#2874d4',d:'#da5480',r:'#3c81bc',k:'#b97320'}
export const steps=[
['Tüm bağlantılar','Başlamak için 1. adımı seç. Kartlardaki pin adlarına bak. Modüllerde sıra ve yön değişebilir.'],
['ESP32-C3 ve deney kartı','USB kablosunu çıkar. Kartı masaya yalıtkan bir yüzey üzerine koy. Dişi uçları C3’e, erkek uçları deney kartına tak. 5V pinini boş bırak.'],
['Çoklayıcının gücü','GND ve EN aynı sütunda. EN düşükken modül açık. 100 nF seramik kondansatörü modülün VCC ve GND uçlarının arasına, mümkün olduğunca yakına bağla.'],
['Kanal seçimi','Dört dişi–dişi kablo kullan. Koddaki dört çıkış sıfırda tutulur. Böylece modül tek kareye giden C0 kanalını seçer.'],
['Sinyal ve 10 kΩ','Bir 10 kΩ direnci C4 ve C10 arasına tak. Bir bacağı 3V3, diğeri SIG ile birleşir. C0 hattını A15’e getir. C1–C15 boş kalır.'],
['İki temas noktası','Önce 1 kΩ direncin bacaklarını D15 ve D2’ye takıp dene. Sonra USB’yi çıkarıp bu direncin yerine iki temas kablosunu tak. Direnç taşın tabanına geçer.']
]
export const nets=[
[1,'v','C3 · 3V3','E4'],[1,'g','C3 · GND','E2'],[1,'s','C3 · GPIO0','E10'],
[2,'v','MUX · VCC','A4'],[2,'g','MUX · GND','A2'],[2,'g','MUX · EN','B2'],[2,'k','100 nF · VCC','MUX · GND'],
[3,'a','C3 · GPIO5','MUX · S0'],[3,'b','C3 · GPIO6','MUX · S1'],[3,'c','C3 · GPIO7','MUX · S2'],[3,'d','C3 · GPIO10','MUX · S3'],
[4,'s','MUX · SIG','A10'],[4,'r','C4 · 10 kΩ','C10'],[4,'w','MUX · C0','A15'],
[5,'w','D15','Merkez'],[5,'g','D2','Yan · GND']]
export const intro=['Yalıtkan gövde','Taş direnci','Pul ve halka','Ortalamaya yarayan yuva','Sabit temas yüzeyi','Yalıtkan altlık']
export const detail=['İlk denemede 18 mm çaplı plastik bir disk yeterli. Alt yüzde direnç ve teller için oyuk aç. Taş çevrilse de iki temas yerinde kalmalı.','Prototip için ince bacaklı 1 kΩ %1 direnç kullan. Bir uç merkez puluna, diğer uç halkaya gider. Görselde direnç için açılacak boşluk temsili.','Merkez pulu Ø 3,8 mm. Halkanın iç çapı 10,2 mm, dış çapı 15,8 mm. İkisi aynı düzlemde olmalı ve birbirine yalnızca direnç üzerinden bağlanmalı.','24 × 24 mm yalıtkan plakadaki Ø 19 mm delik, 18 mm tabanı ortalar. İlk denemede karton kullanabilirsin.','Merkez temasını C0 hattına, 6,5 mm sağdaki teması GND’ye götür. İki bağımsız bakır parça aynı yükseklikte olmalı. Yüzeyde yalnızca bu iki nokta açık kalsın.','İlk testte ekran kullanma. Karton veya sert plastik üzerinde çalış. Bağlantıları alt yüzden geçir ve yalıt.']
