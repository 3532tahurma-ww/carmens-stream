/*
 * 🛍️ DECOR: oda dekoru mağazası (bahşişle). Her biri +%4 bahşiş. id = index.html .room içindeki data-deco; req: önce alınması gereken.
 * 🏆 ACH: başarımlar (m: ölçüt, v: hedef). Her biri +%2 bahşiş ve tok kadar 🎟️.
 * 📋 TASKS: günlük görev türleri (g: [kolay, orta, zor] hedef; 'earn' hedefi saniyelik kazanca göre hesaplanır).
 * 🌙 PRIME: gerçek saatle prime time (yerel saat).
 */
window.CS = window.CS || {};
CS.DECOR = [
  { id: 'candles', ic: '🕯️', n: 'Mumlar', lv: 1, cost: 30, d: 'Masaya romantik mumlar.' },
  { id: 'pillow', ic: '💗', n: 'Kalp Yastık', lv: 3, cost: 100, d: 'Yatağa pembe kalp yastık.' },
  { id: 'posterA', ic: '🖼️', n: '"Gece Vardiyası" Posteri', lv: 5, cost: 250, d: 'Duvara 18+ film posteri.' },
  { id: 'led', ic: '💡', n: 'Pembe LED', lv: 8, cost: 1000, d: 'Odayı pembe neon ışıkla boyar.' },
  { id: 'shelf', ic: '🪵', n: 'Raf', lv: 10, cost: 2500, d: 'Duvara raf, üstünde kayganlaştırıcı ve mum.' },
  { id: 'dildo', ic: '🍆', n: 'Pembe Dildo', lv: 12, cost: 6500, req: 'shelf', d: 'Rafın baş köşesine.' },
  { id: 'neonx', ic: '🔞', n: '"XXX" Neon', lv: 15, cost: 27000, d: 'Duvarda yanıp sönen XXX tabelası.' },
  { id: 'posterB', ic: '🎞️', n: '"Sıcak Temmuz" Posteri', lv: 18, cost: 110000, d: 'Sansürsüz versiyonun posteri.' },
  { id: 'cuffs', ic: '⛓️', n: 'Tüylü Kelepçe', lv: 20, cost: 280000, req: 'shelf', d: 'Pembe tüylü kelepçe.' },
  { id: 'wand', ic: '🪄', n: 'Masaj Aleti', lv: 22, cost: 720000, req: 'shelf', d: '"Sırt masajı" için. Tabii.' },
  { id: 'beads', ic: '📿', n: 'Boncuk Zincir', lv: 25, cost: 3e6, req: 'shelf', d: 'Mor boncuk zincir.' },
  { id: 'whip', ic: '🪢', n: 'Kırbaç', lv: 28, cost: 1.2e7, req: 'shelf', d: 'Deri saplı kırbaç.' }
];
CS.ACH = [
  { id: 'a_tap1', ic: '👆', n: 'Isınma', d: '100 kez tıkla', m: 'taps', v: 100, tok: 2 },
  { id: 'a_tap2', ic: '🖐️', n: 'Parmak Ustası', d: '5.000 kez tıkla', m: 'taps', v: 5000, tok: 5 },
  { id: 'a_tap3', ic: '🔥', n: 'Durdurulamaz', d: '25.000 kez tıkla', m: 'taps', v: 25000, tok: 10 },
  { id: 'a_cmb1', ic: '⚡', n: 'Kombo x30', d: 'x30 kombo yap', m: 'best', v: 30, tok: 3 },
  { id: 'a_cmb2', ic: '💥', n: 'Kombo x50', d: 'x50 kombo yap', m: 'best', v: 50, tok: 5 },
  { id: 'a_lv10', ic: '⭐', n: 'Yükselen Yıldız', d: 'Seviye 10', m: 'lv', v: 10, tok: 3 },
  { id: 'a_lv20', ic: '🌟', n: 'Popüler', d: 'Seviye 20', m: 'lv', v: 20, tok: 5 },
  { id: 'a_lv30', ic: '💫', n: 'Fenomen', d: 'Seviye 30', m: 'lv', v: 30, tok: 8 },
  { id: 'a_lv40', ic: '👑', n: 'Efsane', d: 'Seviye 40', m: 'lv', v: 40, tok: 12 },
  { id: 'a_ph1', ic: '📸', n: 'İlk Kare', d: 'İlk fotoğrafı aç', m: 'photos', v: 1, tok: 2 },
  { id: 'a_ph25', ic: '🗃️', n: 'Koleksiyoncu', d: '25 fotoğraf topla', m: 'photos', v: 25, tok: 8 },
  { id: 'a_nude', ic: '🔞', n: 'Hiçbir Şey Saklamadan', d: 'İlk çıplak kareyi aç', m: 'nude', v: 1, tok: 4 },
  { id: 'a_set', ic: '🗂️', n: 'Set Tamam', d: 'Bir foto setini tamamla', m: 'sets', v: 1, tok: 5 },
  { id: 'a_tip1', ic: '💎', n: 'Milyoner', d: '1M toplam bahşiş', m: 'total', v: 1e6, tok: 5 },
  { id: 'a_tip2', ic: '🏦', n: 'Milyarder', d: '1B toplam bahşiş', m: 'total', v: 1e9, tok: 10 },
  { id: 'a_view', ic: '👁️', n: 'Kalabalık', d: '10K izleyiciye ulaş', m: 'viewers', v: 10000, tok: 5 },
  { id: 'a_req', ic: '🎁', n: 'Özel Hizmet', d: 'Bir özel isteği yerine getir', m: 'reqs', v: 1, tok: 3 },
  { id: 'a_tipper', ic: '💸', n: 'Balina Avcısı', d: '10 büyük bahşişçi yakala', m: 'tippers', v: 10, tok: 5 },
  { id: 'a_live', ic: '🎯', n: 'İstek Kraliçesi', d: '5 canlı isteği başar', m: 'lives', v: 5, tok: 5 },
  { id: 'a_streak', ic: '📅', n: 'Sadık Fan', d: '7 gün üst üste giriş yap', m: 'streak', v: 7, tok: 10 },
  { id: 'a_cos', ic: '👗', n: 'Gardırop', d: '3 kostüm edin', m: 'cos', v: 3, tok: 5 },
  { id: 'a_deco', ic: '🛋️', n: 'Dekoratör', d: '6 dekor al', m: 'deco', v: 6, tok: 5 },
  { id: 'a_prime', ic: '🌙', n: 'Gece Kuşu', d: 'Prime time\'da 500 kez tıkla', m: 'primeTaps', v: 500, tok: 4 },
  { id: 'a_task', ic: '📋', n: 'Görev Adamı', d: '15 günlük görev tamamla', m: 'tasks', v: 15, tok: 8 },
  { id: 'a_season', ic: '🌠', n: 'Yeni Sezon', d: 'İlk yeni sezonu başlat', m: 'stars', v: 1, tok: 10 }
];
CS.TASKS = [
  { k: 'tap', n: '{g} kez tıkla', g: [300, 600, 1000] },
  { k: 'combo', n: 'x{g} kombo yap', g: [15, 25, 35] },
  { k: 'buy', n: '{g} yükseltme al', g: [5, 10, 20] },
  { k: 'earn', n: '{g} 💎 bahşiş kazan', g: [600, 1200, 2400] },
  { k: 'tipper', n: '{g} büyük bahşişçi yakala', g: [1, 2, 3] },
  { k: 'live', n: '{g} canlı isteği başar', g: [1, 2, 3] },
  { k: 'wear', n: 'Kıyafet ya da kostüm değiştir', g: [1, 1, 2] },
  { k: 'photo', n: 'Galeride {g} foto aç', g: [1, 2, 3] }
];
CS.DAILY_REWARD = [
  { tok: 2, tip: 60 }, { tok: 3, tip: 90 }, { tok: 3, tip: 120 }, { tok: 4, tip: 180 },
  { tok: 5, tip: 240 }, { tok: 6, tip: 300 }, { tok: 10, tip: 600, photo: 1 }
];
CS.PRIME = { from: 21, to: 24, mult: 1.5, viewers: 2, reqDisc: 0.7 };
/* 🎯 Canlı istek metinleri: önizlenecek kıyafet aşamasına göre (OUTFITS sırası) */
CS.LIVE_ASK = [
  '', 'Carmen dar elbisesini giysin! 👗', 'Carmen dekolteli bluzunu giysin! 💋', 'Carmen mini etek giysin! 🔥',
  'Carmen dantel takıma geçsin! 👙', 'Carmen VIP takımını giysin! 💎'
];
CS.LIVE_MAX = 'Carmen kamerada dans etsin! 💃';
