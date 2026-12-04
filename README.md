# EsoTrMax

The Elder Scrolls Online’ın Windows sürümünde Türkçe görev diyalogları, oyun içi grafik profilleri ve FPS karşılaştırması.

**[2.0.0 Önizleme 3 · Tek parça Windows ZIP’ini indir](https://github.com/szrurer/EsoTrMax/releases/download/v2.0.0-preview.3/EsoTrMax-2.0.0-preview.3-Windows.zip)** · [Kararlı sürüm 1.0.0](https://github.com/szrurer/EsoTrMax/releases/tag/v1.0.0)

## Çeviride neler değişti?

Ana görevde Sai Sahan’ın Azap Salonları’ndaki tutsaklığı, Kılıçlar Vadisi’nde Kasura’yla buluşma, Sancre Tor ve son fedakârlık sahnelerine öncelik verdik. Oyuncunun sorularını ve karakterlerin yanıtlarını birlikte düzenledik. Örneğin Sai’nin eski çevirideki “Asla vasiyetimi kırmadı” sözü artık “İrademi kıramadı ama içimde… bir şey kırdı.”

Bu turda 174 ek oyun kaydı çevrildi veya elden geçirildi. Paket, 1.079.358 kayıtta EsoTR 1.0.7’den gelen metni, 767 kayıtta EsoTrMax düzenlemesini kullanır. Birden fazla görev aşamasında kullanılan aynı diyalog ayrı kayıtlarda bulunabilir. İngilizce kaynaktan gelen 114.182 kayda özel adlar ve teknik etiketler de dahildir. Oyun ve giriş arayüzlerinde EsoTR’den 15.906 satır ve editör sözlüğünden 1.070 satır kullanılır. Test için kullanılan İngilizce veri API 101051 dönemine aittir.

## Kurulum ve yükseltme

Görev, diyalog ve arayüz çevirileri ZIP’in içindedir. Temiz bir ESO kurulumunda aynı paketi doğrudan kullanabilirsin. Kurucu Windows üzerinde **Node.js 20 veya üzeriyle** çalışır. [Node.js](https://nodejs.org/en/download)

1. Yukarıdaki **Tek parça Windows ZIP’ini indir** bağlantısını aç. GitHub sürüm sayfasındaysan **Assets** altında **EsoTrMax-2.0.0-preview.3-Windows.zip** dosyasını seç.
2. Oyunu kapat. ZIP’in tamamını bir klasöre çıkar.
3. Çıkardığın **EsoTrMax** klasöründe **Install.cmd** dosyasını aç ve **K** tuşuna bas. Kurucu paket dosyalarını SHA-256 ile doğrular ve değiştireceği dosyaların yedeğini alır.
4. Karakter seçiminde **Eklentiler → EsoTrMax** seçili olsun. Eski **EsoTR** eklentisi de listede etkin görünüyorsa işaretini kaldır. Karakterine girdikten sonra sohbetten **/tr** ile Türkçeye geç.
5. **Esc → Ayarlar → EsoTrMax** yoluyla veya sohbetten **/esomax** yazarak ayarları aç. 2.0’ın menüsü oyunun kendi arayüzünü kullanır.

Etkin bir 1.0.0 grafik profilin varsa yükseltmeden önce eski sürümün ayarlarından profili **Kapalı** konumuna getir. 2.0’da grafik tercihlerini yeniden seçebilirsin.

### Farklı bir oyun belgeleri klasörü kullanıyorsan

Belgeler klasörün OneDrive’a taşınmışsa **Install.cmd** yolu Windows’tan alır. Özel bir konum seçmek için ZIP’i çıkardığın paket klasöründe aşağıdaki komutu kendi `live` yolunla çalıştır.

```powershell
node .\Tools\install.mjs install "D:\ESO\live"
```

## Oyun içinde kullanım

- **Dil ve kitaplar.** **/tr** Türkçe, **/en** İngilizce. **/kitap 4** kitap yazısını dört kademe büyütür. Aralık 0–12’dir.
- **Grafik profili.** **1080p** ve **1440p** profilleri yansıma kalitesi ve alan derinliğini ayarlar. Ekran çözünürlüğünü oyun ayarlarından seçebilirsin. **Kapalı** önceki grafik değerlerini geri getirir.
- **FPS sınırı.** Ayar panelindeki FPS alanına örneğin **144** yaz ve **FPS kaydet** düğmesine bas. Bu değer oyun ön plandayken kullanılacak üst sınırdır.
- **FPS karşılaştırması.** Düğmeye basıp menüden çık. Yaklaşık 36 saniye aynı sahnede aynı yöne bak. Araç iki grafik profilini sırayla ölçer, ortalamaları ve farkı gösterir, ardından ilk ayarları geri yükler. Oyunun çözünürlüğü ölçüm boyunca aynı kalır.
- **Masaüstü ayarları.** Oyun kapalıyken **Graphics.cmd** ile masaüstü grafik profilini ve FPS sınırını yönetebilirsin.

## Geri alma

Grafik ayarlarını da sıfırlamak istiyorsan önce oyun içi profili **Kapalı** konumuna getir. İngilizce kuruluma döneceksen oyunda **/en** kullan. Ardından oyunu kapatıp **Install.cmd → G** seç. Dosyalar `live/EsoTrMax-Backups` altındaki son kurulum yedeğinden geri yüklenir.

## Geliştiriciler için yeniden derleme

Görev ve diyalog düzenlemeleri **Source/story.json**, arayüz düzenlemeleri **Source/interface.json** içindedir. İngilizce kaynaklar ve özgün EsoTR 1.0.7 yerelde mevcutsa aşağıdaki komutlar dil dosyalarını ve kurucunun kullandığı fark verisini yeniden üretir.

```powershell
node Tools/build-language.mjs "D:/Inputs/en.lang" "D:/Inputs/en_client.lua" "D:/Inputs/en_pregame.lua" "D:/Inputs/EsoTR-1.0.7/AddOns"
node Tools/build-overlay.mjs "D:/Inputs/EsoTR-1.0.7/AddOns"
node Tools/build-index.mjs
```

Temel Türkçe çeviri **EsoTR** ekibine aittir. Önceki EsoTR eklentisinin yazarları XANTOS-TR ve BALGAMOV’dur. EsoTrMax bir topluluk çalışmasıdır. The Elder Scrolls Online ve oyun metinleri ilgili hak sahiplerine aittir. Canlı oyunda bir diyalog veya arayüz hatası görürsen görev adını, karakteri ve ekran görüntüsünü paylaşabilirsin. [Sorun bildir](https://github.com/szrurer/EsoTrMax/issues)
