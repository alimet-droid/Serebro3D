# Google Play Store Yayınlama Rehberi (Trusted Web Activity — .aab)

Bu proje, Google Play Store'un resmi olarak desteklediği **Trusted Web Activity (TWA)** yapısına hazır olarak yapılandırılmıştır.

## 1. Uygulamayı Canlı HTTPS Adresine Yayınlayın
- AI Studio üzerindeki **Publish (Yayınla)** panelinden uygulamayı canlı HTTPS adresine yayınlayın (ör. `https://uygulamaniz.run.app` veya özel alan adınız).

## 2. Google Play Paketi (.aab) Oluşturun
İki resmi yöntemden birini kullanabilirsiniz:

### Yöntem A — PWABuilder (Kodsuz, En Hızlı)
1. [pwabuilder.com](https://www.pwabuilder.com) adresine canlı HTTPS URL'nizi girin.
2. **Package For Stores → Android** seçeneğini açın.
3. Paket adını `com.serebrovaskuler.atlas` olarak belirleyip **Generate Package** ile imzalı `.aab` dosyasını ve `assetlinks.json` dosyasını indirin.

### Yöntem B — Google Bubblewrap CLI
1. `twa-manifest.json` içindeki `YAYINLANAN_DOMAIN_ADRESINIZ` alanını canlı alan adınızla değiştirin.
2. Aşağıdaki komutlarla imzalı `.aab` paketini oluşturun:
   ```bash
   npx @bubblewrap/cli update
   npx @bubblewrap/cli build
   ```

## 3. Tarayıcı Çubuğunu Kaldırmak için Digital Asset Links Doğrulaması
1. Google Play Console → **Kurulum → Uygulama imzalama (App Integrity)** bölümünden **SHA-256 sertifika parmak izini** kopyalayın.
2. `public/.well-known/assetlinks.json` dosyasındaki `PLAY_CONSOLE_APP_SIGNING_SHA256_PARMAK_IZINIZI_BURAYA_YAPISTIRIN` alanına yapıştırın ve uygulamayı tekrar yayınlayın.
3. `https://ALAN_ADINIZ/.well-known/assetlinks.json` adresinin tarayıcıda açıldığını doğrulayın.

## 4. Google Play Console'a Yükleyin
- [play.google.com/console](https://play.google.com/console) üzerinden yeni uygulama oluşturup üretilen `.aab` dosyasını **Üretim / Dahili Test** kanalına yükleyin.
