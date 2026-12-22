/*
 * 📸 Metin fotoğraflar (CarmenFans satırları gibi). tier: 1 dekolte, 2 iç çamaşırı, 3 çıplak, 4 VIP özel.
 * PHOTOS: lv seviyesine gelince (star varsa o kadar ⭐ yıldızla) açılır. REQUESTS: minLv'den sonra bahşişle alınır.
 * SETS: 4 kare tamamlanınca bonus kare açılır. DAILY_PHOTOS: 7. gün giriş ödülü (sırayla).
 * Kostüm ve haftalık tema kareleri js/data/costumes.js'te. Carmen 24 yaşında, uzun sarı saçlı, yeşil gözlü, buğday tenli.
 */
window.CS = window.CS || {};
CS.TIERS = {
  1: { ic: '💋', n: 'Dekolte' },
  2: { ic: '👙', n: 'İç çamaşırı' },
  3: { ic: '🔞', n: 'Çıplak' },
  4: { ic: '👑', n: 'VIP Özel' }
};
CS.PHOTOS = [
  { id: 'p01', tier: 1, lv: 10, t: 'Yayın sonrası',
    d: 'Yayını kapattıktan sonra kameraya son bir kez eğildim. Saten bluzumun V yakası iyice açıldı, göğüslerimin arasındaki gölge ring light\'ın altında parlıyor. Saçlarım bir omzuma dökülmüş, dudağımı hafifçe ısırıyorum.' },
  { id: 'p02', tier: 1, lv: 11, t: 'Masada',
    d: 'Dirseklerimi yayın masasına dayadım, kollarım göğüslerimi birbirine bastırıyor. Dekoltem kadraja tam oturdu; klavyenin mavi ışığı tenime vuruyor.' },
  { id: 'p03', tier: 1, lv: 12, t: 'Ayna selfie',
    d: 'Boy aynasının karşısındayım. Bluzumun ilk üç düğmesi açık, sütyenimin dantel kenarı belli belirsiz görünüyor. Telefon yüzümün yarısını kapatıyor ama yeşil gözlerim aynadan sana bakıyor.' },
  { id: 'p04', tier: 1, lv: 13, t: 'Şarap kadehi',
    d: 'Kanepeye yan uzandım, elimde yarım kadeh şarap. Askılı bluzumun bir askısı omzumdan kaymış, dekoltem kumaşın sınırını zorluyor.' },
  { id: 'p05', tier: 1, lv: 14, t: 'Yukarıdan',
    d: 'Telefonu yukarıdan tuttum, başımı kaldırıp gülümsedim. Bu açıdan dekoltem bütün kareyi dolduruyor, buğday tenimdeki küçük ben hemen göze çarpıyor.' },

  { id: 'p06', tier: 2, lv: 15, t: 'Sabahlık',
    d: 'Saten sabahlığımı omuzlarımdan bıraktım, belime kadar kaydı. Altında sadece siyah dantel sütyenim var; ince askılar tenimde iz bırakmış.' },
  { id: 'p07', tier: 2, lv: 17, t: 'Yatakta',
    d: 'Yatakta yüzüstü uzanıyorum, ayaklarım havada çapraz. Dantel tangamın ince ipi kalçalarımın arasında kayboluyor, omzumun üstünden kameraya bakıyorum.' },
  { id: 'p08', tier: 2, lv: 19, t: 'Jartiyer',
    d: 'Sandalyenin kenarına oturup bir bacağımı kaldırdım, file çorabımı jartiyere tutturuyorum. Dantel külotumla çorabın arasında incecik bir şerit çıplak uyluk görünüyor.' },
  { id: 'p09', tier: 2, lv: 21, t: 'Pencere önü',
    d: 'Perdeler aralık, gün batımının turuncu ışığı beyaz takımımın içinden süzülüyor. Kumaş o kadar ince ki ışığa karşı her kıvrımım belli oluyor.' },
  { id: 'p10', tier: 2, lv: 23, t: 'Diz çökmüş',
    d: 'Halının üstünde dizlerime çöktüm, ellerim uyluklarımda. Kırmızı sütyenim göğüslerimi yukarı kaldırıyor, saçlarımı tek omza toplamışım.' },

  { id: 'p11', tier: 3, lv: 25, t: 'Sadece çarşaf',
    d: 'Üzerimde hiçbir şey yok, beyaz çarşafı göğüslerimin hizasına kadar çektim. Bir göğsümün kenarı çarşafın altından taşıyor, çıplak omuzlarıma sabah güneşi vuruyor.' },
  { id: 'p12', tier: 3, lv: 28, t: 'Elle örtülü',
    d: 'Aynanın karşısında çırılçıplak duruyorum; bir kolum göğüslerimi, diğer elim bacaklarımın arasını örtüyor. Belimden kalçama inen kıvrım aynada bütün çıplaklığıyla görünüyor.' },
  { id: 'p13', tier: 3, lv: 31, t: 'Duş',
    d: 'Buğulu duşakabin camına sırtımı verdim. Su saçlarımdan sırtıma, oradan çıplak kalçalarıma akıyor; omzumun üstünden kameraya göz kırpıyorum.' },
  { id: 'p14', tier: 3, lv: 34, t: 'Arkadan',
    d: 'Pencereye dönük, tamamen çıplak duruyorum. Sırtımın çukuru, kalçalarımın yuvarlağı ve uzun bacaklarım şehrin ışıklarına karşı siluet oluyor.' },
  { id: 'p15', tier: 3, lv: 37, t: 'Küvet',
    d: 'Köpüklü küvete uzandım; göğüslerim köpüğün arasından çıkmış, ılık suyla parlıyor. Bir bacağımı küvetin kenarına attım, elimde şampanya kadehi.' },
  { id: 'p16', tier: 3, lv: 40, t: 'Hiçbir şey saklamadan',
    d: 'Yatağın ortasında, hiçbir şey giymeden diz çöktüm, ellerim saçlarımda. Göğüslerim, düz karnım ve kalçalarım ring light\'ın altında. Bu kare sadece senin için.' },

  // 👑 Kademe 4: VIP özel (seviye 45+ ya da yeni sezon yıldızları)
  { id: 'v01', tier: 4, lv: 45, t: 'Raftaki oyuncak',
    d: 'Pembe oyuncağı raftan aldım, kameraya gösterip dudaklarıma götürdüm. Çıplak göğüslerim ring light\'ta parlıyor; yavaşça bacaklarımın arasına indiriyorum, gözlerim seninkilerde.' },
  { id: 'v02', tier: 4, lv: 48, t: 'Bacaklar açık',
    d: 'Yatağın kenarında bacaklarımı kameraya doğru iki yana açtım. Hiçbir şey saklamıyorum; parmaklarım ıslak tenimde yavaş daireler çiziyor, dudaklarım aralık.' },
  { id: 'v03', tier: 4, lv: 51, t: 'İnilti',
    d: 'Sırt üstü uzandım, bir elim göğsümü sıkıyor, diğeri bacaklarımın arasında. Kalçam yataktan kalkmış, başım geriye düşmüş; bu karede sesimi duyar gibisin.' },
  { id: 'v04', tier: 4, lv: 54, t: 'Dört ayak',
    d: 'Dört ayak üstündeyim, kalçam kameraya dönük. Sırtımı kavisledim, omzumun üstünden bakıp kendime dokunuyorum; her şey açıkta.' },
  { id: 'v05', tier: 4, lv: 57, t: 'Ayna önünde',
    d: 'Boy aynasının önüne oturdum, bacaklarım ayrık, oyuncak içimde. Aynada hem yüzüm hem bütün vücudum titriyor; dudağımı ısırıp sana bakıyorum.' },
  { id: 'v06', tier: 4, lv: 60, t: 'Doruk',
    d: 'Çarşaflar dağılmış, tenim terden parlıyor. Gözlerim yarı kapalı, göğsüm hızlı inip kalkıyor; az önce senin adını inleyerek bitirdim.' },
  { id: 'v07', tier: 4, star: 1, t: 'Sezon finali',
    d: 'Yeni sezonun ilk gecesi: çıplak, yağlanmış vücudumla kameranın tam önündeyim. Bacaklarımı açıp parmaklarımla kendimi aralıyorum; sadece sana.' },
  { id: 'v08', tier: 4, star: 3, t: 'Sadık hayranıma',
    d: 'Yatakta diz çöktüm, iki oyuncağı birden kullanıyorum. Saçlarım yüzüme yapışmış, inlerken kameraya fısıldıyorum: "Bu sadece senin için."' }
];
CS.REQUESTS = [
  { id: 'r01', tier: 1, minLv: 8, cost: 2500, who: 'gece_kusu', ask: 'Erkek gömleği giyer misin?', t: 'Gömleğin altında',
    d: 'Bol beyaz bir erkek gömleği giydim, altında sadece külotum var. Düğmeler göbeğime kadar açık, dekoltem gömleğin arasından taşıyor.' },
  { id: 'r02', tier: 2, minLv: 18, cost: 250000, who: 'RedFox', ask: 'Havuz başında bikinili bir kare!', t: 'Bikini',
    d: 'Balkondaki şişme havuzun kenarına oturdum. Minicik mavi bikinim ıslanıp tenime yapışmış, su damlaları göğüslerimin arasından karnıma süzülüyor.' },
  { id: 'r03', tier: 3, minLv: 30, cost: 5e7, who: 'Baron', ask: 'Yağ sürünürken çek', t: 'Yağlı masaj',
    d: 'Çıplak tenime yağ sürüyorum; ellerim göğüslerimden karnıma kayıyor, ışıkta bütün vücudum parlıyor. Bacaklarımı bir yana kıvırdım, kalçam ışığı yakalıyor.' },
  { id: 'r04', tier: 4, minLv: 46, cost: 5e13, who: 'DarkKnight', ask: 'Oyuncağınla canlı bir kare…', t: 'Canlı istek',
    d: 'İsteğini okuyunca yanaklarım kızardı. Çıplak, yatağın ortasında bacaklarımı açtım ve titreşen oyuncağı yavaşça kendime bastırdım; ekranda adını görünce inledim.' }
];
CS.SETS = [
  { id: 's1', ic: '💋', n: 'İlk Cesaret', ids: ['p01', 'p02', 'p03', 'p04'],
    bonus: { id: 'b01', tier: 1, t: 'İlk Cesaret · Bonus',
      d: 'Seti tamamladığın için: bluzumu tamamen açtım, sütyenim ve dekoltem bütün kareyi kaplıyor. Kameraya "teşekkürler" diye fısıldıyorum.' } },
  { id: 's2', ic: '👙', n: 'Dantel Günlüğü', ids: ['p06', 'p07', 'p08', 'p10'],
    bonus: { id: 'b02', tier: 2, t: 'Dantel Günlüğü · Bonus',
      d: 'Dantel takımımla aynanın önünde son poz: sütyenimin bir askısını indirdim, göğsümün kenarı açıkta. Külotumun lastiğini parmağımla aşağı çekiyorum.' } },
  { id: 's3', ic: '🛏️', n: 'Çarşaflar Arasında', ids: ['p11', 'p12', 'p14', 'p16'],
    bonus: { id: 'b03', tier: 3, t: 'Çarşaflar Arasında · Bonus',
      d: 'Çarşafı tamamen yere attım. Yatağın ortasında çırılçıplak, bacaklarım çapraz, kollarım başımın üstünde; hiçbir şey saklamıyorum.' } },
  { id: 's4', ic: '🚿', n: 'Su Serisi', ids: ['p13', 'p15', 'r02', 'r03'],
    bonus: { id: 'b04', tier: 3, t: 'Su Serisi · Bonus',
      d: 'Islak saçlarım göğüslerime yapışmış, köpükler karnımdan aşağı kayıyor. Küvetin kenarına oturdum, bacaklarım ayrık, su damlaları tenimde parlıyor.' } },
  { id: 's5', ic: '👑', n: 'VIP Gecesi', ids: ['v01', 'v02', 'v03', 'v04'],
    bonus: { id: 'b05', tier: 4, t: 'VIP Gecesi · Bonus',
      d: 'Bütün gece seninleydim. Yatağa yığıldım, bacaklarım hâlâ titriyor, oyuncak yanımda; ter içindeki vücuduma bakıp gülümsüyorum: "Yarın yine gel."' } }
];
CS.DAILY_PHOTOS = [
  { id: 'd01', tier: 2, t: 'Pazar sabahı',
    d: 'Uyandım, üzerimde sadece senin için aldığım dantel külot var. Yatakta gerinirken göğüslerim çarşafın altından çıktı, kahvem komodinde soğuyor.' },
  { id: 'd02', tier: 2, t: 'Sadakat ödülü',
    d: 'Bir hafta boyunca her gün geldin; bu kare teşekkürüm. Dizlerimin üstündeyim, sütyenimi çıkarmak üzereyim, kopçası çoktan açık.' },
  { id: 'd03', tier: 3, t: 'Haftanın sırrı',
    d: 'Kimseye göstermediğim kare: banyonun buğulu aynasında çıplak vücudum, parmağımla aynaya senin adının baş harfini yazıyorum.' },
  { id: 'd04', tier: 3, t: 'Seninle sabah',
    d: 'Çıplak, yüzüstü yatakta uzanıyorum, sabah güneşi kalçalarıma vuruyor. Telefonu yastığa dayadım, uykulu gözlerle sana gülümsüyorum.' }
];
