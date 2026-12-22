/* Canlı sohbet: CHAT[i] = OUTFITS[i] giyilirken izleyici mesajları (kıyafet cesurlaştıkça mesajlar da açılır). */
window.CS = window.CS || {};
CS.NAMES = ['gece_kusu', 'RedFox', 'mert34', 'kaan_x', 'LoneWolf', 'burak.tr', 'emre_b', 'DarkKnight', 'sinan', 'yusufk',
  'alpha_m', 'tolga', 'caner_', 'N1ght0wl', 'ozan', 'serkan.07', 'baris', 'okan_k', 'Ghost', 'umut',
  'Baron', 'deniz_', 'arda', 'Tiger', 'volkan', 'kerem.x', 'BlueLover', 'hakan', 'batu', 'efe',
  'SinCity', 'velvet_m', 'kral_06', 'DaddyK', 'onur.x', 'murat_b', 'Hunter', 'sarp', 'Cobra', 'alp_'];
CS.TIPPERS = ['💸 Büyük bahşişçi!', '👑 VIP izleyici geldi!', '🎁 Hediye yağmuru!'];
CS.CHAT = [
  // 👕 Günlük
  ['Selam güzelim 😏', 'O kazağın altında sütyen var mı? 👀', 'Dudaklarını ısırma öyle, aklım gidiyor', 'Bu kadar masum görünme, inanmıyoruz 😈',
    'Kazağı biraz yukarı çek, belini görelim 🙏', 'Seni bu gece soymak isterdim 😏', 'Gözlerin "beni yatağa at" diyor', 'Kameraya biraz yaklaş, dudaklarını görelim 💋',
    'Sesin bile beni azdırıyor', 'Bu kot kalçana yapışmış 🍑', 'Bugün ne kadar ileri gideceksin? 👀', 'Kazağın içinden göğüslerin belli oluyor',
    'Bu yayın bitmeden bir şeyler çıkarırsın değil mi 😈', 'Elini kazağın içine sok bir', 'Saçını topla, boynunu öpmek istiyorum', 'Masum ayaklarına bayıldım ama daha fazlasını istiyoruz 🔥'],
  // 👗 Dar Elbise
  ['Bu elbise vücuduna yapışmış 🔥', 'Altına külot giymedin değil mi? 😏', 'Fermuarı yavaşça indir 🙏', 'Bir dön, kalçanı göster 🍑',
    'Göğüs uçların elbiseden belli oluyor 👀', 'Bacak bacak üstüne at, arasını görelim', 'Elbiseyi beline kadar sıyır 😈', 'Bu kıvrımları ellerimle çizmek isterdim',
    'Askıyı omzundan kaydır, göğsün çıksın', 'Bu elbiseyle seni duvara yaslamak isterdim 🥵', 'Eğil biraz, dekolteni görelim', 'Elbisenin altında ne kadar ıslandın? 😏',
    'Ellerini kalçanda gezdir', 'Bu gece o elbise yerde olmalı', 'Dudaklarını yala bir 💋', 'Sadece elbise mi var üstünde? Kanıtla 😈'],
  // 💋 Dekolteli Bluz
  ['Dekolte ölümcül 😍🔥', 'Öne eğil, göğüslerini kameraya daya', 'Bir düğme daha… bir tane daha 👀', 'Sütyenini çıkar, bluz kalsın 😏',
    'O göğüsleri avuçlarımda sıkmak istiyorum', 'Meme uçların sertleşmiş, belli oluyor 😳', 'Göğüslerini birbirine bastır, aralarına bakalım', 'Bluzu omuzlarından kaydır 🙏',
    'Göğüslerinin arasına yüzümü gömmek isterdim 🥵', 'Parmağını göğüs uçlarında gezdir', 'Bluzu tamamen aç, sütyen dantelli mi görelim', 'Ağzım sulandı resmen 💦',
    'Göğüslerini zıplat bir 🔥', 'Kollarını kaldır, göğüsler yukarı çıksın', 'Bu dekolteye bahşiş yağar 💎', 'Bluzun altına buz sür 😈'],
  // 🔥 Mini Etek & Crop
  ['Etek o kadar kısa ki her şey görünecek 😳', 'Eğil, külotunu görelim 🍑', 'File çorap + o bacaklar = 🥵', 'Kalçana sert bir şaplak at 😈',
    'Crop topun altında sütyen yok, meme uçları belli 👀', 'Bacaklarını kameraya doğru aç', 'Eteğin altında külot var mı? Göster', 'Kalçanı kameraya sürt 🔥',
    'Uyluklarının arasını görmek istiyorum 🙏', 'Crop\'u yukarı sıyır, göğüsler çıksın 😏', 'Külotunu yana çek bir saniyeliğine', 'Seni o masaya yatırmak isterdim',
    'Dans et, etek havalansın 💃', 'Dizlerinin üstüne çök, eteği kaldır', 'Elini eteğinin altına sok 😈', 'Bu kalçalar ısırılmak için yapılmış 🍑'],
  // 👙 Dantel Takım
  ['Dantelin içinden meme uçların görünüyor 😳', 'Sabahlığı at artık 🙏', 'Tangan kalçalarının arasında kaybolmuş 🍑', 'Sütyeni çıkar, göğüslerini göster 🔥',
    'Elini külotunun içine sok 😈', 'Yatağa uzan, bacaklarını kameraya aç', 'Kendine dokun, biz izleyelim 🥵', 'Külotun ıslanmış gibi duruyor 💦',
    'Meme uçlarını parmaklarınla sık', 'Dört ayak üstüne geç, kalçanı salla', 'Külotu dişlerinle çıkarmak isterdim', 'Sütyenin kopçasını aç, yavaşça…',
    'İnlemeni duymak istiyoruz', 'Parmaklarını dudaklarına götür, sonra aşağı indir 😏', 'Dantel güzel ama altındaki daha güzel', 'Bu yayın beni bitirdi, devam et 🔥'],
  // 💎 VIP Gece
  ['VIP\'e değdi, tanrıça gibisin 👑🔥', 'Jartiyerle o kalçalar 🥵', 'Topuklularla dört ayak üstüne geç 😈', 'Sütyeni çıkar, göğüslerini avuçla 🙏',
    'Külotunu yana çek, her şeyi görelim 👀', 'Raftaki pembe oyuncağı al artık 😏', 'Oyuncağı yavaşça içine al 💦', 'Bacaklarını kameraya doğru sonuna kadar aç',
    'Kendine dokunurken adımı inle', 'Parmaklarını içine sok, ne kadar ıslak göster 🥵', 'Masaj aletini bacaklarının arasına bastır', 'Gelene kadar durma 🔥',
    'Kelepçeleri tak, kendini yatağa bağla 😈', 'Kırbaçla kalçana vur bir', 'Bütün bahşişim senin, yeter ki boşal kamerada 💎', 'Bu gece seni titrerken görmeden yatmıyorum']
];
