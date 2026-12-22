# Carmen's Stream

Yatay, tıklamalı (idle) yayın oyunu. Saf HTML + CSS + JS, derleme yok; GitHub Pages'te çalışır, PWA olarak yüklenebilir (mobil + PC).

## Dosyalar
- `js/game.js`: oyun motoru (kayıt: localStorage `carmens-stream:v1`)
- `js/data/outfits.js`: kıyafet aşamaları (seviye, bahşiş çarpanı)
- `js/data/upgrades.js`: yükseltmeler
- `js/data/photos.js`: metin fotoğraflar (`tier` 1 dekolte / 2 iç çamaşırı / 3 çıplak) ve özel istekler
- `js/data/chat.js`: izleyici mesajları
- `js/data/costumes.js`: 🎟️ jetonla alınan kostümler + haftalık temalar (her hafta dönen kostüm ve 2 kare)
- `js/data/extras.js`: dekor mağazası, başarımlar, günlük görev türleri, giriş ödülleri, prime time saatleri, canlı istek metinleri
- `sw.js`: çevrimdışı önbellek. Her güncellemede `VERSION`'ı bir artır.

## Karakter çizimi
Carmen, Carmen uygulamasının anime figür çizicisiyle canlı çizilir: `js/vendor/figure.js` (`Amor Company/Carmen/js/figure.js`'in kopyası; orada güncellenirse buraya yeniden kopyala). Görünüş `outfits.js` → `CS.CARMEN` trait'leri, kıyafet parçaları her aşamanın `fig` alanı.

## Karakter görselleri (isteğe bağlı)
Çizim yerine resim istersen `img/outfit-<id>.png` ekle (id'ler `outfits.js`'te: gunluk, elbise, dekolte, mini, dantel, vip). Dikey, şeffaf arka planlı, yaklaşık 1:2 oran. Görsel yoksa yer tutucu çizim gösterilir.

## Test
Service worker `file://` ile çalışmaz. Yerelde test için klasörde `python -m http.server` çalıştırıp `http://localhost:8000` aç ya da doğrudan GitHub Pages'e yükle.
