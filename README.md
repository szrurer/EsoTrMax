# EsoTrMax

EsoTrMax, **The Elder Scrolls Online’ın Windows sürümü** için hazırlanmış bir Türkçe görev, diyalog ve arayüz düzenlemesidir. Oyun içindeki aynı panelden grafik profilini seçebilir, ön plan FPS sınırını değiştirebilir ve iki profilin performansını kendi bilgisayarında karşılaştırabilirsin.

**[EsoTrMax 1.0.0 kurulum ZIP’ini indir](https://github.com/szrurer/EsoTrMax/releases/download/v1.0.0/EsoTrMax-1.0.0-Windows.zip)**

## Kurulum

1. **ESO’yu kapat.** Bilgisayarında Node.js 20 veya daha yeni bir sürüm bulunmalı. [Node.js indirme sayfası](https://nodejs.org/en/download)
2. **ESOTR 1.0.7** temel Türkçe yamasını kendi sayfasından indirip kur. Zaten bu sürümü kullanıyorsan doğrudan sonraki adıma geç. EsoTrMax herkese açık paketindeki düzeltmeleri bu dosyalara yerel olarak uygular. [Temel Türkçe yama](https://www.esoui.com/downloads/info4417-Trkeeviri-ESOTR.html)
3. Yukarıdaki **EsoTrMax ZIP’ini bir klasöre çıkar**. İçindeki **Kur.cmd** dosyasını aç ve **K** tuşuna bas. Kurucu Windows Belgeler klasöründeki `Elder Scrolls Online\live` yolunu bulur. Belgeler OneDrive’a taşınmışsa Windows’un bildirdiği yolu kullanır.
4. ESO’yu aç. Karakter seçme ekranında **Eklentiler → EsoTrMax** etkin olsun. Karakterine girdikten sonra **Esc → Ayarlar → Eklentiler → EsoTrMax** menüsünü aç. Oyun İngilizce açılırsa sohbete `/tr` yaz.

Kurucu dil dosyalarını doğrular, değişecek dosyaları yedekler ve eski Türkçe eklentisini devre dışı bırakır. Önceki yerel sürümün kayıtlı ayarları varsa ilk kurulumda aktarılır. Ayar menüsü için LibAddonMenu-2.0 pakete dahildir; bilgisayarında kuruluysa mevcut sürüm kullanılır.

## Oyun içinde kullanım

- **Dil ve yazı boyutu.** `/tr` Türkçeye, `/en` İngilizceye geçer. Örneğin `/kitap 4` kitap yazı boyutunu 4 olarak ayarlar. Kabul edilen aralık 0–12’dir.
- **Grafik profili.** **Grafik → Grafik profili** altında **1080p**, **1440p** veya **Kapalı** seç. 1080p profili düzlemsel su yansımalarını kapatır ve ekran alanı yansımalarını en fazla Düşük seviyesine indirir. 1440p her iki yansımayı en fazla Orta seviyesinde tutar. İkisi de alan derinliğini kapatır. Ekran çözünürlüğünü mevcut ayarında kullanmaya devam edersin. **Kapalı** önceki grafik ayarlarını geri getirir.
- **FPS sınırı.** **Grafik → Ön plan FPS sınırı** kutusuna örneğin `144` yazıp kutunun dışına tıkla. Bu değer, oyun ön plandayken uygulanacak üst sınırdır.
- **FPS karşılaştırması.** Bir sahne seç, **Grafik → FPS karşılaştır** düğmesine bas ve menüyü kapat. Yaklaşık 36 saniye aynı yerde durup aynı yöne bak. Eklenti her profil için 3 saniye bekler ve 15 saniye boyunca kareleri sayar. İki ortalamayı, FPS farkını ve yüzde farkını sohbette ve ayar panelinde gösterir. Testin sonunda ilk görüntü ayarlarını geri yükler. Menüyü ölçüm sırasında yeniden açarsan test iptal olur. İki profil de FPS sınırına ulaşıyorsa sonuçlar birbirine yakın çıkabilir.

## Geri alma ve sorun giderme

- **Son kurulumu geri almak için** oyunu kapat, **Kur.cmd** dosyasını aç ve **G** tuşuna bas. Kurucu önceki dosyaları `live\EsoTrMax-yedekler` klasöründe tutar.
- **Ayar paneli görünmüyorsa** karakter seçme ekranından **EsoTrMax** ve **LibAddonMenu-2.0** eklentilerinin etkin olduğunu kontrol et.
- **Temel dosya uyuşmazlığı** bildirilirse hata mesajındaki dosya yoluna ve ESOTR sürümüne bak. Kurucu ESOTR **1.0.7** dosyalarını veya tanınan özgün yedeklerini bekler.
- **Farklı bir live klasörü** kullanıyorsan ZIP’i çıkardığın klasörde terminal aç ve aşağıdaki örnekteki yolu değiştir.

```powershell
node .\kur.mjs kur "D:\ESO\live"
node .\kur.mjs geri-al "D:\ESO\live"
```

Oyun kapalıyken masaüstünden 1440p profilini ve FPS sınırını yönetmek için **Grafik.cmd** dosyasını kullanabilirsin.

## Uyumluluk ve katkılar

1.0.0 sürümünün eklenti bildiriminde ESO API 101050 ve 101051 tanımlıdır. Kurulum, geri alma, profil geçişleri ve FPS hesaplaması yerel testlerle doğrulandı. Belirli bir donanım için FPS kazancı ölçülmedi.

Temel Türkçe çeviri ESOTR projesine, temel eklenti XANTOS-TR ve BALGAMOV’a aittir. EsoTrMax bağımsız bir topluluk düzenlemesidir. [Katkılar](KATKILAR.txt) · [LibAddonMenu lisansı](AddOns/LibAddonMenu-2.0/LICENSE)

Sorun bildirirken ESO ve EsoTrMax sürümünü, yaptığın işlemi ve varsa hata metnini paylaşabilirsin. [Sorun bildir](https://github.com/szrurer/EsoTrMax/issues)

