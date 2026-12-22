/* 🧍 2D figür (deneysel): gerçekçi oranlı (≈ 7.7 baş boy) çizilmiş insan figürü, canvas'ta kodla. Kullanım: 🧪 Deneyler → 🧍 2D figür (#/figur), şehirde amor-stories:fig2d = '1' ise (city.js drawPeople)
 * Fig.draw(g, x, y, s, { pose, from, t, dir, look, ring, expr, yaw }) · ayak ortası (x, y), s = boy (px, 100 birim) · expr: Fig.EXPRS ifadesi · yaw: baş dönüşü (¾) · Fig.look(c) özelliklerden görünüş (eksik özellik → id'ye göre sabit seçim) · Fig.poseOf(metin) emojiden poz
 * Oranlar: baş tepesi -100, çene -86.6, omuz -82, göğüs -74, bel -62, kalça (en geniş) -50, kasık -46, diz -27, ayak bileği -4 (Muybridge 1887 plakaları + çizim oran kılavuzları).
 * Yürüyüş yandan çizilir (kalça / diz / ayak bileği açıları gerçek yürüyüş verisine göre), diğer pozlar önden (ağırlık bir bacakta, kalça ve omuz karşıt eğik). */
Stories.Fig = (() => {
  const SKIN = { Pale: '#f6dfd2', Fair: '#efcdb4', Olive: '#d6a97e', Tan: '#c68e5f', Brown: '#9a6440', Dark: '#6b4029' };
  const HAIR = { Black: '#1d1a1f', Brown: '#5a3825', Blonde: '#e3c169', Red: '#a3262a', Ginger: '#d0682a', Platinum: '#ebe6dc', Dyed: '#c04fd0' };
  const EYE = { Brown: '#6b3e1f', Hazel: '#8a6a2e', Green: '#3f8a4a', Blue: '#3d7fd0', Black: '#1e1a1a', Honey: '#c08a2c' };
  // 🎌 çizim stili (v1242): 'anime' (varsayılan; iri parlak gözler, cel gölge, kontür, canlı renkler) ya da 'real' (v1238–1241 gerçekçi çizim) · Fig.setStyle
  // 🎐 'kyo' (v1329): anime + duygusal / zarif tarz (L.an ve L.kyo): katmanlı iris, saydam kâkül, saç geçişi + teller, renkli dış kontür, bloom + sıcak renk, suluboya arka plan
  let FIG_STYLE = 'kyo';
  // 🔬 'det' (v1337, yalnız Carmen Studio deneyi): kyo'nun hepsi + L.det ayrıntı katmanı (iris lifleri, tek tek kirpik / kaş kılı, burun deliği, dudak, saç telleri, köprücük / karın / diz, kumaş kıvrımı) · KYO(): kyo ya da det
  const KYO = () => FIG_STYLE === 'kyo' || FIG_STYLE === 'det';
  // ⚡ ayrıntı seviyesi (draw her çizimde ayarlar): 0 tam · 1 orta (~170 px altı: saç / kaş / kirpik telleri, iris dokusu, ten ayrıntısı yok) · 2 küçük (~75 px altı, şehir: yumuşak gölge, desen, hacim gölgesi yok, basit yüz / el)
  // HB: küçük tam boy figürde (anime) baş biraz büyür, yüz / ifade okunur kalsın (draw ayarlar; portrede 1)
  // SEAM: önden çizimde gövde siluet noktaları (kollar çizilirken; armDraw omuz dikişini gizler)
  let LOD = 0, TT = 0, HB = 1, SEAM = null;
  const SKIN_A = { Pale: '#ffeae2', Fair: '#ffdcc8', Olive: '#f2c294', Tan: '#e0a36e', Brown: '#b9784c', Dark: '#8c5434' };
  const HAIR_A = { Black: '#2a2638', Brown: '#7d4a2c', Blonde: '#ffd65e', Red: '#d8293c', Ginger: '#ff7a2a', Platinum: '#f3f1ff', Dyed: '#d35cf2' };
  const EYE_A = { Brown: '#a35a24', Hazel: '#b98d26', Green: '#22b35c', Blue: '#2f8cff', Black: '#3d2f55', Honey: '#e9a321' };
  /* 🍓 Meisove meyve / içki kızları (c.msType): saç, göz, ten tonu (tint, oran), kıyafet renkleri + deseni, ruj, aksesuar (accHead 'fruit:*' ya da mevcut kulak / şapka).
   * Seçili özelliklerin önüne geçer: tür görünüşün kendisi */
  const FRUIT = {
    limon: { hair: '#ffe14d', eye: '#8ccf2e', tint: ['#fff07a', .14], col: ['#ffe14d', '#9ccc3d'], acc: ['fruit:lemon'], lip: '#f2c84b' },
    cilek: { hair: '#e8284a', eye: '#ff4f7a', tint: ['#ffc2cc', .1], col: ['#e8284a', '#3fae4a'], pat: 'seeds', acc: ['fruit:strawberry'], lip: '#e8284a' },
    portakal: { hair: '#ff8a1e', eye: '#ffb020', tint: ['#ffc58a', .12], col: ['#ff8a1e', '#ffd23e'], acc: ['fruit:orange'], lip: '#ff7a3a' },
    sarap: { hair: '#7a1230', eye: '#c0204e', tint: ['#ffd6e0', .06], col: ['#7a1230', '#2a0f1c'], acc: ['fruit:grape'], lip: '#8a1032' },
    vodka: { hair: '#eaf4ff', eye: '#6fd0ff', tint: ['#e6f6ff', .3], col: ['#dff3ff', '#8fbde6'], pat: 'sparkle', acc: ['fruit:ice'], lip: '#b9d8f0' },
    bal: { hair: '#f2b632', eye: '#f0a000', tint: ['#ffd27a', .14], col: ['#f2b632', '#6b4412'], acc: ['fruit:bee'], lip: '#e09a20' },
    tekila: { hair: '#2a1a12', eye: '#4fb34f', tint: ['#e0a36e', .1], col: ['#3fae4a', '#d64a2a'], acc: ['hat:sombrero', 'fruit:lime'], lip: '#d64a2a' },
    sampanya: { hair: '#ffe6a6', eye: '#d8b040', tint: ['#fff0c8', .12], col: ['#e8c56a', '#fff4d6'], pat: 'sparkle', gl: 1, acc: ['fruit:bubbles'], lip: '#e8a6a0' },
    sut: { hair: '#fff8f0', eye: '#8fb7ff', tint: ['#ffffff', .2], col: ['#ffffff', '#1b1b1f'], pat: 'cow', acc: ['ears:cow', 'horns:cow'], lip: '#f4a6b8' }
  };
  /* 🦇 Gothic.com türleri (c.gtType): saç, göz, ten tonu, koyu ruj + oje, ağır makyaj, saç modeli (hs), kalıcı aksesuar (kulak / boynuz / kanat / kuyruk). Kıyafet renklerine dokunmaz */
  const GOTH = {
    vampir: { hair: '#120e16', eye: '#d01030', tint: ['#f6f1f6', .4], lip: '#7a0a1c', hs: 'Hime Cut', acc: [] },
    cadi: { hair: '#3a1450', eye: '#7cd43a', tint: ['#f3eef2', .15], lip: '#2a0f2e', acc: [] },
    mumya: { hair: '#1a120c', eye: '#d4a017', tint: ['#e8d6b0', .18], lip: '#7a4a2a', hs: 'Braid', acc: [] },
    hayalet: { hair: '#eef0f8', eye: '#b8d8ff', tint: ['#eef2ff', .5], lip: '#9aa6c4', acc: [] },
    succubus: { hair: '#6a0d1e', eye: '#140810', tint: ['#ffd6dc', .12], lip: '#140a10', acc: ['horns', 'tail:devil', 'wings:bat'] },
    kurt: { hair: '#5b5f66', eye: '#f2b01e', tint: ['#f2e6dc', .05], lip: '#4a2a2a', hs: 'Wolf Cut', acc: ['ears:wolf', 'tail:wolf'] },
    peri: { hair: '#6b4fa0', eye: '#b06cff', tint: ['#efe4ff', .18], lip: '#4a1a5e', acc: ['wings:fairy'] },
    denizkizi: { hair: '#1f5f6e', eye: '#2bd4c4', tint: ['#d6f2f2', .15], lip: '#4a2a6e', acc: [] },
    kedi: { hair: '#0e0c12', eye: '#f2c200', tint: ['#f6eef0', .12], lip: '#1a0e14', hs: 'Space Buns', acc: ['ears:cat', 'tail:cat'] },
    slime: { hair: '#5ae03a', eye: '#b6ff3a', tint: ['#b8ff9a', .28], lip: '#1d4a14', acc: [] },
    rahibe: { hair: '#7a1230', eye: '#6a4a3a', tint: ['#f6efef', .15], lip: '#8a0a1a', acc: [] }
  };
  // 🌈 renk canlandır: doygunluk × k, açıklık biraz yukarı (#rrggbb → #rrggbb)
  function vivid(hex, k = 1.3, lt = .03) {
    const m = /^#([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return hex;
    const n = parseInt(m[1], 16); let r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0, l = (mx + mn) / 2;
    if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; }
    s = Math.min(1, s * k); l = Math.min(.92, l + lt);
    const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q, f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    return '#' + [f(h + 1 / 3), f(h), f(h - 1 / 3)].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
  }
  // saç boyu baş ölçeğinde (×0.39 dünya): Shoulder omuza, Long göğüs altına, Very Long bele iner
  const HLEN = { Pixie: 0, Short: 12, Shoulder: 30, Long: 56, 'Very Long': 80 };
  const HGT = { 'Very Short': .9, Short: .95, Average: 1, Tall: 1.05, 'Very Tall': 1.1 };
  const WF = { 'Very Thin': -.16, Thin: -.09, Slim: -.04, Average: 0, Curvy: .07, Chubby: .17, Overweight: .28 };
  // yarım genişlikler (önden) ve kalça çıkıntısı (yandan), 100 birim boyda
  const WAIST = { Tiny: 5.4, Slim: 6, Average: 6.9, Wide: 8 };
  const BUTT = { XS: [9.2, 1.2], S: [9.9, 2.1], M: [10.6, 3.1], 'M/L': [11.4, 4.1], L: [12.3, 5.3], XL: [13.4, 6.7] };
  const LEGS = { Slim: .9, Toned: 1, 'Thick Thighs': 1.18, Long: .95 };
  // 💋 [yarı genişlik, üst dudak, alt dudak, kalp]
  const LIP = { Thin: [3.6, .8, 1, 0], Natural: [4, 1.1, 1.5, 0], Full: [4.3, 1.6, 2.2, 0], Plump: [4.5, 2, 2.6, 0], 'Heart-shaped': [4, 1.7, 1.9, 1], Wide: [5.4, 1.2, 1.6, 0], Filler: [4.7, 2.3, 3, 0] };
  // 🙂 baş yatayda HX ile daralır (gerçek yüz eni / boyu ≈ 0.75; önceki baş neredeyse yuvarlaktı); göz FE, ağız FM ile kendi merkezinde geri genişler · yandan baş derinliği HXS
  const HX = .8, FE = 1.12, FM = 1.1, HXS = .9;
  // 🎌 anime baş yatay ölçeği (v1256: .77 → .85, yüz dar / uzun oval görünüyordu)
  // v1283: .85 → .92 (yüz yumurta gibi uzun / dar görünüyordu) · AEX anime göz merkezi x
  // v1289: AEX 7.5 → 7.2, AHS 1.1 → 1.04 (iri kafa + aralık gözler uzaylı gibi görünüyordu)
  const AHX = .92, AEX = 7.4;
  // 💇 v1292 saç hacmi (baş birimi): ön saç tepesi / şakakları, arka kütle, profil saç kafatasının bu kadar dışına taşar; topuz / tepe kuyruğu bu kadar yukarı alınır
  const HV = 2;
  // 🎌 anime baş ölçeği (boyun ekleminde büyür; ≈ 7 baş boy)
  const AHS = 1.04;
  // 🙂 Face Shape: [elmacık genişliği, alın, çene hattı, çene boyu, çene ucu düzlüğü] · Chin ekler: [düzlük, boy, çene hattı]
  const FACE = { Oval: [.98, 1, .92, .9, 1.1], Round: [1.04, 1.02, 1.08, -.4, 1.9], Heart: [1, 1.08, .8, 1.2, .45], Square: [1, 1.04, 1.14, .3, 2.8], Long: [.93, .98, .9, 2.8, 1.2], Diamond: [1.05, .88, .8, 1.4, .45] };
  const CHIN = { Pointed: [-.4, .6, -.06], Round: [1, 0, .04], Square: [1.6, 0, .08], Cleft: [.6, 0, 0] };
  // 👁️ Eye Shape: w yarı genişlik, hh yükseklik, tl dış köşe (− yukarı), cr kapak çizgisi, hood üst kapak katlantısı, mono tek kapak
  const EYES = { Almond: { w: 3.3, hh: 1.62, tl: -.35, cr: 1, hood: 0 }, Round: { w: 3.1, hh: 2, tl: -.1, cr: 1, hood: 0 }, Hooded: { w: 3.3, hh: 1.48, tl: -.3, cr: 0, hood: 1 },
    Upturned: { w: 3.35, hh: 1.58, tl: -1, cr: 1, hood: 0 }, Downturned: { w: 3.3, hh: 1.58, tl: .45, cr: 1, hood: 0 }, Monolid: { w: 3.45, hh: 1.3, tl: -.55, cr: 0, hood: .5, mono: 1 } };
  // 👃 Nose: [kanat genişliği, uç, kalkık, kemer] · 🤨 Brows: [kalınlık, kemer] · ✨ Cheekbones: [elmacık altı gölgesi ×, ışık y, allık boyu]
  const NOSE = { Small: [.85, .85, 0, 0], Button: [.95, 1.3, 0, 0], Straight: [1, 1, 0, 0], Roman: [1.05, 1, 0, 1], Wide: [1.35, 1.1, 0, 0], Upturned: [.95, .9, 1, 0] };
  const BROW = { Thin: [.55, 0], Natural: [.9, 0], Thick: [1.4, 0], Arched: [.9, 1], Straight: [1, -1] };
  const CHEEK = { High: [1.6, -1, 1], Soft: [.5, 0, 1], Full: [.8, .3, 1.3] };
  // 〰️ Hair Texture (hacim / dalga) · 🎀 Hairstyle
  const HTEX = { Straight: 0, Wavy: 1, Curly: 2, Coily: 3 };
  const HSTY = ['Loose', 'Ponytail', 'High Ponytail', 'Bun', 'Braid', 'Half-up', 'Pigtails', 'Afro', 'Box Braids', 'Space Buns', 'Twin Tails', 'Side Ponytail',
    'Drill Curls', 'Crown Braid', 'Fishtail Braid', 'Hime Cut', 'Wolf Cut', 'Bubble Ponytail', 'Wet Slicked', 'Messy Bun'];
  // açık (omuza dökülen) saç modelleri: ön tutamlar + sallanan arka kütle
  const LOOSE_HS = ['Loose', 'Half-up', 'Box Braids', 'Drill Curls', 'Hime Cut', 'Wolf Cut', 'Wet Slicked'];
  const looseHs = hs => !hs || LOOSE_HS.includes(hs);
  // 🌈 Hair Dye: ikinci renk (ombre uçlar, iki renk yarım, alt katman, ince çizgiler)
  const HDYE = ['Ombre', 'Two-tone', 'Peekaboo', 'Streaks'];
  // 🌍 köken → yüz / saç eğilimi (app.js ORIGIN_LOOK, Stories.originW): özellik seçilmemişse id'ye göre sabit ağırlıklı seçim; köken yoksa null
  const oPick = (c, g, keys) => {
    const w = c && c.city && Stories.originW && Stories.originW(c, g); if (!w) return null;
    let h = 0; for (const ch of String(c.id || c.name || 'x') + 'o' + g) h = (h * 31 + ch.codePointAt(0)) | 0;
    let x = (Math.abs(h) % 1000) / 1000 * w.reduce((a, b) => a + b, 0); const i = w.findIndex(v => (x -= v) < 0);
    return keys[i < 0 ? keys.length - 1 : i];
  };
  /* 😊 ifadeler: sm gülümseme (− üzgün), op ağız açık, tth diş, br kaş kalkık (− çatık), bi kaş içi (+ üzgün, − kızgın), lid üst kapak iner (− iri), sq alt kapak (gözler kısılır),
   * wk göz kırpma, bl kızarma, tr gözyaşı, tg dil, po dudak büzme, oh "o" ağız, sk yarım gülüş (sağ köşe) */
  const EX0 = { sm: 0, op: 0, tth: 0, br: 0, bi: 0, lid: 0, sq: 0, wk: 0, bl: 0, tr: 0, tg: 0, po: 0, oh: 0, sk: 0 };
  const EXPR = {
    neutral: {}, smile: { sm: .7, op: .1, tth: 1 }, soft: { sm: .45 }, laugh: { sm: 1, op: .75, tth: 1, sq: .7, br: .35, bl: .2 }, smirk: { sk: 1, sm: .1, br: .1 },
    wink: { sm: .65, wk: 1, sk: .3, op: .08, tth: 1 }, pout: { po: 1, br: .25, bi: .2 }, kiss: { po: 1, oh: .35, lid: .25 }, surprised: { oh: 1, op: .55, br: 1, lid: -.35 },
    shy: { sm: .45, bl: .6, br: .15, bi: .35, lid: .15 }, sad: { sm: -.55, bi: .9, lid: .25, br: -.05 }, cry: { sm: -.75, bi: 1, op: .3, lid: .35, tr: 1, bl: .35 },
    angry: { sm: -.4, bi: -1, br: -.35, sq: .35 }, sleepy: { lid: .72, sm: .1, br: -.15 }, flirt: { lid: .42, sk: .55, sm: .25, br: .15 }, tongue: { sm: .55, op: .45, tg: 1, wk: 1, tth: 1 },
    flushed: { lid: .4, op: .32, bl: .8, bi: .45 }, yawn: { lid: .8, oh: .7, op: .85, br: .2 }
  };
  const exprOf = e => ({ ...EX0, ...(e && typeof e === 'object' ? e : EXPR[e] || {}) });
  // 💫 v1297 kişiliğe göre dinlenme ifadesi (nötr pozlarda ifadeye eklenir; ilk eşleşen kişilik)
  const REST = {
    'Neşeli': { sm: .3 }, 'Komik': { sm: .28, sk: .2 }, 'Çocuksu': { sm: .25, lid: -.12, br: .15 }, 'Utangaç': { bl: .28, bi: .25, lid: .1 }, 'Güvensiz': { bi: .3, lid: .08 },
    'Alaycı': { sk: .55, lid: .15 }, 'Kibirli': { sk: .4, lid: .25, br: .1 }, 'Manipülatif': { sk: .45, lid: .2 }, 'Soğuk': { lid: .22, br: -.12 }, 'Ciddi': { lid: .12, br: -.15 },
    'Mantıklı': { lid: .1 }, 'Flörtöz': { lid: .32, sk: .3 }, 'Gizemli': { lid: .3, sk: .12 }, 'Romantik': { sm: .18, bi: .12, lid: .08 }, 'Duygusal': { bi: .3, sm: .08 },
    'Asi': { br: -.2, bi: -.35, sk: .2 }, 'İnatçı': { bi: -.3, br: -.1 }, 'Gergin': { bi: -.2, br: .1 }, 'Kıskanç': { bi: -.25, lid: .1 }, 'Meraklı': { br: .3, lid: -.12 },
    'Sakin': { sm: .12, lid: .14 }, 'Olgun': { sm: .1, lid: .12 }, 'Anaç': { sm: .22, lid: .1 }, 'Özgüvenli': { sm: .12, sk: .25 }, 'Şımarık': { po: .35, br: .15 }
  };
  // 🎭 v1297 yüz ince ayarı yokken (eski çağrılar)
  const FV0 = { ex: 0, ey: 0, es: 1, eh: 1, et: 0, ba: 0, bt: 1, by: 0, mw: 1, my: 0, ny: 0 };
  // 👗 tarz → üst / alt / kol / ayakkabı
  const STYLE = {
    Casual: { low: 'pants', sl: 'short', neck: 'scoop', shoe: '#2b2233' }, Elegant: { low: 'dress', sl: 'none', neck: 'v', shoe: '#1a1a1a', heel: 1 },
    Sporty: { low: 'leggings', sl: 'none', neck: 'scoop', crop: 1, shoe: '#f4f4f4' }, Goth: { low: 'pants', sl: 'long', neck: 'high', shoe: '#151018', boots: 1 },
    Girly: { low: 'flare', sl: 'short', neck: 'scoop', shoe: null }, Business: { low: 'pencil', sl: 'long', neck: 'blazer', shoe: '#1a1a1a', heel: 1 }
  };
  // 👚 kıyafet seçimi (c.outfit = { top, bot, shoe }): tarzın varsayılanını ezer
  const TOPS = { tee: { sl: 'short', neck: 'scoop', crop: 0 }, tank: { sl: 'none', neck: 'scoop', crop: 0 }, crop: { sl: 'none', neck: 'scoop', crop: 1 }, blouse: { sl: 'short', neck: 'v', crop: 0 }, blazer: { sl: 'long', neck: 'blazer', crop: 0 }, turtle: { sl: 'long', neck: 'high', crop: 0 } };
  const BOTS = ['pants', 'leggings', 'shorts', 'mini', 'flare', 'pencil', 'dress'];
  const SHOES = { sneakers: { shoe: '#f4f4f4', boots: 0, heel: 0 }, heels: { shoe: '#1a1a1a', boots: 0, heel: 1 }, boots: { shoe: '#151018', boots: 1, heel: 0 }, flats: { shoe: null, boots: 0, heel: 0 }, barefoot: { shoe: 'skin', boots: 0, heel: 0 } };
  const OUTFIT = { top: Object.keys(TOPS), bot: BOTS, shoe: Object.keys(SHOES) };
  const POSES = ['idle', 'walk', 'wave', 'phone', 'drink', 'dance', 'sit'];
  const trait = (c, g) => { const x = ((c && c.traits) || []).find(v => String(v).startsWith(g + ':')); return x ? x.slice(g.length + 1).trim() : ''; };
  const pick = (c, k, a) => { const s = String((c && (c.id || c.name)) || 'x') + k; let h = 0; for (const ch of s) h = (h * 31 + ch.codePointAt(0)) | 0; return a[Math.abs(h) % a.length]; };
  // id'den sabit sürekli sayı (−1…1), karıştırılmış hash: komşu anahtarlar birbirine bağlı çıkmasın
  const rnd = (c, k) => { const s = String((c && (c.id || c.name)) || 'x') + k; let h = 0; for (const ch of s) h = (h * 31 + ch.codePointAt(0)) | 0; h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return ((h >>> 0) % 10001) / 5000 - 1; };
  function shade(hex, f) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
    const n = parseInt(hex.slice(1), 16), m = v => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
    return `rgb(${m(n >> 16)},${m((n >> 8) & 255)},${m(n & 255)})`;
  }
  function look(c) {
    c = c || {};
    const T = new Set(c.traits || []), tr = g => trait(c, g), male = !!c.male || !!c.husb;
    const op = (g, keys) => oPick(c, g, keys);
    const hk = tr('Hair Color') || op('hair', Object.keys(HAIR)) || pick(c, 'sc', ['Black', 'Brown', 'Brown', 'Blonde', 'Red']);
    const hl = male ? 'Short' : tr('Hair Length') || pick(c, 'sb', ['Shoulder', 'Long', 'Long', 'Very Long', 'Short']);
    const style = male ? 'Casual' : STYLE[tr('Style')] ? tr('Style') : pick(c, 'st', Object.keys(STYLE));
    const body = tr('Body Type'), wf = WF[tr('Weight')] || 0, cl = c.colors || ['#a65ebb', '#d77baf'], bt = BUTT[tr('Butt Size')] || BUTT.M;
    const of = c.outfit || {}, mk = male ? 'n' : T.has('Heavy Makeup') ? 'h' : T.has('No Makeup') ? 'n' : 'l', goth = style === 'Goth' && (of._sty || !of.top && !of.bot && !of.ust && !of.alt && !of.elbise);
    const bd = { Muscular: [1.2, .8, 0, 0], Athletic: [.7, .3, 0, 0], Pear: [-.5, 0, 1, .6], Hourglass: [0, -.6, .5, .4], Petite: [-.5, -.4, -.5, -.2] }[body] || [0, 0, 0, 0];
    let sh = (male ? 12 : 11) + bd[0], ww = (male ? 7.6 : (WAIST[tr('Waist')] || 6.3) + .5) + bd[1];
    let hw = (male ? 9.4 : bt[0]) + bd[2] + (T.has('Butt Implants') ? .6 : 0), bp = (male ? 1.2 : bt[1]) + bd[3] + (T.has('Butt Implants') ? 1.2 : 0);
    const boob = +tr('Boob Size');
    let br = male ? 0 : (boob ? 2.6 + (boob - 70) * .1 : 3.2) + (T.has('Breast Implants') ? .8 : 0) + (body === 'Hourglass' ? .4 : 0);
    sh *= 1 + wf * .5; ww *= 1 + wf * 1.2; hw *= 1 + wf * .8; bp *= 1 + wf; br *= 1 + wf * .6;
    const lm = LEGS[tr('Legs')] || 1, k = 1 + wf * .8;
    // 👟 ayakkabı tarzdan (oluşturucuda seçilebilir); 👗 giyilenler clothes.js parçalarından (outfitOf)
    // 🎌 anime: canlı palet + kıyafet renkleri doygunlaşır
    const an = FIG_STYLE !== 'real', SK = an ? SKIN_A : SKIN, HR = an ? HAIR_A : HAIR, EY = an ? EYE_A : EYE, FR = FRUIT[c.msType] || null, GT = !FR && !male && GOTH[c.gtType] || null;
    const S = { ...STYLE[style], ...(SHOES[of.shoe] || {}) }, top = FR ? FR.col[0] : goth ? '#1d1820' : an ? vivid(cl[0]) : cl[0], bot = FR ? FR.col[1] : goth ? '#2b2433' : an ? vivid(cl[1] || cl[0]) : cl[1] || cl[0];
    // 🙂 yüz özellikleri (seçilmemişse id'ye göre sabit tahmin)
    const fs = (FACE[tr('Face Shape')] || FACE[op('face', Object.keys(FACE))] || FACE[pick(c, 'yz', male ? ['Square', 'Oval', 'Long'] : ['Oval', 'Oval', 'Heart', 'Round', 'Diamond', 'Long', 'Square'])]).slice(), ch = CHIN[tr('Chin')];
    if (ch) { fs[4] = Math.max(0, fs[4] + ch[0]); fs[3] += ch[1]; fs[2] += ch[2]; }
    const hlv = male ? 8 : HLEN[hl] !== undefined ? HLEN[hl] : 30;
    let hs = male ? 'Loose' : GT && GT.hs ? GT.hs : HSTY.includes(tr('Hairstyle')) ? tr('Hairstyle') : pick(c, 'hs', ['Loose', 'Loose', 'Loose', 'Ponytail', 'Half-up', 'Bun']);
    // kısa saçta model çizilmez (Afro / iki topuz hariç); örgü / iki yandan / yan kuyruk omuz boyu ister
    // kısada da olanlar: wolf cut / ıslak geriye / hime (küt kâkül) · omuz boyu isteyenler: burgu bukle → açık, balık sırtı → örgü
    if (hlv < 20 && !['Afro', 'Space Buns', 'Wolf Cut', 'Wet Slicked', 'Hime Cut'].includes(hs)) hs = 'Loose';
    else if (hlv < 30 && ['Braid', 'Pigtails', 'Twin Tails', 'Side Ponytail', 'Box Braids', 'Fishtail Braid', 'Bubble Ponytail'].includes(hs)) hs = 'Ponytail';
    else if (hlv < 30 && hs === 'Drill Curls') hs = 'Loose';
    const tx = hs === 'Afro' ? 3 : hs === 'Box Braids' || hs === 'Wet Slicked' || hs === 'Hime Cut' ? 0 : HTEX[tr('Hair Texture')] !== undefined ? HTEX[tr('Hair Texture')] : HTEX[op('htex', Object.keys(HTEX))];
    const dk0 = HDYE.includes(tr('Hair Dye')) ? tr('Hair Dye') : '', dc0 = an ? vivid(cl[1] || cl[0]) : cl[1] || cl[0], hc0 = (an ? HAIR_A : HAIR)[hk] || HAIR.Brown;
    const dye = male || !dk0 ? null : { k: dk0, c: /^#/.test(dc0) && !near(dc0, hc0) ? dc0 : '#ff5fa2' };
    const skinC = SK[tr('Skin Tone')] || SK[op('skin', Object.keys(SKIN))] || SK[pick(c, 'te', ['Pale', 'Fair', 'Fair', 'Olive', 'Tan'])];
    return {
      face: { cw: fs[0] + rnd(c, 'fw') * .03, fw: fs[1], jw: fs[2] + (male ? .08 : 0), cl: fs[3] + rnd(c, 'fl') * .45, cf: fs[4], cleft: tr('Chin') === 'Cleft' },
      // 🎭 v1297 karaktere özel yüz ince ayarı (id'den sabit): göz aralığı / yüksekliği / boyu / eğimi, kaş açısı / kalınlığı / yüksekliği, ağız eni / yeri, burun yeri
      fv: { ex: rnd(c, 'fx') * .5, ey: rnd(c, 'fy') * .55, es: 1 + rnd(c, 'fe') * .1, eh: 1 + rnd(c, 'fh') * .1, et: rnd(c, 'ft') * .45, ba: rnd(c, 'fb') * .5, bt: 1 + rnd(c, 'fk') * .3, by: rnd(c, 'fz') * .5, mw: 1 + rnd(c, 'fm') * .14, my: rnd(c, 'fo') * .45, ny: rnd(c, 'fn') * .4 },
      // ✨ göz parlaması (0 klasik, 1 çift nokta, 2 yıldız, 3 kalp, 4 dikey oval) · kirpik (0 sade, 1 alt kirpikli, 2 uzun kanat) · ahoge · ben yeri · çil kayması · 💫 dinlenme ifadesi
      hi: pick(c, 'hi', [0, 0, 0, 1, 1, 2, 3, 4]), lsh: male ? 0 : pick(c, 'ls', [0, 0, 1, 2]), aho: !male && pick(c, 'ah', [0, 0, 1]) === 1,
      mole: pick(c, 'bm', [[5, 10], [-5.4, 9.4], [7.6, 4.4], [-2.8, 12.9], [3.2, 13.5], [-7.2, 2.8]]), frk: [rnd(c, 'cx') * 1.2, rnd(c, 'cy') * .8],
      rest: male ? null : REST[(c.traits || []).find(t => REST[t])] || null,
      es: EYES[tr('Eye Shape')] || EYES[op('eyes', Object.keys(EYES))] || EYES[pick(c, 'gs', ['Almond', 'Almond', 'Round', 'Upturned', 'Hooded', 'Downturned'])],
      ns: NOSE[tr('Nose')] || NOSE[op('nose', Object.keys(NOSE))] || NOSE[pick(c, 'bn', ['Small', 'Straight', 'Straight', 'Button', 'Upturned'])],
      bw: BROW[tr('Brows')] || BROW[male ? 'Thick' : op('brows', Object.keys(BROW)) || pick(c, 'ks', ['Natural', 'Natural', 'Arched', 'Thin', 'Straight'])],
      ck: CHEEK[tr('Cheekbones')] || CHEEK[op('cheeks', Object.keys(CHEEK))] || [1, 0, 1], tex: male ? 0 : tx !== undefined ? tx : pick(c, 'dk', [0, 0, 0, 1, 1, 2]), hs,
      // 🧬 beden ayrıntısı: kas (Athletic / Muscular / Toned) ya da yumuşaklık (Weight), 💅 oje (Manicure / Long Nails)
      mus: male ? 1 : body === 'Muscular' ? 1 : body === 'Athletic' || body === 'Toned' ? .6 : 0, soft: Math.max(0, wf) * 4,
      nail: male ? null : GT ? GT.lip : T.has('Manicure') || T.has('Long Nails') ? (goth ? '#1d1820' : mk === 'h' ? '#b0123f' : '#d9566f') : null, nl: !male && (T.has('Long Nails') || !!GT),
      male, style, S, mk: GT ? 'h' : mk, seed: (pick(c, 'sd', [0, 1, 2, 3, 4, 5, 6, 7]) * .7), O: gothO(fruitO(vividO(unSkin(outfitOf(c, style, male, top, bot), skinC, top), an), FR), GT), an, kyo: KYO(), det: FIG_STYLE === 'det', lightHair: GT ? GT.hair === '#eef0f8' : hk === 'Blonde' || hk === 'Platinum',
      skin: FR ? mix(skinC, FR.tint[0], FR.tint[1]) : GT ? mix(skinC, GT.tint[0], GT.tint[1]) : skinC, hair: FR ? FR.hair : GT ? GT.hair : HR[hk] || HR.Brown, fruit: c.msType && FR ? c.msType : '',
      hl: male ? 8 : HLEN[hl] !== undefined ? HLEN[hl] : 30, hf: male ? 'short' : hs === 'Hime Cut' ? 'hime' : hs === 'Wet Slicked' ? 'slick' : hl === 'Pixie' ? 'pixie' : c.hairFront || pick(c, 'hf', ['bangs', 'side', 'middle', 'curtain', 'swept', 'wispy']), dye,
      eye: FR ? FR.eye : GT ? GT.eye : EY[tr('Eye Color')] || EY[op('eye', Object.keys(EYE))] || EY[pick(c, 'go', ['Brown', 'Hazel', 'Green', 'Blue'])], lip: LIP[tr('Lip Shape')] || (male ? LIP.Thin : LIP[op('lips', Object.keys(LIP))] || LIP.Natural),
      lipC: male ? null : FR ? FR.lip : GT ? GT.lip : goth ? '#5b2149' : mk === 'h' ? (an ? '#e8336f' : '#c2185b') : mk === 'l' ? (an ? '#f07a96' : '#dc6a84') : null,
      lash: !male && (T.has('Lash Extensions') || mk === 'h' || goth || !!GT),
      top, bot,
      // 🦵 bacak / kol kalınlıkları: uyluk üstü kalçaya bağlanır, dize ve bileğe incelir
      sh, ww, hw, bp, br, nk: male ? 3.2 : 2.5,
      th: Math.max(hw * 1.08, 9.2 * k) * lm, kn: 5 * k, cf: 5.7 * k * (tr('Legs') === 'Toned' ? 1.06 : lm > 1 ? 1.05 : 1), ak: 2.9,
      ua: (2.9 + (male ? 2 : body === 'Muscular' ? .7 : 0)) * k, fa: (2.5 + (male ? 1.5 : 0)) * k,
      legL: tr('Legs') === 'Long' ? 1.04 : 1, h: HGT[tr('Height')] || (male ? 1.06 : 1),
      preg: !!(c.fields && c.fields.hamile), T, ini: (String(c.name || '').trim()[0] || 'A').toLocaleUpperCase('tr')
    };
  }
  const RE = [['drink', /[☕🍸🍷🍹🥤🍺🧋🥂🍾]/u], ['phone', /[📱💬📸🤳]/u], ['dance', /[💃🕺🎶🎵🎤]/u], ['sit', /[🪑📖💺🍽🍕🍔📚💻]/u], ['wave', /👋/u]];
  const poseOf = s => (RE.find(([, re]) => re.test(String(s || ''))) || ['idle'])[0];
  const line = (g, a, b, c, d) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
  const ell = (g, x, y, rx, ry, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, Math.PI * 2); g.fill(); };
  // renk + saydamlık (#rrggbb ya da rgb(...))
  const alpha = (c, a) => { const m = /^#([0-9a-f]{6})$/i.exec(c); if (m) { const n = parseInt(m[1], 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; } return /^rgb\(/.test(c) ? c.replace('rgb(', 'rgba(').replace(')', `,${a})`) : c; };
  const ss = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const unit = (x, y) => { const l = Math.hypot(x, y) || 1e-6; return [x / l, y / l]; };
  const gauss = (x, m, s) => Math.exp(-(((x - m) / s) ** 2));
  // Catmull-Rom → Bézier: noktalardan geçen yumuşak eğri (kapalı ya da açık)
  function cat(g, P, closed) {
    const n = P.length, at = i => closed ? P[(i + n) % n] : P[clamp(i, 0, n - 1)];
    g.moveTo(P[0][0], P[0][1]);
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
  }
  function blob(g, P, col, edge, lw = .3) {
    g.beginPath(); cat(g, P, true); g.closePath(); g.fillStyle = col; g.fill();
    if (edge) { g.strokeStyle = edge; g.lineWidth = lw; g.stroke(); }
  }
  // uzuv dış hattı: merkez çizgisi [[x, y, genişlik], …] → iki yan + yuvarlak uçlar
  function limbPts(P, cap = .45) {
    const n = P.length, A = [], B = [];
    P.forEach((p, i) => {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], [tx, ty] = unit(b[0] - a[0], b[1] - a[1]), w = p[2] / 2;
      A.push([p[0] - ty * w, p[1] + tx * w]); B.push([p[0] + ty * w, p[1] - tx * w]);
    });
    const t0 = unit(P[1][0] - P[0][0], P[1][1] - P[0][1]), tn = unit(P[n - 1][0] - P[n - 2][0], P[n - 1][1] - P[n - 2][1]);
    return [...A, [P[n - 1][0] + tn[0] * P[n - 1][2] * cap, P[n - 1][1] + tn[1] * P[n - 1][2] * cap], ...B.reverse(), [P[0][0] - t0[0] * P[0][2] * .45, P[0][1] - t0[1] * P[0][2] * .45]];
  }
  // 🦴 eklemde bölünen uzuv (kol: dirsek, bacak: diz): önce iki parçanın + eklem dairesinin kalın kontürü, sonra dolgular üstüne → yalnız dış siluet kalır,
  // bükülen eklemde iç çizgi / ilmek görünmez · skip: başlangıç ucu (omuz / kalça) kontürsüz, gövdeye dikişsiz bağlanır
  // 🧵 hide { c, r, Ps }: c merkezli r yarıçaplı dairede, Ps siluetlerinin (gövde, koltuk altı) içine düşen kontür çizilmez → omuz / kalça bağlantısında uzvun çizgisi gövdeye taşmaz
  function limb2(g, P, j, col, edge, lw, skip = true, hide) {
    const A = limbPts(P.slice(0, j + 1)), B = limbPts(P.slice(j)), J = P[j], jr = J[2] / 2;
    // 🎐 kyo çizgi kalınlığı: kontür ışık yanında (sol üst) incelir, sağ alta kaydırılmış ikinci çizim gölge yanında kalınlaştırır (iç yarısını dolgu örter)
    const kw = KYO() && LOD < 2;
    if (edge) { const st0 = () => {
      g.beginPath(); cat(g, skip ? A.slice(0, -1) : A, !skip); if (!skip) g.closePath(); g.stroke();
      g.beginPath(); cat(g, B, true); g.closePath(); g.stroke();
      g.beginPath(); g.arc(J[0], J[1], jr, 0, Math.PI * 2); g.stroke(); },
      st = () => { g.strokeStyle = edge; g.lineWidth = lw * (kw ? 1.6 : 2); g.lineJoin = 'round'; st0();
        if (kw) { g.save(); g.translate(lw * .55, lw * .45); st0(); g.restore(); } g.lineJoin = 'miter'; };
      if (!hide) st();
      else { const [hx, hy] = hide.c, R = 1e4, out = () => { g.rect(hx - R, hy - R, 2 * R, 2 * R); };
        g.save(); g.beginPath(); out(); g.arc(hx, hy, hide.r, 0, Math.PI * 2); g.clip('evenodd'); st(); g.restore();
        g.save(); g.beginPath(); g.arc(hx, hy, hide.r, 0, Math.PI * 2); g.clip();
        for (const Q of hide.Ps) { g.beginPath(); out(); cat(g, Q, true); g.closePath(); g.clip('evenodd'); } st(); g.restore(); } }
    g.fillStyle = col; for (const Q of [A, B]) { g.beginPath(); cat(g, Q, true); g.closePath(); g.fill(); }
    g.beginPath(); g.arc(J[0], J[1], jr, 0, Math.PI * 2); g.fill();
  }
  // 2 kemikli IK: omuz / kalça S'den hedef T'ye; dirsek / diz pref yönüne bükülür. { E: eklem, W: uç }
  function ik(S, T, l1, l2, pref) {
    const dx = T[0] - S[0], dy = T[1] - S[1], D = Math.hypot(dx, dy) || 1e-6, d = clamp(D, Math.abs(l1 - l2) + .01, l1 + l2 - .01), u = [dx / D, dy / D];
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), B = [S[0] + u[0] * a, S[1] + u[1] * a], n = [-u[1], u[0]];
    const e1 = [B[0] + n[0] * h, B[1] + n[1] * h], e2 = [B[0] - n[0] * h, B[1] - n[1] * h];
    const E = (e1[0] - S[0]) * pref[0] + (e1[1] - S[1]) * pref[1] >= (e2[0] - S[0]) * pref[0] + (e2[1] - S[1]) * pref[1] ? e1 : e2;
    return { E, W: [S[0] + u[0] * d, S[1] + u[1] * d] };
  }
  // 🎨 yumuşak leke: ortası renkli, kenarı saydam (allık, gölge, ışık); sert kenar bırakmaz
  function soft(g, x, y, rx, ry, col, a) {
    if (a <= 0 || LOD > 1) return;
    g.save(); g.translate(x, y); g.scale(1, ry / rx);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, alpha(col, a)); gr.addColorStop(1, alpha(col, 0));
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill(); g.restore();
  }
  const mix = (a, b, t) => { const p = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }, A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  // 🎐 kyo: ten iç kontürü koyu tenden dış kontürün mürdümüne kayar (siyahımsı değil sıcak çizgi) · KYO_BL eklem allığı (yanakla aynı)
  const KYO_BL = '#ff5f86', KYO_SH = '#7a3a5e', kSh = (c, k) => /^#[0-9a-f]{6}$/i.test(c) ? mix(c, KYO_SH, k) : shade(c, -k * .8),kInk = L => L.kyo && /^#[0-9a-f]{6}$/i.test(L.skin) ? mix(mix(L.skin, '#000000', .45), '#4a2236', .45) : shade(L.skin, -.45);
  // 💇 ön saç: saç çizgisi kafatasını izler (ortadan / yandan ayrık, kâkül, kısa); tutam çizgileri ve parlaklık
  // yw: baş dönüşü (¾) → ayrım ve saç çizgisi o yana kayar · toplu saçta (at kuyruğu, topuz, örgü) yüz yanı tutamı yok · kıvırcıkta tepede bukleler
  function hairFront(g, L, cy, r, yw = 0) {
    const R = r + 1.4, loose = looseHs(L.hs), long = L.hl > 20 && loose, hf = L.hf, tx = L.tex || 0, vol = [0, .5, 1.3, 1.8][tx];
    const hx = ([x, y]) => [x + yw * (R - Math.abs(x)) * .3, y];
    const side = long ? [[R + .6 + vol, cy + 13], [r - .6 + vol * .5, cy + 9], [r - 1.6, cy + 2]] : [];
    let line_;
    if (hf === 'middle') line_ = [[R, cy + 2], ...side, [r * .78, cy - 5.5], [r * .42, cy - 10.8], [.7, cy - 13], [-.7, cy - 13], [-r * .42, cy - 10.8], [-r * .78, cy - 5.5], ...side.map(([x, y]) => [-x, y]).reverse(), [-R, cy + 2]];
    else if (hf === 'side') line_ = [[R, cy + 2], ...side, [r * .8, cy - 6], [r * .5, cy - 11], [4.5, cy - 13.4], [1, cy - 11], [-r * .3, cy - 8.6], [-r * .72, cy - 5.6], ...side.map(([x, y]) => [-x, y]).reverse(), [-R, cy + 3]];
    // 🎌 anime kâkül: sivri tutamlar (uç noktaları iki kez → keskin uç)
    else if (hf === 'bangs' && L.an) { const z = [[r * .9, cy - 1.2], [r * .7, cy - 4.8], [r * .5, cy + .2], [r * .5, cy + .2], [r * .3, cy - 4.6], [r * .1, cy - .6], [r * .1, cy - .6], [-r * .08, cy - 4.9], [-r * .28, cy - .4], [-r * .28, cy - .4], [-r * .48, cy - 4.5], [-r * .66, cy - .9], [-r * .66, cy - .9], [-r * .82, cy - 4]];
      line_ = [[R, cy + 2], ...side, ...z, ...side.map(([x, y]) => [-x, y]).reverse(), [-R, cy + 2]]; }
    // 🎀 v1297 perde kâkül (ortadan ayrılıp şakaklara kıvrılır) · yana tarama (bir kaşı örten uzun tutam) · seyrek kâkül (aralıklı ince sivri tutamlar)
    else if (hf === 'curtain') line_ = [[R, cy + 2], ...side, [r * .9, cy - .8], [r * .62, cy - 4.2], [r * .3, cy - 8], [.5, cy - 11.2], [-.5, cy - 11.2], [-r * .3, cy - 8], [-r * .62, cy - 4.2], [-r * .9, cy - .8], ...side.map(([x, y]) => [-x, y]).reverse(), [-R, cy + 2]];
    else if (hf === 'swept') line_ = [[R, cy + 3], ...side, [r * .94, cy], [r * .94, cy], [r * .6, cy - 2.4], [r * .22, cy - 4.6], [-r * .12, cy - 7.6], [-r * .38, cy - 11], [-4.5, cy - 13.4], [-r * .62, cy - 9.2], [-r * .82, cy - 5.6], ...side.map(([x, y]) => [-x, y]).reverse(), [-R, cy + 2]];
    else if (hf === 'wispy' && L.an) { const z = [[r * .9, cy - 2.4], [r * .72, cy - 6.2], [r * .58, cy - 1.4], [r * .58, cy - 1.4], [r * .46, cy - 6.8], [r * .2, cy - 6.4], [r * .1, cy - 1.8], [r * .1, cy - 1.8], [-r * .02, cy - 6.9], [-r * .3, cy - 6.6], [-r * .42, cy - 1.2], [-r * .42, cy - 1.2], [-r * .54, cy - 6.4], [-r * .78, cy - 5.8], [-r * .86, cy - 2], [-r * .86, cy - 2], [-r * .9, cy - 5]];
      line_ = [[R, cy + 2], ...side, ...z, ...side.map(([x, y]) => [-x, y]).reverse(), [-R, cy + 2]]; }
    else if (hf === 'bangs' || hf === 'wispy') line_ = [[R, cy + 2], ...side, [r * .86, cy - 3.6], [r * .55, cy - 5.2], [r * .2, cy - 5.6], [-r * .2, cy - 5.4], [-r * .55, cy - 5.3], [-r * .86, cy - 3.8], ...side.map(([x, y]) => [-x, y]).reverse(), [-R, cy + 2]];
    // ✂️ hime: kaşın hemen üstünde cetvel gibi düz kâkül (köşeler keskin, çift nokta) · 💧 ıslak geriye: alın açık, saç çizgisi yüksek
    else if (hf === 'hime') line_ = [[R, cy + 2], ...side, [r * .9, cy - 2.6], [r * .9, cy - 2.6], [r * .3, cy - 2.4], [-r * .3, cy - 2.4], [-r * .9, cy - 2.6], [-r * .9, cy - 2.6], ...side.map(([x, y]) => [-x, y]).reverse(), [-R, cy + 2]];
    else if (hf === 'slick') line_ = [[R - .2, cy + 1], ...side, [r * .82, cy - 7.5], [r * .45, cy - 12.6], [0, cy - 13.8], [-r * .45, cy - 12.6], [-r * .82, cy - 7.5], ...side.map(([x, y]) => [-x, y]).reverse(), [-R + .2, cy + 1]];
    else line_ = [[R - .3, cy - 1], [r * .7, cy - 8.5], [r * .25, cy - 11.4], [-r * .3, cy - 11], [-r * .75, cy - 8.2], [-R + .3, cy - 1]];
    // v1292: saç hacmi HV — tepe kafatasından yukarı, şakaklar yüzden dışa taşar (saç kafaya yapışık / basık görünüyordu)
    const top = [[-R - .2 - vol * .4 - HV * .9, cy - 4], [-r * .78 - vol * .3 - HV * .7, cy - 15.2 - vol * .4 - HV * .8], [0, cy - 18.6 - vol * .6 - HV * 1.2], [r * .78 + vol * .3 + HV * .7, cy - 15.2 - vol * .4 - HV * .8], [R + .2 + vol * .4 + HV * .9, cy - 4]];
    const P = [...top, ...line_.map(hx)];
    // 🌀 kıvırcık / kabarık: tepe çevresinde bukleler (ana dolgunun altında kalır, kenardan taşar)
    if (tx >= 2) for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI; ell(g, Math.cos(a) * (R + vol * .3), cy - 4 + Math.sin(a) * (14.8 + vol * .5), 1.3 + tx * .3, 1.2 + tx * .25, i % 2 ? L.hair : shade(L.hair, -.14)); }
    const gr = g.createLinearGradient(0, cy - 19, 0, cy + 12); gr.addColorStop(0, shade(L.hair, .1)); gr.addColorStop(.5, L.hair); gr.addColorStop(1, shade(L.hair, -.2));
    // 🎐 kyo: kökten uca koyudan açığa geçiş
    const kg = L.kyo && g.createLinearGradient(0, cy - 19, 0, cy + 4); if (kg) { kg.addColorStop(0, shade(L.hair, -.12)); kg.addColorStop(.55, L.hair); kg.addColorStop(1, shade(L.hair, .2)); }
    g.beginPath(); cat(g, P, true); g.closePath(); g.fillStyle = kg || (L.an ? L.hair : gr); g.fill();
    const part = hx(hf === 'side' ? [4.5, cy - 13.4] : hf === 'swept' ? [-4.5, cy - 13.4] : [0, cy - 13.6]);
    if (L.an) {
      // 🎌 cel saç: alt kısım tek gölge tonu (dalgalı sınır), tepede kesik ışık halkası, birkaç koyu tutam çizgisi, kontür
      g.save(); g.beginPath(); cat(g, P, true); g.closePath(); g.clip();
      g.fillStyle = L.kyo ? alpha(shade(L.hair, -.22), .55) : shade(L.hair, -.2); g.beginPath(); g.moveTo(-R - 6, cy - 3.2); for (let i = 1; i <= 8; i++) { const x = -R - 6 + i * (R * 2 + 12) / 8; g.quadraticCurveTo(x - (R * 2 + 12) / 16, cy - 4.8 + (i % 2) * 2.4, x, cy - 3.2); } g.lineTo(R + 6, cy + 30); g.lineTo(-R - 6, cy + 30); g.closePath(); g.fill();
      // 🎐 v1336 kyo: stüdyo "melek halkası" — saydam gri yay yerine opak, doygun açık saç renginde dolu bant; üst kenar kafa kavsini izler,
      // alt kenar aşağı sivri zikzak (tel demetleri), uçlar incelir; ışık sol üstten → sol parça en büyük; ortasında daha açık ince çekirdek
      if (L.kyo && LOD < 2) {
        const hl = vivid(L.hair, 1.05, L.lightHair ? .14 : .22), core = vivid(L.hair, 1, L.lightHair ? .26 : .38), ex0 = -1.2, ey0 = cy - 4, rx = r * .84, ry = 10.8;
        const P2 = (a, k) => [ex0 + Math.cos(a) * rx * k, ey0 + Math.sin(a) * ry * k];
        const band = (a0, a1, th, n, col, zig) => { const T = [], B = [];
          for (let i = 0; i <= n * 2; i++) { const u = i / (n * 2), a = Math.PI * (a0 + (a1 - a0) * u), env = Math.pow(Math.sin(u * Math.PI), .5);
            T.push(P2(a, 1 + th * .25 * env)); B.push(P2(a, 1 - th * env * (zig ? (i % 2 ? 1 + ((i * 5) % 3) * .5 : .25) : .5))); }
          g.fillStyle = col; g.beginPath(); g.moveTo(...T[0]); T.forEach(p => g.lineTo(...p)); for (let i = B.length - 1; i >= 0; i--) g.lineTo(...B[i]); g.closePath(); g.fill(); };
        for (const [a0, a1, th, n] of [[1.14, 1.37, .2, 3], [1.41, 1.6, .17, 3], [1.64, 1.76, .13, 2]]) { band(a0, a1, th, n, hl, 1); if (!LOD) band(a0 + .04, a1 - .04, th * .3, 6, core, 0); }
      } else {
      g.strokeStyle = alpha(shade(L.hair, L.lightHair ? .55 : .5), L.lightHair ? .9 : .75); g.lineWidth = 1.5; g.lineCap = 'round';
      for (const [a0, a1] of [[1.18, 1.32], [1.38, 1.56], [1.62, 1.74]]) { g.beginPath(); g.ellipse(-.5, cy - 4, r * .82, 10.6, 0, Math.PI * a0, Math.PI * a1); g.stroke(); }
      // ışık halkasının alt kenarı tırtıklı: aşağı sarkan farklı boyda kısa parlak çizgiler (referanstaki parlak tel demetleri)
      if (!LOD) { g.lineWidth = .55; for (let i = 0; i < 20; i++) { if (i % 5 === 4) continue; const a = Math.PI * (1.18 + i / 19 * .56), x = -.5 + Math.cos(a) * r * .82, y = cy - 4 + Math.sin(a) * 10.6, l = .9 + ((i * 7) % 5) * .5; line(g, x, y, x + Math.cos(a) * .25, y + l); } }
      }
      g.lineCap = 'butt'; g.strokeStyle = alpha(shade(L.hair, -.45), .55); g.lineWidth = .35;
      const ns = LOD ? 0 : L.det ? 24 : L.kyo ? 13 : 6; if (L.kyo) g.lineWidth = L.det ? .16 : .22;
      for (let i = 0; i < ns; i++) { const u = i / (ns - 1), ang = Math.PI * (1.08 + u * .84), ex = Math.cos(ang) * (R + 2), ey = cy - 2 + (1 - Math.abs(Math.cos(ang))) * 2; g.beginPath(); g.moveTo(part[0], part[1]); g.quadraticCurveTo(part[0] + ex * .55, cy - 15.5, ex, ey + (long ? 8 : 2)); g.stroke(); }
      // 🔬 det: koyu tellerin arasında açık ince teller (saç dokusu)
      if (L.det && !LOD) { g.strokeStyle = alpha(vivid(L.hair, 1, .3), .35); g.lineWidth = .14;
        for (let i = 0; i < 12; i++) { const u = (i + .5) / 12, ang = Math.PI * (1.1 + u * .8), ex = Math.cos(ang) * (R + 2), ey = cy - 2 + (1 - Math.abs(Math.cos(ang))) * 2; g.beginPath(); g.moveTo(part[0] + ex * .08, part[1] + 1); g.quadraticCurveTo(part[0] + ex * .6, cy - 14.5, ex * .96, ey + (long ? 6 : 1)); g.stroke(); }
        // tutam uçlarında iç gölge (saç çizgisi boyunca koyu yumuşak kenar) → katman hissi
        g.strokeStyle = alpha(shade(L.hair, -.4), .3); g.lineWidth = 1.4; g.lineJoin = 'round'; g.beginPath(); cat(g, line_.map(hx), false); g.stroke(); g.lineJoin = 'miter'; }
      g.restore();
      g.strokeStyle = shade(L.hair, -.5); g.lineWidth = .55; g.beginPath(); cat(g, P, true); g.closePath(); g.stroke();
      // 🎐 kyo: tepeden taşan birkaç ince uçuşan tel
      if (L.kyo && !LOD) { g.strokeStyle = alpha(shade(L.hair, -.3), .7); g.lineWidth = .18; g.lineCap = 'round';
        for (const [a, l, b] of [[1.22, 3.2, .7], [1.4, 2.4, -.5], [1.63, 2.8, .6], [1.8, 2.2, -.4]]) { const x = Math.cos(Math.PI * a) * (R + vol * .4 + HV * .8), y = cy - 4 + Math.sin(Math.PI * a) * (14.6 + vol * .5 + HV);
          g.beginPath(); g.moveTo(x, y + .6); g.quadraticCurveTo(x + Math.cos(Math.PI * a) * l * .7 + b, y + Math.sin(Math.PI * a) * l * .7, x + Math.cos(Math.PI * a) * l + b * 1.6, y + Math.sin(Math.PI * a) * l + .8); g.stroke(); }
        g.lineCap = 'butt'; }
      // 🌱 ahoge: tepede yukarı kıvrılan tek tutam (hafif sallanır)
      if (L.aho && LOD < 2) { const tx0 = part[0] + 1, ty0 = cy - 18.2 - vol * .6 - HV * 1.2, sw = Math.sin(TT * 1.8) * .6;
        g.fillStyle = L.hair; g.strokeStyle = shade(L.hair, -.5); g.lineWidth = .5; g.beginPath(); g.moveTo(tx0 - 1.1, ty0 + 1.2);
        g.bezierCurveTo(tx0 - 2.2, ty0 - 5, tx0 + 5 + sw, ty0 - 10.5, tx0 + 7.3 + sw, ty0 - 6.4); g.bezierCurveTo(tx0 + 3.6 + sw, ty0 - 7.6, tx0, ty0 - 3.6, tx0 + 1.1, ty0 + 1.2); g.closePath(); g.fill(); g.stroke(); }
      return P;
    }
    // tutamlar: ayrımdan saç çizgisine akan ince çizgiler (koyu + açık); dalgalıda kıvrımlı
    g.save(); g.beginPath(); cat(g, P, true); g.closePath(); g.clip();
    for (let i = 0; i < (LOD ? 0 : 16); i++) {
      const u = i / 15, ang = Math.PI * (1.05 + u * .9), ex = Math.cos(ang) * (R + 2), ey = cy - 2 + Math.abs(Math.sin(ang)) * -1 + (1 - Math.abs(Math.cos(ang))) * 2;
      g.strokeStyle = i % 3 ? alpha(shade(L.hair, -.3), .35) : alpha(shade(L.hair, .35), .3); g.lineWidth = i % 3 ? .35 : .5;
      g.beginPath(); g.moveTo(part[0], part[1]);
      if (tx) g.bezierCurveTo(part[0] + ex * .3 + tx * .8, cy - 17, part[0] + ex * .7 - tx * .8, cy - 12 + (u - .5) * 2, ex, ey + (long ? 8 : 2));
      else g.quadraticCurveTo(part[0] + ex * .55, cy - 16 + (u - .5) * 2, ex, ey + (long ? 8 : 2));
      g.stroke();
    }
    soft(g, -4, cy - 13, 6, 2.2, shade(L.hair, .45), .35);
    g.restore();
    return P;
  }
  /* 🌈 saç boyası katmanı (bölge önceden kırpılmış olmalı): y0–y1 saçın boyu, x0–x1 genişliği · 💧 ıslak saçta parlak şeritler */
  function dyeOv(g, L, x0, y0, x1, y1, part) {
    const d = L.dye; if (!d || LOD > 1) return;
    if (d.k === 'Ombre') { const gr = g.createLinearGradient(0, y0 + (y1 - y0) * .45, 0, y1); gr.addColorStop(0, alpha(d.c, 0)); gr.addColorStop(.55, alpha(d.c, .75)); gr.addColorStop(1, alpha(d.c, .95)); g.fillStyle = gr; g.fillRect(x0 - 2, y0, x1 - x0 + 4, y1 - y0 + 4); }
    else if (d.k === 'Two-tone') { g.fillStyle = alpha(d.c, .85); g.fillRect((x0 + x1) / 2, y0 - 2, x1 - x0, y1 - y0 + 6); }
    else if (d.k === 'Peekaboo' && part !== 'front' && looseHs(L.hs)) { g.fillStyle = alpha(d.c, .85); g.fillRect(x0 - 2, y0 + (y1 - y0) * .5, x1 - x0 + 4, y1 - y0); }
    else if (d.k === 'Streaks') { g.strokeStyle = alpha(d.c, .85); g.lineWidth = 1.3; g.lineCap = 'round'; for (const u of part === 'front' ? [.3, .78] : [.18, .42, .66, .86]) { const x = x0 + (x1 - x0) * u; g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + 1.5, (y0 + y1) / 2, x - .5, y1); g.stroke(); } g.lineCap = 'butt'; }
  }
  function wetOv(g, L, x0, y0, x1, y1) {
    if (L.hs !== 'Wet Slicked' || LOD > 1) return;
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = .45; g.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const x = x0 + (x1 - x0) * (i + .5) / 7; g.beginPath(); g.moveTo(x, y0 + 1); g.quadraticCurveTo(x + (i - 3) * .6, (y0 + y1) / 2, x + (i - 3) * .9, y1); g.stroke(); }
    g.lineCap = 'butt'; soft(g, (x0 + x1) / 2 - 3, y0 + (y1 - y0) * .25, (x1 - x0) * .25, 2.4, '#ffffff', .4);
  }
  // 🙂 baş: alın geniş, elmacıktan çeneye incelir; F (Face Shape + Chin): elmacık / alın / çene hattı genişliği, çene boyu, çene ucu düzlüğü
  // yw: ¾ dönüşte çene ve alt yüz döndüğü yana kayar (üst kafa yerinde)
  function headPath(g, cy, r, F, yw = 0) {
    F = F || { cw: 1, fw: 1, jw: 1, cl: 0, cf: .6 };
    // 🎌 anime: yanaktan çeneye kesintisiz dışbükey hat (köşe ve düz çizgi yok), ucu yuvarlak küçük çene; Face Shape yanak dolgunluğu / çene ucu genişliği / boy
    if (F.an) {
      // v1256: çene 1.2 kısa, yanak alt kısmı dolgun, çene ucu daha geniş yuvarlak (referans: yüz kısa, yanak → çene yumuşak geçiş)
      // v1283: çene 1.4 daha kısa, alt yanak / çene hattı daha geniş (yumurta gibi uzun oval yerine yumuşak kalp / yuvarlak)
      // v1305: v1297 büyütmesi geri alındı (kare kafa); çene ucu genişliği sınırlı
      const R = r * F.cw, j = Math.min(F.jw, 1.08), cb = cy + r + .5 + .54 + (F.cl - .9), tw = .7 + Math.min(F.cf, 2) * .25, mp = (x, y) => [x + yw * r * .42 * Math.pow(clamp((y - cy) / (cb - cy), 0, 1), 1.5), y];
      const B = (a, b, c) => { const p = [mp(...a), mp(...b), mp(...c)]; g.bezierCurveTo(p[0][0], p[0][1], p[1][0], p[1][1], p[2][0], p[2][1]); };
      g.beginPath(); g.moveTo(0, cy - r - .5);
      B([R * .62 * F.fw, cy - r - .5], [R * F.fw + .3, cy - r * .55], [R + .2, cy + 1]);
      // 🎐 kyo: elmacık kemiğinden çeneye daha dik iniş, daha dar sivri çene (stüdyo model sayfası: yanak göz hizasında en geniş)
      const ck = F.ky ? .83 : .9, cj = F.ky ? .4 : .46, tc = F.ky ? tw * .7 : tw, c2 = F.ky ? .25 : .28, c3 = F.ky ? .55 : .7;
      B([R + .1, cy + 5.6], [R * (ck + j * .06), cy + 10], [R * cj * j + tc, cb - 2.2]);
      B([R * c2 * j + tc, cb - .8], [tc + c3, cb - .05], [0, cb]);
      B([-tc - c3, cb - .05], [-R * c2 * j - tc, cb - .8], [-R * cj * j - tc, cb - 2.2]);
      B([-R * (ck + j * .06), cy + 10], [-R - .1, cy + 5.6], [-R - .2, cy + 1]);
      B([-R * F.fw - .3, cy - r * .55], [-R * .62 * F.fw, cy - r - .5], [0, cy - r - .5]); g.closePath();
      return;
    }
    const R = r * F.cw, ft = F.fw, j = F.jw, cb = cy + r + 1.6 + F.cl, cf = F.cf;
    const mp = (x, y) => [x + yw * r * .42 * Math.pow(clamp((y - cy) / (cb - cy), 0, 1), 1.5), y];
    const B = (a, b, c) => { const p = [mp(...a), mp(...b), mp(...c)]; g.bezierCurveTo(p[0][0], p[0][1], p[1][0], p[1][1], p[2][0], p[2][1]); };
    g.beginPath(); g.moveTo(0, cy - r - .5);
    B([R * .62 * ft, cy - r - .5], [R * ft + .3, cy - r * .55], [R + .2, cy + 1]);
    B([R * (.96 + j * .04) - .2, cy + r * .58], [r * .58 * j, cy + r * .93 + F.cl * .6], [cf, cb]);
    g.lineTo(...mp(-cf, cb));
    B([-r * .58 * j, cy + r * .93 + F.cl * .6], [-R * (.96 + j * .04) + .2, cy + r * .58], [-R - .2, cy + 1]);
    B([-R * ft - .3, cy - r * .55], [-R * .62 * ft, cy - r - .5], [0, cy - r - .5]); g.closePath();
  }
  // 🙂 yüz: Loomis oranları (kaş / burun altı / çene üçte bir, göz başın ortasında, göz arası bir göz), sert çizgi yerine ışık-gölge
  // eye: [bakış x, bakış y, kapalı] · E: ifade (exprOf) · yw: ¾ dönüş (−1…1; yüz küre üstünde döner: uzak göz daralır, burun en çok kayar)
  // döner: { PX, at } (gözlük gibi sonradan çizilenler aynı izdüşümü kullanır)
  function face(g, L, cy, r, t, E, eye, yw = 0) {
    E = E || EX0;
    const sk = L.skin, skD = shade(sk, -.28), skL = shade(sk, .22), lid = mix(sk, '#2a1a16', .78), bk = ((t + L.seed) % 4.2) < .13, [gx, gy] = eye;
    const FC = L.face || { cw: 1, cl: 0 }, ES = L.es || EYES.Almond, NS = L.ns || NOSE.Straight, CK = L.ck || [1, 0, 1], BW = L.bw || BROW.Natural, T = L.T, cw = FC.cw;
    const Rr = r * cw + 1, sy = Math.sin(yw), cyw = Math.cos(yw), zk = .55;
    const PX = (x, dz = 0) => yw ? x * cyw + (Math.sqrt(Math.max(0, Rr * Rr - x * x)) * zk + dz) * sy : x;
    const S = (x, y, rx, ry, col, a) => soft(g, PX(x), y, rx, ry, col, a);
    // fx: baş HX ile daraltıldığı için göz / ağız kendi merkezinde geri genişler (oranları bozulmasın)
    const at = (x, dz, fn, fx = 1) => { if (!yw && fx === 1) return fn(); const k = yw ? cyw - zk * x / Math.sqrt(Math.max(1, Rr * Rr - x * x)) * sy : 1; g.save(); g.translate(PX(x, dz), 0); g.scale(clamp(k, .3, 1.2) * fx, 1); g.translate(-x, 0); fn(); g.restore(); };
    const cb = cy + r + 1.6 + (FC.cl || 0);
    // ışık sol üstten: şakak, göz çukuru, elmacık altı (Cheekbones), alt dudak altı gölgeleri; alın, elmacık, çene ışıkları
    S(13.2 * cw, cy - 1, 5, 9, skD, .38); S(-13.2 * cw, cy - 1, 4.5, 9, skD, .22);
    S(-6.3, cy + .6, 5.2, 3.4, skD, .2); S(6.3, cy + .6, 5.2, 3.4, skD, .26);
    S(-10.6 * cw, cy + 9.4, 3.2, 5, skD, .24 * CK[0]); S(10.6 * cw, cy + 9.4, 3.2, 5, skD, .32 * CK[0]);
    S(0, cy + 13.4 + E.op * 1.6, 3.4, 1.1, skD, .26);
    S(-2, cy - 8, 6.5, 3.6, skL, .4);
    const chy = cy + 4.6 + CK[1] - Math.max(0, E.sm) * .7;
    S(-8.4, chy, 3.6 * CK[2], 2 * CK[2], skL, .3); S(8.4, chy, 3.6 * CK[2], 2 * CK[2], skL, .16);
    S(0, cb - 2.3, 2.6, 1.3, skL, .32);
    if (FC.cleft) S(0, cb - 1.7, .4, 1.1, skD, .5);
    // 😊 allık: makyaja göre; utanınca / ısınınca koyulaşır, burun üstüne yayılır; gülünce elmacıkla yükselir
    const bl = (L.mk === 'h' ? .26 : L.mk === 'l' ? .16 : .07) + E.bl * .32, by = cy + 6.6 - Math.max(0, E.sm) * .5;
    S(-8.8, by, 4.2 * CK[2], 2.8 * CK[2], '#d8566e', bl); S(8.8, by, 4.2 * CK[2], 2.8 * CK[2], '#d8566e', bl);
    if (E.bl > .35) S(0, cy + 4.4, 3.4, 1.3, '#d8566e', E.bl * .2);
    for (const sd of [-1, 1]) at(sd * 6.2, 0, () => {
      // 👁️ Eye Shape: genişlik / yükseklik / dış köşe eğimi; ifade: lid üst kapağı indirir (− iri açar), sq alt kapağı kaldırır, wk sol gözü kapatır
      const ex = sd * 6.2, ey = cy + 1.4, w = ES.w, sq = clamp(E.sq + Math.max(0, E.sm - .6) * .5, 0, 1), wide = Math.max(0, -E.lid);
      const hu = ES.hh * clamp(1 - E.lid * .85, .05, 1.35), hl = ES.hh * (.85 - sq * .45 + wide * .25), tl = ES.tl, oy = ey + tl, inn = ex - sd * w, out = ex + sd * w;
      const shut = eye[2] || bk || (E.wk && sd === -1) || E.lid > .93;
      const up = () => { g.moveTo(inn, ey + .3); g.bezierCurveTo(inn + sd * 1.1, ey - hu * 1.05, out - sd * 1.9, ey - hu * 1.25 + tl * .4, out, oy); };
      const lo = () => g.bezierCurveTo(out - sd * 1.1, ey + hl + tl * .3, inn + sd * 1.4, ey + hl, inn, ey + .3);
      if (L.mk === 'h' || L.style === 'Goth') soft(g, ex + sd * .4, ey - 1.9, 4.2, 2, L.style === 'Goth' ? '#3a2448' : '#8a5a9e', .4);
      soft(g, ex, ey - 2.4, 3.8, 1.2, skD, ES.mono ? .14 : .28);
      if (ES.cr) { g.globalAlpha = .4; g.strokeStyle = skD; g.lineWidth = .4; g.beginPath(); g.moveTo(inn + sd * .6, ey - 1.9 - wide); g.quadraticCurveTo(ex + sd * .3, ey - 3.9 - wide, out - sd * .1, oy - 1.65); g.stroke(); g.globalAlpha = 1; }
      if (shut) {
        // kapalı göz: gülerken / göz kırparken yukarı kavisli (^), uykuda aşağı
        const hap = E.sm > .5;
        g.strokeStyle = lid; g.lineWidth = .55; g.beginPath(); g.moveTo(inn, ey + .3); g.quadraticCurveTo(ex, hap ? ey - .9 : ey + 1.3, out, oy + .25); g.stroke();
        if (!L.male) { g.lineWidth = .25; for (let i = 0; i < 5; i++) { const x = ex + sd * (-1.6 + i * .95), y0 = hap ? ey - .2 - (2 - Math.abs(i - 2)) * .14 : ey + .85 - Math.abs(i - 2) * .12; line(g, x, y0, x + sd * .35, y0 + .85); } }
      } else {
        // göz akı (köşelerde gölgeli), iris üstü kapakla örtülü, iris dokusu, limbal halka, iki ışık noktası, iç köşede pembe et
        g.save(); g.beginPath(); up(); lo(); g.clip();
        const sc = g.createRadialGradient(ex, ey + .2, .4, ex, ey + .2, w * 1.1); sc.addColorStop(0, '#f3eeea'); sc.addColorStop(.7, '#e9e1dc'); sc.addColorStop(1, '#c9b8b2');
        g.fillStyle = sc; g.fillRect(ex - w - 1, ey - hu * 1.3 - 1, w * 2 + 2, hu * 1.3 + hl + 2);
        const ix = ex + gx * .8, iy = ey + .2 + gy * .6, ir = 1.48, ig = g.createRadialGradient(ix - .2, iy - .2, .1, ix, iy, ir);
        ig.addColorStop(0, shade(L.eye, .45)); ig.addColorStop(.45, shade(L.eye, .1)); ig.addColorStop(.85, L.eye); ig.addColorStop(1, shade(L.eye, -.55));
        g.fillStyle = ig; g.beginPath(); g.arc(ix, iy, ir, 0, Math.PI * 2); g.fill();
        g.lineWidth = .09; for (let i = 0; i < (LOD ? 0 : 16); i++) { const a = i / 16 * Math.PI * 2 + L.seed; g.strokeStyle = i % 2 ? alpha(shade(L.eye, .5), .35) : alpha(shade(L.eye, -.5), .35); line(g, ix + Math.cos(a) * .72, iy + Math.sin(a) * .72, ix + Math.cos(a) * 1.5, iy + Math.sin(a) * 1.5); }
        const pr = .64 + E.bl * .12; ell(g, ix, iy, pr, pr, '#0b0707');
        soft(g, ex, ey - hu * .8, w * 1.1, .9, '#000', .2);
        ell(g, ix - .55, iy - .6, .38, .38, 'rgba(255,255,255,.95)'); ell(g, ix + .5, iy + .5, .17, .17, 'rgba(255,255,255,.6)');
        if (E.tr > .3) ell(g, ix + .2, iy + 1, .5, .22, 'rgba(255,255,255,.55)');
        g.restore();
        ell(g, inn + sd * (ES.mono ? .6 : .45), ey + .35, ES.mono ? .3 : .42, ES.mono ? .35 : .5, '#d79a96');
        g.strokeStyle = lid; g.lineWidth = L.lash ? .8 : L.male ? .45 : .55; g.beginPath(); up(); g.stroke();
        g.globalAlpha = .35; g.strokeStyle = skD; g.lineWidth = .35; g.beginPath(); g.moveTo(out, oy); lo(); g.stroke(); g.globalAlpha = 1;
        // Hooded / Monolid: üst kapak katlantısı kapak çizgisinin üstüne ten rengiyle iner
        if (ES.hood) soft(g, ex + sd * .7, ey - hu * 1.05 - .5, w * .95, .85, sk, .8 * ES.hood);
        if (!L.male) {
          // kirpik: iç köşede kısa ve seyrek, dış köşede uzun; ince ve yarı saydam
          const n = L.lash ? 14 : 10, ln = L.lash ? 1.25 : .8;
          g.strokeStyle = alpha(lid, .75); g.lineWidth = L.lash ? .2 : .14;
          for (let i = 2; i < n; i++) {
            const u = i / n, x = inn + sd * (u * w * 2), y = ey + .3 - Math.sin(u * Math.PI) * hu * 1.05 + u * tl, l = ln * (.25 + u * u * .9);
            g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + sd * l * .25, y - l * .8, x + sd * l * .7, y - l * .95); g.stroke();
          }
          if (L.lash) g.globalAlpha = .18, g.lineWidth = .14; else g.globalAlpha = 0; for (let i = 2; i < 6 && L.lash; i++) { const x = inn + sd * (i / 6 * w * 2); line(g, x, ey + hl * .96, x + sd * .2, ey + hl * .96 + .5); } g.globalAlpha = 1;
          if (L.mk === 'h' || L.style === 'Goth') { g.strokeStyle = '#140c0c'; g.lineWidth = .45; line(g, out, oy, out + sd * 1.2, oy - .65); }
        }
      }
      // 💧 gözyaşı: alt kapakta ıslak çizgi, yanaktan süzülen damla
      if (E.tr > .05) {
        g.strokeStyle = `rgba(215,235,255,${(.55 * E.tr).toFixed(2)})`; g.lineWidth = .3; g.beginPath(); g.moveTo(out, oy); lo(); g.stroke();
        if (sd === 1 || E.tr > .6) { const x0 = ex + sd * 1.2, y0 = ey + hl + .4, l = 3 + E.tr * 5; g.strokeStyle = `rgba(200,228,255,${(.5 * E.tr).toFixed(2)})`; g.lineWidth = .55; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + sd * .9, y0 + l * .5, x0 + sd * .5, y0 + l); g.stroke(); ell(g, x0 + sd * .5, y0 + l + .3, .45, .6, `rgba(220,240,255,${(.7 * E.tr).toFixed(2)})`); }
      }
      // 🤨 kaş (Brows: kalınlık / kemer): yumuşak taban + kıl kıl çizgiler; ifade: br kaldırır, bi iç ucu (üzgün ↑ / kızgın ↓), yarım gülüşte sağ kaş kalkar
      const bc = shade(L.hair, L.lightHair ? -.42 : -.05), th = L.male ? Math.max(1.25, BW[0]) : BW[0], arch = BW[1];
      const wk = E.wk && sd === -1, dIn = -E.br * 1.2 - E.bi * 1.1 + (wk ? .5 : 0), dAr = -E.br * 1.3 - E.bi * .3 - (sd === 1 ? E.sk * .6 : 0) + (wk ? .6 : 0), dTl = -E.br + E.bi * .5;
      const inY = ey - 3.4 + dIn, ar = ey - 5.2 + dAr - arch * .9, tlY = ey - 4.1 + dTl + arch * .4;
      const bg = g.createLinearGradient(ex - sd * 3.9, 0, ex + sd * 4.4, 0); bg.addColorStop(0, alpha(bc, .25)); bg.addColorStop(.35, alpha(bc, .8)); bg.addColorStop(1, alpha(bc, .55));
      g.fillStyle = bg; g.beginPath();
      g.moveTo(ex - sd * 3.9, inY); g.quadraticCurveTo(ex + sd * 1, ar, ex + sd * 4.4, tlY);
      g.quadraticCurveTo(ex + sd * 1.3, ar - .3 - th * .75, ex - sd * 3.8, inY - th * 1.2); g.closePath(); g.fill();
      g.strokeStyle = alpha(shade(bc, -.15), .45); g.lineWidth = .13;
      const nh = LOD ? 0 : Math.round(16 + th * 12);
      for (let i = 0; i < nh; i++) {
        const u = i / (nh - 1), x = ex - sd * 3.8 + sd * u * 8.1, yb = (1 - u) * (1 - u) * inY + 2 * u * (1 - u) * (ar - th * .5) + u * u * tlY - .1 + ((i * 7) % 3) * .12, a0 = u < .2 ? 1.2 : .45 + (1 - u) * .4, l = th * (u < .2 ? .7 : .9);
        line(g, x, yb, x + sd * Math.cos(a0) * l, yb - Math.sin(a0) * l);
      }
    }, FE);
    // 👃 burun (Nose: kanat genişliği, uç, kalkık, kemer): çizgi yok; sırtın gölge tarafı, uç altı gölgesi, kanat kıvrımları ve delikler; ¾'te en çok kayan yer
    at(0, 3, () => {
      const [nw, tip, upn, hump] = NS, ny = upn ? -.5 : hump ? .25 : 0;
      soft(g, 1.9, cy + 3.8, 1.3, 4.2, skD, .3); soft(g, -.5, cy + 2.6, 1, 3.6, skL, .38);
      if (hump) { soft(g, -.4, cy + 1.6, 1.1, 1.3, skL, .35); soft(g, 1.3, cy + 2, 1, 1.4, skD, .3); }
      soft(g, -.3, cy + 6.2 + ny, 1.5 * tip, 1.1 * tip, skL, .45);
      soft(g, 1.6, cy + 2.4, .9, 3.6, skD, .32); soft(g, 0, cy + 7.6 + ny, 2.3 * nw, .75, skD, .45); soft(g, 0, cy + 8.3 + ny * .5, 2.6 * nw, .9, skD, .32);
      soft(g, -1.9 * nw, cy + 6.6 + ny, 1.1 * nw, .9, skD, .4); soft(g, 1.9 * nw, cy + 6.6 + ny, 1.1 * nw, .9, skD, .5);
      if (yw) soft(g, Math.sign(yw) * 2.2 * nw, cy + 4, .9, 3.4, skD, Math.abs(yw) * .6);
      g.strokeStyle = alpha(skD, .3); g.lineWidth = .3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 1.6 * nw, cy + 5.4 + ny); g.quadraticCurveTo(s * 2.6 * nw, cy + 6.2 + ny, s * 1.9 * nw, cy + 7.3 + ny); g.stroke(); }
      const nc = alpha(mix(sk, '#2a1414', .55), .38), nh = .24 + upn * .12; ell(g, -1.05 * nw, cy + 7.25 + ny, .55 * nw, nh, nc); ell(g, 1.05 * nw, cy + 7.25 + ny, .55 * nw, nh, nc);
      if (T.has('Nose Piercing')) ell(g, 2.1 * nw, cy + 6.7 + ny, .4, .4, '#e8c35a');
      if (T.has('Septum Piercing')) { g.strokeStyle = '#c8c8c8'; g.lineWidth = .3; g.beginPath(); g.arc(0, cy + 7.75 + ny, .6, .2, Math.PI - .2); g.stroke(); }
    });
    // 💋 dudak (Lip Shape) + ifade: köşeler (sm, sk), açık ağız (op) diş / dil, büzme (po), "o" (oh); doğal renk tenle karışır, kontur yok
    at(0, 1, () => {
      const [lw0, up0, lo0, heart] = L.lip, po = E.po, oh = E.oh, op = Math.max(E.op, oh * .8), sm = E.sm;
      const lw = lw0 * .95 * (1 - oh * .38 - po * .14), up = up0 * (1 + po * .25), lo = lo0 * (1 + po * .3), my = cy + 10.6 - op * .3;
      const lc = L.lipC ? mix(L.lipC, sk, .12) : mix(sk, '#b4545e', .5);
      const yc = s => my - sm * .8 - (s > 0 ? E.sk * .9 : 0), yL = yc(-1), yR = yc(1);
      const gap = op * 2.4 + (sm > .55 && E.tth ? .5 : 0), cU = my + .35 + sm * 1.05 + E.sk * .25, cL = cU + gap * 2, dn = Math.max(0, sm) * .5 + gap;
      soft(g, -.45, cy + 8.9, .45, 1, skD, .25); soft(g, .45, cy + 8.9, .45, 1, skD, .25);
      if (gap > .05) {
        g.save(); g.beginPath(); g.moveTo(-lw * .9, yL); g.quadraticCurveTo(0, cU, lw * .9, yR); g.quadraticCurveTo(0, cL, -lw * .9, yL); g.closePath();
        g.fillStyle = '#3a1a1c'; g.fill(); g.clip();
        if (E.tth || sm > .55) { g.fillStyle = '#efe9e2'; g.beginPath(); g.moveTo(-lw, yL - .2); g.quadraticCurveTo(0, cU - .4, lw, yR - .2); g.lineTo(lw, yR + .3); g.quadraticCurveTo(0, cU + Math.min(1.4, gap * .8) * 2, -lw, yL + .3); g.closePath(); g.fill(); }
        if (op > .25) soft(g, 0, (cU + cL) / 2 + gap * .35, lw * .5, gap * .4 + .2, '#b8505e', .6);
        g.restore();
      }
      const lg = g.createLinearGradient(0, my + gap * .5, 0, my + dn + lo * 1.2); lg.addColorStop(0, shade(lc, -.08)); lg.addColorStop(.45, shade(lc, .06)); lg.addColorStop(1, shade(lc, -.14));
      g.fillStyle = lg; g.beginPath(); g.moveTo(-lw, yL); g.quadraticCurveTo(-lw * .55, my + lo * 1.2 + dn, 0, my + lo + dn); g.quadraticCurveTo(lw * .55, my + lo * 1.2 + dn, lw, yR);
      g.quadraticCurveTo(0, cL, -lw, yL); g.fill();
      g.fillStyle = shade(lc, -.18); g.beginPath(); g.moveTo(-lw, yL); g.bezierCurveTo(-lw * .6, my - up * .85, -lw * .25, my - up * 1.05, 0, my - up * (heart ? .45 : .78));
      g.bezierCurveTo(lw * .25, my - up * 1.05, lw * .6, my - up * .85, lw, yR); g.quadraticCurveTo(0, cU, -lw, yL); g.fill();
      if (gap <= .05) { g.strokeStyle = alpha(mix(lc, '#2a1012', .6), .75); g.lineWidth = .35; g.beginPath(); g.moveTo(-lw, yL); g.quadraticCurveTo(0, cU, lw, yR); g.stroke(); }
      soft(g, -lw - .2, yL, .7, .5, skD, .4); soft(g, lw + .2, yR, .7, .5, skD, .4);
      soft(g, -lw * .15, my + dn + lo * .5, lw * .35, Math.max(.3, lo * .2), '#ffffff', L.mk === 'h' || lo >= 2.2 || po ? .5 : .28);
      soft(g, 0, my - up - .5, 1.2, .35, skL, .4);
      if (E.tg) { const ty = my + lo * .6 + dn + .4; ell(g, 0, ty, lw * .45, 1.9, '#d9727e'); soft(g, -.5, ty - .3, lw * .25, .7, '#ffffff', .3); g.strokeStyle = 'rgba(140,40,60,.4)'; g.lineWidth = .2; line(g, 0, ty - 1.4, 0, ty + .9); }
      if (T.has('Dimples') && sm > .4) { soft(g, -lw - 1.3, yL - .2, .5, 1, skD, .5); soft(g, lw + 1.3, yR - .2, .5, 1, skD, .5); }
      if (T.has('Braces') && (sm > .4 || gap > .3)) { g.strokeStyle = '#b9bcc6'; g.lineWidth = .3; line(g, -lw * .5, (yL + cU) / 2 + .3, lw * .5, (yR + cU) / 2 + .3); }
      if (T.has('Lip Piercing')) ell(g, lw * .42, my + lo + .5, .3, .3, '#d0d0d0');
    }, FM);
    // ✨ izler
    if (T.has('Freckles')) { g.fillStyle = alpha(shade(sk, -.3), .5); [[-7, 4.2], [-5.6, 5.5], [-8.6, 5.2], [-6.6, 6.4], [-4.8, 4.6], [7, 4.2], [5.6, 5.5], [8.6, 5.2], [6.6, 6.4], [4.8, 4.6], [-1.4, 4.8], [1.4, 4.8], [-.4, 5.6]].forEach(([x, y], i) => { g.beginPath(); g.arc(PX(x, x * x < 4 ? 2 : 0), cy + y, .22 + (i % 3) * .06, 0, Math.PI * 2); g.fill(); }); }
    if (T.has('Beauty Mark')) ell(g, PX(5.4, .5), cy + 9.4, .4, .4, '#3a2420');
    return { PX, at };
  }
  // ⚡ küçük boy yüz (LOD 2, şehir): iki göz + ağız çizgisi; ¾ dönüşte kayar. döner: { PX, at } (gözlük için)
  function tinyFace(g, L, cy, E, eye, yw = 0) {
    E = E || EX0;
    const PX = x => x + yw * 5, at = (x, dz, fn) => { g.save(); g.translate(yw * 5, 0); fn(); g.restore(); };
    const shut = eye[2] || (E.sm > .9 && E.sq > .5), dark = L.an ? (L.lightHair ? '#4a2a22' : '#22161f') : '#2a1a16';
    for (const sd of [-1, 1]) { const x = PX(sd * 6.3), y = cy + (L.an ? 2.4 : 1.6);
      if (shut || (E.wk && sd === -1)) { g.strokeStyle = dark; g.lineWidth = 1; line(g, x - 2.4, y, x + 2.4, y); }
      else { ell(g, x, y, L.an ? 2.4 : 1.9, L.an ? 2.8 : 1.5, '#ffffff'); ell(g, x + (eye[0] || 0) * .6, y + .2, L.an ? 1.7 : 1.1, L.an ? 2.3 : 1.2, L.eye); g.strokeStyle = dark; g.lineWidth = .9; line(g, x - 2.6, y - (L.an ? 2.6 : 1.4), x + 2.6, y - (L.an ? 2.9 : 1.6)); } }
    g.strokeStyle = L.lipC || shade(L.skin, -.4); g.lineWidth = .8; const my = cy + 11, sm = E.sm || 0;
    g.beginPath(); g.moveTo(PX(-2.4), my - sm * .8); g.quadraticCurveTo(PX(0), my + .4 + sm, PX(2.4), my - sm * .8); g.stroke();
    return { PX, at };
  }
  /* 🎌 anime yüz (FIG_STYLE 'anime'): iri parlak gözler (kalın üst kirpik çizgisi, dikey iris geçişi, iki ışık noktası, göz akında kapak gölgesi),
   * ince kaşlar, tek çizgi burun, küçük ağız (açıkken koyu iç + dil / diş), taramalı yanak kızarması. Eye Shape / Brows / Lip Shape / ifadeler / ¾ dönüş aynı. döner: { PX, at } */
  function animeFace(g, L, cy, r, t, E, eye, yw = 0) {
    E = E || EX0;
    const sk = L.skin, T = L.T, ES = L.es || EYES.Almond, BW = L.bw || BROW.Natural, FC = L.face || { cw: 1, cl: 0 }, NS = L.ns || NOSE.Straight, FV = L.fv || FV0, ax = AEX + FV.ex;
    // 😉 göz kırpma kare kare (stüdyo: açık → yarı → kapalı → yarı → açık), interpolasyon yok
    const bp = (t + L.seed) % 4.2, bk = bp >= .035 && bp < .1, bh = bp < .13 && !bk, [gx, gy] = eye;
    const ink = mix(sk, '#3a1626', .78), dark = L.lightHair ? '#4a2a22' : '#22161f';
    const Rr = r * FC.cw + 1, sy = Math.sin(yw), cyw = Math.cos(yw), zk = .55;
    const PX = (x, dz = 0) => yw ? x * cyw + (Math.sqrt(Math.max(0, Rr * Rr - x * x)) * zk + dz) * sy : x;
    const at = (x, dz, fn, fx = 1) => { if (!yw && fx === 1) return fn(); const k = yw ? cyw - zk * x / Math.sqrt(Math.max(1, Rr * Rr - x * x)) * sy : 1; g.save(); g.translate(PX(x, dz), 0); g.scale(clamp(k, .3, 1.2) * fx, 1); g.translate(-x, 0); fn(); g.restore(); };
    // 😊 yanak: pembe leke; utanınca / makyajda çapraz çizgiler
    const bl = (L.mk === 'h' ? .34 : L.mk === 'n' ? .14 : .24) + E.bl * .35 + (L.kyo ? .06 : 0);
    for (const sd of [-1, 1]) {
      const x = PX(sd * 9.3), y = cy + 7 - Math.max(0, E.sm) * .4; soft(g, x, y, 3.8, 2, '#ff5f86', bl);
      // referanstaki gibi kadınlarda hep ince çapraz tarama (hafif); utanınca / ağır makyajda belirginleşir
      if ((!L.male && !LOD) || E.bl > .3 || L.mk === 'h') { g.strokeStyle = `rgba(225,70,105,${Math.min(.75, .16 + E.bl * .45 + (L.mk === 'h' ? .14 : 0)).toFixed(2)})`; g.lineWidth = .24; for (let i = -1.5; i <= 1.5; i++) line(g, x + i * 1.05 - .5, y + .75, x + i * 1.05 + .45, y - .75); }
    }
    // v1283: göz merkezi 6.6 → 7.5 (gözler arası ≈ bir göz genişliği; iç köşeler burun kemerine yapışıktı)
    for (const sd of [-1, 1]) at(sd * ax, 0, () => {
      // 👁️ göz: Eye Shape genişlik / yükseklik / dış köşe; lid üst kapağı indirir (− iri), sq alt kapağı kaldırır
      // v1297: Eye Shape farkları büyütüldü (genişlik ×2, yükseklik ×1.6, eğim ×2) + FV karaktere özel ince ayar
      // 🎐 v1335 kyo: göz daha uzun / dar (stüdyo kadın gözü ≈ boy = en), kaş kırpmada inmez (top0)
      const ex = sd * ax, ey = cy + 1.4 + FV.ey, w = (L.kyo ? 3.85 : 4.2) * (1 + (ES.w / 3.3 - 1) * 2) * FV.es, H = clamp((L.kyo ? 7.1 : 5.6) * (1 + (ES.hh / 1.62 - 1) * 1.6) * FV.eh, 3.6, L.kyo ? 8.8 : 7.2), tl = ES.tl * 2 + FV.et, sq = clamp(E.sq + Math.max(0, E.sm - .6) * .5, 0, 1);
      const lid = bh ? Math.max(E.lid, .72) : E.lid, top0 = ey - H * .62 * clamp(1 - E.lid * .75, .08, 1.3);
      const top = ey - H * .62 * clamp(1 - lid * .75, .08, 1.3), bot = ey + H * .38 * (1 - sq * .6), inn = [ex - sd * w, ey + .2], out = [ex + sd * w, ey - .5 + tl];
      const shut = eye[2] || bk || (E.wk && sd === -1) || E.lid > .9 || (E.sm > .9 && sq > .5);
      const up = () => { g.moveTo(...inn); g.bezierCurveTo(inn[0] + sd * w * .25, top - .2, ex + sd * w * .55, top - .1, out[0], out[1]); };
      const lo = () => g.bezierCurveTo(ex + sd * w * .6, bot, ex - sd * w * .5, bot + .1, inn[0], inn[1]);
      if (shut) {
        // kapalı: gülerken ∩ (^^), uykuda / göz kırparken ‿; dış köşede kirpik
        const hap = E.sm > .4;
        g.strokeStyle = dark; g.lineWidth = .95; g.lineCap = 'round'; g.beginPath(); g.moveTo(...inn); g.quadraticCurveTo(ex, hap ? ey - 2.3 : ey + 1.4, out[0], out[1] + (hap ? .6 : 0));
        // 🎐 kyo: uçlara doğru incelen dolu hilal (fırça darbesi gibi)
        if (L.kyo) { g.quadraticCurveTo(ex, (hap ? ey - 2.3 : ey + 1.4) + 1.5, ...inn); g.fillStyle = dark; g.fill(); } else g.stroke();
        if (!L.male) { g.lineWidth = .4; line(g, out[0], out[1] + (hap ? .6 : 0), out[0] + sd * 1, out[1] + (hap ? .1 : -.4)); }
        g.lineCap = 'butt';
      } else {
        g.save(); g.beginPath(); up(); lo(); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.clip();
        ell(g, ex, top + .2, w * 1.1, 1.2, '#d6dcf4');
        // 🔬 det: göz akı köşelerde gölgeli (küre hissi)
        if (L.det && !LOD) { soft(g, inn[0] + sd * .7, inn[1], 1.5, 1.7, '#c4adc6', .7); soft(g, out[0] - sd * .7, out[1] + .4, 1.5, 1.9, '#b4b2d6', .65); }
        // iris kapaklardan taşar (üst / alt kapak keser): referanstaki gibi uzun oval, koyu dış halka
        const rx = w * .52, ry = H * .72, sur = E.oh > .5 && E.br > .5, ix = ex + gx * .7, iy = ey + .1 + gy * .5;
        const ig = g.createLinearGradient(0, iy - ry, 0, iy + ry);
        // 🎐 kyo: katmanlı iris (koyu üst bant → orta ton → parlak alt)
        if (L.kyo) [[0, -.78], [.28, -.4], [.55, 0], [.85, .5], [1, .75]].forEach(([p, f]) => ig.addColorStop(p, f ? shade(L.eye, f) : L.eye));
        else { ig.addColorStop(0, shade(L.eye, -.65)); ig.addColorStop(.42, L.eye); ig.addColorStop(1, shade(L.eye, .55)); }
        const iris = () => { g.beginPath(); g.ellipse(ix, iy, rx, ry, 0, 0, Math.PI * 2); };
        g.fillStyle = ig; iris(); g.fill();
        g.strokeStyle = shade(L.eye, -.72); g.lineWidth = .5; g.stroke();
        g.save(); iris(); g.clip();
        if (!LOD) {
          // iç halka + açık ışınlar (iris dokusu)
          g.strokeStyle = alpha(shade(L.eye, -.55), .5); g.lineWidth = .18; g.beginPath(); g.ellipse(ix, iy + ry * .05, rx * .64, ry * .64, 0, 0, Math.PI * 2); g.stroke();
          const nr = L.kyo ? 22 : 12; g.strokeStyle = alpha(shade(L.eye, .55), .32); g.lineWidth = L.kyo ? .1 : .14; for (let i = 0; i < nr; i++) { const a = i / nr * Math.PI * 2; line(g, ix + Math.cos(a) * rx * .3, iy + Math.sin(a) * ry * .3, ix + Math.cos(a) * rx * .9, iy + Math.sin(a) * ry * .9); }
        }
        // 🔬 det: iki tonlu ince iris lifleri + bebek çevresinde tırtıklı yaka + koyu dış (limbal) halka
        if (L.det && !LOD) { g.lineWidth = .1;
          for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2 + (i % 3) * .03, r0 = .36 + (i * 7 % 5) * .03, r1 = .7 + (i * 11 % 7) * .035;
            g.strokeStyle = i % 2 ? alpha(shade(L.eye, -.6), .55) : alpha(shade(L.eye, .7), .48); line(g, ix + Math.cos(a) * rx * r0, iy + Math.sin(a) * ry * r0, ix + Math.cos(a) * rx * r1, iy + Math.sin(a) * ry * r1); }
          g.strokeStyle = alpha(shade(L.eye, -.5), .78); g.lineWidth = .17; g.beginPath();
          for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2, k = i % 2 ? .4 : .48; g.lineTo(ix + Math.cos(a) * rx * k, iy + Math.sin(a) * ry * k); } g.closePath(); g.stroke();
          g.strokeStyle = alpha(shade(L.eye, -.85), .72); g.lineWidth = .45; g.beginPath(); g.ellipse(ix, iy, rx * .94, ry * .94, 0, 0, Math.PI * 2); g.stroke(); }
        // üst kapağın iris üstüne düşen gölgesi
        g.fillStyle = alpha(shade(L.eye, -.8), .42); g.beginPath(); g.ellipse(ix, top - .3, rx * 1.4, H * .42, 0, 0, Math.PI * 2); g.fill();
        g.restore();
        const pr = sur ? .5 : .85 + E.bl * .15; ell(g, ix, iy - .1, pr, pr * 1.45, shade(L.eye, -.8));
        if (L.kyo && !LOD) { g.strokeStyle = alpha(shade(L.eye, .35), .55); g.lineWidth = .16; g.beginPath(); g.ellipse(ix, iy - .1, pr * 1.65, pr * 2.3, 0, 0, Math.PI * 2); g.stroke(); }
        soft(g, ix, iy + ry * .5, rx * .75, ry * .32, shade(L.eye, .75), .6);
        // parlamalar: büyük (sol üst), küçük (sağ alt), ince yay yansıma
        // ✨ v1297 parlama biçimi karaktere göre (L.hi): klasik / çift iri nokta / yıldız / kalp / dikey oval
        const hx = ix - rx * .36, hy = iy - ry * .3, hi = LOD > 1 ? 0 : L.hi || 0;
        if (hi === 1) { ell(g, hx, hy, .85, .85, '#ffffff'); ell(g, ix + rx * .3, iy - ry * .42, .55, .55, '#ffffff'); }
        else if (hi === 2) { g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, q = i % 2 ? .32 : 1.25; g.lineTo(hx + Math.cos(a) * q, hy + Math.sin(a) * q); } g.closePath(); g.fill(); }
        else if (hi === 3) { const k = .95; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(hx, hy + k * .9); g.bezierCurveTo(hx - k * 1.3, hy, hx - k * .6, hy - k * 1, hx, hy - k * .35); g.bezierCurveTo(hx + k * .6, hy - k * 1, hx + k * 1.3, hy, hx, hy + k * .9); g.fill(); }
        else if (hi === 4) ell(g, hx, hy, .55, 1.25, '#ffffff');
        else ell(g, hx, hy, .9, .72, '#ffffff');
        ell(g, ix + rx * .4, iy + ry * .22, .38, .38, 'rgba(255,255,255,.9)');
        if (!LOD) { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .2; g.beginPath(); g.ellipse(ix, iy, rx * .78, ry * .78, 0, Math.PI * .2, Math.PI * .45); g.stroke(); }
        if (E.tr > .3) ell(g, ix + rx * .1, iy + ry * .5, rx * .6, .35, 'rgba(255,255,255,.7)');
        // 🎐 kyo: yanda renkli dikey yansıma + altta ikinci küçük ışık
        if (L.kyo && LOD < 2) { ell(g, ix + rx * .52, iy - ry * .12, .3, .8, alpha(shade(L.eye, .85), .9)); ell(g, ix - rx * .5, iy + ry * .38, .22, .22, 'rgba(255,255,255,.75)'); }
        // 🔬 det: kornea yansıması (sol üstte ince ışık yayı + minik pırıltılar)
        if (L.det && !LOD) { g.strokeStyle = 'rgba(255,255,255,.62)'; g.lineWidth = .18; g.beginPath(); g.ellipse(ix, iy, rx * .62, ry * .62, 0, Math.PI * 1.1, Math.PI * 1.42); g.stroke();
          ell(g, ix + rx * .12, iy - ry * .5, .12, .12, 'rgba(255,255,255,.8)'); ell(g, ix - rx * .2, iy + ry * .62, .1, .1, 'rgba(255,255,255,.6)'); }
        g.restore();
        // kalın üst kirpik çizgisi (dışa doğru kalınlaşır) + dış köşe kanadı + kadınlarda kirpik uçları
        // iç göz köşesi pembe
        ell(g, inn[0] + sd * .45, inn[1] + .05, .5, .32, alpha('#e8919c', .8));
        // kalın üst kirpik hattı: iç köşede ince, dışa doğru kalınlaşan dolu şerit; kadınlarda dış köşede dışarı-yukarı sivri kanat
        const c1 = [inn[0] + sd * w * .25, top - .2], c2 = [ex + sd * w * .55, top - .1], tk = L.male ? .75 : L.lash ? 1.9 : 1.55, U = [], D = [];
        for (let i = 0; i <= 12; i++) { const u = i / 12, v = 1 - u, p = [0, 1].map(k => v * v * v * inn[k] + 3 * v * v * u * c1[k] + 3 * v * u * u * c2[k] + u * u * u * out[k]); U.push([p[0], p[1] - (.3 + (tk - .3) * Math.pow(u, 1.3))]); D.push(p); }
        g.fillStyle = dark; g.beginPath(); g.moveTo(...D[0]); U.forEach(p => g.lineTo(...p));
        // 🪶 v1297 kirpik stili (L.lsh 2): uzun dış kanat
        const wg = (L.lash ? 1.9 : 1.5) * (L.lsh === 2 ? 1.5 : 1) * (L.kyo ? .7 : 1);
        if (!L.male) { g.lineTo(out[0] + sd * wg, out[1] - .55 - tk * .3 - (L.lsh === 2 ? .45 : 0)); g.lineTo(out[0] + sd * .2, out[1] - .05); }
        for (let i = D.length - 1; i >= 0; i--) g.lineTo(...D[i]);
        g.closePath(); g.fill();
        // 🎐 kyo: kirpik hattının alt kenarı göz renginin koyusu (siyah → kahve geçişi, stüdyo boyama)
        if (L.kyo && !LOD) { g.strokeStyle = alpha(shade(L.eye, -.45), .85); g.lineWidth = .38; g.beginPath(); D.slice(2).forEach((p, i) => i ? g.lineTo(p[0], p[1] - .12) : g.moveTo(p[0], p[1] - .12)); g.stroke(); }
        g.strokeStyle = dark; g.lineCap = 'round';
        // 🎐 kyo: tek tek diken yerine hatta kaynaşan 3 kavisli topak kirpik (anime kirpik dili)
        if (!L.male && L.kyo) { g.fillStyle = dark; const n = L.lash ? 4 : 3;
          for (let k = 0; k < n; k++) { const i = 8 + k * (L.lash ? 1 : 1.5) | 0, p = U[i], a = U[i - 1], b = U[Math.min(12, i + 1)], l = .75 + k * .18 + (L.lash ? .2 : 0), tp = [p[0] + sd * (.9 + k * .35) * l, p[1] - l * (.62 - k * .14)];
            g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(p[0] + sd * .1, p[1] - l * .5, ...tp); g.quadraticCurveTo(p[0] + sd * .4, p[1] - l * .15, ...b); g.closePath(); g.fill(); } }
        else if (!L.male) { g.lineWidth = L.lash ? .42 : .32; const n = L.lash ? 4 : 3;
          for (let i = 0; i < n; i++) { const p = U[7 + i * (L.lash ? 1 : 1.5) | 0]; line(g, p[0], p[1] + .2, p[0] + sd * (.7 + i * .3), p[1] - .7 + i * .12); } }
        // 🔬 det: topakların arasında tek tek ince kirpik telleri (dışa doğru uzar, dışa-yukarı kıvrılır)
        if (!L.male && L.det && !LOD) { g.strokeStyle = dark; g.lineWidth = .15;
          for (let i = 4; i <= 12; i++) { const p = U[i], u = i / 12, l = .38 + u * .9 + ((i * 5) % 3) * .1; g.beginPath(); g.moveTo(p[0], p[1] + .15); g.quadraticCurveTo(p[0] + sd * l * .15, p[1] - l * .7, p[0] + sd * l * (.35 + u * .55), p[1] - l * (.85 - u * .25)); g.stroke(); } }
        // alt kapak: dış üçte birde kalınlaşan kısa kirpik, ortaya doğru incelen çizgi; çift kapak çizgisi
        // alt kapak göz şeklinin eğrisini izler (lo): dıştan ortaya ince çizgi, kadınlarda dış uçta kalınlaşan kısa kirpik
        const l1 = [ex + sd * w * .6, bot], l2 = [ex - sd * w * .5, bot + .1], lp = u => { const v = 1 - u; return [0, 1].map(k => v * v * v * out[k] + 3 * v * v * u * l1[k] + 3 * v * u * u * l2[k] + u * u * u * inn[k] + (k ? .15 : 0)); };
        const lstroke = (u0, u1, lw, a) => { g.lineWidth = lw; g.strokeStyle = alpha(dark, a); g.beginPath(); for (let i = 0; i <= 8; i++) { const p = lp(u0 + (u1 - u0) * i / 8); if (i) g.lineTo(...p); else g.moveTo(...p); } g.stroke(); };
        lstroke(.04, L.kyo ? .5 : .72, .28, .55);
        if (!L.male) lstroke(.02, .3, .5, .8);
        // 🪶 v1297 alt kirpikler (L.lsh 1): alt kapak boyunca aşağı küçük çizgiler
        if (L.lsh === 1 && !LOD) { g.strokeStyle = alpha(dark, .7); g.lineWidth = .22; for (const u of [.12, .26, .42]) { const p = lp(u); line(g, p[0], p[1], p[0] + sd * .25, p[1] + .75); } }
        // 🔬 det: alt kapakta nemli iç kenar (açık pembe) + dış yarıda ince alt kirpikler + üst kapak derisinde hafif gölge
        if (L.det && !LOD) { g.strokeStyle = 'rgba(255,222,228,.7)'; g.lineWidth = .22; g.beginPath(); for (let i = 0; i <= 8; i++) { const p = lp(.08 + .72 * i / 8); if (i) g.lineTo(p[0], p[1] - .3); else g.moveTo(p[0], p[1] - .3); } g.stroke();
          if (!L.male) { g.strokeStyle = alpha(dark, .78); g.lineWidth = .13; for (const u of [.06, .14, .22, .31, .4, .5]) { const p = lp(u), l = .72 - u * .8; line(g, p[0], p[1], p[0] + sd * l * .45, p[1] + l * .8); } }
          soft(g, ex + sd * w * .25, top - .75, w * .95, .75, KYO_SH, .26); }
        if (ES.cr !== 0 || L.kyo) { g.strokeStyle = alpha(ink, .45); g.lineWidth = .28; g.beginPath(); g.moveTo(ex - sd * w * .2, top - 1.05); g.quadraticCurveTo(ex + sd * w * .5, top - 1.3, out[0] - sd * .2, out[1] - 1.2); g.stroke(); }
        g.lineCap = 'butt';
      }
      // 💧 anime gözyaşı: alt kapakta parlak çizgi + damla / ağlarken akan şerit
      if (E.tr > .05) {
        const x0 = ex + sd * w * .55, y0 = bot + .3;
        g.fillStyle = `rgba(150,210,255,${(.75 * E.tr).toFixed(2)})`; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + sd * .9, y0 + 1.4, x0, y0 + 2.2); g.quadraticCurveTo(x0 - sd * .9, y0 + 1.4, x0, y0); g.fill();
        if (E.tr > .6) { g.strokeStyle = 'rgba(150,210,255,.6)'; g.lineWidth = .7; line(g, x0, y0 + 2, x0 + sd * .3, y0 + 7); }
      }
      // 🤨 ince kaş (Brows: kalınlık / kemer); ifade: br kaldırır, bi iç ucu (üzgün ↑ / kızgın ↓)
      const wk = E.wk && sd === -1, th = (L.male ? 1.3 : 1) * (BW[0] / .9) * .55 * FV.bt, arch = BW[1], by = top0 - 2.2 + FV.by;
      const dIn = -E.br * 1.3 - E.bi * 1.3 + (wk ? .5 : 0), dAr = -E.br * 1.4 - E.bi * .3 - (sd === 1 ? E.sk * .7 : 0) + (wk ? .6 : 0), dTl = -E.br + E.bi * .6;
      const A = [ex - sd * w * .85, by + .5 + dIn + FV.ba], M = [ex + sd * .4, by - 1 + dAr - arch * .7], B = [ex + sd * w * 1.1, by + .6 + dTl + arch * .3 - FV.ba * .6];
      g.fillStyle = shade(L.hair, L.lightHair ? -.4 : -.1); g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(M[0], M[1], ...B); g.quadraticCurveTo(M[0], M[1] - th * 1.6, A[0], A[1] - th * .9); g.closePath(); g.fill();
      // 🔬 det: kaş kılları (iç uçta yukarı, ortadan dışa doğru yatık)
      if (L.det && !LOD) { g.strokeStyle = alpha(shade(L.hair, L.lightHair ? -.55 : -.3), .68); g.lineWidth = .11;
        for (let i = 0; i <= 14; i++) { const u = i / 14, v = 1 - u, x = v * v * A[0] + 2 * v * u * M[0] + u * u * B[0], y = v * v * A[1] + 2 * v * u * M[1] + u * u * B[1] - th * (1 - u) * .5, ang = u < .25 ? -1.25 : -.35, l = .6 - u * .25;
          line(g, x, y + .2, x + sd * Math.cos(ang) * l, y + Math.sin(ang) * l * (u < .25 ? 1 : .6)); } }
      // 💎 v1303 kaş piercing: sağ kaşın dış ucunda dikey çubuk (iki top)
      if (sd === 1 && T.has('Eyebrow Piercing')) { const px = B[0] - 1.3, py = B[1] - .2; ell(g, px, py - 1.2, .28, .28, '#d8d8d8'); ell(g, px + .15, py + .9, .28, .28, '#d8d8d8'); }
    }, FE);
    // 👃 burun: tek kısa çizgi + uç ışığı (Nose: kalkık burun yukarıda, geniş burun uzun çizgi)
    at(0, 3, () => {
      const [nw, tip, upn] = NS, ny = (upn ? -.6 : 0) + .4 + FV.ny;
      // referans: çizgi yok, burun ucunun gölge yanında küçük kama gölge + ucunda nokta ışık
      g.fillStyle = alpha(shade(sk, -.32), L.kyo ? .5 : .75); g.beginPath(); g.moveTo(1 * nw, cy + 5.9 + ny); g.quadraticCurveTo(1.1 * nw, cy + 7.3 + ny, .05, cy + 7.9 + ny); g.quadraticCurveTo(.9 * nw, cy + 7.9 + ny, 1.35 * nw, cy + 7.2 + ny); g.closePath(); g.fill();
      soft(g, .9, cy + 7.6 + ny, .9 * nw, .45, shade(sk, -.3), .25); soft(g, -.4, cy + 6 + ny, .5 * tip, .8 * tip, '#ffffff', .35);
      // 🔬 det: iki küçük burun deliği + burun sırtında ince ışık
      if (L.det && !LOD) { for (const s of [-1, 1]) ell(g, s * .95 * nw + .25, cy + 7.85 + ny, .39, .18, alpha(shade(sk, -.45), .48));
        g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .26; g.lineCap = 'round'; line(g, -.35, cy + 2.6 + ny, -.4, cy + 5.4 + ny); g.lineCap = 'butt'; }
      if (T.has('Nose Piercing')) ell(g, 1.6 * nw, cy + 7 + ny, .4, .4, '#ffd34d');
      // 💎 v1303 septum halkası
      if (T.has('Septum Piercing')) { g.strokeStyle = '#d0d0d0'; g.lineWidth = .32; g.beginPath(); g.arc(.1, cy + 8.1 + ny, .6, .2, Math.PI - .2); g.stroke(); }
    });
    // 👄 ağız: kapalıyken tek çizgi (+ rujda alt dudak), açıkken koyu iç + dil / üst diş; büzünce küçük "o"
    at(0, 1, () => {
      const lw = L.lip[0] * .55 * (1 - E.oh * .3) * FV.mw * (L.kyo ? .85 : 1), my = cy + 12.2 + FV.my, sm = E.sm, op = Math.max(E.op, E.oh * .8);
      const yL = my - sm * .9, yR = my - sm * .9 - E.sk * .9, gap = op * 2.6 + (sm > .55 && E.tth ? .6 : 0), cU = my + .3 + sm * .9 + E.sk * .2, cL = cU + gap * 2;
      const lipC = L.lipC || null, full = L.lip[2] >= 2.2;
      if (E.po > .5 && gap < .5) {
        g.fillStyle = lipC || '#e8788c'; g.beginPath(); g.ellipse(0, my + .4, lw * .45, .9, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = ink; g.lineWidth = .3; g.stroke();
        ell(g, -.3, my + .1, .25, .2, 'rgba(255,255,255,.8)');
      } else if (gap > .15) {
        g.save(); g.beginPath(); g.moveTo(-lw, yL); g.quadraticCurveTo(0, cU - .4, lw, yR); g.quadraticCurveTo(0, cL, -lw, yL); g.closePath(); g.fillStyle = '#9a2b3f'; g.fill(); g.clip();
        if (E.tth || sm > .55) { g.fillStyle = '#ffffff'; g.fillRect(-lw, Math.min(yL, yR) - 1, lw * 2, (cU - Math.min(yL, yR)) * .5 + 1.2); }
        ell(g, 0, (cU + cL) / 2 + gap * .45, lw * .62, gap * .45 + .3, '#ff8296');
        // 🦷 bazı karakterlerde tek sivri köpek dişi (referanstaki gibi), üst dudaktan sarkar
        if (gap > .6 && !L.male && [1, 4, 6].includes(Math.round(L.seed / .7))) { const tq = .27, fx = -lw * .46, fy = (1 - tq) ** 2 * yL + 2 * tq * (1 - tq) * (cU - .4) + tq * tq * yR;
          g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(fx - .55, fy - .3); g.lineTo(fx + .05, fy + 1.15); g.lineTo(fx + .5, fy - .2); g.closePath(); g.fill(); }
        // 🔬 det: ağız içi derinlik (üstte koyu), üst dişlerin alt gölgesi + diş araları, dilde ışık
        if (L.det && !LOD) { soft(g, 0, cU + gap * .25, lw * .7, gap * .4 + .3, '#4a0f1e', .3);
          if (E.tth || sm > .55) { const ty = Math.min(yL, yR) + (cU - Math.min(yL, yR)) * .5 + .2; g.fillStyle = 'rgba(150,150,190,.35)'; g.fillRect(-lw, ty - .35, lw * 2, .35); g.strokeStyle = 'rgba(160,160,200,.45)'; g.lineWidth = .08; for (const x of [-.55, 0, .55]) line(g, x * lw * .5, ty - 1.4, x * lw * .5, ty); }
          ell(g, -lw * .15, (cU + cL) / 2 + gap * .3, lw * .2, .18, 'rgba(255,220,230,.6)'); }
        g.restore();
        g.strokeStyle = ink; g.lineWidth = .4; g.beginPath(); g.moveTo(-lw, yL); g.quadraticCurveTo(0, cU - .4, lw, yR); g.quadraticCurveTo(0, cL, -lw, yL); g.closePath(); g.stroke();
        // 🔬 det: açık ağızda alt dudak (renk + parlama), üst dudak ince renk, köşelerde gölge
        if (L.det && !LOD && !lipC) { const lc = mix(sk, '#d0586c', .45), m = (yL + 2 * cL + yR) / 4;
          g.fillStyle = alpha(lc, .6); g.beginPath(); g.moveTo(-lw * .6, m - .5); g.quadraticCurveTo(0, m + 1.6, lw * .6, m - .5); g.quadraticCurveTo(0, m + .4, -lw * .6, m - .5); g.fill(); ell(g, -lw * .18, m + .75, .34, .13, 'rgba(255,255,255,.85)');
          g.fillStyle = alpha(lc, .45); g.beginPath(); g.moveTo(-lw * .75, yL - .1); g.quadraticCurveTo(-lw * .3, cU - 1.5, 0, cU - 1.05); g.quadraticCurveTo(lw * .3, cU - 1.5, lw * .75, yR - .1); g.quadraticCurveTo(0, cU - .6, -lw * .75, yL - .1); g.fill();
          for (const s of [-1, 1]) soft(g, s * (lw + .3), s < 0 ? yL : yR, .45, .35, KYO_SH, .35); }
      } else {
        if (L.kyo) { g.fillStyle = ink; g.beginPath(); g.moveTo(-lw, yL); g.quadraticCurveTo(0, cU - .3, lw, yR); g.quadraticCurveTo(0, cU + .55, -lw, yL); g.fill();
          if (!lipC && !full && !LOD) { g.strokeStyle = alpha(ink, .3); g.lineWidth = .3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-lw * .28, my + 2 + sm * .3); g.quadraticCurveTo(0, my + 2.35 + sm * .3, lw * .28, my + 2 + sm * .3); g.stroke(); g.lineCap = 'butt'; }
          // 🔬 det: hafif renkli üst dudak (kupid yayı), alt dudakta yumuşak renk + parlama, ağız köşesinde gölge
          if (L.det && !LOD && !lipC) { const lc = mix(sk, '#d0586c', .45);
            g.fillStyle = alpha(lc, .6); g.beginPath(); g.moveTo(-lw * .8, yL + .05); g.quadraticCurveTo(-lw * .3, my - .9, -.25, my - .55); g.lineTo(0, my - .35); g.lineTo(.25, my - .55); g.quadraticCurveTo(lw * .3, my - .9, lw * .8, yR + .05); g.quadraticCurveTo(0, cU - .1, -lw * .8, yL + .05); g.fill();
            if (!full) { soft(g, 0, my + 1.25 + sm * .3, lw * .5, .6, lc, .68); ell(g, -lw * .18, my + 1.1 + sm * .3, .34, .13, 'rgba(255,255,255,.85)'); }
            for (const s of [-1, 1]) soft(g, s * (lw + .35), (s < 0 ? yL : yR) + .1, .4, .3, KYO_SH, .38); } }
        else { g.strokeStyle = ink; g.lineWidth = .45; g.lineCap = 'round'; g.beginPath(); g.moveTo(-lw, yL); g.quadraticCurveTo(0, cU, lw, yR); g.stroke(); g.lineCap = 'butt'; }
        if (lipC || full) { g.fillStyle = alpha(lipC || mix(sk, '#d0586c', .6), lipC ? .85 : .55); g.beginPath(); g.moveTo(-lw * .55, my + .7 + sm * .5); g.quadraticCurveTo(0, my + 1.6 + (full ? .4 : 0) + sm * .4, lw * .55, my + .7 + sm * .5); g.quadraticCurveTo(0, my + 1, -lw * .55, my + .7 + sm * .5); g.fill(); ell(g, -.4, my + 1.1, .28, .14, 'rgba(255,255,255,.75)'); }
      }
      if (E.tg) { const ty = my + gap + .9; g.fillStyle = '#ff7d92'; g.beginPath(); g.ellipse(0, ty, lw * .55, 1.5, 0, 0, Math.PI); g.fill(); g.strokeStyle = ink; g.lineWidth = .3; g.stroke(); line(g, 0, ty, 0, ty + .9); }
      if (T.has('Dimples') && sm > .4) for (const s of [-1, 1]) { g.strokeStyle = alpha(ink, .5); g.lineWidth = .25; line(g, s * (lw + .9), my - .9, s * (lw + .7), my - .2); }
      // 💎 v1303 dudak piercing (alt dudak sağı) · dil piercing (dil dışarıdayken)
      if (T.has('Lip Piercing')) { ell(g, lw * .42, my + 1.75 + Math.max(0, sm) * .3, .3, .3, '#d8d8d8'); ell(g, lw * .42 - .08, my + 1.67, .1, .1, '#ffffff'); }
      if (T.has('Tongue Piercing') && E.tg) ell(g, 0, my + gap + 1.6, .32, .32, '#d8d8d8');
    }, FM);
    // v1297: çil kümesi ve ben yeri karaktere göre (L.frk kayma, L.mole)
    const [fkx, fky] = L.frk || [0, 0], mo = L.mole || [5, 10];
    if (T.has('Freckles')) { g.fillStyle = alpha(shade(sk, -.3), .55); [[-7, 5], [-5.6, 6.2], [-8.4, 6], [5.6, 6.2], [7, 5], [8.4, 6], [-1, 5.6], [1, 5.6]].forEach(([x, y], i) => { const X = x + (x < 0 ? -fkx : fkx) * (i % 2 ? .6 : 1); g.beginPath(); g.arc(PX(X, X * X < 4 ? 2 : 0), cy + y + fky, .26, 0, Math.PI * 2); g.fill(); }); }
    if (T.has('Beauty Mark')) ell(g, PX(mo[0], .5), cy + mo[1], .38, .38, '#3a2420');
    return { PX, at };
  }
  // 💇 arka saç (baş ölçeğinde, önden); sw: saç ucunun sallanması; içte koyu, tel çizgili
  // Hair Texture: dalgalı / kıvırcık hacim + dalgalı kenar ve teller · Hairstyle: topluda saç kafatasına yapışır + at kuyruğu / yüksek at kuyruğu / topuz / iki yandan / yarım toplu tutam (örgü önde, headFront)
  // bk: arkadan görünüm (kütle kafatasını sarar, omuza doğru açılır; önden görünen koyu iç kat yok, tepede ışık halkası)
  function hairBack(g, L, cy, r, sw, bk = false) {
    const hs = L.hs || 'Loose', tight = !looseHs(hs), tx = L.tex || 0, vol = [0, .9, 2.6, 3.8][tx], amp = [0, .45, 1, 1.3][tx], wa = [0, .6, 1.1, 1.3][tx], hc = L.hair;
    const s0 = sw * Math.min(1, L.hl / 30);
    // 🌊 saç zinciri: uzunluk boyunca gecikmeli dalga (kök sabit, uçlar daha geç ve daha çok salınır)
    const wv = u => tight || L.hl < 14 ? 0 : Math.sin(TT * 2.1 - u * 2.8) * u * u * (1.6 + Math.abs(s0) * .3) * Math.min(1, L.hl / 40);
    // 🫧 topuz hacmi: sağ-alt yarı koyu (ışık sol üstten), sola sarılan tutam izleri, alt kenarda başa düşen gölge, kontür
    const bunVol = (x, y, bw, bh) => { if (LOD > 1) return; g.save(); g.beginPath(); g.ellipse(x, y, bw, bh, 0, 0, Math.PI * 2); g.clip();
      g.fillStyle = shade(hc, -.26); g.beginPath(); g.ellipse(x + bw * .5, y + bh * .45, bw * .95, bh * .85, 0, 0, Math.PI * 2); g.fill();
      if (!LOD) { g.strokeStyle = alpha(shade(hc, .35), .45); g.lineWidth = .5; g.lineCap = 'round'; for (const k of [.45, .75]) { g.beginPath(); g.ellipse(x - bw * .1, y - bh * .1, bw * k, bh * k * .8, -.3, Math.PI * 1.05, Math.PI * 1.65); g.stroke(); } g.lineCap = 'butt'; }
      g.restore(); soft(g, x, y + bh * .95, bw * .9, 1.2, '#1a0d14', .25);
      g.strokeStyle = shade(hc, L.an ? -.5 : -.35); g.lineWidth = L.an ? .5 : .3; g.beginPath(); g.ellipse(x, y, bw, bh, 0, 0, Math.PI * 2); g.stroke(); };
    // at kuyruğu: dış yarı cel / yumuşak gölge (hacim)
    const tail = P => { P = P.map((p, i) => { const u = i / (P.length - 1); return [p[0] + Math.sin(TT * 2.4 - u * 2.6) * u * u * 1.1, p[1], p[2]]; }); const Q = limbPts(P, .8); blob(g, Q, shade(hc, -.1));
      if (LOD < 2) { g.save(); g.beginPath(); cat(g, Q, true); g.closePath(); g.clip(); g.fillStyle = shade(hc, -.28); g.beginPath(); cat(g, limbPts(P.map(p => [p[0] + p[2] * .45, p[1], p[2] * .6]), .8), true); g.closePath(); g.fill(); g.restore(); }
      g.strokeStyle = alpha(shade(hc, .3), .3); g.lineWidth = .35; g.beginPath(); cat(g, P.map(p => [p[0] - p[2] * .15, p[1]]), false); g.stroke();
      g.strokeStyle = alpha(shade(hc, -.35), .3); g.beginPath(); cat(g, P.map(p => [p[0] + p[2] * .2, p[1]]), false); g.stroke();
      // 🔬 det: kuyrukta ek ince teller (açık / koyu sırayla)
      if (L.det && !LOD) { g.save(); g.beginPath(); cat(g, Q, true); g.closePath(); g.clip(); g.lineWidth = .2; for (const k of [-.5, -.3, -.05, .1, .32, .5]) { g.strokeStyle = k < 0 ? alpha(shade(hc, .35), .35) : alpha(shade(hc, -.4), .4); g.beginPath(); cat(g, P.map(p => [p[0] + p[2] * k, p[1]]), false); g.stroke(); } g.restore(); }
      if (L.dye) { const xs = Q.map(p => p[0]), ys = Q.map(p => p[1]); g.save(); g.beginPath(); cat(g, Q, true); g.closePath(); g.clip(); dyeOv(g, L, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)); g.restore(); } };
    // 🫧 balon at kuyruğu: kuyruk lastiklerle boğum boğum balonlara bölünür (her balon cel gölgeli + parlak), aradaki lastikler karakter renginde
    const bubbleTail = (x0, y0, x1, y1, w) => { const n = Math.max(3, Math.round((y1 - y0) / 7)), sx = Math.sin(TT * 2.4) * 1.1;
      for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = x0 + (x1 - x0) * u + sx * u * u, y = y0 + (y1 - y0) * u, bw = w * (1 - u * .35), bh = (y1 - y0) / n * .62;
        ell(g, x, y, bw, bh, shade(hc, -.1)); if (L.an) { g.strokeStyle = shade(hc, -.5); g.lineWidth = .45; g.beginPath(); g.ellipse(x, y, bw, bh, 0, 0, Math.PI * 2); g.stroke(); }
        if (!LOD) { g.save(); g.beginPath(); g.ellipse(x, y, bw, bh, 0, 0, Math.PI * 2); g.clip(); ell(g, x + bw * .45, y + bh * .2, bw * .7, bh, shade(hc, -.28)); if (L.dye) dyeOv(g, L, x - bw, y0, x + bw, y1); g.restore(); soft(g, x - bw * .35, y - bh * .3, bw * .35, bh * .3, shade(hc, .45), .4); }
        if (i < n - 1) ell(g, x0 + (x1 - x0) * (i + 1) / n + sx * ((i + 1) / n) ** 2, y0 + (y1 - y0) * (i + 1) / n - bh * .1, bw * .38, .7, L.top); } };
    if (hs === 'Bubble Ponytail') { const bx = bk ? 0 : r * .4; ell(g, bx, cy + 5.4, 2.2, 1.2, L.top); bubbleTail(bk ? 0 : r * .45, cy + 6, (bk ? 0 : r * .75) + s0, cy + 6 + L.hl * .75, 4.6 + vol * .3); }
    // 🔙 v1285 arkadan: örgü / balık sırtı sırtın ortasından iner (önden omzun önüne dökülür, arkadan görünmüyordu); yan at kuyruğu enseden omza kıvrılır
    if (bk && (hs === 'Braid' || hs === 'Fishtail Braid')) { const fish = hs === 'Fishtail Braid', n = Math.max(fish ? 6 : 4, Math.round(L.hl / (fish ? 3.6 : 5.5))), dy = fish ? 3.4 : 4.4, y0 = cy + 4;
      for (let i = 0; i < n; i++) { const u = i / n, x = s0 * u * .6 + Math.sin(TT * 2.2 - u * 2.6) * u * .6, y = y0 + i * dy, wd = (fish ? 4 : 4.8) - u * 1.6 + (L.tex || 0) * .3;
        for (const k of fish ? [-1, 1] : [i % 2 ? 1 : -1]) { g.save(); g.translate(x + (fish ? k * wd * .35 : 0), y); g.rotate(k * .55); ell(g, 0, 0, fish ? wd * .62 : wd, fish ? 1.5 : 2.5, (i + (k > 0 ? 1 : 0)) % 2 ? hc : shade(hc, -.14));
          if (L.an) { g.strokeStyle = shade(hc, -.5); g.lineWidth = .35; g.beginPath(); g.ellipse(0, 0, fish ? wd * .62 : wd, fish ? 1.5 : 2.5, 0, 0, Math.PI * 2); g.stroke(); } g.restore(); } }
      const ex = s0 * .6, ey = y0 + n * dy; ell(g, ex, ey - 1.6, 1.8, 1, L.top); ell(g, ex, ey + 1.2, 1.6, 2.6, shade(hc, -.08)); }
    if (bk && hs === 'Side Ponytail') { const x0 = r * .75, y0 = cy + 3; tail([[x0, y0, 6.5], [x0 + 4 + s0 * .3, y0 + L.hl * .35, 7.2 + vol * .5], [x0 + 6 + s0 * .6, y0 + L.hl * .75, 2.8]]); ell(g, x0, y0 - .6, 2.2, 1.4, L.top); }
    // 🥢 dağınık topuz: yamuk topuz, uçuşan tutamlar, çapraz iki çubuk
    if (hs === 'Messy Bun') { const by = cy - r - 5.2 - HV, bw = 7 + vol * .4;
      g.strokeStyle = shade(hc, -.25); g.lineWidth = .5; g.lineCap = 'round'; for (const [a, l] of [[-2.6, 5], [-1.9, 4], [-.7, 4.5], [-.2, 3.6], [-1.3, 3]]) { g.beginPath(); g.moveTo(Math.cos(a) * bw * .7, by + Math.sin(a) * 4); g.quadraticCurveTo(Math.cos(a) * (bw + l * .5), by + Math.sin(a) * (4 + l * .6) - 1, Math.cos(a + .25) * (bw + l), by + Math.sin(a + .25) * (4 + l)); g.stroke(); } g.lineCap = 'butt';
      ell(g, -1, by + .4, bw, 5.4 + vol * .3, shade(hc, -.06)); ell(g, 2.4, by - 1.6, bw * .62, 3.6, shade(hc, -.02));
      g.strokeStyle = alpha(shade(hc, -.4), .45); g.lineWidth = .4; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(i % 2 ? 1.4 : -1.6, by - .4 + i * .5, bw * (.75 - i * .14), 3.8 - i * .7, i * .3, Math.PI * .05, Math.PI * 1.55); g.stroke(); }
      soft(g, -3, by - 2.4, 3.4, 1.4, shade(hc, .45), .35);
      g.strokeStyle = '#3e2723'; g.lineWidth = .9; g.lineCap = 'round'; line(g, -bw - 3, by + 4.5, bw + 2.5, by - 6.5); line(g, -bw + 1, by - 6, bw + 3.5, by + 3); g.lineCap = 'butt'; ell(g, bw + 2.5, by - 6.5, .7, .7, '#c62828'); }
    if (hs === 'Pigtails') for (const sd of [-1, 1]) { const x = sd * (r + 1.6); tail([[x, cy - 3, 6.6], [x + sd * 2.6 + s0 * .4, cy + L.hl * .35, 7 + vol * .5], [x + sd * 2.2 + s0, cy + L.hl * .8, 2.8]]); ell(g, x, cy - 3.4, 2, 1.6, L.top); }
    // yüksek at kuyruğu: önden tepeden yana taşar; arkadan tepenin arkasından ortada iner
    if (hs === 'High Ponytail') { if (bk) { tail([[0, cy - r * .75 - HV * .5, 7.2], [s0 * .4, cy - r * .1, 8 + vol * .5], [s0 * .7, cy + L.hl * .35, 6.4 + vol * .4], [s0, cy + L.hl * .75, 3]]); ell(g, 0, cy - r * .8 - HV * .5, 2.6, 1.5, L.top); }
      else tail([[r * .25, cy - r - 1.5 - HV, 7], [r * 1.05 + s0 * .4, cy - r * .2, 7.6 + vol * .5], [r + 2.5 + s0, cy + L.hl * .7, 3]]); }
    // at kuyruğu: önden başın arkasından yana taşar; arkadan ortada, başın arkasından iner (v1284: daha kalın)
    if (hs === 'Ponytail') { const x0 = bk ? 0 : r * .4, x1 = bk ? s0 * .3 : r * .62, x2 = bk ? 0 : r * .7, y0 = bk ? cy - 2 : cy + 6;
      tail([[x0, y0, 7], [x1 + s0 * .4, y0 + L.hl * .35, 7.4 + vol * .5], [x2 + s0, y0 + L.hl * .7, 3]]); if (bk) ell(g, 0, y0 - 1, 2.6, 1.4, L.top); }
    if (hs === 'Bun') { const by = cy - r - 2.8 - HV, bw = 6.4 + vol * .4; ell(g, 0, by, bw, 5.4 + vol * .3, shade(hc, -.06)); bunVol(0, by, bw, 5.4 + vol * .3); g.strokeStyle = alpha(shade(hc, -.35), .4); g.lineWidth = .4;
      for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(0, by, bw * (.8 - i * .22), 4.4 - i * 1.2, 0, Math.PI * .1, Math.PI * 1.6); g.stroke(); } soft(g, -2, by - 2, 3, 1.4, shade(hc, .4), .35); }
    if (hs === 'Half-up') { ell(g, r * .15, cy - r - 1.4 - HV, 3.4, 2.6, shade(hc, -.1)); soft(g, r * .1, cy - r - 2.2 - HV, 1.8, .8, shade(hc, .35), .35); }
    // 🎀 v1261 modeller: yüksek iki yandan (tepenin iki yanından), iki topuz, afro (başı saran yuvarlak bukle kütlesi)
    if (hs === 'Twin Tails') for (const sd of [-1, 1]) { const x = sd * r * .82, y = cy - r * .62; tail([[x, y, 5.8], [sd * (r + 9), cy + 4, 6.4 + vol * .4], [sd * (r + 11) + s0 * .4, cy + L.hl * .4, 6 + vol * .4], [sd * (r + 8) + s0, cy + L.hl * .85, 2.6]]); ell(g, x, y - .4, 2.1, 1.7, L.top); }
    if (hs === 'Space Buns') for (const sd of [-1, 1]) { const bx = sd * (r * .66 + HV * .4), by = cy - r + 1.2 - HV * .8, bw = 5 + vol * .3; ell(g, bx, by, bw, 4.6 + vol * .25, shade(hc, -.06)); bunVol(bx, by, bw, 4.6 + vol * .25); g.strokeStyle = alpha(shade(hc, -.35), .4); g.lineWidth = .4;
      for (let i = 0; i < 2; i++) { g.beginPath(); g.ellipse(bx, by, bw * (.75 - i * .25), 3.4 - i * 1.1, 0, Math.PI * .1, Math.PI * 1.6); g.stroke(); } soft(g, bx - 1.6, by - 1.8, 2.4, 1.2, shade(hc, .4), .35); }
    if (hs === 'Afro') {
      const ar = r + 7 + Math.min(L.hl, 30) * .1, ay = cy - 5, AP = () => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, rr = ar + (i % 2 ? 1.2 : -.3), x = Math.cos(a) * rr * 1.06, y = ay + Math.sin(a) * rr * .94; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.closePath(); };
      AP(); g.fillStyle = shade(hc, -.14); g.fill(); if (L.an) { g.strokeStyle = shade(hc, -.5); g.lineWidth = .55; g.stroke(); }
      if (!LOD) { g.save(); AP(); g.clip(); for (let i = 0; i < 60; i++) { const a = i * 2.39996, d = Math.sqrt((i + .5) / 60) * ar; ell(g, Math.cos(a) * d * 1.06, ay + Math.sin(a) * d * .94, 1.7, 1.5, i % 3 ? shade(hc, -.24) : shade(hc, .06)); }
        soft(g, -ar * .35, ay - ar * .45, ar * .4, ar * .22, shade(hc, .45), .25); g.restore(); }
      return;
    }
    const hl = tight ? 3 : L.hl, b = cy + Math.max(4, hl), w = r + (tight ? 1.8 + HV * .6 : bk ? 1.6 + vol * .6 + HV : (hl > 20 ? 4.5 : 3) + vol + HV * .8), s = tight ? 0 : s0;
    const wb = bk && !tight && hl > 20 ? (r + 4.5 + vol + HV * .6) * (1 + Math.min(1, (hl - 20) / 60) * (L.an ? .55 : .2)) : L.an && !tight && hl > 20 ? w * (1 + Math.min(1, (hl - 20) / 60) * .75) : hl > 40 ? w * .86 : w;
    let P = [];
    for (let i = 0; i <= 8; i++) { const a = Math.PI + i / 8 * Math.PI; P.push([Math.cos(a) * w, cy + Math.sin(a) * w]); }
    for (let i = 1; i <= 4; i++) { const u = i / 4; P.push([w + (wb - w) * u + s * u + wv(u) + Math.sin(u * Math.PI) * (vol * .4 + s * .15), cy + (b - 5 - cy) * u]); }
    // 🎌 animede saç uçları sivri tutamlar (her uç zincirin ucu gibi biraz farklı gecikir)
    const e = wv(1), e2 = wv(.9);
    if (L.an && !tight && hl > 8) P.push([wb - 1 + s + e, b - 1.5], [wb * .62 + s + e2, b + 1.8], [wb * .62 + s + e2, b + 1.8], [wb * .32 + s + e, b - 1.6], [s + e, b + 2.8], [s + e, b + 2.8], [-wb * .32 + s + e, b - 1.6], [-wb * .62 + s + e2, b + 1.8], [-wb * .62 + s + e2, b + 1.8], [-wb + 1 + s + e, b - 1.5]);
    else P.push([wb - 4 + s + e, b], [s + e, b + 2.5], [-wb + 4 + s + e, b]);
    for (let i = 4; i >= 1; i--) { const u = i / 4; P.push([-(w + (wb - w) * u) + s * u + wv(u) - Math.sin(u * Math.PI) * vol * .4, cy + (b - 5 - cy) * u]); }
    if (amp) { const oy = cy + (b - cy) * .3; P = P.map((p, i) => { const dx = p[0], dy = p[1] - oy, l = Math.hypot(dx, dy) || 1, k = (i % 2 ? 1 : -.6) * amp; return [p[0] + dx / l * k, p[1] + dy / l * k]; }); }
    // 🐺 wolf cut: yanlarda kat kat sivri uçlar (her kat dışa taşan bir tutam), ense kısa katlı
    if (hs === 'Wolf Cut') { const Q = []; P.forEach((p, i) => { Q.push(p); const q = P[(i + 1) % P.length]; if (p[1] > cy - 2 && q[1] > cy - 2) { const m = lerp2(p, q, .5), dx = m[0], l = Math.abs(dx) || 1; Q.push([m[0] + dx / l * 2.6, m[1] + 2.2], [m[0] + dx / l * 2.6, m[1] + 2.2]); } }); P = Q; }
    const path = () => { g.beginPath(); cat(g, P, true); g.closePath(); };
    const gr = g.createLinearGradient(-w, 0, w, 0); gr.addColorStop(0, shade(hc, -.05)); gr.addColorStop(.5, shade(hc, -.28)); gr.addColorStop(1, shade(hc, -.12));
    path(); g.fillStyle = L.an ? shade(hc, -.16) : gr; g.fill();
    if ((L.dye || hs === 'Wet Slicked') && hl > 8) { g.save(); path(); g.clip(); dyeOv(g, L, -wb, cy - 6, wb, b + 3); wetOv(g, L, -wb, cy - 4, wb, b); g.restore(); }
    // 🎌 başın / ensenin arkasında saçın iç katı daha koyu (derinlik); dış kenarlarda açık ışık şeridi
    // 🔙 arkadan: tepede ışık halkası (açık yay + alt kenarı tırtıklı), altta kütle koyulaşır
    if (bk && L.an && !LOD) { g.save(); path(); g.clip(); const gy = g.createLinearGradient(0, cy, 0, b + 3); gy.addColorStop(0, alpha(shade(hc, -.3), 0)); gy.addColorStop(1, alpha(shade(hc, -.3), .55)); g.fillStyle = gy; g.fillRect(-wb - 6, cy, wb * 2 + 12, b - cy + 8);
      g.strokeStyle = alpha(shade(hc, L.lightHair ? .45 : .4), .6); g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.ellipse(0, cy - 4, r * .72, r * .55, 0, Math.PI * 1.18, Math.PI * 1.82); g.stroke();
      g.lineWidth = .5; for (let k = 0; k < 7; k++) { const a = Math.PI * (1.24 + k * .09), x = Math.cos(a) * r * .72, y = cy - 4 + Math.sin(a) * r * .55; line(g, x, y + .8, x * .96, y + 2.4 + (k % 2) * 1.2); } g.lineCap = 'butt'; g.restore(); }
    if (L.an && !tight && hl > 8 && !LOD && !bk) { g.save(); path(); g.clip(); ell(g, s * .3, cy + Math.min(hl, 30) * .45, r * 1.02, Math.min(hl, 30) * .55 + 4, shade(hc, -.3));
      g.strokeStyle = alpha(shade(hc, L.lightHair ? .4 : .3), .55); g.lineWidth = .8; g.lineCap = 'round';
      for (const sd of [-1, 1]) { g.beginPath(); for (let k = 0; k <= 8; k++) { const u = .15 + k / 8 * .6, x = sd * (w + (wb - w) * u - 2.2) + s * u + wv(u), y = cy + (b - 5 - cy) * u; if (k) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); }
      g.lineCap = 'butt'; g.restore(); }
    if (L.an) { g.strokeStyle = shade(hc, -.5); g.lineWidth = .55; path(); g.stroke(); }
    // 🔬 det: arka saçta iki kat sık, ince teller
    if (hl > 8 && !LOD) { g.save(); path(); g.clip(); const nn = L.det ? 30 : 14; for (let i = 0; i < nn; i++) { const x = -w + (i + .5) * (w * 2 / nn); g.strokeStyle = i % 3 ? alpha(shade(hc, -.35), L.det ? .42 : .35) : alpha(shade(hc, .3), L.det ? .38 : .3); g.lineWidth = L.det ? .24 : .4; g.beginPath();
      for (let k = 0; k <= 10; k++) { const u = k / 10, yy = cy - 6 + (b + 8 - cy) * u, xx = x * (.7 + .3 * u) + s * u * u + wv(Math.min(1, u)) + Math.sin(u * (6 + tx * 3) + i) * wa; if (k) g.lineTo(xx, yy); else g.moveTo(xx, yy); } g.stroke(); } g.restore(); }
    // 🎌 uzun açık saçta siluetten taşan ince uçuşan tutamlar (zincirle birlikte salınır)
    // 🎀 ince örgüler: kütle boyunca sık dikey örgü sıraları (küçük çapraz halkalar)
    if (hs === 'Box Braids' && !LOD) { g.save(); path(); g.clip(); const n = 11;
      for (let i = 0; i < n; i++) { const x0 = -wb + (i + .5) * (wb * 2 / n); for (let k = 0, m = Math.ceil((b + 4 - cy) / 2.2); k < m; k++) { const u = k / m, x = x0 * (.75 + .25 * u) + s * u * u + wv(u), y = cy - 4 + k * 2.2;
        g.save(); g.translate(x, y); g.rotate(k % 2 ? .5 : -.5); ell(g, 0, 0, 1.2, .8, k % 2 ? shade(hc, .12) : shade(hc, -.42)); g.restore(); } }
      g.restore(); }
    if (L.an && !tight && hl > 20 && !LOD) { g.strokeStyle = shade(hc, -.4); g.lineWidth = .3; g.lineCap = 'round';
      for (const [u, sd, k] of [[.34, 1, 1], [.68, 1, -.6], [.48, -1, .8], [.8, -1, -1]]) { const x = sd * (w + (wb - w) * u + Math.sin(u * Math.PI) * vol * .4) + s * u + wv(u), y = cy + (b - 5 - cy) * u, q = wv(Math.min(1, u + .2)) - wv(u);
        g.beginPath(); g.moveTo(x - sd * .6, y); g.quadraticCurveTo(x + sd * 2.4 + q, y + 1.5 + k, x + sd * 3.4 + q * 1.6, y + 5 + k * .8); g.stroke(); }
      g.lineCap = 'butt'; }
  }
  /* 🎀 v1265 önden saç ekleri (ön saçın üstünde, baş ölçeğinde): 🌀 burgu bukleler, ✂️ hime yan tutamları, 👑 taç örgü, 🐟 balık sırtı örgü, 🐺 wolf cut yan katları,
   * 🥢 dağınık topuzun yüz çerçeveleyen telleri · aksesuarlar: 🎀 kurdele, 🌸 çiçek, 📌 firketeler */
  function hairExtra(g, L, cy, R, sw, yw) {
    const hs = L.hs, hc = L.hair, ink = shade(hc, -.5), sk = sd => yw && sd === Math.sign(yw) && Math.abs(yw) > .3;
    const outline = (fn, w = .45) => { if (!L.an) return; g.strokeStyle = ink; g.lineWidth = w; fn(); g.stroke(); };
    if (hs === 'Drill Curls' && LOD < 2) for (const sd of [-1, 1]) {
      if (sk(sd)) continue;
      const len = Math.min(L.hl * .7, 42), n = Math.max(4, Math.round(len / 6.5)), x0 = sd * (R + 2.4) - yw * 2, y0 = cy + 1;
      for (let i = 0; i < n; i++) { const u = i / n, seg = len / n, x = x0 + sd * 1.2 * u + sw * u * .5 + Math.sin(TT * 2 - u * 3 + sd) * u * 1.2, y = y0 + i * seg + seg / 2, w = 5.4 * (1 - u * .5), h = seg * .66;
        const sh = () => { g.beginPath(); g.moveTo(x - w, y - h * .6); g.bezierCurveTo(x - w * 1.1, y + h * .7, x + w * 1.1, y + h * 1.1, x + w, y + h * .2); g.bezierCurveTo(x + w * .9, y - h * 1.1, x - w * .9, y - h * 1.3, x - w, y - h * .6); g.closePath(); };
        sh(); g.fillStyle = hc; g.fill();
        if (!LOD) { g.save(); sh(); g.clip(); g.fillStyle = shade(hc, -.24); g.beginPath(); g.ellipse(x + w * .5, y + h * .5, w * .9, h * .7, -.3, 0, Math.PI * 2); g.fill();
          if (L.dye) dyeOv(g, L, x0 - 8, y0, x0 + 8, y0 + len); g.restore();
          g.strokeStyle = alpha(shade(hc, L.lightHair ? .55 : .45), .8); g.lineWidth = .6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - w * .7, y - h * .55); g.quadraticCurveTo(x - w * .1, y - h * .95, x + w * .55, y - h * .5); g.stroke(); g.lineCap = 'butt'; }
        outline(sh); }
      const tx = x0 + sd * 1.2 + sw * .5, ty = y0 + len; g.fillStyle = hc; g.beginPath(); g.moveTo(tx - 2.4, ty - 1.5); g.quadraticCurveTo(tx, ty + 3.4, tx + 1, ty + 4.2); g.quadraticCurveTo(tx + 1.4, ty, tx + 2.4, ty - 1.5); g.closePath(); g.fill();
      ell(g, x0, y0 - 1.6, 2.4, 1.4, L.top);
    }
    if (hs === 'Hime Cut') for (const sd of [-1, 1]) {
      if (sk(sd)) continue;
      const by = cy + (L.hl < 20 ? 9 : 12.5), Q = [[sd * (R - 2.6), cy - 3], [sd * (R + 1.8), cy - 3], [sd * (R + 2.1), by], [sd * (R - 2.9), by]].map(([x, y]) => [x - yw * 2, y]);
      fillP(g, Q, hc); if (L.an) { g.save(); clipP(g, Q); g.fillStyle = shade(hc, -.2); g.fillRect(Math.min(Q[0][0], Q[1][0]) - 3, cy + 2, 10, 20); g.restore(); }
      if (!LOD) { g.strokeStyle = alpha(shade(hc, -.4), .45); g.lineWidth = .3; for (const k of [.3, .6]) line(g, Q[0][0] + (Q[1][0] - Q[0][0]) * k, cy - 2, Q[3][0] + (Q[2][0] - Q[3][0]) * k, by - .6); }
      if (L.an) { g.beginPath(); g.moveTo(...Q[0]); Q.forEach(q => g.lineTo(...q)); g.closePath(); g.strokeStyle = ink; g.lineWidth = .45; g.stroke(); }
    }
    if (hs === 'Wolf Cut' && LOD < 2) for (const sd of [-1, 1]) {
      if (sk(sd)) continue;
      for (const [y, l, a] of [[cy - 2, 7, .25], [cy + 3, 8, .1], [cy + 8, 6.5, -.05]]) { const x = sd * (R + .6) - yw * 2, tip = [x + sd * (l * .25 + a * 6), y + l];
        const Q = [[x - sd * 1.8, y - 1], [x + sd * 1.8, y - 1.6], tip]; fillP(g, Q, shade(hc, -.04)); if (L.an) { g.beginPath(); g.moveTo(...Q[0]); g.lineTo(...Q[2]); g.lineTo(...Q[1]); g.strokeStyle = ink; g.lineWidth = .35; g.stroke(); } }
    }
    if (hs === 'Messy Bun' && LOD < 2) { g.strokeStyle = shade(hc, -.15); g.lineWidth = .7; g.lineCap = 'round';
      for (const sd of [-1, 1]) { if (sk(sd)) continue; const x = sd * (R - 1.4) - yw * 2; g.beginPath(); g.moveTo(x, cy - 7); g.bezierCurveTo(x + sd * 2.4, cy - 1, x - sd * .6, cy + 5, x + sd * 1.4, cy + 11 + Math.sin(TT * 2 + sd) * .6); g.stroke(); }
      g.lineCap = 'butt'; }
    // 👑 taç örgü: kâkülün arkasından tepeyi kulaktan kulağa saran örgü
    if (hs === 'Crown Braid') { const n = 15;
      for (let i = 0; i <= n; i++) { const a = Math.PI * (1.04 + i / n * .92), x = Math.cos(a) * (R + .4) - yw * 2 * (1 - Math.abs(Math.cos(a))), y = cy - 5.2 + Math.sin(a) * 13.4;
        g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2 + (i % 2 ? .55 : -.55)); ell(g, 0, 0, 2.6, 1.6, i % 2 ? hc : shade(hc, -.14));
        if (L.an) { g.strokeStyle = ink; g.lineWidth = .3; g.beginPath(); g.ellipse(0, 0, 2.6, 1.6, 0, 0, Math.PI * 2); g.stroke(); }
        if (!LOD) ell(g, -.6, -.5, 1, .45, alpha(shade(hc, .45), .5)); g.restore(); } }
    // 🐟 balık sırtı: ince, sık çapraz yapraklar (sağ omzun önüne)
    if (hs === 'Fishtail Braid') { const n = Math.max(6, Math.round(L.hl / 3.6)), x0 = R * .95 + 1, y0 = cy + 6;
      for (let i = 0; i < n; i++) { const u = i / n, x = x0 + 2.4 * u + sw * u * .6, y = y0 + i * 3.4, wd = 3.4 - u * 1.4;
        for (const s of [-1, 1]) { g.save(); g.translate(x + s * wd * .42, y); g.rotate(s * .75); ell(g, 0, 0, wd * .62, 1.15, (i + (s > 0 ? 1 : 0)) % 2 ? hc : shade(hc, -.16));
          if (L.an) { g.strokeStyle = ink; g.lineWidth = .25; g.beginPath(); g.ellipse(0, 0, wd * .62, 1.15, 0, 0, Math.PI * 2); g.stroke(); } g.restore(); } }
      const ex = x0 + 2.4 + sw * .6, ey = y0 + n * 3.4; ell(g, ex, ey - 1.6, 1.4, .9, L.top); g.fillStyle = shade(hc, -.06); g.beginPath(); g.moveTo(ex - 1.4, ey - 1); g.lineTo(ex + 1.6, ey - 1); g.lineTo(ex + .2, ey + 4); g.closePath(); g.fill(); }
    // 💇 aksesuarlar
    const T = L.T || new Set();
    if (T.has('Hair Ribbon')) { const x = R * .6 - yw * 2, y = cy - 14.5, c = L.top; g.fillStyle = c;
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + s * 4, y - 5, x + s * 7.5, y - 3, x + s * 6.5, y + 1.5); g.bezierCurveTo(x + s * 4, y + 2.6, x + s * 1.5, y + 1, x, y); g.fill();
        g.beginPath(); g.moveTo(x - s * .4, y + .6); g.lineTo(x + s * 2.6, y + 6.5); g.lineTo(x + s * 3.8, y + 5.4); g.closePath(); g.fill(); }
      ell(g, x, y, 1.3, 1.1, shade(c, -.2)); if (L.an) { g.strokeStyle = shade(c, -.45); g.lineWidth = .3; g.beginPath(); g.ellipse(x, y, 1.3, 1.1, 0, 0, Math.PI * 2); g.stroke(); } }
    if (T.has('Hair Flower')) { const x = -R + 1.5 - yw * 2, y = cy - 9.5;
      for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 - Math.PI / 2; ell(g, x + Math.cos(a) * 1.7, y + Math.sin(a) * 1.7, 1.45, 1.45, i % 2 ? '#f48fb1' : '#f06292'); }
      ell(g, x, y, .9, .9, '#ffd54f'); g.fillStyle = '#43a047'; g.beginPath(); g.ellipse(x + 2.8, y + 2.4, 1.6, .7, .7, 0, Math.PI * 2); g.fill(); }
    if (T.has('Hairpins')) { g.strokeStyle = '#e8c35a'; g.lineWidth = .45; g.lineCap = 'round'; const x = R * .55 - yw * 2, y = cy - 8;
      line(g, x - 2.6, y - 1, x + 2.4, y + 1.4); line(g, x - 2.4, y + 1.2, x + 2.6, y - 1.2); line(g, x - 2.2, y + 2.6, x + 2.8, y + 3.4); g.lineCap = 'butt'; ell(g, x + 2.8, y + 3.4, .45, .45, '#f5f5f5'); }
  }
  // 💎 v1303 kulak takıları (baş ölçeği; x kulak merkezi, lb lob y, sd dış yön, t salınım): sallantılı, inci, kulak kafesi, kıkırdak piercing
  function earJ(g, L, x, lb, sd, t) {
    const T = L.T;
    if (T.has('Drop Earrings')) { const sw = Math.sin(t * 3) * .25, y1 = lb + 2.8; g.strokeStyle = '#e8c35a'; g.lineWidth = .28; line(g, x, lb, x + sw, y1); g.fillStyle = '#b3e5fc'; g.beginPath(); g.moveTo(x + sw, y1 - .3); g.quadraticCurveTo(x + sw + .9, y1 + .9, x + sw, y1 + 1.6); g.quadraticCurveTo(x + sw - .9, y1 + .9, x + sw, y1 - .3); g.fill(); ell(g, x + sw - .2, y1 + .6, .2, .28, '#ffffff'); }
    else if (T.has('Pearl Earrings')) { ell(g, x, lb + .1, .95, .95, '#fbf8f0'); ell(g, x - .3, lb - .2, .3, .3, '#ffffff'); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = .15; g.beginPath(); g.arc(x, lb + .1, .95, 0, Math.PI * 2); g.stroke(); }
    if (T.has('Ear Cuff')) { g.strokeStyle = '#e8c35a'; g.lineWidth = .45; g.beginPath(); g.arc(x, lb - 4, 1.5, sd > 0 ? -1.2 : Math.PI - .6, sd > 0 ? .6 : Math.PI + 1.2); g.stroke(); }
    if (T.has('Cartilage Piercing')) for (const [dx, dy] of [[1.25, -5.1], [1.5, -4], [1.4, -2.9]]) ell(g, x + sd * dx, lb + dy, .26, .26, '#d8d8d8');
  }
  // 🙂 önden baş (baş ölçeğinde: cy -81, r 16); E ifade, sw saç sallanması, yw ¾ dönüş
  function headFront(g, L, t, eye, E, sw = 0, yw = 0) {
    const r = 16, cy = -81, F = L.face || { cw: 1 }, R = r * F.cw, ys = Math.sign(yw), FA = L.an ? { ...F, an: 1, ky: L.kyo } : F;
    for (const sd of [-1, 1]) {
      if (yw && sd === ys && Math.abs(yw) > .15) continue;   // dönülen yandaki kulak başın arkasında kalır
      const x = sd * (R - .2) - yw * 1.5;
      ell(g, x, cy + 2.5, 1.9, 3, L.skin); ell(g, x + sd * .1, cy + 2.6, .9, 1.8, shade(L.skin, -.15));
      if (L.T.has('Hoop Earrings')) { g.strokeStyle = '#e8c35a'; g.lineWidth = .8; g.beginPath(); g.arc(x, cy + 7.2 + Math.sin(t * 3) * .3, 1.9, 0, Math.PI * 2); g.stroke(); }
      else if (L.T.has('Earrings')) ell(g, x, cy + 5.8, .9, .9, '#e8c35a');
      earJ(g, L, x, cy + 5.8, sd, t);
    }
    headPath(g, cy, r, FA, yw);
    if (L.an) {
      // 🎌 cel: düz ten, sağ yanak / çene altında sert kenarlı gölge, kâkül altında gölge şeridi, renkli kontür
      g.fillStyle = L.skin; g.fill(); g.save(); headPath(g, cy, r, FA, yw); g.clip();
      g.fillStyle = L.kyo ? kSh(L.skin, .13) : shade(L.skin, -.1); g.beginPath(); g.moveTo(R * .6 + yw * 3, cy - r - 2); g.bezierCurveTo(R * .98, cy - 2, R * .72, cy + 10, yw * 4 + 1.5, cy + r + 5); g.lineTo(R + 5, cy + r + 5); g.lineTo(R + 5, cy - r - 2); g.closePath(); g.fill();
      if (!L.kyo || L.hf === 'slick') { g.fillStyle = shade(L.skin, -.07); g.beginPath(); g.ellipse(0, cy - 6.2, R * 1.05, 3.4, 0, 0, Math.PI * 2); g.fill(); }
      g.restore(); headPath(g, cy, r, FA, yw); g.strokeStyle = shade(L.skin, -.48); g.lineWidth = L.kyo ? .45 : .6; g.stroke();
      // 🎐 kyo: yanak / çene (sağ alt, gölge yanı) kontürü kalın; yalnız yüzün dışına taşan kısmı görünür
      if (L.kyo && LOD < 2) { g.save(); g.beginPath(); g.rect(-60, -160, 120, 160); headPath(g, cy, r, FA, yw); g.clip('evenodd'); g.translate(.5, .4); headPath(g, cy, r, FA, yw); g.lineWidth = .7; g.stroke(); g.restore(); }
    } else { const hg = g.createRadialGradient(-3.5 + yw * 4, cy - 3, 2, yw * 2, cy + 1, r * 1.35);
      hg.addColorStop(0, shade(L.skin, .14)); hg.addColorStop(.55, L.skin); hg.addColorStop(1, shade(L.skin, -.14)); g.fillStyle = hg; g.fill(); }
    const pj = LOD > 1 ? tinyFace(g, L, cy, E, eye, yw) : L.an ? animeFace(g, L, cy, r, t, E, eye, yw) : face(g, L, cy, r, t, E, eye, yw);
    const HFP = hairFront(g, L, cy, R, yw);
    if (HFP && (L.dye || L.hs === 'Wet Slicked')) { const xs = HFP.map(p => p[0]), ys = HFP.map(p => p[1]); g.save(); g.beginPath(); cat(g, HFP, true); g.closePath(); g.clip(); dyeOv(g, L, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), 'front'); wetOv(g, L, Math.min(...xs), Math.min(...ys), Math.max(...xs), cy - 2); g.restore(); }
    // 🎐 kyo: saydam kâkül — kaşlar ve gözler kâkülün altından hafifçe görünür (yüz, kâkül + göz bandına kırpılıp soluk yeniden çizilir)
    if (L.kyo && HFP && !LOD && L.hf !== 'slick') { g.save(); g.beginPath(); cat(g, HFP, true); g.closePath(); g.clip(); g.beginPath(); g.rect(-R - 4, cy - 8.5, R * 2 + 8, 14); g.clip(); g.globalAlpha = .3; animeFace(g, L, cy, r, t, E, eye, yw); g.restore(); }
    // 🎐 kyo: kâkülün alına / kaşa / göz üstüne düşen sert kenarlı gölgesi (ışık sol üstten → sağ alta kayar); multiply: göz ayrıntısı altta kalır
    if (L.kyo && HFP && LOD < 2 && L.hf !== 'slick') { g.save(); headPath(g, cy, r, FA, yw); g.clip(); g.beginPath(); g.rect(-60, -160, 120, 160); cat(g, HFP, true); g.closePath(); g.clip('evenodd');
      g.translate(.7, 2); g.beginPath(); cat(g, HFP, true); g.closePath(); g.globalCompositeOperation = 'multiply'; g.fillStyle = mix('#ffffff', KYO_SH, .36); g.fill(); g.restore(); }
    hairExtra(g, L, cy, R, sw, yw);
    // 🎌 ön tutamlar: uzun açık saçta yüzün iki yanından göğse iner; sivri uçlu, iç yarısı cel gölgeli, ışık şeritli, ayrık ikinci uç; zincir gibi salınır
    if (L.an && L.hl > 20 && looseHs(L.hs) && !['Drill Curls', 'Hime Cut', 'Wet Slicked'].includes(L.hs) && LOD < 2) for (const sd of [-1, 1]) {
      if (yw && sd === Math.sign(yw) && Math.abs(yw) > .3) continue;
      const len = Math.min(L.hl * .75, 52), x0 = sd * (R + 1.3) - yw * 2, y0 = cy - 3, vol = [0, .6, 1.4, 2][L.tex || 0];
      const wv = u => Math.sin(TT * 2.1 - u * 2.8 + sd) * u * u * 1.4 + sw * u * .3 + Math.sin(u * 6) * vol * u;
      const lock = (P, dk) => { const O = limbPts(P, .15); g.beginPath(); cat(g, O, true); g.closePath(); g.fillStyle = shade(L.hair, dk); g.fill();
        if (!LOD) { g.save(); g.clip(); g.fillStyle = shade(L.hair, dk - .2); g.beginPath(); cat(g, limbPts(P.map(p => [p[0] - sd * p[2] * .3, p[1], p[2] * .45]), .15), true); g.closePath(); g.fill();
          g.strokeStyle = alpha(shade(L.hair, L.lightHair ? .55 : .45), .7); g.lineWidth = .7; g.lineCap = 'round'; g.beginPath(); cat(g, P.slice(0, 3).map(p => [p[0] + sd * p[2] * .18, p[1] + 2]), false); g.stroke();
          g.strokeStyle = alpha(shade(L.hair, -.45), .5); g.lineWidth = .3; g.beginPath(); cat(g, P.slice(1, -1).map(p => [p[0] + sd * p[2] * .05, p[1]]), false); g.stroke(); g.lineCap = 'butt'; g.restore(); }
        g.strokeStyle = shade(L.hair, -.5); g.lineWidth = .5; g.beginPath(); cat(g, O, true); g.closePath(); g.stroke(); };
      lock([[x0 + sd * 1.2, y0 + len * .35, 2.6], [x0 + sd * 2.8 + wv(.6), y0 + len * .6, 2.4], [x0 + sd * 3.6 + wv(.85), y0 + len * .82, .3]], -.1);
      lock([[x0, y0, 5.2], [x0 + sd * 1.6 + wv(.25), y0 + len * .25, 6], [x0 + sd * 2.2 + wv(.55), y0 + len * .55, 4.6], [x0 + sd * 1.4 + wv(.85), y0 + len * .85, 2.2], [x0 + sd * .6 + wv(1), y0 + len, .3]], 0);
    }
    // 🎀 örgü: kulağın arkasından omzun önüne iner
    if (L.hs === 'Braid') {
      const n = Math.max(4, Math.round(L.hl / 5.5)), x0 = R * .95 + 1, y0 = cy + 6;
      for (let i = 0; i < n; i++) { const u = i / n, x = x0 + 2.6 * u + sw * u * .6, y = y0 + i * 4.4, wd = 4.6 - u * 1.6 + (L.tex || 0) * .3;
        g.save(); g.translate(x, y); g.rotate(i % 2 ? .55 : -.55); ell(g, 0, 0, wd, 2.5, i % 2 ? L.hair : shade(L.hair, -.14)); soft(g, -.6, -.6, wd * .6, 1, shade(L.hair, .35), .35); g.restore(); }
      const ex = x0 + 2.6 + sw * .6, ey = y0 + n * 4.4; ell(g, ex, ey - 1.8, 1.7, 1, L.top); ell(g, ex, ey + 1, 1.6, 2.6, shade(L.hair, -.08));
    }
    // 🎀 yandan at kuyruğu: sol kulağın altından omzun önüne dökülür
    if (L.hs === 'Side Ponytail') {
      const x0 = -(R * .95 + 1), y0 = cy + 5, vol = [0, .6, 1.4, 2][L.tex || 0], P = [[x0, y0, 5], [x0 - 2.4 + sw * .3, y0 + L.hl * .4, 5.8 + vol], [x0 - 1.2 + sw * .6, y0 + L.hl * .8, 2.2]];
      blob(g, limbPts(P, .8), shade(L.hair, -.06)); g.strokeStyle = alpha(shade(L.hair, .35), .35); g.lineWidth = .4; g.beginPath(); cat(g, P.map(p => [p[0] + p[2] * .2, p[1]]), false); g.stroke();
      g.strokeStyle = alpha(shade(L.hair, -.4), .35); g.beginPath(); cat(g, P.map(p => [p[0] - p[2] * .25, p[1]]), false); g.stroke();
      if (L.an) { g.strokeStyle = shade(L.hair, -.5); g.lineWidth = .5; g.beginPath(); cat(g, limbPts(P, .8), true); g.closePath(); g.stroke(); }
      ell(g, x0, y0 - 1.2, 2, 1.4, L.top);
    }
    if (L.T.has('Hair Clip')) { g.fillStyle = L.top; g.fillRect(-R + 2, cy - 10, 5, 2.4); }
    if (L.T.has('Glasses')) {
      g.strokeStyle = '#2a2230'; g.lineWidth = 1;
      const gc = L.an ? AEX + (L.fv ? L.fv.ex : 0) : 5.6;
      for (const sd of [-1, 1]) pj.at(sd * gc, 1, () => { g.beginPath(); if (g.roundRect) g.roundRect(sd * gc - 4.2, cy - 1.4, 8.4, 6.2, 2); else g.rect(sd * gc - 4.2, cy - 1.4, 8.4, 6.2); g.stroke(); }, FE);
      line(g, pj.PX(-(gc - 4.2), 1.5), cy + .8, pj.PX(gc - 4.2, 1.5), cy + .8);
    }
  }
  // 🎀 yandan saç ekleri (profil saçın üstünde): taç örgü, burgu bukle, hime yan tutamı, aksesuarlar
  function hairSideExtra(g, L, cy, s) {
    const hs = L.hs, hc = L.hair, ink = shade(hc, -.5);
    if (hs === 'Crown Braid') for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.02 + i / 12 * .78), x = -2.5 + Math.cos(a) * 14.2, y = cy - 5 + Math.sin(a) * 13.6;
      g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2 + (i % 2 ? .55 : -.55)); ell(g, 0, 0, 2.5, 1.5, i % 2 ? hc : shade(hc, -.14)); if (L.an) { g.strokeStyle = ink; g.lineWidth = .3; g.beginPath(); g.ellipse(0, 0, 2.5, 1.5, 0, 0, Math.PI * 2); g.stroke(); } g.restore(); }
    if (hs === 'Drill Curls') { const len = Math.min(L.hl * .7, 42), n = Math.max(4, Math.round(len / 6.5));
      for (let i = 0; i < n; i++) { const u = i / n, seg = len / n, x = 1 + s * u * .6 + Math.sin(TT * 2 - u * 3) * u, y = cy + 3 + i * seg + seg / 2, w = 4.8 * (1 - u * .5), h = seg * .66;
        ell(g, x, y, w, h, hc); g.save(); g.beginPath(); g.ellipse(x, y, w, h, 0, 0, Math.PI * 2); g.clip(); ell(g, x + w * .5, y + h * .5, w * .9, h * .7, shade(hc, -.24)); g.restore();
        if (L.an) { g.strokeStyle = ink; g.lineWidth = .4; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, Math.PI * 2); g.stroke(); } } }
    if (hs === 'Hime Cut') { const by = cy + (L.hl < 20 ? 9 : 12.5), Q = [[2.4, cy - 4], [7.2, cy - 4], [7.6, by], [2, by]]; fillP(g, Q, hc); if (L.an) { g.beginPath(); g.moveTo(...Q[0]); Q.forEach(q => g.lineTo(...q)); g.closePath(); g.strokeStyle = ink; g.lineWidth = .45; g.stroke(); } }
    const T = L.T || new Set();
    if (T.has('Hair Ribbon')) { const x = -6, y = cy - 17, c = L.top; ell(g, x - 3, y - 1, 3.4, 2.4, c); ell(g, x + 3, y - 1.4, 3, 2.2, c); ell(g, x, y, 1.3, 1.1, shade(c, -.2)); }
    if (T.has('Hair Flower')) { const x = -5, y = cy - 8; for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; ell(g, x + Math.cos(a) * 1.6, y + Math.sin(a) * 1.6, 1.35, 1.35, i % 2 ? '#f48fb1' : '#f06292'); } ell(g, x, y, .85, .85, '#ffd54f'); }
    if (T.has('Hairpins')) { g.strokeStyle = '#e8c35a'; g.lineWidth = .45; line(g, 1, cy - 12, 6, cy - 10.5); line(g, 1.4, cy - 9.8, 6.4, cy - 11.6); }
  }
  // 🙂 yandan baş (profil, +x yöne bakar; baş ölçeğinde): alın, burun, dudak, çene; badem göz; saç kafatasını ve ensenin arkasını örter
  // 🎌 anime profil (yürüyüş): küçük sivri burun, minik ağız, yuvarlak yumuşak çene; düz ten + cel gölge + kontür; iri profil göz; cel saç
  function animeSide(g, L, cy, eye, smile, sw, blink, hs) {
    const sk = L.skin, ink = shade(sk, -.48), ed = L.lightHair ? '#4a2a22' : '#22161f';
    // v1306: alt yüz geri çekildi ve kısaldı (ağız / çene burnun gerisinde, küçük sivri çene, çene hattı kulağa doğru çapraz yükselir; önceden çıkık ağız + uzun ağır çene = maymun profili)
    const PF = [[-2, cy - 16.8], [7, cy - 15], [12.4, cy - 9.5], [13.8, cy - 3.2], [13.4, cy + .4], [14.2, cy + 3.4], [15.4, cy + 5.8], [14.2, cy + 6.8], [13.6, cy + 7.8], [13.8, cy + 8.7], [13.2, cy + 9.5],
      [13.3, cy + 10.2], [12.6, cy + 11.1], [12.7, cy + 12.3], [11.6, cy + 13.6], [8.4, cy + 13.4], [2.6, cy + 11.3], [-4.5, cy + 10.4], [-13.5, cy + 5], [-16.2, cy - 4], [-12, cy - 13.5]];
    const fp = () => { g.beginPath(); cat(g, PF, true); g.closePath(); };
    fp(); g.fillStyle = sk; g.fill();
    g.save(); fp(); g.clip(); g.fillStyle = shade(sk, -.1); g.beginPath(); g.moveTo(4, cy - 20); g.bezierCurveTo(9, cy - 2, 6, cy + 10, 9, cy + 22); g.lineTo(-20, cy + 22); g.lineTo(-20, cy - 20); g.closePath(); g.fill(); g.restore();
    fp(); g.strokeStyle = ink; g.lineWidth = .6; g.stroke();
    soft(g, 9.6, cy + 7.2, 3.4, 1.8, '#ff5f86', L.mk === 'h' ? .34 : .22);
    const ey = cy + 2.6, ix = 12.2 + eye[0] * .25;
    g.lineCap = 'round';
    if (blink) { g.strokeStyle = ed; g.lineWidth = .95; g.beginPath(); g.moveTo(9.4, ey + .2); g.quadraticCurveTo(11.4, ey + 1.4, 13.4, ey + .5); g.stroke(); }
    else {
      const wedge = () => { g.beginPath(); g.moveTo(13.5, ey - 1.6); g.quadraticCurveTo(11.4, ey - 3, 9.6, ey - 2); g.lineTo(9.8, ey + 1.6); g.quadraticCurveTo(11.6, ey + 2.6, 13.3, ey + 1.4); g.closePath(); };
      wedge(); g.fillStyle = '#ffffff'; g.fill(); g.save(); wedge(); g.clip();
      const ig = g.createLinearGradient(0, ey - 2.6, 0, ey + 2.4); ig.addColorStop(0, shade(L.eye, -.6)); ig.addColorStop(.5, L.eye); ig.addColorStop(1, shade(L.eye, .55));
      g.fillStyle = ig; g.beginPath(); g.ellipse(ix, ey, 1.3, 2.3, 0, 0, Math.PI * 2); g.fill(); ell(g, ix + .1, ey, .5, 1, shade(L.eye, -.78)); ell(g, ix - .35, ey - .9, .45, .4, '#ffffff');
      g.restore();
      g.strokeStyle = ed; g.lineWidth = L.male ? .7 : 1; g.beginPath(); g.moveTo(9.4, ey - 2.1); g.quadraticCurveTo(11.6, ey - 3.3, 13.8, ey - 1.5); g.stroke();
      if (!L.male) { g.lineWidth = .4; line(g, 13.8, ey - 1.5, 14.9, ey - 2.4); line(g, 13.1, ey - 2.3, 14, ey - 3.3); }
      g.lineWidth = .3; g.strokeStyle = alpha(ed, .6); g.beginPath(); g.moveTo(10.2, ey + 1.8); g.quadraticCurveTo(11.8, ey + 2.5, 13.2, ey + 1.5); g.stroke();
    }
    g.fillStyle = shade(L.hair, L.lightHair ? -.4 : -.1); g.beginPath(); g.moveTo(9, cy - 3.4); g.quadraticCurveTo(11.6, cy - 5.2, 14, cy - 3.8); g.quadraticCurveTo(11.6, cy - 4.4, 9.1, cy - 2.8); g.closePath(); g.fill();
    g.strokeStyle = ink; g.lineWidth = .4; line(g, 13.3, cy + 9.6, 12.1 - (smile ? .3 : 0), cy + 9.5 - (smile ? .6 : 0));
    g.lineCap = 'butt';
    if (L.lipC) ell(g, 13.2, cy + 10.1, .55, .45, alpha(L.lipC, .8));
    const hb = cy + Math.max(8, looseHs(hs) ? L.hl : 4), s = sw * Math.min(1, L.hl / 30), fr = L.hf === 'bangs' ? [13.6, cy - 4.4] : L.hf === 'pixie' || L.hf === 'short' ? [12.4, cy - 9.5] : [12.9, cy - 7.6];
    // v1284: kafatasını saran hacim (alnın önünde kabarık), sivri kâkül uçları (kaşın üstünde, gözü örtmez), kulak önünde favori tutamı, uzun saçta aşağı açılan arka kütle + sivri uçlar (çift nokta = keskin uç)
    const short = L.hf === 'pixie' || L.hf === 'short', lng = hb - cy > 14, fl = Math.min(4, L.hl * .06), D = p => [p, p];
    const FRONT = hs === 'Wet Slicked' ? [[6.4, cy - 4.4], [10.4, cy - 8.6], [12.8, cy - 10.4]] : short ?[[7.4, cy - 4], [9.6, cy - 6.6], ...D([11.4, cy - 4.6]), [12, cy - 7.4], ...D([13.8, cy - 6.4]), [13.6, cy - 9.2]]
      : [[7.2, cy - 3.6], ...D([8.6, cy - .8]), [9.8, cy - 5.4], ...D([11.6, cy - 2.2]), [12.5, cy - 6], ...D([14.5, cy - 4.8])];
    const BACK = lng ? [[-18.2 - fl * .4 - HV * .6 + s * .4, cy + Math.min(10, L.hl * .4)], [-18.4 - fl - HV * .4 + s, hb - 7], ...D([-16.6 - fl + s, hb]), [-14.6 - fl * .6 + s * .85, hb - 4.5], ...D([-12 + s * .8, hb + 1.4]), [-10 + s * .7, hb - 3.8], ...D([-7.6 + s * .6, hb - .8]), [-5 + s * .5, Math.max(cy + 6, hb - 7)]]
      : [[-17.6 + s * .4, cy + Math.min(10, L.hl * .4)], [-16.8 + s, Math.max(cy + 6, hb - 3)], [-12 + s, hb], [-6.5 + s * .6, Math.max(cy + 5, hb - 4)]];
    // v1292: kafatası çevresinde HV kadar hacim (tepe yükselir, arka kafa dışa taşar)
    const HP = [...(L.hf === 'bangs' ? [fr] : []), [14 + HV * .3, cy - 9.8 - HV * .2], [12.8 + HV * .4, cy - 14.4 - HV * .6], [4, cy - 20.4 - HV * 1.1], [-9.5 - HV * .4, cy - 18.6 - HV * .9], [-17.8 - HV * .8, cy - 6], ...BACK, [-3.6, cy + 8], [-2.9, cy - 1.2], [1.4, cy - 2.6], ...D([3.4, cy + 8.2]), [5.8, cy], ...FRONT];
    const hp = () => { g.beginPath(); cat(g, HP, true); g.closePath(); };
    hp(); g.fillStyle = L.hair; g.fill();
    // cel gölge: dalgalı sınır (ense ve alt kütle koyu), arka kütlede tel çizgileri
    g.save(); hp(); g.clip(); g.fillStyle = shade(L.hair, -.2); g.beginPath(); g.moveTo(-26, cy - 2); g.bezierCurveTo(-14, cy - 5, -4, cy + 3, 18, cy - 1.5); g.lineTo(18, cy + 90); g.lineTo(-26, cy + 90); g.closePath(); g.fill();
    if (lng && !LOD) { g.strokeStyle = alpha(shade(L.hair, -.5), .45); g.lineWidth = .35; g.lineCap = 'round';
      for (const k of [.2, .45, .7]) { g.beginPath(); g.moveTo(-16 + k * 8, cy - 4); g.quadraticCurveTo(-17 - fl + k * 9 + s * .4, (cy + hb) / 2, -15 - fl + k * 8 + s, hb - 3 - k * 2); g.stroke(); } g.lineCap = 'butt'; }
    g.strokeStyle = alpha(shade(L.hair, .5), .8); g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.ellipse(-2, cy - 6, 12, 10.5, 0, Math.PI * 1.15, Math.PI * 1.55); g.stroke(); g.lineCap = 'butt';
    dyeOv(g, L, -18, cy - 20, 14, Math.max(cy + 8, hb)); wetOv(g, L, -17, cy - 19, 12, Math.max(cy + 6, hb)); g.restore();
    hp(); g.strokeStyle = shade(L.hair, -.5); g.lineWidth = .55; g.stroke();
    hairSideExtra(g, L, cy, s);
    ell(g, -1.2, cy + 2.8, 2.3, 3.6, sk); g.strokeStyle = ink; g.lineWidth = .45; g.beginPath(); g.ellipse(-1.2, cy + 2.8, 2.3, 3.6, 0, 0, Math.PI * 2); g.stroke();
    if (L.T.has('Hoop Earrings')) { g.strokeStyle = '#ffd34d'; g.lineWidth = .8; g.beginPath(); g.arc(-1, cy + 8, 1.9, 0, Math.PI * 2); g.stroke(); }
    else if (L.T.has('Earrings')) ell(g, -1, cy + 6.7, .9, .9, '#ffd34d');
    earJ(g, L, -1, cy + 6.7, -1, TT);
    if (L.T.has('Glasses')) { g.strokeStyle = '#2a2230'; g.lineWidth = .9; g.beginPath(); g.ellipse(12, ey, 2.6, 2.6, 0, 0, Math.PI * 2); g.stroke(); line(g, 9.4, ey - .5, -.5, ey + .2); }
  }
  // noTl: arkadan omuz üstü bakışta kuyruk / topuz arka saç kütlesinde (hairBack bk) çizilir, profil başta tekrar çizilmez
  function headSide(g, L, t, eye, smile, sw, noTl) {
    const cy = -81, sk = L.skin, skD = shade(sk, -.2), dark = '#24181a', [, up, lo] = L.lip, blink = eye[2] || ((t + L.seed) % 4.2) < .13;
    // 🎀 toplu saç (Hairstyle): kuyruk / topuz / örgü başın arkasında, sallanır
    // tl: kuyruk (v1285: dış yarı cel gölge + anime kontür; önceden düz ince şerit)
    const hs = L.hs || 'Loose', st = sw * Math.min(1, L.hl / 30), tl = P => { const Q = limbPts(P, .8); blob(g, Q, shade(L.hair, -.08));
      if (LOD < 2) { g.save(); g.beginPath(); cat(g, Q, true); g.closePath(); g.clip(); g.fillStyle = shade(L.hair, -.26); g.beginPath(); cat(g, limbPts(P.map(p => [p[0] - p[2] * .4, p[1], p[2] * .55]), .8), true); g.closePath(); g.fill(); g.restore(); }
      if (L.an) { g.strokeStyle = shade(L.hair, -.5); g.lineWidth = .5; g.beginPath(); cat(g, Q, true); g.closePath(); g.stroke(); } };
    if (noTl) { }
    else if (hs === 'Ponytail') tl([[-15.5, cy - 3, 6.8], [-20 + st * .5, cy + 2 + L.hl * .3, 7.4], [-20.5 + st, cy + 2 + L.hl * .7, 2.8]]);
    else if (hs === 'High Ponytail') tl([[-11, cy - 15, 7.2], [-20 + st * .5, cy - 9 + L.hl * .2, 8], [-21.5 + st, cy - 11 + L.hl * .75, 3]]);
    else if (hs === 'Braid') for (let i = 0, n = Math.max(4, Math.round(L.hl / 5.5)); i < n; i++) ell(g, -14 + st * i / n, cy + 6 + i * 4.4, 3.2 - i / n, 2.4, i % 2 ? L.hair : shade(L.hair, -.14));
    else if (hs === 'Pigtails') tl([[-6.5, cy + 1, 6.6], [-9 + st * .5, cy + L.hl * .4, 7], [-9.5 + st, cy + L.hl * .8, 2.8]]);
    else if (hs === 'Bun' || hs === 'Space Buns') ell(g, -13.5, cy - 12.5, 5.8, 5.4, shade(L.hair, -.08));
    else if (hs === 'Twin Tails') tl([[-8, cy - 13, 6.8], [-15 + st * .5, cy + L.hl * .3, 7.6], [-16 + st, cy + L.hl * .85, 2.8]]);
    else if (hs === 'Side Ponytail') tl([[-6.5, cy + 4, 6.4], [-8 + st * .5, cy + 4 + L.hl * .4, 7], [-8.5 + st, cy + 4 + L.hl * .8, 2.6]]);
    else if (hs === 'Afro') { g.fillStyle = shade(L.hair, -.14); g.beginPath(); for (let i = 0; i <= 32; i++) { const a = i / 32 * Math.PI * 2, rr = 23 + (i % 2 ? 1.1 : -.3), x = -2 + Math.cos(a) * rr, y = cy - 5 + Math.sin(a) * rr * .92; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.closePath(); g.fill(); }
    else if (hs === 'Bubble Ponytail') { const n = Math.max(3, Math.round(L.hl * .7 / 7)), y0 = cy + 2, y1 = cy + 2 + L.hl * .7;
      for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = -14.5 - 4.5 * u + st * u, y = y0 + (y1 - y0) * u, bw = 5 * (1 - u * .35), bh = (y1 - y0) / n * .62; ell(g, x, y, bw, bh, shade(L.hair, -.12)); soft(g, x - bw * .3, y - bh * .3, bw * .35, bh * .3, shade(L.hair, .45), .4);
        if (L.an) { g.strokeStyle = shade(L.hair, -.5); g.lineWidth = .45; g.beginPath(); g.ellipse(x, y, bw, bh, 0, 0, Math.PI * 2); g.stroke(); }
        if (i < n - 1) ell(g, -14.5 - 4.5 * (i + 1) / n + st * (i + 1) / n, y0 + (y1 - y0) * (i + 1) / n, bw * .4, .7, L.top); } }
    else if (hs === 'Messy Bun') { ell(g, -13, cy - 13, 6.6, 5.8, shade(L.hair, -.08)); ell(g, -10.5, cy - 15.5, 4, 3.4, shade(L.hair, -.03)); g.strokeStyle = '#3e2723'; g.lineWidth = .9; g.lineCap = 'round'; line(g, -21, cy - 8, -5, cy - 20); line(g, -20, cy - 19, -7, cy - 7.5); g.lineCap = 'butt'; }
    else if (hs === 'Fishtail Braid') for (let i = 0, n = Math.max(6, Math.round(L.hl / 3.6)); i < n; i++) for (const s of [-1, 1]) { g.save(); g.translate(-14 + st * i / n + s * 1, cy + 6 + i * 3.4); g.rotate(s * .75); ell(g, 0, 0, 1.9 - i / n * .6, 1.1, (i + (s > 0 ? 1 : 0)) % 2 ? L.hair : shade(L.hair, -.16)); g.restore(); }
    if (L.an) { animeSide(g, L, cy, eye, smile, sw, blink, hs); return; }
    g.beginPath(); cat(g, [[-2, cy - 16.8], [7, cy - 15], [12.6, cy - 9.5], [14.3, cy - 3.4], [13.8, cy - .6], [14.8, cy + 2], [17.4, cy + 6.3], [16.5, cy + 7.6], [15, cy + 8.2],
      [15 + up * .3, cy + 9.6], [14.3, cy + 11.2], [14.9 + lo * .3, cy + 12.4], [13.8, cy + 14], [14.4, cy + 16.4], [12.4, cy + 18.3], [6, cy + 17.6], [1, cy + 13], [-4.5, cy + 11.5], [-13.5, cy + 5], [-16.2, cy - 4], [-12, cy - 13.5]], true); g.closePath();
    const hg = g.createRadialGradient(10, cy - 2, 2, 4, cy + 2, 22); hg.addColorStop(0, shade(sk, .14)); hg.addColorStop(.6, sk); hg.addColorStop(1, shade(sk, -.14)); g.fillStyle = hg; g.fill();
    // 😊 elmacık, allık
    soft(g, 8.4, cy + 6.8, 4.4, 2.9, '#d8566e', L.mk === 'h' ? .26 : L.mk === 'l' ? .16 : .07); soft(g, 6.2, cy + 11.5, 4.5, 3.6, skD, .22);
    soft(g, 11, cy - 7, 4, 3, shade(sk, .22), .4); soft(g, 15.4, cy + 4.5, 1.2, 2, shade(sk, .25), .4); soft(g, 1.5, cy + 15.5, 6, 2.6, skD, .25);
    // 👁️ göz
    const ey = cy + 1.8;
    if (L.mk === 'h' || L.style === 'Goth') { g.globalAlpha = .3; ell(g, 11.3, ey - 1.6, 2.6, 1.6, L.style === 'Goth' ? '#3a2448' : '#9b5fb0'); g.globalAlpha = 1; }
    if (blink) { g.strokeStyle = dark; g.lineWidth = 1; g.beginPath(); g.moveTo(9.4, ey); g.quadraticCurveTo(11.3, ey + 1.1, 13.1, ey + .2); g.stroke(); }
    else {
      const wedge = () => { g.beginPath(); g.moveTo(13.1, ey + .2); g.quadraticCurveTo(11.4, ey - 2, 9.5, ey - .1); g.quadraticCurveTo(11.2, ey + 1.8, 13.1, ey + .2); };
      wedge(); g.fillStyle = '#f7f1ec'; g.fill(); g.save(); wedge(); g.clip();
      ell(g, 12.1 + eye[0] * .25, ey + eye[1] * .4, 1.1, 1.75, L.eye); ell(g, 12.35 + eye[0] * .25, ey + eye[1] * .4, .45, .95, '#0d0809'); ell(g, 12.5, ey - .6, .35, .35, '#fff');
      g.restore();
      g.strokeStyle = dark; g.lineWidth = L.lash ? .75 : .55; g.beginPath(); g.moveTo(9.3, ey - .2); g.quadraticCurveTo(11.3, ey - 2.2, 13.2, ey + .1); g.stroke();
      if (!L.male) { g.strokeStyle = alpha(dark, .7); g.lineWidth = L.lash ? .2 : .14; for (let i = 0; i < 7; i++) { const u = i / 6, x = 10.2 + u * 2.9, y = ey - 1.5 + u * 1.4 - Math.sin(u * Math.PI) * .45, l = (L.lash ? 1.3 : .9) * (.5 + u * .6); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * .5, y - l * .7, x + l * .95, y - l * .6); g.stroke(); } }
    }
    g.globalAlpha = .45; g.strokeStyle = skD; g.lineWidth = .5; g.beginPath(); g.moveTo(9.4, ey - 1.6); g.quadraticCurveTo(11, ey - 3.6, 12.6, ey - 2.2); g.stroke(); g.globalAlpha = 1;
    g.fillStyle = shade(L.hair, L.lightHair ? -.45 : -.1); g.beginPath();
    g.moveTo(8.2, cy - 2.6); g.quadraticCurveTo(11, cy - 4.6 - (L.male ? .6 : 0), 13.7, cy - 3.2); g.quadraticCurveTo(11, cy - 3.6, 8.3, cy - 1.7); g.closePath(); g.fill();
    // 👃 burun kanadı, 💋 dudaklar
    g.strokeStyle = skD; g.lineWidth = .55; g.beginPath(); g.moveTo(14.6, cy + 6.4); g.quadraticCurveTo(14.2, cy + 7.6, 15.3, cy + 7.8); g.stroke();
    const lc = L.lipC || shade(sk, -.26);
    g.fillStyle = shade(lc, -.1); g.beginPath(); g.moveTo(14.9, cy + 8.9); g.lineTo(15 + up * .3, cy + 9.6); g.lineTo(14.4, cy + 11.1); g.quadraticCurveTo(13.6, cy + 10.9, 13.3, cy + 10.6); g.closePath(); g.fill();
    g.fillStyle = lc; g.beginPath(); g.moveTo(14.4, cy + 11.1); g.lineTo(14.9 + lo * .3, cy + 12.4); g.quadraticCurveTo(14.3, cy + 13.6, 13.3, cy + 12.6); g.lineTo(13.4, cy + 11.3); g.closePath(); g.fill();
    g.strokeStyle = shade(lc, -.45); g.lineWidth = .5; line(g, 14.4, cy + 11.1, 13 + (smile ? -.3 : 0), cy + 10.9 - (smile ? .7 : 0));
    // 💇 saç: kafatası + ense, uzun saç sırta iner
    const hb = cy + Math.max(8, looseHs(hs) ? L.hl : 4), s = sw * Math.min(1, L.hl / 30), fr = L.hf === 'bangs' ? [13.6, cy - 4.4] : L.hf === 'pixie' || L.hf === 'short' ? [12.4, cy - 9.5] : [12.9, cy - 7.6];
    g.fillStyle = L.hair; g.beginPath();
    cat(g, [fr, [11.6, cy - 13.6], [3, cy - 19.6], [-9.5, cy - 18], [-17.6, cy - 6], [-17.6 + s * .4, cy + Math.min(10, L.hl * .4)], [-16.8 + s, Math.max(cy + 6, hb - 3)], [-12 + s, hb], [-6.5 + s * .6, Math.max(cy + 5, hb - 4)], [-5.5, cy + 8.5], [-3.8, cy + 1], [1, cy - 5.5], [7, cy - 8], [10.5, cy - 7.4]], true);
    g.closePath(); const sg = g.createLinearGradient(14, cy - 18, -16, cy + 20); sg.addColorStop(0, shade(L.hair, .12)); sg.addColorStop(.5, L.hair); sg.addColorStop(1, shade(L.hair, -.25)); g.fillStyle = sg; g.fill();
    // tutamlar: alından enseye, uzun saçta sırta akan teller
    g.save(); g.clip(); for (let i = 0; i < (LOD ? 0 : 16); i++) { const u = i / 15; g.strokeStyle = i % 3 ? alpha(shade(L.hair, -.3), .22) : alpha(shade(L.hair, .35), .22); g.lineWidth = .35;
      g.beginPath(); g.moveTo(12 - u * 22, cy - 12 - Math.sin(u * Math.PI) * 6.5); g.quadraticCurveTo(-8 + u * 3, cy - 10 + u * 8, -16 + u * 10 + s * .5, hb - u * 5); g.stroke(); }
    soft(g, 2, cy - 15, 7, 2.4, shade(L.hair, .45), .35); dyeOv(g, L, -18, cy - 20, 14, Math.max(cy + 8, hb)); wetOv(g, L, -17, cy - 19, 12, Math.max(cy + 6, hb)); g.restore();
    hairSideExtra(g, L, cy, s);
    ell(g, -1.2, cy + 2.8, 2.3, 3.6, sk); soft(g, -1, cy + 3, 1.4, 2.4, skD, .55); soft(g, -.6, cy + 1.2, .9, 1.4, shade(sk, .2), .4);
    g.strokeStyle = alpha(skD, .55); g.lineWidth = .45; g.beginPath(); g.ellipse(-1.2, cy + 2.8, 2.3, 3.6, 0, Math.PI * .6, Math.PI * 1.95); g.stroke();
    g.lineWidth = .35; g.beginPath(); g.arc(-1, cy + 2.6, 1.1, Math.PI * .8, Math.PI * 1.9); g.stroke();
    if (L.T.has('Hoop Earrings')) { g.strokeStyle = '#e8c35a'; g.lineWidth = .8; g.beginPath(); g.arc(-1, cy + 8, 1.9, 0, Math.PI * 2); g.stroke(); }
    else if (L.T.has('Earrings')) ell(g, -1, cy + 6.7, .9, .9, '#e8c35a');
    earJ(g, L, -1, cy + 6.7, -1, TT);
    if (L.T.has('Glasses')) { g.strokeStyle = '#2a2230'; g.lineWidth = .9; g.beginPath(); g.ellipse(12, ey + .2, 2.3, 2, 0, 0, Math.PI * 2); g.stroke(); line(g, 9.7, ey - .3, -.5, ey + .2); }
    if (L.T.has('Nose Piercing')) ell(g, 15.6, cy + 6.9, .5, .5, '#e8c35a');
  }
  // 🎞️ hareket: her poz bir durum döndürür; pozlar arası lerpM ile yumuşak geçiş
  function lerpM(a, b, k) {
    if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * k;
    if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => lerpM(v, b[i], k));
    if (a && b && typeof a === 'object') { const o = {}; for (const key in b) o[key] = key in a ? lerpM(a[key], b[key], k) : b[key]; return o; }
    return k < .5 ? a : b;
  }
  /* 🧍 sabit yan (profil) pozlar — drawSide: legs [uzak, yakın] { hip uyluk öne +, kn diz bükümü, an bilek } derece, arms [uzak, yakın] [omuz öne +, dirsek], lean gövde öne +, seat oturak */
  const SIDE_P = {
    sidestand: { legs: [{ hip: -8, kn: 16, an: -6 }, { hip: 4, kn: 3, an: 0 }], arms: [[8, 14], [-35, 75]], lean: -.02, tilt: -.04, ex: 'smile', hg: ['relax', 'flat'] },
    // kavis: dirsekler alnın üstünde öne, eller başın arkasında; yakın kol da başın arkasında çizilir (nb)
    sidearch: { legs: [{ hip: 12, kn: 26, an: -12 }, { hip: -3, kn: 0, an: 0 }], arms: [[150, 130], [158, 124]], nb: 1, lean: -.1, tilt: -.16, ex: 'flirt', hg: ['open', 'open'] },
    sidesquat: { legs: [{ hip: 112, kn: 140, an: 30 }, { hip: 104, kn: 132, an: 26 }], arms: [[38, -24], [30, -16]], lean: .42, tilt: -.28, ex: 'flirt', hg: ['flat', 'flat'] },
    sidekneel: { legs: [{ hip: 4, kn: 92, an: -70 }, { hip: -2, kn: 88, an: -70 }], arms: [[18, 30], [8, 40]], lean: -.04, tilt: -.05, ex: 'soft', hg: ['flat', 'flat'] },
    sidesit: { legs: [{ hip: 84, kn: 34, an: 8 }, { hip: 90, kn: 4, an: 14 }], arms: [[-38, 0], [-30, 4]], lean: -.3, seat: 3.4, tilt: .12, ex: 'smile', hg: ['flat', 'flat'] },
    sidelean: { legs: [{ hip: -4, kn: 6, an: 0 }, { hip: 6, kn: 8, an: 0 }], arms: [[-20, 10], [-14, 6]], lean: .62, tilt: -.42, ex: 'kiss', hg: ['flat', 'flat'] },
    // 🛏️ yüzüstü: gövde yatay (baş önde), dirsekler yerde, eller çenenin altında, bacaklar havada sallanır (kick)
    prone: { legs: [{ hip: -78, kn: 112, an: 24 }, { hip: -74, kn: 84, an: 14 }], arms: [[-34, 158], [-32, 160]], lean: 1.48, seat: 10, kick: 1, tilt: .05, ex: 'flirt', hg: ['fist', 'fist'] }
  };
  const SIDE = new Set(['walk', ...Object.keys(SIDE_P)]);
  function motion(pose, t, L) {
    const SP = SIDE_P[pose];
    if (SP) return { ph: 0, legs: SP.kick ? SP.legs.map((l, i) => ({ ...l, kn: l.kn + Math.sin(t * 1.6 + i * Math.PI) * 14 })) : SP.legs, arms: SP.arms, nb: SP.nb || 0, lean: SP.lean, seat: SP.seat || 0, tilt: SP.tilt + Math.sin(t * .6) * .01, hairSw: Math.sin(t * .9) * .5, eye: [0, 0, 0], smile: 0, E: exprOf(SP.ex), hg: SP.hg };
    // 🚶 yürüyüş: adım döngüsü ~0.95 Hz (dakikada ≈ 114 adım)
    if (pose === 'walk') { const q = t * .95; return { ph: q % 1, tilt: Math.sin(q * 4 * Math.PI) * .01, hairSw: -1.2 - Math.cos(q * 4 * Math.PI) * .8, eye: [.5, 0, 0], smile: 0 }; }
    const sx = L.sh - 1.7, b = Math.sin(t * 1.7), ws = clamp(Math.sin(t * .28 + L.seed) * 2.2, -1, 1);
    // el hedefi: gövde koordinatı → nominal omuzdan uzaklık
    // ✋ dinlenen kollar: dirsek hafif bükük; ağırlık tarafındaki el uyluğun önüne gelir, boştaki kol gevşek sarkar (iki kol aynı durmaz)
    const rel = (sd, x, y) => [x - sd * sx, y + 82], wt = sd => clamp(sd * ws, 0, 1), rest = sd => [sd * (2 - wt(sd) * 1.4) + Math.sin(t * .9 + sd) * .25, 29.7 - wt(sd) * 1.1 + b * .15];
    // 🧍 duruş: ağırlık bir bacakta (kontrapost) — o taraf kalça yukarı, omuz aşağı, gövde ters yöne kayar; boştaki ayak öne ve yana
    const M = {
      shift: ws * 2, hipLift: ws * 1.7, shLift: ws * 1.1, drop: 0, breath: (b + 1) * .3,
      feet: [[-3 - 2.2 * Math.max(0, ws), -4 + .9 * Math.max(0, ws)], [3 + 2.2 * Math.max(0, -ws), -4 + .9 * Math.max(0, -ws)]],
      hands: [rest(-1), rest(1)], elb: [[-1, .4], [1, .4]], tilt: Math.sin(t * .6 + L.seed) * .035 - ws * .03, hairSw: Math.sin(t * .9) * .6,
      eye: [Math.round(Math.sin(t * .37 + L.seed) * 2) / 2 * .8, 0, 0], smile: 0, sit: 0, sip: 0,
      // yaw baş dönüşü (¾), kneel diz çökme, floor yerde bağdaş, lie uzanma, bow öne eğilme, turn gövde yan dönük, behind eller arkada
      // bend omurga yana bükülme (radyan, + sağa) · neck boyun eklemi (hafif canlı salınım) · kd diz yönü [sol, sağ] (+ dışa, − içe) · fp ayak ucu uzatma 0–1 · fr ayak dönüşü · wr bilek açısı [sol, sağ] (+ başparmak tarafı yukarı)
      yaw: 0, kneel: 0, floor: 0, lie: 0, bow: 0, fore: 0, turn: 0, behind: 0, squat: 0, legup: 0, back: 0, look: 0, bend: 0, neck: Math.sin(t * .5 + L.seed * 1.3) * .03, ex: '',
      // ✋ el hareketi [sol, sağ]: relax / flat / open / fist / point / peace / grip
      hg: ['relax', 'relax']
    };
    M.yaw = M.eye[0] * .15;
    if (pose === 'wave') { M.hands[1] = rel(1, sx + 5.5 + Math.sin(t * 9) * 2.2, -96); M.elb[1] = [1, .3]; Object.assign(M, { tilt: .06, neck: .07, wr: [0, -.25], smile: 1, eye: [0, 0, 0] }); }
    else if (pose === 'phone') { const sc = Math.sin(t * 5) > .6 ? Math.sin(t * 25) * .5 : 0; M.hands[1] = rel(1, 2.6, -71 + sc); M.elb[1] = [.6, 1]; Object.assign(M, { tilt: .07, neck: .1, wr: [0, .2], eye: [.4, 1.2, 0] }); }
    else if (pose === 'drink') {
      // 4.5 sn'de bir yudum: bardak ağza kalkar, baş geriye, gözler kapanır
      const c = (t % 4.5) / 4.5, up = ss((c - .1) / .15) - ss((c - .55) / .15);
      M.hands[1] = rel(1, sx + 2.6 - up * (sx + 1.2), -60 - up * 28.5); M.elb[1] = [1, .8];
      Object.assign(M, { tilt: -up * .08, neck: .04 - up * .08, wr: [0, .15 + up * .2], eye: [0, -up * .6, up > .75 ? 1 : 0], smile: up < .3 ? 1 : 0, sip: up });
    } else if (pose === 'dance') {
      // 120 bpm: kalça yana kayar ve eğilir, vuruşta dizler bükülür; 4 sn'de bir figür değişir
      const bt = t * Math.PI * 2, h = Math.sin(bt), bn = Math.abs(Math.sin(bt * 2)), m = Math.floor(t / 4) % 3;
      Object.assign(M, { shift: h * 2.4, hipLift: h * 1.6, shLift: -h * .4, bend: -h * .07, neck: h * .05, kd: [.3, .3], drop: 2.2 * (1 - bn), feet: [[-4.8, -4], [4.8, -4]], smile: 1, tilt: h * .07, hairSw: h * 3, eye: [h * .6, 0, 0] });
      const mv = i => i === 0 ? { hands: [rel(-1, -(sx + 3) - h * 2, -100), rel(1, sx + 3 - h * 2, -100)], elb: [[-1, .2], [1, .2]] }
        : i === 1 ? (a => ({ hands: [rel(-1, -(sx + 2), -52 - (1 - a) * 46), rel(1, sx + 2, -52 - a * 46)], elb: [[-1, .3], [1, .3]] }))((h + 1) / 2)
          : { hands: [rel(-1, -(L.ww + 3), -59), rel(1, L.ww + 3, -59)], elb: [[-1, -.3], [1, -.3]] };
      Object.assign(M, lerpM(mv(m), mv((m + 1) % 3), ss(((t % 4) - 3.6) / .4)));
    } else if (pose === 'sit') {
      Object.assign(M, { sit: 1, shift: 0, hipLift: 0, shLift: 0, feet: [[-4.6 + Math.sin(t * 1.6) * .6, -4], [4.6 + Math.sin(t * 1.6 + 1.7) * .6, -4]], hands: [rel(-1, -2.6, -47.5), rel(1, 3.4, -49)], elb: [[-1, .2], [1, .2]], tilt: .05, neck: .05, wr: [.2, .2] });
    }
    // 📸 profil pozları: kameraya bakar, nefes ve göz kırpma sürer
    // ¾ dönen başta gözler kameraya döner (bakış yaw'ın tersine)
    else if (pose === 'smile') Object.assign(M, { smile: 1, tilt: .05 + Math.sin(t * .6) * .015, neck: .05, eye: [0, 0, 0], yaw: .14, ex: 'smile' });
    else if (pose === 'hip') { M.hands[1] = rel(1, L.ww + 2.8, -59); M.elb[1] = [1, -.2]; Object.assign(M, { shift: 1.8, hipLift: 1.4, shLift: .8, bend: -.05, wr: [0, .45], neck: -.06, drop: .6, kd: [-.45, 0], fp: [.25, 0], fr: [-.15, 0], smile: 1, tilt: -.05, eye: [0, 0, 0], feet: [[-4.6, -3.4], [2.6, -4]], yaw: -.16, ex: 'smirk' }); }
    else if (pose === 'hair') { M.hands[0] = rel(-1, -(sx + 1.4), -95.5); M.elb[0] = [-1, -.6]; Object.assign(M, { smile: 1, tilt: -.09, neck: -.1, bend: .04, wr: [-.3, 0], drop: .5, kd: [0, -.4], eye: [0, 0, 0], shift: -1, hipLift: -.8, yaw: -.22, ex: 'soft' }); }
    else if (pose === 'chin') { M.hands[1] = rel(1, 1.6, -84.2); M.elb[1] = [.4, 1]; M.hands[0] = rel(-1, 1.2, -66); M.elb[0] = [-.6, 1]; Object.assign(M, { tilt: .06, neck: .08, wr: [.2, .35], eye: [0, 0, 0], smile: .6, yaw: .2, ex: 'soft' }); }
    else if (pose === 'kiss') { M.hands[1] = rel(1, 2.5, -87.4); M.elb[1] = [.6, 1]; Object.assign(M, { tilt: .07, neck: .06, wr: [0, -.25], eye: [0, 0, 0], smile: 0, yaw: .15, ex: 'kiss' }); }
    else if (pose === 'shy') { M.hands = [rel(-1, -1.8, -57.5), rel(1, 1.8, -57.5)]; M.elb = [[-1, .6], [1, .6]]; Object.assign(M, { tilt: .1, eye: [0, .7, 0], smile: 1, feet: [[-3, -4], [3, -4]], drop: 1.4, kd: [-.55, -.55], fr: [-.2, .2], neck: .12, yaw: -.25, ex: 'shy' }); }
    else if (pose === 'cross') { M.hands = [rel(-1, sx - 4.5, -66.5), rel(1, -(sx - 4.5), -67.6)]; M.elb = [[-1, .3], [1, .3]]; Object.assign(M, { tilt: -.03, neck: -.05, wr: [.15, .15], eye: [0, 0, 0], smile: 0, ex: 'smirk' }); }
    else if (pose === 'selfie') { M.hands[1] = rel(1, sx + 6, -97.5); M.elb[1] = [1, .2]; Object.assign(M, { tilt: -.06, neck: -.08, wr: [0, -.2], eye: [.6, -.3, 0], smile: 1, yaw: .2, ex: 'wink' }); }
    // 🆕 v1238 pozları
    else if (pose === 'lean') { M.hands = [rel(-1, -(L.ww + .6), -55), rel(1, L.ww + .6, -55)]; M.elb = [[-1, -.2], [1, -.2]]; Object.assign(M, { behind: 1, shift: 2.2, hipLift: 1.8, shLift: 1, bend: -.05, neck: -.08, drop: .7, kd: [0, -.5], fp: [0, .3], fr: [0, .2], feet: [[1.2, -4], [-1.8, -4.4]], tilt: -.06, yaw: -.2, eye: [0, 0, 0], ex: 'flirt' }); }
    else if (pose === 'head' || pose === 'lie') { M.hands = [rel(-1, -3.2, -97), rel(1, 3.2, -97)]; M.elb = [[-1, -.7], [1, -.7]]; Object.assign(M, { tilt: pose === 'lie' ? .12 : .04, neck: pose === 'lie' ? .1 : .05, eye: [0, 0, 0], yaw: pose === 'lie' ? .18 : -.12, ex: pose === 'lie' ? 'flirt' : 'smile', lie: pose === 'lie' ? 1 : 0, ...(pose === 'lie' ? { shift: 0, hipLift: .8, shLift: 0, feet: [[-1.2, -4], [1.6, -4.4]] } : {}) }); }
    else if (pose === 'stretch') { const y = ss(((t % 5) / 5) * 3) - ss(((t % 5) / 5) * 3 - 2); M.hands = [rel(-1, -1.5, -88 - y * 25), rel(1, 1.5, -88 - y * 25)]; M.elb = [[-1, -.4], [1, -.4]]; Object.assign(M, { tilt: -.05 * y, neck: -.06 * y, wr: [-.3 * y, -.3 * y], eye: [0, -.3, 0], breath: .6 + y * .4, shift: .6, ex: y > .6 ? 'yawn' : 'sleepy' }); }
    else if (pose === 'heart') { M.hands = [rel(-1, -1.4, -73), rel(1, 1.4, -73)]; M.elb = [[-1, .5], [1, .5]]; Object.assign(M, { tilt: .07, neck: .08, wr: [.25, .25], eye: [0, 0, 0], yaw: .1, smile: 1, ex: 'smile' }); }
    else if (pose === 'peace') { M.hands[1] = rel(1, sx + 2.2, -94); M.elb[1] = [1, .4]; Object.assign(M, { tilt: -.08, neck: -.08, wr: [0, -.2], drop: .5, kd: [-.4, 0], fp: [.2, 0], eye: [0, 0, 0], yaw: -.1, smile: 1, ex: 'wink', shift: 1.2, hipLift: 1 }); }
    else if (pose === 'blow') { const c = (t % 3) / 3, k = ss((c - .25) / .2); M.hands[1] = rel(1, 2.5 + k * (sx + 6), -87.4 + k * 2.5); M.elb[1] = [.6 + k * .4, 1 - k * .6]; Object.assign(M, { tilt: .07 - k * .05, neck: .06 - k * .04, wr: [0, -.25 + k * .1], eye: [0, 0, 0], yaw: .15, ex: lerpM(exprOf('kiss'), exprOf('smile'), ss((c - .4) / .2)), blow: c }); }
    else if (pose === 'twirl') { M.hands[1] = rel(1, sx + .4 + Math.cos(t * 4) * .9, -91 + Math.sin(t * 4) * .9); M.elb[1] = [1, -.4]; Object.assign(M, { tilt: .1, neck: .1, wr: [0, -.3], drop: .5, kd: [0, -.4], fp: [0, .2], eye: [-.4, .2, 0], yaw: .22, ex: 'flirt', shift: -1.2, hipLift: -1 }); }
    else if (pose === 'bend') { M.hands = [rel(-1, -(L.hw * .55), -47), rel(1, L.hw * .55, -47)]; M.elb = [[-1, .2], [1, .2]]; Object.assign(M, { bow: 5, drop: 3, kd: [-.25, -.25], neck: .06, wr: [.2, .2], tilt: .06, eye: [0, -.4, 0], feet: [[-4.4, -4], [4.4, -4]], shift: 0, hipLift: 0, shLift: 0, smile: 1, ex: 'flirt' }); }
    else if (pose === 'kneel') { M.hands = [rel(-1, -4.6, -46), rel(1, 4.6, -46)]; M.elb = [[-1, .3], [1, .3]]; Object.assign(M, { kneel: 1, shift: 0, hipLift: 0, shLift: 0, tilt: .08, neck: .08, wr: [.2, .2], eye: [0, -.3, 0], yaw: .1, ex: 'soft' }); }
    else if (pose === 'floor') { M.hands = [rel(-1, -13.5, -50), rel(1, 13.5, -50)]; M.elb = [[-1, .3], [1, .3]]; Object.assign(M, { floor: 1, shift: 0, hipLift: 0, shLift: 0, tilt: -.05, neck: -.06, wr: [-.3, -.3], eye: [0, 0, 0], yaw: .12, ex: 'smile' }); }
    else if (pose === 'over') { M.hands[1] = rel(1, L.ww + 2.4, -58); M.elb[1] = [1, -.2]; Object.assign(M, { turn: 1, shift: 1.6, hipLift: 1.4, shLift: -1.2, neck: -.08, wr: [0, .45], drop: .6, kd: [0, -.45], fp: [0, .25], feet: [[-1.2, -4], [3.4, -4.4]], tilt: -.1, eye: [0, 0, 0], yaw: .5, ex: 'flirt' }); }
    else if (pose === 'laugh') { const h = Math.sin(t * 11) * .012; M.hands = [rel(-1, -2, -60), rel(1, 4.2, -84.2)]; M.elb = [[-1, .5], [.4, 1]]; Object.assign(M, { tilt: -.08 + h, neck: -.07, wr: [.15, .3], eye: [0, 0, 0], yaw: .12, ex: 'laugh', breath: .6 + Math.abs(Math.sin(t * 11)) * .5 }); }
    else if (pose === 'think') { M.hands[1] = rel(1, 1.6, -85.4); M.elb[1] = [.4, 1]; M.hands[0] = rel(-1, 1.4, -66); M.elb[0] = [-.6, 1]; Object.assign(M, { tilt: -.07, neck: -.08, wr: [.2, .4], eye: [.6, -1.1, 0], yaw: -.15, ex: { sm: .15, br: .3, bi: .2, sk: .35 } }); }
    // 💋 v1245 çekici pozlar (pin-up / oyun yükleme ekranı tarzı; giyinik ya da iç çamaşırlı)
    else if (pose === 'pinup') { M.hands = [rel(-1, -3.2, -97), rel(1, L.ww + 2.8, -59)]; M.elb = [[-1, -.7], [1, -.2]]; Object.assign(M, { shift: 2.4, hipLift: 2, shLift: 1.2, bend: -.06, neck: -.1, wr: [0, .45], drop: .6, kd: [0, -.5], fp: [0, .3], fr: [0, .2], feet: [[1.4, -4], [-1.8, -4.3]], tilt: -.08, yaw: .15, eye: [0, 0, 0], ex: 'wink' }); }
    else if (pose === 'arch' || pose === 'kneelarch') { M.hands = [rel(-1, -(sx - 1.5), -99), rel(1, sx - 1.5, -99)]; M.elb = [[-1, -.8], [1, -.8]]; Object.assign(M, { breath: 1.3, tilt: -.12, neck: -.1, yaw: -.1, eye: [0, -.2, 0], ex: 'flirt', ...(pose === 'kneelarch' ? { kneel: 1, shift: 0, hipLift: 0, shLift: 0 } : { shift: 1.8, hipLift: 1.6, bend: -.05, drop: .6, kd: [0, -.5], fp: [0, .3], feet: [[-1.2, -4], [3.6, -4.4]] }) }); }
    else if (pose === 'tease') { M.hands = [rel(-1, -(L.ww + 2.6), -58), rel(1, 2.5, -87.4)]; M.elb = [[-1, -.2], [.6, 1]]; Object.assign(M, { turn: 1, shift: 2.6, hipLift: 2.2, shLift: -1.5, neck: -.1, wr: [.45, -.25], drop: .6, kd: [0, -.5], fp: [0, .3], feet: [[-1, -4], [3.6, -4.4]], tilt: -.12, yaw: .6, eye: [0, 0, 0], ex: 'smirk' }); }
    else if (pose === 'squat') { M.hands = [rel(-1, -11, -47), rel(1, 11, -47)]; M.elb = [[-1, .3], [1, .3]]; Object.assign(M, { squat: 1, shift: 0, hipLift: 0, shLift: 0, tilt: .06, neck: .06, wr: [.25, .25], yaw: .1, eye: [0, -.3, 0], ex: 'flirt' }); }
    else if (pose === 'lounge') { M.hands = [rel(-1, -3.2, -97), rel(1, L.ww + 2.6, -58)]; M.elb = [[-1, -.7], [1, -.2]]; Object.assign(M, { lie: 1, tilt: .12, neck: .1, wr: [0, .45], yaw: .2, eye: [0, 0, 0], ex: 'wink', hipLift: 1, feet: [[-1.2, -4], [1.6, -4.4]] }); }
    else if (pose === 'bendkiss') { M.hands = [rel(-1, -(L.hw * .45), -47), rel(1, L.hw * .45, -47)]; M.elb = [[-1, .3], [1, .3]]; Object.assign(M, { bow: 7, drop: 3, kd: [-.3, -.3], neck: .08, wr: [.2, .2], tilt: .08, yaw: .1, eye: [0, -.6, 0], feet: [[-4.4, -4], [4.4, -4]], shift: 0, hipLift: 0, shLift: 0, ex: 'kiss' }); }
    else if (pose === 'legup') { M.hands = [rel(-1, -(L.ww + .6), -55), rel(1, L.ww + .6, -55)]; M.elb = [[-1, -.2], [1, -.2]]; Object.assign(M, { behind: 1, legup: 1, shift: -1.6, hipLift: -1.2, shLift: -.6, neck: .08, tilt: .07, yaw: -.18, eye: [0, 0, 0], ex: 'smirk', feet: [[-1.6, -4], [1.6, -4]] }); }
    // 📸 v1259 pozları: eğilip kameraya bakma, yukarıdan selfie, ayna selfiesi, masaya eğilme, duvara yaslanma
    else if (pose === 'bendlook') { M.hands = [rel(-1, -(L.hw * .6), -34), rel(1, L.hw * .6, -34)]; M.elb = [[-1, -.3], [1, -.3]]; Object.assign(M, { fore: .42, bow: 2, drop: 10, kd: [-.3, -.3], neck: -.06, wr: [.2, .2], tilt: -.07, yaw: .08, eye: [0, -.9, 0], feet: [[-6.4, -4], [6.4, -4]], shift: 1.2, hipLift: 1, shLift: 0, ex: 'flirt' }); }
    else if (pose === 'selfiehigh') { M.hands = [rel(-1, -(L.ww + 2.8), -59), rel(1, sx + 10, -106)]; M.elb = [[-1, -.2], [1, .1]]; Object.assign(M, { tilt: .08, neck: .1, wr: [.45, -.2], drop: .5, kd: [-.4, 0], eye: [0, -1, 0], shift: 1, hipLift: 1, ex: 'kiss' }); }
    else if (pose === 'mirror') { M.hands = [rel(-1, -(L.ww + 2.8), -59), rel(1, 3.5, -91)]; M.elb = [[-1, -.2], [1, .5]]; Object.assign(M, { shift: -2.4, hipLift: -2, shLift: -1.2, neck: .08, wr: [.45, .2], drop: .6, kd: [-.5, 0], fp: [.3, 0], fr: [-.2, 0], feet: [[-1.4, -4.3], [1.8, -4]], tilt: .06, yaw: .18, eye: [0, .3, 0], ex: 'smirk' }); }
    else if (pose === 'table') { M.hands = [rel(-1, 3, -63), rel(1, 1.6, -84.2)]; M.elb = [[-1, .3], [.4, 1]]; Object.assign(M, { bow: 6, tilt: .08, neck: .1, wr: [.3, .35], yaw: .12, eye: [0, -.3, 0], shift: 0, hipLift: 0, shLift: 0, ex: 'soft' }); }
    else if (pose === 'wall') { M.hands = [rel(-1, sx - 4.5, -66.5), rel(1, -(sx - 4.5), -67.6)]; M.elb = [[-1, .3], [1, .3]]; Object.assign(M, { legup: 1, shift: -1.6, hipLift: -1.2, shLift: -.6, neck: -.06, wr: [.15, .15], tilt: -.04, yaw: -.15, eye: [0, 0, 0], ex: 'smirk', feet: [[-1.6, -4], [1.6, -4]] }); }
    // 🧊 A-poz (3D model + iskelet için, tools/fig-export.html, carmen-studio.html): kollar ~45° açık ve tam düz (hedef kol boyunun 31.5 biraz ötesinde), eller düz, bacaklar hafif ayrık; apose-back aynısı arkadan, baş dönmez
    else if (pose === 'apose') { M.hands = [rel(-1, -(sx + 22.5), -59.5), rel(1, sx + 22.5, -59.5)]; M.elb = [[-1, .4], [1, .4]]; Object.assign(M, { shift: 0, hipLift: 0, shLift: 0, tilt: 0, neck: 0, yaw: 0, eye: [0, 0, 0], smile: 1, ex: 'smile', hg: ['flat', 'flat'], feet: [[-5, -4], [5, -4]] }); }
    else if (pose === 'back' || pose === 'backarch' || pose === 'backkneel' || pose === 'apose-back') {
      if (pose === 'apose-back') { M.hands = [rel(-1, -(sx + 22.5), -59.5), rel(1, sx + 22.5, -59.5)]; M.elb = [[-1, .4], [1, .4]]; Object.assign(M, { shift: 0, hipLift: 0, shLift: 0, tilt: 0, hg: ['flat', 'flat'], feet: [[-5, -4], [5, -4]] }); }
      else if (pose === 'backarch') { M.hands = [rel(-1, -(sx - 1.5), -99), rel(1, sx - 1.5, -99)]; M.elb = [[-1, -.8], [1, -.8]]; Object.assign(M, { shift: 2, hipLift: 1.8, drop: .6, kd: [0, -.5], fp: [0, .3], feet: [[-1.2, -4], [3.6, -4.4]], tilt: -.06 }); }
      else if (pose === 'backkneel') { M.hands = [rel(-1, -4.6, -46), rel(1, 4.6, -46)]; M.elb = [[-1, .3], [1, .3]]; Object.assign(M, { kneel: 1, shift: 0, hipLift: 0, shLift: 0, tilt: -.04 }); }
      else { M.hands = [rel(-1, -(L.ww + 2.8), -59), rel(1, sx + 1.6, -52)]; M.elb = [[-1, -.2], [1, .4]]; Object.assign(M, { shift: 2.4, hipLift: 2, shLift: -1, wr: [.45, 0], drop: .6, kd: [0, -.5], fp: [0, .3], feet: [[-1, -4], [3.8, -4.4]], tilt: -.05 }); }
      Object.assign(M, { back: 1, look: pose === 'apose-back' ? 0 : 1, yaw: 0, eye: [0, 0, 0], ex: 'flirt' });
    }
    // ↗️ ¾ açı: gövde yana döner, baş kameraya
    else if (pose === 'three' || pose === 'threehair') {
      M.hands[1] = rel(1, L.ww + 2.6, -59); M.elb[1] = [1, -.2]; if (pose === 'threehair') { M.hands[0] = rel(-1, -(sx + 1.4), -95.5); M.elb[0] = [-1, -.6]; }
      Object.assign(M, { turn: .6, yaw: .38, shift: 2, hipLift: 1.7, shLift: -.8, neck: pose === 'three' ? -.06 : -.09, wr: [pose === 'threehair' ? -.3 : 0, .45], drop: .6, kd: [0, -.45], fp: [0, .25], feet: [[-1.4, -4], [3.4, -4.4]], tilt: -.05, eye: [0, 0, 0], ex: pose === 'three' ? 'smile' : 'flirt' });
    }
    // ✋ poza göre el hareketi (0 = gevşek)
    const HG = { wave: [0, 'open'], phone: [0, 'grip'], drink: [0, 'grip'], selfie: [0, 'grip'], hip: [0, 'flat'], hair: ['flat', 0], chin: ['flat', 'fist'], kiss: [0, 'flat'], shy: ['flat', 'flat'],
      cross: ['flat', 'flat'], stretch: ['open', 'open'], heart: ['grip', 'grip'], peace: [0, 'peace'], blow: [0, (M.blow || 0) > .5 ? 'open' : 'flat'], twirl: [0, 'point'], laugh: ['flat', 'flat'],
      think: ['flat', 'point'], bend: ['flat', 'flat'], kneel: ['flat', 'flat'], floor: ['flat', 'flat'], sit: ['flat', 'flat'], head: ['open', 'open'], lie: ['open', 'open'], dance: ['open', 'open'], over: [0, 'flat'],
      pinup: ['open', 'flat'], arch: ['open', 'open'], kneelarch: ['open', 'open'], tease: ['flat', 'point'], squat: ['flat', 'flat'], lounge: ['open', 'flat'], bendkiss: ['flat', 'flat'],
      back: ['flat', 'relax'], backarch: ['open', 'open'], backkneel: ['flat', 'flat'], three: [0, 'flat'], threehair: ['flat', 'flat'],
      bendlook: ['flat', 'flat'], selfiehigh: ['flat', 'grip'], mirror: ['flat', 'grip'], table: ['flat', 'fist'], wall: ['flat', 'flat'] };
    M.hg = (HG[pose] || [0, 0]).map(v => v || 'relax');
    // ¾ başta gözler kameraya döner; ifade adı ya da nesnesi → tam ifade (pozlar arası yumuşak geçsin diye her alan dolu)
    if (M.yaw && pose !== 'twirl' && pose !== 'think') M.eye = [clamp(M.eye[0] - M.yaw * 1.4, -1.5, 1.5), M.eye[1], M.eye[2]];
    M.E = exprOf(M.ex || (M.smile > .5 ? 'smile' : 'neutral'));
    if (!M.ex && M.smile > 0 && M.smile <= .5) M.E.sm = M.smile * .7;
    // 💫 v1297 kişiliğin dinlenme ifadesi (yalnız pozun kendi ifadesi yokken)
    if (!M.ex && M.smile <= .5 && L && L.rest) for (const k in L.rest) M.E[k] = (M.E[k] || 0) + L.rest[k];
    return M;
  }
  /* 👗 kıyafet çizim tanımları (js/data/clothes.js id'leri). s: yuva (top / bot / dress / bra / pan / sock / col)
   * top / dress: sl kol (none / cap / short / long), nk yaka (crew / scoop / v / deep / square / collar / strap / tube / high / vest / open), ln boy (crop / waist / hip / thigh / corset / body)
   * bot: k (pants / leg / shorts / skirt), h etek ucu (gövde y), fl etek açılması, w paça genişliği · dress k: (dress) / swim / bikini / robe / cat / coat / wrap / mermaid / harness / set / acc
   * c renk (yoksa karakter rengi), sh saydamlık, gl parlak, lace dantel, knit örgü, st çizgili, bt düğme, pat desen, acc aksesuar (kulak, boynuz, şapka, kanat, kuyruk…) */
  const GARM = {
    // 👚 üst
    tisort: { s: 'top', sl: 'short', nk: 'crew', ln: 'hip' }, crop: { s: 'top', sl: 'none', nk: 'strap', ln: 'crop' }, gomlek: { s: 'top', sl: 'long', nk: 'collar', ln: 'hip', bt: 1, c: '#f4f4f2' },
    bluz: { s: 'top', sl: 'short', nk: 'v', ln: 'waist', gl: 1 }, kazak: { s: 'top', sl: 'long', nk: 'crew', ln: 'thigh', knit: 1, wide: 1 }, askili: { s: 'top', sl: 'none', nk: 'strap', ln: 'hip' },
    dekolte: { s: 'top', sl: 'cap', nk: 'deep', ln: 'waist' }, transparan: { s: 'top', sl: 'long', nk: 'v', ln: 'waist', sh: .42, c: '#f4f4f4' },
    korse: { s: 'top', sl: 'none', nk: 'tube', ln: 'corset', lace: 1, lacing: 1, c: '#18151b' }, buster: { s: 'top', sl: 'none', nk: 'tube', ln: 'corset', gl: 1, zip: 1, c: '#15131a' },
    hirka: { s: 'top', sl: 'long', nk: 'open', ln: 'thigh', knit: 1, inner: '#efe6dc' }, body: { s: 'top', sl: 'none', nk: 'deep', ln: 'body', lace: 1, c: '#1b1b1f' },
    emzirmebluz: { s: 'top', sl: 'short', nk: 'v', ln: 'hip', bt: 1 }, ofisgomlek: { s: 'top', sl: 'long', nk: 'collar', ln: 'waist', bt: 1, c: '#f6f6f4' },
    satengomlek: { s: 'top', sl: 'long', nk: 'collar', ln: 'waist', bt: 1, gl: 1 }, cizgili: { s: 'top', sl: 'long', nk: 'collar', ln: 'hip', bt: 1, st: 1, c: '#f2f4f8' },
    ipekbluz: { s: 'top', sl: 'short', nk: 'v', ln: 'waist', gl: 1 }, blazer: { s: 'top', sl: 'long', nk: 'open', ln: 'hip', inner: '#f4f1ec', lapel: 1 },
    yelek: { s: 'top', sl: 'none', nk: 'vest', ln: 'waist', bt: 1, inner: '#f4f1ec' },
    // 👖 alt
    hamiletayt: { s: 'bot', k: 'leg', w: 1.02, hi: 1 }, kot: { s: 'bot', k: 'pants', w: 1.04, c: '#3b5b8c', seam: 1 }, mini: { s: 'bot', k: 'skirt', h: -40, fl: 2 },
    kalem: { s: 'bot', k: 'skirt', h: -29, fl: -.4 }, tayt: { s: 'bot', k: 'leg', w: 1.02, c: '#1c1b20' }, sort: { s: 'bot', k: 'shorts', f: .3, c: '#4a6fa5', seam: 1 },
    deri: { s: 'bot', k: 'pants', w: 1.03, c: '#16141a', gl: 1 }, esofman: { s: 'bot', k: 'pants', w: 1.16, c: '#7a7f88', cuff: 1 }, plise: { s: 'bot', k: 'skirt', h: -40, fl: 4, pleat: 1 },
    yirtmac: { s: 'bot', k: 'skirt', h: -20, fl: 1, slit: 1 }, palazzo: { s: 'bot', k: 'pants', w: 1.2, flare: 1 }, pareo: { s: 'bot', k: 'skirt', h: -28, fl: 2, wrap: 1, sh: .8 },
    yuksekkalem: { s: 'bot', k: 'skirt', h: -29, fl: -.4, hi: 1 }, derikalem: { s: 'bot', k: 'skirt', h: -29, fl: -.4, c: '#16141a', gl: 1 }, midi: { s: 'bot', k: 'skirt', h: -20, fl: 2.5 },
    ofisyirtmac: { s: 'bot', k: 'skirt', h: -27, fl: -.3, slit: 1 }, kumas: { s: 'bot', k: 'pants', w: 1.08, crease: 1 },
    // 👗 elbise / tek parça / kostüm
    hamileelbise: { s: 'dress', h: -22, fl: 4, nk: 'scoop', sl: 'short' }, yazlik: { s: 'dress', h: -34, fl: 4, nk: 'strap', sl: 'none', pat: 'dots' },
    minielbise: { s: 'dress', h: -41, fl: 1.5, nk: 'scoop', sl: 'none' }, gece: { s: 'dress', h: -2, fl: 3, nk: 'deep', sl: 'none', gl: 1 }, sirt: { s: 'dress', h: -28, fl: 1, nk: 'high', sl: 'none' },
    yirtmacli: { s: 'dress', h: -2, fl: 1.5, nk: 'v', sl: 'none', slit: 1 }, triko: { s: 'dress', h: -32, fl: 0, nk: 'crew', sl: 'long', knit: 1 },
    gomlekelbise: { s: 'dress', h: -34, fl: 1, nk: 'collar', sl: 'short', bt: 1, belt: 1 }, saten: { s: 'dress', h: -38, fl: 1, nk: 'strap', sl: 'none', gl: 1 },
    kombinezon: { s: 'dress', h: -40, fl: 1, nk: 'strap', sl: 'none', lace: 1, sh: .75, c: '#1b1b1f' }, bornoz: { s: 'dress', k: 'robe', h: -30, sl: 'long', c: '#f2efe9', knit: 1 },
    mayo: { s: 'dress', k: 'swim', nk: 'scoop' }, monokini: { s: 'dress', k: 'swim', nk: 'scoop', cut: 1 }, dekoltemayo: { s: 'dress', k: 'swim', nk: 'deep' }, yanacik: { s: 'dress', k: 'swim', nk: 'scoop', cut: 1 },
    kafesmayo: { s: 'dress', k: 'swim', nk: 'scoop', cage: 1 }, slingshot: { s: 'dress', k: 'swim', nk: 'deep', cut: 1 },
    denizkizi: { s: 'dress', k: 'bikini', c: '#2bb3a3', gl: 1 }, kabukbikini: { s: 'dress', k: 'bikini', c: '#f1d9c6', gl: 1 }, incibikini: { s: 'dress', k: 'bikini', c: '#f5f0e6', gl: 1 },
    cankurtaran: { s: 'dress', k: 'swim', nk: 'scoop', c: '#e53935' }, cicekbikini: { s: 'dress', k: 'bikini', c: '#ff7043', pat: 'flowers' }, deribikini: { s: 'dress', k: 'bikini', c: '#16141a', gl: 1 },
    altinbikini: { s: 'dress', k: 'bikini', c: '#d4af37', gl: 1 }, neonbikini: { s: 'dress', k: 'bikini', c: '#39ff14' }, yildizbikini: { s: 'dress', k: 'bikini', c: '#1e3a8a', pat: 'stars' },
    boyabikini: { s: 'dress', k: 'bikini', c: '#ff6ec7', pat: 'dots' }, kilif: { s: 'dress', h: -28, fl: -.3, nk: 'square', sl: 'none' }, ofistakim: { s: 'dress', h: -28, fl: -.2, nk: 'open', sl: 'long', inner: '#f4f1ec', lapel: 1 },
    kedikost: { s: 'dress', k: 'swim', nk: 'scoop', c: '#1b1b1f', acc: ['ears:cat', 'tail:cat'] }, tavsankost: { s: 'dress', k: 'swim', nk: 'tube', c: '#1b1b1f', acc: ['ears:bunny', 'tail:bunny', 'collar'] },
    tilkikost: { s: 'dress', k: 'swim', nk: 'scoop', c: '#e07a2f', acc: ['ears:fox', 'tail:fox'] }, kopekkost: { s: 'dress', k: 'acc', acc: ['ears:dog', 'collar'] },
    unikornkost: { s: 'dress', k: 'swim', nk: 'scoop', c: '#f8e1f4', acc: ['horn'] }, kurtkost: { s: 'dress', k: 'swim', nk: 'scoop', c: '#5b5f66', acc: ['ears:wolf', 'tail:wolf'] },
    demonkost: { s: 'dress', k: 'swim', nk: 'deep', c: '#7f0d1e', gl: 1, acc: ['horns', 'wings:bat', 'tail:devil'] }, koyunkost: { s: 'dress', k: 'swim', nk: 'scoop', c: '#f4f1ea', knit: 1, acc: ['ears:sheep', 'horns:ram'] },
    kosum: { s: 'dress', k: 'harness', c: '#141214' }, lateks: { s: 'dress', k: 'cat', c: '#0f0f12', gl: 1 }, doktorkost: { s: 'dress', k: 'coat', h: -30, c: '#fafafa', under: '#5c7fa3' },
    hemsirekost: { s: 'dress', h: -38, fl: 1, c: '#ffffff', nk: 'v', sl: 'short', acc: ['hat:nurse'] }, poliskost: { s: 'dress', h: -38, fl: .5, c: '#1f2a44', nk: 'collar', sl: 'short', bt: 1, acc: ['hat:police'] },
    hizmetcikost: { s: 'dress', h: -40, fl: 4, c: '#151318', nk: 'square', sl: 'cap', acc: ['apron', 'band:maid'] }, ogrencikost: { s: 'dress', h: -40, fl: 4, pleat: 1, c: '#ffffff', c2: '#3b3f6b', nk: 'collar', sl: 'short' },
    masozkost: { s: 'dress', h: -34, c: '#ffffff', nk: 'v', sl: 'short' }, sabahlik: { s: 'dress', k: 'robe', h: -40, sl: 'long', gl: 1 },
    seytankost: { s: 'dress', h: -40, fl: 1, c: '#b71c1c', nk: 'deep', sl: 'none', acc: ['horns', 'tail:devil'] }, melekkost: { s: 'dress', h: -34, fl: 3, c: '#ffffff', nk: 'v', sl: 'none', acc: ['halo', 'wings:angel'] },
    inekkost: { s: 'dress', k: 'swim', nk: 'scoop', c: '#ffffff', pat: 'cow', acc: ['ears:cow', 'horns:cow'] }, vampirkost: { s: 'dress', h: -6, fl: 3, c: '#3b0a12', nk: 'deep', sl: 'long', gl: 1, acc: ['cape'] },
    cadikost: { s: 'dress', h: -30, fl: 4, c: '#1b1420', nk: 'v', sl: 'long', acc: ['hat:witch'] }, falcikost: { s: 'dress', h: -6, fl: 4, c: '#6a1b9a', nk: 'scoop', sl: 'long', pat: 'stars', acc: ['scarf'] },
    rehberkost: { s: 'dress', h: -30, c: '#3e2723', nk: 'collar', sl: 'long', bt: 1 }, maskeli: { s: 'dress', h: -2, fl: 4, c: '#4a148c', nk: 'deep', sl: 'none', gl: 1, acc: ['mask'] },
    karakedikost: { s: 'dress', k: 'swim', nk: 'scoop', c: '#0d0d0f', acc: ['ears:cat', 'tail:cat'] }, mumyakost: { s: 'dress', k: 'wrap', c: '#e8e0cc' },
    hayaletkost: { s: 'dress', h: -4, fl: 4, c: '#f6f6fa', sh: .6, nk: 'scoop', sl: 'long' }, perikost: { s: 'dress', h: -40, fl: 5, c: '#a5d6a7', nk: 'strap', sl: 'none', acc: ['wings:fairy'] },
    denizkizikost: { s: 'dress', k: 'mermaid', c: '#26a69a', c2: '#f1d9c6' }, slimekost: { s: 'dress', k: 'cat', c: '#7cfc5a', sh: .6, gl: 1 },
    kaptankost: { s: 'dress', h: -36, c: '#ffffff', nk: 'collar', sl: 'short', bt: 1, acc: ['hat:captain'] }, kralicekost: { s: 'dress', h: -1, fl: 5, c: '#8e1b3a', nk: 'square', sl: 'long', gl: 1, acc: ['crown'] },
    androidkost: { s: 'dress', h: -38, fl: 2, c: '#111111', nk: 'high', sl: 'none', gl: 1, acc: ['patch'] }, elfkost: { s: 'dress', h: -2, fl: 3, c: '#2e7d32', nk: 'v', sl: 'long', acc: ['ears:elf', 'tiara'] },
    hosteskost: { s: 'dress', h: -30, c: '#1a237e', nk: 'v', sl: 'short', acc: ['hat:hostess', 'scarf'] }, rahibekost: { s: 'dress', h: -1, fl: 2, c: '#111111', nk: 'high', sl: 'long', acc: ['veil'] },
    bunnykost: { s: 'dress', k: 'swim', nk: 'tube', gl: 1, c: '#111111', acc: ['ears:bunny', 'tail:bunny', 'collar'] }, psikologkost: { s: 'dress', k: 'set', top: 'ipekbluz', bot: 'derikalem', c: '#f3e5d0' },
    danskost: { s: 'dress', h: -6, fl: 2, nk: 'v', sl: 'none', slit: 1, bkl: 1, gl: 1, c: '#b71c1c' }, fizyokost: { s: 'dress', k: 'set', top: 'tisort', bot: 'tayt', c: '#fafafa' },
    trainerkost: { s: 'dress', k: 'set', top: 'crop', bot: 'tayt' }, barmenkost: { s: 'dress', k: 'set', top: 'yelek', bot: 'kumas', c: '#1b1b1f' },
    basrahibekost: { s: 'dress', h: -1, c: '#3b0a45', nk: 'high', sl: 'long', acc: ['veil'] }, taksikost: { s: 'dress', k: 'set', top: 'blazer', bot: 'deri', c: '#1a1a1a', acc: ['hat:cap'] },
    limonkost: { s: 'dress', h: -38, fl: 3, c: '#fff176', nk: 'strap', sl: 'none' }, cilekkost: { s: 'dress', h: -38, fl: 3, c: '#e53935', nk: 'strap', sl: 'none', pat: 'seeds' },
    portakalkost: { s: 'dress', h: -38, fl: 3, c: '#fb8c00', nk: 'strap', sl: 'none' }, sarapkost: { s: 'dress', h: -20, fl: 2, c: '#6d1027', nk: 'v', sl: 'long', gl: 1 },
    vodkakost: { s: 'dress', k: 'swim', nk: 'scoop', c: '#b3e5fc', gl: 1, acc: ['fur'] }, balkost: { s: 'dress', k: 'swim', nk: 'scoop', c: '#ffb300', gl: 1 },
    tekilakost: { s: 'dress', h: -36, fl: 5, c: '#e53935', nk: 'square', sl: 'cap', acc: ['hat:sombrero'] }, sampanyakost: { s: 'dress', h: -34, fl: 1, c: '#d4af37', nk: 'strap', sl: 'none', gl: 1, pat: 'sparkle' },
    sutkost: { s: 'dress', k: 'bikini', c: '#ffffff', pat: 'cow', acc: ['ears:cow', 'horns:cow'] },
    // ✨ v1265 iddialı parçalar: tulle katlı etek, train yerde kuyruk, ruffle fırfır katları, frog çapraz düğme, jabot yaka fırfırı, petti etek altı dantel,
    // open önü açık (alt katsız) ceket, jump tulum, bib salopet önlüğü, harem şalvar, coins pul dizisi, glow neon şerit, emblem göğüs amblemi, sl 'puff' balon kol, nk 'one' tek omuz
    gelinlik: { s: 'dress', h: -1, fl: 6, nk: 'tube', sl: 'none', c: '#fbf8f3', lace: 1, tulle: 1, train: 1, acc: ['veil:bridal'] },
    cinyaka: { s: 'dress', h: -8, fl: -.2, nk: 'high', sl: 'cap', slit: 1, gl: 1, pat: 'floral', frog: 1, c: '#b3122e' },
    flamenko: { s: 'dress', h: -2, fl: 5, nk: 'one', sl: 'none', ruffle: 3, c: '#c62828', pat: 'dots' },
    trenc: { s: 'dress', k: 'coat', h: -18, c: '#c8a97e', open: 1, belt: 1 }, oyukelbise: { s: 'dress', h: -29, fl: -.3, nk: 'square', sl: 'none', cut: 1, c: '#151318' },
    lolita: { s: 'dress', h: -36, fl: 5, nk: 'collar', sl: 'puff', lace: 1, jabot: 1, petti: 1, c: '#1b1420', acc: ['band:lolita'] },
    tulum: { s: 'dress', k: 'jump', sl: 'none', nk: 'v', w: 1.18, flare: 1, c: '#1d1b22' }, neonbody: { s: 'dress', k: 'cat', c: '#101018', gl: 1, glow: '#00e5ff' },
    kahramankost: { s: 'dress', k: 'cat', c: '#1f3fbf', gl: 1, emblem: 1, acc: ['cape:red', 'mask'] }, amigokost: { s: 'dress', k: 'set', top: 'crop', bot: 'plise', c: '#d81b60', acc: ['pompom'] },
    salopet: { s: 'bot', k: 'pants', hi: 1, bib: 1, seam: 1, w: 1.1, c: '#4a6fa5' }, salvar: { s: 'bot', k: 'pants', harem: 1, sh: .6, w: 1.3, coins: 1, cuff: 1, c: '#b388ff' },
    payetsutyen: { s: 'bra', k: 'bra', gl: 1, pat: 'sparkle', coins: 1, c: '#d4af37' },
    // 🪬 oryantal parçalar (clothes.js v1343): kalça şalı, baladi, boncuk / tribal sütyen, tül kanat, peçe, göbek zinciri
    kalcasali: { s: 'bot', k: 'skirt', h: -44, fl: 2, wrap: 1, sh: .5, coins: 1, c: '#d4a017' }, baladi: { s: 'dress', h: -2, fl: 2, nk: 'v', sl: 'none', slit: 1, gl: 1, pat: 'sparkle', c: '#8e1538' },
    boncuksutyen: { s: 'bra', k: 'bra', gl: 1, pat: 'sparkle', coins: 1, c: '#c9ccd6' }, tribalsutyen: { s: 'bra', k: 'bra', pat: 'dots', coins: 1, c: '#6d4c41' },
    isiskanat: { s: 'top', sl: 'long', nk: 'open', ln: 'thigh', sh: .35, gl: 1, c: '#ffd54f' }, pece: { s: 'col', c: '#ffd54f', lace: 1 }, gobekzincir: { s: 'col', c: '#e8c35a', chain: 1 },
    // 💋 v1298 iddialı · skh: yalnız etek saydam (babydoll)
    darelbise: { s: 'dress', h: -39, fl: -.5, nk: 'scoop', sl: 'none', gl: 1, c: '#c2185b' }, kruvaze: { s: 'dress', h: -24, fl: 2, nk: 'deep', sl: 'short', belt: 1, c: '#2e7d32' },
    payetelbise: { s: 'dress', h: -40, fl: .5, nk: 'strap', sl: 'none', gl: 1, pat: 'sparkle', c: '#9fa0b0' }, kesikbody: { s: 'dress', k: 'swim', nk: 'deep', cut: 1, c: '#141216' },
    teddy: { s: 'dress', k: 'swim', nk: 'deep', lace: 1, sh: .72, c: '#7b1023' }, babydoll: { s: 'dress', h: -42, fl: 5, nk: 'deep', sl: 'none', lace: 1, skh: .42, c: '#f48fb1' },
    bacakisitici: { s: 'sock', k: 'warm', c: '#f48fb1' }, cizgilicorap: { s: 'sock', k: 'thigh', c: '#fafafa', hst: '#f06292' },
    // 🫧 v1298 transparan
    tulelbise: { s: 'dress', h: -2, fl: 4, nk: 'v', sl: 'long', sh: .42, tulle: 1, c: '#ead6f0' }, fileelbise: { s: 'dress', h: -40, fl: 0, nk: 'scoop', sl: 'long', sh: .35, net: 1, c: '#151318' },
    seffafsabahlik: { s: 'dress', k: 'robe', h: -36, sl: 'long', sh: .45, lace: 1, c: '#f8d7e0' }, tuletek: { s: 'bot', k: 'skirt', h: -24, fl: 4, tulle: 1, sh: .45, c: '#1b1b1f' },
    seffafgomlek: { s: 'top', sl: 'long', nk: 'collar', ln: 'hip', bt: 1, sh: .35, c: '#ffffff' }, seffaftulum: { s: 'dress', k: 'cat', sh: .4, net: 1, c: '#151318' },
    // 💋 v1299 iddialı (firfirmini / pijust / pijsort: set parçaları, clothes.js'de yok) · frg saçak, lu yan bağcık, bow yaka fiyongu, chain vücut zinciri
    bandajelbise: { s: 'dress', h: -38, fl: -.5, nk: 'scoop', sl: 'none', c: '#b71c1c', hst: 'rgba(0,0,0,.16)' }, tekomuzelbise: { s: 'dress', h: -40, fl: 1, nk: 'one', sl: 'none', gl: 1, c: '#6a1b9a' },
    firfirmini: { s: 'bot', k: 'skirt', h: -41, fl: 3, ruffle: 2, c: '#151318' }, korseelbise: { s: 'dress', k: 'set', top: 'korse', bot: 'firfirmini' },
    halterbluz: { s: 'top', sl: 'none', nk: 'halter', ln: 'waist', gl: 1, c: '#d81b60' }, mikromini: { s: 'bot', k: 'skirt', h: -45, fl: 1.5 },
    derisort: { s: 'bot', k: 'shorts', f: .26, c: '#16141a', gl: 1 }, kesikkot: { s: 'bot', k: 'shorts', f: .27, c: '#5b7fb5', seam: 1, frg: 1 },
    bagciktayt: { s: 'bot', k: 'leg', w: 1.02, c: '#16141a', gl: 1, lu: 1 }, vinilmini: { s: 'bot', k: 'skirt', h: -42, fl: .5, gl: 1, c: '#c62828' },
    vucutzinciri: { s: 'col', c: '#e8c35a', chain: 1 },
    // 🫧 v1299 transparan
    ciplakelbise: { s: 'dress', h: -2, fl: 2.5, nk: 'deep', sl: 'none', sh: .3, pat: 'sparkle', c: '#f1dccf' }, islemelitul: { s: 'dress', h: -20, fl: 3, nk: 'v', sl: 'long', sh: .4, pat: 'floral', c: '#f6efe9' },
    sifongecelik: { s: 'dress', k: 'robe', h: -2, sl: 'long', sh: .4, gl: 1, c: '#d1b3e0' }, plajkaftan: { s: 'dress', h: -8, fl: 3, nk: 'deep', sl: 'long', sh: .38, slit: 1, c: '#ffffff' },
    filebody: { s: 'dress', k: 'swim', nk: 'scoop', sh: .45, net: 1, c: '#151318' }, filecrop: { s: 'top', sl: 'long', nk: 'crew', ln: 'crop', sh: .4, net: 1, c: '#151318' },
    organzebluz: { s: 'top', sl: 'long', nk: 'collar', ln: 'waist', sh: .4, bow: 1, c: '#fdf3ec' }, danteltayt: { s: 'bot', k: 'leg', w: 1.01, lace: 1, sh: .5, c: '#1b1b1f' },
    pvcmini: { s: 'bot', k: 'skirt', h: -40, fl: 1, sh: .4, gl: 1, c: '#d6ecf7' }, pvcyagmurluk: { s: 'dress', k: 'coat', h: -30, sh: .38, gl: 1, bt: 1, c: '#d6ecf7' },
    pijust: { s: 'top', sl: 'short', nk: 'collar', ln: 'hip', bt: 1, sh: .4, gl: 1, c: '#f8bbd0' }, pijsort: { s: 'bot', k: 'shorts', f: .32, sh: .45, gl: 1, c: '#f8bbd0' },
    seffafpijama: { s: 'dress', k: 'set', top: 'pijust', bot: 'pijsort' }, tulkulot: { s: 'pan', k: 'brief', sh: .5, ties: 1, c: '#f48fb1' },
    // 🎭 v1298 kostümler (jeogori / chima: hanbok set parçaları, clothes.js'de yok)
    kimonokost: { s: 'dress', h: -2, fl: 1.2, nk: 'v', sl: 'long', pat: 'floral', belt: 1, gl: 1, c: '#ad1457' },
    denizcikost: { s: 'dress', h: -40, fl: 4, pleat: 1, c: '#ffffff', c2: '#1a237e', nk: 'collar', sl: 'short', acc: ['scarf'] },
    jeogori: { s: 'top', sl: 'long', nk: 'v', ln: 'crop', gl: 1, c: '#f8bbd0' }, chima: { s: 'bot', k: 'skirt', h: -2, fl: 7, hi: 1, gl: 1, c: '#c62828' },
    hanbokkost: { s: 'dress', k: 'set', top: 'jeogori', bot: 'chima' }, sarikost: { s: 'dress', h: -2, fl: .6, nk: 'one', sl: 'none', gl: 1, pat: 'sparkle', c: '#ef6c00' },
    dirndlkost: { s: 'dress', h: -24, fl: 5, nk: 'square', sl: 'puff', lacing: 1, c: '#2e7d32', acc: ['apron'] },
    idolkost: { s: 'dress', h: -41, fl: 5, nk: 'square', sl: 'puff', ruffle: 2, gl: 1, pat: 'sparkle', c: '#ec407a', acc: ['band'] },
    balekost: { s: 'dress', h: -44, fl: 7, nk: 'strap', sl: 'none', tulle: 1, c: '#f8bbd0' }, patenkost: { s: 'dress', h: -43, fl: 3.5, nk: 'high', sl: 'long', gl: 1, pat: 'sparkle', c: '#4fc3f7' },
    noelkost: { s: 'dress', h: -40, fl: 3, nk: 'square', sl: 'long', c: '#c62828', acc: ['fur', 'hat:santa'] }, ninjakost: { s: 'dress', h: -41, fl: .5, nk: 'v', sl: 'none', belt: 1, c: '#1b1b1f', acc: ['band'] },
    kayakkost: { s: 'dress', k: 'cat', gl: 1, c: '#29b6f6', acc: ['fur'] }, yagmurlukkost: { s: 'dress', k: 'coat', h: -30, c: '#fbc02d', under: '#fbc02d', gl: 1, bt: 1, acc: ['hat:rain'] },
    // 👙 sütyen
    emzirmesutyen: { s: 'bra', k: 'bra', c: '#f3e5dc' }, dantelsutyen: { s: 'bra', k: 'bra', lace: 1, c: '#1b1b1f' }, pushup: { s: 'bra', k: 'bra', push: 1, c: '#c2185b' },
    spor: { s: 'bra', k: 'sport', c: '#424242' }, bralet: { s: 'bra', k: 'tri', lace: 1, c: '#f8bbd0' }, transsutyen: { s: 'bra', k: 'bra', sh: .5, c: '#1b1b1f' },
    balkonet: { s: 'bra', k: 'bra', c: '#7b1fa2' }, pamuksutyen: { s: 'bra', k: 'bra', c: '#f5f5f5' }, sutyensiz: { s: 'bra', k: 'none' },
    bikiniust: { s: 'bra', k: 'tri' }, ucgenbikini: { s: 'bra', k: 'tri' }, bandeau: { s: 'bra', k: 'band' }, halterbikini: { s: 'bra', k: 'tri', halter: 1 },
    ipbikini: { s: 'bra', k: 'tri', small: .75 }, pushupbikini: { s: 'bra', k: 'bra', push: 1 }, mikrobikini: { s: 'bra', k: 'tri', small: .6 }, kurdelebikini: { s: 'bra', k: 'band', bow: 1 },
    beyazbikini: { s: 'bra', k: 'tri', c: '#ffffff' }, seffafbikini: { s: 'bra', k: 'tri', sh: .5, net: 1 }, sporbikini: { s: 'bra', k: 'sport' },
    // 👙 v1300 sütyenler · ns askısız, pl plunge, fc ön kopça, cg kafes, ll longline, sf raf, k 'pasty' göğüs ucu bandı, chs zincir askı, dr sarkan zincir, rf fırfır, pat 'leopard', holo, wet ıslanınca şeffaf
    straplez: { s: 'bra', k: 'bra', ns: 1, c: '#f5f0e8' }, plunge: { s: 'bra', k: 'bra', pl: 1, lace: 1, c: '#b0123f' }, satensutyen: { s: 'bra', k: 'bra', gl: 1, c: '#e1bee7' },
    onkopcali: { s: 'bra', k: 'bra', fc: 1, push: 1, c: '#1b1b1f' }, kafessutyen: { s: 'bra', k: 'bra', cg: 1, c: '#151318' }, longline: { s: 'bra', k: 'bra', ll: 1, lace: 1, c: '#1b1b1f' },
    rafsutyen: { s: 'bra', k: 'bra', sf: 1, lace: 1, c: '#7b1023' }, pastie: { s: 'bra', k: 'pasty', gl: 1, c: '#e53965' },
    zincirsutyen: { s: 'bra', k: 'tri', small: .8, gl: 1, chs: 1, dr: 1, pat: 'sparkle', c: '#e8c35a' }, leoparsutyen: { s: 'bra', k: 'bra', pat: 'leopard', c: '#d9a55b' },
    tigbralet: { s: 'bra', k: 'tri', knit: 1, lace: 1, c: '#f5ecd7' }, firfirbralet: { s: 'bra', k: 'tri', rf: 1, c: '#f8bbd0' },
    // 🏖️ v1300 bikini üstleri
    tekomuzbikini: { s: 'bra', k: 'tri', one: 1, c: '#00897b' }, caprazbikini: { s: 'bra', k: 'tri', cx: 1, c: '#212121' }, halkabikini: { s: 'bra', k: 'tri', or: 1, c: '#ff7043' },
    underboobbikini: { s: 'bra', k: 'band', ub: 1, c: '#d81b60' }, tigbikini: { s: 'bra', k: 'tri', knit: 1, lace: 1, c: '#fff3e0' }, firfirbikini: { s: 'bra', k: 'bra', rf: 1, c: '#ffb74d' },
    leoparbikini: { s: 'bra', k: 'tri', pat: 'leopard', c: '#d9a55b' }, holobikini: { s: 'bra', k: 'tri', gl: 1, holo: 1, c: '#d0d0e0' }, tokabikini: { s: 'bra', k: 'bra', bk: 1, c: '#111111' },
    zincirbikini: { s: 'bra', k: 'tri', chs: 1, c: '#111111' }, retrobikini: { s: 'bra', k: 'bra', pat: 'dots', c: '#c62828' }, pvcbikini: { s: 'bra', k: 'tri', sh: .4, gl: 1, c: '#d6ecf7' },
    islakbikini: { s: 'bra', k: 'tri', wet: 1, c: '#ffffff' },
    // 🏖️ v1300 bikini altları
    halkaalt: { s: 'pan', k: 'cheeky', or: 1, c: '#ff7043' }, tigalt: { s: 'pan', k: 'brief', knit: 1, lace: 1, ties: 1, c: '#fff3e0' }, firfiralt: { s: 'pan', k: 'brief', ties: 1, c: '#ffb74d' },
    leoparalt: { s: 'pan', k: 'thong', pat: 'leopard', c: '#d9a55b' }, holoalt: { s: 'pan', k: 'cheeky', gl: 1, holo: 1, c: '#d0d0e0' }, tokaalt: { s: 'pan', k: 'brief', bk: 1, c: '#111111' },
    zinciralt: { s: 'pan', k: 'thong', ties: 1, chs: 1, c: '#111111' }, retroalt: { s: 'pan', k: 'high', pat: 'dots', c: '#c62828' }, pvcalt: { s: 'pan', k: 'brief', sh: .4, gl: 1, c: '#d6ecf7' },
    islakalt: { s: 'pan', k: 'brief', wet: 1, ties: 1, c: '#ffffff' },
    // ☀️ v1317 yaz koleksiyonu · k 'ank' bilek halhalı
    kelebekbikini: { s: 'bra', k: 'tri', small: .7, c: '#ab47bc' }, yildizkapak: { s: 'bra', k: 'pasty', gl: 1, c: '#fdd835' }, sarongust: { s: 'bra', k: 'band', bow: 1, c: '#e53935' },
    metalikbikini: { s: 'bra', k: 'tri', gl: 1, c: '#8fa1ad' }, fishnetbikini: { s: 'bra', k: 'tri', sh: .45, net: 1, c: '#151318' },
    cbikini: { s: 'pan', k: 'thong', small: 1, c: '#151318' }, yanbagalt: { s: 'pan', k: 'brief', ties: 1, c: '#e53935' }, metalikalt: { s: 'pan', k: 'cheeky', gl: 1, c: '#8fa1ad' },
    fishnetalt: { s: 'pan', k: 'brief', sh: .45, net: 1, c: '#151318' }, ustubagalt: { s: 'pan', k: 'thong', c: '#ff7043' },
    oyukmonokini: { s: 'dress', k: 'swim', nk: 'scoop', cut: 1, c: '#141216' }, vmayo: { s: 'dress', k: 'swim', nk: 'deep', c: '#fafafa' }, sirtsizmayo: { s: 'dress', k: 'swim', nk: 'scoop', bkl: 1, c: '#1a237e' },
    ipmayo: { s: 'dress', k: 'swim', nk: 'scoop', cage: 1, net: 1, sh: .75, c: '#b8894f' }, ruzgarelbise: { s: 'dress', h: -46, fl: 1, nk: 'v', sl: 'long', sh: .5, c: '#fafafa' },
    ucgenust: { s: 'top', sl: 'none', nk: 'scoop', ln: 'micro', knit: 1, lace: 1, c: '#f5ecd7' }, islakkolsuz: { s: 'top', sl: 'none', nk: 'scoop', ln: 'hip', wet: 1, c: '#ffffff' },
    mikrosort: { s: 'bot', k: 'shorts', f: .12, c: '#5b7fb5', frg: 1 }, zincirkemer: { s: 'bot', k: 'skirt', h: -40, fl: 2, wrap: 1, sh: .4, c: '#ffe0b2' }, fileetek: { s: 'bot', k: 'skirt', h: -44, fl: 1, sh: .45, net: 1, c: '#151318' },
    uylukzincir: { s: 'sock', k: 'harn', c: '#e8c35a' }, bilekhalhal: { s: 'sock', k: 'ank', c: '#e8c35a' },
    // 🔥 v1302 daha iddialı · ubc göğüs altı kesik, sb / sbsh yan şerit / şeffaf panel, rib kurdele, bkl açık sırt, slit 2 çift yırtmaç, ln 'micro', knot düğüm, lr alçak bel (whale tail), chaps, hc yüksek kesim, cupless, gb jartiyerli body, seam dikiş, k 'harn' uyluk harness, hrn göğüs harness
    islaktisort: { s: 'top', sl: 'short', nk: 'crew', ln: 'hip', wet: 1, c: '#ffffff' }, beyazyazlik: { s: 'dress', h: -34, fl: 4, nk: 'strap', sl: 'none', wet: 1, c: '#ffffff' },
    beyazgomlek: { s: 'top', sl: 'long', nk: 'collar', ln: 'thigh', bt: 1, wet: 1, c: '#fafafa' },
    underboobelbise: { s: 'dress', h: -38, fl: -.4, nk: 'tube', sl: 'none', ubc: 1, gl: 1, c: '#141216' }, yanacikelbise: { s: 'dress', h: -36, fl: 0, nk: 'high', sl: 'none', sb: 1, c: '#7b1023' },
    sirtacikelbise: { s: 'dress', h: -4, fl: 2, nk: 'v', sl: 'none', bkl: 1, gl: 1, c: '#1a237e' }, zincirelbise: { s: 'dress', h: -40, fl: .5, nk: 'strap', sl: 'none', gl: 1, net: 1, pat: 'sparkle', c: '#d4af37' },
    kurdeleelbise: { s: 'dress', h: -38, fl: -.5, nk: 'strap', sl: 'none', rib: 1, gl: 1, c: '#e91e63' }, ciftyirtmac: { s: 'dress', h: -2, fl: 1.5, nk: 'deep', sl: 'none', slit: 2, gl: 1, c: '#4a148c' },
    lateksbpanel: { s: 'dress', h: -36, fl: -.5, nk: 'scoop', sl: 'none', gl: 1, sb: 1, sbsh: .45, c: '#0f0f12' },
    mikrocrop: { s: 'top', sl: 'short', nk: 'crew', ln: 'micro' }, dugumgomlek: { s: 'top', sl: 'long', nk: 'collar', ln: 'crop', bt: 1, knot: 1, c: '#f4f4f2' },
    oyuktank: { s: 'top', sl: 'none', nk: 'scoop', ln: 'hip', sb: 1, c: '#212121' }, kemeretek: { s: 'bot', k: 'skirt', h: -51, fl: .3, gl: 1, c: '#16141a' },
    whaletail: { s: 'bot', k: 'pants', w: 1.04, lr: 1, seam: 1, c: '#3b5b8c' }, chaps: { s: 'bot', k: 'pants', w: 1.03, gl: 1, chaps: 1, c: '#16141a' },
    yuksekkesimbody: { s: 'dress', k: 'swim', nk: 'scoop', hc: 1, gl: 1, c: '#ff4081' }, acikgogusbody: { s: 'dress', k: 'swim', nk: 'strap', cupless: 1, lace: 1, c: '#1b1b1f' },
    jartiyerbody: { s: 'dress', k: 'swim', nk: 'deep', lace: 1, gb: 1, c: '#7b1023' },
    // 🦇 Gothic.com gece gardırobu
    gtvampir: { s: 'dress', h: -6, fl: 1.5, nk: 'high', sl: 'none', slit: 1, lacing: 1, gl: 1, c: '#8a0f1f' },
    gtcadi: { s: 'dress', h: -40, fl: 1, nk: 'v', sl: 'long', sh: .4, net: 1, c: '#151318', acc: ['hat:witch'] },
    gtmumya: { s: 'dress', k: 'wrap', c: '#e8e0cc', sh: .7, belt: 1 },
    gthayalet: { s: 'dress', h: -6, fl: 4, nk: 'strap', sl: 'none', sh: .35, tulle: 1, c: '#f6f6fa' },
    gtsuccubus: { s: 'dress', k: 'cat', gl: 1, sb: 1, sbsh: .85, c: '#0f0f12' },
    gtkurt: { s: 'dress', k: 'set', top: 'crop', bot: 'kesikkot', c: '#2a2228' },
    gtperi: { s: 'dress', h: -42, fl: 3, nk: 'strap', sl: 'none', pat: 'floral', c: '#1b1420', acc: ['tiara'] },
    gtdeniz: { s: 'dress', k: 'swim', nk: 'deep', hc: 1, gl: 1, pat: 'sparkle', c: '#3a1450' },
    gtkedi: { s: 'dress', k: 'swim', nk: 'deep', gl: 1, c: '#0d0d0f' },
    gtslime: { s: 'dress', h: -42, fl: .5, nk: 'strap', sl: 'none', gl: 1, c: '#1f9a2c' },
    gtrahibe: { s: 'dress', k: 'coat', h: -2, c: '#111111', open: 1, acc: ['veil'] },
    lakpelerin: { s: 'dress', k: 'coat', h: -2, c: '#0f0f12', open: 1, gl: 1, acc: ['cape'] },
    // 🌐 sitelere özel
    krupiyeyelek: { s: 'top', sl: 'none', nk: 'v', ln: 'waist', bt: 1, gl: 1, c: '#151318', acc: ['collar'] },
    vipbunny: { s: 'dress', k: 'swim', nk: 'tube', gl: 1, pat: 'sparkle', c: '#d4af37', acc: ['ears:bunny', 'tail:bunny', 'collar'] },
    kokteylelbise: { s: 'dress', h: -36, fl: .3, nk: 'deep', sl: 'none', slit: 1, c: '#151318' },
    jackpotelbise: { s: 'dress', h: -42, fl: .5, nk: 'strap', sl: 'none', bkl: 1, gl: 1, pat: 'sparkle', c: '#c62828' },
    lateksnurse: { s: 'dress', h: -42, fl: .3, nk: 'v', sl: 'short', gl: 1, c: '#fafafa', acc: ['hat:nurse'] },
    acikonluk: { s: 'dress', k: 'coat', h: -30, c: '#fafafa', open: 1 },
    hastaonlugu: { s: 'dress', h: -30, fl: 1, nk: 'crew', sl: 'short', bkl: 1, sh: .8, pat: 'dots', c: '#b3d4f0' },
    pembescrubs: { s: 'dress', k: 'jump', sl: 'short', nk: 'v', w: 1.05, c: '#f48fb1' },
    yurtisort: { s: 'dress', h: -36, fl: 1, nk: 'crew', sl: 'short', c: '#6a1b9a', emblem: 1 },
    mezuniyetcuppe: { s: 'dress', k: 'coat', h: -4, c: '#151318', open: 1 },
    spahavlu: { s: 'dress', h: -42, fl: 0, nk: 'tube', sl: 'none', knit: 1, c: '#fafafa' },
    spakimono: { s: 'dress', k: 'robe', h: -42, sl: 'long', gl: 1, pat: 'floral', c: '#f8bbd0' },
    bambubikini: { s: 'dress', k: 'bikini', c: '#c8a97e' },
    kovboycrop: { s: 'top', sl: 'long', nk: 'collar', ln: 'crop', bt: 1, knot: 1, c: '#c62828', hst: 'rgba(0,0,0,.22)' },
    komsusabahlik: { s: 'dress', k: 'robe', h: -42, sl: 'long', gl: 1, c: '#b71c1c' },
    neonfilecrop: { s: 'top', sl: 'long', nk: 'crew', ln: 'crop', sh: .4, net: 1, c: '#39ff14' },
    fnmikrosort: { s: 'bot', k: 'shorts', f: .2, gl: 1, c: '#ff4081' },
    cosplayelbise: { s: 'dress', h: -44, fl: 4, pleat: 1, c: '#4fc3f7', c2: '#fafafa', nk: 'collar', sl: 'short', acc: ['scarf'] },
    avukatceket: { s: 'dress', k: 'coat', h: -28, c: '#1f2a44', open: 1, lapel: 1 },
    baristaset: { s: 'dress', k: 'set', top: 'crop', bot: 'sort', acc: ['apron'] },
    // 🕯️ rahibe gardırobu
    minirahibe: { s: 'dress', h: -42, fl: .3, nk: 'collar', sl: 'long', c: '#111111', acc: ['veil'] },
    lateksrahibe: { s: 'dress', h: -2, fl: 1, nk: 'collar', sl: 'long', gl: 1, slit: 2, c: '#0f0f12', acc: ['veil'] },
    yanyirtmaccubbe: { s: 'dress', h: -1, fl: 1, nk: 'high', sl: 'long', sb: 1, c: '#111111', acc: ['veil'] },
    novis: { s: 'dress', h: -4, fl: 2, nk: 'high', sl: 'long', wet: 1, c: '#fafafa', acc: ['veil'] },
    gunahgecesi: { s: 'dress', k: 'swim', nk: 'strap', cupless: 1, lace: 1, c: '#1b1b1f', acc: ['veil'] },
    sirtacikcubbe: { s: 'dress', h: -1, fl: 1, nk: 'high', sl: 'long', bkl: 1, c: '#111111', acc: ['veil'] },
    korselirahibe: { s: 'dress', k: 'set', top: 'korse', bot: 'firfirmini', c: '#111111', acc: ['veil'] },
    dizcokcubbe: { s: 'dress', h: -1, fl: 2, nk: 'v', sl: 'long', bt: 1, c: '#111111', acc: ['veil'] },
    tespihkemer: { s: 'col', c: '#3e2723', chain: 1 }, hackolye: { s: 'col', c: '#c0c0c0', ring: 1 },
    beyazdantelsutyen: { s: 'bra', k: 'bra', lace: 1, c: '#fafafa' }, beyazdantelkulot: { s: 'pan', k: 'brief', lace: 1, c: '#fafafa' }, beyazjartiyer: { s: 'sock', k: 'thigh', garter: 1, c: '#fafafa' },
    civichoker: { s: 'col', c: '#111111', ring: 1 }, platformcizme: { s: 'sock', k: 'thigh', gl: 1, c: '#0f0f12' }, derijartiyer: { s: 'sock', k: 'fish', c: '#151318' },
    dikislicorap: { s: 'sock', k: 'thigh', seam: 1, c: '#1d1b22' }, uylukharness: { s: 'sock', k: 'harn', c: '#141214' }, gogusharness: { s: 'col', c: '#141214', hrn: 1 },
    // 🩲 külot
    tanga: { s: 'pan', k: 'thong' }, string: { s: 'pan', k: 'thong', small: 1 }, dantelkulot: { s: 'pan', k: 'brief', lace: 1, c: '#1b1b1f' }, pamukkulot: { s: 'pan', k: 'brief', c: '#f5f5f5' },
    boxer: { s: 'pan', k: 'boy' }, transkulot: { s: 'pan', k: 'brief', sh: .5, c: '#1b1b1f' }, acikkulot: { s: 'pan', k: 'brief', lace: 1, c: '#7b1023' }, icsiz: { s: 'pan', k: 'none' },
    bikinialt: { s: 'pan', k: 'brief' }, brezilya: { s: 'pan', k: 'cheeky' }, yuksekbel: { s: 'pan', k: 'high' }, iplialt: { s: 'pan', k: 'brief', ties: 1 }, mikroalt: { s: 'pan', k: 'thong', small: 1 },
    tangabikini: { s: 'pan', k: 'thong' }, beyazalt: { s: 'pan', k: 'brief', c: '#ffffff' }, seffafalt: { s: 'pan', k: 'brief', sh: .5, net: 1 }, cheeky: { s: 'pan', k: 'cheeky' }, gstringbikini: { s: 'pan', k: 'thong', small: 1 },
    // 🧦 çorap
    jartiyer: { s: 'sock', k: 'thigh', garter: 1, c: '#151318' }, file: { s: 'sock', k: 'fish', c: '#151318' }, kulotlu: { s: 'sock', k: 'tights', c: '#1d1b22', a: .55 },
    dizustu: { s: 'sock', k: 'thigh', c: '#f5f5f5' }, tencorap: { s: 'sock', k: 'tights', c: '#c9a88f', a: .3 }, jartiyerkemer: { s: 'sock', k: 'belt', garter: 1, c: '#151318' },
    // ⛓️ tasma
    derttasma: { s: 'col', c: '#2b1d14' }, choker: { s: 'col', c: '#111111', lace: 1 }, cantasma: { s: 'col', c: '#b71c1c', bell: 1 }, halkatasma: { s: 'col', c: '#9e9e9e', ring: 1 }
  };
  // kıyafet seçilmemişse tarza göre varsayılan; eski oluşturucu anahtarları (top / bot) clothes.js id'sine çevrilir
  const STY_OUT = { Casual: { ust: 'tisort', alt: 'kot', sutyen: 'pamuksutyen', tanga: 'pamukkulot' }, Elegant: { elbise: 'kilif', sutyen: 'dantelsutyen', tanga: 'dantelkulot' },
    Sporty: { ust: 'crop', alt: 'tayt', sutyen: 'spor', tanga: 'pamukkulot' }, Goth: { ust: 'korse', alt: 'deri', corap: 'file', tanga: 'dantelkulot' },
    Girly: { ust: 'bluz', alt: 'plise', sutyen: 'bralet', tanga: 'pamukkulot' }, Business: { ust: 'ofisgomlek', alt: 'kalem', corap: 'tencorap', sutyen: 'pamuksutyen', tanga: 'pamukkulot' } };
  const OLD_TOP = { tee: 'tisort', tank: 'askili', crop: 'crop', blouse: 'bluz', blazer: 'blazer', turtle: 'kazak' }, OLD_BOT = { pants: 'kumas', leggings: 'tayt', shorts: 'sort', mini: 'mini', flare: 'plise', pencil: 'kalem', dress: 'yazlik' };
  // giyilenleri çizilecek parçalara çevirir; göğüs ya da kalça açıkta kalacaksa sade bir iç çamaşırı eklenir (figür çıplak çizilmez)
  function outfitOf(c, style, male, top, bot) {
    const raw = c.outfit || {}, o = { ...raw };
    // 👗 Studio "Style'a göre" (raw._sty): seçili üst / alt / elbise saklı kalır ama çizilmez, tarzdan gelir
    if (raw._sty) { delete o.ust; delete o.alt; delete o.elbise; }
    if (raw.top && !raw.ust) o.ust = OLD_TOP[raw.top]; if (raw.bot && !raw.alt && !raw.elbise) { const b = OLD_BOT[raw.bot]; if (b === 'yazlik') o.elbise = b; else o.alt = b; }
    // v1301: üst / alt / elbise kayıtta açıkça boşsa (hazır kombin, 🫣 Hepsini çıkar, yuvayı boşaltma) tarz kıyafeti eklenmez; hiç yazılmamışsa tarzdan gelir
    const told = !raw._sty && ['ust', 'alt', 'elbise'].some(k => Object.prototype.hasOwnProperty.call(raw, k));
    if (!o.ust && !o.alt && !o.elbise && !o._bare && !told) Object.assign(o, male ? { ust: 'tisort', alt: 'kot' } : STY_OUT[style] || STY_OUT.Casual, o.sutyen ? { sutyen: o.sutyen } : {}, o.tanga ? { tanga: o.tanga } : {});
    // 👙 soyunma (c.outfit._off: çıkarılan yuvalar): tarz varsayılanından sonra silinir; açıkta kalan göğüs / kalçaya iç çamaşırı kuralı aşağıda yine uyar
    (raw._off || []).forEach(k => { delete o[k]; });
    const col = (g, def) => g ? { ...g, c: g.c || def } : null, O = { acc: [] };
    let d = GARM[o.elbise] || null;
    if (d && d.acc) O.acc.push(...d.acc);
    if (d && d.k === 'set') { O.top = col(GARM[d.top], d.c || top); O.bot = col(GARM[d.bot], d.c || bot); d = null; }
    else if (d && d.k === 'bikini') { O.bra = { k: 'tri', c: d.c, pat: d.pat, gl: d.gl }; O.pan = { k: 'brief', c: d.c, pat: d.pat, gl: d.gl, ties: 1 }; d = null; }
    else if (d && d.k === 'acc') d = null;
    // 🩱 tulum: belde birleşen üst + yüksek bel geniş paça, kemerli
    else if (d && d.k === 'jump') { const c0 = d.c || top; O.top = { sl: d.sl || 'none', nk: d.nk || 'v', ln: 'waist', c: c0, gl: d.gl, belt: 1 }; O.bot = { k: 'pants', w: d.w || 1.12, hi: 1, flare: d.flare, c: c0 }; d = null; }
    O.dress = d ? { ...d, c: d.c || top } : null;
    if (!O.dress) { O.top = O.top || col(GARM[o.ust], top); O.bot = O.bot || col(GARM[o.alt], bot); }
    O.bra = O.bra || col(GARM[o.sutyen], '#e9dcd3'); O.pan = O.pan || col(GARM[o.tanga], '#e9dcd3');
    O.sock = col(GARM[o.corap], '#151318'); O.col = col(GARM[o.tasma], '#111111');
    // 💧 v1300 ıslanınca şeffaflaşan parça (wet): c.outfit._wet 1–3 = sohbetteki ıslaklık (app.js figDressed)
    const wt = Math.min(3, +raw._wet || 0); if (wt) for (const k of ['bra', 'pan', 'top', 'bot', 'dress']) if (O[k] && O[k].wet) O[k] = { ...O[k], sh: [1, .66, .5, .4][wt] };
    if (male) { O.bra = null; if (!O.top && !O.dress) O.top = col(GARM.tisort, top); }
    // önü açık ceket (trençkot, alt katı yok) göğsü / kalçayı örtmez
    const cov = O.dress && O.dress.k !== 'harness' && !(O.dress.k === 'coat' && O.dress.open && !O.dress.under), chest = cov || O.top, hips = cov || O.bot;
    // açıkta kalan göğüs / kalçaya sade iç çamaşırı — c.outfit._nude (Studio: 🫥 Çıplak ya da sütyen / külot "—") ise eklenmez
    if (!raw._nude && !male && !chest && (!O.bra || O.bra.k === 'none')) O.bra = { k: 'band', c: '#2b2730' };
    if (!raw._nude && !hips && (!O.pan || O.pan.k === 'none')) O.pan = { k: 'brief', c: '#2b2730' };
    if (O.dress && O.dress.k === 'mermaid') O.bra = { k: 'tri', c: O.dress.c2, gl: 1 };
    const g = O.dress || O.top;
    O.sl = g ? { k: ['cat', 'wrap', 'coat', 'robe'].includes(g.k) ? 'long' : g.sl || 'none', c: g.k === 'coat' ? g.c : g.c, sh: g.sh, pat: g.pat, st: g.st, knit: g.knit, lace: g.lace, gl: g.gl } : { k: 'none' };
    return O;
  }
  // 👙 tene çok yakın renkli iç çamaşırı / mayo çıplak gibi görünmesin: karakterin rengine (o da yakınsa koyu antrasite) geçer
  const rgbOf = c => { const m = /^#([0-9a-f]{6})$/i.exec(c || ''); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const near = (a, b) => { const A = rgbOf(a), B = rgbOf(b); return !!(A && B) && Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]) < 70; };
  // 🍓 Meisove: üst / elbise türün renginde ve deseninde, alt ikinci renkte; tür aksesuarı eklenir
  // 🦇 Gothic: türün kalıcı aksesuarları (kulak / boynuz / kanat / kuyruk) eklenir
  function gothO(O, GT) {
    if (!GT || !GT.acc.length) return O;
    O.acc = [...O.acc, ...GT.acc.filter(a => !O.acc.includes(a))];
    return O;
  }
  function fruitO(O, FR) {
    if (!FR) return O;
    const up = (k, c) => { if (O[k]) O[k] = { ...O[k], c, ...(FR.pat ? { pat: FR.pat } : {}), ...(FR.gl ? { gl: 1 } : {}) }; };
    if (O.dress) up('dress', FR.col[0]); else up('top', FR.col[0]);
    if (O.bot) O.bot = { ...O.bot, c: FR.col[1] };
    if (O.sl && O.sl.k !== 'none') O.sl = { ...O.sl, c: FR.col[0] };
    O.acc = [...O.acc, ...FR.acc.filter(a => !O.acc.includes(a))];
    return O;
  }
  // 🎌 anime: giyilen parçaların renkleri canlanır
  function vividO(O, an) {
    if (!an) return O;
    for (const k of ['top', 'bot', 'dress', 'bra', 'pan', 'sock', 'col', 'sl']) if (O[k] && O[k].c) O[k] = { ...O[k], c: vivid(O[k].c, 1.15, .02), ...(O[k].c2 ? { c2: vivid(O[k].c2, 1.15, .02) } : {}) };
    return O;
  }
  function unSkin(O, skin, top) {
    const alt = near(top, skin) ? '#2b2730' : top;
    // v1300: ıslanınca şeffaflaşan beyaz bikini (wet) beyaz kalır
    for (const k of ['bra', 'pan']) if (O[k] && !O[k].sh && !O[k].wet && near(O[k].c, skin)) O[k] = { ...O[k], c: alt };
    return O;
  }
  // ✋ kol + el (omuz S, dirsek E, bilek W); sl: { k: none / cap / short / long, c, sh }
  // 🌗 uzuv hacmi: eksene dik geçiş (ışık sol üstten) — aydınlık kenar, parlak şerit, gölge tarafı koyu; saydam olduğu için ten ve kıyafet üstünde çalışır
  // bükük uzuv (dirsek / diz) eklemden ikiye bölünür, her parça kendi ekseniyle gölgelenir
  function limbShade(g, P, k = 1, an = false) {
    if (LOD > 1) return;
    const n = P.length; if (n < 2) return;
    const a = P[0], b = P[n - 1], [ux, uy] = unit(b[0] - a[0], b[1] - a[1]); let j = 0, dm = 0;
    for (let i = 1; i < n - 1; i++) { const d = Math.abs((P[i][0] - a[0]) * uy - (P[i][1] - a[1]) * ux); if (d > dm) { dm = d; j = i; } }
    if (j && dm > P[j][2] * .4) { limbShade(g, P.slice(0, j + 1), k, an); limbShade(g, P.slice(j), k, an); return; }
    const N = -uy >= 0 ? [-uy, ux] : [uy, -ux], m = lerp2(a, b, .5), w = Math.max(...P.map(p => p[2])) / 2 + .3;
    const gr = g.createLinearGradient(m[0] - N[0] * w, m[1] - N[1] * w, m[0] + N[0] * w, m[1] + N[1] * w);
    // 🎌 anime: ışık tarafında ince parlak şerit (referans çizimlerdeki parlak bacak), karşı tarafta sert kenarlı tek gölge bandı (cel)
    // 🎐 kyo: geniş soluk ışık şeridi, sert bant yerine yumuşak mor-pembe gölge, gölge kenarında sıcak geçirgen ışık (subsurface)
    if (an && KYO()) { const A = (r, gg, b, a) => `rgba(${r},${gg},${b},${(a * k).toFixed(3)})`;
      gr.addColorStop(0, A(255, 255, 255, 0)); gr.addColorStop(.12, A(255, 255, 255, .05)); gr.addColorStop(.24, A(255, 250, 245, .16)); gr.addColorStop(.38, A(255, 255, 255, .03)); gr.addColorStop(.5, A(110, 40, 80, 0));
      gr.addColorStop(.74, A(110, 40, 80, .12)); gr.addColorStop(.88, A(110, 40, 80, .17)); gr.addColorStop(1, A(255, 140, 120, .2)); }
    else if (an) { const hl = `rgba(255,255,255,${(.2 * k).toFixed(3)})`; gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.15, 'rgba(255,255,255,0)'); gr.addColorStop(.2, hl); gr.addColorStop(.26, hl); gr.addColorStop(.32, 'rgba(255,255,255,0)'); gr.addColorStop(.33, 'rgba(60,20,40,0)'); gr.addColorStop(.6, 'rgba(60,20,40,0)'); gr.addColorStop(.61, `rgba(90,30,60,${(.16 * k).toFixed(3)})`); gr.addColorStop(1, `rgba(90,30,60,${(.2 * k).toFixed(3)})`); }
    else {
    gr.addColorStop(0, `rgba(40,20,15,${.08 * k})`); gr.addColorStop(.24, `rgba(255,255,255,${.11 * k})`); gr.addColorStop(.5, 'rgba(255,255,255,0)');
    gr.addColorStop(.78, `rgba(40,20,15,${.1 * k})`); gr.addColorStop(1, `rgba(40,20,15,${.24 * k})`); }
    g.beginPath(); cat(g, limbPts(P), true); g.closePath(); g.fillStyle = gr; g.fill();
  }
  // ✋ el (yüz boyunun ≈ %60'ı: anime oranında, v1250'de küçüldü; yerel x bilekten parmak ucuna, ölçek 1.1 × 1.02; f: başparmak yönü ±1) · gs el hareketi:
  // relax gevşek (bitişik, hafif kıvrık) · flat düz (bitişik, düz) · open açık (yelpaze) · fist yumruk · point işaret · peace iki parmak · grip tutma (C gibi kıvrık); 💅 oje
  function hand(g, L, W, a, col, f, gs = 'relax') {
    if (LOD > 1) { ell(g, W[0] + Math.cos(a) * 2.8, W[1] + Math.sin(a) * 2.8, 2.6, 1.7, col); return; }
    g.save(); g.translate(W[0], W[1]); g.rotate(a); g.scale(1.1, 1.02 * f);
    const ln = L.nl ? .5 : 0, D = 'rgba(60,25,15,.18)';
    // 🎌 animede önce bütün parçaların kontürü (kalın çizgi), sonra dolgu: iç çizgiler örtülür, kolla aynı dış kontür kalır
    let OUT = false;
    const FL = () => { if (OUT) g.stroke(); else g.fill(); }, EL = (x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); FL(); };
    const nail = (x, y, an) => { if (!L.nail || OUT) return; g.save(); g.translate(x, y); g.rotate(an); ell(g, -.2, 0, .3 + ln * .25, .2, L.nail); if (L.kyo) ell(g, -.3, -.07, .13 + ln * .08, .06, 'rgba(255,255,255,.75)'); g.restore(); };
    const fing = (x, y, an, l, w, tip = 1) => { const lx = tip ? ln : 0, c = Math.cos(an), s = Math.sin(an), ex = x + c * (l + lx), ey = y + s * (l + lx), nx = -s, ny = c, r = w * .42;
      g.fillStyle = col; g.beginPath(); g.moveTo(x + nx * w / 2, y + ny * w / 2); g.lineTo(ex + nx * r, ey + ny * r); g.arc(ex, ey, r, an + Math.PI / 2, an - Math.PI / 2, true); g.lineTo(x - nx * w / 2, y - ny * w / 2); g.closePath(); FL(); if (tip) nail(ex, ey, an); };
    // iki boğumlu parmak: kök bölümü düz, uç bölümü cu kadar avuca kıvrık (yalnız uçta tırnak)
    const fing2 = (x, y, an, l, w, cu) => { const l1 = l * .55, x2 = x + Math.cos(an) * l1, y2 = y + Math.sin(an) * l1; fing(x, y, an, l1 + .12, w, 0); fing(x2, y2, an + cu, l * .45, w * .9); };
    const palm = (x1 = 3.9) => { g.fillStyle = col; g.beginPath(); g.moveTo(-.3, -1.15); g.bezierCurveTo(1.4, -1.45, x1 - .8, -1.55, x1, -1.25); g.bezierCurveTo(x1 + .45, -.5, x1 + .45, .6, x1, 1.25); g.bezierCurveTo(x1 - 1.2, 1.6, 2, 1.55, -.3, 1.15); g.closePath(); FL(); };
    const thumb = (an, l) => fing(1.3, -1.1, an, l, .95);
    const seam = (fn) => { if (OUT) return; g.strokeStyle = D; g.lineWidth = .1; fn(); };
    const body = () => {
      g.fillStyle = col;
      // (referans) tüm hareketlerde ince, iki boğumlu ayrı parmaklar (fing2); parmak araları yalnız ince açık çizgi, eklem yerleri tek kontürde birleşir
      if (gs === 'open') { fing2(1.2, -1.05, -.95, 2.6, .9, .18); palm(); [[-.95, -.34, 2.95, .1], [-.32, -.11, 3.35, .08], [.3, .1, 3.2, .1], [.9, .33, 2.55, .14]].forEach(([y, an, l, cu]) => fing2(3.6, y, an, l, .66, cu)); }
      else if (gs === 'fist' || gs === 'point' || gs === 'peace') {
        // yumruk: parmaklar avuca katlanır (boğum yumruları + katlanmış orta bölüm), işaret / zafer parmağı düz uzanır
        palm(3.5); g.fillStyle = col; for (const y of [-.88, -.29, .3, .88]) { if ((gs !== 'fist' && y < -.8) || (gs === 'peace' && y < 0)) continue; EL(4.1, y, .62, .4); EL(3.55, y + .12, .5, .36); }
        seam(() => { for (const y of [-.58, 0, .59]) line(g, 3.6, y, 4.6, y); });
        if (gs !== 'fist') fing2(3.8, -.88, gs === 'peace' ? -.3 : -.04, 3.5, .68, .05);
        if (gs === 'peace') fing2(3.8, -.29, .12, 3.7, .68, .04);
        fing2(1.2, -1.05, .2, 2.7, .9, .55);
      } else if (gs === 'grip') {
        fing2(1.2, -1.05, -.6, 2.8, .9, .3); palm(); [[-.92, 2.2], [-.3, 2.5], [.3, 2.4], [.9, 2]].forEach(([y, l]) => fing2(3.55, y, .3, l, .7, 1.15));
      } else if (gs === 'flat') {
        // düz: bitişik dört ince parmak (hafif üst üste), uçlar ayrı yuvarlak, aralarda ince çizgi
        fing2(1.2, -1.05, -.35, 2.8, .92, .15); palm(); [[-.84, 3.05], [-.28, 3.45], [.28, 3.35], [.84, 2.8]].forEach(([y, l]) => fing2(3.5, y * .92, y * .04, l, .7, .05));
        seam(() => { g.strokeStyle = 'rgba(60,25,15,.2)'; for (const y of [-.56, 0, .56]) line(g, 4.2, y * .92, 6.1 + (y ? 0 : .3), y * .95); });
      } else {
        // gevşek (referans): ayrı ince parmaklar, iki boğumlu; işaretten serçeye kısalır ve daha çok kıvrılır, hafif yelpaze; başparmak avuca yakın
        fing2(1.2, -1.05, -.32, 2.7, .92, .42); palm(3.8);
        [[-.84, 2.55, -.12, .26], [-.28, 2.85, -.04, .36], [.28, 2.72, .05, .48], [.82, 2.15, .13, .62]].forEach(([y, l, an, cu]) => fing2(3.55, y, an, l, .7, cu));
        seam(() => { g.strokeStyle = 'rgba(60,25,15,.2)'; for (const y of [-.56, 0, .56]) line(g, 3.4, y, 4.3, y); });
        if (!OUT) soft(g, 3, .9, 1.8, .45, '#3a1a10', .1);
      }
    };
    // kontür bilekte (avuç tabanı) çizilmez: kol ile el tek parça görünsün
    if (L.an && !LOD) { OUT = true; g.save(); g.beginPath(); g.rect(.25, -12, 30, 24); g.clip(); g.strokeStyle = kInk(L); g.lineWidth = L.kyo ? .5 : .62; g.lineJoin = 'round'; body();
      // 🎐 kyo: gölge yanında (ekranda sağ alt) kalın — kaydırma yerel eksenlere döndürülür
      if (L.kyo) { const ca = Math.cos(a), sa = Math.sin(a), dx = .24, dy = .2; g.translate((ca * dx + sa * dy) / 1.1, (-sa * dx + ca * dy) / (1.02 * f)); body(); }
      g.restore(); OUT = false; }
    body();
    g.restore();
  }
  /* 🦶 önden ayak (a: ayak bileği, sd: dışa dönüklük): bilekten parmaklara genişleyen tek hat, ucu yuvarlak.
   * 👠 topuklu: dar, sivri burunlu, ayak sırtı açık (ayakkabı burnu örter) + iç tarafta arkadan görünen ince topuk · 🥿 babet: ayak sırtı açık, yuvarlak burun
   * 👟 spor: geniş + beyaz taban çizgisi + bağcık · yalınayak: parmak araları */
  function footFront(g, a, sd, col, S, L) {
    const hl = S.heel, sn = S.shoe === '#f4f4f4', bare = S.shoe === 'skin', pump = (hl || !S.shoe) && !bare && !S.boots;
    const w = hl ? 1.35 : sn ? 2.15 : 1.85, x = a[0] + sd * .3, y = a[1], o = sd * .35, by = hl ? 4.7 : 4.25;
    if (hl) { const hx = x - sd * 1.1; g.fillStyle = shade(col, -.3); g.beginPath(); g.moveTo(hx - .6, y + 1.6); g.lineTo(hx + .6, y + 1.6); g.lineTo(hx + .16, y + 4.55); g.lineTo(hx - .14, y + 4.55); g.closePath(); g.fill(); }
    const path = () => { g.beginPath(); g.moveTo(x - 1.3, y - .4);
      g.bezierCurveTo(x - 1.45, y + 1.3, x - w + o - .1, y + 2.3, x - w + o, y + 3.4);
      if (hl) g.bezierCurveTo(x - w + o + .3, y + 4.2, x + o - .4, y + by, x + o, y + by), g.bezierCurveTo(x + o + .4, y + by, x + w + o - .3, y + 4.2, x + w + o, y + 3.4);
      else g.bezierCurveTo(x - w + o + .1, y + by, x + w + o - .1, y + by, x + w + o, y + 3.4);
      g.bezierCurveTo(x + w + o + .1, y + 2.3, x + 1.45, y + 1.3, x + 1.3, y - .4); g.closePath(); };
    path(); g.fillStyle = pump ? shade(L.skin, -.03) : col; g.fill();
    if (pump) { g.save(); path(); g.clip(); const vy = y + (hl ? 2.5 : 2.8); g.fillStyle = col; g.beginPath(); g.moveTo(x - 4, vy + .4); g.quadraticCurveTo(x + o, vy - .5, x + 4, vy + .4); g.lineTo(x + 4, y + 6); g.lineTo(x - 4, y + 6); g.closePath(); g.fill();
      soft(g, x + o - .5, vy + .9, w * .6, .5, '#ffffff', .25); g.restore(); soft(g, x - .3, y + 1.2, .8, 1, '#ffffff', .12); }
    else soft(g, x - .3, y + 1.6, .9, 1.4, '#ffffff', .14);
    soft(g, x + o, y + by - .5, w * .9, .5, '#2a140c', .14);
    if (sn) { g.strokeStyle = '#d9d9d9'; g.lineWidth = .55; g.beginPath(); g.moveTo(x - w + o, y + 3.5); g.bezierCurveTo(x - w + o + .2, y + by + .1, x + w + o - .2, y + by + .1, x + w + o, y + 3.5); g.stroke();
      g.strokeStyle = 'rgba(80,80,90,.5)'; g.lineWidth = .2; for (let k = 0; k < 3; k++) line(g, x - .7, y + 1 + k * .6, x + .7, y + 1 + k * .6); }
    if (bare) { g.strokeStyle = 'rgba(60,25,15,.22)'; g.lineWidth = .12; for (let k = 1; k < 5; k++) { const tx = x - w + o + k * (w * 2 / 5) + sd * .1; line(g, tx, y + by - .9, tx, y + by - .15); }
      if (L.kyo && !LOD) soft(g, x + o, y + by - .7, w * .85, .7, KYO_BL, .16);
      if (L.nail && !LOD) for (let k = 0; k < 5; k++) { const tx = x - w + o + (k + .5) * (w * 2 / 5); ell(g, tx, y + by - .45 - Math.abs(k - 2) * .08, k === 2 - sd * 2 ? .3 : .2, .16, L.nail); } }
    // 🎌 referans: ayakkabı burnunda parlak vurgu, ayak sırtında ışık; anime kontür
    if (!bare && LOD < 2) { ell(g, x + o - w * .32, y + by - 1.15, w * .3, .28, `rgba(255,255,255,${pump || S.boots ? .5 : .3})`); }
    if (pump && LOD < 2) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = .3; g.lineCap = 'round'; line(g, x - .5, y + .1, x - .3 + o * .5, y + 2); g.lineCap = 'butt'; }
    // kontür ayak bileğinin altından başlar: bacakla ayak arasında dikiş çizgisi olmasın
    if (L.an && LOD < 2) { g.save(); g.beginPath(); g.rect(x - 6, y + .7, 12, 9); g.clip(); path(); g.strokeStyle = bare || pump ? kInk(L) : shade(col, -.45); g.lineWidth = .3; g.stroke(); g.restore(); }
  }
  // 🔙 arkadan ayak: topuk yuvarlağı; topukluda ortada ince topuk
  function footBack(g, a, sd, col, S) {
    const x = a[0] + sd * .2, y = a[1], hl = S.heel, by = hl ? 3.2 : 4.1;
    g.fillStyle = col; g.beginPath(); g.moveTo(x - 1.2, y - .4); g.bezierCurveTo(x - 1.4, y + 1.6, x - 1.6, y + 3, x - .9, y + by); g.quadraticCurveTo(x, y + by + .45, x + .9, y + by); g.bezierCurveTo(x + 1.6, y + 3, x + 1.4, y + 1.6, x + 1.2, y - .4); g.closePath(); g.fill();
    if (hl) { g.fillStyle = shade(col, -.3); g.beginPath(); g.moveTo(x - .55, y + 3.3); g.lineTo(x + .55, y + 3.3); g.lineTo(x + .14, y + 4.6); g.lineTo(x - .12, y + 4.6); g.closePath(); g.fill(); }
    soft(g, x - .3, y + 1.8, .6, 1.2, '#ffffff', .12);
  }
  // 🦾 v1313 omuz eklemi: kolun gövde içindeki kökü omuzda solar (kol gövdeye ayrı boru gibi binmez); önden / arkadan sarkan kolun yuvarlak ucu omuz hattını aşmaz (top eklem görünmesin)
  // ARMP: gövde siluet noktaları (drawFront TP / drawSide P), kollar çizilirken dolu
  let ARMP = null;
  function armDraw(g, L, S, E, W, ...a) {
    if (!ARMP || LOD > 1) return armDraw0(g, L, S, E, W, ...a);
    const P = ARMP, u = unit(E[0] - S[0], E[1] - S[1]), R = 7, along = p => (p[0] - S[0]) * u[0] + (p[1] - S[1]) * u[1];
    // ön kol / el omuza geri dönüyorsa (yüze, omza dokunma) soldurma kolu silebilir → düz çizim
    const v = [W[0] - E[0], W[1] - E[1]], vl = v[0] * v[0] + v[1] * v[1] || 1, t = clamp(((S[0] - E[0]) * v[0] + (S[1] - E[1]) * v[1]) / vl, 0, 1), fd = Math.hypot(E[0] + v[0] * t - S[0], E[1] + v[1] * t - S[1]);
    // yandan kol gövdenin önünde: çıplak kol giyinik gövdeye solarsa omuzda kumaş görünür → düz çizim
    const O = L.O || {}, sl = a[1], bareArm = !sl || sl.k === 'none', dressed = O.dress || O.top || (O.bra && O.bra.k !== 'none');
    if (along(E) < 4 || (!SEAM && bareArm && dressed)) return armDraw0(g, L, S, E, W, ...a);
    // ön kol / el omuz dairesine giriyorsa (düşünme, çene, içme): soldurma maskesi ön kol + eli dışarıda bırakır (yalnız üst kol kökü solar)
    const fq = fd < R + 3 ? (() => { const d = unit(v[0], v[1]); return limbPts([[E[0], E[1], L.fa * 1.5], [W[0], W[1], 5.5], [W[0] + d[0] * 4, W[1] + d[1] * 4, 5.5]]); })() : null;
    const box = [S, E, W].flatMap(p => [[p[0] - 12, p[1] - 12], [p[0] + 12, p[1] + 12]]);
    // önden / arkadan sarkan kol: başlangıç kol boyunca biraz aşağı alınır → yuvarlak üst uç gövdenin omuz hattının altında kalır (dirsek / el aynı yerde)
    // yatay / göğsün önündeki kolda kök aşağı iner (omuz hattının üstünde top kalmaz), soldurma sarkan ve kalkık kolda: h 0 → 1 (yumuşak, animasyonda sıçramaz); ön kolu omza dönen yatay kol opak kalır
    const k = SEAM && P === SEAM ? 1.6 * ss((u[1] + .5) / .8) : 0, kh = SEAM && P === SEAM ? 1.4 * (1 - Math.abs(u[1])) : 0, S2 = k || kh ? [S[0] + u[0] * kh, S[1] + k + u[1] * kh] : S, h = bareArm && dressed ? 0 : fq ? ss((u[1] - .2) / .3) : Math.max(ss((u[1] - .2) / .3), ss((.1 - u[1]) / .3)), a0 = -7 + 5.8 * h, a1 = -5.8 + 10.3 * h;
    fadeIn(g, [S[0] + u[0] * a0, S[1] + u[1] * a0], [S[0] + u[0] * a1, S[1] + u[1] * a1], box, f => armDraw0(f, L, S2, E, W, ...a),
      f => { f.beginPath(); cat(f, P, true); f.closePath(); f.clip();
        if (fq) { f.beginPath(); f.rect(S[0] - 1e3, S[1] - 1e3, 2e3, 2e3); cat(f, fq, true); f.closePath(); f.clip('evenodd'); }
        f.beginPath(); f.arc(S[0], S[1], R, 0, Math.PI * 2); });
  }
  function armDraw0(g, L, S, E, W, col, sl, dk, gs, wr = 0) {
    // kontur: omuz başı (deltoid) → pazı → ince dirsek → dirsek altında kalınlaşan ön kol → ince bilek
    const P = [[S[0], S[1], L.ua * 1.22], [...lerp2(S, E, .2), L.ua * 1.14], [...lerp2(S, E, .5), L.ua * 1.04], [...lerp2(S, E, .82), L.ua * .9], [E[0], E[1], L.fa * .88], [...lerp2(E, W, .22), L.fa * 1.1], [...lerp2(E, W, .6), L.fa * .86], [W[0], W[1], L.male ? 2.35 : 2]];
    // 💪 kas hattı (v1283): merkez çizgisi dış / iç yana kayar → simetrik boru yerine deltoid dışta, pazı içte, ön kol kası (brakioradyal) dirseğin altında dışta şişer
    // 🦴 dirsek bükülünce dış ucu (olekranon) sivrilir, iç kıvrım daralır; bf 0 düz … 1 dik açı
    const sg = Math.sign(S[0]) || 1, u1 = unit(E[0] - S[0], E[1] - S[1]), u2 = unit(W[0] - E[0], W[1] - E[1]);
    const nOut = u => { const n = [-u[1], u[0]]; return n[0] * sg < 0 ? [-n[0], -n[1]] : n; }, n1 = nOut(u1), n2 = nOut(u2);
    const mv = (p, n, k) => { p[0] += n[0] * k; p[1] += n[1] * k; };
    mv(P[1], n1, L.ua * .1); mv(P[2], n1, -L.ua * .06); P[2][2] *= 1.03; mv(P[5], n2, L.fa * .12); P[5][2] *= 1.04;
    const bf = ss(1 - (u1[0] * u2[0] + u1[1] * u2[1])), eo = unit(u1[0] - u2[0], u1[1] - u2[1]);
    if (bf > .05) { mv(P[4], eo, L.fa * .16 * bf); P[3][2] *= 1 - .06 * bf; P[5][2] *= 1 - .05 * bf; }
    // dirsekte bölünür (limb2): bükülünce ilmek yok; omuz ucu kontürsüz, kol gövdeye dikişsiz bağlanır; bilek ucu avuç genişliğinde (el kontürüyle basamak olmasın)
    const ed = L.an ? kInk(L) : 'rgba(60,30,20,.1)', lw = L.an ? .45 : .3, hide = SEAM && { c: S, r: ARM[0] * .6, Ps: [SEAM] };
    // 🫱 koltuk altı köprüsü: kol kalktıkça üst kolun alt kenarından gövde yanına içbükey deri (kıyafette kol rengi) gerilir; omuz başı ayrı disk gibi durmaz, koltuk altında çentik kalmaz
    const rs = ss((.35 - unit(E[0] - S[0], E[1] - S[1])[1]) / 1.1);
    if (SEAM) { const u = unit(E[0] - S[0], E[1] - S[1]);
      if (rs > .02) {
        const n4 = SEAM.length - 5, lf = Math.hypot(SEAM[4][0] - S[0], SEAM[4][1] - S[1]) < Math.hypot(SEAM[n4][0] - S[0], SEAM[n4][1] - S[1]), Ap = SEAM[lf ? 4 : n4], Sh = SEAM[lf ? 3 : n4 + 1];
        let n = [-u[1], u[0]]; if (n[0] * (Ap[0] - S[0]) + n[1] * (Ap[1] - S[1]) < 0) n = [-n[0], -n[1]];
        const m = lerp2(S, E, .42), Q = [m[0] + n[0] * L.ua * .5, m[1] + n[1] * L.ua * .5], C = lerp2(lerp2(Q, Ap, .5), S, .25 + rs * .2);
        const crv = [0, 1, 2, 3, 4, 5, 6].map(k => { const t = k / 6, a = 1 - t; return [a * a * Q[0] + 2 * a * t * C[0] + t * t * Ap[0], a * a * Q[1] + 2 * a * t * C[1] + t * t * Ap[1]]; }), W = [S, ...crv, Sh];
        g.strokeStyle = ed; g.lineWidth = lw * 2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(...crv[0]); crv.slice(1).forEach(p => g.lineTo(...p)); g.stroke(); g.lineJoin = 'miter';
        g.fillStyle = sl && sl.k !== 'none' ? (dk ? shade(sl.c, dk) : sl.c) : col; g.beginPath(); g.moveTo(...W[0]); W.slice(1).forEach(p => g.lineTo(...p)); g.closePath(); g.fill();
        hide.Ps.push(W); } }
    limb2(g, P, 4, col, ed, lw, true, hide);
    // 💪 omuz başı (deltoid) yuvarlak; dirsek kemiği ve iç kıvrımı; kaslıda pazı ışığı
    if (rs < .9) ell(g, S[0], S[1] + 1.1, L.ua * .62 * (1 - rs * .7), L.ua * .5 * (1 - rs * .7), col);
    // 🦴 dirsek iç kıvrımı: bükülünce kısa yay
    if (bf > .3 && LOD < 2) { const ei = [-eo[0], -eo[1]], pn = [-ei[1], ei[0]], c0 = [E[0] + ei[0] * L.fa * .3, E[1] + ei[1] * L.fa * .3], q = L.fa * .28 * bf;
      g.strokeStyle = L.an ? alpha(kInk(L), .55 * bf) : `rgba(60,30,20,${(.14 * bf).toFixed(2)})`; g.lineWidth = .26; g.lineCap = 'round';
      g.beginPath(); g.moveTo(c0[0] - pn[0] * q, c0[1] - pn[1] * q); g.quadraticCurveTo(c0[0] + ei[0] * .4, c0[1] + ei[1] * .4, c0[0] + pn[0] * q, c0[1] + pn[1] * q); g.stroke(); g.lineCap = 'butt'; }
    soft(g, E[0], E[1], 1.2, 1.4, '#3a1a10', .05);
    // 🎐 kyo: dirsek ve omuz başında allık (kol kumaşı sonra örter)
    if (L.kyo && !LOD && col === L.skin) { soft(g, E[0] + eo[0] * L.fa * .2, E[1] + eo[1] * L.fa * .2, L.fa * .6, L.fa * .55, KYO_BL, .13); soft(g, S[0] + sg * L.ua * .25, S[1] + 1.2, L.ua * .55, L.ua * .45, KYO_BL, .1); }
    if (L.mus) { const m = lerp2(S, E, .45); soft(g, m[0] - .5, m[1], L.ua * .45, 2.2, '#ffffff', .1 * L.mus); }
    // 🔬 det: omuz kası (deltoid) alt yayı + ön kolda ince ışık çizgisi (kol kumaşı sonra örter)
    if (L.det && !LOD && col === L.skin) { const m = lerp2(S, E, .38), u = unit(E[0] - S[0], E[1] - S[1]), n = [-u[1], u[0]];
      g.strokeStyle = alpha(kInk(L), .15); g.lineWidth = .15; g.lineCap = 'round'; g.beginPath(); g.moveTo(m[0] - n[0] * L.ua * .35, m[1] - n[1] * L.ua * .35); g.quadraticCurveTo(m[0] + u[0] * 1.2, m[1] + u[1] * 1.2, m[0] + n[0] * L.ua * .1, m[1] + n[1] * L.ua * .1); g.stroke();
      const f0 = lerp2(E, W, .2), f1 = lerp2(E, W, .75), v = unit(W[0] - E[0], W[1] - E[1]), o = L.fa * .25 * (v[1] > 0 ? 1 : -1);
      g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = .3; line(g, f0[0] - v[1] * o, f0[1] + v[0] * o, f1[0] - v[1] * o * .7, f1[1] + v[0] * o * .7); g.lineCap = 'butt'; }
    const d = unit(W[0] - E[0], W[1] - E[1]), a = Math.atan2(d[1], d[0]), sn = Math.sin(a);
    // 🦴 bilek eklemi: sarkan gevşek elde bilek gövdeye doğru hafif kırılır ve yavaşça salınır (önden; yan görünümde düz)
    const wb = (!gs || gs === 'relax') && Math.abs(S[0]) > 3 && d[1] > .6 ? (.16 + Math.sin(TT * 1.3 + S[0]) * .05) * Math.sign(S[0]) * d[1] : 0;
    // el kolla aynı tonda: animede kolun cel gölgesinin ortalamasına denk hafif koyu
    hand(g, L, W, a + wb - wr * sg, L.an && /^#/.test(col) ? shade(col, -.05) : col, (-(Math.sign(S[0]) || 1)) * (Math.sign(sn) || 1), gs);
    if (!L.an) soft(g, W[0], W[1], 1.2, 1.2, '#3a1a10', .1);
    if (L.kyo && !LOD && col === L.skin) { soft(g, W[0] + d[0] * 6.2, W[1] + d[1] * 6.2, 1.7, 1.7, KYO_BL, .12); soft(g, W[0] - d[0] * 1.1, W[1] - d[1] * 1.1, 1.1, .9, KYO_SH, .09); }
    if (sl && sl.k !== 'none') {
      const sc = dk ? shade(sl.c, dk) : sl.c; g.save(); if (sl.sh) g.globalAlpha = sl.sh;
      // uzun kol omuzda dar (dikiş omuz başında; kabarık görünmesin), aşağıda bol
      const Q = sl.k === 'long' ? limbPts(P.slice(0, 7).concat([[W[0] - d[0] * .6, W[1] - d[1] * .6, 2.9]]).map((p, j) => [p[0], p[1], p[2] * (j < 2 ? .96 : 1.1)]), .1)
        : sl.k === 'short' ? limbPts(P.slice(0, 3).map(p => [p[0], p[1], p[2] * 1.18]), .1)
        // 🎀 balon kol: omuzda kabarık, pazının ortasında büzgülü bantla biter
        : sl.k === 'puff' ? limbPts([P[0], P[1], lerp2(P[1], P[2], .55).concat(P[2][2]), P[2]].map((p, j) => [p[0], p[1], p[2] * [1.55, 1.9, 1.6, 1.15][j]]), .25) : limbPts(P.slice(0, 2).map(p => [p[0], p[1], p[2] * 1.15]), .1);
      blob(g, Q, sc);
      // 🧵 kol: gövdeyle aynı doku, manşet / kol ağzı bandı + dikiş, dirsekte kumaş kırışığı
      if (LOD < 2 && /^#/.test(sl.c)) { const xs = Q.map(p => p[0]), ys = Q.map(p => p[1]), dkc = shade(sl.c, L.an ? -.4 : -.28);
        g.save(); g.beginPath(); cat(g, Q, true); g.closePath(); g.clip();
        texture(g, sl, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
        const band = (c0, u, w) => { const n = [-u[1], u[0]]; g.strokeStyle = alpha(dkc, .7); g.lineWidth = w; line(g, c0[0] + n[0] * 5, c0[1] + n[1] * 5, c0[0] - n[0] * 5, c0[1] - n[1] * 5);
          if (!LOD) { g.strokeStyle = alpha(dkc, .55); g.lineWidth = .18; g.setLineDash([.45, .35]); const c1 = [c0[0] - u[0] * (w / 2 + .45), c0[1] - u[1] * (w / 2 + .45)]; line(g, c1[0] + n[0] * 5, c1[1] + n[1] * 5, c1[0] - n[0] * 5, c1[1] - n[1] * 5); g.setLineDash([]); } };
        if (sl.k === 'long') { band([W[0] - d[0] * 1.5, W[1] - d[1] * 1.5], d, 1.7);
          if (!LOD) { const u = unit(E[0] - S[0], E[1] - S[1]), n = [-u[1], u[0]]; g.strokeStyle = alpha(dkc, .45); g.lineWidth = .22; g.lineCap = 'round';
            for (const k of [-1.1, .6]) { const c0 = [E[0] + u[0] * k, E[1] + u[1] * k]; g.beginPath(); g.moveTo(c0[0] - n[0] * 1.4, c0[1] - n[1] * 1.4); g.quadraticCurveTo(c0[0] + u[0] * .7, c0[1] + u[1] * .7, c0[0] + n[0] * 1.2, c0[1] + n[1] * 1.2); g.stroke(); } g.lineCap = 'butt'; } }
        else if (sl.k === 'short' || sl.k === 'puff') { const u = unit(E[0] - S[0], E[1] - S[1]); band([P[2][0] - u[0] * .8, P[2][1] - u[1] * .8], u, 1.5);
          if (sl.k === 'puff' && !LOD) { const n = [-u[1], u[0]], m = lerp2(P[0], P[2], .45); g.strokeStyle = alpha(dkc, .45); g.lineWidth = .22; for (const k of [-1.4, 0, 1.4]) { g.beginPath(); g.moveTo(m[0] + n[0] * k - u[0] * 3, m[1] + n[1] * k - u[1] * 3); g.quadraticCurveTo(m[0] + n[0] * k * 1.4, m[1] + n[1] * k * 1.4, m[0] + n[0] * k - u[0] * -3.4, m[1] + n[1] * k + u[1] * 3.4); g.stroke(); } } }
        // 🔬 det: omuz dikişi (kesik), kol boyunca ışık (sol) / gölge (sağ) şeridi, dirsek altında zikzak kırışık, ön kolda çapraz burgu kıvrımları, manşet üstünde bolluk
        if (L.det && !LOD) { const u = unit(E[0] - S[0], E[1] - S[1]), n = [-u[1], u[0]]; g.lineCap = 'round';
          g.strokeStyle = alpha(dkc, .4); g.lineWidth = .16; g.setLineDash([.4, .3]); const s0 = [S[0] + u[0] * 1.2, S[1] + u[1] * 1.2]; line(g, s0[0] - n[0] * L.ua * .55, s0[1] - n[1] * L.ua * .55, s0[0] + n[0] * L.ua * .55, s0[1] + n[1] * L.ua * .55); g.setLineDash([]);
          const ln = sl.k === 'long' ? [S, E, W] : [S, lerp2(S, E, sl.k === 'short' ? .5 : .3)];
          for (let k = 0; k < ln.length - 1; k++) { const a = ln[k], b = ln[k + 1], v = unit(b[0] - a[0], b[1] - a[1]), m = [-v[1], v[0]], o = (k ? L.fa : L.ua) * .3 * (m[0] < 0 ? 1 : -1);
            g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = .45; line(g, a[0] + v[0] * 1.5 + m[0] * o, a[1] + v[1] * 1.5 + m[1] * o, b[0] - v[0] * 1.5 + m[0] * o, b[1] - v[1] * 1.5 + m[1] * o);
            g.strokeStyle = alpha(dkc, .22); g.lineWidth = .55; line(g, a[0] + v[0] * 1.5 - m[0] * o, a[1] + v[1] * 1.5 - m[1] * o, b[0] - v[0] * 1.5 - m[0] * o, b[1] - v[1] * 1.5 - m[1] * o); }
          if (sl.k === 'long') { const v = unit(W[0] - E[0], W[1] - E[1]), m = [-v[1], v[0]]; g.strokeStyle = alpha(dkc, .38); g.lineWidth = .16;
            for (const k of [1.6, 2.6]) { const c0 = [E[0] + v[0] * k, E[1] + v[1] * k]; g.beginPath(); g.moveTo(c0[0] - m[0] * 1.2, c0[1] - m[1] * 1.2); g.lineTo(c0[0] + v[0] * .6, c0[1] + v[1] * .6); g.lineTo(c0[0] + m[0] * 1.1, c0[1] + m[1] * 1.1); g.stroke(); }
            for (const k of [.45, .65]) { const c0 = lerp2(E, W, k); line(g, c0[0] - m[0] * 1.1, c0[1] - m[1] * 1.1, c0[0] + m[0] * .9 + v[0] * 1.2, c0[1] + m[1] * .9 + v[1] * 1.2); }
            const cb = [W[0] - d[0] * 3, W[1] - d[1] * 3]; g.strokeStyle = alpha(dkc, .3); g.beginPath(); g.moveTo(cb[0] - m[0] * 1.3, cb[1] - m[1] * 1.3); g.quadraticCurveTo(cb[0] - v[0] * .5, cb[1] - v[1] * .5, cb[0] + m[0] * 1.3, cb[1] + m[1] * 1.3); g.stroke(); }
          g.lineCap = 'butt'; }
        g.restore(); }
      g.restore();
    }
    limbShade(g, P, 1, L.an);
  }
  // v1291: 17 / 14.5 → 16 / 13.6 (kollar gövdeye göre uzun görünüyordu)
  const ARM = [16, 13.6];
  // 📣 ponpon: elde kabarık şerit yumağı (kıyafet rengi + beyaz), hafif titrer
  function pompom(g, W, c) {
    const col = /^#/.test(c || '') ? c : '#d81b60';
    for (let i = 0; i < (LOD > 1 ? 6 : 22); i++) { const a = i * 2.39996 + TT * 3, d = Math.sqrt((i + .5) / 22) * 3.6; ell(g, W[0] + Math.cos(a) * d, W[1] - 1 + Math.sin(a) * d, 1.3, .8, i % 3 ? col : '#fafafa'); }
    if (!LOD) soft(g, W[0] - 1, W[1] - 2.2, 1.8, 1.2, '#ffffff', .35);
  }
  const fillP = (g, P, col) => { g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) g.lineTo(P[i][0], P[i][1]); g.closePath(); if (col) g.fillStyle = col; g.fill(); };
  const clipP = (g, P) => { g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) g.lineTo(P[i][0], P[i][1]); g.closePath(); g.clip(); };
  // 🧵 doku: çizgili, örgü, dantel, file, puantiye, çiçek, yıldız, çilek çekirdeği, inek, pul; parlak kumaşta ışık (bölge önceden kırpılmış olmalı)
  function texture(g, m, x0, y0, x1, y1) {
    if (LOD > 1) return;
    const c = m.c || '#888', line_ = (a, b, cc, d, col, w) => { g.strokeStyle = col; g.lineWidth = w; line(g, a, b, cc, d); };
    if (m.st) for (let x = x0; x < x1; x += 1.4) line_(x, y0, x, y1, alpha(shade(c, -.35), .55), .35);
    // 🐆 v1300 leopar deseni: açık zemin üstünde koyu kırık halkalar + içi orta ton
    if (m.pat === 'leopard') { let n = 0; for (let y = y0 + 1; y < y1; y += 2.4) for (let x = x0 + 1 + (n++ % 2) * 1.2; x < x1; x += 2.4) { const rr = .55 + ((Math.round(x * 7 + y * 3)) % 3) * .12;
      ell(g, x, y, rr * .8, rr * .65, alpha(shade(c, -.25), .8)); g.strokeStyle = alpha(shade(c, -.75), .85); g.lineWidth = .28; g.beginPath(); g.ellipse(x, y, rr, rr * .82, .4, .3, Math.PI * 1.3); g.stroke(); g.beginPath(); g.ellipse(x, y, rr, rr * .82, .4, Math.PI * 1.5, Math.PI * 1.95); g.stroke(); } }
    // 🌈 v1300 holografik: çapraz gökkuşağı geçişi
    if (m.holo) { const gr = g.createLinearGradient(x0, y0, x1, y1); [['#ff80d5', 0], ['#80d8ff', .35], ['#b9f6ca', .6], ['#ffd180', 1]].forEach(([cc, o]) => gr.addColorStop(o, alpha(cc, .45))); g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0); }
    // 🍭 v1298 yatay renkli çizgi (hst: çizgi rengi)
    if (m.hst) { g.fillStyle = m.hst; for (let y = y0; y < y1; y += 2.6) g.fillRect(x0, y, x1 - x0, 1.3); }
    if (m.knit) for (let y = y0; y < y1; y += 1.1) line_(x0, y, x1, y, alpha(shade(c, -.25), .22), .3);
    if (m.lace) { g.fillStyle = alpha(shade(c, .35), .3); for (let y = y0; y < y1; y += 1.3) for (let x = x0 + ((y - y0) / 1.3 % 2) * .65; x < x1; x += 1.3) { g.beginPath(); g.arc(x, y, .32, 0, Math.PI * 2); g.fill(); } }
    if (m.net) for (let k = -40; k < 40; k += 1.3) { line_(x0 + k, y0, x0 + k + (y1 - y0), y1, alpha(shade(c, -.3), .5), .2); line_(x0 + k, y1, x0 + k + (y1 - y0), y0, alpha(shade(c, -.3), .5), .2); }
    const P = m.pat, dots = (step, r, cols) => { let n = 0; for (let y = y0 + 1; y < y1; y += step) for (let x = x0 + 1 + (n++ % 2) * step / 2; x < x1; x += step) { g.fillStyle = cols[(n + Math.round(x * 3)) % cols.length]; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); } };
    if (P === 'dots') dots(3, .5, ['rgba(255,255,255,.85)']);
    if (P === 'flowers') dots(3.4, .85, ['#fff59d', '#f8bbd0', '#ffffff', '#ffe082']);
    if (P === 'seeds') dots(2.2, .25, ['#ffe082']);
    if (P === 'sparkle') dots(1.6, .18, ['rgba(255,255,255,.9)', 'rgba(255,240,180,.7)']);
    // 🏮 altın çiçek işleme: dört yapraklı küçük çiçekler, aralarda yaprak çizgisi
    if (P === 'floral') { let n = 0; g.strokeStyle = 'rgba(240,200,90,.7)'; g.lineWidth = .18; for (let y = y0 + 2; y < y1; y += 4.2) for (let x = x0 + 1.5 + (n++ % 2) * 2.1; x < x1; x += 4.2) {
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; g.beginPath(); g.ellipse(x + Math.cos(a) * .55, y + Math.sin(a) * .55, .5, .3, a, 0, Math.PI * 2); g.stroke(); } line(g, x + .9, y + .9, x + 1.9, y + 1.6); } }
    if (P === 'stars') { g.fillStyle = '#fff59d'; let n = 0; for (let y = y0 + 1.5; y < y1; y += 3.5) for (let x = x0 + 1 + (n++ % 2) * 1.7; x < x1; x += 3.5) { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .3 : .8, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); } }
    if (P === 'cow') { g.fillStyle = '#151515'; [[.2, .2, 2, 1.4], [.65, .35, 2.4, 1.6], [.35, .7, 1.8, 1.3], [.8, .8, 1.5, 1.1]].forEach(([u, v, rx, ry]) => { g.beginPath(); g.ellipse(x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, rx, ry, u, 0, Math.PI * 2); g.fill(); }); }
    if (m.gl) soft(g, x0 + (x1 - x0) * .3, y0 + (y1 - y0) * .3, (x1 - x0) * .35, (y1 - y0) * .3, '#ffffff', .28);
  }
  // 👚 yaka: gövdenin önden üst kenarı (gövde koordinatı); kol yeri dışı geniş tutulur, gövde hattıyla kırpılır
  function neckEdge(nk, L) {
    const W = 30, s = (a, b, w) => [[-W, -89], [-w, -89], ...a, ...b.map(([x, y]) => [-x, y]).reverse(), [w, -89], [W, -89]];
    if (nk === 'high') return [[-W, -89.5], [W, -89.5]];
    if (nk === 'scoop') return s([[-4.4, -84.6], [-3.3, -81.3], [0, -80.2]], [[-4.4, -84.6], [-3.3, -81.3]], 4.4);
    if (nk === 'v' || nk === 'collar') return s([[-3.8, -84.6], [0, nk === 'v' ? -76.8 : -79.5]], [[-3.8, -84.6]], 3.8);
    if (nk === 'deep' || nk === 'vest') return s([[-3.4, -84.6], [-.9, -72.8], [0, -71.2]], [[-3.4, -84.6], [-.9, -72.8]], 3.4);
    if (nk === 'square') return s([[-4.6, -84.6], [-4.6, -79.4], [0, -79.4]], [[-4.6, -84.6], [-4.6, -79.4]], 4.6);
    if (nk === 'strap') { const o = [[-W, -77.6], [-(L.ww + 2.6), -77.6], [-(L.ww + 1.8), -79.6], [-4, -79.6], [-2.6, -78.4], [0, -78]]; return [...o, ...o.slice(0, -1).map(([x, y]) => [-x, y]).reverse()]; }
    if (nk === 'tube') return [[-W, -77.4], [-2.4, -76.6], [0, -75.6], [2.4, -76.6], [W, -77.4]];
    // 💃 tek omuz: sol omuz kapalı, yaka çapraz iner, sağ omuz ve koltuk altı açık
    if (nk === 'one') return [[-W, -89], [-4, -89], [-3.4, -84.6], [-.6, -82], [3.4, -79.4], [L.ww + 2.6, -77.6], [W, -77.6]];
    // 🎀 v1299 halter: boyna bağlanan üçgen ön, omuzlar ve koltuk altı açık
    if (nk === 'halter') { const o = [[-W, -77.6], [-(L.ww + 2.6), -77.6], [-(L.ww + 1.4), -79.8], [-3, -85.4], [-1.4, -84.2], [0, -82.6]]; return [...o, ...o.slice(0, -1).map(([x, y]) => [-x, y]).reverse()]; }
    return s([[-3.6, -84.7], [-2, -83.4], [0, -83]], [[-3.6, -84.7], [-2, -83.4]], 3.6);
  }
  const LN = { micro: -71.2, crop: -66, waist: -61.8, hip: -53.5, thigh: -53.5, corset: -56, full: -40 };
  // yandan yaka: [arka üst y, ön üst y]
  const NK_SIDE = { crew: [-85.8, -85.4], scoop: [-85.8, -83], v: [-85.8, -80], collar: [-86.6, -81.5], deep: [-85.8, -75.5], vest: [-85.8, -75], square: [-84.5, -80.5], open: [-85.8, -85.4], high: [-89, -89], strap: [-80.5, -80], tube: [-77.5, -77.5], one: [-80.5, -80], halter: [-80.5, -84] };
  // 👕 gövde katmanları (gövde hattıyla kırpılmış): külotlu çorap, külot, jartiyer kemeri, sütyen, pantolon belden aşağı, üst / elbise / mayo / tulum gövdesi
  function wearTorso(g, L, O, V) {
    const P = pts => pts.map(p => V.tf(p[0], p[1])), hw = L.hw, sd = V.side;
    const paint = (m, pts, col) => { const W = P(pts); g.save(); if (m.sh) g.globalAlpha = m.sh; fillP(g, W, col || m.c); g.globalAlpha = 1; clipP(g, W); const xs = W.map(p => p[0]), ys = W.map(p => p[1]); texture(g, { ...m, c: col || m.c }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)); g.restore(); };
    if (O.sock && O.sock.k === 'tights') paint({ c: O.sock.c, sh: O.sock.a }, [[-30, -60], [30, -60], [30, -40], [-30, -40]]);
    if (O.sock && O.sock.k === 'fish') { g.save(); clipP(g, P([[-30, -60], [30, -60], [30, -40], [-30, -40]])); const a = V.tf(-16, -60), b = V.tf(16, -40); texture(g, { net: 1, c: '#888' }, a[0], a[1], b[0], b[1]); g.restore(); }
    // 🩲 külot (yandan: kalça arkası; tangada arka açık)
    const pn = O.pan;
    if (pn && pn.k !== 'none') {
      const k = pn.k, top = k === 'high' ? -60.5 : k === 'thong' ? -54.6 : -56, sm = pn.small ? .75 : 1;
      const front = sd ? [[16, top], [5, -49], [1.8, -46.2], [-3.4, -45.6], ...(k === 'thong' ? [[-6, -53], [-14, top + 1]] : k === 'cheeky' ? [[-5.5 - L.bp, -49.5], [-14, -52]] : [[-5.2 - L.bp, -48], [-14, -50]])]
        : k === 'boy' ? [[-(hw - .3), top], [hw - .3, top], [hw, -46], [-hw, -46]]
          // önden: bel kenarı ortada hafif iner, bacak oyuntusu kalça kemiğinden kasığa içbükey kıvrılır
          : (q => { const R = [[(hw - 1.3) * sm, top], [hw * (q + .22) * sm, top + (-50.8 - top) * .55], [hw * q * sm, -49.4], [hw * (q - .2) * sm, -47.4], [2 * sm, -45.2]]; return [[-(hw - 1.3) * sm, top], [-hw * .5 * sm, top + .45], [0, top + .7], [hw * .5 * sm, top + .45], ...R, ...R.slice(1).map(([x, y]) => [-x, y]).reverse()]; })(k === 'cheeky' ? .45 : .55);
      paint(pn, V.back && !sd ? (k === 'thong' ? [[-(hw - 1.3), top], [hw - 1.3, top], [1.1, -50], [0, -45.6], [-1.1, -50]] : [[-(hw - 1), top], [hw - 1, top], [hw * .97, -48], [hw * .62, -44.6], [0, -46.4], [-hw * .62, -44.6], [-hw * .97, -48]]) : front);
      // önden ayrıntı: lastik çizgisi, kasıkta hacim gölgesi + sol üstte ışık, kontür
      if (!sd && !V.back && k !== 'boy' && LOD < 2) { const W = P(front), e = shade(pn.c, L.an ? -.45 : -.3);
        g.save(); clipP(g, W); const c0 = V.tf(0, -46.6); soft(g, c0[0], c0[1], 3.6 * sm, 1.6, shade(pn.c, -.5), .14); const h0 = V.tf(-hw * .35 * sm, top + 2); soft(g, h0[0], h0[1], hw * .3, 1.2, '#ffffff', pn.gl ? .35 : .15);
          if (!LOD) { g.strokeStyle = alpha(e, .45); g.lineWidth = .22; g.beginPath(); W.slice(0, 5).forEach((p, j) => j ? g.lineTo(p[0], p[1] + .7) : g.moveTo(p[0], p[1] + .7)); g.stroke(); } g.restore();
        g.strokeStyle = e; g.lineWidth = .26; g.beginPath(); g.moveTo(...W[0]); W.forEach(p => g.lineTo(...p)); g.closePath(); g.stroke(); }
      // 🎀 yan bağcık: küçük fiyonk + sarkan iki ip ucu
      // v1300 kalçada toka (bk) / O-halka (or)
      if ((pn.bk || pn.or) && !sd) for (const s of [-1, 1]) { const a = V.tf(s * (hw - 1.6) * (pn.small ? .75 : 1), top + 1.2);
        if (pn.or) { g.strokeStyle = '#d9b44a'; g.lineWidth = .4; g.beginPath(); g.arc(a[0], a[1], .85, 0, Math.PI * 2); g.stroke(); }
        else { g.fillStyle = '#e8c35a'; g.fillRect(a[0] - .8, a[1] - .7, 1.6, 1.4); g.fillStyle = pn.c; g.fillRect(a[0] - .4, a[1] - .3, .8, .6); } }
      if (pn.ties && !sd) for (const s of [-1, 1]) { const a = V.tf(s * (hw - 1.3) * (pn.small ? .75 : 1), top + .4), x = a[0] + s * .3, y = a[1] + .3, tc = pn.chs ? '#e8c35a' : pn.c;
        ell(g, x - .55, y, .6, .38, tc); ell(g, x + .55, y, .6, .38, tc); ell(g, x, y, .3, .3, shade(tc, -.2));
        g.strokeStyle = tc; g.lineWidth = .3; line(g, x, y, x + s * .35, y + 2.2); line(g, x, y, x - s * .2, y + 2.6); }
    }
    if (O.sock && O.sock.k === 'belt' || O.sock && O.sock.garter && O.sock.k === 'thigh' && !O.bot && !O.dress) paint({ c: O.sock.c, lace: 1 }, [[-30, -58.6], [30, -58.6], [30, -55.6], [-30, -55.6]]);
    // ⛓️ v1302 uyluk harness bel kayışı (alt / elbise yoksa)
    if (O.sock && O.sock.k === 'harn' && !O.bot && !O.dress) paint({ c: O.sock.c, gl: 1 }, [[-30, -58.4], [30, -58.4], [30, -57.2], [-30, -57.2]]);
    // 👙 sütyen
    const br = O.bra;
    // 🩷 v1300 göğüs ucu bandı (pasty): yalnız önden, meme ucunun üstünde kalp / yıldız
    if (br && br.k === 'pasty') { if (L.br && !sd && !V.back) { const bu = bustOf(L), k = bu.r * .34;
      for (const s of [-1, 1]) { const p = V.tf(s * bu.x, bu.y + bu.r * .18); g.fillStyle = br.c; g.beginPath();
        if (br.star) for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? k * .45 : k * 1.1; g.lineTo(p[0] + Math.cos(a) * q, p[1] + Math.sin(a) * q); }
        else { g.moveTo(p[0], p[1] + k * .95); g.bezierCurveTo(p[0] - k * 1.4, p[1], p[0] - k * .7, p[1] - k * 1.05, p[0], p[1] - k * .35); g.bezierCurveTo(p[0] + k * .7, p[1] - k * 1.05, p[0] + k * 1.4, p[1], p[0], p[1] + k * .95); }
        g.closePath(); g.fill(); g.save(); g.clip(); texture(g, br, p[0] - k * 1.4, p[1] - k * 1.2, p[0] + k * 1.4, p[1] + k * 1.2); g.restore(); ell(g, p[0] - k * .35, p[1] - k * .3, k * .22, k * .14, `rgba(255,255,255,${br.gl ? .7 : .35})`); } } }
    else if (br && br.k !== 'none' && L.br && V.back && !sd) {
      // 🔙 sütyen arkadan: sırt bandı + omuz askıları
      paint(br, br.k === 'sport' ? [[-30, -80], [30, -80], [30, -72], [-30, -72]] : br.ll ? [[-30, -77.6], [30, -77.6], [30, -63], [-30, -63]] : [[-30, -77.6], [30, -77.6], [30, -75.2], [-30, -75.2]]);
      if (br.k !== 'band' && !br.halter && !br.ns) for (const s of [-1, 1]) { if (br.one && s < 0) continue; const a = V.tf(s * (L.sh - 3.4), -84.2), b = V.tf(s * 3.4, -77.4); g.strokeStyle = br.c; g.lineWidth = .7; line(g, a[0], a[1], b[0], b[1]); }
    } else if (br && br.k !== 'none' && L.br) {
      if (sd) {
        // v1266: fincan göğsün kavsini izler (üst kenar askıdan göğüs ucuna eğik iner, alt kenar göğüs altı kıvrımında); bant / spor düz kalır
        const B = L.br * .8 + .3, r = br.k === 'band' ? [-77.8, -70.4, -14] : br.k === 'sport' ? [-80.5, -68.6, -14] : br.k === 'tri' ? [-77, -70.2, 2.5] : [-78.6, -69.6, 1];
        if (br.k === 'band' || br.k === 'sport') paint(br, [[r[2], r[0]], [16, r[0] - 1], [16, r[1]], [r[2], r[1]]]);
        else { const tri = br.k === 'tri', sm = br.small || 1, top = tri ? -78.4 : -79.2;
          const cup = [[1.6, top + .8], [3.4, top], [4.8 + B * (tri ? .7 : .55) * sm, -76.2 + (tri ? .6 : 0)], [5.6 + B * 1.02, -74.2], [16, -73.6], [16, -69.2], [5.1 + B * .55, -70.3], [3.4, -70.6], [1.6, -70.8]];
          paint(br, cup);
          if (LOD < 2) { const W = P(cup); g.save(); clipP(g, W); const c = V.tf(4.6 + B * .6, -73.2); soft(g, c[0] - B * .2, c[1] - 1.4, B * .45, 1.2, '#ffffff', br.gl ? .45 : .22); soft(g, c[0] + B * .2, c[1] + 2, B * .6, 1.2, shade(br.c, -.6), .3); g.restore();
            g.strokeStyle = shade(br.c, L.an ? -.45 : -.3); g.lineWidth = .28; g.beginPath(); g.moveTo(...W[1]); g.lineTo(...W[2]); g.stroke(); } }
        if (br.k !== 'band' && !br.ns) { const a = V.tf(br.k === 'sport' ? 4.2 : 3.4, br.k === 'sport' ? r[0] : br.k === 'tri' ? -78.4 : -79.2), b = V.tf(-1.5, -84.8); g.strokeStyle = br.c; g.lineWidth = .7; line(g, a[0], a[1], b[0], b[1]); }
      } else if (br.k === 'band' || br.k === 'sport') {
        // v1300 ub: underboob — bant yukarıda, göğsün alt yarısı açık
        paint(br, br.k === 'band' ? (br.ub ? [[-30, -79.8], [30, -79.8], [30, -74.4], [-30, -74.4]] : [[-30, -77.8], [30, -77.8], [30, -70.4], [-30, -70.4]]) : [[-30, -80], [-4.5, -80], [-2.5, -77], [0, -76.5], [2.5, -77], [4.5, -80], [30, -80], [30, -68.6], [-30, -68.6]]);
        if (br.k === 'sport') for (const s of [-1, 1]) paint(br, [[s * 4.5, -80], [s * 7, -80], [s * (L.sh - 3), -84.4], [s * (L.sh - 5), -84.4]]);
        if (br.bow) { const a = V.tf(0, -74.2); ell(g, a[0] - 1, a[1], 1, .7, shade(br.c, -.2)); ell(g, a[0] + 1, a[1], 1, .7, shade(br.c, -.2)); }
      } else {
        const inner = [], bu = bustOf(L), tri = br.k === 'tri', edge = shade(br.c, L.an ? -.45 : -.3), stc = br.chs ? '#e8c35a' : br.c;
        // v1300 ll: longline — göğüs altından bele uzun bant
        if (br.ll) paint(br, [[-30, -72.6], [30, -72.6], [30, -63], [-30, -63]]);
        for (const s of [-1, 1]) {
          const c = V.tf(s * bu.x, bu.y - (br.push ? .6 : 0)), r = bu.r * (br.small || 1);
          // 👙 üçgen fincan: alt kenar göğsün altını izleyerek sarkar, yanlar hafif şişkin (kumaş göğsü sarar); köşeler yumuşak
          const bl = [c[0] - r * .95, c[1] + r * .72], bR = [c[0] + r * .95, c[1] + r * .72], ap = [c[0] + s * .3, c[1] - r * 1.05];
          const cup = tri ? [bl, [c[0], c[1] + r * .98], bR, [(bR[0] + ap[0]) / 2 + r * .16, (bR[1] + ap[1]) / 2], ap, [(bl[0] + ap[0]) / 2 - r * .16, (bl[1] + ap[1]) / 2]] : null;
          const cupPath = () => { if (cup) { g.beginPath(); cat(g, cup, true); g.closePath(); } else bustPath(g, c[0], c[1], r * 1.04, s); };
          // v1300 sf: raf sütyen — fincan yalnız meme ucunun altında (üst yarı açık)
          const shelf = () => { if (br.sf) { g.beginPath(); g.rect(c[0] - r * 2, c[1] + r * .5, r * 4, r * 3); g.clip(); } };
          // fincan üst kenarı: göğüs arasında alçak, dışa doğru yükselen kavis (düz kesim kare gösteriyordu) · v1300 pl: plunge — iç kenar çok aşağıdan başlar; doku da bu kenarla kırpılır (dantel tene taşıyordu)
          const topClip = () => { if (cup) return; const xi = c[0] - s * r * 1.3, xo = c[0] + s * r * 1.3; g.beginPath(); g.moveTo(xi, c[1] + (br.pl ? r * .75 : -r * .1)); g.quadraticCurveTo(c[0], c[1] - r * .55, xo, c[1] - r * .75); g.lineTo(xo, c[1] + r * 2); g.lineTo(xi, c[1] + r * 2); g.closePath(); g.clip(); };
          g.save(); if (br.sh) g.globalAlpha = br.sh; shelf(); topClip();
          cupPath(); g.fillStyle = br.c; g.fill();
          g.restore();
          g.save(); shelf(); topClip(); cupPath(); g.clip();
          texture(g, br, c[0] - r * 1.2, c[1] - r * 1.2, c[0] + r * 1.2, c[1] + r * 1.2);
          // 🌗 fincan hacmi: alt-dış hilal gölge (sağ göğüste koyu), sol üstte parlaklık, merkezden yayılan gerilim çizgisi
          if (LOD < 2) { g.beginPath(); g.rect(c[0] - r * 2, c[1] - r * 2, r * 4, r * 4); g.ellipse(c[0] - r * .14, c[1] - r * .26, r * 1.02, r * .98, 0, 0, Math.PI * 2); g.fillStyle = alpha(shade(br.c, -.55), s > 0 ? .34 : .2); g.fill('evenodd');
            ell(g, c[0] - r * .34, c[1] - r * .3, r * .32, r * .2, `rgba(255,255,255,${br.gl ? .55 : .22})`);
            if (!LOD && tri) { g.strokeStyle = alpha(shade(br.c, -.4), .35); g.lineWidth = .2; g.beginPath(); g.moveTo(ap[0], ap[1] + r * .3); g.quadraticCurveTo(c[0] + s * r * .2, c[1], c[0] + s * r * .5, c[1] + r * .7); g.stroke(); } }
          g.restore();
          if (cup && LOD < 2) { cupPath(); g.strokeStyle = edge; g.lineWidth = .28; g.stroke(); }
          if (cup) inner.push(s > 0 ? cup[0] : cup[2]);
          // v1300 ns: askısız · one: tek omuz (sağ askı yok) · chs: altın zincir askı / ip
          const tip = cup ? ap : [c[0] + s * r * .55, c[1] - (br.sf ? -r * .5 : r * .3)], to = br.halter ? V.tf(s * 1.6, -86) : V.tf(s * (L.sh - 3.4), -84.2);
          g.strokeStyle = stc; g.lineWidth = br.chs ? .45 : cup ? .34 : .7; if (br.chs) g.setLineDash([.4, .22]);
          if (!br.ns && !(br.one && s < 0)) line(g, tip[0], tip[1], to[0], to[1]);
          // yan ip: dış alt köşeden kaburgaya dolanır
          if (cup) { const o = s > 0 ? bR : bl, e = V.tf(s * (L.ww + 3), bu.y + bu.r * .75 + .6); g.lineWidth = br.chs ? .45 : .34; g.beginPath(); g.moveTo(...o); g.quadraticCurveTo((o[0] + e[0]) / 2, Math.max(o[1], e[1]) + .5, e[0], e[1]); g.stroke(); }
          g.setLineDash([]);
          // v1300 rf: fincan altında fırfır · dr: fincandan sarkan altın zincirler
          const bot = u => cup ? lerp2(bl, bR, u) : [c[0] + (u - .5) * 2 * r * .95, c[1] + r * (.98 - ((u - .5) * 2) ** 2 * .3)];
          if (br.rf && LOD < 2) for (let u = .05; u <= .96; u += .18) { const p = bot(u); ell(g, p[0], p[1] + r * .12, r * .17, r * .13, shade(br.c, .12)); g.strokeStyle = edge; g.lineWidth = .15; g.beginPath(); g.ellipse(p[0], p[1] + r * .12, r * .17, r * .13, 0, 0, Math.PI); g.stroke(); }
          if (br.dr && LOD < 2) for (const u of [.2, .5, .8]) { const p = bot(u), l = r * (u === .5 ? .9 : .55); g.strokeStyle = '#e8c35a'; g.lineWidth = .22; g.setLineDash([.3, .18]); line(g, p[0], p[1], p[0], p[1] + l); g.setLineDash([]); ell(g, p[0], p[1] + l + .2, .3, .3, '#e8c35a'); }
        }
        // v1300 göğüs arası: fc ön kopça · bk toka · or O-halka · cx göğüs altı çapraz şerit · cg kafes şeritler
        const mid = V.tf(0, bu.y + bu.r * .35);
        if (br.fc) { ell(g, mid[0], mid[1], .75, .55, '#e8c35a'); g.strokeStyle = '#b8902a'; g.lineWidth = .15; g.beginPath(); g.ellipse(mid[0], mid[1], .75, .55, 0, 0, Math.PI * 2); g.stroke(); }
        if (br.bk) { g.fillStyle = '#e8c35a'; g.fillRect(mid[0] - 1, mid[1] - .7, 2, 1.4); g.fillStyle = br.c; g.fillRect(mid[0] - .55, mid[1] - .3, 1.1, .6); }
        if (br.or) { g.strokeStyle = '#d9b44a'; g.lineWidth = .4; g.beginPath(); g.arc(mid[0], mid[1], .9, 0, Math.PI * 2); g.stroke(); }
        if (br.cx) { g.strokeStyle = br.c; g.lineWidth = .55; for (const s of [-1, 1]) { const a = V.tf(s * (L.ww + 2.4), bu.y + bu.r * .9), b = V.tf(-s * (L.ww + .2), -63.5); line(g, a[0], a[1], b[0], b[1]); } }
        if (br.cg) { g.strokeStyle = br.c; g.lineWidth = .4; for (const s of [-1, 1]) { const a = V.tf(s * (L.sh - 4.6), -84), b = V.tf(0, bu.y - bu.r * .9); line(g, a[0], a[1], b[0], b[1]); const p = V.tf(s * 1.2, -82.2), q = V.tf(s * (bu.x + bu.r * .5), bu.y - bu.r * .7); line(g, p[0], p[1], q[0], q[1]); }
          const h1 = V.tf(-(bu.x + bu.r * .7), bu.y - bu.r * 1.15), h2 = V.tf(bu.x + bu.r * .7, bu.y - bu.r * 1.15); line(g, h1[0], h1[1], h2[0], h2[1]); }
        if (tri && inner.length === 2) { g.strokeStyle = stc; g.lineWidth = .34; line(g, inner[0][0], inner[0][1], inner[1][0], inner[1][1]); const m = lerp2(inner[0], inner[1], .5); ell(g, m[0], m[1] + .1, .55, .45, shade(br.c, -.15)); }
        else if (!tri) { const a = V.tf(-(L.ww + 2.2), -70.3), b = V.tf(L.ww + 2.2, -70.3); g.strokeStyle = br.c; g.lineWidth = 1.1; line(g, a[0], a[1], b[0], b[1]); }
      }
    }
    // 👖 pantolon / tayt / şort: belden kasığa
    const bt = O.bot;
    // v1302 lr: alçak bel (bel bandı kalça kemiğinde) · chaps: oturak / kasık yok, yalnız bel kemeri (bacaklar wearLeg'de)
    if (bt && bt.k !== 'skirt') { const y0 = bt.lr ? -57.6 : bt.hi ? -66 : -62.5; paint(bt, bt.chaps ? [[-30, y0], [30, y0], [30, y0 + 1.8], [-30, y0 + 1.8]] : [[-30, y0], [30, y0], [30, -40], [-30, -40]]);
      if (bt.chaps) {}
      else if (LOD > 1 || !/^#/.test(bt.c)) { const a = V.tf(-L.ww, -62.2), b = V.tf(L.ww, -62.2); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = .5; line(g, a[0], a[1], b[0], b[1]); }
      else {
        // 👖 bel bandı + kemer köprüleri, önde fermuar kapağı / düğme, yan cepler; kotta sarı dikiş
        const e = shade(bt.c, L.an ? -.42 : -.3), sw = bt.seam ? alpha('#d9a441', .75) : alpha(shade(bt.c, -.45), .5), bh = bt.k === 'leg' ? 1.1 : 1.7;
        paint({ c: shade(bt.c, -.1) }, [[-30, y0], [30, y0], [30, y0 + bh], [-30, y0 + bh]]);
        const Ln = (pts, col, w, dash) => { const Q = P(pts); g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); Q.forEach((p, j) => j ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); g.setLineDash([]); };
        Ln([[-30, y0 + bh], [30, y0 + bh]], alpha(e, .7), .3);
        if (!LOD && bt.k !== 'leg') Ln([[-30, y0 + .45], [30, y0 + .45]], sw, .16, [.45, .35]);
        if (!sd && !V.back && bt.k !== 'leg') {
          for (const x of [-(L.ww - .6), -(L.ww - 3.4), L.ww - 3.4, L.ww - .6]) paint({ c: shade(bt.c, -.18) }, [[x - .3, y0 - .2], [x + .3, y0 - .2], [x + .3, y0 + bh + .5], [x - .3, y0 + bh + .5]]);
          Ln([[1.4, y0 + bh], [1.5, -51], [1.1, -49.6], [-.2, -48.8]], sw, .24, bt.seam ? [.45, .3] : null);
          Ln([[0, y0 + bh], [0, -48.8]], alpha(e, .6), .22);
          const b = V.tf(0, y0 + bh / 2); ell(g, b[0], b[1], .5, .5, bt.seam ? '#c8a04a' : shade(bt.c, -.35)); if (!LOD) ell(g, b[0] - .15, b[1] - .15, .18, .18, 'rgba(255,255,255,.55)');
          for (const s of [-1, 1]) { Ln([[s * (L.ww - 1.6), y0 + bh], [s * (L.ww - .2), -57.4], [s * (L.hw - .2), -55.4]], alpha(e, .65), .26); if (bt.seam && !LOD) Ln([[s * (L.ww - 2.4), y0 + bh], [s * (L.ww - .9), -56.6], [s * (L.hw - .2), -54.5]], sw, .16, [.4, .3]); }
        }
        if (bt.cuff && !sd && !V.back) { const c = V.tf(0, y0 + bh + .2); g.strokeStyle = '#f2f2f2'; g.lineWidth = .3; g.lineCap = 'round'; line(g, c[0] - .7, c[1], c[0] - 1.1, c[1] + 3); line(g, c[0] + .7, c[1], c[0] + 1.2, c[1] + 2.8); g.lineCap = 'butt'; }
      }
    }
    // 👚 üst / 👗 elbise gövdesi
    // 🧵 üst / elbise ayrıntısı (parçanın içine kırpılı): yaka biyesi + dikiş, etek ucu bandı (örgüde ribana), elbisede bel dikişi, mayoda bacak oyuntusu bandı, yanlarda çekme kırışıkları
    const trim = (m, pts, ln, nk) => {
      if (LOD > 1 || !/^#/.test(m.c || '')) return;
      const W = P(pts), e = shade(m.c, L.an ? -.42 : -.3), sw = alpha(shade(m.c, -.45), .5), y = LN[ln];
      const st = (Q, col, w, dash) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); Q.forEach((p, j) => j ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); g.setLineDash([]); };
      g.save(); if (m.sh) g.globalAlpha = m.sh; clipP(g, W);
      if (!sd) {
        const E = P(neckEdge(V.back && !['strap', 'tube', 'high', 'open'].includes(nk) ? 'crew' : nk, L));
        if (nk !== 'open' && nk !== 'high') { st(E, alpha(e, .75), m.knit ? 1.8 : 1.3); if (!LOD) st(E.map(p => [p[0], p[1] + (m.knit ? 1.25 : 1)]), sw, .17, [.45, .35]); }
        if (ln === 'body') st(P([[30, -56], [hw * .6, -51], [2.2, -45.2], [-2.2, -45.2], [-hw * .6, -51], [-30, -56]]), alpha(e, .75), 1.2);
        if (!L.an && !LOD && !V.back && !['tube', 'strap'].includes(nk) && !['corset', 'body', 'crop'].includes(ln)) { g.strokeStyle = alpha(e, .32); g.lineWidth = .24; g.lineCap = 'round';
          for (const s of [-1, 1]) for (const [yy, k] of [[-71, 1], [-67.5, .75]]) { const a = V.tf(s * (L.ww + 2.2), yy), c = V.tf(s * (L.ww - .2), yy + 1.4), b = V.tf(s * (L.ww - 1.6 * k), yy + 3.2); g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(c[0], c[1], b[0], b[1]); g.stroke(); }
          g.lineCap = 'butt'; }
      }
      if (y && ln !== 'thigh') {
        if (m === O.dress) st(P([[-30, y], [30, y]]), alpha(e, .55), .35);
        else { st(P([[-30, y], [30, y]]), alpha(e, .75), m.knit ? 3.2 : 2.4); if (!LOD) st(P([[-30, y - (m.knit ? 1.7 : 1.3)], [30, y - (m.knit ? 1.7 : 1.3)]]), sw, .17, [.5, .35]);
          if (m.knit && !LOD) { g.strokeStyle = alpha(e, .35); g.lineWidth = .15; for (let x = -hw - 2; x < hw + 2; x += .8) { const a = V.tf(x, y - 1.6), b = V.tf(x, y); line(g, a[0], a[1], b[0], b[1]); } } }
      }
      g.restore();
    };
    const bod = (m, ln, nk) => {
      let pts;
      if (sd) { const [yb, yf] = NK_SIDE[nk] || NK_SIDE.crew, yB = ln === 'body' ? null : LN[ln] || -61.8;
        pts = yB === null ? [[-14, yb], [-2, yb], [5.5, yf], [16, yf], [16, -56], [4.8, -49.5], [1.8, -46.2], [-3.4, -45.6], [-6 - L.bp, -50], [-14, -54]] : [[-14, yb], [-2, yb], [5.5, yf], [16, yf], [16, yB], [-14, yB]];
      } else { const top = neckEdge(V.back && !['strap', 'tube', 'high', 'open'].includes(nk) ? 'crew' : nk, L), yB = LN[ln] || -61.8;
        // v1302 hc: yüksek kesim body (bacak oyuğu kalça kemiğine kadar)
        pts = ln === 'body' ? (m.hc ? [...top, [30, -59.5], [hw * .42, -53.5], [1.9, -45.2], [-1.9, -45.2], [-hw * .42, -53.5], [-30, -59.5]] : [...top, [30, -56], [hw * .6, -51], [2.2, -45.2], [-2.2, -45.2], [-hw * .6, -51], [-30, -56]]) : [...top, [30, yB], [-30, yB]]; }
      // v1302 cupless: açık göğüslü body — göğüsler kumaştan kırpılır
      if (m.cupless && !sd && !V.back && L.br) { const bu = bustOf(L); g.save(); g.beginPath(); g.rect(-400, -400, 800, 800); for (const s of [-1, 1]) { const c = V.tf(s * bu.x, bu.y); bustPath(g, c[0], c[1], bu.r * 1.02, s, true); } g.clip('evenodd'); paint(m, pts); g.restore(); }
      else paint(m, pts);
      trim(m, pts, ln, nk);
      if (nk === 'open' && !sd && !V.back) paint({ c: m.inner || shade(m.c, .4) }, [[-2.2, -84.6], [2.2, -84.6], [2.6, LN[ln] || -61.8], [-2.6, LN[ln] || -61.8]]);
      if (nk === 'open' && sd) paint({ c: m.inner || shade(m.c, .4) }, [[5.8, -85.4], [16, -85.4], [16, LN[ln] || -61.8], [6.4, LN[ln] || -61.8]]);
    };
    const D = O.dress, T = O.top, cutX = m => cutsOf(g, L, V, m);
    if (D) {
      if (D.k === 'swim') bod(D, 'body', D.nk || 'scoop');
      // tulum / sargı kasığa kadar tam kapalı (bacak oyuntusu yok: uyluk üstünde ten boşluğu kalıyordu)
      else if (D.k === 'cat' || D.k === 'wrap') bod(D, 'full', 'high');
      else if (D.k === 'robe') bod(D, 'waist', 'deep');
      else if (D.k === 'coat' && D.under) bod({ c: D.under }, 'waist', 'scoop');
      else if (D.k === 'dress' || !D.k) bod(D, 'waist', D.nk || 'scoop');
      if (D.cut && !sd) for (const s of [-1, 1]) { const sw_ = D.k === 'swim', a = V.tf(s * (sw_ ? L.ww + .2 : L.ww - 1.3), -62); if (sw_) soft(g, a[0], a[1], 2.6, 4, L.skin, 1); ell(g, a[0] - s * .4, a[1], 1.6, 3.4, L.skin);
        if (!sw_ && L.an) { g.strokeStyle = shade(D.c, .25); g.lineWidth = .3; g.beginPath(); g.ellipse(a[0] - s * .4, a[1], 1.6, 3.4, 0, 0, Math.PI * 2); g.stroke(); } }
      if (D.k === 'wrap') { g.save(); g.strokeStyle = alpha(shade(D.c, -.3), .55); g.lineWidth = .35; for (let y = -88; y < -44; y += 1.6) { const a = V.tf(-30, y), b = V.tf(30, y + .8); line(g, a[0], a[1], b[0], b[1]); } g.restore(); }
      // 🌃 neon şeritler: omuzlardan kalçaya iki kavis + bel çizgisi (ışıma gölgesiyle)
      if (D.glow && LOD < 2) { g.save(); g.strokeStyle = D.glow; g.lineWidth = .45; g.shadowColor = D.glow; g.shadowBlur = 6; g.lineCap = 'round';
        const crv = (a, c, b) => { const A = V.tf(...a), C = V.tf(...c), B = V.tf(...b); g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(C[0], C[1], B[0], B[1]); g.stroke(); };
        if (sd) { crv([-1, -85], [1.5, -66], [-.5, -47]); crv([5, -62], [0, -61], [-5, -62]); }
        else for (const s of [-1, 1]) { crv([s * (L.sh - 2.4), -83.4], [s * (L.ww + .4), -68], [s * 2.2, -46.6]); crv([s * .3, -62], [s * L.ww * .5, -61.2], [s * (L.ww + .6), -62.4]); }
        g.restore(); }
      cutX(D);
    } else if (T) { bod(T, T.ln || 'hip', T.nk || 'crew'); cutX(T); }
  }
  /* ✂️ v1302 kıyafet oyukları (gövde hattıyla kırpılı katmanda): ubc göğüs altı kesik, sb yanlarda ten şeridi + bağcık (sbsh: şeffaf panel),
   * rib kurdele sargı aralıkları, bkl arkadan kalçaya kadar açık sırt */
  function cutsOf(g, L, V, m) {
    const sd = V.side, sk = L.skin, F = pts => fillP(g, pts.map(p => V.tf(p[0], p[1])), sk);
    if (m.ubc && !sd && !V.back && L.br) { const bu = bustOf(L); for (const s of [-1, 1]) { const c = V.tf(s * bu.x, bu.y + bu.r * .86); ell(g, c[0], c[1], bu.r * 1.02, bu.r * .42, sk);
      g.strokeStyle = alpha(shade(sk, -.4), .6); g.lineWidth = .3; g.beginPath(); g.ellipse(c[0], c[1] - bu.r * .1, bu.r * .92, bu.r * .32, 0, .15, Math.PI - .15); g.stroke(); } }
    if (m.sb && !V.back) for (const s of sd ? [1] : [-1, 1]) { const x = sd ? 0 : s * (L.ww + 1.6), w = sd ? 1.6 : 1.4, Q = [[x - w, -79], [x + w, -79], [x + w * .8, -60], [x - w * .8, -60]];
      g.save(); if (m.sbsh) g.globalAlpha = 1 - m.sbsh; F(Q); g.restore();
      if (!m.sbsh && LOD < 2) { g.strokeStyle = shade(m.c, .35); g.lineWidth = .22; for (let y = -78; y < -61; y += 2.2) { const a = V.tf(x - w, y), b = V.tf(x + w, y + 2.2), c = V.tf(x + w, y), d = V.tf(x - w, y + 2.2); line(g, a[0], a[1], b[0], b[1]); line(g, c[0], c[1], d[0], d[1]); } } }
    if (m.rib && !sd) for (const y of [-77, -71.5, -66, -60.5, -55]) F([[-30, y], [30, y - 4.2], [30, y - 3.1], [-30, y + 1.1]]);
    if (m.bkl && V.back && !sd) F([[-(L.sh - 4.2), -84], [L.sh - 4.2, -84], [L.ww - .6, -66], [3, -53.5], [-3, -53.5], [-(L.ww - .6), -66]]);
  }
  /* 🧍 önden gövde teni (kıyafetten önce, gövde hattıyla kırpılı; giyilen yer örter): köprücük kemikleri + boyun çukuru, göğüs arası ve alt kıvrım,
   * göğüs kafesi alt kenarı, bel yanları, kalça kemiği ve kasık V'si, karın orta hattı; kaslıda karın kası, kilolu bedende yumuşak karın kıvrımı */
  // 🍒 önden göğüs: yarıçap Boob Size'tan, merkez göğüs kafesinde (büyükte yana açılır, ağırlıkla biraz iner)
  // v1266: önden göğüsler belirgin (eskiden br·.82 → gövdeye göre çok küçük, bikinide yassı görünüyordu): yarıçap büyür, merkez ortaya yakın, büyükte biraz iner
  // v1294: merkez yukarı (göğüs ucu omuz–kasık arasının ~1/4'ü), biçim damla: üst kutup göğse incelerek bağlanır, alt kutup dolgun ve yuvarlak
  const bustOf = L => { const r = L.br ? 1.3 + L.br * .95 : 0; return { r, x: 1.2 + r * .74, y: -77 + r * .26 }; };
  const bustPath = (g, x, y, r, s, nb) => { const cy = y + r * .1; if (!nb) g.beginPath(); g.moveTo(x + s * r * .25, y - r);
    g.quadraticCurveTo(x + s * r * 1.02, y - r * .5, x + s * r * 1.02, cy); g.ellipse(x, cy, r * 1.02, r * .92, 0, s > 0 ? 0 : Math.PI, s > 0 ? Math.PI : 0, s < 0);
    g.quadraticCurveTo(x - s * r * .95, y - r * .55, x + s * r * .25, y - r); g.closePath(); };
  function torsoSkin(g, L, V) {
    if (LOD) return;
    const D = '#3a1a10', W = '#ffffff', sp = (x, y, rx, ry, c, a) => { const p = V.tf(x, y); soft(g, p[0], p[1], rx, ry, c, a); };
    const crv = (a, c, b, col, w) => { const A = V.tf(...a), C = V.tf(...c), B = V.tf(...b); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(C[0], C[1], B[0], B[1]); g.stroke(); };
    // 🔙 arkadan: omurga, kürek kemikleri, bel çukurları, kalça çizgisi ve alt kıvrımları (kıyafet örter)
    if (V.back) {
      const ink = L.an ? alpha(kInk(L), .55) : 'rgba(60,25,15,.2)';
      if (!L.an) { sp(0, -70, .5, 11, D, .1); for (const s of [-1, 1]) { sp(s * 4.2, -76.5, 2.6, 3.2, D, .09); sp(s * 3.6, -78, 1.8, 1.6, W, .12); sp(s * 2.1, -56.6, .55, .5, D, .25); sp(s * L.hw * .45, -50, L.hw * .4, 3, W, .1); } }
      else for (const s of [-1, 1]) crv([s * 2.6, -79], [s * 5.4, -77], [s * 3.8, -73.5], ink, .3);
      crv([0, -80], [.2, -70], [0, -60], ink, .25); crv([0, -53], [0, -49], [0, -45.4], ink, .4);
      for (const s of [-1, 1]) crv([s * .5, -45.3], [s * L.hw * .45, -44.2], [s * (L.hw - 1.2), -46], ink, .35);
      return;
    }
    // 🌸 meme ucu / areola ve kasık kıvrımı: kıyafetten önce çizilir (giyinikte örtülür, çıplakta görünür)
    if (L.br) { const bu = bustOf(L), r = bu.r, ar = /^#[0-9a-f]{6}$/i.test(L.skin) ? mix(L.skin, '#b0505e', .38) : L.skin;
      for (const s of [-1, 1]) { const p = V.tf(s * bu.x, bu.y + r * .18); ell(g, p[0], p[1], r * .24, r * .22, ar); ell(g, p[0], p[1], r * .085, r * .08, shade(ar, -.12)); soft(g, p[0] - r * .03, p[1] - r * .04, r * .05, r * .05, W, .35);
        // 🔬 det: yumuşak geçişli kenar + alt yarıda hafif gölge, üstte ışık
        if (L.det) { soft(g, p[0], p[1], r * .34, r * .31, ar, .4); soft(g, p[0] + r * .04, p[1] + r * .08, r * .14, r * .1, shade(ar, -.2), .3); soft(g, p[0] - r * .1, p[1] - r * .12, r * .1, r * .07, W, .3); } }
      // 💎 v1303 meme ucu: piercing (yatay çubuk) · halka · zincir (iki halka arası sarkık); halka / zincir piercing'i de çizer
      const T = L.T, pr = T.has('Nipple Piercing') || T.has('Nipple Rings') || T.has('Nipple Chain'), rg = T.has('Nipple Rings') || T.has('Nipple Chain'), P2 = [-1, 1].map(s => V.tf(s * bu.x, bu.y + r * .18));
      if (pr) for (const p of P2) {
        if (rg) { g.strokeStyle = '#d9b44a'; g.lineWidth = .26; g.beginPath(); g.arc(p[0], p[1] + r * .1, r * .11, 0, Math.PI * 2); g.stroke(); }
        else { ell(g, p[0] - r * .17, p[1], .26, .26, '#d8d8d8'); ell(g, p[0] + r * .17, p[1], .26, .26, '#d8d8d8'); }
      }
      if (T.has('Nipple Chain')) { const a = [P2[0][0], P2[0][1] + r * .21], b = [P2[1][0], P2[1][1] + r * .21]; g.strokeStyle = '#e8c35a'; g.lineWidth = .22; g.setLineDash([.3, .18]); g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2, a[1] + r * .7, b[0], b[1]); g.stroke(); g.setLineDash([]); } }
    if (!L.male) crv([0, -46.4], [0, -45.4], [0, -44.6], alpha(shade(L.skin, -.4), .45), .25);
    // 🎌 anime: yumuşak lekeler yerine birkaç ince çizgi — köprücük, göğüs arası, kaslıda karın
    if (L.an) {
      const ink = alpha(kInk(L), .55);
      // 🎐 kyo: omuz başı allığı + köprücük altında yumuşak ışık
      if (L.kyo) { for (const s of [-1, 1]) { sp(s * (L.sh - 1.4), -83, 1.8, 1.3, KYO_BL, .1); sp(s * L.sh * .42, -82.4, L.sh * .26, .5, W, .14); }
        // göğüs altı yumuşak gölge, ışık yanında (sol) bel kıvrımı ışığı, karşı yanda bel gölgesi
        if (L.br) { const bu = bustOf(L), r = bu.r; if (r > 2.2) for (const s of [-1, 1]) sp(s * bu.x, bu.y + r * 1.02, r * .8, r * .22, KYO_SH, .14); }
        sp(-(L.ww - .4), -62, .7, 3.4, W, .14); sp(L.ww - .4, -62, .8, 3.6, KYO_SH, .1);
        // 🔬 det: köprücük altında ikinci ince hat, yan kaburga izleri, kalça kemiği çıkıntısı, göbek altı yumuşak gölge (kıyafet örter)
        if (L.det) { for (const s of [-1, 1]) { crv([s * 2.2, -82.6], [s * L.sh * .4, -81.9], [s * L.sh * .62, -82.5], alpha(kInk(L), .22), .18);
            for (let k = 0; k < 3; k++) crv([s * (L.ww + .6 - k * .15), -70 + k * 1.9], [s * (L.ww - .3 - k * .1), -69.2 + k * 1.9], [s * (L.ww - 1.4), -69.6 + k * 1.9], alpha(KYO_SH, .14), .16);
            crv([s * (L.hw - 2.6), -53.5], [s * (L.hw - 3.4), -51.5], [s * (L.hw - 4.4), -49.6], alpha(kInk(L), .25), .2); sp(s * (L.hw - 2.8), -52.5, 1.2, .9, W, .12); }
          sp(0, -57.5, 2.6, 1.4, KYO_SH, .07); } }
      for (const s of [-1, 1]) crv([s * 1.5, -83.8], [s * L.sh * .32, -83.1], [s * L.sh * .56, -83.6], ink, .3);
      if (L.br && !(L.O && L.O.bra && L.O.bra.k !== 'none')) { const bu = bustOf(L), r = bu.r; if (r > 2.2) { crv([-r * .22, bu.y - r * .05], [-.08, bu.y + r * .15], [0, bu.y + r * .4], ink, .25); crv([r * .22, bu.y - r * .05], [.08, bu.y + r * .15], [0, bu.y + r * .4], ink, .25); } }
      if (L.mus) for (const s of [-1, 1]) crv([s * 1.4, -67.5], [s * 2, -64.5], [s * 1.4, -61.5], alpha(shade(L.skin, -.4), .35), .3);
      // karın orta çizgisi + kalça V çizgileri (kıyafet örter)
      crv([0, -68], [.1, -65], [0, -62], alpha(shade(L.skin, -.4), .25), .25);
      for (const s of [-1, 1]) crv([s * L.hw * .62, -53.8], [s * L.hw * .35, -50], [s * 1.6, -46.6], alpha(shade(L.skin, -.45), .35), .28);
      return;
    }
    for (const s of [-1, 1]) {
      // köprücük: çizgi değil, kemik üstünde yumuşak ışık + altında hafif çukur
      sp(s * L.sh * .45, -84, L.sh * .28, .45, W, .12); sp(s * L.sh * .5, -82.9, L.sh * .25, .55, D, .06);
      sp(s * (L.sh - 2.6), -80.6, 1.3, 1.8, D, .14);
      sp(s * (L.ww + 1.2), -69.6, 1.6, .5, D, .07 + (L.soft ? 0 : .04));
      sp(s * (L.ww - .3), -63, 1.1, 3.6, D, .1);
      sp(s * L.hw * .64, -54.6, 1.4, .8, W, .14);
      crv([s * L.hw * .62, -53.8], [s * L.hw * .35, -50], [s * 1.6, -46.6], 'rgba(60,25,15,.1)', .5);
      if (L.mus) for (const y of [-67.4, -64.6, -61.8]) sp(s * 1.6, y, 1.2, .75, D, .07 * L.mus);
    }
    sp(0, -84.3, .9, .7, D, .22); sp(0, -77, .7, 3.4, D, .05);
    if (L.br) { const bu = bustOf(L), r = bu.r, c = bu.y; sp(0, c - r * .1, .55 + r * .08, r * .75, D, .2 + r * .03);
      for (const s of [-1, 1]) { const C = s * bu.x; crv([C - r * .9, c + r * .55], [C, c + r * 1.35], [C + r * .9, c + r * .4], 'rgba(60,25,15,.13)', .5); sp(C - s * .3 - r * .2, c - r * .45, r * .8, r * .6, W, .16); } }
    sp(0, -65, .4, 4.2, D, .07 + L.mus * .05);
    if (L.soft) { crv([-(L.ww + .4), -55.2], [0, -53.4 + L.soft * .5], [L.ww + .4, -55.2], `rgba(60,25,15,${(.08 + L.soft * .06).toFixed(2)})`, .7); sp(-1.4, -58, L.ww * .7, 2.6, W, .06 + L.soft * .04); }
  }
  // 🌗 önden gövde hacmi (kıyafetten sonra, saydam): yanlar ve koltuk altı gölgesi, göğüs ve karın ışığı, göğüs altı ve kasık gölgesi; ışık sol üstten
  function torsoShade(g, L, V) {
    if (LOD > 1) return;
    const D = '#2a140c', W = '#ffffff', sp = (x, y, rx, ry, c, a) => { const p = V.tf(x, y); soft(g, p[0], p[1], rx, ry, c, a); };
    // 🔙 arkadan: yan gölgeler + kalça yanakları (ışık / alt kıvrım gölgesi) ve aradaki çizgi kumaşın üstünde de görünür
    if (V.back) {
      for (const s of [-1, 1]) { const k = s > 0 ? 1 : .55; sp(s * (L.sh - .6), -78, 2.2, 6, D, .2 * k); sp(s * (L.ww + 1), -65, 2, 6, D, .18 * k); sp(s * L.hw * .45, -50.5, L.hw * .38, 3.2, W, .1); sp(s * L.hw * .45, -45.4, L.hw * .4, .9, D, .18); }
      const a = V.tf(0, -53), b = V.tf(0, -45.4); g.strokeStyle = L.an ? 'rgba(80,30,50,.45)' : 'rgba(40,20,15,.25)'; g.lineWidth = .4; line(g, a[0], a[1], b[0], b[1]);
      return;
    }
    // 🙇‍♀️ öne eğilince (V.lean) göğüs sarkar: altındaki gölge aşağı uzar ve koyulaşır, göğüs arası derinleşir, göğüs altında gövdeye gölge bandı düşer (göğüs dışına, kumaşın da üstüne)
    if (L.br && V.lean > .05) { const bu = bustOf(L), r = bu.r, ln = V.lean, cc = a => (L.an ? 'rgba(90,30,60,' : 'rgba(42,20,12,') + a.toFixed(3) + ')';
      // v1296: gölge göğüs altında kısa kalır, kırpma damla biçimine göre (uzun koyu bant ikinci bir göğüs çifti gibi görünüyordu)
      const B = V.tf(0, bu.y + r * (1.2 + ln * .3)); soft(g, B[0], B[1], L.ww * .95, 1.5 + ln * .8, L.an ? '#5a1e3c' : D, .12 * ln);
      for (const s of [-1, 1]) { const C = V.tf(s * bu.x, bu.y);
        g.save(); g.beginPath(); g.rect(C[0] - r * 4, C[1] - r * 4, r * 8, r * 8); bustPath(g, C[0], C[1], r, s, 1); g.clip('evenodd');
        g.fillStyle = cc(.2 * ln); g.beginPath(); g.ellipse(C[0] + s * r * .08, C[1] + r * (.95 + ln * .15), r * .98, r * (.32 + ln * .22), 0, 0, Math.PI * 2); g.fill(); g.restore();
        // göğsün alt yarısı da gölgede (ışık üstten, göğüs öne sarkınca alt yüz karanlıkta)
        g.save(); bustPath(g, C[0], C[1], r, s); g.clip(); g.fillStyle = cc(.16 * ln); g.beginPath(); g.ellipse(C[0], C[1] + r * .75, r * 1.2, r * .65, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
      if (r > 1.6) { const q = [[0, bu.y - r * .5], [r * .16, bu.y + r * .3], [0, bu.y + r * (1 + ln * .45)], [-r * .16, bu.y + r * .3]].map(p => V.tf(...p)); g.fillStyle = cc(.22 * ln); g.beginPath(); cat(g, q, true); g.closePath(); g.fill(); } }
    if (L.an) {
      // 🎌 cel: sağ yanda sert kenarlı gölge bandı; göğüste alt hilal gölge + parlak nokta + alt kontur
      // yan gölge gövde hattını izler (referanslardaki gibi): sağda geniş, belde içeri kıvrılır, kalçada yine genişler; solda ince kenar gölgesi
      const ink = a => `rgba(90,30,60,${(+a).toFixed(3)})`, bu0 = L.br ? bustOf(L) : null, bx = bu0 ? Math.max(L.ww + 2.1, Math.min(bu0.x + bu0.r * .95, L.sh + .2)) : L.ww + 2.1;
      const CT = [[L.sh - .9, -82.6, 2.6], [Math.max(L.sh - 1.4, bx - .3), -77.8, 2.8], [bx, bu0 ? Math.max(-76.6, bu0.y) : -73.5, 2.9], [L.ww + 1, -68.5, 2.2], [L.ww, -62.5, 1.7], [(L.ww + L.hw) / 2 + .5, -56.5, 2.3], [L.hw, -50.5, 3], [L.hw - .15, -45, 2.6]];
      for (const s of [1, -1]) { const k = s > 0 ? 1 : .34, Pin = CT.map(([x, y, d]) => V.tf(s * (x - d * k), y)), Pout = CT.map(([x, y]) => V.tf(s * (x + 4), y)).reverse();
        g.fillStyle = ink(s > 0 ? .15 : .08); g.beginPath(); cat(g, [...Pin, ...Pout], true); g.closePath(); g.fill(); }
      // 👗 kumaş: göğüsten bele çekme kırışıkları (bikini / koşum / aksesuarda yok)
      const Ot = L.O && (L.O.dress || L.O.top), fab = Ot && !['bikini', 'harness', 'acc', 'swim', 'set'].includes(Ot.k);
      if (L.br) { const bu = bustOf(L), r = bu.r, ka = clamp((r - 1.5) / 3, 0, 1); if (ka > 0) {
        // göğüs arası gölge kaması
        if (r > 2) { const q = [[0, bu.y - r * .4], [r * .1, bu.y + r * .35], [0, bu.y + r * .8], [-r * .1, bu.y + r * .35]].map(p => V.tf(...p)); g.fillStyle = ink(.11 * ka); g.beginPath(); cat(g, q, true); g.closePath(); g.fill(); }
        if (fab) { const hy = Math.max(bu.y + r * 1.4, Math.min(-63.5, (LN[Ot.ln] || -60) - 1)); g.strokeStyle = ink(.32 * ka); g.lineWidth = .28; g.lineCap = 'round';
          for (const s of [-1, 1]) { const a = V.tf(s * (bu.x + r * .45), bu.y + r * .85), c = V.tf(s * (bu.x + r * .2), (bu.y + r + hy) / 2), b = V.tf(s * (L.ww - .2), hy); g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(c[0], c[1], b[0], b[1]); g.stroke(); }
          g.lineCap = 'butt'; }
      } }
      if (L.br) { const bu = bustOf(L), r = bu.r, ka = clamp((r - 1.5) / 3, 0, 1); if (ka > 0) for (const s of [-1, 1]) {
        const C = V.tf(s * bu.x, bu.y);
        // göğsün mideye düşen gölgesi (göğüs dışında, altında)
        g.save(); g.beginPath(); g.rect(C[0] - r * 3, C[1] - r * 3, r * 6, r * 6); g.ellipse(C[0], C[1], r * 1.02, r * 1.04, 0, 0, Math.PI * 2); g.clip('evenodd');
        g.fillStyle = ink(.2 * ka); g.beginPath(); g.ellipse(C[0] + s * r * .1, C[1] + r * .78, r * 1.02, r * .6, 0, 0, Math.PI * 2); g.fill(); g.restore();
        g.save(); g.beginPath(); g.ellipse(C[0], C[1], r * 1.02, r * 1.04, 0, 0, Math.PI * 2); g.clip();
        g.beginPath(); g.rect(C[0] - r * 2, C[1] - r * 2, r * 4, r * 4); g.ellipse(C[0] - s * r * .08, C[1] - r * .3, r * 1.04, r * 1.02, 0, 0, Math.PI * 2); g.fillStyle = `rgba(90,30,60,${(.22 * ka).toFixed(3)})`; g.fill('evenodd'); g.restore();
        ell(g, C[0] - r * .38, C[1] - r * .45, r * .3, r * .16, `rgba(255,255,255,${(.35 * ka).toFixed(2)})`);
        g.strokeStyle = `rgba(80,30,50,${(.5 * ka).toFixed(2)})`; g.lineWidth = .35; g.beginPath(); g.ellipse(C[0], C[1] + r * .1, r * .98, r * .9, 0, s > 0 ? Math.PI * .05 : Math.PI * .35, s > 0 ? Math.PI * .65 : Math.PI * .95); g.stroke(); } }
      // 🔬 det: göğüs hacmi — üst-iç ışıktan kenara koyulaşan küre geçişi, alt kenarda yansıyan ışık, kumaşta göğüs ucundan koltuk altına / ortaya gerilme çizgileri
      if (L.det && !LOD && L.br) { const bu = bustOf(L), r = bu.r, ka = clamp((r - 1.5) / 3, 0, 1); if (ka > 0) for (const s of [-1, 1]) { const C = V.tf(s * bu.x, bu.y);
        g.save(); bustPath(g, C[0], C[1], r, s); g.clip();
        const rg = g.createRadialGradient(C[0] - r * .3, C[1] - r * .35, r * .05, C[0], C[1], r * 1.1); rg.addColorStop(0, `rgba(255,255,255,${(.17 * ka).toFixed(3)})`); rg.addColorStop(.5, 'rgba(255,255,255,0)'); rg.addColorStop(.85, `rgba(90,30,60,${(.12 * ka).toFixed(3)})`); rg.addColorStop(1, 'rgba(90,30,60,0)'); g.fillStyle = rg; g.fillRect(C[0] - r * 2, C[1] - r * 2, r * 4, r * 4);
        g.strokeStyle = `rgba(255,235,240,${(.4 * ka).toFixed(2)})`; g.lineWidth = .3; g.lineCap = 'round'; g.beginPath(); g.ellipse(C[0], C[1] + r * .05, r * .85, r * .8, 0, Math.PI * .3, Math.PI * .7); g.stroke(); g.restore();
        if (fab) { g.strokeStyle = ink(.24 * ka); g.lineWidth = .17; const tip = V.tf(s * (bu.x + r * .1), bu.y + r * .2);
          for (const [dx, dy] of [[s * r * 1.1, -r * .9], [s * r * 1.3, -r * .2], [-s * r * .9, r * .6]]) { g.beginPath(); g.moveTo(tip[0] + dx * .35, tip[1] + dy * .35); g.lineTo(tip[0] + dx, tip[1] + dy); g.stroke(); } }
        g.lineCap = 'butt'; } }
      // 🎐 kyo: kumaşta ışık yanında (sol) parlak şerit + belde iki yana ince kıvrım çizgileri
      const hem = fab ? LN[Ot.ln] || -60 : -99;
      if (L.kyo && fab && !LOD && (Ot === L.O.dress || hem >= -63)) { g.lineCap = 'round';
        g.strokeStyle = 'rgba(255,255,255,.26)'; g.lineWidth = .7; g.beginPath(); cat(g, [[-L.sh + 2.2, -80], [-L.ww - .2, -71], [-L.ww + .5, -64]].map(q => V.tf(...q)), false); g.stroke();
        g.strokeStyle = ink(.26); g.lineWidth = .24; for (const s of [-1, 1]) for (const d of [0, 1.7]) { const a = V.tf(s * (L.ww - .3), -66.5 + d), b = V.tf(s * (L.ww - 3.4 - d), -64.6 + d * 1.2); line(g, a[0], a[1], b[0], b[1]); }
        // 🔬 det: göğüs altından bele inen gergin kumaş kıvrımları + yan dikiş (kesik çizgi)
        if (L.det) { g.lineWidth = .16; g.strokeStyle = ink(.12); for (const s of [-1, 1]) for (const d of [0, 1.4, 2.8]) { const a = V.tf(s * (1.2 + d), -71.5 + d * .3), b = V.tf(s * (1.8 + d * 1.15), -65.5 + d * .5); line(g, a[0], a[1], b[0], b[1]); }
          g.setLineDash([.45, .35]); g.strokeStyle = ink(.16); for (const s of [-1, 1]) { g.beginPath(); cat(g, [[s * (L.sh - 1.6), -80], [s * (L.ww + .2), -70], [s * (L.ww - .3), -63]].map(q => V.tf(...q)), false); g.stroke(); } g.setLineDash([]); }
        g.lineCap = 'butt'; }
      return;
    }
    for (const s of [-1, 1]) {
      const k = s > 0 ? 1 : .55;
      sp(s * (L.sh - .6), -78, 2.2, 6, D, .24 * k); sp(s * (L.ww + 1), -65, 2, 6, D, .22 * k); sp(s * (L.hw - .3), -51, 2.6, 5, D, .22 * k);
      sp(s * (L.sh - 2), -81.4, 1.3, 1.4, D, .16);
    }
    sp(-2.2, -78.5, 4, 3, W, .09); sp(-1.6, -60, 3, 4.6, W, .07);
    // 🍒 göğüs biçimi (Boob Size): her biri küre gibi — üst-sol ışık, kenara doğru koyulaşan hacim, alt kıvrım konturu ve altında kumaşın gölgesi
    if (L.br) { const bu = bustOf(L), r = bu.r; for (const s of [-1, 1]) {
      const C = V.tf(s * bu.x, bu.y), rg = g.createRadialGradient(C[0] - r * .35, C[1] - r * .4, r * .1, C[0], C[1], r * 1.08);
      const ka = clamp((r - 1.5) / 3, 0, 1); rg.addColorStop(0, `rgba(255,255,255,${(.16 * ka).toFixed(2)})`); rg.addColorStop(.45, 'rgba(255,255,255,0)'); rg.addColorStop(.82, `rgba(40,20,15,${(.06 * ka).toFixed(3)})`); rg.addColorStop(1, 'rgba(40,20,15,0)');
      g.fillStyle = rg; bustPath(g, C[0], C[1], r, s); g.fill();
      soft(g, C[0] + s * r * .1, C[1] + r * 1.05, r * 1.05, r * .34, D, .2 * ka);
      g.strokeStyle = `rgba(40,20,15,${(.15 * ka * ka).toFixed(3)})`; g.lineWidth = .25 + r * .07; g.beginPath(); g.ellipse(C[0], C[1] + r * .1, r * .98, r * .9, 0, s > 0 ? Math.PI * -.05 : Math.PI * .3, s > 0 ? Math.PI * .7 : Math.PI * 1.05); g.stroke(); } }
    sp(0, -46.6, 3.2, 1.6, D, .14);
  }
  // 🧷 gövde üstü ayrıntılar (kırpılmadan): askılar, tunik eteği, yaka, düğme, korse bağcığı, fermuar, koşum, göbek
  // 🧶 uzun üst (kazak / hırka) kalça uzantısı; yandan kutu değil: kalça kavsini izler (karından hafif bol, kalçanın üstünden dökülür), etek ucu köşeleri yuvarlak · yandan yakın bacaktan sonra çizilir (drawSide)
  function wearThigh(g, L, O, V) {
    const P = pts => pts.map(p => V.tf(p[0], p[1])), m = O.dress || O.top, sd = V.side;
    if (m && m.ln === 'thigh') { const W = sd ? P([[-2, -55.5], [2, -55.5], [5.2, -55.5], [5.3, -50], [5.7, -44.5], [5.5, -41.3], [3.6, -40.5], [0, -40.4], [-3, -40.5], [-4.9 - L.bp * .8, -41.3], [-5.5 - L.bp, -45.2], [-5.4 - L.bp, -50.6], [-4.9 - L.bp * .6, -55.5]])
        // v1315 önden: kalça kavsini izler (kutu değil), etek ucu kalçayı geriden izleyip hafif salınır
        : (() => { const hw = L.hw, cl = V.cl || {}, lg = (cl.lag || 0) * .35 + Math.sin(TT * 1.5) * .15, R = [[L.ww + .2, -56.5], [(L.ww + hw) / 2 + .5 + (hw - (L.ww + hw) / 2 - .5) * .55 + .5, -53.2], [hw + 1.25 + lg * .3, -44.5], [hw + 1.35 + lg, -41.2]];
          return [...R.map(([x, y]) => V.tf(x, y)), [V.tf(lg, -40.6)[0], V.tf(lg, -40.6)[1]], ...R.slice().reverse().map(([x, y], j) => V.tf(-x + (j < 2 ? 2 * lg : 0), y))]; })(), ys = W.map(p => p[1]);
      const shp = c => { c.beginPath(); cat(c, W, true); c.closePath(); };
      const body = g => { g.save(); shp(g); g.fillStyle = m.c; g.fill(); shp(g); g.clip(); texture(g, m, Math.min(...W.map(p => p[0])), Math.min(...ys) - 1, Math.max(...W.map(p => p[0])), Math.max(...ys));
      // v1315 önü açık uzun hırka: ön açıklık etek ucuna kadar iner (arada alt giysi / ten), kenarlarda hafif gölge
      if (m.nk === 'open' && !sd && !V.back) { const gc = O.bot ? O.bot.c : O.pan && O.pan.k !== 'none' ? O.pan.c : L.skin, a = V.tf(-2.6, -53.5), b = V.tf(2.6, -53.5), c = V.tf(3.1, -38), d = V.tf(-3.1, -38);
        g.fillStyle = /^#/.test(gc) ? gc : L.skin; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); g.fill();
        g.strokeStyle = alpha(shade(m.c, -.5), .35); g.lineWidth = .5; for (const [p, q] of [[a, d], [b, c]]) line(g, p[0], p[1], q[0], q[1]); }
      // 🌗 önden: gövdedeki cel / hacim gölgesinin devamı (birleşim yerinde ton farkı kalmasın) + kalçadan inen iki yumuşak kıvrım
      if (!sd && LOD < 2 && /^#/.test(m.c)) { const x1 = Math.max(...W.map(p => p[0])), x0 = Math.min(...W.map(p => p[0])), y0 = Math.min(...ys), y1 = Math.max(...ys);
        if (L.an) { g.fillStyle = 'rgba(90,30,60,.15)'; g.beginPath(); g.moveTo(x1 - 3, y0 - 1); g.quadraticCurveTo(x1 - 2.6, (y0 + y1) / 2, x1 - 2.2, y1 + 1); g.lineTo(x1 + 2, y1 + 1); g.lineTo(x1 + 2, y0 - 1); g.closePath(); g.fill(); }
        else { const sg = g.createLinearGradient(x0, 0, x1, 0); sg.addColorStop(0, 'rgba(255,255,255,.06)'); sg.addColorStop(.6, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(40,20,15,.2)'); g.fillStyle = sg; g.fillRect(x0, y0 - 1, x1 - x0, y1 - y0 + 2); }
        g.strokeStyle = alpha(shade(m.c, -.5), .22); g.lineWidth = .3; g.lineCap = 'round'; for (const s of [-1, 1]) { const a = V.tf(s * L.hw * .55, -50), b = V.tf(s * L.hw * .7 + Math.sin(TT * 1.4 + s) * .25, -41.5); g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(a[0] + s * .6, (a[1] + b[1]) / 2, b[0], b[1]); g.stroke(); } g.lineCap = 'butt'; }
      // 🧶 uzun üst etek ucu: koyu band (örgüde ribana), üstünde dikiş — önden etek ucu eğrisini izler
      if (LOD < 2 && /^#/.test(m.c)) { const x0 = Math.min(...W.map(p => p[0])) - 1, x1 = Math.max(...W.map(p => p[0])) + 1, e = shade(m.c, L.an ? -.42 : -.3), bw = m.knit ? 2 : 1.3;
        if (sd) { const yb = Math.max(...ys); g.fillStyle = alpha(e, .7); g.fillRect(x0, yb - bw, x1 - x0, 3);
          if (!LOD && m.knit) { g.strokeStyle = alpha(shade(m.c, -.5), .4); g.lineWidth = .15; for (let x = x0; x < x1; x += .8) line(g, x, yb - 2, x, yb); }
          if (!LOD) { g.strokeStyle = alpha(shade(m.c, -.45), .5); g.lineWidth = .17; g.setLineDash([.5, .35]); line(g, x0, yb - bw - .5, x1, yb - bw - .5); g.setLineDash([]); } }
        else { const Hm = [W[2], W[3], W[4], W[5], W[6]], ed = (dy, w, c, dash) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); cat(g, Hm.map(p => [p[0], p[1] + dy]), false); g.stroke(); g.setLineDash([]); };
          ed(0, bw * 2, alpha(e, .7)); if (!LOD) ed(-bw - .5, .17, alpha(shade(m.c, -.45), .5), [.5, .35]); } }
      if (sd && LOD < 2 && /^#/.test(m.c)) { const a = V.tf(-5.5 - L.bp, -47); soft(g, a[0], a[1] + 3, 2.4, 3.2, shade(m.c, -.6), .3); const b = V.tf(-3.2 - L.bp * .5, -51); soft(g, b[0], b[1], 1.8, 2.2, '#ffffff', .14); }
      g.restore();
      if (!sd && L.an && LOD < 2 && /^#/.test(m.c)) { g.strokeStyle = shade(m.c, -.45); g.lineWidth = .35; g.beginPath(); cat(g, W.slice(1, 8), false); g.stroke(); } };
      // önden üst kenar gövdedeki üstün içinde solar (yatay dikiş çizgisi kalmasın)
      if (!sd && LOD < 2) { const X = L.hw + 6; fadeIn(g, V.tf(0, -56.2), V.tf(0, -54.1),[V.tf(-X, -58), V.tf(X, -58), V.tf(X, -36), V.tf(-X, -36)], body); }
      else body(g);
      if (sd && L.an && LOD < 2 && /^#/.test(m.c)) { g.save(); g.beginPath(); cat(g, W.slice(3), false); g.strokeStyle = shade(m.c, -.45); g.lineWidth = .35; g.stroke(); g.restore(); } }
  }
  function wearOver(g, L, O, V) {
    const P = pts => pts.map(p => V.tf(p[0], p[1])), m = O.dress || O.top, sd = V.side;
    if (!m) { if (O.harness) return; }
    const nk = m && (m.k === 'swim' ? m.nk || 'scoop' : m.k === 'cat' || m.k === 'wrap' ? 'high' : m.k === 'robe' ? 'deep' : m.nk);
    if (m && nk === 'strap' && !sd) for (const s of [-1, 1]) fillP(g, P([[s * 4.2, -79.6], [s * 5.4, -79.6], [s * (L.sh - 3), -84.2], [s * (L.sh - 4.2), -84.4]]), m.c);
    if (!sd) wearThigh(g, L, O, V);
    // 🔙 arkadan yaka: ensede tek şerit (önden yaka kanatları yok)
    if (m && (nk === 'collar') && !sd && V.back) fillP(g, P([[-4, -85.4], [4, -85.4], [4.6, -83.4], [-4.6, -83.4]]), shade(m.c, -.08));
    else if (m && (nk === 'collar') && !sd) for (const s of [-1, 1]) fillP(g, P([[s * .2, -79.4], [s * 3.8, -84.8], [s * 5.2, -83.2], [s * 2.4, -80]]), shade(m.c, -.06));
    if (m && m.lapel && !sd && !V.back) for (const s of [-1, 1]) fillP(g, P([[s * 2.2, -84.6], [s * 4.6, -83.6], [s * 4.4, -76], [s * 2.6, -70]]), shade(m.c, -.12));
    if (m && m.bt && !V.back) { const ys = [-80, -76, -72, -68, -64].filter(y => y > (m.nk === 'v' ? -76 : -82) && y < (LN[m.ln] || -62)); ys.forEach(y => { const a = V.tf(sd ? (V.fx ? V.fx(y) - .35 : 5.6) : 0, y); ell(g, a[0], a[1], .35, .35, shade(m.c, -.35)); }); }
    if (m && m.lacing && !sd && !V.back) { g.strokeStyle = '#c9a0a8'; g.lineWidth = .3; for (let y = -76; y < -57; y += 2) { const a = V.tf(-1.2, y), b = V.tf(1.2, y + 2); line(g, a[0], a[1], b[0], b[1]); const c = V.tf(1.2, y), d = V.tf(-1.2, y + 2); line(g, c[0], c[1], d[0], d[1]); } }
    // 🐋 v1302 whale tail: alçak bel pantolonun üstünden tanga ipleri kalçalara çıkar (arkadan T)
    const pn = O.pan;
    if (O.bot && O.bot.lr && pn && pn.k !== 'none' && !sd) { g.strokeStyle = pn.c; g.lineWidth = .5; g.lineCap = 'round';
      if (V.back) { const a = V.tf(0, -57.6), b = V.tf(0, -60.4), l = V.tf(-L.ww * .8, -61.6), r = V.tf(L.ww * .8, -61.6); line(g, a[0], a[1], b[0], b[1]); g.beginPath(); g.moveTo(...l); g.quadraticCurveTo(b[0], b[1] + .4, r[0], r[1]); g.stroke(); }
      else for (const s of [-1, 1]) { const a = V.tf(s * (L.hw - 2.2), -57.6), b = V.tf(s * (L.ww + .6), -61.8); g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2 + s * .6, (a[1] + b[1]) / 2, b[0], b[1]); g.stroke(); }
      g.lineCap = 'butt'; }
    // 🪢 v1302 önde düğüm (düğümlü gömlek): etek ucunda iki yaprak + sarkan uçlar
    if (m && m.knot && !sd && !V.back) { const a = V.tf(0, (LN[m.ln] || -62) + .4), d = shade(m.c, -.2); ell(g, a[0] - 1.4, a[1], 1.7, 1.1, d); ell(g, a[0] + 1.4, a[1], 1.7, 1.1, d); fillP(g, [[a[0] - .6, a[1]], [a[0] - 2.2, a[1] + 3.4], [a[0] - .4, a[1] + 2.8]], d); fillP(g, [[a[0] + .6, a[1]], [a[0] + 2, a[1] + 3.6], [a[0] + .3, a[1] + 3]], d); ell(g, a[0], a[1], .7, .7, shade(m.c, -.35)); }
    // 🎀 v1299 yaka fiyongu (organze bluz)
    if (m && m.bow && !sd && !V.back) { const a = V.tf(0, -83.6), d = shade(m.c, -.45); ell(g, a[0] - 1.5, a[1], 1.6, 1, d); ell(g, a[0] + 1.5, a[1], 1.6, 1, d); fillP(g, [[a[0] - .4, a[1]], [a[0] - 1.4, a[1] + 3.6], [a[0] - .2, a[1] + 3.2]], d); fillP(g, [[a[0] + .4, a[1]], [a[0] + 1.4, a[1] + 3.6], [a[0] + .2, a[1] + 3.2]], d); ell(g, a[0], a[1], .6, .6, shade(m.c, -.4)); }
    if (m && m.zip && !sd && !V.back) { const a = V.tf(0, -76), b = V.tf(0, -56); g.strokeStyle = '#b0b0b0'; g.lineWidth = .35; line(g, a[0], a[1], b[0], b[1]); }
    // kemer: yandan gövde derinliği kadar (eskiden ±15 birim taşıyordu) · önü açık ceketin kemeri yalnız sarkan uçlar (wearSkirt)
    if ((m && m.belt || m && m.k === 'robe') && !(m.k === 'coat' && m.open)) { const a = V.tf(sd ? -4.3 : -(L.ww + 1), -62.2), b = V.tf(sd ? 5.1 + (L.preg ? 2.8 : 0) : L.ww + 1, -62.2); g.strokeStyle = shade(m.c, -.3); g.lineWidth = 1.1; line(g, a[0], a[1], b[0], b[1]); }
    if (m && m.cage && !sd && !V.back) { g.strokeStyle = m.c; g.lineWidth = .5; for (let i = 0; i < 4; i++) { const a = V.tf(-6 + i * .5, -80 + i * 2.5), b = V.tf(6 - i * .5, -80 + i * 2.5); line(g, a[0], a[1], b[0], b[1]); } }
    if (O.dress && O.dress.k === 'harness') { g.strokeStyle = O.dress.c; g.lineWidth = .7; const seg_ = (a, b) => { const p = V.tf(...a), q = V.tf(...b); line(g, p[0], p[1], q[0], q[1]); };
      if (sd) { seg_([-4, -84], [6, -69]); seg_([-14, -62.2], [16, -62.2]); } else { seg_([-3.4, -84.4], [0, -69]); seg_([3.4, -84.4], [0, -69]); seg_([0, -69], [0, -62]); seg_([-(L.ww + 1), -62.2], [L.ww + 1, -62.2]); seg_([-(L.ww + 2.2), -69.5], [L.ww + 2.2, -69.5]); if (!V.back) { const r = V.tf(0, -69); g.strokeStyle = '#b0b0b0'; g.beginPath(); g.arc(r[0], r[1], .8, 0, Math.PI * 2); g.stroke(); } } }
    // 🏮 çapraz düğme (frog): boyundan sağ koltuk altına kıvrılan biye + üç düğüm
    if (m && m.frog && !sd && !V.back) { const Q = P([[0, -86.2], [1.6, -82.2], [L.ww - .4, -80.6], [L.ww + 1.8, -77.6]]); g.strokeStyle = '#e8c35a'; g.lineWidth = .4; g.beginPath(); g.moveTo(...Q[0]); g.bezierCurveTo(...Q[1], ...Q[2], ...Q[3]); g.stroke();
      for (const u of [.25, .55, .85]) { const a = Q[0], b = Q[3], x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * .9; g.strokeStyle = '#e8c35a'; g.lineWidth = .3; line(g, x - .9, y + .3, x + .9, y - .3); ell(g, x, y, .38, .38, '#e8c35a'); } }
    // 🎀 jabot: boyundan göğse dantel fırfır basamakları
    if (m && m.jabot && !V.back) for (let i = 0; i < 4; i++) { const c = V.tf(sd ? 5.8 : 0, -83.6 + i * 2.1), w = 1.8 + i * .45; g.fillStyle = '#f5f0f2'; g.beginPath(); g.moveTo(c[0] - w, c[1] - .6);
      for (let k = 0; k < 4; k++) g.arc(c[0] - w + w * (k + .5) / 2, c[1] + .4, w / 4, Math.PI, 0, true); g.lineTo(c[0] + w, c[1] - .6); g.closePath(); g.fill(); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = .15; g.stroke(); }
    // 👖 salopet önlüğü: göğüs önlüğü + cep, omuz askıları, altın düğmeler (arkadan çapraz askı)
    const bt = O.bot;
    if (bt && bt.bib) { const c = bt.c, e = shade(c, L.an ? -.42 : -.3), sw = alpha('#d9a441', .75);
      if (V.back && !sd) for (const s of [-1, 1]) { const a = V.tf(s * (L.sh - 3.5), -84), b = V.tf(-s * (L.ww - 1.5), -66); g.strokeStyle = c; g.lineWidth = 1.4; line(g, a[0], a[1], b[0], b[1]); }
      else if (sd) { const a = V.tf(-1.5, -85), b = V.tf(5.2, -73), Q = P([[3.6, -74], [6.4, -74], [6.6, -65], [3.4, -65]]); g.strokeStyle = c; g.lineWidth = 1.2; line(g, a[0], a[1], b[0], b[1]); fillP(g, Q, c); }
      else { const top = -74 + (L.br > 3 ? -.4 : 0), Q = P([[-4.4, top], [4.4, top], [4.6, -65.6], [-4.6, -65.6]]); fillP(g, Q, c);
        g.save(); clipP(g, Q); const xs = Q.map(q => q[0]), ys = Q.map(q => q[1]); texture(g, bt, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)); g.restore();
        if (LOD < 2) { g.strokeStyle = sw; g.lineWidth = .17; g.setLineDash([.45, .3]); const p2 = P([[-3.8, top + .6], [3.8, top + .6], [4, -66.2], [-4, -66.2]]); g.beginPath(); g.moveTo(...p2[0]); p2.forEach(q => g.lineTo(...q)); g.closePath(); g.stroke();
          const pk = P([[-2, top + 2.4], [2, top + 2.4], [2, top + 5.8], [-2, top + 5.8]]); g.beginPath(); g.moveTo(...pk[0]); pk.forEach(q => g.lineTo(...q)); g.closePath(); g.stroke(); g.setLineDash([]);
          g.strokeStyle = alpha(e, .7); g.lineWidth = .3; g.beginPath(); g.moveTo(...Q[0]); Q.forEach(q => g.lineTo(...q)); g.closePath(); g.stroke(); }
        for (const s of [-1, 1]) { const a = V.tf(s * (L.sh - 3.5), -84.3), b = V.tf(s * 3.6, top + .6); g.strokeStyle = c; g.lineWidth = 1.3; line(g, a[0], a[1], b[0], b[1]); ell(g, b[0], b[1] + .4, .55, .55, '#e0b04a'); } } }
    // 🪙 pul kemer (kalçada, ortada iner) + sütyen altında pul saçağı; pullar adımla sallanır
    const coin = (x, y, k) => { const sx = Math.sin(TT * 7 + x * 1.7) * .25; g.strokeStyle = alpha('#b8860b', .7); g.lineWidth = .12; line(g, x, y - .9, x + sx, y); ell(g, x + sx, y + .2, .55 * k, .55 * k, '#e8c35a'); if (!LOD) ell(g, x + sx - .15, y, .18, .18, 'rgba(255,255,255,.8)'); };
    if (bt && bt.coins && LOD < 2) { const pts = sd ? Array.from({ length: 9 }, (_, i) => [-5 - L.bp + i * 1.3, -55]) : Array.from({ length: Math.round(L.hw * 2 / 1.15) + 1 }, (_, i) => { const x = -L.hw - .4 + i * 1.15, u = x / L.hw; return [x, -56 + (1 - u * u) * 2.2]; });
      if (!V.back || sd) { g.strokeStyle = '#e8c35a'; g.lineWidth = .5; g.beginPath(); pts.forEach(([x, y], j) => { const q = V.tf(x, y - .8); j ? g.lineTo(...q) : g.moveTo(...q); }); g.stroke(); }
      pts.forEach(([x, y], j) => { const q = V.tf(x, y); coin(q[0], q[1] + (j % 2) * .9, 1); }); }
    if (O.bra && O.bra.coins && L.br && !sd && !V.back && LOD < 2) { const bu = bustOf(L); for (const s of [-1, 1]) for (let i = 0; i <= 6; i++) { const u = i / 6, x = s * bu.x + (u - .5) * bu.r * 2, y = bu.y + bu.r * (.85 + Math.sin(u * Math.PI) * .25); const q = V.tf(x, y + 1); coin(q[0], q[1], .85); } }
    // 🦸 göğüs amblemi: altın baklava, içinde yıldız
    if (O.dress && O.dress.emblem && !V.back) { const c = V.tf(sd ? 6 : 0, -76.5), w = sd ? 1.2 : 3.2, h = 2.6; fillP(g, [[c[0], c[1] - h], [c[0] + w, c[1]], [c[0], c[1] + h], [c[0] - w, c[1]]], '#ffd54f');
      if (!sd) { g.fillStyle = '#c62828'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .55 : 1.4, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r); } g.closePath(); g.fill(); }
      g.strokeStyle = '#b8860b'; g.lineWidth = .25; g.beginPath(); g.moveTo(c[0], c[1] - h); g.lineTo(c[0] + w, c[1]); g.lineTo(c[0], c[1] + h); g.lineTo(c[0] - w, c[1]); g.closePath(); g.stroke(); }
    // 👖 kot arkadan: iki arka cep (dikiş renginde kontur)
    if (V.back && !sd && O.bot && O.bot.seam && O.bot.k !== 'skirt' && !(m && m.ln === 'thigh')) for (const s of [-1, 1]) { const Q = P([[s * 1.4, -53.5], [s * (L.hw * .72), -53.5], [s * (L.hw * .68), -48.6], [s * L.hw * .4, -47.6], [s * 1.6, -48.8]]); g.strokeStyle = alpha('#d9a441', .7); g.lineWidth = .3; g.beginPath(); g.moveTo(...Q[0]); Q.forEach(q => g.lineTo(...q)); g.closePath(); g.stroke(); }
    // göbek: bel açıksa
    // v1303: göbek (−60.2) normal bel pantolon / etekte bandın altında kalır → yalnız alt yokken ya da alçak belde (lr) açık; mikro crop da açık
    const bare = !O.dress && (!O.top || O.top.ln === 'crop' || O.top.ln === 'micro') && (!O.bot || O.bot.lr) || O.dress && (O.dress.k === 'harness' || O.dress.k === 'coat' && O.dress.open && !O.dress.under);
    if (bare && !sd && !V.back) { const n = V.tf(0, -60.2); soft(g, n[0], n[1] - .4, .8, .45, '#3a1a10', .25); ell(g, n[0], n[1], .32, .5, L.kyo ? alpha(kInk(L), .75) : shade(L.skin, -.4)); soft(g, n[0] - .1, n[1] + .6, .5, .35, '#ffffff', .25);
      // 🔬 det: göbeğin üst kenarında kapak gölgesi + karın orta hattı hafif çukur (göbekten yukarı)
      if (L.det && !LOD) { g.strokeStyle = alpha(kInk(L), .35); g.lineWidth = .16; g.beginPath(); g.ellipse(n[0], n[1] - .05, .45, .5, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); const a = V.tf(0, -66), b = V.tf(0, -61.4); g.strokeStyle = alpha(kInk(L), .14); g.lineWidth = .3; line(g, a[0], a[1], b[0], b[1]); }
      if (L.T.has('Navel Piercing') || L.T.has('Navel Dangle')) ell(g, n[0], n[1] + .8, .45, .45, '#e8c35a');
      // 💎 v1303 sallantılı göbek piercing + göbek zinciri (kalçada sarkık iki sıra, ortada damla)
      const lowOpen = !O.bot || O.bot.lr;
      if (L.T.has('Navel Dangle') && lowOpen) { const sw = Math.sin(TT * 2.5) * .15; g.strokeStyle = '#e8c35a'; g.lineWidth = .2; line(g, n[0], n[1] + 1.1, n[0] + sw, n[1] + 2.4); ell(g, n[0] + sw, n[1] + 2.9, .42, .55, '#f48fb1'); ell(g, n[0] + sw - .12, n[1] + 2.7, .12, .15, '#ffffff'); }
      if (L.T.has('Belly Chain') && !O.bot) { g.strokeStyle = '#e8c35a'; g.setLineDash([.32, .18]); for (const [y0, dy, w] of [[-59.8, 2.2, .26], [-58.6, 3.6, .22]]) { const a = V.tf(-(L.ww + 1.4), y0), b = V.tf(L.ww + 1.4, y0), q = V.tf(0, y0 + dy * 2); g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(q[0], q[1], b[0], b[1]); g.stroke(); } g.setLineDash([]); const d = V.tf(0, -54.9); ell(g, d[0], d[1], .38, .5, '#e8c35a'); } }
  }
  // 👗 etek, elbise eteği, sabahlık, önlük açık uzun önlük (doktor), deniz kızı kuyruğu, önlük (hizmetçi)
  // etek yolu: yanlar ve bel yumuşak eğri, etek ucu köşeli (kapalı eğri ucu balon gibi yuvarlıyordu); uç orta noktadan geçen yay
  // v1315: etek ucu ortadaki üç nokta (7 noktada 2–4, sandalyede uzun etekte 9 noktada 3–5)
  const hemI = W => (W.length - 3) >> 1;
  // 🌊 v1315 kumaş dalgası: etek ucu kıvrım sayısı kadar yumuşak dalga (tepeler kıvrımların alt ucu); faz zamanla ve kalça gecikmesiyle (SKW.lag) kayar,
  // her kıvrımın derinliği ayrı salınır → hareket ederken kumaş akıyor gibi görünür. SKW { amp, n, ph } wearSkirt'te etek başına ayarlanır
  let SKW = null;
  const hemPts = (W, dy = 0) => {
    const i = hemI(W), a = W[i], m = W[i + 1], b = W[i + 2], c = [2 * m[0] - (a[0] + b[0]) / 2, 2 * m[1] - (a[1] + b[1]) / 2], out = [];
    const N = SKW ? SKW.n : 0, st = Math.max(8, N * 6);
    for (let s = 0; s <= st; s++) { const u = s / st, v = 1 - u, x = v * v * a[0] + 2 * u * v * c[0] + u * u * b[0], y = v * v * a[1] + 2 * u * v * c[1] + u * u * b[1];
      const w = N ? SKW.amp * (.72 + .28 * Math.sin(TT * 1.6 + u * 6.3 + SKW.ph * .7)) * (.5 + .5 * Math.sin(2 * Math.PI * u * N - Math.PI / 2 + SKW.ph)) * Math.min(1, Math.sin(Math.PI * u) * 4) : 0;
      out.push([x, y + w + dy]); }
    return out;
  };
  const skirtPath = (g, W) => {
    if (W.length < 7) { cat(g, W, true); return; }
    const i = hemI(W), a = W[i], b = W[i + 2];
    cat(g, [b, ...W.slice(i + 3), ...W.slice(0, i), a], false);
    hemPts(W).slice(1).forEach(p => g.lineTo(p[0], p[1]));
  };
  function wearSkirt(g, L, O, V) {
    const D = O.dress, B = O.bot, sd = V.side;
    const sk = D && (!D.k || D.k === 'dress' || D.k === 'robe' || D.k === 'coat' && D.under) ? { c: D.k === 'coat' ? D.under : D.c2 || D.c, h: D.k === 'coat' ? -40 : D.h, fl: D.k === 'coat' ? 1 : D.fl || 0, pleat: D.pleat, slit: D.slit, pat: D.pat, gl: D.gl, lace: D.lace, sh: D.skh || D.sh, net: D.net, hst: D.hst, knit: D.knit, tulle: D.tulle, ruffle: D.ruffle, petti: D.petti }
      : B && B.k === 'skirt' ? B : null;
    if (sk) {
      const W = V.skirt(sk.h, sk.fl || 0), hi0 = hemI(W), hw0 = Math.abs(W[hi0 + 2][0] - W[hi0][0]), cl = V.cl || {}, fl0 = sk.fl || 0;
      // 🌊 kumaş: kıvrım sayısı etek genişliğinden, derinlik bolluktan (kalem etekte sığ, pliselide sık) ve hareketten
      SKW = LOD < 2 && W.length >= 7 ? { n: sk.pleat ? clamp(Math.round(hw0 / 1.7), 5, 14) : clamp(Math.round(hw0 / 5), 3, 6), amp: (sk.pleat ? .32 : clamp(.24 + fl0 * .13, .1, .85)) * (1 + (cl.flow || 0) * .7) + (sk.knit ? -.05 : 0) + (sk.gl ? .05 : 0), ph: TT * 1.1 + (cl.lag || 0) * 1.4 } : null;
      const xs = [...W, ...(SKW ? hemPts(W) : [])].map(p => p[0]), ys = [...W, ...(SKW ? hemPts(W) : [])].map(p => p[1]);
      // 🎀 etek altı dantel (petticoat): etek ucunun altından beyaz fistolu kenar görünür · 💍 tül: ana eteğin altında daha geniş iki yarı saydam kat
      if (sk.petti) { const Q = V.skirt(sk.h + 2.4, (sk.fl || 0) + .8); g.beginPath(); skirtPath(g, Q); g.closePath(); g.fillStyle = '#f7f3f5'; g.fill(); if (L.an) { g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = .3; g.stroke(); }
        if (LOD < 2) { g.fillStyle = '#f7f3f5'; const H = hemPts(Q), a = H[0], b = H[H.length - 1], n = Math.max(4, Math.round(Math.abs(b[0] - a[0]) / 1.6)); for (let i = 0; i < n; i++) { const p = H[Math.round((i + .5) / n * (H.length - 1))]; ell(g, p[0], p[1], Math.abs(b[0] - a[0]) / n * .55, .7, '#f7f3f5'); } } }
      if (sk.tulle) for (const [dh, df, a] of [[1, 3.4, .35], [.4, 1.6, .5]]) { const Q = V.skirt(sk.h + dh, (sk.fl || 0) + df); g.save(); g.globalAlpha = a; g.beginPath(); skirtPath(g, Q); g.closePath(); g.fillStyle = shade(sk.c, -.03); g.fill(); g.restore(); }
      g.save(); if (sk.sh) g.globalAlpha = sk.sh; g.beginPath(); skirtPath(g, W); g.closePath(); g.fillStyle = sk.c; g.fill(); g.globalAlpha = 1;
      g.beginPath(); skirtPath(g, W); g.closePath(); g.clip(); texture(g, sk, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
      if (sk.pleat) { g.strokeStyle = alpha(shade(sk.c, -.3), .5); g.lineWidth = .3; const t = V.tf(0, -62); for (let x = -16; x <= 16; x += 2) line(g, t[0] + x * .6, t[1], t[0] + x, Math.max(...ys)); }
      if (sk.wrap) { g.strokeStyle = alpha(shade(sk.c, -.3), .6); g.lineWidth = .5; const t = V.tf(4, -61); line(g, t[0], t[1], t[0] - 6, Math.max(...ys)); }
      // 🌗 etek hacmi: sağda cel gölge, belden etek ucuna açılan kıvrım gölgeleri (pliseli değilse), bel altı gölge, solda ışık şeridi
      if (LOD < 2) { const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), wd = x1 - x0, dk = alpha(shade(sk.c, -.55), .24);
        if (!sd) { g.fillStyle = dk; g.beginPath(); g.moveTo(x0 + wd * .74, y0); g.quadraticCurveTo(x0 + wd * .7, (y0 + y1) / 2, x0 + wd * .8, y1 + 1); g.lineTo(x1 + 2, y1 + 1); g.lineTo(x1 + 2, y0); g.closePath(); g.fill(); }
        // 🌊 v1315 kıvrımlar etek ucundaki dalgaya bağlı: çukurlarda (kumaş içe kıvrılır) gölge kaması, tepelerde ince ışık; dalga kaydıkça kıvrımlar da kayar
        if (!sk.pleat && y1 - y0 > 5 && SKW) { const H = hemPts(W), N = SKW.n, t = V.tf(0, -60), cx = (x0 + x1) / 2, ytop = y0 + (y1 - y0) * .22, at = u => H[clamp(Math.round(u * (H.length - 1)), 0, H.length - 1)];
          for (let j = 0; j <= N; j++) for (const crest of [0, 1]) { const u = (j + (crest ? .5 : 0) - SKW.ph / (2 * Math.PI) % 1) / N; if (u < .06 || u > .94) continue;
            const p = at(u), xt = t[0] + (p[0] - cx) * .4, w = (crest ? .9 : 1.5) * (.6 + SKW.amp), mid = (ytop + p[1]) / 2 + 1.5, bow = Math.sin(TT * 1.3 + j * 1.7) * .35;
            g.fillStyle = crest ? `rgba(255,255,255,${sk.gl ? .16 : .09})` : alpha(shade(sk.c, -.55), .13 + SKW.amp * .08);
            g.beginPath(); g.moveTo(xt, ytop); g.quadraticCurveTo(p[0] - w * .25 + bow, mid, p[0] - w * .5, p[1] + (crest ? 0 : -.2)); g.lineTo(p[0] + w * .5, p[1] + (crest ? 0 : -.2)); g.quadraticCurveTo(p[0] + w * .3 + bow, mid, xt, ytop); g.fill(); } }
        else if (!sk.pleat && y1 - y0 > 5) { g.fillStyle = alpha(shade(sk.c, -.55), .16); const t = V.tf(0, -60);
          for (const [u, w] of [[.32, 1.6], [.55, 2.1], [.82, 1.4]]) { const xb = x0 + wd * u, xt = t[0] + (xb - (x0 + x1) / 2) * .45; g.beginPath(); g.moveTo(xt, y0 + (y1 - y0) * .25); g.quadraticCurveTo(xb - w * .2, (y0 + y1) / 2 + 2, xb - w * .5, y1 + 1); g.lineTo(xb + w * .5, y1 + 1); g.quadraticCurveTo(xb + w * .3, (y0 + y1) / 2 + 2, xt, y0 + (y1 - y0) * .25); g.fill(); } }
        // 🔬 det: kıvrım çukurlarında ince keskin çizgi (dalgayla kayar), belde küçük çekme kırışıkları
        if (L.det && !LOD && !sk.pleat && SKW && y1 - y0 > 5) { const H = hemPts(W), N = SKW.n, t = V.tf(0, -60), cx = (x0 + x1) / 2, ytop = y0 + (y1 - y0) * .22, at = u => H[clamp(Math.round(u * (H.length - 1)), 0, H.length - 1)];
          g.strokeStyle = alpha(shade(sk.c, -.6), .38); g.lineWidth = .16; g.lineCap = 'round';
          for (let j = 0; j <= N; j++) { const u = (j - SKW.ph / (2 * Math.PI) % 1) / N; if (u < .06 || u > .94) continue; const p = at(u), xt = t[0] + (p[0] - cx) * .4, bow = Math.sin(TT * 1.3 + j * 1.7) * .35;
            g.beginPath(); g.moveTo(xt + (p[0] - xt) * .15, ytop + (p[1] - ytop) * .15); g.quadraticCurveTo(p[0] + bow, (ytop + p[1]) / 2 + 1.5, p[0], p[1] - .3); g.stroke(); }
          for (const s of [-1, 1]) for (const d of [0, 1]) { const a = [cx + s * (wd * .12 + d * 1.6), y0 + 1.4 + d * .9]; line(g, a[0], a[1], a[0] + s * 1.6, a[1] + .7); }
          g.lineCap = 'butt'; }
        g.fillStyle = alpha(shade(sk.c, -.5), .14); g.fillRect(x0 - 2, y0, wd + 4, Math.min(2.2, (y1 - y0) * .2));
        g.strokeStyle = `rgba(255,255,255,${sk.gl ? .4 : .2})`; g.lineWidth = .7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0 + wd * .18, y0 + (y1 - y0) * .2); g.quadraticCurveTo(x0 + wd * .14, (y0 + y1) / 2, x0 + wd * .16, y1 - (y1 - y0) * .12); g.stroke(); g.lineCap = 'butt'; }
      // 🧵 etek: bel bandı + etek ucu bandı ve dikişi (dantelde fistolu kenar)
      if (LOD < 2 && /^#/.test(sk.c)) { const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), e = shade(sk.c, L.an ? -.42 : -.3), sw = alpha(shade(sk.c, -.45), .5);
        if (B && B.k === 'skirt') { g.fillStyle = alpha(e, .55); g.fillRect(x0 - 2, y0, x1 - x0 + 4, 1.5); }
        const hemP = (dy, w, col, dash) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath();
          if (W.length >= 7) { const H = hemPts(W, dy), a = H[0], b = H[H.length - 1], dr = Math.sign(b[0] - a[0]) || 1; g.moveTo(a[0] - 3 * dr, a[1]); H.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(b[0] + 3 * dr, b[1]); }
          else { const y1 = Math.max(...ys); g.moveTo(x0 - 2, y1 - 1 + dy); g.lineTo(x1 + 2, y1 - 1 + dy); }
          g.stroke(); g.setLineDash([]); };
        hemP(0, 2.4, alpha(e, .7));
        if (!LOD) hemP(-1.8, .17, sw, [.5, .35]);
        if (!LOD && sk.lace && !sd && W.length >= 7) { g.fillStyle = alpha(shade(sk.c, .3), .5); const H = hemPts(W), a = H[0], b = H[H.length - 1]; for (let x = a[0]; x < b[0]; x += 1.2) { const p = H[clamp(Math.round((x - a[0]) / (b[0] - a[0] || 1) * (H.length - 1)), 0, H.length - 1)]; g.beginPath(); g.arc(x + .6, p[1] - .9, .5, 0, Math.PI * 2); g.fill(); } } }
      // v1302 slit: 2 → iki bacakta yırtmaç
      // v1316: yırtmaçtan bacağın kendisi görünür (gölgesi, çorabı, dizi), kenarlarda kumaş kalınlığı; etek ucu dalgasına oturur · sandalyede açıklık dize doğru kısa
      if (sk.slit && !sd && !V.back) for (const li of sk.slit === 2 ? [0, 1] : [1]) { const leg = V.legLine(li), d = li ? 1 : -1, H = SKW ? hemPts(W) : null, by = Math.max(...ys), top = by - (by - V.tf(0, -46)[1]) * (W.length > 7 ? .45 : .7);
        const hy = x => { if (!H) return by; let b = H[0]; for (const p of H) if (Math.abs(p[0] - x) < Math.abs(b[0] - x)) b = p; return b[1] + .3; }, xa = leg[0] - d * .8, xb = leg[0] + d * 2.6, apex = [leg[0] + d * .4, top];
        const tri = c => { c.beginPath(); c.moveTo(xa, hy(xa)); c.quadraticCurveTo(xa + d * .1, (hy(xa) + top) / 2, ...apex); c.quadraticCurveTo(xb - d * .4, (hy(xb) + top) / 2, xb, hy(xb)); c.closePath(); };
        g.save(); tri(g); g.clip(); g.globalAlpha = 1; const P = V.leg(li, 1); limb2(g, P, V.kneeIdx, L.skin); wearLeg(g, L, O, V, li, 0); limbShade(g, P, .9, L.an);
        // kumaşın iç yüzü: açıklık kenarlarında koyu şerit
        soft(g, apex[0], apex[1] + 1.2, 1.2, 2.2, '#2a140c', .25); g.restore();
        g.strokeStyle = shade(sk.c, L.an ? -.45 : -.3); g.lineWidth = L.an ? .35 : .3; g.beginPath(); g.moveTo(xa, hy(xa)); g.quadraticCurveTo(xa + d * .1, (hy(xa) + top) / 2, ...apex); g.quadraticCurveTo(xb - d * .4, (hy(xb) + top) / 2, xb, hy(xb)); g.stroke(); }
      g.restore();
      if (L.an && LOD < 2) { g.strokeStyle = shade(sk.c, -.45); g.lineWidth = .35; g.beginPath(); skirtPath(g, W); g.closePath(); g.stroke(); }
      // 💃 fırfır katları: etek ucundan yukarı dalgalı (fistolu) bantlar; her kat etek kenarına göre genişler, altta taşar
      if (sk.ruffle && W.length >= 7) for (let k = sk.ruffle - 1; k >= 0; k--) {
        const ri = hemI(W), hy = (W[ri][1] + W[ri + 2][1]) / 2, ty = Math.min(W[ri - 1][1], W[ri + 3][1]), yk = hy - k * (hy - ty) * .26, at = (p, q) => { const t = clamp((yk - p[1]) / ((q[1] - p[1]) || 1), 0, 1.2); return p[0] + (q[0] - p[0]) * t; };
        const xa = at(W[ri - 1], W[ri]), xb = at(W[ri + 3], W[ri + 2]), lo = Math.min(xa, xb) - 1.2, hi = Math.max(xa, xb) + 1.2, n = Math.max(5, Math.round((hi - lo) / 2.2)), sw_ = (hi - lo) / n, c = shade(sk.c, k ? -.06 * k : .04);
        g.fillStyle = c; g.beginPath(); g.moveTo(lo + .6, yk - 3.2); g.lineTo(hi - .6, yk - 3.2); g.lineTo(hi, yk);
        for (let i = n - 1; i >= 0; i--) g.arc(lo + sw_ * (i + .5), yk, sw_ / 2, 0, Math.PI, false);
        g.closePath(); g.fill();
        if (LOD < 2) { g.strokeStyle = shade(sk.c, L.an ? -.45 : -.3); g.lineWidth = .3; g.stroke(); g.strokeStyle = alpha(shade(sk.c, -.4), .4); g.lineWidth = .2; for (let i = 0; i < n; i++) line(g, lo + sw_ * (i + .5), yk - 2.6, lo + sw_ * (i + .5) + .3, yk + sw_ * .4); }
        if (sk.pat === 'dots' && !LOD) for (let i = 0; i < n; i++) ell(g, lo + sw_ * (i + .5), yk - 1.2, .35, .35, 'rgba(255,255,255,.85)'); }
      SKW = null;
    }
    // 🔙 ceket / önlük arkadan: tek parça sırt (orta dikiş) · önlüğün belde fiyongu
    if (D && D.k === 'coat' && V.back && !sd) { const hy = V.hem(D.h), W = [V.tf(-(L.sh - .6), -83), V.tf(L.sh - .6, -83), V.tf(L.hw + 1, -52), [V.tf(L.hw + 2, -40)[0], hy], [V.tf(-(L.hw + 2), -40)[0], hy], V.tf(-(L.hw + 1), -52)];
      g.save(); if (D.sh) g.globalAlpha = D.sh; fillP(g, W, D.c); g.restore(); const a = V.tf(0, -83), b = V.tf(0, -52); g.strokeStyle = 'rgba(0,0,0,.14)'; g.lineWidth = .35; line(g, a[0], a[1], b[0], hy); }
    else if (D && D.k === 'coat') { const hy = V.hem(D.h);
      // 🧥 önü açık (open): kanatlar göğsün kenarından iner, aradaki ten / iç çamaşırı görünür; yandan ön kenar geride
      const op = D.open && !D.under, bu = bustOf(L);
      // v1316 yandan oturunca / çömelince önlük uyluğun üstüne yatar, arkası oturağın üstüne düşer (dik levha gibi yere sarkıyordu)
      const Q = sd && V.seated ? V.skirt(D.h, 1) : null;
      for (const s of (sd ? [0] : [-1, 1])) { const W = Q ? [V.tf(-5.8, -85), V.tf(-6.6 - L.bp, -52), Q[4], Q[3], Q[2], op ? V.tf(1.2, -80) : V.tf(5.2, -80)] : sd ? (op ?[V.tf(-5.8, -85), V.tf(-6.6 - L.bp, -52), [-7.5 - L.bp, hy], [2.4, hy], V.tf(2, -56), V.tf(1.2, -80)] : [V.tf(-5.8, -85), V.tf(-6.6 - L.bp, -52), [-7.5 - L.bp, hy], [7.2, hy], V.tf(6.4, -56), V.tf(5.2, -80)])
          : op ? [V.tf(s * 3.4, -84.8), V.tf(s * (L.sh - .6), -82.6), V.tf(s * (L.hw + 1), -52), [V.tf(s * (L.hw + 2), -40)[0], hy], [V.tf(s * L.hw * .62, -40)[0], hy], V.tf(s * (L.ww - .8), -60), V.tf(s * (bu.x + bu.r * .55), -72), V.tf(s * 4.4, -80)]
          : [V.tf(s * 2.2, -84.6), V.tf(s * (L.sh - .6), -82.6), V.tf(s * (L.hw + 1), -52), [V.tf(s * (L.hw + 2), -40)[0], hy], [V.tf(s * 2.6, -40)[0], hy], V.tf(s * 2.6, -62)];
        // v1299: sh → saydam ceket (PVC yağmurluk)
        g.save(); if (D.sh) g.globalAlpha = D.sh; fillP(g, W, D.c); g.restore(); g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = .35; g.beginPath(); g.moveTo(W[0][0], W[0][1]); W.forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.stroke();
        // 🥼 önlük: göğüs cebi (solda), iki yan cep, düğmeler, yaka katı
        if (!sd && LOD < 2) { const sk = 'rgba(0,0,0,.16)', pk = (x, y, w, h) => { const a = V.tf(x, y), b = V.tf(x + w, y + h); g.strokeStyle = sk; g.lineWidth = .3; g.strokeRect(Math.min(a[0], b[0]), a[1], Math.abs(b[0] - a[0]), b[1] - a[1]); };
          pk(s * (L.hw - 1.2) - (s > 0 ? 4.6 : 0), -49, 4.6, 4.4);
          if (op) { fillP(g, [W[0], V.tf(s * 6.6, -84.2), V.tf(s * (bu.x + bu.r * .9), -74), W[6]], shade(D.c, -.1)); for (const y of [-66, -56]) { const b = V.tf(s * (L.ww + .4), y); ell(g, b[0], b[1], .45, .45, shade(D.c, -.4)); } }
          else { if (s < 0) { pk(-(L.ww + .4), -73, 3.2, 3.2); const p = V.tf(-(L.ww - 1.2), -73.6); g.strokeStyle = '#2f6db5'; g.lineWidth = .35; line(g, p[0], p[1], p[0], p[1] + 2.4); }
          for (const y of [-70, -64, -58]) { const b = V.tf(s * 3.4, y); ell(g, b[0], b[1], .42, .42, 'rgba(0,0,0,.25)'); }
          fillP(g, [V.tf(s * 2.2, -84.6), V.tf(s * 5, -84), V.tf(s * 3.6, -76), V.tf(s * 2.4, -72)], 'rgba(0,0,0,.06)'); } }
        // kemer uçları açık önde sarkar
        if (op && !sd && D.belt) { const a = V.tf(s * (L.ww - .6), -62); g.strokeStyle = shade(D.c, -.25); g.lineWidth = 1; g.lineCap = 'round'; line(g, a[0], a[1], a[0] - s * 1.2, a[1] + 9 + Math.sin(TT * 2 + s) * .5); g.lineCap = 'butt'; } } }
    if (D && D.k === 'mermaid') { const L0 = V.legLine(0), L1 = V.legLine(1), y0 = V.tf(0, -56)[1];
      const W = [V.tf(-(L.hw + .3), -56), V.tf(-(L.hw + .5), -50), [Math.min(L0[0], L1[0]) - 2.4, -26], [Math.min(L0[0], L1[0]) - .4, -6], [-7 + (L0[0] + L1[0]) / 2, 0], [(L0[0] + L1[0]) / 2, -4], [7 + (L0[0] + L1[0]) / 2, 0], [Math.max(L0[0], L1[0]) + .4, -6], [Math.max(L0[0], L1[0]) + 2.4, -26], V.tf(L.hw + .5, -50), V.tf(L.hw + .3, -56)];
      g.save(); g.beginPath(); cat(g, W, true); g.closePath(); g.fillStyle = D.c; g.fill(); g.clip(); g.fillStyle = alpha(shade(D.c, .3), .35); for (let y = y0; y < 0; y += 1.6) for (let x = -14 + ((y - y0) / 1.6 % 2) * .9; x < 14; x += 1.8) { g.beginPath(); g.arc(x + (L0[0] + L1[0]) / 2, y, .7, 0, Math.PI); g.fill(); } g.restore(); }
    if (O.acc.includes('apron') && !sd && V.back) { const c = V.tf(0, -62); g.strokeStyle = '#fafafa'; g.lineWidth = .8; const a = V.tf(-L.ww, -62.2), b = V.tf(L.ww, -62.2); line(g, a[0], a[1], b[0], b[1]); ell(g, c[0] - 1.4, c[1], 1.5, .9, '#fafafa'); ell(g, c[0] + 1.4, c[1], 1.5, .9, '#fafafa'); line(g, c[0], c[1], c[0] - 1, c[1] + 4); line(g, c[0], c[1], c[0] + 1.2, c[1] + 4); }
    else if (O.acc.includes('apron') && !sd) { const W = [V.tf(-4.5, -76), V.tf(4.5, -76), V.tf(5, -62), [V.tf(7.5, -42)[0], V.tf(7.5, -42)[1]], [V.tf(-7.5, -42)[0], V.tf(-7.5, -42)[1]], V.tf(-5, -62)]; fillP(g, W, '#fafafa'); g.strokeStyle = '#e0e0e0'; g.lineWidth = .3; line(g, W[3][0], W[3][1], W[4][0], W[4][1]); }
  }
  // 🦵 bacak katmanları: çorap (külotlu / diz üstü / file), pantolon / tayt / şort / eşofman, boxer külot, tulum / sargı
  function wearLeg(g, L, O, V, i, dk) {
    const P = V.leg(i, 1), n = P.length, col = c => dk ? shade(c, dk) : c, ti = V.thighIdx, S = O.sock, B = O.bot, D = O.dress;
    const over = (w, from, to, c, extra) => { const Q = V.leg(i, w).slice(from, to); g.save(); if (extra && extra.sh) g.globalAlpha = extra.sh; blob(g, limbPts(Q, to < n ? .08 : .45), col(c)); g.restore(); if (extra) { const W = limbPts(Q, .45), xs = W.map(p => p[0]), ys = W.map(p => p[1]); g.save(); g.beginPath(); cat(g, W, true); g.closePath(); g.clip(); texture(g, { ...extra, c }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)); g.restore(); } };
    if (S && S.k === 'tights') over(1.01, 0, n, S.c, { sh: S.a });
    // 🧶 v1298 bacak ısıtıcı: dizden bileğe bol örgü
    if (S && S.k === 'warm') over(1.16, V.kneeIdx, n, S.c, { knit: 1 });
    // v1302 seam: arkadan çorap dikişi · gb: jartiyerli body çoraplara askı bağlar
    if (S && S.k === 'thigh' && S.seam && V.back && !V.side) { const Q = V.leg(i, 1).slice(ti); g.strokeStyle = col(shade(S.c, -.5)); g.lineWidth = .3; g.beginPath(); cat(g, Q.map(p => [p[0], p[1]]), false); g.stroke(); }
    // ⛓️ v1302 uyluk harness: uylukta iki kayış + halka, bel kemerine dikey kayış
    if (S && S.k === 'harn') { const Q = V.leg(i, 1.02), s = V.side ? 0 : i ? 1 : -1, k = V.kneeIdx, at = u => { const p = lerp2(Q[0], Q[k], u); return [p[0], p[1], Q[0][2] + (Q[k][2] - Q[0][2]) * u]; };
      g.strokeStyle = col(S.c); g.lineWidth = .6; for (const u of [.22, .55]) { const p = at(u); line(g, p[0] - p[2] / 2, p[1] - .3, p[0] + p[2] / 2, p[1] + .3); }
      const p = at(.22), a = V.tf(s * L.hw * .55, -57.8); g.lineWidth = .45; line(g, p[0] + s * p[2] * .25, p[1], a[0], a[1]); const r = at(.55); line(g, p[0] + s * p[2] * .25, p[1], r[0] + s * r[2] * .25, r[1]);
      g.strokeStyle = '#b0b0b0'; g.lineWidth = .3; g.beginPath(); g.arc(p[0] + s * p[2] * .25, p[1], .55, 0, Math.PI * 2); g.stroke(); }
    if (S && S.k === 'thigh') { over(1.03, ti, n, S.c, { lace: 0, hst: S.hst }); const q = V.leg(i, 1.06)[ti]; ell(g, q[0], q[1], q[2] / 2, .9, col(shade(S.c, -.15))); if (S.garter || (D && D.gb)) { const a = V.tf((i ? 1 : -1) * L.hw * .46, -55.5); g.strokeStyle = col(S.c); g.lineWidth = .35; line(g, q[0], q[1], a[0], a[1]); } }
    if (S && S.k === 'ank') { const q = V.leg(i, 1.04)[n - 2]; g.strokeStyle = col(S.c); g.lineWidth = .45; line(g, q[0] - q[2] / 2, q[1], q[0] + q[2] / 2, q[1]); }
    if (S && S.k === 'belt') { const q = V.leg(i, 1)[ti], a = V.tf((i ? 1 : -1) * L.hw * .46, -56); g.strokeStyle = col(S.c); g.lineWidth = .35; line(g, q[0], q[1], a[0], a[1]); }
    if (S && S.k === 'fish') { const W = limbPts(V.leg(i, 1)), xs = W.map(p => p[0]), ys = W.map(p => p[1]); g.save(); g.beginPath(); cat(g, W, true); g.closePath(); g.clip(); texture(g, { net: 1, c: '#777' }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)); g.restore(); }
    if (O.pan && O.pan.k === 'boy') over(1.06, 0, 2, O.pan.c, O.pan);
    if (B && B.k !== 'skirt') {
      if (B.k === 'shorts') { const Q = V.leg(i, 1.1), end = [...lerp2(Q[0], Q[V.kneeIdx], B.f || .4), Q[1][2] * .98], d1 = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), W = limbPts(d1 < Math.hypot(end[0] - Q[0][0], end[1] - Q[0][1]) ? [Q[0], Q[1], end] : [Q[0], end], .05); g.save(); if (B.sh) g.globalAlpha = B.sh; blob(g, W, col(B.c)); g.restore();
        // 🩳 paça bandı + dikiş, kotta yan dikiş
        if (LOD < 2 && /^#/.test(B.c)) { const u = unit(end[0] - Q[0][0], end[1] - Q[0][1]), n = [-u[1], u[0]], e = alpha(shade(B.c, L.an ? -.42 : -.3), .75), at = (k, w, c, dash) => { const p = [end[0] - u[0] * k, end[1] - u[1] * k]; g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash || []); line(g, p[0] + n[0] * 8, p[1] + n[1] * 8, p[0] - n[0] * 8, p[1] - n[1] * 8); g.setLineDash([]); };
          g.save(); g.beginPath(); cat(g, W, true); g.closePath(); g.clip(); texture(g, B, Math.min(...W.map(p => p[0])), Math.min(...W.map(p => p[1])), Math.max(...W.map(p => p[0])), Math.max(...W.map(p => p[1])));
          at(0, 2.6, e); if (!LOD) at(1.8, .17, B.seam ? alpha('#d9a441', .75) : alpha(shade(B.c, -.45), .5), [.45, .3]); g.restore();
          // ✂️ v1299 kesik paça saçakları (frg)
          if (B.frg && !LOD) { g.strokeStyle = shade(B.c, .25); g.lineWidth = .3; const hw2 = end[2] * .55; for (let k = -hw2; k <= hw2; k += .9) { const p = [end[0] + n[0] * k, end[1] + n[1] * k], l = 1 + ((k * 7) % 3 + 3) % 3 * .35; line(g, p[0], p[1], p[0] + u[0] * l, p[1] + u[1] * l); } } } }
      // 🪬 şalvar (harem): baştan sona bol, bilekte büzgülü · sh: yarı saydam kumaş
      else { const Q = V.leg(i, B.w || 1.04).map((p, j, a) => B.harem ? [p[0], p[1], j === a.length - 1 ? L.ak * 1.5 : Math.max(p[2], L.th * (j > a.length - 3 ? .95 : 1.15))] : B.flare ? [p[0], p[1], Math.max(p[2], 4 + j * .9)] : p); g.save(); if (B.sh) g.globalAlpha = B.sh; blob(g, limbPts(Q, .2), col(B.c)); g.globalAlpha = 1;
        if (B.harem && LOD < 2) { const W = limbPts(Q); g.save(); g.beginPath(); cat(g, W, true); g.closePath(); g.clip(); g.strokeStyle = alpha(shade(B.c, -.4), .35); g.lineWidth = .25; for (let j = 1; j < Q.length - 1; j++) { const p = Q[j], q = Q[j + 1]; for (const k of [-.25, .15]) { g.beginPath(); g.moveTo(p[0] + k * p[2], p[1]); g.quadraticCurveTo((p[0] + q[0]) / 2 + k * p[2] * 1.4, (p[1] + q[1]) / 2, q[0] + k * q[2], q[1]); g.stroke(); } } g.restore(); } const W = limbPts(Q), xs = W.map(p => p[0]), ys = W.map(p => p[1]); g.beginPath(); cat(g, W, true); g.closePath(); g.clip(); texture(g, B, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
        if (B.seam || B.crease) { g.strokeStyle = alpha(B.seam ? '#d9a441' : shade(B.c, -.3), .55); g.lineWidth = .25; g.beginPath(); cat(g, Q.map(p => [p[0], p[1]]), false); g.stroke(); }
        // 🪢 v1299 yan bağcık (lu): bacağın dış yanında çapraz bağcık, aralardan ten görünür
        if (B.lu && LOD < 2) { const s = V.side ? 0 : i ? 1 : -1, sk = L.skin; for (let j = 0; j < Q.length - 1; j++) { const a = Q[j], b = Q[j + 1]; for (let u = 0; u < 1; u += .34) { const x = a[0] + (b[0] - a[0]) * u + s * (a[2] + (b[2] - a[2]) * u) * .78, y = a[1] + (b[1] - a[1]) * u, x2 = a[0] + (b[0] - a[0]) * (u + .34) + s * (a[2] + (b[2] - a[2]) * (u + .34)) * .78, y2 = a[1] + (b[1] - a[1]) * (u + .34);
          ell(g, (x + x2) / 2, (y + y2) / 2, .45, Math.abs(y2 - y) * .4, sk); g.strokeStyle = '#d9d9d9'; g.lineWidth = .22; line(g, x - .5, y, x2 + .5, y2); line(g, x + .5, y, x2 - .5, y2); } } }
        // 👖 diz arkası / kasık kırışıkları, paça ucunda koyu band (taytta yok)
        if (LOD < 2 && B.k === 'pants' && /^#/.test(B.c)) { const e = shade(B.c, L.an ? -.42 : -.3), k = Q[V.kneeIdx], q = Q[n - 1], u = unit(q[0] - Q[n - 2][0], q[1] - Q[n - 2][1]), nn = [-u[1], u[0]];
          g.strokeStyle = alpha(e, .7); g.lineWidth = 2.4; line(g, q[0] - u[0] * .4 + nn[0] * 8, q[1] - u[1] * .4 + nn[1] * 8, q[0] - u[0] * .4 - nn[0] * 8, q[1] - u[1] * .4 - nn[1] * 8);
          if (!LOD) { g.strokeStyle = alpha(e, .4); g.lineWidth = .24; g.lineCap = 'round'; const s = i ? 1 : -1;
            for (const [dy, w] of [[-1.4, .55], [.4, .45], [2.4, .35]]) { g.beginPath(); g.moveTo(k[0] - s * k[2] * w, k[1] + dy); g.quadraticCurveTo(k[0], k[1] + dy + .7, k[0] + s * k[2] * w * .6, k[1] + dy - .2); g.stroke(); }
            const h = Q[1]; g.beginPath(); g.moveTo(h[0] - s * h[2] * .45, h[1] - 3.6); g.quadraticCurveTo(h[0] - s * h[2] * .2, h[1] - 2.6, h[0], h[1] - 2.9); g.stroke(); g.lineCap = 'butt'; } }
        // 🔬 det: ışık (sol) / gölge (sağ) şeridi, dış yan dikiş (kesik), önde ütü hattı, kasıktan uyluğa çekme kıvrımları, cep ağzı, paça üstünde yığılma
        if (L.det && !LOD && !V.side && /^#/.test(B.c)) { const s = i ? 1 : -1, e = shade(B.c, -.45), Qs = Q.slice(0, n - 1); g.lineCap = 'round';
          g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = .6; g.beginPath(); cat(g, Qs.map(p => [p[0] - p[2] * .3, p[1]]), false); g.stroke();
          g.strokeStyle = alpha(e, .2); g.lineWidth = .8; g.beginPath(); cat(g, Qs.map(p => [p[0] + p[2] * .32, p[1]]), false); g.stroke();
          g.strokeStyle = alpha(e, .4); g.lineWidth = .15; g.setLineDash([.4, .3]); g.beginPath(); cat(g, Qs.map(p => [p[0] + s * p[2] * .42, p[1]]), false); g.stroke(); g.setLineDash([]);
          if (!B.crease && !B.seam) { g.strokeStyle = alpha(e, .18); g.lineWidth = .18; g.beginPath(); cat(g, Q.slice(1).map(p => [p[0] - s * p[2] * .05, p[1]]), false); g.stroke(); }
          const h = Q[0]; g.strokeStyle = alpha(e, .32); g.lineWidth = .18;
          for (const k of [0, 1]) { g.beginPath(); g.moveTo(h[0] - s * h[2] * (.45 - k * .05), h[1] + 1 + k * 1.5); g.quadraticCurveTo(h[0], h[1] + 2.2 + k * 1.8, h[0] + s * h[2] * .3, h[1] + 4.5 + k * 2.2); g.stroke(); }
          g.beginPath(); g.moveTo(h[0] + s * h[2] * .15, h[1] - 3); g.quadraticCurveTo(h[0] + s * h[2] * .3, h[1] - 1, h[0] + s * h[2] * .45, h[1] + .2); g.stroke();
          const q = Q[n - 1], q2 = Q[n - 2], v = unit(q[0] - q2[0], q[1] - q2[1]), m = [-v[1], v[0]];
          for (const k of [2.4, 4]) { const c0 = [q[0] - v[0] * k, q[1] - v[1] * k], w = q[2] * .4; g.beginPath(); g.moveTo(c0[0] - m[0] * w, c0[1] - m[1] * w); g.lineTo(c0[0] + v[0] * .5, c0[1] + v[1] * .5); g.lineTo(c0[0] + m[0] * w, c0[1] + m[1] * w); g.stroke(); }
          g.lineCap = 'butt'; }
        g.restore();
        if (B.cuff) { const q = Q[n - 1]; ell(g, q[0], q[1] - .6, q[2] * .6, .9, col(shade(B.c, -.15))); } }
    }
    if (D && (D.k === 'cat' || D.k === 'wrap')) over(1.03, 0, n, D.c, { gl: D.gl, sh: D.sh, net: D.net, knit: D.k === 'wrap' ? 1 : 0 });
    if (D && D.glow && LOD < 2) { const Q = V.leg(i, 1), sd = V.side ? 0 : i ? 1 : -1; g.save(); g.strokeStyle = D.glow; g.lineWidth = .45; g.shadowColor = D.glow; g.shadowBlur = 6; g.beginPath(); cat(g, Q.map(p => [p[0] + sd * p[2] * .3, p[1]]), false); g.stroke(); g.restore(); }
  }
  // ⛓️ boyun: tasma / choker / kostüm tasması, eşarp, kürk
  function wearNeck(g, L, O, V) {
    const c = O.col || (O.acc.includes('collar') ? { c: '#111111' } : null) || (L.T.has('Choker') ? { c: '#1b1420' } : null), m = V.tf(0, -85.7);
    // ⛓️ v1299 vücut zinciri: boyun zinciri → göğüs arasından → göğüs altı ve bel zinciri (sarkık), altın
    if (c && c.chain) { const ch = (pts, w) => { const Q = pts.map(p => V.tf(p[0], p[1])); g.strokeStyle = c.c; g.lineWidth = w; g.setLineDash([.45, .25]); g.beginPath(); g.moveTo(...Q[0]); for (let j = 1; j < Q.length - 1; j += 2) g.quadraticCurveTo(...Q[j], ...Q[j + 1]); g.stroke(); g.setLineDash([]); };
      ch([[-L.nk - .2, -85.4], [0, -84.4], [L.nk + .2, -85.4]], .4);
      if (!V.side && !V.back) { ch([[0, -84.6], [0, -79], [0, -72.6]], .35); ch([[-(L.ww + 2.4), -71.6], [-3, -70.4], [0, -72.6], [3, -70.4], [L.ww + 2.4, -71.6]], .35); ch([[-(L.ww + .4), -61.4], [0, -57.8], [L.ww + .4, -61.4]], .35); ch([[0, -72.6], [0, -66], [0, -59.4]], .3); ell(g, V.tf(0, -72.6)[0], V.tf(0, -72.6)[1], .55, .55, c.c); } }
    // ⛓️ v1302 göğüs harness: boyun kayışı, omuzlardan ortadaki halkaya V, göğüs altı bant, halkadan göğüs altına dikey kayış
    else if (c && c.hrn) { const seg = (a, b, w) => { const p = V.tf(...a), q = V.tf(...b); g.strokeStyle = c.c; g.lineWidth = w; line(g, p[0], p[1], q[0], q[1]); };
      g.fillStyle = c.c; g.fillRect(m[0] - L.nk - .25, m[1] - .6, L.nk * 2 + .5, 1.2);
      if (V.side) seg([-4, -84], [6, -70], .7);
      else if (V.back) { seg([0, -85], [0, -70], .7); seg([-(L.ww + 2.4), -70.6], [L.ww + 2.4, -70.6], .8); }
      else { const bu = bustOf(L), ry = bu.y + bu.r * 1.02, o = V.tf(0, -80.4); for (const s of [-1, 1]) seg([s * (L.sh - 3.6), -84.2], [0, -80.4], .65); seg([0, -85], [0, -80.4], .65); seg([0, -80.4], [0, ry], .65); seg([-(L.ww + 2.4), ry], [L.ww + 2.4, ry], .8);
        g.strokeStyle = '#b0b0b0'; g.lineWidth = .35; g.beginPath(); g.arc(o[0], o[1], .8, 0, Math.PI * 2); g.stroke(); } }
    else if (c) { g.fillStyle = c.c; g.fillRect(m[0] - L.nk - .25, m[1] - .55, L.nk * 2 + .5, 1.1); if (c.bell) ell(g, m[0], m[1] + 1.2, .7, .7, '#e8c35a'); if (c.ring) { g.strokeStyle = '#c0c0c0'; g.lineWidth = .3; g.beginPath(); g.arc(m[0], m[1] + 1.2, .7, 0, Math.PI * 2); g.stroke(); } }
    if (O.acc.includes('scarf') && V.back) { const a = V.tf(-3, -85), b = V.tf(3, -85); g.strokeStyle = '#f9a825'; g.lineWidth = 1.3; line(g, a[0], a[1], b[0], b[1]); }
    else if (O.acc.includes('scarf')) { const a = V.tf(-2.6, -84.8), b = V.tf(2.6, -84.8), k = V.tf(1.5, -82); fillP(g, [a, b, k], '#f9a825'); fillP(g, [k, [k[0] + 1.6, k[1] + 3], [k[0] - .2, k[1] + 3.2]], '#f57f17'); }
    if (O.acc.includes('fur')) for (let i = -5; i <= 5; i++) { const a = V.tf(i * 1.6, -84 + Math.abs(i) * .35); ell(g, a[0], a[1], 1.4, 1.1, '#fafafa'); }
    if (L.T.has('Necklace') && V.back) { const a = V.tf(-2.3, -85.2), b = V.tf(2.3, -85.2), q = V.tf(0, -84.6); g.strokeStyle = '#e8c35a'; g.lineWidth = .35; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(q[0], q[1], b[0], b[1]); g.stroke(); }
    else if (L.T.has('Necklace')) { const a = V.tf(-2.3, -84.4), b = V.tf(2.3, -84.4), q = V.tf(0, -80.4); g.strokeStyle = '#e8c35a'; g.lineWidth = .35; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(q[0], q[1], b[0], b[1]); g.stroke(); ell(g, q[0], q[1] + 1.8, .45, .45, '#e8c35a'); }
    // 📿 v1303 boyun takıları: inci kolye, harf kolye, kalp madalyon, katmanlı zincir, gösterişli gerdanlık (arkadan yalnız ense zinciri)
    const T = L.T, NK = ['Pearl Necklace', 'Initial Necklace', 'Locket', 'Layered Chains', 'Statement Necklace'].filter(k => T.has(k));
    if (NK.length && V.back) { const a = V.tf(-2.4, -85.1), b = V.tf(2.4, -85.1), q = V.tf(0, -84.5); g.strokeStyle = NK[0] === 'Pearl Necklace' ? '#fbf8f0' : '#e8c35a'; g.lineWidth = .4; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(q[0], q[1], b[0], b[1]); g.stroke(); }
    else if (NK.length && !V.side) {
      const curve = (dy, w, col, lw) => { const a = V.tf(-w, -84.6), b = V.tf(w, -84.6), q = V.tf(0, dy); g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(q[0], q[1], b[0], b[1]); g.stroke(); return u => { const v = 1 - u; return [v * v * a[0] + 2 * u * v * q[0] + u * u * b[0], v * v * a[1] + 2 * u * v * q[1] + u * u * b[1]]; }; };
      if (T.has('Pearl Necklace')) { const at = curve(-81.4, 2.6, 'rgba(0,0,0,0)', .1); for (let i = 1; i < 14; i++) { const p = at(i / 14); ell(g, p[0], p[1], .42, .42, '#fbf8f0'); ell(g, p[0] - .12, p[1] - .12, .12, .12, '#ffffff'); } }
      if (T.has('Layered Chains')) { curve(-82.8, 2.4, '#e8c35a', .22); curve(-80.6, 2.5, '#e8c35a', .22); const at = curve(-77.6, 2.7, '#e8c35a', .22); const p = at(.5); ell(g, p[0], p[1] + .5, .4, .55, '#e8c35a'); }
      if (T.has('Initial Necklace')) { const p = curve(-80.2, 2.3, '#e8c35a', .24)(.5); g.fillStyle = '#e8c35a'; g.font = 'bold 2.2px serif'; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(L.ini || 'A', p[0], p[1] + .1); g.textAlign = 'start'; g.textBaseline = 'alphabetic'; }
      if (T.has('Locket')) { const p = curve(-78.6, 2.5, '#e8c35a', .24)(.5), k = 1, y = p[1] + 1.1; g.fillStyle = '#e8c35a'; g.beginPath(); g.moveTo(p[0], y + k); g.bezierCurveTo(p[0] - k * 1.4, y, p[0] - k * .7, y - k * 1.05, p[0], y - k * .35); g.bezierCurveTo(p[0] + k * .7, y - k * 1.05, p[0] + k * 1.4, y, p[0], y + k); g.fill(); ell(g, p[0] - .35, y - .3, .22, .16, '#fff8d0'); }
      if (T.has('Statement Necklace')) { const a = V.tf(-3.2, -84.4), b = V.tf(3.2, -84.4), q1 = V.tf(0, -78.4), q2 = V.tf(0, -82.6); g.fillStyle = '#e8c35a'; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(q1[0], q1[1], b[0], b[1]); g.quadraticCurveTo(q2[0], q2[1], a[0], a[1]); g.fill();
        for (const [u, c] of [[-1.6, '#e53935'], [0, '#1e88e5'], [1.6, '#e53935']]) { const p = V.tf(u, -82.3 - Math.abs(u) * .45); ell(g, p[0], p[1], .5, .5, c); ell(g, p[0] - .15, p[1] - .15, .15, .15, '#ffffff'); } }
    }
  }
  // 🦋 arkadaki aksesuarlar (gövdeden önce): kanat, pelerin, kuyruk
  function accBack(g, L, O, V) {
    // 💍 kuyruk (train): elbisenin arkasında yere yayılan kumaş; önden ayakların arkasında iki yana taşar, yandan geriye uzanır, arkadan izleyene doğru açılır
    const D = O.dress;
    if (D && D.train) { const hy = V.hem(D.h), ly = V.tf(0, -30)[1];
      const Q = V.side ? [V.tf(-6 - L.bp, -40), [-16 - L.bp, hy - 2], [-34 - L.bp, hy + .6], [-20, hy + 2.2], [2, hy + 1]] : V.back ? [[-(L.hw + 2), hy - 7], [L.hw + 2, hy - 7], [L.hw + 10, hy + 2.5], [0, hy + 4.5], [-(L.hw + 10), hy + 2.5]] : [[-(L.hw + 2), ly], [L.hw + 2, ly], [L.hw + 14, hy - .5], [0, hy + .6], [-(L.hw + 14), hy - .5]];
      g.beginPath(); cat(g, Q, true); g.closePath(); g.fillStyle = shade(D.c, -.05); g.fill(); g.save(); g.clip(); if (D.lace) texture(g, { lace: 1, c: D.c }, -60, ly - 10, 60, hy + 8); soft(g, 0, hy - 2, 16, 4, '#000000', .08); g.restore();
      if (L.an) { g.strokeStyle = shade(D.c, -.35); g.lineWidth = .35; g.beginPath(); cat(g, Q, true); g.closePath(); g.stroke(); } }
    for (const a of O.acc) {
      const [k, v] = a.split(':');
      if (k === 'wings') {
        const col = v === 'angel' ? '#fbfbfb' : v === 'fairy' ? 'rgba(200,240,255,.55)' : '#2a0f14', s0 = V.side ? [-1] : [-1, 1];
        for (const s of s0) { const r = V.tf(s * 2.5, -78), sp = V.side ? -1 : s;
          const W = v === 'bat' ? [r, [r[0] + sp * 9, r[1] - 12], [r[0] + sp * 16, r[1] - 8], [r[0] + sp * 13, r[1] - 3], [r[0] + sp * 15, r[1] + 2], [r[0] + sp * 10, r[1] + 1], [r[0] + sp * 9, r[1] + 7]]
            : [r, [r[0] + sp * 7, r[1] - 13], [r[0] + sp * 15, r[1] - 16], [r[0] + sp * 18, r[1] - 9], [r[0] + sp * 15, r[1] + 3], [r[0] + sp * 9, r[1] + 12], [r[0] + sp * 3, r[1] + 7]];
          g.beginPath(); cat(g, W, true); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = 'rgba(0,0,0,.15)'; g.lineWidth = .3; g.stroke();
          if (v === 'angel') { g.strokeStyle = 'rgba(0,0,0,.08)'; for (let j = 1; j < 5; j++) line(g, r[0] + sp * j * 3, r[1] - 10 + j, r[0] + sp * (j * 3 + 2), r[1] + 4 + j * 1.5); } }
      }
      if (k === 'cape') { const a = V.tf(V.side ? -3 : -L.sh, -83), b = V.tf(V.side ? 2 : L.sh, -83), hy = V.hem(-4); fillP(g, V.side ? [a, b, [b[0] - 4, hy], [a[0] - 12, hy]] : [a, b, [b[0] + 6, hy], [a[0] - 6, hy]], { red: '#c62828' }[v] || '#1a0508'); }
      // 💍 gelin duvağı: başın tepesinden kalçaya inen yarı saydam tül, kenarı dantel
      if (k === 'veil' && v === 'bridal') { const Q = (V.side ? [[1, -101], [-3, -101.5], [-11, -86], [-17 - L.bp, -58], [-15 - L.bp, -40], [-5, -44], [-4, -80]] : [[-6, -101.5], [6, -101.5], [L.sh + 3, -84], [L.hw + 5, -56], [L.hw + 6, -40], [-(L.hw + 6), -40], [-(L.hw + 5), -56], [-(L.sh + 3), -84]]).map(p => V.tf(p[0], p[1]));
        g.save(); g.globalAlpha = .42; g.beginPath(); cat(g, Q, true); g.closePath(); g.fillStyle = '#fdfcff'; g.fill(); g.globalAlpha = .7; g.strokeStyle = '#ffffff'; g.lineWidth = .5; g.setLineDash([.6, .4]); g.stroke(); g.setLineDash([]); g.restore(); }
      if (k === 'tail') {
        const base = V.side ? V.tf(-5.5 - L.bp, -53) : V.back ? V.tf(0, -52.5) : V.tf(L.hw * .6, -53), sp = V.side ? -1 : 1, col = { cat: '#1b1b1f', fox: '#e07a2f', wolf: '#5b5f66', devil: '#b71c1c', bunny: '#fafafa' }[v] || '#333';
        if (v === 'bunny') ell(g, base[0] + sp * 1.5, base[1] + 1, 2.2, 2.2, col);
        else { g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = v === 'fox' || v === 'wolf' ? 3.2 : 1; g.beginPath(); g.moveTo(base[0], base[1]); g.bezierCurveTo(base[0] + sp * 6, base[1] + 4, base[0] + sp * 11, base[1] + 14, base[0] + sp * 7, base[1] + 20); g.stroke(); g.lineCap = 'butt';
          if (v === 'fox') ell(g, base[0] + sp * 7, base[1] + 20, 1.6, 2, '#fafafa');
          if (v === 'devil') fillP(g, [[base[0] + sp * 7, base[1] + 18.5], [base[0] + sp * 9, base[1] + 21.5], [base[0] + sp * 5.5, base[1] + 22]], col); }
      }
    }
  }
  // 👒 başa takılanlar (baş ölçeğinde; önden / yandan): kulak, boynuz, hale, şapkalar, taç, peçe, maske, göz bandı
  function accHead(g, L, O, side, back) {
    const cy = -81, X = side ? 1 : 0;
    for (const a of O.acc) {
      const [k, v] = a.split(':');
      if (back && (k === 'mask' || k === 'patch')) continue;
      if (k === 'ears') {
        const col = { cat: '#1b1b1f', fox: '#e07a2f', wolf: '#5b5f66', dog: '#6d4c41', bunny: '#1b1b1f', sheep: '#f4f1ea', cow: '#ffffff', elf: L.skin }[v] || '#222', inner = v === 'elf' ? shade(L.skin, -.15) : '#f3a6b8';
        for (const s of side ? [1] : [-1, 1]) {
          const x0 = side ? 1 : s * 9;
          if (v === 'cat' || v === 'fox' || v === 'wolf') { fillP(g, [[x0 - 5, cy - 15], [x0 + s * 2, cy - 29], [x0 + 5, cy - 15.5]], col); fillP(g, [[x0 - 2.8, cy - 16.5], [x0 + s * 1.6, cy - 25], [x0 + 3, cy - 16.8]], inner); }
          else if (v === 'bunny') { ell(g, x0 * .6 + s * 1, cy - 30, 3, 11, col); ell(g, x0 * .6 + s * 1, cy - 29, 1.5, 8, inner); }
          else if (v === 'dog' || v === 'sheep' || v === 'cow') { g.save(); g.translate(side ? -4 : s * 16.5, cy - 8); g.rotate(s * (v === 'cow' ? 1.2 : .25)); ell(g, 0, 4, 3, 6.5, col); if (v === 'cow') ell(g, 0, 4, 1.6, 4, inner); g.restore(); }
          else if (v === 'elf' && !side) fillP(g, [[s * 15.5, cy - 2], [s * 23, cy - 9], [s * 16, cy + 5]], col);
        }
      }
      if (k === 'horns' || k === 'horn') {
        const col = v === 'ram' ? '#c8b28a' : v === 'cow' ? '#efe6d0' : k === 'horn' ? '#f0c95a' : '#8e0f1c';
        if (k === 'horn') { fillP(g, [[X * 6 - 2.2, cy - 17], [X * 6 + 3, cy - 37], [X * 6 + 2.2, cy - 17]], col); }
        else if (v === 'ram') for (const s of side ? [1] : [-1, 1]) { g.strokeStyle = col; g.lineWidth = 2.4; g.beginPath(); g.arc(side ? -2 : s * 13, cy - 9, 4, 0, Math.PI * 1.7); g.stroke(); }
        else for (const s of side ? [1] : [-1, 1]) fillP(g, [[(side ? 3 : s * 6) - 1.8, cy - 16.5], [(side ? 3 : s * 6) + s * (v === 'cow' ? 5 : 2), cy - (v === 'cow' ? 22 : 25)], [(side ? 3 : s * 6) + 1.8, cy - 16.8]], col);
      }
      // 🍓 Meisove meyve aksesuarları (baş ölçeğinde)
      if (k === 'fruit') {
        const sx = side ? -3 : -12.5, sy = cy - 10.5, leaf = (x, y, a, l = 3.2) => { g.save(); g.translate(x, y); g.rotate(a); ell(g, l * .5, 0, l * .55, l * .22, '#3fae4a'); g.strokeStyle = '#2a7a34'; g.lineWidth = .25; line(g, 0, 0, l, 0); g.restore(); };
        const slice = (x, y, rr, rim, flesh) => { ell(g, x, y, rr, rr, rim); ell(g, x, y, rr * .82, rr * .82, '#fffbe6'); ell(g, x, y, rr * .7, rr * .7, flesh); g.strokeStyle = '#fffbe6'; g.lineWidth = .3; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(g, x, y, x + Math.cos(a) * rr * .7, y + Math.sin(a) * rr * .7); } };
        if (v === 'lemon') { leaf(sx + 2.5, sy - 3.5, -.6); slice(sx, sy, 4.2, '#f2c400', '#fff176'); }
        else if (v === 'orange') { leaf(sx + 2.5, sy - 3.5, -.6); slice(sx, sy, 4.4, '#ff7a00', '#ffab40'); }
        else if (v === 'lime') { slice(sx + (side ? 0 : 25), sy + 2, 3.2, '#43a047', '#aee571'); }
        else if (v === 'strawberry') {
          // yeşil yaprak taç (çilek sapı) + yanda minik çilek toka
          for (let i = -3; i <= 3; i++) { const x = X * 3 + i * 3.4, y = cy - 17.5 + Math.abs(i) * 1.1; fillP(g, [[x - 1.6, y + 1.2], [x, y - 3.4 - (i % 2 ? 0 : 1)], [x + 1.6, y + 1.2]], i % 2 ? '#43a047' : '#2e7d32'); }
          g.fillStyle = '#e8283c'; g.beginPath(); g.moveTo(sx, sy + 4.5); g.bezierCurveTo(sx - 4.2, sy + 1, sx - 3.4, sy - 3, sx, sy - 2.4); g.bezierCurveTo(sx + 3.4, sy - 3, sx + 4.2, sy + 1, sx, sy + 4.5); g.fill();
          g.fillStyle = '#ffe082'; [[-1.4, -.6], [1.2, -.8], [0, .8], [-1.6, 1.6], [1.5, 1.4], [0, 2.8]].forEach(([dx, dy]) => ell(g, sx + dx, sy + dy, .3, .4, '#ffe082'));
          fillP(g, [[sx - 2.6, sy - 2.4], [sx, sy - 4.4], [sx + 2.6, sy - 2.4], [sx, sy - 1.6]], '#2e7d32');
        }
        else if (v === 'grape') {
          // asma tacı: iki yanda üzüm salkımı + yapraklar
          for (const s of side ? [-1] : [-1, 1]) { const gx = side ? -6 : s * 11, gy = cy - 15; leaf(gx - s * 2, gy - 2, s > 0 ? -2.6 : -.5, 4.2); leaf(gx + s * 3, gy - 1, s > 0 ? -.4 : -2.7, 3.6);
            [[0, 0], [-1.6, 1.4], [1.6, 1.4], [0, 2.8], [-1.6, 4.2], [1.6, 4.2], [0, 5.6], [0, 7]].forEach(([dx, dy]) => { ell(g, gx + dx, gy + 1 + dy, 1.05, 1.05, '#5b1f6e'); ell(g, gx + dx - .35, gy + .65 + dy, .3, .3, 'rgba(255,255,255,.45)'); }); }
          if (!side) { g.strokeStyle = '#3f7a2a'; g.lineWidth = .7; g.beginPath(); g.arc(0, cy - 4, 15.5, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
        }
        else if (v === 'ice') { g.strokeStyle = '#bfe9ff'; g.lineWidth = .7; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; line(g, sx - Math.cos(a) * 4, sy - Math.sin(a) * 4, sx + Math.cos(a) * 4, sy + Math.sin(a) * 4); }
          for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, x = sx + Math.cos(a) * 2.6, y = sy + Math.sin(a) * 2.6; line(g, x, y, x + Math.cos(a + .7) * 1.2, y + Math.sin(a + .7) * 1.2); line(g, x, y, x + Math.cos(a - .7) * 1.2, y + Math.sin(a - .7) * 1.2); } g.lineCap = 'butt'; ell(g, sx, sy, .9, .9, '#ffffff'); }
        else if (v === 'bee') {
          // arı antenleri (taç) + saçta bal damlası
          g.strokeStyle = '#1b1b1f'; g.lineWidth = .7; g.lineCap = 'round';
          for (const s of side ? [1] : [-1, 1]) { const x0 = side ? 2 : s * 4; g.beginPath(); g.moveTo(x0, cy - 17); g.quadraticCurveTo(x0 + s * 3, cy - 25, x0 + s * 6, cy - 27); g.stroke(); ell(g, x0 + s * 6, cy - 27, 1.4, 1.4, '#1b1b1f'); ell(g, x0 + s * 6, cy - 27, .7, .7, '#f2b632'); }
          g.lineCap = 'butt'; g.fillStyle = '#f2a20c'; g.beginPath(); g.moveTo(sx, sy - 2); g.quadraticCurveTo(sx + 1.6, sy + 1.6, sx, sy + 3); g.quadraticCurveTo(sx - 1.6, sy + 1.6, sx, sy - 2); g.fill(); ell(g, sx - .4, sy + .8, .35, .5, 'rgba(255,255,255,.6)');
        }
        else if (v === 'bubbles') { g.strokeStyle = 'rgba(255,248,220,.9)'; g.lineWidth = .4; [[-15, -14, 1.6], [-18, -6, 1.1], [15, -16, 1.3], [18, -8, 1.8], [-12, -22, .9], [13, -24, 1]].forEach(([x, y, rr]) => { if (side && x < 0) return; g.beginPath(); g.arc(x + X * 2, cy + y, rr, 0, Math.PI * 2); g.stroke(); ell(g, x + X * 2 - rr * .35, cy + y - rr * .35, rr * .25, rr * .25, '#ffffff'); }); }
      }
      if (k === 'halo') { g.strokeStyle = '#f7d774'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(X * 2, cy - 27, 10, 2.6, 0, 0, Math.PI * 2); g.stroke(); }
      if (k === 'crown') { fillP(g, [[-11 + X * 3, cy - 15], [-11 + X * 3, cy - 23], [-6 + X * 3, cy - 19], [X * 3, cy - 25], [6 + X * 3, cy - 19], [11 + X * 3, cy - 23], [11 + X * 3, cy - 15]], '#e2b53e'); ell(g, X * 3, cy - 20, 1.2, 1.2, '#c2185b'); }
      if (k === 'tiara') { g.strokeStyle = '#d7e3ea'; g.lineWidth = 1; g.beginPath(); g.arc(X * 3, cy - 6, 14, Math.PI * 1.25, Math.PI * 1.75); g.stroke(); ell(g, X * 3, cy - 20.5, 1.1, 1.4, '#80deea'); }
      if (k === 'band') { g.strokeStyle = v === 'lolita' ? '#141016' : '#fafafa'; g.lineWidth = 2.4; g.beginPath(); g.arc(X * 2, cy - 2, 16.5, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
        // 🎀 lolita başlığı: siyah bant, beyaz dantel kenar, yanda fiyonk
        if (v === 'lolita') { g.strokeStyle = '#f5f0f2'; g.lineWidth = .6; g.setLineDash([.5, .35]); g.beginPath(); g.arc(X * 2, cy - 2, 17.9, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); g.setLineDash([]);
          const bx = X * 2 + Math.cos(Math.PI * 1.78) * 16.5, by = cy - 2 + Math.sin(Math.PI * 1.78) * 16.5; ell(g, bx - 2.2, by, 2.4, 1.5, '#141016'); ell(g, bx + 2.2, by, 2.4, 1.5, '#141016'); ell(g, bx, by, .9, .9, '#c2185b'); } }
      if (k === 'hat') {
        const c = { witch: '#1b1420', police: '#1f2a44', captain: '#fafafa', nurse: '#fafafa', hostess: '#1a237e', cap: '#1a1a1a', sombrero: '#d9b36a', rain: '#fbc02d', santa: '#c62828' }[v] || '#333', x = X * 3;
        // 🎅 v1298 Noel şapkası: yana düşen kırmızı külah, beyaz kürk bant + ponpon
        if (v === 'santa') { g.fillStyle = c; g.beginPath(); g.moveTo(x - 14, cy - 15); g.quadraticCurveTo(x - 6, cy - 34, x + 6, cy - 33); g.quadraticCurveTo(x + 15, cy - 31, x + 17, cy - 20); g.lineTo(x + 14, cy - 15); g.closePath(); g.fill();
          ell(g, x + 17, cy - 19, 2.8, 2.8, '#fafafa'); g.fillStyle = '#fafafa'; if (g.roundRect) { g.beginPath(); g.roundRect(x - 15.5, cy - 17.5, 31, 4.6, 2.3); g.fill(); } else g.fillRect(x - 15.5, cy - 17.5, 31, 4.6); }
        else if (v === 'witch') { ell(g, x, cy - 15, 24, 4, c); fillP(g, [[x - 10, cy - 16], [x + 8, cy - 48], [x + 10, cy - 16]], c); g.fillStyle = '#6a1b9a'; g.fillRect(x - 10, cy - 19, 20, 2.4); }
        else if (v === 'sombrero') { ell(g, x, cy - 15, 30, 5.5, c); ell(g, x, cy - 22, 9, 8, shade(c, -.1)); g.fillStyle = '#c62828'; g.fillRect(x - 9, cy - 18.5, 18, 2); }
        else if (v === 'nurse') { fillP(g, [[x - 8, cy - 15], [x - 6, cy - 22], [x + 6, cy - 22], [x + 8, cy - 15]], c); g.fillStyle = '#e53935'; g.fillRect(x - .8, cy - 21, 1.6, 4.6); g.fillRect(x - 2.3, cy - 19.5, 4.6, 1.6); }
        else if (v === 'hostess') { ell(g, x + 4, cy - 17, 7, 3.4, c); }
        else { fillP(g, [[x - 14, cy - 13], [x - 12, cy - 22], [x, cy - 25], [x + 12, cy - 22], [x + 14, cy - 13]], c); ell(g, x + (side ? 9 : 0), cy - 12, side ? 9 : 15, 2.4, v === 'captain' ? '#111' : shade(c, -.2)); if (v === 'police' || v === 'captain') ell(g, x, cy - 18, 1.8, 1.8, '#e2b53e'); }
      }
      if (k === 'veil' && v === 'bridal') { g.strokeStyle = '#fafafa'; g.lineWidth = 1.3; g.beginPath(); g.arc(X * 2, cy - 1, 16.8, Math.PI * 1.3, Math.PI * 1.7); g.stroke(); for (let i = 0; i < 7; i++) { const a = Math.PI * (1.32 + i * .06); ell(g, X * 2 + Math.cos(a) * 16.8, cy - 1 + Math.sin(a) * 16.8, .7, .7, '#fffdf5'); } }
      else if (k === 'veil') { g.save(); g.fillStyle = '#111'; g.beginPath(); g.moveTo(-22, cy + 30); g.quadraticCurveTo(-22, cy - 26, X * 4, cy - 23); g.quadraticCurveTo(22, cy - 26, 22, cy + 30); g.closePath();
        if (!side) g.ellipse(0, cy + 1, 13.5, 16.5, 0, 0, Math.PI * 2, true); else g.ellipse(9, cy + 1, 9, 16.5, 0, 0, Math.PI * 2, true); g.fill('evenodd'); g.fillStyle = '#fafafa'; g.fillRect(side ? 2 : -13, cy - 15, side ? 12 : 26, 2.2); g.restore(); }
      if (k === 'mask') { g.save(); g.fillStyle = '#4a148c'; g.beginPath(); if (!side) { g.ellipse(0, cy + 1.4, 12, 4.2, 0, 0, Math.PI * 2); g.ellipse(-6.2, cy + 1.4, 3.2, 2, 0, 0, Math.PI * 2, true); g.ellipse(6.2, cy + 1.4, 3.2, 2, 0, 0, Math.PI * 2, true); } else { g.ellipse(11.5, cy + 1.6, 4.5, 3.6, 0, 0, Math.PI * 2); g.ellipse(12, cy + 1.6, 1.8, 1.4, 0, 0, Math.PI * 2, true); } g.fill('evenodd'); g.restore(); }
      if (k === 'patch') { ell(g, side ? 11.8 : -6.2, cy + 1.4, 3.4, 2.8, '#111'); g.strokeStyle = '#111'; g.lineWidth = .6; line(g, side ? 8 : -9.5, cy - .5, side ? -3 : 16, cy - 3); }
    }
  }
  // 🧍 önden gövde (duruş, el sallama, telefon, içme, dans, oturma)
  // 🦵 v1311 yumuşak geçiş: fn ayrı katmana (aynı dönüşümle) çizilir; a → b yönünde 0 → 1 saydamlıkla g'ye basılır.
  // path verilirse yalnız o yolun içi solar (dışı tam kalır) · box: katmanın kullanılan bölgesi (yerel noktalar)
  let FADE = null;
  function fadeIn(g, a, b, box, fn, path) {
    if (!g.getTransform || !g.canvas || typeof document === 'undefined') return fn(g);
    const T = g.getTransform(), cw = g.canvas.width, ch = g.canvas.height, Q = box.map(([x, y]) => [T.a * x + T.c * y + T.e, T.b * x + T.d * y + T.f]);
    const x0 = clamp(Math.floor(Math.min(...Q.map(q => q[0]))) - 2, 0, cw), y0 = clamp(Math.floor(Math.min(...Q.map(q => q[1]))) - 2, 0, ch), x1 = clamp(Math.ceil(Math.max(...Q.map(q => q[0]))) + 2, 0, cw), y1 = clamp(Math.ceil(Math.max(...Q.map(q => q[1]))) + 2, 0, ch);
    if (x1 <= x0 || y1 <= y0) return;
    FADE = FADE || document.createElement('canvas'); if (FADE.width < cw || FADE.height < ch) { FADE.width = Math.max(FADE.width, cw); FADE.height = Math.max(FADE.height, ch); }
    const f = FADE.getContext('2d'); f.setTransform(1, 0, 0, 1, 0, 0); f.clearRect(x0, y0, x1 - x0, y1 - y0);
    f.save(); f.beginPath(); f.rect(x0, y0, x1 - x0, y1 - y0); f.clip(); f.setTransform(T); fn(f);
    const gr = f.createLinearGradient(a[0], a[1], b[0], b[1]);
    if (path) { gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); f.globalCompositeOperation = 'destination-out'; f.fillStyle = gr; path(f); f.fill(); }
    else { gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, '#000'); f.globalCompositeOperation = 'destination-in'; f.fillStyle = gr; f.fillRect(-1e4, -1e4, 2e4, 2e4); }
    f.restore(); f.globalCompositeOperation = 'source-over';
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(FADE, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0); g.restore();
  }
  function drawFront(g, L, M, t, prop, E) {
    const S = L.S, O = L.O, sx = L.sh - 1.7, kneel = M.kneel > .5, floor = M.floor > .5, squat = M.squat > .5, legup = M.legup > .5, back = M.back > .5, sit = M.sit > .5 || floor || squat, Dsit = M.sit > .5 ? 21 : 0, l1 = 22.3 * L.legL, l2 = 23.2 * L.legL;
    // diz çökme: dizler yerde, baldırlar geride (önden görünmez) · bağdaş: kalça yerde, dizler yana açık, ayaklar önde çapraz
    const up = kneel ? 47 - l1 : floor ? 43 : squat ? 25.5 : (sit ? 0 : -(l1 + l2 - 45.5)) + M.drop + Dsit;
    // ↪️ yan dönük gövde (turn): gövde yatayda daralır, baş tam genişlikte kalır
    const kx = 1 - Math.min(1, Math.abs(M.turn || 0)) * .2; g.save(); g.scale(kx, 1);
    // gövde noktası → dünya: kalça kayar / eğilir, göğüs ters eğilir, nefesle göğüs kalkar; bow: üst gövde öne eğilir (önden kısalır, iner)
    // fore: gövde kameraya doğru eğilir — kalça üstü dikeyde kısalır, göğüs / omuz genişler, baş büyür (yaklaşır)
    const fo = M.fore || 0, hs = (1 + fo * .2) * (L.an ? AHS : 1) * HB;
    const tf0 = (x0, y0) => {
      const f = fo ? 1 - ss((y0 + 52) / 6) : 0, x = x0 * (1 + fo * .16 * f), y = y0 - (y0 + 49.5) * fo * f;
      const wP = ss((y0 + 64) / 8), wC = 1 - ss((y0 + 76) / 7);
      return [x + M.shift * wP - M.shift * .35 * wC, y + up - (x / L.hw) * M.hipLift * wP + (x / L.sh) * M.shLift * wC - M.breath * (1 - wP) * .5 + (M.bow || 0) * (1 - ss((y0 + 58) / 9))];
    };
    // 🦴 omurga (M.bend, radyan, + sağa): bel üstü bel noktası çevresinde döner; açı kalçadan göğse yumuşak artar (tek gövde yolu → dikiş yok), omuz / kol / boyun / baş izler
    const bd = M.bend || 0, Pv = tf0(0, -58), tf = !bd ? tf0 : (x0, y0) => {
      const p = tf0(x0, y0), a = bd * (1 - ss((y0 + 70) / 14)), c = Math.cos(a), s = Math.sin(a), dx = p[0] - Pv[0], dy = p[1] - Pv[1];
      return [Pv[0] + dx * c - dy * s, Pv[1] + dx * s + dy * c];
    };
    // öne eğilince baş göğsün önüne iner (boyun görünmez)
    // 🦴 boyun eklemi (M.neck, radyan): boyun tabanında döner → baş ucu (N) yana kayar, baş da aynı açıyla döner (M.tilt baş eklemi)
    const nkA = M.neck || 0, N = tf(0, -86.9); N[1] += fo * 11;
    if (nkA) { const B0 = tf(0, -84.4), dx = N[0] - B0[0], dy = N[1] - B0[1], c = Math.cos(nkA), s = Math.sin(nkA); N[0] = B0[0] + dx * c - dy * s; N[1] = B0[1] + dx * s + dy * c; }
    const headT = () => { g.translate(N[0], N[1]); g.rotate(M.tilt + bd + nkA); g.scale(.39 * hs / kx * (L.an ? AHX : HX), .39 * hs); g.translate(0, 63.4); };
    // 🦵 bacaklar: kalça eklemi → diz (öne bükülür, önden kısalır) → ayak bileği
    const H = [-1, 1].map(sd => tf(sd * L.hw * .46, -49.5)), A = kneel ? H.map((h, i) => [h[0] + (i ? 1 : -1) * 1, -1.8]) : floor ? H.map((h, i) => [(i ? -1 : 1) * 2.4, h[1] + 3.4]) : squat ? H.map((h, i) => [h[0] + (i ? 1 : -1) * 1.6, -4]) : legup ? [M.feet[0], [H[1][0] + 1.2, H[1][1] + 22]] : M.feet;
    const K = [0, 1].map(i => {
      const sd = i ? 1 : -1, h = H[i], a = A[i];
      if (kneel) return [h[0] + sd * .6, -2.8];
      if (floor) return [h[0] + sd * 10, h[1] - 2.2];
      // çömelme: dizler yana ve öne açık, baldırlar dik · bacak kaldırma: sağ diz yana-yukarı, ayak diğer dizin hizasında
      if (squat) return [h[0] + sd * 7.2, h[1] + 5.5];
      if (legup && i === 1) return [h[0] + 7, h[1] + 12.5];
      // oturma: uyluk kameraya doğru (kısalır), dizler birbirine yakın ve kalçanın biraz altında öne çıkar
      if (M.sit > .5) return [h[0] - sd * .6, h[1] + 3.4];
      if (sit) return [h[0] + sd * 1.2, h[1] + 1.6];
      // 🦴 bacak IK: diz kalça → ayak bileği doğrusundan, bükülme miktarı (z) kadar M.kd yönüne çıkar (diz kameraya bükülür, önden yana izdüşümü: + dışa, − içe / X bacak); bacak eğikse dik doğrultu kullanılır
      const d = Math.hypot(a[0] - h[0], a[1] - h[1]), tt = l1 / (l1 + l2), k0 = lerp2(h, a, tt), z = Math.sqrt(Math.max(0, l1 * l1 - (d * tt) ** 2)), u = unit(a[0] - h[0], a[1] - h[1]), kd = M.kd ? M.kd[i] : .16;
      return [k0[0] + u[1] * sd * z * kd, k0[1] - u[0] * sd * z * kd];
    });
    const legP = (i, w) => { const sd = i ? 1 : -1, h = H[i], k = K[i], a = A[i], c = lerp2(k, a, .3);
      return [[h[0], h[1], L.th * w], [...lerp2(h, k, .42), L.th * .83 * w], [...lerp2(h, k, .86), L.kn * 1.12 * w], [k[0], k[1], L.kn * w], [c[0] + sd * .35, c[1], L.cf * w], [...lerp2(k, a, .72), L.cf * .7 * w], [a[0], a[1], L.ak * w]]; };
    // lean: öne eğilme 0–1 (bow / fore) → torsoShade göğüs gölgesi
    const V = { side: false, back, tf, leg: legP, cl: { lag: M.lag || 0, flow: M.flow || 0 }, lean: clamp((M.bow || 0) / 7 + (M.fore || 0) * 1.5, 0, 1), thighIdx: 1, kneeIdx: 3, legLine: i => K[i], hem: h => Math.min(h + up, sit ? K[0][1] + 1.5 : 1e9),
      // çömelmede etek dizler arasında gergin: kenarlar dizlere, orta hafif sarkık (oturuyor gibi görünmesin)
      skirt: (h, fl) => { if (squat) { const hy = Math.min(h + up, K[0][1] + 2), mid = Math.min(h + up, H[0][1] + 6.5); return [tf(-L.ww - .3, -62.5), tf(-L.hw - .5, -51), [K[0][0] - 1.6, hy], [M.shift * .6, mid], [K[1][0] + 1.6, hy], tf(L.hw + .5, -51), tf(L.ww + .3, -62.5)]; }
        // etek ucu kalçayla eğilir (kalkan kalça tarafı yukarı), adımda / nefeste hafif salınır
        // 🪑 v1315 sandalyede uzun etek: dizlerin üstünden geçer, baldırların önünden bileğe dökülür (diz boyuna kısalıyordu)
        // ayakta baldır ortasının altına inen etek (h > -12); boyu dizden aşağı ayakta olduğu kadar
        if (M.sit > .5 && h > -12) { const hy2 = Math.min(K[0][1] + h + l2, -5.5), kx = L.kn * .75 + 1.1, cx = L.cf * .55 + 1.3 + Math.max(0, fl) * .35;
          return [tf(-L.ww - .3, -62.5), tf(-L.hw - .5, -51), [K[0][0] - kx, K[0][1] + .4], [K[0][0] - cx, hy2], [(K[0][0] + K[1][0]) / 2, hy2 + .6], [K[1][0] + cx, hy2], [K[1][0] + kx, K[1][1] + .4], tf(L.hw + .5, -51), tf(L.ww + .3, -62.5)]; }
        // 👗 v1315 kumaş: etek ucu kalçayı geriden izler (M.lag), hareket ederken biraz açılır (M.flow)
        const lg = (M.lag || 0) * .55, fw = (M.flow || 0) * (.6 + Math.max(0, fl) * .25);
        const hy = Math.min(h + up, sit ? K[0][1] + 1.5 : 1e9), sh = M.shift * .6 + (sit ? 0 : lg), W = L.hw + 1.6 + fl + (sit ? 0 : fw), sw = sit ? 0 : Math.sin(t * 1.7) * .35 + M.shift * .3, tl = sit ? 0 : M.hipLift * .45 + lg * .12;
        return [tf(-L.ww - .3, -62.5), tf(-L.hw - .5, -51), [-W + sh + sw, hy + tl], [sh + sw * .6, hy + 1 - fw * .3], [W + sh + sw, hy - tl], tf(L.hw + .5, -51), tf(L.ww + .3, -62.5)]; } };
    if (Dsit) { g.fillStyle = '#5e4c40'; g.fillRect(-9.5, -54, 19, 27); g.fillStyle = '#6d5a4c'; g.fillRect(-11, -27.5, 22, 3.2); g.fillRect(-10, -24.3, 2.2, 24.3); g.fillRect(7.8, -24.3, 2.2, 24.3); }
    if (!back) accBack(g, L, O, V);
    if (!back) { g.save(); headT(); hairBack(g, L, -81, 16 * ((L.face || {}).cw || 1), M.hairSw); g.restore(); }
    // ✋ kollar (IK): eller arkadaysa (behind) gövdeden önce çizilir
    // 🦴 köprücük eklemi: el omuz hizasının üstüne çıktıkça omuz kalkar ve boyuna yaklaşır (nefeste hafif kalkar); el hedefi nominal omuza göre kalır
    const Sj0 = [-1, 1].map(sd => tf(sd * sx, -82)), Sj = Sj0.map((p, i) => { const r = ss((4 - M.hands[i][1]) / 26) * 1.5 + (M.breath || 0) * .12; return [p[0] - (i ? 1 : -1) * r * .35, p[1] - r]; });
    const arms = [0, 1].map(i => { const T = [Sj0[i][0] + M.hands[i][0], Sj0[i][1] + M.hands[i][1]], r = ik(Sj[i], T, ARM[0], ARM[1], M.elb[i]); return [Sj[i], r.E, r.W]; });
    const behind = M.behind > .5;
    if (behind) [0, 1].forEach(i => armDraw(g, L, arms[i][0], arms[i][1], arms[i][2], shade(L.skin, -.08), O.sl, -.08));
    // 🎌 iç uyluk cel gölgesi (kasığa doğru genişler) + diz kapağı altı kısa çizgi
    const legCel = (g, P, sd, o = 0) => {
      if (!L.an || LOD || sit) return; const k = P[3 + o];
      const fr = [...Array(o).fill(0), .4, .3, .17, .06], IN = P.slice(0, 4 + o).map(p => [p[0] - sd * p[2] * .5, p[1]]), MID = P.slice(0, 4 + o).map((p, j) => [p[0] - sd * p[2] * (.5 - fr[j]), p[1]]).reverse();
      g.save(); g.beginPath(); cat(g, limbPts(P), true); g.closePath(); g.clip();
      g.fillStyle = 'rgba(90,30,60,.13)'; g.beginPath(); cat(g, [...IN, ...MID], true); g.closePath(); g.fill(); g.restore();
      if (!back) { g.strokeStyle = 'rgba(90,30,60,.32)'; g.lineWidth = .26; g.beginPath(); g.ellipse(k[0], k[1] - .2, L.kn * .3, L.kn * .36, 0, Math.PI * .2, Math.PI * .8); g.stroke(); }
    };
    // 🦵 bacak: diz kapağı ışığı + altı gölgesi, iç diz çukuru, ayak bileği kemiği (kıyafet örter), sonra hacim gölgesi
    [0, 1].forEach(i => {
      const P = legP(i, 1), sd = i ? 1 : -1, k = P[3], a = P[6], D = '#3a1a10';
      limb2(g, P, 3, L.skin, (L.an ? kInk(L) : 'rgba(60,30,20,.1)'), L.an ? .45 : .3);
      if (back) soft(g, k[0], k[1] + .4, L.kn * .45, .6, D, .14); else soft(g, k[0] - .2, k[1] - 1.2, L.kn * .45, L.kn * .55, '#ffffff', .1);
      // 🎐 kyo: diz kapağında ve topukta allık (kıyafet örter)
      if (L.kyo && !LOD) { if (!back) soft(g, k[0], k[1] - .3, L.kn * .6, L.kn * .5, KYO_BL, .15); else soft(g, a[0], a[1] + 1.6, 1.2, .9, KYO_BL, .14);
        // 🎐 kyo (önden): kaval kemiği boyunca ince uzun parlama (ışık solda), ayakta diz kapağı alt yayı, ayak bileği altında yumuşak çukur
        if (!back) { const u = unit(a[0] - k[0], a[1] - k[1]), nx = u[1] > 0 ? -u[1] : u[1], ny = u[1] > 0 ? u[0] : -u[0], o = L.kn * .32, A = lerp2(k, a, .22), B = lerp2(k, a, .72);
          g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = .35; g.lineCap = 'round'; line(g, A[0] + nx * o, A[1] + ny * o, B[0] + nx * o * .7, B[1] + ny * o * .7);
          if (M.sit <= .5) { g.strokeStyle = alpha(kInk(L), .35); g.lineWidth = .22; g.beginPath(); g.moveTo(k[0] - L.kn * .3, k[1] + .5); g.quadraticCurveTo(k[0], k[1] + 1.2, k[0] + L.kn * .3, k[1] + .5); g.stroke(); }
          g.lineCap = 'butt'; soft(g, a[0] + sd * .6, a[1] + .5, .7, .5, KYO_SH, .12); }
        // 🔬 det (önden, ayakta): diz kapağı üst yayı + iç diz kası (damla), ayak bileği kemiği ışık / gölge
        if (L.det && !back && M.sit <= .5) { g.strokeStyle = alpha(kInk(L), .22); g.lineWidth = .18; g.lineCap = 'round';
          g.beginPath(); g.moveTo(k[0] - L.kn * .28, k[1] - 1.1); g.quadraticCurveTo(k[0], k[1] - 1.8, k[0] + L.kn * .28, k[1] - 1.1); g.stroke();
          g.beginPath(); g.moveTo(k[0] - sd * L.kn * .45, k[1] - 4.2); g.quadraticCurveTo(k[0] - sd * L.kn * .75, k[1] - 1.8, k[0] - sd * L.kn * .4, k[1] - .6); g.stroke();
          g.lineCap = 'butt'; for (const s of [-1, 1]) soft(g, a[0] + s * .75, a[1] - .2, .4, .45, s === sd ? KYO_SH : '#ffffff', .16); } }
      // 🪑 oturunca: diz kapağı öne çıkar (ışık), altında baldıra düşen gölge, uyluk üstü ışıklı
      if (M.sit > .5 && !back) { soft(g, k[0], k[1] - .6, L.kn * .7, L.kn * .6, '#ffffff', .2); soft(g, k[0], k[1] + L.kn * .75, L.cf * .55, 1.4, D, .1); }
      soft(g, k[0] - sd * L.kn * .4, k[1] - .3, .7, 2.2, D, .06);
      const t = P[1]; soft(g, t[0] - sd * L.th * .32, t[1] + 2, L.th * .16, 5, D, .12);
      soft(g, a[0] - sd * .9, a[1] - .4, .55, .6, '#ffffff', .16);
      wearLeg(g, L, O, V, i, 0); limbShade(g, P, .9, L.an); legCel(g, P, sd);
    });
    if (S.boots && !kneel) [0, 1].forEach(i => blob(g, limbPts(legP(i, 1.14).slice(4)), '#151018'));
    // 👟 ayak (önden): topuklu daha ince, yalınayak ten rengi; diz çökünce ayaklar geride
    // 🦶 ayak bileği: ayak baldır doğrultusunu yarı izler (M.fr ek dönüş); yerden kalkınca / M.fp ile parmak ucu uzanır (önden uzar, daralır)
    if (!kneel) [0, 1].forEach(i => { const a = A[i], k = K[i], fp = Math.max((M.fp || [])[i] || 0, ss((-5.5 - a[1]) / 5)), fr = (floor ? 0 : clamp(-Math.atan2(a[0] - k[0], a[1] - k[1]) * .55, -.3, .3)) + ((M.fr || [])[i] || 0);
      g.save(); g.translate(a[0], a[1]); g.rotate(fr); g.scale(1 - fp * .15, 1 + fp * .55); g.translate(-a[0], -a[1]);
      (back ? footBack : footFront)(g, a, i ? 1 : -1, S.shoe === 'skin' ? shade(L.skin, -.04) : S.shoe || L.top, S, L); g.restore(); });
    // 👕 gövde: omuz → göğüs kafesi → bel → kalça (en geniş) → kasık; ten, üstüne kıyafet katmanları
    // büyük göğüs göğüs kafesinin yanından taşar (siluet genişler)
    // göğüs siluetten taşar ama omuz hizasını geçmez (büyükte kolların dışına çıkıyordu)
    const bu = bustOf(L), bx = back ? L.ww + 2.1 : Math.max(L.ww + 2.1, Math.min(bu.x + bu.r * .95, L.sh + .2));
    const C = [[-L.nk, -84.6], [-(L.nk + 3.2), -83.9], [-(L.sh - .9), -82.6], [-(L.sh - .5), -80.6], [-Math.max(L.sh - 1.4, bx - .3), -77.8], [-bx, L.br && !back ? Math.max(-76.6, bu.y) : -73.5], [-(L.ww + 1), -68.5], [-L.ww, -62.5],
      [-(L.ww + L.hw) / 2 - .5, -56.5], [-L.hw, -50.5],
      // 🪑 v1312 sandalyede: kalçanın dış hattı öne gelen uyluğun yanından dize doğru içeri kıvrılır (düz alt kenar etek ucu gibiydi)
      ...(M.sit > .5 ? [[-(L.hw - 1.1), -47.6], [-(L.hw * .46 + L.kn * .45), -45.4], [-L.hw * .3, -44.9]] : [[-(L.hw - .15), -47], [-L.hw * .5, -45]]), [0, -44.8]];
    const TP = [...C, ...C.slice(0, -1).reverse().map(([x, y]) => [-x, y])].map(p => tf(p[0], p[1]));
    const tg = g.createLinearGradient(-L.hw, 0, L.hw, 0); tg.addColorStop(0, shade(L.skin, .08)); tg.addColorStop(.5, L.skin); tg.addColorStop(1, shade(L.skin, -.14));
    g.beginPath(); cat(g, TP, true); g.closePath(); g.fillStyle = tg; g.fill();
    g.save(); g.beginPath(); cat(g, TP, true); g.closePath(); g.clip();
    // 🦵 v1311 kalça → uyluk: uyluk üstleri gövdenin alt kenarına doğru solarak karışır (sert kasık hattı çıplakta etek ucu gibi görünüyordu); kasık / kalça kıvrımı çizgileri üstte kalır
    // uyluk gövdenin içine doğru uzatılır (yuvarlak üst ucu ve gölge şeritlerinin başı saydam bölgede kalır)
    const X = L.hw + 7, hipBox = [tf(-X, -60), tf(X, -60), tf(X, -38), tf(-X, -38)], ax0 = tf(0, -49.5), ax1 = tf(0, -56.5), hipLegs = f => [0, 1].forEach(i => { const P = legP(i, 1), Pu = [[P[0][0] + ax1[0] - ax0[0], P[0][1] + ax1[1] - ax0[1], P[0][2]], ...P];
      limb2(f, Pu, 4, L.skin); wearLeg(f, L, O, V, i, 0); limbShade(f, Pu, .9, L.an); legCel(f, Pu, i ? 1 : -1, 1); });
    // oturma / çömelme / bağdaşta uyluk yatay (gövdenin altına girmez) → geçiş yok
    if (!sit) fadeIn(g, tf(0, back ? -52 : -53.5), tf(0, back ? -46.5 : -47.5), hipBox, hipLegs);
    // 🪑 v1312 oturma / çömelme / bağdaş: uyluk kökü gövdenin üstüne uyluk doğrultusunda solarak biner; gövdenin alt kenarı etek ucu gibi kalmaz
    // sandalyede uyluk kameraya gelir (kısa, aşağı); çömelme / bağdaşta yana açılır → kök kalça ekleminden sonra belirir
    // çıplakta gövde gölgelerinin de üstüne (sonra) çizilir; yalnız külotta külot üstte kalsın diye önce
    const panOnly = O.pan && O.pan.k !== 'none' && !O.bot && !O.dress;
    const sitLegs = () => [0, 1].forEach(i => { const P = legP(i, 1), h = P[0], k = K[i], u = unit(k[0] - h[0], k[1] - h[1]), ch = M.sit > .5, Pu = [[h[0] - u[0] * (ch ? 7 : 4), h[1] - u[1] * (ch ? 7 : 4), h[2]], ...P], s0 = ch ? -4 : .5, s1 = ch ? 1.5 : 4.5;
      fadeIn(g, [h[0] + u[0] * s0, h[1] + u[1] * s0], [h[0] + u[0] * s1, h[1] + u[1] * s1], hipBox, f => { limb2(f, Pu, 4, L.skin);
        if (ch && !back) soft(f, k[0], k[1] - .6, L.kn * .7, L.kn * .6, '#ffffff', .2); wearLeg(f, L, O, V, i, 0); limbShade(f, Pu, .9, L.an); }); });
    if (sit && panOnly) sitLegs();
    torsoSkin(g, L, V);
    wearTorso(g, L, O, V);
    torsoShade(g, L, V);
    // çıplak kalçada gövde gölgelerinin alt kenarı kasıkta sert bitmesin: bacaklar en altta bir kez daha solarak biner
    // 🪑 v1312 oturma / çömelme / bağdaş: uyluk kökü gövdenin (gölgeleri dahil) üstüne uyluk doğrultusunda solarak biner; gövdenin alt kenarı etek ucu gibi kalmaz
    // sandalyede uyluk kameraya gelir (kısa, aşağı); çömelme / bağdaşta yana açılır → kök kalça ekleminden sonra belirir
    if (sit && !panOnly) sitLegs();
    if (!sit && !back && !(O.pan && O.pan.k !== 'none') && !O.bot && !O.dress) fadeIn(g, tf(0, -48), tf(0, -45.6), hipBox, hipLegs);
    g.restore();
    // kontür yalnız yanlarda: kalçanın altındaki kasık yayı çizilmez (bacakların üstünde bez gibi bir hat bırakıyordu)
    if (L.an) { g.strokeStyle = 'rgba(70,25,45,.45)'; g.lineWidth = .45; for (const S of [TP.slice(0, M.sit > .5 ? 12 : 10), TP.slice(M.sit > .5 ? -12 : -10)]) { g.beginPath(); cat(g, S, false); g.stroke(); } }
    // 🤰 karın: en üstteki katın renginde (crop / açık belde ten)
    if (L.preg && !back) { const p = tf(0, -57.5), D = O.dress, T = O.top, c = D && D.k !== 'harness' ? (D.k === 'coat' ? D.under : D.c) : T && T.ln !== 'crop' ? T.c : O.bot && O.bot.hi ? O.bot.c : L.skin;
      ell(g, p[0], p[1], L.ww + 2.4, 6.6, c); soft(g, p[0] - 2, p[1] - 2, 4, 3, '#ffffff', .15); }
    wearOver(g, L, O, V);
    wearSkirt(g, L, O, V);
    // 🔙 arkadan kanat / pelerin / kuyruk sırtın üstünde
    if (back) accBack(g, L, O, V);
    // ✋ kollar (IK): içen / telefona bakan / yüze dokunan kol yüzün önünde çizilir
    const arm = i => {
      const [Sa, E, W] = arms[i]; armDraw(g, L, Sa, E, W, L.skin, O.sl, 0, (M.hg || [])[i], (M.wr || [])[i] || 0); if (O.acc.includes('pompom')) pompom(g, W, O.dress ? O.dress.c : (O.top || {}).c || L.top);
      if (i === 0 && L.T.has('Tattoo') && O.sl.k !== 'long') { g.strokeStyle = '#2d3a5a'; g.lineWidth = .4; const m = lerp2(E, W, .5); g.beginPath(); g.arc(m[0], m[1], .8, 0, Math.PI * 1.5); g.stroke(); }
      if (i === 0 && (L.T.has('Bracelet') || L.T.has('Watch'))) { const m = lerp2(E, W, .9); ell(g, m[0], m[1], 1.5, .6, L.T.has('Watch') ? '#333' : '#e8c35a'); }
      if (i === 1 && prop === 'phone') { g.save(); g.translate(W[0], W[1] - 2.6); g.fillStyle = '#222'; g.fillRect(-1.6, -2.8, 3.2, 5.6); g.fillStyle = Math.sin(t * 5) > .6 ? '#a8e4ff' : '#7fd3ff'; g.fillRect(-1.2, -2.4, 2.4, 4.6); g.restore(); }
      if (i === 1 && prop === 'mirror') { g.save(); g.translate(W[0] - .4, W[1] - 4); g.rotate(.06); g.fillStyle = '#f48fb1'; g.fillRect(-2.5, -4.3, 5, 8.6); g.fillStyle = '#1d1d22'; g.fillRect(-1.9, -3.7, 2.4, 2.4); ell(g, -1.2, -3, .5, .5, '#555'); ell(g, -.2, -2, .5, .5, '#555'); ell(g, -1.2, -2, .5, .5, '#555'); g.restore(); }
      if (i === 1 && (prop === 'selfie' || prop === 'selfiehigh')) { g.save(); g.translate(W[0], W[1] - 2.4); g.rotate(-.15); g.fillStyle = '#1d1d22'; g.fillRect(-1.7, -3, 3.4, 6); ell(g, -.8, -2.1, .45, .45, '#555'); g.restore(); }
      if (i === 1 && prop === 'drink') { g.save(); g.translate(W[0], W[1] - 3.2); g.rotate(-M.sip * .5); g.fillStyle = '#fff'; g.fillRect(-1.8, -2.6, 3.6, 4.8); g.fillStyle = '#c86b3c'; g.fillRect(-1.3, -1.6 + M.sip, 2.6, 1.6 - M.sip * .8); g.restore(); }
    };
    const front = !behind && ['drink', 'phone', 'chin', 'kiss', 'selfie', 'blow', 'peace', 'laugh', 'think', 'tease', 'mirror', 'table'].includes(prop);
    SEAM = TP; ARMP = TP;
    if (!behind) { arm(0); if (!front) arm(1); }
    // 🫶 parmaklarla kalp: iki elin arasında
    if (prop === 'heart' && !behind) { const c = lerp2(arms[0][2], arms[1][2], .5), x = c[0], y = c[1] - 2.6; g.strokeStyle = L.skin; g.lineWidth = 1.3; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y + 2.4); g.bezierCurveTo(x - 3.4, y - .2, x - 2.2, y - 3.2, x, y - 1.4); g.bezierCurveTo(x + 2.2, y - 3.2, x + 3.4, y - .2, x, y + 2.4); g.stroke(); g.lineCap = 'butt';
      soft(g, x, y, 2, 1.6, '#ff5f8f', .45); }
    // 🙂 boyun (balıkçı yakada kumaş), tasma / kolye, baş, başa takılanlar
    const hi = (O.dress || O.top || {}).nk === 'high' || (O.dress && (O.dress.k === 'cat' || O.dress.k === 'wrap')), nc = hi ? (O.dress || O.top).c : L.skin;
    const nb = [tf(-L.nk - .2, -84), tf(L.nk + .2, -84)];
    // boyun: yanları içbükey, tabanda omuza hafifçe açılır; ten gövdeyle aynı ışık geçişinde (birleşim yerinde dikiş olmasın)
    { const nk = L.an ? L.nk * .8 : L.nk, fl = [tf(-nk - 1.2, -84.1), tf(nk + 1.2, -84.1)], tp = [[N[0] - nk * .9, N[1] - 1.6], [N[0] + nk * .9, N[1] - 1.6]], my = (nb[0][1] + N[1]) / 2;
      g.fillStyle = hi ? nc : tg; g.beginPath(); g.moveTo(...fl[0]); g.quadraticCurveTo(N[0] - nk * .93, my + .8, ...tp[0]); g.lineTo(...tp[1]); g.quadraticCurveTo(N[0] + nk * .93, my + .8, ...fl[1]); g.closePath(); g.fill();
      // 🎌 çene altı gölgesi boyun hattıyla kırpılır
      if (L.an && !hi) { g.save(); g.beginPath(); g.moveTo(...fl[0]); g.quadraticCurveTo(N[0] - nk * .93, my + .8, ...tp[0]); g.lineTo(...tp[1]); g.quadraticCurveTo(N[0] + nk * .93, my + .8, ...fl[1]); g.closePath(); g.clip(); g.fillStyle = L.kyo && /^#[0-9a-f]{6}$/i.test(L.skin) ? mix(mix(L.skin, '#000000', .1), KYO_SH, .14) : shade(L.skin, -.12); g.beginPath();
        // 🎐 v1335 kyo: stüdyo cel — çene gölgesi sert kenarlı, ışığın karşısında (sağ) daha uzun inen kavis
        if (L.kyo) { g.moveTo(N[0] - nk * 1.4, N[1] - 2.4); g.lineTo(N[0] + nk * 1.4, N[1] - 2.4); g.lineTo(N[0] + nk * 1.4, N[1] + 1.5); g.quadraticCurveTo(N[0] + nk * .1, N[1] + 2, N[0] - nk * 1.4, N[1] + .2); g.closePath(); }
        else g.ellipse(N[0] + .2, N[1] - .4, nk * 1.2, 2, 0, 0, Math.PI * 2);
        g.fill();
        // 🎐 kyo: ışık yanında (sol) boyun parlaması, tabanda köprücük çukuru
        if (L.kyo && !LOD) { soft(g, N[0] - nk * .5, my, nk * .22, 2.2, '#ffffff', .14); soft(g, (fl[0][0] + fl[1][0]) / 2, fl[0][1] - .5, .9, .6, KYO_SH, .18); }
        g.restore(); }
      if (L.an && !hi) { g.strokeStyle = kInk(L); g.lineWidth = .35; g.beginPath(); g.moveTo(...fl[0]); g.quadraticCurveTo(N[0] - nk * .93, my + .8, ...tp[0]); g.moveTo(...tp[1]); g.quadraticCurveTo(N[0] + nk * .93, my + .8, ...fl[1]); g.stroke(); } }
    if (!L.kyo || hi) soft(g, N[0] + .3, N[1] + .5, L.nk * 1.15, 1.3, '#2a1410', .35);
    // boyun: yan gölge (ışık soldan) + boyun kası çizgileri
    if (!hi) soft(g, N[0] + L.nk * .7, N[1] + 2, L.nk * .35, 2, '#2a1410', .12);
    wearNeck(g, L, O, V);
    if (back) {
      // 🔙 arkadan: saç sırta dökülür; M.look (±1) → omzunun üstünden profil baş, yoksa başın arkası (saç)
      // omuz üstü bakışta saç kütlesi bakışın tersine kayar (yüzün önüne taşmasın)
      g.save(); headT(); if (M.look) g.translate(-(M.look < 0 ? -1 : 1) * 4.5, 0); hairBack(g, L, -81, 16 * ((L.face || {}).cw || 1), M.hairSw, true); g.restore();
      if (M.look) { g.save(); g.translate(N[0], N[1]); g.rotate(M.tilt + bd + nkA); g.scale(.39 * hs * HXS * (M.look < 0 ? -1 : 1) / kx, .39 * hs); g.translate(0, 63.4); headSide(g, L, t, M.eye, !!((E || M.E || {}).sm > .4), M.hairSw, true); accHead(g, L, O, true); g.restore(); }
      else { g.save(); headT(); headPath(g, -81, 16, L.an ? { ...(L.face || {}), an: 1, ky: L.kyo } : L.face, 0); g.fillStyle = L.an ? L.hair : shade(L.hair, -.08); g.fill(); if (L.an) { g.strokeStyle = shade(L.hair, -.5); g.lineWidth = .55; g.stroke(); } accHead(g, L, O, false, true); g.restore(); }
    } else { g.save(); headT(); headFront(g, L, t, [M.eye[0], M.eye[1], M.eye[2] > .5], E || M.E, M.hairSw, M.yaw || 0); accHead(g, L, O, false); g.restore(); }
    if (front) arm(1);
    SEAM = null; ARMP = null;
    // 🍽️ masa: üst kenarı masadaki önkolun altında, gövdenin alt yarısını örter; üstünde kahve fincanı
    if (prop === 'table') { const ty = arms[0][2][1] + 1.6, tb = g.createLinearGradient(0, ty, 0, 4); tb.addColorStop(0, '#8d6e63'); tb.addColorStop(1, '#4e342e');
      g.fillStyle = tb; g.fillRect(-48, ty, 96, 4 - ty); g.fillStyle = '#a1887f'; g.fillRect(-48, ty, 96, 1.4); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(-48, ty + 1.4, 96, 1.2);
      g.fillStyle = '#fafafa'; g.fillRect(15, ty - 4.2, 4, 4.2); g.strokeStyle = '#fafafa'; g.lineWidth = .7; g.beginPath(); g.arc(19.4, ty - 2.2, 1.1, -Math.PI / 2, Math.PI / 2); g.stroke(); ell(g, 17, ty - 4.1, 2, .5, '#6d4c41'); }
    // 💋 uçan öpücük: elden çıkan kalp süzülür, solar
    if (prop === 'blow' && M.blow > .45) { const k = (M.blow - .45) / .55, W = arms[1][2], x = W[0] + 3 + k * 26, y = W[1] - 3 - k * 10 + Math.sin(k * 9) * 1.2, s = 1.2 + k * .8;
      g.globalAlpha = 1 - k; g.fillStyle = '#ff3d6e'; g.beginPath(); g.moveTo(x, y + s * 1.6); g.bezierCurveTo(x - s * 2.4, y, x - s * 1.4, y - s * 2, x, y - s * .8); g.bezierCurveTo(x + s * 1.4, y - s * 2, x + s * 2.4, y, x, y + s * 1.6); g.fill(); g.globalAlpha = 1; }
    g.restore();
  }
  // 🚶 yandan yürüyüş (+x yöne): kalça / diz / ayak bileği açıları yürüyüş evresine göre; basan ayak yere değer, gövde bu yüzden iner-kalkar
  function gait(ph) {
    const R = Math.PI / 180;
    return {
      // adım boyu doğal: kalça ±18°, salınan dizin bükümü 46° (arka ayak tekme gibi yükselmesin)
      hip: (8 + 18 * Math.cos(2 * Math.PI * (ph - .02))) * R,
      kn: (4 + 11 * gauss(ph, .14, .07) + 46 * gauss(ph, .72, .12) + 46 * gauss(ph, -.28, .12)) * R,
      an: (-6 * gauss(ph, .04, .04) + 10 * gauss(ph, .42, .14) - 22 * gauss(ph, .62, .07) + 6 * gauss(ph, .86, .08)) * R
    };
  }
  function drawSide(g, L, t, M) {
    const S = L.S, O = L.O, l1 = 22.3 * L.legL, l2 = 23.2 * L.legL, p = M.ph;
    // bacak geometrisi kalça eklemine göre (yerel); ayak ucu, topuk ve taban noktaları
    // 🧍 sabit yan pozlar: M.legs [uzak, yakın] = { hip, kn, an } derece (yoksa yürüyüş evresi), M.arms [uzak, yakın] = [omuz, dirsek] derece, M.lean gövde, M.seat oturak yüksekliği
    const R = Math.PI / 180, legGeo = (ph, i) => {
      const lg = M.legs && M.legs[i], { hip, kn, an } = lg ? { hip: lg.hip * R, kn: lg.kn * R, an: lg.an * R } : gait(((ph % 1) + 1) % 1), K = [Math.sin(hip) * l1, Math.cos(hip) * l1], b = hip - kn, A = [K[0] + Math.sin(b) * l2, K[1] + Math.cos(b) * l2];
      const an2 = an - (S.heel ? .38 : 0), f0 = [Math.cos(b), -Math.sin(b)], f = [f0[0] * Math.cos(an2) + f0[1] * Math.sin(an2), -f0[0] * Math.sin(an2) + f0[1] * Math.cos(an2)], d = [-f[1], f[0]];
      const at = (u, v) => [A[0] + f[0] * u + d[0] * v, A[1] + f[1] * u + d[1] * v];
      return { K, A, b, f, d, at, low: Math.max(at(-2.1, 3.4)[1], at(5.4, 3.8)[1], at(7.6, 3.4)[1], M.legs ? K[1] + L.kn * .5 : -1e9) };
    };
    const near = legGeo(p, 1), far = legGeo(p + .5, 0), hipY = -Math.max(near.low, far.low, M.seat || -1e9), oy = hipY + 49.5, lean = M.lean !== undefined ? M.lean : .05;
    const rot = (x, y) => { const dx = x, dy = y + 49.5, c = Math.cos(lean), s = Math.sin(lean); return [dx * c - dy * s, dx * s + dy * c - 49.5 + oy]; };
    const H = [0, hipY], W = (G, k) => [H[0] + G[k][0], H[1] + G[k][1]];
    const legShape = (G, w) => {
      const K = W(G, 'K'), A = W(G, 'A'), bk = [-Math.cos(G.b), Math.sin(G.b)], c = lerp2(K, A, .3);
      // uyluk üstü kalça çıkıntısına (bp) bağlanır: merkez geriye kayar, genişler
      const top = lerp2(H, K, .12), bb = L.bp * (1 - Math.min(1, Math.max(0, Math.sin(G.b + .3)) * .6));
      // diz uyluk ve baldırdan çok dar olmasın (yandan boğum gibi görünüyordu): uyluk dize yumuşakça incelir
      return [[H[0] - bb * .45, H[1], (L.th * .92 + bb * .9) * w], [top[0] - bb * .3, top[1], (L.th * .86 + bb * .6) * w], [...lerp2(H, K, .45), L.th * .74 * w], [...lerp2(H, K, .8), Math.max(L.kn * 1.2, L.th * .6) * w], [K[0], K[1], L.kn * 1.12 * w], [c[0] + bk[0] * .8, c[1] + bk[1] * .8, L.cf * 1.05 * w], [...lerp2(K, A, .72), L.cf * .7 * w], [A[0], A[1], L.ak * w]];
    };
    const Gs = [far, near], bj = Math.sin(4 * Math.PI * p + 1.2) * .25, B = L.br * .8 + .3, bp = L.bp, belly = L.preg ? 5.5 : L.male ? .6 : 0;
    // yürürken kumaş adım evresine göre akar (yan görünümde kalça kayması yok)
    const V = { side: true, tf: rot, seated: lean <= .9 && near.K[1] / (Math.hypot(...near.K) || 1) < .6, cl: { lag: M.legs ? 0 : Math.sin(2 * Math.PI * p) * 1.2, flow: M.legs ? 0 : .6 }, leg: (i, w) => legShape(Gs[i], w), thighIdx: 2, kneeIdx: 4, legLine: i => W(Gs[i], 'K'), hem: h => h + oy,
      // yatay gövdede (yüzüstü) etek ucu da gövdeyle döner, uyluk boyunca uzanır
      skirt: (h, fl) => { const kl = Math.hypot(...near.K) || 1, u = [near.K[0] / kl, near.K[1] / kl];
        // v1294 oturma / çömelme (uyluk kalkık): etek uyluk boyunca uzanır, ucu uyluğun altına hafifçe sarkar (dik koni gibi aşağı iniyordu)
        if (lean <= .9 && u[1] < .6) { const d = Math.min(h + 49.5, kl * 1.02), T = [H[0] + u[0] * d, H[1] + u[1] * d], n = [-u[1], u[0]], th = L.th * .5;
          return [rot(4.7, -62.5), [H[0] + u[0] * d * .6 - n[0] * (th + .9), H[1] + u[1] * d * .6 - n[1] * (th + .9)], [T[0] - n[0] * (th + .6), T[1] - n[1] * (th + .6)], [T[0] + n[0] * (th + 1.6 + fl * .5), T[1] + n[1] * (th + 1.6 + fl * .5)], [H[0] - 3 - bp - fl * .4, H[1] + th + 1.2], rot(-5.7 - bp, -51.5 - bj * .6), rot(-4, -62)]; }
        // 👗 v1315 yürürken etek ucu adımı geriden izler (öne / arkaya salınır), ön ve arka kenar biraz farklı evrede
        const sw = M.legs ? 0 : (.55 + Math.max(0, fl) * .18) * (h > -30 ? .6 : 1), s1 = Math.sin(2 * Math.PI * (p - .14)) * sw, s2 = Math.sin(2 * Math.PI * (p - .2)) * sw;
        const sp = (near.K[0] - far.K[0]) * .25, hy = h + oy, q = lean > .9 ? (x, y) => rot(x, y - oy) : (x, y) => [x, y]; return [rot(4.7, -62.5), rot(5.5 + belly * .4, -53), q(5.6 + 1.6 + fl + Math.max(0, sp) + s1, hy - Math.abs(s1) * .25), q(s1 * .8, hy + .8), q(-5.4 - bp - 1.6 - fl + Math.min(0, sp) + s2, hy - Math.abs(s2) * .2), rot(-5.7 - bp, -51.5 - bj * .6), rot(-4, -62)]; } };
    const footPts = G => [[-1.3, -.6], [1.5, -.3], [4.5, 1.6], [7.8, 2.9], [7.6, 3.6], [5.4, 3.8], [.5, 3.6], [-2.1, 3.3], [-2.4, 1.6]].map(([u, v]) => { const q = G.at(u, v); return [H[0] + q[0], H[1] + q[1]]; });
    const g0 = g, legDraw = (i, dk, cx = g0, ext) => {
      const g = cx, G = Gs[i], sk = shade(L.skin, dk), col = c => dk ? shade(c, dk) : c;
      // uyluk üst ucu kalça çizgisinin (gövde ekseninde -54.5) üstüne taşmasın: oturur / diz çöker pozda pantolon belin üstünde kutu gibi kalıyordu
      g.save(); g.beginPath(); [rot(-60, -54.5), rot(60, -54.5), rot(60, 200), rot(-60, 200)].forEach((q, j) => j ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.clip();
      // v1311 solan çizimde (cx) uyluk gövdenin içine doğru uzar: yuvarlak üst ucu kalçada kubbe gibi görünmesin
      const Pq = legShape(G, 1), r0 = rot(.5, -49.5), r1 = rot(.5, -56.5), Pl = ext ? [[Pq[0][0] + r1[0] - r0[0] + .5, Pq[0][1] + r1[1] - r0[1], Pq[0][2] * .72], ...Pq] : Pq;
      limb2(g, Pl, Pl.length - 4, sk, (L.an ? shade(L.skin, -.45) : 'rgba(60,30,20,.1)'), L.an ? .45 : .3);
      { const K = W(G, 'K'); soft(g, K[0] + 1.2, K[1] - .8, L.kn * .35, L.kn * .45, '#ffffff', .14); }
      wearLeg(g, L, O, V, i, dk); limbShade(g, Pl, .9, L.an); g.restore();
      if (S.boots) blob(g, limbPts(legShape(G, 1.14).slice(5)), col('#151018'));
      const shoe = S.shoe === 'skin' ? sk : col(S.shoe || L.top);
      blob(g, footPts(G), S.shoe === 'skin' ? sk : shoe);
      if (S.heel) { const a1 = G.at(-2.3, 3.2), a2 = G.at(-.9, 3.5), hx = H[0] + (a1[0] + a2[0]) / 2, hy = H[1] + Math.max(a1[1], a2[1]), gy = Math.min(Math.max(0, hy + .6), hy + 3.2);
        g.fillStyle = shade(shoe, -.2); g.beginPath(); g.moveTo(H[0] + a1[0], H[1] + a1[1]); g.lineTo(H[0] + a2[0], H[1] + a2[1]); g.lineTo(hx + .2, gy); g.lineTo(hx - .35, gy); g.closePath(); g.fill(); }
    };
    // ✋ kol: yakın kolun tersi bacakla salınır (±19°), dirsek öndeyken daha çok bükülür
    const armGeo = (ph, i) => { const c = Math.cos(2 * Math.PI * (ph - .02)), am = M.arms && M.arms[i], a = am ? am[0] * R + lean : (-19 * c + 2) * Math.PI / 180, e = am ? am[1] * R : (14 + 22 * Math.max(0, -c)) * Math.PI / 180, Sa = rot(-.3, -81.8);
      const E = [Sa[0] + Math.sin(a) * ARM[0], Sa[1] + Math.cos(a) * ARM[0]]; return [Sa, E, [E[0] + Math.sin(a + e) * ARM[1], E[1] + Math.cos(a + e) * ARM[1]]]; };
    const armSide = (ph, dk, i) => { const [Sa, E, Wr] = armGeo(ph, i); armDraw(g, L, Sa, E, Wr, dk ? shade(L.skin, dk) : L.skin, O.sl, dk, (M.hg || [])[i]); if (O.acc.includes('pompom')) pompom(g, Wr, (O.top || {}).c || L.top); };
    accBack(g, L, O, V);
    // 🙂 sabit yan pozda yüz bize döner (¾ baş, headFront): arka saç gövdenin arkasında kalır; yürürken profil (headSide)
    const faceOn = !!M.legs, NH = rot(.5, -87.2), HK = .39 * (L.an ? AHS : 1) * HB, HS = HK * (L.an ? AHX : HX);
    if (faceOn) { g.save(); g.translate(NH[0], NH[1]); g.rotate(M.tilt); g.scale(HS, HK); g.translate(0, 63.4); hairBack(g, L, -81, 16 * ((L.face || {}).cw || 1), M.hairSw); g.restore(); }
    armSide(p + .5, -.18, 0);
    legDraw(0, -.18);
    // 👕 gövde profili: göğüs öne (Boob Size), kalça arkaya (Butt Size), bel çukuru (lordoz); adımda hafif sekme
    // derinlik: göğüs kafesi ≈ 11, bel ≈ 9, kalça ≈ 10.5 birim (+ göğüs / kalça çıkıntısı)
    // v1294 göğüs profili: üst eğim düz iner, alt kutup dolgun ve yuvarlak, altta gövdeye kıvrılır (simetrik çıkıntı kutu gibi görünüyordu)
    const Pf = [[1.9, -86.3], [3.6, -83.2], [5.2, -79.8], ...(L.br ? [[5.2 + B * .42, -77.3 + bj], [5.2 + B * .9, -74.8 + bj], [5.3 + B, -73.2 + bj], [5.1 + B * .82, -71.4 + bj], [4.9 + B * .3, -70.2 + bj]] : [[5.7, -74.5]]), [4.9, -69.6],
      [4.5 + belly * .5, -65.5], [4.7 + belly, -60], [5.2 + belly * .5, -54.5], [4.8, -49.5], [1.8, -46.2], [-3.4, -45.6], [-4.8 - bp * .9, -48.2 - bj * .6], [-5.1 - bp, -51.5 - bj * .6],
      [-4.8 - bp * .55, -55.5], [-3.9, -61.5], [-4.5, -67], [-5.3, -73], [-5.6, -78.5], [-4.6, -83], [-2.4, -86.6]], P = Pf.map(q => rot(q[0], q[1]));
    // ön hat: y'ye göre gövdenin ön kenarı (düğme gibi kırpılmayan ayrıntılar gövdeye otursun)
    V.fx = y => { const F = Pf.slice(0, Pf.findIndex(q => q[1] > -50) + 1); for (let i = 1; i < F.length; i++) if (y <= F[i][1]) { const a = F[i - 1], b = F[i], u = (y - a[1]) / (b[1] - a[1] || 1); return a[0] + (b[0] - a[0]) * clamp(u, 0, 1); } return F[F.length - 1][0]; };
    const tg = g.createLinearGradient(-6, 0, 8, 0); tg.addColorStop(0, shade(L.skin, -.12)); tg.addColorStop(.6, L.skin); tg.addColorStop(1, shade(L.skin, .06));
    g.beginPath(); cat(g, P, true); g.closePath(); g.fillStyle = tg; g.fill();
    g.save(); g.beginPath(); cat(g, P, true); g.closePath(); g.clip();
    // 🌸 yandan meme ucu (göğüs ucunda; kıyafet örter)
    if (L.br && !LOD && /^#[0-9a-f]{6}$/i.test(L.skin)) { const q = rot(5.3 + B * .96, -73.4 + bj), ar = mix(L.skin, '#b0505e', .38); ell(g, q[0], q[1], .55, B * .2 + .4, ar); ell(g, q[0] + .25, q[1], .3, .32, shade(ar, -.12)); }
    wearTorso(g, L, O, V);
    if (L.br) { g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = .5; const a = rot(5.2 + B * .7, -70.9 + bj), b = rot(4.9, -69.8); line(g, a[0], a[1], b[0], b[1]); }
    // 🌗 yandan gövde hacmi: sırt ve ön kenar koyu, ortada ışık; göğüs üstü ve kalça ışığı, bel çukuru gölgesi
    { const sg = g.createLinearGradient(-6 - bp, 0, 7 + B, 0); sg.addColorStop(0, 'rgba(40,20,15,.26)'); sg.addColorStop(.3, 'rgba(255,255,255,.08)'); sg.addColorStop(.62, 'rgba(255,255,255,0)'); sg.addColorStop(1, 'rgba(40,20,15,.2)');
      g.fillStyle = sg; g.beginPath(); cat(g, P, true); g.closePath(); g.fill();
      if (L.br) { const q = rot(4.6 + B * .6, -75.5 + bj); soft(g, q[0], q[1], B * .7, B * .55, '#ffffff', .14); }
      const h = rot(-3.6 - bp * .7, -52.5 - bj * .6); soft(g, h[0], h[1], 2 + bp * .4, 2.4, '#ffffff', .12);
      const w = rot(-4.2, -62); soft(g, w[0], w[1], 1.2, 3, '#2a140c', .14); }
    g.restore();
    wearOver(g, L, O, V);
    // 🦵 v1311 yakın uyluğun üstü gövdenin içinde solar (kalçada yatay kesik / etek ucu gibi hat kalmıyor); gövde dışında tam çizilir
    // uzatma yalnız uyluk gövdeyle aynı doğrultudaysa (ayakta / yürürken / eğilirken); oturma / çömelmede yalnız solma
    { const a = rot(0, -49.5), b = rot(0, -40), d = unit(b[0] - a[0], b[1] - a[1]), k = unit(near.K[0], near.K[1]), al = d[0] * k[0] + d[1] * k[1] > .8;
      // v1315: kalça gövdede çizilen giysiyle örtülüyse (külot, mayo, body…) oturur / çömelirken soldurma yok (bacak ağzı net kalsın)
      const hipCl = !O.bot && (O.pan && O.pan.k !== 'none' || O.dress && !['coat', 'robe', 'harness', 'acc'].includes(O.dress.k));
      if (!al && hipCl) legDraw(1, 0);
      else fadeIn(g, rot(0, -54.5), rot(0, -47.5), [rot(-60, -62), rot(60, -62), rot(60, 8), rot(-60, 8)], f => legDraw(1, 0, f, al), f => { f.beginPath(); cat(f, P, true); f.closePath(); });
      // yalnız külotta: külot uyluğun üstünde kalır (soluk uyluk altından yarı saydam görünmesin) · v1315: mayo / body gibi gövdede çizilen her kalça giysisi de
      if (hipCl) { g.save(); g.beginPath(); cat(g, P, true); g.closePath(); g.clip(); g.beginPath(); [rot(-60, -54.5), rot(60, -54.5), rot(60, 200), rot(-60, 200)].forEach((q, j) => j ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.clip();
        wearTorso(g, L, { ...O, top: O.dress ? O.top : null, bra: null, sock: null }, V); g.restore(); } }
    wearThigh(g, L, O, V);
    wearSkirt(g, L, O, V);
    // 💇 boyun, baş (profil), yakın kol
    const N = rot(.5, -87.2), nb = [rot(-2.3, -85.6), rot(2.1, -85.4)], hi = (O.dress || O.top || {}).nk === 'high' || (O.dress && (O.dress.k === 'cat' || O.dress.k === 'wrap'));
    g.fillStyle = hi ? (O.dress || O.top).c : L.skin; g.beginPath(); g.moveTo(...nb[0]); g.lineTo(...nb[1]); g.lineTo(N[0] + 2.4, N[1] - 3.4); g.lineTo(N[0] - 2.8, N[1] - 4.6); g.closePath(); g.fill();
    soft(g, N[0] + 1.4, N[1] - .6, 2.2, 1.2, '#2a1410', .3);
    wearNeck(g, L, O, V);
    ARMP = P;
    if (M.nb) armSide(p, 0, 1);
    if (faceOn) { g.save(); g.translate(N[0], N[1]); g.rotate(M.tilt); g.scale(HS, HK); g.translate(0, 63.4); headFront(g, L, t, [-.7, 0, 0], M.E, M.hairSw, .85); accHead(g, L, O, false); g.restore(); }
    else { g.save(); g.translate(N[0], N[1]); g.rotate(M.tilt); g.scale(HK * HXS, HK); g.translate(0, 63.4); headSide(g, L, t, M.eye, !!(M.E && M.E.sm > .4), M.hairSw); accHead(g, L, O, true); g.restore(); }
    if (!M.nb) armSide(p, 0, 1);
    ARMP = null;
  }
  /* ✒️ dış kontur (o.ol: true ya da renk): figür ayrı katmana çizilir, siluet 8 yöne kaydırılıp koyu renkle altına basılır (arka plandan ayrışır).
   * Katman tam piksele hizalı (bulanıklık yok); gölge elipsi kontursuz ana bağlama çizilir */
  const OL_COL = 'rgba(52,24,46,.88)', OLC = [];
  function drawOl(g, x, y, s, o) {
    draw(g, x, y, s, { ...o, ol: 0, _shOnly: 1 });
    const L = o.look || look(null), TF = g.getTransform(), m = Math.hypot(TF.a, TF.b), px = s * L.h * m;
    const dx = TF.a * x + TF.c * y + TF.e, dy = TF.b * x + TF.d * y + TF.f, W = Math.ceil(px * 2.3) + 10, H = Math.ceil(px * 1.4) + 10;
    const bx = Math.floor(dx - W / 2), by = Math.floor(dy - px * 1.22 - 5);
    if (!OLC.length) OLC.push(document.createElement('canvas'), document.createElement('canvas'));
    const [a, b] = OLC;
    if (a.width < W || a.height < H) { a.width = b.width = Math.max(a.width, W); a.height = b.height = Math.max(a.height, H); }
    const ca = a.getContext('2d'), cb = b.getContext('2d');
    ca.setTransform(1, 0, 0, 1, 0, 0); ca.clearRect(0, 0, W, H);
    ca.setTransform(TF.a, TF.b, TF.c, TF.d, TF.e - bx, TF.f - by);
    draw(ca, x, y, s, { ...o, ol: 0, ring: null, _noSh: 1 });
    cb.setTransform(1, 0, 0, 1, 0, 0); cb.globalCompositeOperation = 'copy'; cb.drawImage(a, 0, 0, W, H, 0, 0, W, H);
    cb.globalCompositeOperation = 'source-in'; cb.fillStyle = o.ol === true ? OL_COL : o.ol; cb.fillRect(0, 0, W, H); cb.globalCompositeOperation = 'source-over';
    const r = clamp(px / 230, .8, 2.6);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; g.drawImage(b, 0, 0, W, H, bx + Math.cos(an) * r, by + Math.sin(an) * r, W, H); }
    g.drawImage(a, 0, 0, W, H, bx, by, W, H);
    g.restore();
  }
  function draw(g, x, y, s, o = {}) {
    if (o.ol && !o._noSh && !o._shOnly && typeof document !== 'undefined' && g.getTransform) return drawOl(g, x, y, s, o);
    const L = o.look || look(null), pose = o.pose || 'idle', t = o.t || 0, k = s * L.h / 100, side = q => SIDE.has(q);
    // gerçek piksel boyu = birim boy × bağlamın ölçeği (şehir dünyayı ölçekleyerek çizer)
    const TF = g.getTransform && g.getTransform(), m = TF && TF.a !== undefined ? Math.hypot(TF.a, TF.b) : 1, px = k * 100 * m;
    LOD = o.lod !== undefined ? o.lod : px < 75 ? 2 : px < 170 ? 1 : 0; TT = t; SEAM = null; HB = L.an ? 1 + clamp((480 - px) / 300, 0, 1) * .09 : 1;
    const fp = o.from && o.from.pose !== pose ? o.from.pose : null, kk = fp ? ss(o.from.k) : 1;
    let cur = pose, M, sq = 1;
    // önden ↔ yandan geçişte figür döner (yatayda daralıp genişler)
    if (fp && kk < 1 && side(fp) !== side(pose)) { cur = kk < .5 ? fp : pose; sq = Math.max(.15, Math.abs(1 - 2 * kk)); M = motion(cur, t, L); }
    else M = fp && kk < 1 ? lerpM(motion(fp, t, L), motion(pose, t, L), kk) : motion(pose, t, L);
    const prop = fp && kk < .5 ? fp : pose;
    // 👗 v1315 kumaş gecikmesi: etek / uzun üst kalçayı ~.22 sn geriden izler (M.lag = kalça kayması farkı, M.flow 0–1 hareket miktarı)
    { const Ow = L.O || {}, cl = Ow.dress || (Ow.bot && Ow.bot.k === 'skirt') || (Ow.top && Ow.top.ln === 'thigh');
      if (cl && LOD < 2 && !(fp && kk < 1)) { const Mp = motion(cur, t - .22, L), Mq = motion(cur, t - .11, L), d = (Mp.shift || 0) - (M.shift || 0);
        M.lag = clamp(d, -3, 3); M.lagB = clamp((Mp.bend || 0) - (M.bend || 0), -.3, .3); M.flow = clamp(Math.abs((Mq.shift || 0) - (M.shift || 0)) * 2.2 + Math.abs(M.lag) * .5, 0, 1); } }
    // 😊 o.expr: ifade adı / nesnesi pozun ifadesini ezer · o.yaw: baş dönüşü
    if (o.expr) M.E = exprOf(o.expr);
    if (typeof o.yaw === 'number') M.yaw = o.yaw;
    g.save(); g.translate(x, y); g.scale((o.dir || 1) * k * sq, k);
    // 🛏️ uzanma: figür sırtüstü, baş solda (ayak ortası x, y'de kalır)
    const lie = M.lie > .5;
    if (lie) g.rotate(-Math.PI / 2);
    else if (!o._noSh) { g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(0, 0, 12, 3, 0, 0, Math.PI * 2); g.fill(); }
    if (o.ring && !lie) { g.strokeStyle = o.ring; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, 0, 13, 3.5, 0, 0, Math.PI * 2); g.stroke(); }
    if (o._shOnly) { g.restore(); return; }
    if (side(cur)) drawSide(g, L, t, M); else drawFront(g, L, M, t, prop, M.E);
    g.restore();
  }
  /* ⚡ küçük figür önbelleği (şehir): poz + hareket karesi (yürüyüş 12 kare, dans 8 fps, diğerleri 4 fps) + yön + gerçek piksel boyu için bir kez çizilir,
   * sonra kopyalanır (LRU, en çok 900). Poz geçişinde, 170 px üstünde ya da tarayıcı dışında normal draw */
  const SPR = new Map(), SPR_LOOK = new WeakMap(); let sprN = 0;
  function drawCached(g, x, y, s, o = {}) {
    const L = o.look;
    if (!L || typeof document === 'undefined' || (o.from && o.from.pose !== o.pose && o.from.k < 1)) return draw(g, x, y, s, o);
    const TF = g.getTransform && g.getTransform(), m = TF && TF.a !== undefined ? Math.hypot(TF.a, TF.b) : 1, px = s * L.h * m;
    if (px > 170 || px < 3) return draw(g, x, y, s, o);
    let lid = SPR_LOOK.get(L); if (!lid) SPR_LOOK.set(L, lid = ++sprN);
    const pose = o.pose || 'idle', t = o.t || 0, fps = pose === 'dance' ? 8 : 4;
    const fr = pose === 'walk' ? Math.floor((((t * .95) % 1) + 1) % 1 * 12) : Math.floor(t * fps) % (fps * 8), tq = pose === 'walk' ? fr / 12 / .95 : fr / fps;
    const S = Math.max(4, Math.round(px)), key = lid + '|' + pose + '|' + fr + '|' + (o.dir || 1) + '|' + S + '|' + FIG_STYLE + (o.ol ? '|o' : '');
    let c = SPR.get(key);
    if (c) { SPR.delete(key); SPR.set(key, c); }
    else {
      const W = Math.ceil(S * .95) + 4, H = Math.ceil(S * 1.2) + 4, oy = H - Math.ceil(S * .05) - 2;
      c = document.createElement('canvas'); c.width = W; c.height = H; c._oy = oy;
      draw(c.getContext('2d'), W / 2, oy, S / L.h, { ...o, from: null, ring: null, t: tq });
      if (SPR.size > 900) SPR.delete(SPR.keys().next().value);
      SPR.set(key, c);
    }
    g.drawImage(c, x - c.width / 2 / m, y - c._oy / m, c.width / m, c.height / m);
    if (o.ring) { const k = s * L.h / 100; g.strokeStyle = o.ring; g.lineWidth = 1.6 * k; g.beginPath(); g.ellipse(x, y, 13 * k, 3.5 * k, 0, 0, Math.PI * 2); g.stroke(); }
  }
  // 🏞️ portre arka planı: şehir mekanına göre sahne (0–100 birimlik kare, sonra ölçeklenir); açık havada gece gökyüzü
  const PLACE_SCENE = { ev1: 'home', ev2: 'home', ev3: 'home', ev4: 'home', ev5: 'home', apt: 'home', benim: 'home', motel: 'home', otel: 'hotel', ciftlik: 'farm', okul: 'school', kafe: 'cafe', ofis: 'office',
    studyo: 'studio', spor: 'gym', hastane: 'hospital', karakol: 'police', magaza: 'mall', masaj: 'spa', pub: 'pub', kulup: 'club', gazino: 'casino', sinema: 'cinema', kilise: 'church', park: 'park', lunapark: 'fair', sahil: 'beach' };
  const SCENES = ['studio', 'home', 'bedroom', 'bathroom', 'kitchen', 'car', 'hotel', 'cafe', 'office', 'school', 'gym', 'spa', 'hospital', 'police', 'mall', 'pub', 'club', 'casino', 'cinema', 'church', 'park', 'beach', 'fair', 'farm'];
  const OUTDOOR = ['park', 'beach', 'fair', 'farm'];
  // ⚡ sahne önbelleği: aynı mekan / boyut / gece / stil / (stüdyoda) kıyafet renkleri için arka plan bir kez çizilir (bulanıklık filtresi pahalı)
  const SCN_CACHE = new Map();
  function sceneCached(g, S, key, night, L) {
    if (typeof document === 'undefined' || !document.createElement) return scene(g, S, key, night, L);
    const ck = [key, S, night ? 1 : 0, FIG_STYLE, L ? L.top + L.bot : ''].join('|');
    let cv = SCN_CACHE.get(ck);
    if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = S; scene(cv.getContext('2d'), S, key, night, L); if (SCN_CACHE.size > 60) SCN_CACHE.delete(SCN_CACHE.keys().next().value); SCN_CACHE.set(ck, cv); }
    g.drawImage(cv, 0, 0);
  }
  function scene(g, S, key, night, L) {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, V = (y0, y1, a, b) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
    const glow = (x, y, r, c, a) => soft(g, x, y, r, r, c, a), sky = (y1) => { g.fillStyle = night ? V(0, y1, '#0c1030', '#2b2d5e') : V(0, y1, '#7ec3f0', '#d7eefa'); g.fillRect(0, 0, 100, y1);
      if (night) { g.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 26; i++) g.fillRect((i * 37) % 100, (i * 53) % y1 * .9, .5, .5); ell(g, 82, 12, 4, 4, '#f3f0d8'); } else glow(84, 12, 9, '#fff6c0', .9); };
    g.save(); g.scale(S / 100, S / 100);
    if (g.filter !== undefined) g.filter = KYO() ? `blur(${Math.max(.8, 150 / S)}px) saturate(1.2) brightness(1.1) sepia(.12)` : `blur(${Math.max(.3, 60 / S)}px)${FIG_STYLE === 'anime' ? ' saturate(1.45) brightness(1.06)' : ''}`;
    const k = key;
    if (k === 'home' || k === 'hotel') {
      g.fillStyle = V(0, 80, k === 'hotel' ? '#d9cbb4' : '#ead8cf', k === 'hotel' ? '#b9a78e' : '#cdb1a6'); g.fillRect(0, 0, 100, 80); R(0, 78, 100, 22, k === 'hotel' ? '#6b4a3a' : '#9c7355');
      for (let x = 0; x < 100; x += 9) R(x, 78, .4, 22, 'rgba(0,0,0,.15)');
      g.fillStyle = night ? V(10, 46, '#121838', '#2a3466') : V(10, 46, '#9fd3f5', '#e3f3fb'); g.fillRect(6, 10, 24, 36); R(17.6, 10, .8, 36, '#f4efe8'); R(6, 27.6, 24, .8, '#f4efe8');
      R(3, 8, 4, 44, k === 'hotel' ? '#7b1f2b' : '#d48aa0'); R(29, 8, 4, 44, k === 'hotel' ? '#7b1f2b' : '#d48aa0'); R(72, 20, 16, 12, '#f5f1ea'); R(73.2, 21.2, 13.6, 9.6, '#a5b7c9');
      glow(88, 50, 14, '#ffd9a0', night ? .7 : .35); R(87, 46, 2, 30, '#5a4636'); ell(g, 88, 46, 4, 3, '#f3e3c6');
      R(0, 66, 100, 14, k === 'hotel' ? '#efe9e0' : '#c86b82'); R(0, 64, 100, 3, k === 'hotel' ? '#d8d0c4' : '#b35a70');
    } else if (k === 'bedroom') {
      g.fillStyle = V(0, 80, '#e9d6dc', '#c9aeb8'); g.fillRect(0, 0, 100, 100); R(0, 80, 100, 20, '#8a6a5a');
      R(4, 52, 92, 30, '#6d4c41'); R(6, 48, 88, 8, '#5d4037'); R(8, 58, 84, 24, '#f4eef0'); ell(g, 26, 60, 12, 5, '#ffffff'); ell(g, 74, 60, 12, 5, '#ffffff'); R(8, 66, 84, 16, '#c07a96');
      R(0, 54, 8, 26, '#5d4037'); glow(4, 46, 10, '#ffd9a0', night ? .8 : .4); ell(g, 4, 50, 3, 3, '#f3e3c6'); g.fillStyle = night ? '#1a2142' : '#cfe6f3'; g.fillRect(70, 8, 22, 30); R(80.6, 8, .8, 30, '#f4efe8');
    } else if (k === 'bathroom') {
      R(0, 0, 100, 100, '#eaf3f5'); for (let y = 0; y < 100; y += 6) R(0, y, 100, .35, '#c9dde2'); for (let x = 0; x < 100; x += 6) R(x, 0, .35, 100, '#c9dde2');
      R(8, 8, 34, 38, '#d8e4e8'); R(9.5, 9.5, 31, 35, '#b9d3dc'); glow(18, 18, 8, '#ffffff', .6); R(60, 0, 1, 80, '#9fb8c0'); g.fillStyle = 'rgba(200,230,240,.35)'; g.fillRect(61, 0, 39, 80);
      for (let i = 0; i < 9; i++) R(64 + i * 4, 12 + (i * 7) % 50, .4, 4, 'rgba(255,255,255,.7)'); R(0, 80, 100, 20, '#d5dde0');
    } else if (k === 'kitchen') {
      R(0, 0, 100, 100, '#f1ece4'); R(0, 4, 100, 24, '#8d6e63'); for (let x = 2; x < 100; x += 20) R(x, 6, 18, 20, '#a1887f'); for (let y = 30; y < 56; y += 4) for (let x = (y / 4 % 2) * 4; x < 100; x += 8) R(x, y, 7.6, 3.6, '#e0ebee');
      R(0, 56, 100, 4, '#5d4037'); R(0, 60, 100, 40, '#a1887f'); for (let x = 2; x < 100; x += 20) R(x + 8, 70, 4, .8, '#3e2723'); glow(30, 8, 12, '#fff3d0', .4);
    } else if (k === 'car') {
      g.fillStyle = night ? V(0, 60, '#101632', '#2a2f55') : V(0, 60, '#9ccbe8', '#dfeff8'); g.fillRect(0, 0, 100, 60);
      for (let i = 0; i < 8; i++) R(i * 13, 34 - (i * 17) % 14, 10, 30, night ? '#1d2245' : '#a7b6c4'); if (night) for (let i = 0; i < 14; i++) glow((i * 31) % 100, 20 + (i * 7) % 30, 2, '#ffe28a', .8);
      R(0, 0, 100, 6, '#2a2a2e'); R(0, 0, 8, 100, '#2a2a2e'); R(92, 0, 8, 100, '#2a2a2e'); g.fillStyle = V(56, 100, '#3a3a40', '#1d1d22'); g.fillRect(0, 56, 100, 44); for (let x = 12; x < 92; x += 10) R(x, 60, .5, 40, '#151518');
    } else if (k === 'cafe') {
      g.fillStyle = V(0, 80, '#8d6e63', '#5d4037'); g.fillRect(0, 0, 100, 100);
      for (const y of [22, 40]) { R(4, y, 40, 1.6, '#3e2723'); for (let x = 6; x < 42; x += 5) R(x, y - 4, 3, 4, ['#f5f5f5', '#d7ccc8', '#ffcc80'][(x / 5 | 0) % 3]); }
      for (const x of [62, 80]) { R(x, 0, .3, 18, '#222'); ell(g, x, 19, 3, 1.8, '#3e2723'); glow(x, 22, 10, '#ffcc80', .8); }
      g.fillStyle = night ? '#1b2340' : '#cfe8f5'; g.fillRect(56, 34, 40, 34); R(75.6, 34, .8, 34, '#4e342e'); R(0, 80, 100, 20, '#4e342e');
    } else if (k === 'office' || k === 'police') {
      g.fillStyle = k === 'police' ? V(0, 100, '#6f7f99', '#4a566b') : V(0, 100, '#e7ecf0', '#c5ced6'); g.fillRect(0, 0, 100, 100);
      if (k === 'office') { g.fillStyle = night ? V(8, 70, '#0e1430', '#2c2f5a') : V(8, 70, '#8ec5ea', '#d5ecf8'); g.fillRect(8, 8, 84, 62);
        for (let i = 0; i < 9; i++) { const h = 14 + (i * 23) % 30, x = 8 + i * 9.5; R(x, 70 - h, 8, h, night ? '#1c2142' : '#9fb3c6'); if (night) for (let y = 70 - h + 2; y < 68; y += 4) R(x + 2, y, 1.4, 1.4, '#ffe28a'); }
        for (const x of [36, 64]) R(x, 8, .8, 62, '#4b5563'); R(0, 80, 100, 20, '#9aa5b1'); }
      else { R(8, 14, 30, 22, '#d7c79e'); for (let i = 0; i < 6; i++) R(10 + (i % 3) * 9, 16 + (i / 3 | 0) * 10, 7, 8, '#f8f5ee'); R(66, 10, 22, 14, '#2c3e66'); R(66, 15, 22, 4, '#e8eaf0'); R(0, 80, 100, 20, '#3c4555'); }
    } else if (k === 'school') {
      R(0, 0, 100, 100, '#e3dccb'); R(8, 12, 84, 46, '#2e5a3e'); R(7, 11, 86, 1.5, '#8d6e63'); R(7, 58, 86, 2, '#8d6e63');
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = .5; [[14, 22, 40], [14, 30, 52], [14, 38, 30], [60, 24, 24]].forEach(([x, y, w]) => line(g, x, y, x + w, y)); R(0, 80, 100, 20, '#b39b7a');
    } else if (k === 'gym') {
      R(0, 0, 100, 100, '#5f6b75'); g.fillStyle = V(8, 64, '#c9d6df', '#8fa1ad'); g.fillRect(6, 8, 88, 56); for (const x of [35, 65]) R(x, 8, .7, 56, '#505a62');
      R(0, 64, 100, 4, '#2b2f33'); for (let i = 0; i < 6; i++) { ell(g, 12 + i * 15, 72, 3.4, 3.4, '#1d1f22'); ell(g, 12 + i * 15, 72, 1.2, 1.2, '#888'); } R(0, 80, 100, 20, '#2f3336');
    } else if (k === 'spa') {
      g.fillStyle = V(0, 100, '#dfe9df', '#a9c3ab'); g.fillRect(0, 0, 100, 100); for (let i = 0; i < 7; i++) { R(6 + i * 4.5, 0, 2, 80, '#7fa06a'); for (let y = 8; y < 80; y += 14) R(6 + i * 4.5, y, 2, .7, '#5c7c4a'); }
      for (const x of [70, 78, 86]) { R(x, 66, 3, 8, '#f6efe3'); glow(x + 1.5, 64, 5, '#ffd27a', .9); } R(0, 80, 100, 20, '#d8c9ae');
    } else if (k === 'hospital') {
      R(0, 0, 100, 100, '#e7f1f2'); R(0, 6, 100, 1, '#b0bec5'); for (let x = 0; x < 34; x += 4) R(x, 7, 3.6, 66, x % 8 ? '#9fd3d7' : '#8cc6cb'); R(70, 18, 20, 14, '#263238'); g.strokeStyle = '#4caf50'; g.lineWidth = .6; g.beginPath(); g.moveTo(71, 26); [74, 76, 77, 78, 80, 83, 89].forEach((x, i) => g.lineTo(x, i % 2 ? 21 : 27)); g.stroke(); R(0, 80, 100, 20, '#cfd8dc');
    } else if (k === 'mall') {
      R(0, 0, 100, 100, '#f2efe9'); [['#f48fb1', 4], ['#90caf9', 36], ['#ffe082', 68]].forEach(([c, x]) => { R(x, 14, 28, 46, '#ffffff'); R(x + 2, 18, 24, 38, c); R(x, 10, 28, 5, '#424242'); });
      g.fillStyle = V(70, 100, '#ffffff', '#d9d4cc'); g.fillRect(0, 70, 100, 30);
    } else if (k === 'pub') {
      R(0, 0, 100, 100, '#4a2f22'); for (let x = 0; x < 100; x += 8) R(x, 0, .5, 100, 'rgba(0,0,0,.25)');
      for (const y of [18, 34, 50]) { R(0, y, 100, 1.4, '#2b1a12'); for (let x = 3; x < 98; x += 4.2) { const c = ['#2e7d32', '#6d4c41', '#c0a060', '#8e2430', '#e0c070'][(x * 7 | 0) % 5]; R(x, y - 7, 2, 7, c); R(x + .6, y - 9, .8, 2, c); } }
      glow(30, 10, 18, '#ffb74d', .5); glow(75, 10, 18, '#ffb74d', .5); R(0, 74, 100, 26, '#2b1a12');
    } else if (k === 'club') {
      R(0, 0, 100, 100, '#120a22'); g.globalCompositeOperation = 'lighter';
      [['#ff2bd6', 10, 0, 40, 100], ['#2be3ff', 90, 0, 55, 100], ['#9b5cff', 50, 0, 20, 100]].forEach(([c, x0, y0, x1, y1]) => { g.strokeStyle = alpha(c === '#ff2bd6' ? '#ff2bd6' : c, .35); g.lineWidth = 7; line(g, x0, y0, x1, y1); });
      [[20, 30, '#ff2bd6'], [80, 22, '#2be3ff'], [50, 60, '#9b5cff']].forEach(([x, y, c]) => glow(x, y, 16, c, .55)); g.globalCompositeOperation = 'source-over'; R(0, 84, 100, 16, '#1b1030');
    } else if (k === 'casino') {
      g.fillStyle = V(0, 100, '#5a0f1c', '#2a060c'); g.fillRect(0, 0, 100, 100); for (let i = 0; i < 40; i++) glow((i * 29) % 100, 6 + (i * 13) % 30, 1.6, '#ffd54f', .9);
      for (const x of [6, 30, 70]) { R(x, 44, 18, 32, '#b71c1c'); R(x + 2, 48, 14, 10, '#111'); for (let j = 0; j < 3; j++) R(x + 3 + j * 4.4, 50, 3, 6, '#fff8e1'); R(x, 42, 18, 3, '#ffd54f'); } R(0, 80, 100, 20, '#3b0a12');
    } else if (k === 'cinema') {
      R(0, 0, 100, 100, '#1a0508'); for (let x = 0; x < 100; x += 5) { g.fillStyle = V(0, 100, x % 10 ? '#9e1b2a' : '#7f1421', '#4a0a12'); g.fillRect(x, 0, 5, 100); }
      glow(50, 40, 30, '#fff3e0', .25); R(0, 86, 100, 14, '#2a0a0e');
    } else if (k === 'church') {
      g.fillStyle = V(0, 100, '#a09a92', '#6e6860'); g.fillRect(0, 0, 100, 100); for (let y = 0; y < 100; y += 6) for (let x = (y / 6 % 2) * 6; x < 100; x += 12) R(x, y, .4, 6, 'rgba(0,0,0,.15)');
      g.save(); g.beginPath(); g.moveTo(38, 70); g.lineTo(38, 26); g.quadraticCurveTo(50, 6, 62, 26); g.lineTo(62, 70); g.closePath(); g.clip(); ['#c62828', '#1565c0', '#f9a825', '#2e7d32', '#6a1b9a', '#00838f'].forEach((c, i) => R(38 + (i % 3) * 8, 10 + (i / 3 | 0) * 30, 8, 30, c)); g.restore();
      glow(50, 40, 24, '#fff3c0', .35); R(0, 84, 100, 16, '#5d574f');
    } else if (k === 'park' || k === 'farm') {
      sky(64); const grass = night ? '#1f3b25' : '#7cb85a';
      if (k === 'park') { for (let i = 0; i < 8; i++) ell(g, 6 + i * 13, 56 - (i % 3) * 3, 9, 10, night ? '#1d3524' : ['#4f8f3a', '#5fa046', '#3f7f30'][i % 3]); }
      else { R(64, 34, 24, 26, night ? '#4a1414' : '#b5443a'); g.fillStyle = night ? '#3a0f0f' : '#8e2f27'; g.beginPath(); g.moveTo(62, 35); g.lineTo(76, 24); g.lineTo(90, 35); g.fill(); R(72, 46, 8, 14, '#f0e6d8'); }
      R(0, 60, 100, 40, grass); if (k === 'farm') for (let y = 64; y < 100; y += 6) R(0, y, 100, 2, night ? '#2b3a1d' : '#c9b458');
      else { g.fillStyle = night ? '#3a3a40' : '#d9c9a3'; g.beginPath(); g.moveTo(40, 100); g.lineTo(48, 60); g.lineTo(54, 60); g.lineTo(70, 100); g.fill(); }
    } else if (k === 'beach') {
      sky(52); g.fillStyle = night ? V(52, 72, '#1a2a55', '#0f1a3a') : V(52, 72, '#3fa9d8', '#1f7fb5'); g.fillRect(0, 52, 100, 20);
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = .6; for (let i = 0; i < 6; i++) line(g, (i * 23) % 90, 56 + (i % 3) * 5, (i * 23) % 90 + 10, 56 + (i % 3) * 5);
      R(0, 70, 100, 30, night ? '#6b5b45' : '#f1d9a6'); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.moveTo(0, 71); g.quadraticCurveTo(50, 67, 100, 72); g.lineTo(100, 70); g.lineTo(0, 70); g.fill();
    } else if (k === 'fair') {
      sky(70); g.strokeStyle = night ? '#9fa8da' : '#ffffff'; g.lineWidth = .8; g.beginPath(); g.arc(70, 36, 24, 0, Math.PI * 2); g.stroke();
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(g, 70, 36, 70 + Math.cos(a) * 24, 36 + Math.sin(a) * 24); glow(70 + Math.cos(a) * 24, 36 + Math.sin(a) * 24, 2.4, ['#ff4081', '#ffeb3b', '#40c4ff'][i % 3], night ? .95 : .6); }
      line(g, 70, 36, 60, 74); line(g, 70, 36, 80, 74); for (let i = 0; i < 14; i++) glow(i * 7.5, 8 + Math.sin(i) * 3, 1.6, ['#ff4081', '#ffeb3b', '#40c4ff'][i % 3], .9); R(0, 74, 100, 26, night ? '#24203a' : '#9e8c7a');
    } else {
      const c0 = L && /^#/.test(L.top) ? mix(L.top, '#ffffff', .55) : '#e9e4ef', c1 = L && /^#/.test(L.bot) ? mix(L.bot, '#20182c', .35) : '#6b5b7b';
      const bg = g.createLinearGradient(0, 0, 40, 100); bg.addColorStop(0, c0); bg.addColorStop(1, c1); g.fillStyle = bg; g.fillRect(0, 0, 100, 100); glow(18, 14, 22, '#ffffff', .35); glow(86, 20, 18, '#ffffff', .2);
    }
    if (g.filter !== undefined) g.filter = 'none';
    const vg = g.createRadialGradient(45, 38, 12, 50, 50, 78); vg.addColorStop(0, 'rgba(255,255,255,.12)'); vg.addColorStop(1, 'rgba(0,0,0,.32)'); g.fillStyle = vg; g.fillRect(0, 0, 100, 100);
    g.restore();
  }
  // 📸 profil fotoğrafı: figür bir pozda, kadrajlı (head baş-omuz · half bel üstü · full boy), mekana göre arka plan (o.scene ya da şehir mekanı o.place; o.night)
  const PORTRAIT = ['smile', 'hip', 'hair', 'chin', 'kiss', 'shy', 'cross', 'selfie', 'wave', 'phone', 'drink', 'sit',
    'lean', 'head', 'over', 'twirl', 'blow', 'heart', 'peace', 'laugh', 'think', 'bend', 'stretch', 'kneel', 'floor', 'lie',
    'pinup', 'arch', 'tease', 'squat', 'kneelarch', 'lounge', 'bendkiss', 'legup',
    'sidestand', 'sidearch', 'sidesquat', 'sidekneel', 'sidesit', 'sidelean', 'back', 'backarch', 'backkneel', 'three', 'threehair',
    'bendlook', 'selfiehigh', 'mirror', 'table', 'prone', 'wall'];
  const FRAMES = { head: [-103.5, -64], half: [-105, -42], full: [-107, 3] };
  // alçalan pozlarda kadraj aşağı kayar (boy kadrajında figür yerde kalır)
  const POSE_OFF = { sit: 21, kneel: 25, floor: 43, bend: 7, squat: 24, kneelarch: 25, bendkiss: 9, sidesquat: 22, sidekneel: 22, sidesit: 28, sidelean: 10, backkneel: 25, bendlook: 24, table: 6 };
  // 🛏️ yüzüstü (yatay, baş sağda): kadraj başına göre ortalanır [merkez x, merkez y, aralık]
  const PRONE_F = { head: [36, -15, 40], half: [16, -16, 64], full: [10, -18, 110] };
  const EXPRS = Object.keys(EXPR);
  // 🏞️ mekan bilinmiyorsa düz stüdyo yerine karaktere sabit bir arka plan (o.seed = karakter id)
  const SEED_BG = ['home', 'bedroom', 'cafe', 'park', 'beach', 'kitchen', 'office', 'mall', 'pub', 'spa', 'hotel', 'fair', 'car', 'gym'];
  const seedScene = s => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) | 0; return SEED_BG[Math.abs(h) % SEED_BG.length]; };
  // o.expr: ifade (EXPRS) · o.t: animasyon anı (öpücük gönderirken kalp havadayken)
  const PFL = [];
  function portrait(L, o = {}) {
    const size = o.size || 256, cv = o.canvas || document.createElement('canvas'), pose = o.pose || 'smile';
    cv.width = cv.height = size; const g = cv.getContext('2d');
    const sk = SCENES.includes(o.scene) ? o.scene : PLACE_SCENE[o.place] || (/^ev\d/.test(o.place || '') ? 'home' : '') || (pose === 'lie' || pose === 'lounge' || pose === 'prone' ? 'bedroom' : pose === 'mirror' ? 'bathroom' : pose === 'table' ? 'cafe' : o.seed ? seedScene(o.seed) : 'studio');
    sceneCached(g, size, sk, !!o.night && OUTDOOR.concat(['office', 'home', 'hotel', 'cafe', 'bedroom', 'car']).includes(sk), L);
    const F = FRAMES[o.frame] || FRAMES.half, u = size / (F[1] - F[0]) / L.h, t = o.t !== undefined ? o.t : pose === 'drink' ? .79 : pose === 'blow' ? 1.75 : pose === 'stretch' ? 2 : 2;
    const D = { pose, t, look: L, dir: o.dir || 1, expr: o.expr || undefined };
    // figür ayrı katmana çizilir (💡 sceneLight sahne ışığını figüre uygular)
    if (!PFL.length) PFL.push(document.createElement('canvas'));
    const fl = PFL[0]; fl.width = fl.height = size; const fg = fl.getContext('2d');
    if (pose === 'lie' || pose === 'lounge') {
      // yatay: kadraj aralığı soldan sağa (baş solda), gövde ekranın ortasından biraz aşağıda
      const k = size / (F[1] - F[0]); draw(fg, -F[0] * k, size * .56, 100 * k / L.h, D);
    } else if (pose === 'prone') {
      const [cx, cy, r] = PRONE_F[o.frame] || PRONE_F.half, k = size / r, d = D.dir; draw(fg, size / 2 - cx * k * d, size / 2 - cy * k, 100 * k / L.h, D);
    } else {
      const off = o.frame !== 'full' ? POSE_OFF[pose] || 0 : 0;
      draw(fg, size / 2, (-F[0] - off) * u * L.h, 100 * u, D);
    }
    sceneLight(g, fl, size, sk, !!o.night);
    return cv;
  }
  /* 💡 sahne ışığı (portre): figür arka plana yapıştırılmış görünmesin — kenar ışığı (rim) ve ortam rengi figürün üstüne,
   * kenar karartma tüm kareye. [renk, ışığın geldiği yan -1 sol / 1 sağ, güç] */
  const SC_LIGHT = { studio: ['#ffffff', -1, .1], home: ['#ffd8a8', -1, .12], bedroom: ['#ffc6a0', 1, .14], bathroom: ['#dff4ff', -1, .1], kitchen: ['#fff0c8', -1, .1], car: ['#cfe3ff', 1, .12],
    hotel: ['#ffd49a', 1, .14], cafe: ['#ffc58a', -1, .14], office: ['#e6f0ff', -1, .1], school: ['#fff4d6', -1, .1], gym: ['#e8f4ff', 1, .12], spa: ['#ffe6d4', -1, .12], hospital: ['#e8fbff', -1, .1],
    police: ['#9cc4ff', 1, .16], mall: ['#fff2dc', -1, .1], pub: ['#ff9a4a', 1, .18], club: ['#d06bff', 1, .22], casino: ['#ffcf5a', 1, .18], cinema: ['#7fb2ff', -1, .18], church: ['#ffe3a8', -1, .16],
    park: ['#fff1b8', 1, .14], beach: ['#ffd48a', 1, .18], fair: ['#ff9ad0', -1, .16], farm: ['#ffe2a0', 1, .14] };
  const LIT = [];
  // fl: yalnız figürün çizildiği saydam katman. Figüre ortam rengi + ışık yanının tersinde hafif gölge, ışık yanındaki kenarına renkli ışık şeridi; sonra sahnenin üstüne basılır, kareye vinyet
  function sceneLight(g, fl, size, sk, night) {
    const [c0, sd, k0] = SC_LIGHT[sk] || SC_LIGHT.studio, c = night && OUTDOOR.includes(sk) ? '#8fb0ff' : c0, k = night ? k0 * 1.25 : k0, fg = fl.getContext('2d');
    fg.save(); fg.globalCompositeOperation = 'source-atop';
    const sg = fg.createLinearGradient(0, 0, size, 0); sg.addColorStop(sd > 0 ? 0 : 1, 'rgba(25,10,35,' + (k * .9).toFixed(3) + ')'); sg.addColorStop(.55, 'rgba(25,10,35,0)'); sg.addColorStop(sd > 0 ? 1 : 0, alpha(c, k * .6));
    fg.fillStyle = sg; fg.fillRect(0, 0, size, size); fg.fillStyle = alpha(c, k * .35); fg.fillRect(0, 0, size, size); fg.restore();
    if (!LIT.length) LIT.push(document.createElement('canvas'));
    const b = LIT[0]; b.width = b.height = size; const lg = b.getContext('2d'), r = Math.max(1.5, size / 110);
    // kenar = figür ∖ (figür, ışığın tersine r kaydırılmış): yalnız ışığa bakan kenar kalır
    lg.drawImage(fl, 0, 0); lg.globalCompositeOperation = 'source-in'; lg.fillStyle = alpha(c, Math.min(.85, .35 + k * 2.5)); lg.fillRect(0, 0, size, size);
    lg.globalCompositeOperation = 'destination-out'; lg.drawImage(fl, -sd * r, 0); lg.globalCompositeOperation = 'source-over';
    // 🎐 kyo: renkli kalın dış kontür (iç çizgiler ince kalır) — figür siluetinin koyu mürdüm kopyası 8 yöne kaydırılıp altına basılır
    const kyo = KYO();
    if (kyo) { if (LIT.length < 2) LIT.push(document.createElement('canvas')); const o = LIT[1]; o.width = o.height = size; const og = o.getContext('2d'), w = Math.max(.7, size / 340);
      og.drawImage(fl, 0, 0); og.globalCompositeOperation = 'source-in'; og.fillStyle = '#4a2236'; og.fillRect(0, 0, size, size);
      // çizgi kalınlığı: ışık yanında (sol üst) ince, gölge yanında (sağ alt) kalın
      g.save(); g.globalAlpha = .75; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, d = w * (.75 + .85 * Math.max(0, Math.cos(a - Math.PI / 4))); g.drawImage(o, Math.cos(a) * d, Math.sin(a) * d); } g.restore(); }
    g.drawImage(fl, 0, 0);
    g.save(); g.globalCompositeOperation = 'screen'; if (g.filter !== undefined) g.filter = `blur(${(r * .35).toFixed(2)}px)`; g.drawImage(b, 0, 0); g.restore();
    const vg = g.createRadialGradient(size / 2, size * .45, size * .3, size / 2, size * .5, size * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(15,5,25,' + (.16 + (night ? .12 : 0)) + ')');
    g.fillStyle = vg; g.fillRect(0, 0, size, size);
    if (kyo) kyoPost(g, size, sk, night);
  }
  /* 🎐 kyo son işlem: bloom (bulanık kopya 'screen'), sıcak renk düzeltme ('soft-light'), havada süzülen ışık parçacıkları, hafif film greni (sahneye göre sabit) */
  function kyoPost(g, size, sk, night) {
    const b = LIT[1]; b.width = b.height = size; const bg = b.getContext('2d');
    if (bg.filter !== undefined) bg.filter = `blur(${(size / 45).toFixed(1)}px) contrast(2.2) brightness(.8)`; bg.drawImage(g.canvas, 0, 0); bg.filter = 'none';
    g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = night ? .2 : .24; g.drawImage(b, 0, 0); g.globalAlpha = 1;
    g.globalCompositeOperation = 'soft-light'; const cg = g.createLinearGradient(0, 0, size, size);
    cg.addColorStop(0, night ? 'rgba(170,190,255,.4)' : 'rgba(255,220,160,.45)'); cg.addColorStop(1, night ? 'rgba(70,40,120,.4)' : 'rgba(150,90,140,.35)'); g.fillStyle = cg; g.fillRect(0, 0, size, size);
    g.globalCompositeOperation = 'screen'; let h = 0; for (const ch of sk) h = (h * 31 + ch.charCodeAt(0)) | 0;
    const rn = () => { h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x6d2b79f5 | 0; return ((h >>> 0) % 10000) / 10000; };
    for (let i = 0; i < 14; i++) { const x = rn() * size, y = rn() * size * .8, rr = size * (.003 + rn() * .006); soft(g, x, y, rr * 2.4, rr * 2.4, night ? '#bcd0ff' : '#fff2c8', .3 + rn() * .35); }
    g.globalCompositeOperation = 'source-over'; const n = size * 1.5 | 0;
    for (let i = 0; i < n; i++) { g.fillStyle = rn() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; g.fillRect(rn() * size | 0, rn() * size | 0, 1, 1); }
    g.restore();
  }
  // 🏞️ yalnız sahne (figürsüz; sohbet / sahne arka planı): w × h, kare sahne ortadan kırpılır
  function backdrop(key, w, h, night) {
    const S = Math.max(w, h), sq = document.createElement('canvas'); sq.width = sq.height = S;
    scene(sq.getContext('2d'), S, SCENES.includes(key) ? key : PLACE_SCENE[key] || 'studio', !!night, null);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(sq, (S - w) / 2, (S - h) / 2, w, h, 0, 0, w, h);
    return cv;
  }
  // 🎌 çizim stili: 'anime' | 'real' (look() o anki stile göre çizer; değişince görünüşler yeniden hesaplanmalı)
  const setStyle = s => { FIG_STYLE = s === 'real' || s === 'kyo' || s === 'det' ? s : 'anime'; return FIG_STYLE; }, style = () => FIG_STYLE;
  return { draw, look, poseOf, POSES, OUTFIT, GARM, PORTRAIT, FRAMES, SCENES, PLACE_SCENE, EXPRS, exprOf, portrait, backdrop, setStyle, style, drawCached };
})();
