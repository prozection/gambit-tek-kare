# Gambit · Tek kare

**[3B bağlantı rehberini tarayıcıda aç](https://prozection.github.io/gambit-tek-kare/)** &nbsp; · &nbsp; [Arduino kodunu indir](https://github.com/prozection/gambit-tek-kare/raw/refs/heads/main/TekKare-Arduino.zip) &nbsp; · &nbsp; [Tüm projeyi indir](https://github.com/prozection/gambit-tek-kare/archive/refs/heads/main.zip)

Satranç taşının altındaki direnci iki bakır temasla okuyan kamerasız prototip. Önce tek bir beyaz piyonu deniyoruz. Çalışan örnekte sıra, diğer dirençleri ve daha sonra tam tahtayı sınamaya gelir.

![ESP32-C3, analog çoklayıcı, deney kartı ve tek kare](gorseller/start.png)

> **Prototip aşamasında.** ESP32-C3 kodu derlendi. Sınıflandırma ve tarayıcı arayüzü yazılım testlerinden geçti. Gerçek devre, temas güvenilirliği, ekran ve güç sistemi henüz fiziksel olarak test edilmedi. Modül pinleri için kendi kartındaki yazıları esas al.

## İlk deneme için alışveriş

| Parça | Adet | Ayrıntı |
|---|---:|---|
| [ESP32-C3 Super Mini](https://alkatronik.com/tr/product/esp32-c3-super-mini-940) | 1 | USB-C, 4 MB flash. 3V3, GND ve GPIO0 uçları erişilebilir olmalı. |
| [CD74HC4067 modül](https://www.direnc.net/cd74hc4067-16-channel-analog-digital-multiplexer) | 1 | 3,3 V ile çalışan HC sürümü. 16 kanaldan yalnız C0 kullanılacak. |
| Mini deney kartı | 1 | 170 delik, 17 sütun, 2,54 mm aralık. |
| %1 metal film direnç | 2 | Bir 10 kΩ çekme direnci, bir 1 kΩ beyaz piyon direnci. |
| 100 nF seramik kondansatör | 1 | 104 işaretli, en az 10 V. |
| Dişi–erkek ve dişi–dişi jumper | 8 ve 4 | 10–15 cm. Her iki modül için lehimli erkek pin iste. |
| USB-C veri kablosu | 1 | Bilgisayarınla uyumlu olmalı. |
| Bakır bant, iki ince bağlantı teli, yalıtkan bant, plastik veya karton | Birer örnek | Ø 18 mm disk ve 24 mm kare için. |
| Multimetre, havya, lehim | Gerektiğinde | Hazır lehimli modüller ilk denemeyi kolaylaştırır. |

İki modül için örnek ilanların toplamı yaklaşık **277 TL**. Kalan parçalar, aletler ve kargo dahil değil. Satın almadan önce fiyatı, stok durumunu ve kart sürümünü doğrula. [Alemdar Teknik](https://www.alemdarteknik.com/tr) için bu iki modelin aynı anda stokta olduğu doğrulanmadı. İlk kare için dokunmatik ekran, Pi ve powerbank gerekmez.

## Bağlantılar

USB kablosu çıkarılmışken bağla. 5V pinini boş bırak. Tüm elektronik 3,3 V ile çalışır. İki modül deney kartının dışında durur. 3B modelde üstte kalan A–E grubunda aynı numaralı beş delik ortak. Orta yarığın karşı tarafı bağımsızdır.

| Başlangıç | Bitiş |
|---|---|
| C3 3V3, GND, GPIO0 | Sırasıyla E4, E2, E10 |
| MUX VCC, GND, EN | Sırasıyla A4, A2, B2. EN düşük tutulur. |
| 100 nF | Modüle yakın, VCC ile GND arasına |
| C3 GPIO5, GPIO6, GPIO7, GPIO10 | MUX S0, S1, S2, S3 sırasıyla. Yazılım hepsini düşük tutar. |
| MUX SIG | A10 |
| 10 kΩ | C4 ile C10 arasına |
| MUX C0 | A15. C1–C15 boş kalır. |
| İlk masa testi | 1 kΩ direnci D15 ile D2 arasına tak. |
| Gerçek taş testi | Önce test direncini çıkar. D15 merkeze, D2 yan temasa gider. 1 kΩ direnç artık taşın pul ve halkası arasındadır. |

> C3 üzerindeki **GPIO0** ile MUX üzerindeki **C0** farklı uçlardır. GPIO0, SIG okur. C0 taşın merkezine gider. 3V3 ile GND arasında kısa devre olmadığını enerjisiz kontrol et. Adres pinlerini ayrıca GND’ye bağlama.

![Sinyal yolu](gorseller/step.png)

## Kurulum

1. [GambitTekKare](GambitTekKare) klasörünü veya yukarıdaki Arduino ZIP dosyasını çıkar. Arduino IDE’de Espressif Systems’in **esp32** kart paketini kur. Arduino çekirdeği 2.0.17 ile derleme doğrulandı.
2. **GambitTekKare.ino** dosyasını aç. **Okuma.h** aynı klasörde olmalı. Kart olarak **ESP32C3 Dev Module**, flash boyutu olarak **4 MB**, **USB CDC On Boot** için **Enabled** seç.
3. Kartı veri kablosuyla bilgisayara bağla. Doğru portu seç ve yükle. Bu işlem mevcut yazılımı değiştirir. Gerekli kayıtları önceden yedekle. Port görünmezse BOOT basılıyken RESET’e basıp bırak, sonra BOOT’u bırak ve portu tekrar seç.
4. Seri monitörde 115200 baud kullan. Alternatif olarak seri monitörü kapat, masaüstü Chrome veya Edge ile [Test sayfasına](https://prozection.github.io/gambit-tek-kare/#test) gir ve **USB ile bağlan** düğmesinden kartını seç. Web sayfası seri porttan yalnızca okur. Ölçümler tarayıcıda kalır.
5. Bağlantı değişikliklerinden önce USB’yi çıkar. D15–D2 açıkken nokta, 1 kΩ takılıyken **P** görmeyi bekle. Önce geçici dirençle, ardından fiziksel taşla kontrol et.

PlatformIO ile [okuyucu](okuyucu) klasöründe `pio run` kullanılabilir. Alternatif hazır [ESP32-C3 4 MB birleşik imajı](TekKare-C3-4MB.bin) yalnız bu hedef için 0x0 başlangıç adresindedir. [SHA-256](SHA256.txt). Arduino IDE’de kaynak kodla yüklediysen ayrıca imaj yazma.

## Taş ve kare

[1∶1 şablonu](https://prozection.github.io/gambit-tek-kare/Sablon.html) A4 kağıda %100 yazdır. Cetvelle 50 mm kontrol çizgisini ölç. Taş tabanı 18 mm, yuva 19 mm, kare 24 mm. İlk provayı yalıtkan altlıkta yap.

- **Kare** üzerinde merkez ve 6,5 mm sağında GND teması var. Teller alttan gitmeli. Üstte iki açık nokta dışında iletken kalmasın.
- **Taş** altında Ø 3,8 mm merkez pulu ve iç/dış çapları 10,2 / 15,8 mm olan halka bulunur. Direnç bir uçtan pula, diğerinden halkaya bağlanır. Lehim çıkıntıları taşı sallamamalı.
- Taşı devreden ayırıp multimetreyle pul–halka arasını ölç. Beyaz piyonda yaklaşık 1 kΩ beklenir. İletken bant yapışkanının iletken olduğunu varsayma.
- 20 kez indirip kaldır. Her seferinde yüzeyi biraz döndür, bastırma, en az bir saniye bekle. Kararlı ve doğru okuma gelmeden tam filme geçme. Bu test yalnızca ilk denemedir.

![Taşın katmanları](gorseller/cut.png)

## Ölçümleri yorumlama

Örnek seri satırı `TK1,5300,327,P` protokolü, açılıştan sonraki milisaniyeyi, mV ölçümünü ve kararlı beyaz piyonu gösterir. Beş eşleşen örnekten önce `~` görünür. Nokta boş, `?` belirsiz, `!` çok düşük giriş anlamına gelir. Boşta 3,3 V çekme hattı ADC ölçüm aralığının üstüne çıkar. Ekranda tam 3300 mV bekleme. Boş okuma tek başına bağlantıyı kanıtlamaz.

| Taş | Piyon | At | Fil | Kale | Vezir | Şah |
|---|---:|---:|---:|---:|---:|---:|
| Beyaz kod | P | N | B | R | Q | K |
| Beyaz kΩ | 1 | 1,8 | 2,7 | 3,9 | 5,1 | 6,8 |
| Siyah kod | p | n | b | r | q | k |
| Siyah kΩ | 8,2 | 10 | 12 | 15 | 18 | 22 |

Seri monitörde satır sonu LF ile `SHOW` eşikleri listeler. Kararlı ve doğrulanmış bir beyaz piyon varken `CAL P`, siyah piyon varken `CAL p` yazılabilir. `CAL .` yalnız boş kare içindir. `DEFAULTS` tek kare kalibrasyonunu sıfırlar. Kalibrasyon, 24 ölçümde 46 mV üzerinde oynama, merkeze 100 mV üzerinde sapma veya komşu kodlarla 100 mV altında aralık varsa kaydedilmez. Her zaman boş görünüyorsa C0, SIG, EN ve toprak yolunu tutarlı bağladığını kontrol et. `!` görürsen enerjiyi kesip kısa devre ve çekme direncini kontrol et.

## Tam proje

[15,6 inç 3B montaj](https://prozection.github.io/gambit-tek-kare/tahta/Gambit-156-3B.html) · [Satranç oyna](https://prozection.github.io/gambit-tek-kare/tahta/Gambit-156-Oyun.html) · [İkinci görüş](tahta/Gambit-156-Ikinci-Gorus.md) · [Kaynak dosyaları](tahta/Kaynak)

Tek kare yazılımı bağımsız bir ölçüm aracıdır. Tam oyunun fiziksel modu 64 karelik veri bekler ve [ayrı okuyucuyu](tahta/C3) kullanır. Kodların görevlerini karıştırma. A1T dokunmatiği, çift besleme ve özel temas filmi gerçek donanımda doğrulanmalı.

## Teknik başvurular

[TI CD74HC4067 veri sayfası](https://www.ti.com/lit/ds/symlink/cd74hc4067.pdf) · [Espressif ADC](https://docs.espressif.com/projects/arduino-esp32/en/latest/api/adc.html) · [Espressif USB CDC](https://docs.espressif.com/projects/arduino-esp32/en/latest/tutorials/cdc_dfu_flash.html) · [Espressif Arduino IDE kurulumu](https://docs.espressif.com/projects/arduino-esp32/en/latest/installing.html) · [Super Mini pin bilgisi](https://www.espboards.dev/esp32/esp32-c3-super-mini/)

3B sayfa için [kaynak](kaynak) klasöründe `npm install` ve `node build.cjs` kullanılır. Çıktı kökteki index.html dosyasıdır. Üçüncü taraf lisansları [Three.js](tahta/Kaynak/Three-LICENSE.txt), [Manrope](tahta/Kaynak/Manrope-LICENSE.txt) ve [Lucide](tahta/Kaynak/Lucide-LICENSE.txt).
