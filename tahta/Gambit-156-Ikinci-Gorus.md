# Gambit 15.6 | Satın alma öncesi ikinci görüş

**Karar — Tüm seti henüz sipariş etme.** 15,6 inç ekran, 24 mm kare ve kasadan bağımsız güç kaynağı taşınabilir bir prototip için makul. En büyük belirsizlik, özel temas filminin gerçek taşlarla ve dokunmatik ekranla aynı anda çalışması. Uygun fiyatlı bir numune başarısız olursa kasa ve 64 karelik film masrafını önceden yapmamış olursun.

Bu değerlendirme Google Antigravity CLI’nin model ve bağlantılar hakkındaki ikinci görüşünü, kaynak kod kontrolünü, üretici belgelerini ve yerel yazılım testlerini bir araya getiriyor. Donanım elde yok. Fotoğraflar yerine bilgisayarda oluşturulmuş 3B görünüşler var.

## Satın alma sırası

| Sıra | Deneme | Hangi durumda devam edilir? |
| --- | --- | --- |
| 1 | Ücretsiz prova | [Şablonu](Gambit-156-Olcek.html) %100 yazdır. 50 mm kontrol çizgisini ve 192 mm kenarları ölç. İki 18 mm tabanı komşu karelere koy. 6 mm nominal ara, parmakların için yeterli olmalı. |
| 2 | Tek kare | Bir C3, bir CD74HC4067, iki temaslı bir örnek, 10 kΩ çekme direnci ve 12 örnek taş direnci ile başla. Boş durumu ve her kodu farklı açılarda 20 kez dene. Bastırmadan kararlı okuma ve sıfır yanlış taş tanıma hedefle. |
| 3 | Ekran ve Pi | Önce satıcıda, ödünç cihazla veya deneme koşulu açıkça teyit edilmiş ürünle dene. HDMI görüntü ve USB dokunma aynı anda açıkken Pi OS’te dört köşeyi, saati ve menüyü kontrol et. Temas örneğini koyup kaldırırken tekrar et. |
| 4 | Dört kare ve güç | a8, b8, a7, b7 ile bitişik kareleri test et. Ayrıca dört ayrı çoklayıcıyı a8, a6, a4 ve a2 üzerinden dene. Tam ekran parlaklığında, bot çalışırken ve USB bağlıyken gerilim, istenmeyen akım ve ısı davranışını yetkin bir elektronikçiyle doğrula. |
| 5 | Tam ölçek | Özel film teklifi, gerçek çıkış yönleri, stand, fiş boyları, bükülme yarıçapları ve kart montaj delikleri doğrulandıktan sonra kasa üretimine geç. Camın üzerine sert metal veya sivri uç koyma. Isınma denemesini kapalı gövdede de tekrarla. |

## İkinci görüşteki beş bulgu

**1. Dokunmatik ekran ve film** — Topraklı iletkenler kapasitif algılamayı etkileyebilir. Tahta üzerindeki dokunmalar fiziksel modda hamle üretmiyor. Sağ menünün çalışması hâlâ ekranın fiziksel davranışına bağlı. Tek kare testi olumlu olsa da tam film takılıyken hayalet dokunma testi gerekir. Yuva ve film dokunmatik oyun için birlikte kaldırılmalı. Kablo bağlantısını sökmeden yapılacak servis konumu ve gerilim giderici henüz tasarlanmadı. [Arzopa A1T üretici sayfası](https://www.arzopa.com/products/arzopa-a1t-touch-portable-monitor) HDMI ile USB dokunma bağlantısını tarif ediyor. Raspberry Pi OS için bu birleşimin doğrulandığı bir üretici taahhüdü bulamadım.

**2. Güç** — Arka A girişi ekran için 5 V / 2 A, B girişi [Raspberry Pi 4 B](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html) için 5 V / 3 A hedefiyle ayrıldı. İki ayrı kaynağın artı uçlarını birleştirme. Ekranın veri kablosu da güç taşıyabilir. A1T içinde geri akım engelleme olup olmadığı bu projede ölçülmedi. Geri besleme kesinleşmiş bir arıza değil, açık bir kontrol maddesi. USB kablosunu keserek çözüm varsayma. Hazır geçiş soketleri kablo kaybı ve USB-C yön uyumu açısından sınanmalı. [Xiaomi P16ZM](https://www.mi.com/tr/product/xiaomi-power-bank-10000mah-22w-lite/specs/) çoklu çıkışta toplam 5 V / 3 A bildiriyor. Tek P16ZM iki girişin birlikte tam yük hedefini karşılamıyor. İki ayrı ünite sadece fiyat senaryosu. Tek kutu tercih edersen iki portun eşzamanlı değerlerini ve toplamını teyit et.

**3. Taş tanıma** — Her taşta tip ve renk için bir direnç var. Aynı renk ve türde iki taş birbirinden ayırt edilemez. Oyun bilinen konumla eşleşir, ardından yasal hamleleri kaydeder. Rasgele dizilen bir pozisyonu otomatik olarak yeni oyunun başlangıcı yapmaz. 12 nominal kod arasındaki en dar fark 141 mV. Okuyucu, kalibrasyona göre en fazla ±63 mV kabul eder. 10 kΩ çekme, 3,3 V ve varsayılan 100 Ω seri yol modelinde 1 kΩ beyaz piyon yaklaşık 327 mV verir. Yola 250 Ω daha eklenirse okuma yaklaşık 393 mV olur ve nominal pencereyi aşar. Bu bir duyarlılık hesabı. Temas direnci ölçülmedi. [Espressif kalibrasyon notları](https://docs.espressif.com/projects/esp-idf/en/latest/esp32c3/api-reference/peripherals/adc/adc_calibration.html) ve [TI çoklayıcı verileri](https://www.ti.com/lit/ds/symlink/cd74hc4067.pdf) gerçek parçalarla ölçüm planı için referanstır.

**4. Mekanik** — Kasa yaklaşık 398 × 252 × 50 mm. Ayaklar ile şahın tepesi arası yaklaşık 86,4 mm. Monitörün dışı 355 × 220 × 9,3 mm. Etkin alan yüksekliği nominal 15,6 inç ve 16∶9 oranından yaklaşık 194,3 mm hesaplandı. 192 mm tahta için üstte ve altta yalnızca yaklaşık 1,1 mm kalıyor. Gerçek etkin alan ve çerçeve başlangıcı ölçülmeli. Kapalı modelde 55 montaj ve bir piyon kesitinde 15 katman çifti tarandı. Gruplar arasında kesişen üçgen bulunmadı. En dar modellenen ön şerit üst payı 1,645 mm, sol kablo payı 6,376 mm. Aynı gruptaki tel-tel temasları, vidaların yük taşıması, fiş toleransları ve ısıl genleşme test kapsamı dışında. GLB bir inceleme modeli. Kesim ve baskı için imalat dosyası sayılmamalı.

**5. Bütçe ve bileşenler** — Antigravity, 3 GB sürümü konusunda yanıldı. [Raspberry Pi’nin ürün belgesi](https://pip-assets.raspberrypi.com/categories/545-raspberry-pi-4-model-b/documents/RP-008344-DS-7-raspberry-pi-4-product-brief.pdf#page=3) 3 GB seçeneğini listeliyor. USB üzerinden C3 verisi önerisi ileride kablo sayısını azaltabilir. Mevcut okuyucuda USB konsolu kalibrasyon ve aralıklı teşhis için kullanılır. Yaklaşık 55 ms aralıklı normal veri çıkışı GPIO21 üzerinden UART olduğu için bu sürümde o hat korundu.

## Maliyet hesabı

| Kalem | Varsayılan TL |
| --- | ---: |
| [A1T, n11 sepet ilanı](https://www.n11.com/urun/arzopa-a1-t-156-full-hd-60hz-ips-ultra-ince-dokunmatik-tasinabi-78972126) | 5.979,08 |
| [Pi 4 B 3 GB, SAMM](https://market.samm.com/raspberry-pi-4-3gb) | 5.998,97 |
| [C3 Super Mini](https://alkatronik.com/tr/product/esp32-c3-super-mini-940) ve [4 çoklayıcı](https://www.direnc.net/cd74hc4067-16-channel-analog-digital-multiplexer) | 390,11 |
| microSD ve soğutucu / kasa / kablolar / kargo için tahmin | 2.800,00 |
| Taşlar ve temaslar için deneme payı | 1.350,00 |
| **Haricî besleme hariç** | **16.518,16** |
| [İki ayrı haricî güç kaynağı için örnek](https://karsilastirma.io/powerbank/xiaomi-lite-22-5w) | 2.098,00 |
| **İki güç kaynağıyla örnek hesap** | **18.616,16** |

Fiyatlar değişebilir. Özel 192 × 192 mm film için üretici teklifi alınmadı. Özel devre üretimi, ücretli işçilik, aletler ve tekrar yaptırma maliyetleri hesabı artırabilir. Bunları 3B sayfasında **Ölçü ve bütçe** bölümüne girebilirsin.

## Yapılan yazılım testleri

- 3B görünüşler, katmanlar, taş kesitleri, devre, 64 karenin koordinatları ve şerit uçları, tutar düzenleme, PNG çıktısı, mobil genişlik ve WebGL kapalı yedek görünüm.
- 1920 × 1080 tarayıcıda dokunma koordinatları, e4 ve bot yanıtı e5, PGN, kayıt ve geri yükleme, inceleme, iki kişilik mat.
- Yerel köprüye yapay seri paketler gönderildi. Bozuk CRC reddedildi. Bağlantı kaybı ve geri dönüş, mod geçişi ve iki hamle denendi. Fiziksel bot e7 ve e5 karelerini işaretledi. Belirsiz temas hamle sayılmadı. Doğru yeni dizilim gelince e5 kaydedildi.

Bunlar bilgisayardaki yazılım testleridir. Linux seri portu, gerçek ESP32-C3, batarya çalışma süresi, A1T dokunma davranışı ve yük altındaki güç sistemi fiziksel olarak test edilmedi.

