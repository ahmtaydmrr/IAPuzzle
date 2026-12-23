# Minik Okul

Okul öncesi çocuklar için eğitici oyunlar. Resimli menüden seçilir: yapboz, İngilizce kelimeler, harfler, matematik, boyama ve bizim resimler.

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
- **Boyama:** 8 boyama sayfası ve boş sayfa. Dokunarak ya da fırçayla boyanır, renklerin İngilizcesi okunur. “Sayıyla boya”da her bölge numarasındaki renge boyanır. Boyanan resim yapboza dönüşebilir.

Reklam, hesap ve takip yoktur. Fotoğraflar ve ilerleme yalnızca o cihazın tarayıcısında saklanır.

## Çalıştırma

Kurulum ve derleme gerekmez. `index.html` dosyasını tarayıcıda açın ya da klasörü yerel olarak sunun:

    python3 -m http.server 8000

Bir web adresinden (HTTPS) açıldığında telefonda “Ana ekrana ekle” ile uygulama gibi kurulur ve internetsiz de çalışır.

Seslendirme cihazın kendi okuma sesini kullanır. Türkçe ya da İngilizce ses yüklü değilse kelimelerin okunuşu yazıyla görünür.

## Dosyalar

| Dosya | Görevi |
| --- | --- |
| `js/scenes.js`, `js/scenes-learn.js` | Kodla çizilen resimler, cümleler, bilgiler ve dokunma noktaları |
| `js/glyphs.js` | Harf ve rakamların yazılış sırasına göre çizgileri |
| `js/lessons.js` | Harf ve sayı oyunları |
| `js/paint.js` | Boyama sayfaları ve araçları |
| `js/words.js` | İngilizce, Türkçe ve okunuş sözlüğü |
| `js/jigsaw.js` | Parça kesimi, sürükleme, yerine oturtma |
| `js/app.js` | Ekranlar ve öğrenme oyunları |
| `js/store.js`, `js/sound.js` | Kayıt ve ses |
| `sw.js` | İnternetsiz çalışma (dosya değişince `CACHE` sürümünü artırın) |
