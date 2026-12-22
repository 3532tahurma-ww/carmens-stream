/*
 * 👗 Kostüm gardırobu: 🎟️ jetonla alınır (minLv'den sonra). Haftalık tema kostümleri (wk: 1) satılmaz, tema etkinliğinden kazanılır.
 * fig / col: Carmen figürü parçaları (js/vendor/figure.js GARM), ph: kostüm alınınca açılan kare, chat: giyilirken izleyici mesajları.
 * Bahşiş çarpanı: açık olan en yüksek kıyafet aşamasının x1.1'i.
 */
window.CS = window.CS || {};
CS.COSTUMES = [
  { id: 'k_spor', ic: '🏋️', n: 'Spor', minLv: 3, cost: 10, fig: { ust: 'crop', alt: 'tayt', sutyen: 'spor', shoe: 'sneakers' }, col: ['#00aff0', '#1c1b20'],
    d: 'Mini crop, dar tayt, ter içinde antrenman yayını.',
    ph: { id: 'c01', tier: 1, t: 'Antrenman sonrası', d: 'Ter içindeyim; spor sütyenim göğüslerime yapışmış, taytım kalçalarımın her kıvrımını çiziyor. Havluyu boynuma atıp aynada poz verdim.' },
    chat: ['O tayt kalçana yapışmış 🍑', 'Squat yap, arkadan izleyelim 😈', 'Terli tenini yalamak isterdim', 'Esneme hareketiyle bacaklarını aç', 'Spor sütyenini çıkar, nefes alsın göğüslerin', 'Taytın içinden her şey belli 👀', 'Benimle yatakta antrenman yap 🥵', 'Kalçanı kameraya doğru it', 'Terden ıslanmışsın… sadece terden mi? 😏', 'Taytı yavaşça indir 🙏'] },
  { id: 'k_sekreter', ic: '👓', n: 'Sekreter', minLv: 6, cost: 15, fig: { ust: 'ofisgomlek', alt: 'kalem', corap: 'tencorap', shoe: 'heels' }, col: ['#f6f6f4', '#16141a'],
    d: 'Dar kalem etek, ince gömlek, ten rengi çorap.',
    ph: { id: 'c02', tier: 1, t: 'Mesai sonrası', d: 'Ofis gömleğimin düğmelerini tek tek açtım, kalem eteğim dizlerimde kıvrılmış. Masanın kenarına oturup gözlüğümü indirerek bakıyorum.' },
    chat: ['Patronun seni masada mı becerir? 😏', 'Gömleğin düğmelerini aç, not alacağım', 'Masaya eğil, eteğini kaldır 🍑', 'Gözlüğünle ağzına alır gibi bak 😈', 'Kalem eteğin altında külot yok değil mi', 'Fazla mesai = özel hizmet 🥵', 'Çorabını yavaşça sıyır', 'Dizlerinin üstüne çök, terfi hak et 😏', 'Gömleği at, sütyenle çalış', 'Masanın üstüne otur, bacaklarını aç 🙏'] },
  { id: 'k_hemsire', ic: '🩺', n: 'Hemşire', minLv: 9, cost: 20, fig: { elbise: 'hemsirekost', corap: 'dizustu', shoe: 'heels' }, col: ['#ffffff', '#ffffff'],
    d: 'Kısacık beyaz üniforma, hemşire şapkası, diz üstü çorap.',
    ph: { id: 'c03', tier: 2, t: 'Muayene saati', d: 'Hemşire elbisemin düğmeleri açık, stetoskop göğüslerimin arasında. Eğilip "nabzını ölçeyim" diye fısıldıyorum; altımda sadece beyaz dantel var.' },
    chat: ['Hemşire hanım ateşim çıktı 🥵', 'Beni yatağa bağla ve muayene et 😈', 'Üniformanın düğmelerini aç, nabzım 200', 'Altında sadece dantel mi var? Göster 👀', 'Göğüslerine stetoskop daya', 'Özel tedavi: kucağıma otur 😏', 'Eğil, eteğin altını görelim 🍑', 'Ateşimi ağzınla düşür 💋', 'Çoraplarını çıkarmadan soyun', 'Beni iyileştirene kadar durma 🔥'] },
  { id: 'k_hizmetci', ic: '🧹', n: 'Hizmetçi', minLv: 12, cost: 25, fig: { elbise: 'hizmetcikost', corap: 'dizustu', shoe: 'heels' }, col: ['#151318', '#151318'],
    d: 'Fırfırlı mini hizmetçi elbisesi, önlük, beyaz çorap.',
    ph: { id: 'c04', tier: 2, t: 'Temizlik vakti', d: 'Hizmetçi kostümümle eğilip yerdeki tüy süpürgeyi alıyorum. Kısa etek kalkmış, jartiyerim ve dantel külotum tam kameraya dönük.' },
    chat: ['Yere bir şey düşürdüm, eğil 😏', 'Efendim de bana ve dizlerinin üstüne çök 😈', 'Fırfırlı eteğin altı tamamen açık 🍑', 'Toz almayı unuttun, kalçana şaplak var', 'Önlüğün altında hiçbir şey olmasın', 'Yatağımı sen ısıt 🥵', 'Dört ayak üstünde yeri sil, ben izleyeyim', 'Külotunu çıkar, cebime koy 👀', 'İyi hizmetçiler ağızlarıyla teşekkür eder 💋', 'Bu gece mesain bitmiyor 🔥'] },
  { id: 'k_kedi', ic: '🐱', n: 'Kedi Kız', minLv: 15, cost: 35, fig: { elbise: 'kedikost', corap: 'file', shoe: 'heels' }, col: ['#0d0d0f', '#0d0d0f'],
    d: 'Kulaklar, kuyruk, simsiyah body ve file çorap.',
    ph: { id: 'c05', tier: 2, t: 'Miyav', d: 'Kedi kulaklarım ve kuyruğumla yatakta dört ayak üstündeyim. Body kalçalarımı zor örtüyor, dilimi dudaklarımda gezdiriyorum.' },
    chat: ['Miyav de ve kalçanı salla 😻', 'Kuyruğunu kaldır, altını görelim 🍑', 'Bu pisicik tırmalarken inler mi? 😈', 'Dört ayak üstünde bana doğru sürün', 'Süt mü istersin başka şey mi? 😏', 'Kucağıma otur, mırla 🥵', 'Body\'yi yana çek pisicik 👀', 'Dilinle parmağını yala', 'Kızgınlık dönemindesin belli 🔥', 'Tasmandan tutup çekmek isterdim'] },
  { id: 'k_polis', ic: '👮', n: 'Polis', minLv: 18, cost: 40, fig: { elbise: 'poliskost', corap: 'kulotlu', shoe: 'boots' }, col: ['#1f2a44', '#1f2a44'],
    d: 'Dar polis üniforması, şapka, çizmeler.',
    ph: { id: 'c06', tier: 2, t: 'Üst araması', d: 'Polis gömleğimin düğmeleri patlayacak gibi; kelepçeyi parmağımda çevirip "ellerini duvara koy" diyorum. Etek o kadar kısa ki çorabımın bittiği yer görünüyor.' },
    chat: ['Beni tutukla ve üstümü ara 🙏', 'Kelepçeleri tak, kendini yatağa bağla 😈', 'Coponunu nereye sokacaksın? 😏', 'Üniformanın düğmeleri patlayacak 👀', 'Sorgu odasında dizlerinin üstüne çök', 'Çizmeler hariç her şeyi çıkar 🥵', 'Suçluyum, cezamı kalçana ver 🍑', 'Üst aramasını dudaklarınla yap 💋', 'Hakkımı kullanmıyorum, inlemeni dinleyeceğim', 'Bu gece kanun sensin 🔥'] },
  { id: 'k_tavsan', ic: '🐰', n: 'Tavşan Kız', minLv: 21, cost: 45, fig: { elbise: 'tavsankost', corap: 'file', shoe: 'heels' }, col: ['#1b1b1f', '#1b1b1f'],
    d: 'Straplez saten tavşan kostümü, kulaklar, ponpon kuyruk.',
    ph: { id: 'c07', tier: 2, t: 'Tavşan kız', d: 'Saten tavşan kostümüm göğüslerimi zor tutuyor, file çorabım bacaklarımı sarıyor. Kulaklarımı düzeltirken dekoltem iyice açıldı.' },
    chat: ['Zıpla, göğüslerin taşsın 🐰', 'Kostüm göğüslerini zor tutuyor, bırak düşsün 😳', 'Ponpon kuyruğuna dokunmak istiyorum 🍑', 'Bu tavşan yakalanmak istiyor 😈', 'Dört ayak üstüne geç tavşanım', 'File çoraplarını yırtmak isterdim 🥵', 'Kulaklarını tutup çekmek istiyorum', 'Straplezi aşağı indir 👀', 'Havuç yerine ne istersin? 😏', 'Tavşanlar çok hızlı çiftleşir derler 🔥'] },
  { id: 'k_lateks', ic: '🖤', n: 'Lateks', minLv: 24, cost: 50, fig: { elbise: 'lateks', shoe: 'heels' }, col: ['#0f0f12', '#0f0f12'],
    d: 'Parlak, vücuda yapışan siyah lateks tulum.',
    ph: { id: 'c08', tier: 3, t: 'Lateks gece', d: 'Parlak lateks tulumun fermuarını göbeğime kadar indirdim; çıplak göğüslerim siyah lateksin arasından taşıyor. Ellerim belimde, kameraya meydan okuyorum.' },
    chat: ['Lateks 🖤🔥 fermuarı sonuna kadar indir', 'Kırbacı al, kalçana vur 😈', 'Hükmet bana kraliçem, dizlerim yerde', 'O parlaklığı yalamak isterdim 🥵', 'Göğüslerin lateksten taşıyor 👀', 'Beni kelepçele, ne istersen yap', 'Topuğunla göğsüme bas 😏', 'Lateksin altında terledin mi? Göster', 'Efendim, izin ver dokunayım 🙏', 'Bu gece cezalandır beni 🔥'] },

  // 📅 haftalık tema kostümleri
  { id: 'w_havuz', wk: 1, ic: '🏖️', n: 'Havuz Partisi', fig: { elbise: 'boyabikini', shoe: 'barefoot' }, col: ['#ff6ec7', '#ff6ec7'],
    d: 'Puantiyeli pembe bikini, ıslak saçlar.',
    chat: ['Bikininin iplerini çöz 🔥', 'Islak bikini, meme uçları belli 😳', 'Güneş kremini göğüslerine sür 😏', 'Bikini altını yana çek 👀', 'Havuz kenarında bacaklarını aç', 'Üstsüz yüz bir tur 🙏', 'Islak saçlar + çıplak sırt 🥵', 'Kalçanı sudan çıkar 🍑', 'Su altında elini nereye koydun? 😈', 'Bikini yerde olsun 💦'] },
  { id: 'w_noel', wk: 1, ic: '🎅', n: 'Noel Kızı', fig: { elbise: 'noelkost', shoe: 'boots' }, col: ['#c62828', '#c62828'],
    d: 'Kürklü kırmızı Noel elbisesi, şapka, çizmeler.',
    chat: ['Noel hediyem sen ol, paketini açayım 🎁', 'Kucağıma otur, dileğim sensin 😏', 'Yaramaz listedeyim, cezamı ver 😈', 'Elbisenin altında kırmızı dantel mi? 👀', 'Bacadan iner gibi eğil 🍑', 'Kurdeleyi göğüslerine bağla 🎀', 'Şömine önünde soyun 🔥', 'Noel Baba\'ya ne kadar yaramazlık yaptın? 🥵', 'Sadece şapka kalsın 🎅', 'Ağacın altında bacaklarını aç 🙏'] },
  { id: 'w_lnurse', wk: 1, ic: '💉', n: 'Lateks Hemşire', fig: { elbise: 'lateksnurse', corap: 'jartiyer', shoe: 'heels' }, col: ['#fafafa', '#fafafa'],
    d: 'Parlak beyaz lateks hemşire elbisesi ve jartiyer.',
    chat: ['Gece nöbetinde beni yatağa bağla 🥵', 'Lateks hemşire 😳🔥 fermuarı indir', 'Özel tedavi: ağzınla 💋', 'Jartiyerlerini çıkarmadan soyun 😈', 'Sedyeye uzan, bacaklarını aç', 'Termometreyi nereye koyacaksın? 😏', 'Eldivenlerini tak, muayene et 👀', 'Nabzım tavan, sen düşür', 'İğneden korkmam, yaklaş 🙏', 'Taburcu olmak istemiyorum 🔥'] },
  { id: 'w_gbunny', wk: 1, ic: '✨', n: 'Altın Tavşan', fig: { elbise: 'bunny', corap: 'file', shoe: 'heels' }, col: ['#d4af37', '#d4af37'],
    d: 'Pullu altın tavşan kostümü, tasma, file çorap.',
    chat: ['Altın tavşan 👑 kostümü düşür', 'Parıl parıl göğüsler taşacak 😳', 'Tasmandan çekmek istiyorum 😈', 'Dört ayak üstüne geç, kuyruğu salla 🍑', 'Pulların altında çıplak mısın? 👀', 'Bu gece benim tavşanım ol 🥵', 'File çorabını yırtayım mı?', 'Zıpla, her şey sallansın 🔥', 'Kucağımda zıpla 😏', 'VIP tavşan, VIP hizmet 💎'] }
];

/* 📅 Haftalık temalar: hafta numarasına göre döner (THEMES[hafta % 4]). goals: tema puanı hedefleri (kostüm, kare 1, kare 2) */
CS.THEME_GOALS = [300, 900, 1800];
CS.THEMES = [
  { id: 'havuz', ic: '🏖️', n: 'Havuz Partisi', cos: 'w_havuz', d: 'Bu hafta yayın havuz başında!',
    ph: [
      { id: 'w01', tier: 2, t: 'Havuz partisi', d: 'Pembe bikinimle havuzdan çıkıyorum; ıslak kumaş göğüslerime yapışmış, uçları belli oluyor. Su damlaları karnımdan aşağı akıyor.' },
      { id: 'w02', tier: 3, t: 'Gece yüzmesi', d: 'Bikinimi havuzun kenarına bıraktım. Ay ışığında çıplak yüzüyorum; kalçalarım suyun yüzeyinde parlıyor.' }] },
  { id: 'noel', ic: '🎄', n: 'Noel Gecesi', cos: 'w_noel', d: 'Ağacın altında sana bir hediye var.',
    ph: [
      { id: 'w03', tier: 2, t: 'Noel hediyesi', d: 'Noel elbisemin altından kırmızı dantel takımım görünüyor. Ağacın önünde diz çöktüm, kurdeleyi göğüslerimin arasına bağladım: hediyen benim.' },
      { id: 'w04', tier: 3, t: 'Ağacın altında', d: 'Üzerimde sadece Noel şapkam var. Şöminenin önündeki halıda çıplak uzanıyorum, ağacın ışıkları tenimde yanıp sönüyor.' }] },
  { id: 'lnurse', ic: '💉', n: 'Gece Nöbeti', cos: 'w_lnurse', d: 'Hemşire Carmen bu hafta gece nöbetinde.',
    ph: [
      { id: 'w05', tier: 2, t: 'Nöbet odası', d: 'Lateks hemşire elbisem tenime yapışmış, fermuar göğüslerimin arasında duruyor. Jartiyerimi düzeltirken sedyeye yaslandım.' },
      { id: 'w06', tier: 3, t: 'Özel tedavi', d: 'Elbise yerde, sadece hemşire şapkam ve beyaz çoraplarım kaldı. Sedyeye uzanmış, bacaklarımı yavaşça aralıyorum.' }] },
  { id: 'gbunny', ic: '✨', n: 'Altın Tavşan Gecesi', cos: 'w_gbunny', d: 'Pullu, parlak, VIP bir gece.',
    ph: [
      { id: 'w07', tier: 2, t: 'Altın pul', d: 'Altın tavşan kostümüm ışıkta parıldıyor; straplez kenar göğüslerimi zor tutuyor. Tasmamdaki halkayı parmağımla çekiyorum.' },
      { id: 'w08', tier: 3, t: 'Pullar yerde', d: 'Kostümü çıkardım, sadece kulaklarım ve file çoraplarım kaldı. Altın pulların arasında çıplak diz çöküp kameraya göz kırpıyorum.' }] }
];
