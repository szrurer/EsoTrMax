# EsoTrMax

The Elder Scrolls Online’ın Windows sürümünde Türkçe görev diyalogları, oyun içi grafik profilleri ve FPS karşılaştırması.

**[2.0.0 Önizleme 2 · Windows ZIP’ini indir](https://github.com/szrurer/EsoTrMax/releases/download/v2.0.0-preview.2/EsoTrMax-2.0.0-preview.2-Windows.zip)** · [Kararlı sürüm 1.0.0](https://github.com/szrurer/EsoTrMax/releases/tag/v1.0.0)

## Çeviride neler değişti?

Ana görevde Sai Sahan’ın Azap Salonları’ndaki tutsaklığı, Kılıçlar Vadisi’nde Kasura’yla buluşma, Sancre Tor ve son fedakârlık sahnelerine öncelik verdik. Oyuncunun sorularını ve karakterlerin yanıtlarını birlikte düzenledik. Örneğin Sai’nin eski çevirideki “Asla vasiyetimi kırmadı” sözü artık “İrademi kıramadı ama içimde… bir şey kırdı.”

Bu turda 174 ek oyun kaydı çevrildi veya elden geçirildi. Paket, 1.079.358 kayıtta EsoTR 1.0.7’den gelen metni, 767 kayıtta EsoTrMax düzenlemesini kullanır. Birden fazla görev aşamasında kullanılan aynı diyalog ayrı kayıtlarda bulunabilir. İngilizce kaynaktan gelen 114.182 kayda özel adlar ve teknik etiketler de dahildir. Oyun ve giriş arayüzlerinde EsoTR’den 15.906 satır ve editör sözlüğünden 1.070 satır kullanılır. Test için kullanılan İngilizce veri API 101051 dönemine aittir.

## Kurulum ve yükseltme

1. Oyunu kapat. Windows bilgisayarına **Node.js 20 veya üzerini** kur. [Node.js](https://nodejs.org/en/download)
2. **EsoTR 1.0.7** temel çevirisi gerekir. Yeni kurulumda önce bu sürümü kur. EsoTrMax 1.0.0 kullanıyorsan önizleme kurucusu önceki kurulum yedeklerinde özgün dil dosyalarını da arar. [EsoTR indirme sayfası](https://www.esoui.com/downloads/info4417-Trkeeviri-ESOTR.html)
3. Yukarıdaki **Windows ZIP’ini** bir klasöre çıkar. **Install.cmd** dosyasını aç ve **K** tuşuna bas. Kurucu dil dosyalarını bilgisayarında oluşturur, sonuçlarını SHA-256 ile doğrular ve değiştireceği dosyaların yedeğini alır.
4. Karakter seçiminde **Eklentiler → EsoTrMax** seçili olsun. Eski **EsoTR** eklentisi de listede etkin görünüyorsa işaretini kaldır. Karakterine girdikten sonra sohbetten **/tr** ile Türkçeye geç.
5. **Esc → Ayarlar → EsoTrMax** yoluyla veya sohbetten **/esomax** yazarak ayarları aç. 2.0’ın menüsü oyunun kendi arayüzünü kullanır.

Etkin bir 1.0.0 grafik profilin varsa yükseltmeden önce eski sürümün ayarlarından profili **Kapalı** konumuna getir. 2.0’da grafik tercihlerini yeniden seçebilirsin.

### Temel dosya bulunamazsa

Özgün EsoTR 1.0.7 paketini ayrı bir klasöre çıkar. Aşağıdaki komutta son klasör doğrudan `gamedata` ve `EsoUI` klasörlerini içermeli. Ortadaki yolu kendi oyun belgelerindeki `live` klasörüne göre düzenle. Belgeler klasörün OneDrive’a taşınmışsa **Install.cmd** bunu Windows’tan öğrenir.

```powershell
node .\Tools\install.mjs install "D:\ESO\live" "D:\Inputs\EsoTR-1.0.7\AddOns"
```

## Oyun içinde kullanım

- **Dil ve kitaplar.** **/tr** Türkçe, **/en** İngilizce. **/kitap 4** kitap yazısını dört kademe büyütür. Aralık 0–12’dir.
- **Grafik profili.** **1080p** ve **1440p** profilleri yansıma kalitesi ve alan derinliğini ayarlar. Ekran çözünürlüğünü oyun ayarlarından seçebilirsin. **Kapalı** önceki grafik değerlerini geri getirir.
- **FPS sınırı.** Ayar panelindeki FPS alanına örneğin **144** yaz ve **FPS kaydet** düğmesine bas. Bu değer oyun ön plandayken kullanılacak üst sınırdır.
- **FPS karşılaştırması.** Düğmeye basıp menüden çık. Yaklaşık 36 saniye aynı sahnede aynı yöne bak. Araç iki grafik profilini sırayla ölçer, ortalamaları ve farkı gösterir, ardından ilk ayarları geri yükler. Oyunun çözünürlüğü ölçüm boyunca aynı kalır.
- **Masaüstü ayarları.** Oyun kapalıyken **Graphics.cmd** ile masaüstü grafik profilini ve FPS sınırını yönetebilirsin.

## Geri alma

Grafik ayarlarını da sıfırlamak istiyorsan önce oyun içi profili **Kapalı** konumuna getir. İngilizce kuruluma döneceksen oyunda **/en** kullan. Ardından oyunu kapatıp **Install.cmd → G** seç. Dosyalar `live/EsoTrMax-Backups` altındaki son kurulum yedeğinden geri yüklenir.

## Çevirileri düzenleme

Görev ve diyalog düzenlemeleri **Source/story.json**, arayüz düzenlemeleri **Source/interface.json** içindedir. İngilizce kaynaklar ve özgün EsoTR 1.0.7 yerelde mevcutsa aşağıdaki komutlar dil dosyalarını ve kurucunun kullandığı fark verisini yeniden üretir.

```powershell
node Tools/build-language.mjs "D:/Inputs/en.lang" "D:/Inputs/en_client.lua" "D:/Inputs/en_pregame.lua" "D:/Inputs/EsoTR-1.0.7/AddOns"
node Tools/build-overlay.mjs "D:/Inputs/EsoTR-1.0.7/AddOns"
node Tools/build-index.mjs
```

Temel Türkçe çeviri **EsoTR** ekibine aittir. Önceki EsoTR eklentisinin yazarları XANTOS-TR ve BALGAMOV’dur. EsoTrMax bir topluluk çalışmasıdır. The Elder Scrolls Online ve oyun metinleri ilgili hak sahiplerine aittir. Canlı oyunda bir diyalog veya arayüz hatası görürsen görev adını, karakteri ve ekran görüntüsünü paylaşabilirsin. [Sorun bildir](https://github.com/szrurer/EsoTrMax/issues)
