# Kelime Yapbozu

Çocuklar için yapboz oyunu. Yapboz yaparken İngilizce kelimeler ve hayata dair küçük bilgiler öğretir.

## Neler var?

- **24 özgün resim**, dört bölümde: Arabalar, Hayvanlar, Doğa, Hayata dair (trafik ışığı, diş fırçalama, el yıkama, geri dönüşüm, meyveler, duygular).
- **Bizim resimler:** Telefondan fotoğraf seçin ya da çekin (örneğin oyuncak arabalarınız), kareyi ayarlayın, resme dokunup kelime ekleyin. Bilinen Türkçe kelimelerin İngilizcesi kendiliğinden yazılır.
- **4, 6, 12, 20 ve 30 parça.** Parçalar gerçek yapboz gibi girintili çıkıntılıdır. Soluk resim (göz) ve bir parçayı yerine koyan yardım (ampul) düğmeleri vardır. Yarım kalan yapboz kaldığı yerden sürer.
- **Öğrenme adımları:**
  1. Yerine oturan her parçada İngilizce sayılır: one, two, three...
  2. Keşfet: resimdeki noktalara dokun, kelimeyi dinle.
  3. Bul: söylenen kelimeyi resimde bul.
  4. Seç: dinle ve doğru resmi seç.
- **Kelimelerim:** Öğrenilen kelimelerin resimli defteri ve kelime oyunu.

Reklam, hesap ve takip yoktur. Fotoğraflar ve ilerleme yalnızca o cihazın tarayıcısında saklanır.

## Çalıştırma

Kurulum ve derleme gerekmez. `index.html` dosyasını tarayıcıda açın ya da klasörü yerel olarak sunun:

    python3 -m http.server 8000

Bir web adresinden (HTTPS) açıldığında telefonda “Ana ekrana ekle” ile uygulama gibi kurulur ve internetsiz de çalışır.

Seslendirme cihazın kendi okuma sesini kullanır. Türkçe ya da İngilizce ses yüklü değilse kelimelerin okunuşu yazıyla görünür.

## Dosyalar

| Dosya | Görevi |
| --- | --- |
| `js/scenes.js` | Kodla çizilen resimler, cümleler, bilgiler ve dokunma noktaları |
| `js/words.js` | İngilizce, Türkçe ve okunuş sözlüğü |
| `js/jigsaw.js` | Parça kesimi, sürükleme, yerine oturtma |
| `js/app.js` | Ekranlar ve öğrenme oyunları |
| `js/store.js`, `js/sound.js` | Kayıt ve ses |
| `sw.js` | İnternetsiz çalışma (dosya değişince `CACHE` sürümünü artırın) |
