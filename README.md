# Minik Okul

Okul öncesi çocuklar için eğitici oyunlar. Resimli menüden seçilir: yapboz, İngilizce kelimeler, harfler, matematik, boyama, hafıza kartları, eşle ve grupla, günlük hayat, masallar, labirent ve bizim resimler.

## Neler var?

- **36 özgün resim**, altı bölümde: Arabalar, Harfler, Matematik, Hayvanlar, Doğa, Hayata dair (trafik ışığı, diş fırçalama, el yıkama, geri dönüşüm, meyveler, duygular).
- **Harfler:** İngilizce alfabenin 26 harfi yapbozlarda. “Harf çiz” ile İngilizce ve Türkçe harfler parmakla yazılır; “Harf oyunu”nda dinle bul, ilk harf ve büyük küçük eşleştirme vardır.
- **Matematik:** Sayı, şekil, toplama, çıkarma ve karşılaştırma yapbozları. “Sayı çiz” ve “Sayı oyunu” (say, topla, çıkar, çok az, eksik sayı; 10’a kadar).
- **Parçalarda eşleştirme:** Her yapbozda parçalara sayı, toplama (2+3 parçası 5 yuvasına) ya da harf (a parçası A yuvasına) konabilir.
- **Bizim resimler:** Telefondan fotoğraf seçin ya da çekin (örneğin oyuncak arabalarınız), kareyi ayarlayın, resme dokunup kelime ekleyin. Bilinen Türkçe kelimelerin İngilizcesi kendiliğinden yazılır.
- **4, 6, 12, 20 ve 30 parça.** Parçalar gerçek yapboz gibi girintili çıkıntılıdır. Soluk resim (göz) ve bir parçayı yerine koyan yardım (ampul) düğmeleri vardır. Yarım kalan yapboz kaldığı yerden sürer.
- **Öğrenme adımları:**
  1. Yerine oturan her parçada İngilizce sayılır: one, two, three...
  2. Keşfet: resimdeki noktalara dokun, kelimeyi dinle.
  3. Bul: söylenen kelimeyi resimde bul.
  4. Seç: dinle ve doğru resmi seç.
- **İngilizce kelimeler:** Konulara ayrılmış resimli, sesli sözlük ve dinle-seç oyunu. Öğrenilen kelimeler yıldızlanır.
- **Dinle ve tekrar et:** Çocuk İngilizce kelimeyi dinler, mikrofona söyler, doğru söyleyince yıldız alır. Çocuk söyleyişine göre hoşgörülüdür. Mikrofon yoksa “Söyledim!” düğmesiyle oynanır.
- **Boyama:** 8 boyama sayfası ve boş sayfa. Dokunarak ya da fırçayla boyanır, renklerin İngilizcesi okunur. “Sayıyla boya”da her bölge numarasındaki renge boyanır. Boyanan resim yapboza dönüşebilir.
- **Hafıza kartları:** 6, 12 ya da 16 kart. Aynı resimler, büyük küçük harfler ya da sayı ile o kadar nesne eşlenir.
- **Eşle ve grupla:** Hangisi farklı, sırada ne var (örüntü) ve renge, şekle, boya ya da türe göre ayırma.
- **Günlük hayat:** İşleri sıraya koyma (diş fırçalama, el yıkama, sabah, akşam, karşıya geçme, çiçek yetiştirme, dışarı çıkma), “ne lazım?” soruları ve çöpü doğru kutuya ayırma.
- **Labirent ve noktalar:** Araba parmakla yoldan çıkmadan garaja götürülür (kolay ve zor). Noktalar 1 2 3 ya da A B C sırasıyla birleştirilince resim ortaya çıkar. Kalem tutmaya hazırlıktır.
- **Masallar:** Altı özgün resimli masal (yardım etmek, sabır ve kurallar, paylaşmak, ilk gün heyecanı, doğruyu söylemek, beklemeyi öğrenmek). Türkçe okunur, her sayfada kısa bir İngilizce cümle vardır; resimdeki nesnelere dokununca İngilizcesi söylenir. “Kendi okusun” ile sayfalar kendiliğinden ilerler, sonunda iki soru sorulur.
- **Günün görevi:** Her gün üç kısa oyun. Bitince 30’luk albüme bir çıkartma eklenir. Kaçırılan gün için ceza yoktur.
- **Çocuğun adı:** Uygulama çocuğu adıyla karşılar ve kutlar. “Adını yaz” oyununda kendi adının harflerini çizer.
- **Sesli komut:** Mikrofona basıp “yapboz”, “kedi boya”, “hafıza kartları”, “adım Ahmet” gibi Türkçe komutlar verilebilir. Tarayıcının konuşma tanıması kullanılır; desteklenmiyorsa düğme görünmez.

Reklam, hesap ve takip yoktur. Çocuğun adı, fotoğraflar ve ilerleme yalnızca o cihazda saklanır. Sesli komut kullanılırsa sesi yazıya telefon ya da tarayıcı çevirir; bunun için sesi Google gibi bir sunucuya gönderebilir.

## Çalıştırma

Kurulum ve derleme gerekmez. `index.html` dosyasını tarayıcıda açın ya da klasörü yerel olarak sunun:

    python3 -m http.server 8000

Bir web adresinden (HTTPS) açıldığında telefonda “Ana ekrana ekle” ile uygulama gibi kurulur ve internetsiz de çalışır.

Seslendirme cihazın kendi okuma sesini kullanır. Sorular ve kelimeler önce Türkçe, sonra İngilizce okunur. Türkçe ya da İngilizce ses yüklü değilse kelimelerin okunuşu yazıyla görünür.

## Android uygulaması

`android/` klasörü oyunları APK yapar. Oyunların bir kopyası APK'nın içindedir, internetsiz çalışır.

**Güncelleme:** Uygulama açıldığında (saatte en çok bir kez) bu deponun `main` dalına bakar. Yeni bir şey gönderilmişse oyun dosyalarını arkada indirir ve bir sonraki açılışta kullanır; yeniden kurmak gerekmez. Yeni sürüm iki kez açılamazsa APK'nın içindeki sürüme döner. Bunun çalışması için **deponun herkese açık (public) olması gerekir**; gizliyken uygulama çalışır ama güncellenmez. `main` dalına gönderilen her şey telefonlara ulaşır.

Yalnızca `android/` klasörü değişirse yeni APK kurulmalıdır. Derlemek için JDK 17+, Android SDK (`platforms;android-35`, `build-tools;35.0.0`) ve ilk APK'yı imzalayan anahtar gerekir:

    ANDROID_HOME=... MINIK_KEYSTORE=/yol/minik-okul.keystore MINIK_KEYPASS=... android/build.sh

Yeni APK'da `build.sh` içindeki `VERSION_CODE` artırılır. Anahtar depoya konmaz. Kaybolursa yeni APK eskisinin üstüne kurulamaz.

## Dosyalar

| Dosya | Görevi |
| --- | --- |
| `js/scenes.js`, `js/scenes-learn.js` | Kodla çizilen resimler, cümleler, bilgiler ve dokunma noktaları |
| `js/glyphs.js` | Harf ve rakamların yazılış sırasına göre çizgileri |
| `js/things-daily.js` | Günlük hayat resimleri |
| `js/lessons.js` | Harf ve sayı oyunları, soru düzeni |
| `js/games.js` | Hafıza kartları, gruplama, günlük hayat |
| `js/lines.js` | Labirent ve nokta birleştirme |
| `js/stories.js` | Masallar |
| `js/quest.js` | Günün görevi ve çıkartma albümü |
| `js/kid.js` | Çocuğun adı ve sesli komut dinleme |
| `js/paint.js` | Boyama sayfaları ve araçları |
| `js/words.js` | İngilizce, Türkçe ve okunuş sözlüğü |
| `js/jigsaw.js` | Parça kesimi, sürükleme, yerine oturtma |
| `js/app.js` | Ekranlar ve öğrenme oyunları |
| `js/store.js`, `js/sound.js` | Kayıt ve ses |
| `js/cihaz.js` | Android uygulamasının okuma sesi ve mikrofonuyla bağlantı |
| `android/` | Android uygulaması ve derleme betiği |
| `sw.js` | İnternetsiz çalışma (dosya değişince `CACHE` sürümünü artırın) |

Yazı tipleri: [Andika](https://software.sil.org/andika/) ve [Baloo 2](https://github.com/EkType/Baloo2), SIL Open Font License 1.1.
