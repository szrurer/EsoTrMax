# EsoTrMax

The Elder Scrolls Online’ın Windows sürümünde Türkçe görev diyalogları, oyun içi grafik profilleri ve FPS karşılaştırması.

**[Elle kurulum ZIP’ini indir](https://github.com/szrurer/EsoTrMax/releases/download/v2.0.0-preview.7/EsoTrMax-2.0.0-preview.7-Manual.zip)** · [Kuruculu Windows ZIP’i](https://github.com/szrurer/EsoTrMax/releases/download/v2.0.0-preview.7/EsoTrMax-2.0.0-preview.7-Windows.zip) · [Kararlı sürüm 1.0.0](https://github.com/szrurer/EsoTrMax/releases/tag/v1.0.0)

## Önizleme 6 ile 2K ve 4K FPS karşılaştırması

Aynı sahnede çözünürlüğün FPS’e etkisini görmek için **/esomax → 2K–4K FPS testi** düğmesine bas. Karakteri ve kamerayı yaklaşık 36 saniye sabit tut. İki ortalama FPS değeri, aralarındaki fark ve yüzde değişim panelde ve sohbette görünür. Test başlangıçtaki ekran modunu ve çözünürlüğü geri yükler.

## 2K ve 4K arasında geçiş

Oyunda **/esomax → Tam ekran çözünürlüğü** altında **2K (2560×1440)** veya **4K (3840×2160)** düğmesini seç. Eklenti etkin ekranın ESO tarafından listelenen modlarını kontrol edip gerekirse tam ekrana geçer. İşlem sonunda oyunun bildirdiği çözünürlük sohbette görünür. Bu seçim yalnızca oyuna uygulanır.

1440p monitörde sanal 4K kullanmak için ekran kartı sürücüsünde 3840×2160 modunun açık olması gerekir. Uyumlu NVIDIA RTX sistemlerinde **DSR Çarpanları → 2,25× DL** bu modu sağlayabilir. **1440p Kalite** düğmesi ise su yansımalarını ayarlar. FPS alanı, **FPS kaydet** ve **/esomaxfps** komutu da bu sürüme dahildir.

## Çeviride neler değişti?

Önizleme 7’de İngilizce kalan 19 kayıt çevrildi ve 59 Türkçe kayıt yeniden düzenlendi. Lyris’in kamp anıları, Sai Sahan’ın sorgusu ve son görevden Sığınak’a dönüşte seçimine göre duyduğun konuşmalar bu çalışmanın odağında.

Önizleme 4’te İngilizce kalan 15 oyuncu repliğini Türkçeye çevirdik ve 73 Türkçe kaydı düzelttik. Lyris’in ailesini anlattığı konuşma, Varen’in Ejder Ateşlerini yakma girişimi, Beş Yoldaş’ın yeniden bir araya gelişi ve son fedakârlık sahnesi bu düzenlemenin odağında. Örneğin Sai’nin ayin öncesi duası artık “Stendarr hepimizi korusun.”

Paket, 1.079.226 oyun kaydında EsoTR 1.0.7’den gelen metni, 933 kayıtta EsoTrMax düzenlemesini kullanır. İngilizce kaynaktan gelen 114.148 kayda özel adlar ve teknik etiketler de dahildir. Oyun ve giriş arayüzlerinde EsoTR’den 15.906 satır ve editör sözlüğünden 1.070 satır kullanılır. Test için kullanılan İngilizce veri API 101051 dönemine aittir.

## Kurulum ve yükseltme

İki ZIP de Önizleme 7’nın tüm çevirilerini ve oyun içi ayarlarını içerir. Birini seçmen yeterli. 1.0.0’dan yükseltiyorsan ve grafik profilin etkinse oyunu kapatmadan önce eski sürümde profili **Kapalı** konumuna getir.

### Elle kurulum

1. Oyunu kapat ve **Elle kurulum ZIP’ini** indir. Bu yöntem için Node.js, Install.cmd veya ayrı bir EsoTR indirmesi gerekmez.
2. Dosya Gezgini’nde **Belgeler → Elder Scrolls Online → live → AddOns** klasörünü aç. Belgeler’in OneDrive’daysa aynı yolu OneDrive içinden aç. `live` altında `AddOns` yoksa oluştur.
3. Daha önce bir yama kurduysan güncellemeden önce mevcut `EsoTrMax`, `EsoUI` ve `gamedata` klasörlerinin bir kopyasını `AddOns` dışında sakla. ZIP’in içindeki bu üç klasörü doğrudan **AddOns** içine kopyala. Windows sorarsa klasörleri birleştir ve aynı adlı dosyaları değiştir. Son konumu `live/AddOns/EsoTrMax/EsoTrMax.addon` yolundan kontrol edebilirsin.
4. Oyunu aç. Karakter seçimindeki **Eklentiler** menüsünde **EsoTrMax** etkin olsun. Eski **EsoTR** de etkinse işaretini kaldır. Karakterine girdikten sonra Türkçe için **/tr**, ayarlar için **/esomax** yaz.

### Windows kurucusuyla kurulum

Otomatik yedekleme ve geri alma için kuruculu ZIP’i kullanabilirsin. Bu yöntem Windows üzerinde **Node.js 20 veya üzeriyle** çalışır. [Node.js](https://nodejs.org/en/download)

1. Yukarıdaki **Kuruculu Windows ZIP’i** bağlantısını aç.
2. Oyunu kapat. ZIP’in tamamını bir klasöre çıkar.
3. Çıkardığın **EsoTrMax** klasöründe **Install.cmd** dosyasını aç ve **K** tuşuna bas. Kurucu paket dosyalarını SHA-256 ile doğrular ve değiştireceği dosyaların yedeğini alır.
4. Karakter seçiminde **Eklentiler → EsoTrMax** seçili olsun. Eski **EsoTR** eklentisi de listede etkin görünüyorsa işaretini kaldır. Karakterine girdikten sonra sohbetten **/tr** ile Türkçeye geç.
5. **Esc → Ayarlar → EsoTrMax** yoluyla veya sohbetten **/esomax** yazarak ayarları aç. 2.0’ın menüsü oyunun kendi arayüzünü kullanır.

### Farklı bir oyun belgeleri klasörü kullanıyorsan

Belgeler klasörün OneDrive’a taşınmışsa **Install.cmd** yolu Windows’tan alır. Özel bir konum seçmek için ZIP’i çıkardığın paket klasöründe aşağıdaki komutu kendi `live` yolunla çalıştır.

```powershell
node .\Tools\install.mjs install "D:\ESO\live"
```

## Oyun içinde kullanım

- **Dil ve kitaplar.** **/tr** Türkçe, **/en** İngilizce. **/kitap 4** kitap yazısını dört kademe büyütür. Aralık 0–12’dir.
- **Grafik profili.** **1080p** ve **1440p** profilleri yansıma kalitesi ve alan derinliğini ayarlar. **1440p Kalite** düzlemsel su yansımalarını Yüksek, ekran alanı su yansımalarını Ultra seviyesine çıkarır. Alan derinliği için kendi tercihini kullanır. Ekran çözünürlüğünü aynı panelin **Tam ekran çözünürlüğü** bölümünden seçebilirsin. **Kapalı** önceki grafik değerlerini geri getirir.
- **FPS sınırı.** Ayar panelindeki FPS alanına örneğin **144** yaz ve **FPS kaydet** düğmesine bas. Sohbetten **/esomaxfps** ile mevcut sınırı görebilir, **/esomaxfps 144** ile değiştirebilirsin. Eklenti oyunun bildirdiği üst sınırı sohbette gösterir.
- **FPS karşılaştırması.** Düğmeye basıp menüden çık. Yaklaşık 36 saniye aynı sahnede aynı yöne bak. Araç iki grafik profilini sırayla ölçer, ortalamaları ve farkı gösterir, ardından ilk ayarları geri yükler. Oyunun çözünürlüğü ölçüm boyunca aynı kalır.
- **2K–4K FPS testi.** Panelde aynı adlı düğmeye bas. Karakterini aynı noktada tut ve kamerayı çevirmeden bekle. Test aynı grafik profiliyle önce 2560×1440, sonra 3840×2160 çözünürlükte çalışır. Her geçişten sonra 3 saniye bekler ve 15 saniye kare sayar. Panelde ve sohbette iki ortalama FPS değeri, FPS farkı ve 2K’ya göre değişim yüzdesi görünür. Test bitince veya menüyü açarak iptal edince önceki çözünürlük ve ekran modu geri yüklenir.
- **Masaüstü ayarları.** Kuruculu ZIP’teki **Graphics.cmd** ile oyun kapalıyken masaüstü grafik profilini ve FPS sınırını yönetebilirsin.

## Geri alma

Grafik ayarlarını da sıfırlamak istiyorsan önce oyun içi profili **Kapalı** konumuna getir. İngilizce kuruluma döneceksen oyunda **/en** kullan. Ardından oyunu kapat.

- **Elle kurduysan** ZIP’teki dokuz dosyayı aynı yolları izleyerek AddOns içinden kaldır. Daha önce yedeklediğin dosyaları yerlerine kopyala. Paylaşılan `EsoUI` ve `gamedata` klasörlerindeki diğer dosyaları koru.
- **Kurucuyu kullandıysan** **Install.cmd → G** seç. Dosyalar `live/EsoTrMax-Backups` altındaki son kurulum yedeğinden geri yüklenir.

## Geliştiriciler için yeniden derleme

Görev ve diyalog düzenlemeleri **Source/story.json**, arayüz düzenlemeleri **Source/interface.json** içindedir. İngilizce kaynaklar ve özgün EsoTR 1.0.7 yerelde mevcutsa aşağıdaki komutlar dil dosyalarını ve kurucunun kullandığı fark verisini yeniden üretir.

```powershell
node Tools/build-language.mjs "D:/Inputs/en.lang" "D:/Inputs/en_client.lua" "D:/Inputs/en_pregame.lua" "D:/Inputs/EsoTR-1.0.7/AddOns"
node Tools/build-overlay.mjs "D:/Inputs/EsoTR-1.0.7/AddOns"
node Tools/build-index.mjs
```

Temel Türkçe çeviri **EsoTR** ekibine aittir. Önceki EsoTR eklentisinin yazarları XANTOS-TR ve BALGAMOV’dur. EsoTrMax bir topluluk çalışmasıdır. The Elder Scrolls Online ve oyun metinleri ilgili hak sahiplerine aittir. Canlı oyunda bir diyalog veya arayüz hatası görürsen görev adını, karakteri ve ekran görüntüsünü paylaşabilirsin. [Sorun bildir](https://github.com/szrurer/EsoTrMax/issues)
