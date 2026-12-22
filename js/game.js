(() => {
  'use strict';
  const CS = window.CS;
  const KEY = 'carmens-stream:v1';
  const OFFLINE_MAX = 8 * 3600;
  const $ = s => document.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];

  /* ---------- state ---------- */
  const fresh = () => ({
    tips: 0, total: 0, gens: {}, tapLv: 0, outfit: 'gunluk', autoOutfit: true,
    got: [], seen: [], stars: 0, season: 1, last: Date.now(), age: false, sound: true, taps: 0, best: 0, theme: 'dark',
    tok: 0, cos: [], deco: [], ach: [],
    daily: { last: -1, streak: 0, n: 0 }, dt: { day: -1, list: [] }, wk: { w: -1, pts: 0, got: [] },
    st: { tippers: 0, lives: 0, primeTaps: 0, tasks: 0, maxView: 0 }
  });
  let noSave = false;
  function load() {
    const f = fresh();
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && typeof s === 'object') {
        const o = Object.assign(f, s);
        ['daily', 'dt', 'wk', 'st'].forEach(k => { o[k] = Object.assign(fresh()[k], s[k] || {}); });
        return o;
      }
    } catch (e) {}
    return f;
  }
  function save() {
    if (noSave) return;
    S.last = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  }
  function reload() { noSave = true; location.reload(); }
  let S = load();
  function applyTheme() {
    const light = S.theme === 'light';
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    $('#themeBtn').textContent = light ? '🌙' : '☀️';
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.content = light ? '#f3f5f8' : '#0d0f13';
  }
  applyTheme();

  /* ---------- numbers & time ---------- */
  const need = n => n <= 1 ? 0 : 40 * Math.pow(1.6, n - 2);
  const levelOf = t => { let n = 1; while (t >= need(n + 1)) n++; return n; };
  let lv = levelOf(S.total);

  const UNITS = ['K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No'];
  function fmt(n) {
    if (!isFinite(n) || n < 0) n = 0;
    if (n < 1000) return n < 100 && n % 1 ? n.toFixed(1).replace(/\.0$/, '') : String(Math.floor(n));
    const e = Math.min(Math.floor(Math.log10(n) / 3), UNITS.length);
    const v = n / Math.pow(1000, e);
    return v.toFixed(v < 10 ? 2 : v < 100 ? 1 : 0) + UNITS[e - 1];
  }
  function dur(sec) {
    const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60);
    return h ? `${h} sa ${m} dk` : `${m} dk`;
  }
  const dayNo = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  const weekNo = () => Math.floor((dayNo() + 3) / 7);
  const theme = () => CS.THEMES[weekNo() % CS.THEMES.length];
  const primeOn = () => { const h = new Date().getHours(); return h >= CS.PRIME.from && h < CS.PRIME.to; };
  const toMidnight = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return (d - Date.now()) / 1000; };
  function seeded(seed) { let s = seed >>> 0; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }

  /* ---------- wardrobe ---------- */
  const costume = id => CS.COSTUMES.find(c => c.id === id);
  const tierTop = () => { let i = 0; CS.OUTFITS.forEach((o, k) => { if (o.lv <= lv) i = k; }); return i; };
  function wornBase() {
    const c = costume(S.outfit);
    if (c && S.cos.includes(c.id)) return c;
    const o = CS.OUTFITS.find(x => x.id === S.outfit);
    if (o && o.lv <= lv) return o;
    return CS.OUTFITS[tierTop()];
  }
  let preview = null, previewUntil = 0;
  const shown = () => (preview && Date.now() < previewUntil) ? preview : wornBase();
  const bonusOf = o => o.bonus || Math.round(CS.OUTFITS[tierTop()].bonus * 110) / 100;
  const chatPool = o => o.chat || CS.CHAT[Math.max(0, CS.OUTFITS.indexOf(o))];

  /* ---------- economy ---------- */
  let boostUntil = 0, combo = 0, lastTap = 0;
  const boostOn = () => Date.now() < boostUntil;
  const decoMult = () => 1 + 0.04 * S.deco.length;
  const achMult = () => 1 + 0.02 * S.ach.length;
  const baseMult = () => bonusOf(wornBase()) * (1 + 0.25 * S.stars) * decoMult() * achMult();
  const mult = () => baseMult() * (boostOn() ? 3 : 1) * (primeOn() ? CS.PRIME.mult : 1);
  const gen = id => CS.GENS.find(g => g.id === id);
  const owned = id => S.gens[id] || 0;
  const unitRate = g => g.rate * Math.pow(2, Math.floor(owned(g.id) / 25));
  const rawPS = () => CS.GENS.reduce((s, g) => s + unitRate(g) * owned(g.id), 0);
  const ps = () => rawPS() * mult();
  const comboMult = () => 1 + Math.min(combo, 50) * 0.01;
  const tapBase = () => (1 + 2 * S.tapLv + rawPS() * 0.03) * mult();
  const tapVal = () => tapBase() * comboMult();
  const tapCost = () => Math.ceil(25 * Math.pow(2.1, S.tapLv));
  const reqCost = r => r.cost * (primeOn() ? CS.PRIME.reqDisc : 1);

  const BULK = [1, 10, 'max'];
  let bulk = 1;
  const costN = (g, n) => g.cost * Math.pow(1.15, owned(g.id)) * (Math.pow(1.15, n) - 1) / 0.15;
  const maxN = g => Math.floor(Math.log(S.tips * 0.15 / (g.cost * Math.pow(1.15, owned(g.id))) + 1) / Math.log(1.15));
  const buyN = g => bulk === 'max' ? Math.max(1, maxN(g)) : bulk;

  /* ---------- photos ---------- */
  const ALL = [];
  CS.PHOTOS.forEach(p => ALL.push(Object.assign({ src: p.star ? 'star' : 'lv', lv: p.lv || 0 }, p)));
  CS.REQUESTS.forEach(r => ALL.push(Object.assign({ src: 'req', lv: r.minLv }, r)));
  CS.SETS.forEach(s => ALL.push(Object.assign({ src: 'set', set: s.id, lv: 0 }, s.bonus)));
  CS.DAILY_PHOTOS.forEach(p => ALL.push(Object.assign({ src: 'daily', lv: 0 }, p)));
  CS.COSTUMES.forEach(c => { if (c.ph) ALL.push(Object.assign({ src: 'cos', cos: c.id, lv: 0 }, c.ph)); });
  CS.THEMES.forEach(t => t.ph.forEach(p => ALL.push(Object.assign({ src: 'wk', th: t.id, lv: 0 }, p))));
  const SRC_ORD = { lv: 0, star: 1, req: 2, set: 3, daily: 4, cos: 5, wk: 6 };
  ALL.sort((a, b) => a.tier - b.tier || SRC_ORD[a.src] - SRC_ORD[b.src] || a.lv - b.lv);
  const phById = id => ALL.find(p => p.id === id);
  function lockLabel(p) {
    switch (p.src) {
      case 'lv': return 'Seviye ' + p.lv;
      case 'star': return '⭐ ' + p.star + ' yıldız';
      case 'req': return '🎁 Özel istek';
      case 'set': return '🗂️ Set bonusu';
      case 'daily': return '📅 7. gün ödülü';
      case 'cos': return '👗 ' + costume(p.cos).n;
      case 'wk': return '📅 ' + CS.THEMES.find(t => t.id === p.th).n;
    }
    return '';
  }
  const srcLabel = p => ({ lv: 'Seviye ' + p.lv, star: '⭐ Sezon ödülü', req: '🎁 Özel istek', set: '🗂️ Set bonusu', daily: '📅 Giriş ödülü', cos: '👗 Kostüm karesi', wk: '📅 Haftalık tema' })[p.src];

  /* ---------- dom ---------- */
  const stage = $('#stage'), upList = $('#upList'), chat = $('#chat'), fx = $('#fx');
  const R = {
    tips: $('#tips'), ps: $('#ps'), lvNum: $('#lvNum'), lvFill: $('#lvFill'), lvNext: $('#lvNext'), nextR: $('#nextR'),
    boost: $('#boost'), combo: $('#combo'), viewers: $('#viewers'), timer: $('#timer'), outfitTag: $('#outfitTag'),
    tok: $('#tok'), prime: $('#prime')
  };

  /* ---------- audio ---------- */
  let ac = null;
  function initAudio() {
    if (ac || !S.sound) return;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
  }
  function tone(f, d, type, vol) {
    if (!S.sound || !ac) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = type || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(vol || 0.05, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
  }
  const blip = () => tone(rand(620, 760), 0.05, 'triangle', 0.03);
  const buySnd = () => tone(440, 0.08, 'square', 0.02);
  const chime = () => { tone(660, 0.15); setTimeout(() => tone(880, 0.15), 110); setTimeout(() => tone(1320, 0.25), 220); };

  /* ---------- character ---------- */
  function charSVG(o) {
    const skin = '#e6b98f', hair = '#e9c46a', c1 = o.c1 || (o.col && o.col[0]) || '#00aff0', c2 = o.c2 || (o.col && o.col[1]) || c1;
    return `<svg viewBox="0 0 200 400" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="100" cy="100" rx="40" ry="72" fill="${hair}"/>
      <rect x="92" y="84" width="16" height="22" fill="${skin}"/>
      <path d="M70 102 Q100 94 130 102 L136 160 Q127 188 134 218 L66 218 Q73 188 64 160 Z" fill="${c1}"/>
      <g stroke="${skin}" stroke-width="14" stroke-linecap="round" fill="none"><path d="M71 106 Q54 152 58 208"/><path d="M129 106 Q146 152 142 208"/></g>
      <g stroke="${c2}" stroke-width="22" stroke-linecap="round" fill="none"><path d="M88 214 L84 384"/><path d="M112 214 L116 384"/></g>
      <circle cx="100" cy="62" r="27" fill="${skin}"/>
      <path d="M73 62 Q74 30 100 32 Q126 30 128 62 Q118 44 100 46 Q84 44 73 62 Z" fill="${hair}"/>
      <circle cx="90" cy="64" r="2.6" fill="#2d6a4f"/><circle cx="110" cy="64" r="2.6" fill="#2d6a4f"/>
      <ellipse cx="100" cy="77" rx="5" ry="2.4" fill="#d6336c"/>
    </svg>`;
  }
  /* Carmen anime figürü (js/vendor/figure.js, Carmen uygulamasının çizicisi) */
  const Fig = window.Stories && window.Stories.Fig;
  const looks = {}, thumbs = {};
  const lookFor = o => looks[o.id] || (looks[o.id] = Fig.look(Object.assign({}, CS.CARMEN, { colors: o.col, outfit: o.fig })));
  const realImg = o => `<img src="img/outfit-${o.id}.png" alt="" onload="this.parentNode.classList.add('hi')" onerror="this.remove()">`;
  function thumbURL(o) {
    if (thumbs[o.id]) return thumbs[o.id];
    const c = document.createElement('canvas'); c.width = 220; c.height = 400;
    const L = lookFor(o);
    Fig.draw(c.getContext('2d'), 110, 392, 370 / L.h, { look: L, pose: 'idle', t: 0.4, lod: 1 });
    return (thumbs[o.id] = c.toDataURL());
  }
  const figure = o => Fig
    ? `<div class="fig"><img class="fc" src="${thumbURL(o)}" alt="">${realImg(o)}</div>`
    : `<div class="fig">${charSVG(o)}${realImg(o)}</div>`;

  let figCv = null, figPose = 'idle', figFrom = null, figFromT = 0, figExpr = null, figExprUntil = 0, figLast = 0;
  const figT0 = performance.now();
  function setPose(p) {
    if (p === figPose) return;
    figFrom = figPose; figFromT = performance.now(); figPose = p;
  }
  function setExpr(e, ms) { figExpr = e; figExprUntil = performance.now() + ms; }
  function drawFig(now) {
    const c = figCv;
    if (!c || !c.offsetParent) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.round(c.clientWidth * dpr), H = Math.round(c.clientHeight * dpr);
    if (!W || !H) return;
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const g = c.getContext('2d'), L = lookFor(shown());
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);
    const o = { look: L, pose: figPose, t: (now - figT0) / 1000 };
    if (figFrom) { const k = (now - figFromT) / 350; if (k < 1) o.from = { pose: figFrom, k }; else figFrom = null; }
    if (now < figExprUntil) o.expr = figExpr;
    // webcam kadrajı: baş tepesi (−100) ile kalça üstü (−46) arası görünür, bacaklar masanın altında kalır
    const k = H / 56;
    Fig.draw(g, W / 2, 102 * k, k * 100 / L.h, o);
  }
  let figCost = 15;
  function figLoop(now) {
    requestAnimationFrame(figLoop);
    if (document.hidden || now - figLast < Math.min(200, Math.max(33, figCost * 2.5))) return;
    figLast = now;
    drawFig(now);
    figCost = figCost * 0.8 + (performance.now() - now) * 0.2;
  }

  let shownOutfit = null;
  function renderChar() {
    const o = shown(), pv = o !== wornBase();
    R.outfitTag.textContent = `${o.ic} ${o.n} · x${bonusOf(wornBase()).toFixed(2)}${pv ? ' · 👀' : ''}`;
    if (shownOutfit === o.id) return;
    shownOutfit = o.id;
    const c = $('#char');
    c.innerHTML = Fig ? `<div class="fig"><canvas></canvas>${realImg(o)}</div>` : figure(o);
    figCv = c.querySelector('canvas');
    if (figCv) drawFig(performance.now());
    c.firstElementChild.animate([{ opacity: 0, transform: 'scale(.95)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 450 });
  }
  function bump() {
    const f = $('#char').firstElementChild;
    if (f) f.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.02) translateY(-.6%)' }, { transform: 'scale(1)' }], { duration: 160 });
    if (Fig && performance.now() > figExprUntil && Math.random() < 0.35) setExpr(pick(['smile', 'wink', 'flirt', 'kiss', 'shy', 'laugh']), 900);
  }

  /* ---------- feedback ---------- */
  function toast(t) {
    const box = $('#toasts');
    while (box.childElementCount > 3) box.firstChild.remove();
    const e = el('div', 'toast', t);
    box.appendChild(e);
    setTimeout(() => e.remove(), 2800);
  }
  function floatAt(x, y, t, cls) {
    while (fx.childElementCount > 45) fx.firstChild.remove();
    const e = el('span', cls || 'fl', t);
    e.style.left = x + 'px'; e.style.top = y + 'px';
    if (cls === 'ht') e.style.setProperty('--dx', rand(-60, 60) + 'px');
    fx.appendChild(e);
    setTimeout(() => e.remove(), 1000);
  }
  function modal(title, html) {
    const m = $('#modal');
    m.innerHTML = `<div class="card"><h3>${title}</h3><p>${html}</p><button class="btn pri" data-close>Tamam</button></div>`;
    m.hidden = false;
  }
  function nameColor(n) { let h = 0; for (const c of n) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 85% 60%)`; }
  function chatMsg(name, text, cls) {
    const m = el('div', 'msg' + (cls ? ' ' + cls : ''));
    m.innerHTML = (name ? `<b style="color:${nameColor(name)}">${name}</b>` : '') + text;
    chat.appendChild(m);
    while (chat.childElementCount > 40) chat.firstChild.remove();
    chat.scrollTop = chat.scrollHeight;
  }
  const sys = t => chatMsg(null, t, 'sys');

  /* ---------- progression ---------- */
  function add(v, quiet) {
    S.tips += v; S.total += v;
    if (!quiet) { task('earn', v); if (live) live.got += v; }
    const n = levelOf(S.total);
    if (n !== lv) { const old = lv; lv = n; onLevel(old, n); }
  }
  function onLevel(old, nw) {
    if (nw <= old) return;
    toast(`⭐ Seviye ${nw}!`); chime();
    sys(`Carmen seviye ${nw} oldu! 🎉`);
    CS.OUTFITS.forEach(o => {
      if (o.lv > old && o.lv <= nw) {
        if (S.autoOutfit) S.outfit = o.id;
        toast(`${o.ic} Yeni kıyafet: ${o.n}`);
        sys(`Carmen üstünü değiştirdi: ${o.n} ${o.ic}`);
      }
    });
    if (CS.DECOR.some(d => d.lv > old && d.lv <= nw)) toast('🛍️ Mağazada yeni dekor açıldı');
    if (CS.COSTUMES.some(c => !c.wk && c.minLv > old && c.minLv <= nw)) toast('👗 Gardıropta yeni kostüm açıldı');
    checkPhotos(true);
    renderChar(); renderUps(); badge();
    if (sheetName && sheetName !== 'gallery') openSheet(sheetName);
  }
  function grant(id, notify = true) {
    if (S.got.includes(id)) return false;
    S.got.push(id);
    const p = phById(id);
    if (notify && p) { toast(`📸 Yeni foto: ${p.t}`); sys('Carmen galeriye yeni bir foto ekledi 📸'); }
    checkSets(notify); badge();
    if (sheetName === 'gallery') shGallery();
    return true;
  }
  function checkSets(notify) {
    CS.SETS.forEach(s => {
      if (!S.got.includes(s.bonus.id) && s.ids.every(i => S.got.includes(i))) {
        S.got.push(s.bonus.id);
        if (notify) { toast(`🗂️ Set tamamlandı: ${s.n}! Bonus kare açıldı`); chime(); }
      }
    });
  }
  function checkPhotos(notify) {
    ALL.forEach(p => { if ((p.src === 'lv' && p.lv <= lv) || (p.src === 'star' && S.stars >= p.star)) grant(p.id, notify); });
    checkSets(notify);
  }
  function nextReward() {
    const l = [...CS.OUTFITS.map(o => [o.lv, '👗']), ...ALL.filter(p => p.src === 'lv').map(p => [p.lv, '📸'])]
      .filter(x => x[0] > lv).sort((a, b) => a[0] - b[0])[0];
    return l ? `${l[1]} Lv ${l[0]}` : '';
  }
  function decor() {
    const has = id => S.deco.includes(id);
    document.querySelectorAll('.room [data-deco]').forEach(e => {
      const on = has(e.dataset.deco);
      if (on === e.hasAttribute('hidden')) on ? e.removeAttribute('hidden') : e.setAttribute('hidden', '');
    });
    $('.room').classList.toggle('led', has('led'));
  }
  function badge() {
    const n = S.got.filter(id => !S.seen.includes(id)).length;
    const b = $('#bdGal'); b.hidden = !n; b.textContent = n;
  }

  /* ---------- daily login / tasks / weekly theme ---------- */
  function dailyState() {
    const d = dayNo(), L = S.daily, can = L.last !== d;
    const streak = can && L.last !== d - 1 ? 0 : L.streak;
    return { can, streak, idx: can ? streak % 7 : (streak + 6) % 7 };
  }
  function claimDaily() {
    const st = dailyState();
    if (!st.can) return;
    const i = st.idx, rw = CS.DAILY_REWARD[i];
    S.daily = { last: dayNo(), streak: st.streak + 1, n: (S.daily.n || 0) + 1 };
    S.tok += rw.tok;
    const tip = Math.max(50 * (i + 1), (rawPS() * baseMult() + tapBase()) * rw.tip);
    add(tip, true);
    let msg = `🎟️ +${rw.tok} · 💎 +${fmt(tip)}`;
    if (rw.photo) {
      const p = CS.DAILY_PHOTOS.find(x => !S.got.includes(x.id));
      if (p) { grant(p.id, false); msg += ` · 📸 ${p.t}`; } else { S.tok += 5; msg += ' · 🎟️ +5'; }
    }
    toast('📅 Giriş ödülü: ' + msg); chime();
    wkPts(20);
  }
  function ensureTasks() {
    const d = dayNo();
    if (S.dt.day === d) return;
    const r = seeded(d * 7919 + 13), pool = CS.TASKS.slice(), list = [];
    while (list.length < 3 && pool.length) {
      const t = pool.splice(Math.floor(r() * pool.length), 1)[0], i = list.length;
      let goal = t.g[i];
      if (t.k === 'earn') goal = Math.max(goal, Math.round(rawPS() * baseMult() * [300, 600, 1200][i] + tapBase() * [200, 400, 800][i]));
      list.push({ k: t.k, goal, prog: 0, done: false, claimed: false, tok: [3, 4, 6][i] });
    }
    S.dt = { day: d, list };
  }
  function taskText(t) {
    const def = CS.TASKS.find(x => x.k === t.k);
    return def.n.replace('{g}', t.k === 'earn' ? fmt(t.goal) : t.goal);
  }
  function task(k, n = 1) {
    ensureTasks();
    S.dt.list.forEach(t => {
      if (t.k !== k || t.done) return;
      t.prog = k === 'combo' ? Math.max(t.prog, n) : t.prog + n;
      if (t.prog >= t.goal) { t.prog = t.goal; t.done = true; toast('✅ Görev tamamlandı: ' + taskText(t)); }
    });
  }
  function claimTask(i) {
    ensureTasks();
    const t = S.dt.list[i];
    if (!t || !t.done || t.claimed) return;
    t.claimed = true; S.tok += t.tok; S.st.tasks++;
    const tip = Math.max(100, (rawPS() * baseMult() + tapBase()) * 120);
    add(tip, true);
    toast(`📋 Görev ödülü: 🎟️ +${t.tok} · 💎 +${fmt(tip)}`); buySnd();
    wkPts(20);
  }
  function ensureWeek() { const w = weekNo(); if (S.wk.w !== w) S.wk = { w, pts: 0, got: [] }; }
  function wkPts(n) {
    ensureWeek();
    S.wk.pts += n;
    const th = theme();
    CS.THEME_GOALS.forEach((g, i) => {
      if (S.wk.pts < g || S.wk.got.includes(i)) return;
      S.wk.got.push(i);
      if (i === 0) {
        if (!S.cos.includes(th.cos)) S.cos.push(th.cos);
        toast(`${th.ic} Tema kostümü kazanıldı: ${costume(th.cos).n}`);
        sys(`Carmen'in gardırobuna ${costume(th.cos).n} eklendi ${th.ic}`);
      } else grant(th.ph[i - 1].id);
      chime();
    });
  }

  /* ---------- achievements ---------- */
  function metric(m) {
    switch (m) {
      case 'taps': return S.taps;
      case 'best': return S.best;
      case 'lv': return lv;
      case 'photos': return S.got.length;
      case 'nude': return S.got.some(id => { const p = phById(id); return p && p.tier >= 3; }) ? 1 : 0;
      case 'sets': return CS.SETS.filter(s => S.got.includes(s.bonus.id)).length;
      case 'total': return S.total;
      case 'viewers': return S.st.maxView;
      case 'reqs': return CS.REQUESTS.filter(r => S.got.includes(r.id)).length;
      case 'tippers': return S.st.tippers;
      case 'lives': return S.st.lives;
      case 'streak': return S.daily.streak;
      case 'cos': return S.cos.length;
      case 'deco': return S.deco.length;
      case 'primeTaps': return S.st.primeTaps;
      case 'tasks': return S.st.tasks;
      case 'stars': return S.stars;
    }
    return 0;
  }
  function checkAch() {
    CS.ACH.forEach(a => {
      if (S.ach.includes(a.id) || metric(a.m) < a.v) return;
      S.ach.push(a.id); S.tok += a.tok;
      toast(`🏆 Başarım: ${a.n} (+${a.tok} 🎟️)`); chime();
      sys(`🏆 Başarım açıldı: ${a.n}`);
    });
  }

  /* ---------- upgrades ---------- */
  let revealed = 0;
  function revealCount() {
    let n = 1;
    for (let i = 1; i < CS.GENS.length; i++) {
      if (owned(CS.GENS[i - 1].id) > 0 || S.total >= CS.GENS[i].cost * 0.4) n = i + 1; else break;
    }
    return n;
  }
  function upItem(k) {
    const g = k === 'tap' ? CS.TAP : gen(k);
    const ow = k === 'tap' ? 'Lv ' + S.tapLv : owned(k);
    return `<button class="up${k === 'tap' ? ' tap' : ''}" data-k="${k}"><div class="ic">${g.ic}</div><div><div class="nm">${g.n} <span class="ow">${ow}</span></div><div class="sub" data-s></div></div><div class="cost" data-c></div></button>`;
  }
  function renderUps() {
    revealed = revealCount();
    let h = upItem('tap');
    CS.GENS.forEach((g, i) => {
      if (i < revealed) h += upItem(g.id);
      else if (i === revealed) h += `<div class="up hid"><div class="ic">❔</div><div><div class="nm">???</div><div class="sub">${fmt(g.cost * 0.4)} toplam bahşişte açılır</div></div><div></div></div>`;
    });
    upList.innerHTML = h;
    refreshUps();
  }
  function refreshUps() {
    if (revealCount() !== revealed) return renderUps();
    const m = mult();
    upList.querySelectorAll('[data-k]').forEach(b => {
      const k = b.dataset.k;
      let cost, sub, lbl;
      if (k === 'tap') {
        cost = tapCost();
        sub = `+${fmt(tapBase())} / tık → +${fmt((tapBase() / m + 2) * m)}`;
        lbl = '💎 ' + fmt(cost);
      } else {
        const g = gen(k), n = buyN(g), o = owned(k);
        cost = costN(g, n);
        sub = `+${fmt(unitRate(g) * m)}/sn · x2'ye ${25 - o % 25}`;
        lbl = (n > 1 ? `x${n} ` : '') + '💎 ' + fmt(cost);
      }
      b.querySelector('[data-s]').textContent = sub;
      b.querySelector('[data-c]').textContent = lbl;
      b.classList.toggle('ok', S.tips >= cost);
      b.classList.toggle('no', S.tips < cost);
    });
    $('#bdReq').hidden = !CS.REQUESTS.some(r => !S.got.includes(r.id) && lv >= r.minLv && S.tips >= reqCost(r));
    $('#bdShop').hidden = !CS.DECOR.some(d => !S.deco.includes(d.id) && lv >= d.lv && (!d.req || S.deco.includes(d.req)) && S.tips >= d.cost);
    ensureTasks();
    $('#bdEv').hidden = !(dailyState().can || S.dt.list.some(t => t.done && !t.claimed));
  }
  upList.addEventListener('click', e => {
    const b = e.target.closest('[data-k]');
    if (!b) return;
    initAudio();
    const k = b.dataset.k;
    if (k === 'tap') {
      const c = tapCost();
      if (S.tips < c) return;
      S.tips -= c; S.tapLv++;
      task('buy');
    } else {
      const g = gen(k), n = buyN(g), c = costN(g, n);
      if (S.tips < c) return;
      S.tips -= c; S.gens[k] = owned(k) + n;
      task('buy', n);
    }
    buySnd(); renderUps(); hud();
  });
  $('#bulk').addEventListener('click', e => {
    bulk = BULK[(BULK.indexOf(bulk) + 1) % BULK.length];
    e.currentTarget.textContent = bulk === 'max' ? 'MAX' : 'x' + bulk;
    refreshUps();
  });

  /* ---------- tapping ---------- */
  stage.addEventListener('pointerdown', e => {
    if (e.target.closest('.tipper')) return;
    initAudio();
    const now = performance.now();
    combo = now - lastTap < 650 ? combo + 1 : 1;
    lastTap = now;
    if (combo > S.best) S.best = combo;
    const v = tapVal();
    add(v); S.taps++;
    task('tap'); task('combo', combo); wkPts(1);
    if (primeOn()) S.st.primeTaps++;
    floatAt(e.clientX, e.clientY, '+' + fmt(v));
    if (Math.random() < 0.5) floatAt(e.clientX + rand(-20, 20), e.clientY, pick(['💙', '💎', '🔥', '💋', '✨']), 'ht');
    bump(); blip();
  });

  /* ---------- big tipper event ---------- */
  function scheduleTipper() { setTimeout(spawnTipper, rand(30000, 75000)); }
  function spawnTipper() {
    if (document.hidden) return scheduleTipper();
    const t = el('button', 'tipper', pick(CS.TIPPERS));
    t.style.left = rand(12, 68) + '%';
    t.style.top = rand(30, 58) + '%';
    const tm = setTimeout(() => { t.remove(); scheduleTipper(); }, 9000);
    t.addEventListener('pointerdown', e => {
      e.stopPropagation();
      initAudio();
      clearTimeout(tm);
      const bonus = Math.max(ps() * 15, tapVal() * 25, 50);
      add(bonus);
      boostUntil = Date.now() + 30000;
      S.st.tippers++; task('tipper');
      floatAt(e.clientX, e.clientY, '+' + fmt(bonus), 'fl big');
      setExpr('kiss', 1500);
      toast('⚡ 30 saniye x3 bahşiş!'); chime();
      chatMsg(pick(CS.NAMES), `💎 <span class="g">${fmt(bonus)}</span> dev bahşiş gönderdi! 💸`, 'tip');
      t.remove();
      scheduleTipper();
    });
    stage.appendChild(t);
  }

  /* ---------- live requests ---------- */
  let live = null;
  function scheduleLive(ms) { setTimeout(startLive, ms || rand(100000, 200000)); }
  function startLive() {
    if (document.hidden || live || lv < 2) return scheduleLive(30000);
    const cur = CS.OUTFITS.indexOf(wornBase()), base = cur >= 0 ? cur : tierTop();
    const max = base >= CS.OUTFITS.length - 1, idx = Math.min(CS.OUTFITS.length - 1, base + 1);
    const target = Math.max(80, Math.round(rawPS() * baseMult() * 35 + tapBase() * 90));
    live = { target, got: 0, until: Date.now() + 60000, idx, max, text: max ? CS.LIVE_MAX : CS.LIVE_ASK[idx] };
    $('#liveT').textContent = `🎯 ${fmt(target)} 💎 topla → ${live.text}`;
    $('#live').hidden = false;
    sys('🎯 Canlı istek: ' + live.text);
    chatMsg(pick(CS.NAMES), 'Hadi millet bahşişleri yağdırın! 🔥');
  }
  function liveTick() {
    if (!live) return;
    const left = live.until - Date.now();
    $('#liveFill').style.width = Math.min(100, live.got / live.target * 100) + '%';
    $('#liveN').textContent = `${fmt(live.got)} / ${fmt(live.target)} · ${Math.max(0, Math.ceil(left / 1000))} sn`;
    if (live.got >= live.target) {
      const L = live; live = null; $('#live').hidden = true;
      const bonus = L.target * 0.5;
      add(bonus, true); S.tok += 1; S.st.lives++;
      task('live'); wkPts(30);
      preview = CS.OUTFITS[L.idx]; previewUntil = Date.now() + 45000;
      if (L.max) boostUntil = Math.max(boostUntil, Date.now() + 20000);
      renderChar(); setExpr('wink', 1500);
      toast(`🎯 İstek başarıldı! +${fmt(bonus)} 💎 · +1 🎟️`); chime();
      sys('Carmen isteği yerine getirdi 😈 (45 sn)');
      scheduleLive();
    } else if (left <= 0) {
      live = null; $('#live').hidden = true;
      toast('⌛ Canlı istek kaçtı');
      sys('İstek süresi doldu 😔');
      scheduleLive();
    }
  }

  /* ---------- chat & viewers ---------- */
  let lastLine = '';
  function chatLoop() {
    if (!document.hidden) {
      const name = pick(CS.NAMES) + (Math.random() < 0.4 ? Math.floor(rand(1, 99)) : '');
      const pool = chatPool(shown());
      if (Math.random() < 0.13 && S.total > 20) {
        const amt = Math.max(1, Math.round(ps() * rand(3, 8) + (1 + 2 * S.tapLv) * rand(2, 6)));
        add(amt);
        const ask = Math.random() < 0.5 ? ` “${pick(pool)}”` : '';
        chatMsg(name, `💎 <span class="g">${fmt(amt)}</span> bahşiş gönderdi!${ask}`, 'tip');
      } else {
        let t = pick(pool);
        if (t === lastLine) t = pool[(pool.indexOf(t) + 1) % pool.length];
        lastLine = t;
        chatMsg(name, t);
      }
    }
    setTimeout(chatLoop, rand(1000, 3400) / Math.min(2.2, 1 + lv / 30) / (primeOn() ? 1.3 : 1));
  }
  let viewers = 0;
  function viewersTick() {
    const target = (4 + 9 * Math.pow(lv, 1.75)) * bonusOf(wornBase()) * (boostOn() ? 1.6 : 1) * (1 + 0.1 * S.stars) *
      (primeOn() ? CS.PRIME.viewers : 1) * (1 + 0.05 * S.deco.length);
    viewers = viewers ? viewers + (target * rand(0.94, 1.06) - viewers) * 0.35 : target;
    if (viewers > S.st.maxView) S.st.maxView = Math.round(viewers);
    R.viewers.textContent = '👁 ' + fmt(Math.round(viewers));
  }

  /* ---------- hud & loop ---------- */
  const started = Date.now();
  const p2 = n => String(n).padStart(2, '0');
  const hm = s => `${Math.floor(s / 3600)} sa ${p2(Math.floor(s % 3600 / 60))} dk`;
  function hud() {
    R.tips.textContent = '💎 ' + fmt(S.tips);
    R.ps.textContent = '+' + fmt(ps()) + ' / sn';
    R.tok.textContent = '🎟️ ' + S.tok;
    const a = need(lv), b = need(lv + 1);
    R.lvFill.style.width = Math.min(100, (S.total - a) / (b - a) * 100) + '%';
    R.lvNum.textContent = 'Lv ' + lv;
    R.lvNext.textContent = `Lv ${lv + 1} için ${fmt(b - S.total)} 💎`;
    const nr = nextReward();
    R.nextR.textContent = nr ? '🎁 Sonraki: ' + nr : '';
    R.nextR.hidden = !nr;
    if (boostOn()) { R.boost.hidden = false; R.boost.textContent = `⚡ x3 · ${Math.ceil((boostUntil - Date.now()) / 1000)} sn`; }
    else R.boost.hidden = true;
    if (combo >= 5) { R.combo.textContent = `x${combo} KOMBO`; R.combo.style.opacity = 1; }
    else R.combo.style.opacity = 0;
    const pr = primeOn();
    R.prime.textContent = pr ? `🌙 PRIME x${CS.PRIME.mult}` : `🌙 ${p2(CS.PRIME.from)}:00`;
    R.prime.classList.toggle('prime', pr);
    const s = Math.floor((Date.now() - started) / 1000);
    R.timer.textContent = (s >= 3600 ? Math.floor(s / 3600) + ':' : '') + p2(Math.floor(s % 3600 / 60)) + ':' + p2(s % 60);
  }

  let lastT = performance.now(), acc = 0, secAcc = 0, wkAcc = 0, achAcc = 0;
  function tick() {
    const now = performance.now();
    const dt = Math.min((now - lastT) / 1000, OFFLINE_MAX);
    lastT = now;
    if (dt > 30) {
      const g = rawPS() * baseMult() * dt;
      if (g > 0) { add(g, true); toast(`🌙 Sen yokken +${fmt(g)} 💎`); }
    } else {
      const p = ps();
      if (p > 0) add(p * dt);
      if (!document.hidden && (wkAcc += dt) >= 10) { wkAcc = 0; wkPts(1); }
    }
    if (combo && now - lastTap > 900) combo = 0;
    if (preview && Date.now() >= previewUntil) { preview = null; renderChar(); }
    setPose(boostOn() ? 'dance' : combo >= 15 ? 'wave' : 'idle');
    hud(); liveTick();
    if ((acc += dt) >= 0.25) { acc = 0; refreshUps(); }
    if ((achAcc += dt) >= 2) { achAcc = 0; checkAch(); }
    if ((secAcc += dt) >= 1) {
      secAcc = 0;
      balance();
      if (sheetName === 'requests') shRequests();
      else if (sheetName === 'shop') shShop();
      else if (sheetName === 'events') shEvents();
    }
  }

  function offline() {
    const sec = Math.min((Date.now() - S.last) / 1000, OFFLINE_MAX);
    if (sec < 30) return;
    const g = rawPS() * baseMult() * sec;
    if (g <= 0) return;
    add(g, true);
    modal('🌙 Tekrar hoş geldin!', `Sen yokken ${dur(sec)} geçti.<br>Fanların <b>${fmt(g)} 💎</b> bahşiş bıraktı.`);
  }

  /* ---------- sheets ---------- */
  let sheetName = null, galTier = 0, ofTab = 'tier';
  const SHEETS = {
    outfits: ['👗', 'Kıyafetler'], gallery: ['📸', 'Galeri'], requests: ['🎁', 'Özel İstekler'], settings: ['⚙️', 'Ayarlar'],
    events: ['📅', 'Etkinlikler'], shop: ['🛍️', 'Dekor Mağazası'], ach: ['🏆', 'Başarımlar']
  };
  const TASK_IC = { tap: '👆', combo: '⚡', buy: '⬆️', earn: '💎', tipper: '💸', live: '🎯', wear: '👗', photo: '📸' };
  const tabBtn = (on, act, t, label, n) => `<button class="tab${on ? ' on' : ''}" data-act="${act}" data-t="${t}">${label}${n != null ? ` <span class="n">${n}</span>` : ''}</button>`;
  const sub = t => { $('#shSub').textContent = t; };
  function balance() { if (sheetName) $('#shBal').innerHTML = `<span class="chip acc">💎 ${fmt(S.tips)}</span><span class="chip gold">🎟️ ${S.tok}</span>`; }
  function openSheet(name) {
    const first = sheetName !== name;
    sheetName = name;
    $('#shIc').textContent = SHEETS[name][0];
    $('#shTitle').textContent = SHEETS[name][1];
    $('#sheet').hidden = false;
    balance();
    ({ outfits: shOutfits, gallery: shGallery, requests: shRequests, settings: shSettings, events: shEvents, shop: shShop, ach: shAch })[name]();
    if (first) $('#shBody').scrollTop = 0;
  }
  function closeSheet() { sheetName = null; $('#sheet').hidden = true; }

  function shOutfits() {
    const w = wornBase(), cb = bonusOf({});
    sub(`Giyilen: ${w.ic} ${w.n} · x${bonusOf(w).toFixed(2)} bahşiş`);
    $('#shTools').innerHTML = tabBtn(ofTab === 'tier', 'oft', 'tier', '👗 Aşamalar', `${CS.OUTFITS.filter(o => o.lv <= lv).length}/${CS.OUTFITS.length}`) +
      tabBtn(ofTab === 'cos', 'oft', 'cos', '🎭 Kostümler', `${S.cos.length}/${CS.COSTUMES.length}`) +
      `<button class="tab sw${S.autoOutfit ? ' on' : ''}" data-act="auto">${S.autoOutfit ? '✓' : '○'} Yeniyi otomatik giy</button>`;
    if (ofTab === 'tier') {
      $('#shBody').innerHTML = `<div class="intro"><span>🔥</span><div>Seviye atladıkça Carmen daha cesur kıyafetler giyer. Daha cesur kıyafet = <b>daha çok izleyici ve bahşiş</b>. Açtığın her kıyafeti istediğin zaman giyebilirsin.</div></div><div class="grid ofs">` +
        CS.OUTFITS.map(o => {
          const open = o.lv <= lv, on = o.id === w.id;
          const rib = on ? '<span class="rib">✓ Giyiliyor</span>' : open ? '' : `<span class="rib dark">Lv ${o.lv}</span>`;
          return `<button class="of${open ? '' : ' lock'}${on ? ' on' : ''}" data-act="of" data-id="${o.id}"${open ? '' : ' disabled'}>
            <div class="th">${figure(o)}${rib}</div><div class="meta"><b>${o.ic} ${o.n}</b><span class="bn">x${o.bonus.toFixed(2)} bahşiş</span>
            <small>${open ? o.d : 'Seviye ' + o.lv + '\'de açılır'}</small></div></button>`;
        }).join('') + '</div>';
      return;
    }
    const th = theme();
    const card = c => {
      const own = S.cos.includes(c.id), on = c.id === w.id;
      let cls = '', rib = '', foot, dis = false;
      if (own) { foot = `<span class="bn">x${cb.toFixed(2)} bahşiş</span>`; if (on) rib = '<span class="rib">✓ Giyiliyor</span>'; }
      else if (c.wk) { cls = ' lock'; dis = true; rib = '<span class="rib gold">📅 Tema</span>'; foot = `<span class="wk">${th.cos === c.id ? '🔥 Bu hafta kazanılabilir!' : 'Haftalık tema ödülü'}</span>`; }
      else if (lv < c.minLv) { cls = ' lock'; dis = true; rib = `<span class="rib dark">Lv ${c.minLv}</span>`; foot = `<span class="price no">🎟️ ${c.cost}</span>`; }
      else { cls = ' buy'; foot = `<span class="price${S.tok < c.cost ? ' no' : ''}">🎟️ ${c.cost}${S.tok < c.cost ? ` · ${c.cost - S.tok} eksik` : ''}</span>`; }
      return `<button class="of${cls}${on ? ' on' : ''}" data-act="cos" data-id="${c.id}"${dis ? ' disabled' : ''}>
        <div class="th">${figure(c)}${rib}</div><div class="meta"><b>${c.ic} ${c.n}</b>${foot}<small>${c.d}${c.ph ? ' · 📸 özel kare' : ''}</small></div></button>`;
    };
    $('#shBody').innerHTML = `<div class="intro"><span>🎟️</span><div>Kostümler jetonla alınır ve <b>x${cb.toFixed(2)} bahşiş</b> verir (en iyi kıyafet aşamanın x1.1'i). Her kostümün kendi sohbeti ve özel bir karesi var. Jeton: günlük giriş, görevler, başarımlar, canlı istekler.</div></div>
      <div class="hsec"><span>🛒 Gardırop</span><span>${CS.COSTUMES.filter(c => !c.wk && S.cos.includes(c.id)).length}/${CS.COSTUMES.filter(c => !c.wk).length}</span></div>
      <div class="grid ofs">${CS.COSTUMES.filter(c => !c.wk).map(card).join('')}</div>
      <div class="hsec"><span>📅 Haftalık tema kostümleri</span><span>${CS.COSTUMES.filter(c => c.wk && S.cos.includes(c.id)).length}/${CS.COSTUMES.filter(c => c.wk).length}</span></div>
      <div class="grid ofs">${CS.COSTUMES.filter(c => c.wk).map(card).join('')}</div>`;
  }
  function photoCard(p, bonus) {
    const T = CS.TIERS[p.tier], bc = bonus ? ' bonus' : '';
    if (S.got.includes(p.id)) {
      return `<button class="pc t${p.tier}${bc}" data-ic="${T.ic}" data-act="ph" data-id="${p.id}">${S.seen.includes(p.id) ? '' : '<i class="new">YENİ</i>'}
        <span class="tb">${bonus ? '★ Bonus' : T.ic + ' ' + T.n}</span><span class="src">${srcLabel(p)}</span><b>${p.t}</b><small>${p.d}</small></button>`;
    }
    return `<div class="pc t${p.tier} lock${bc}" data-ic="${T.ic}"><span class="tb">${bonus ? '★ Bonus' : T.ic + ' ' + T.n}</span><div class="lk"><i>🔒</i></div>
      <b>${lockLabel(p)}</b><small class="blur">${'▇▇ '.repeat(10)}</small></div>`;
  }
  function shGallery() {
    const n = ALL.filter(p => S.got.includes(p.id)).length;
    const cnt = t => `${ALL.filter(p => p.tier === t && S.got.includes(p.id)).length}/${ALL.filter(p => p.tier === t).length}`;
    sub(`${n} / ${ALL.length} kare açıldı · ${S.got.filter(id => !S.seen.includes(id)).length} yeni`);
    $('#shTools').innerHTML = tabBtn(galTier === 0, 'gt', 0, 'Tümü', `${n}/${ALL.length}`) +
      [1, 2, 3, 4].map(t => tabBtn(galTier === t, 'gt', t, CS.TIERS[t].ic + ' ' + CS.TIERS[t].n, cnt(t))).join('') +
      tabBtn(galTier === 's', 'gt', 's', '🗂️ Setler', `${CS.SETS.filter(s => S.got.includes(s.bonus.id)).length}/${CS.SETS.length}`);
    let body;
    if (galTier === 's') {
      body = `<div class="intro"><span>🗂️</span><div>Bir setin 4 karesini topla, <b>bonus kareyi</b> aç. Set kareleri seviye ve özel isteklerden gelir.</div></div>` +
        CS.SETS.map(s => {
          const k = s.ids.filter(i => S.got.includes(i)).length, done = S.got.includes(s.bonus.id);
          return `<div class="setrow"><h4><span>${s.ic} ${s.n}</span><small>${done ? '✓ Bonus açıldı' : `${k}/4 · tamamla → bonus kare`}</small></h4>
            <div class="pbar gold"><i style="width:${k * 25}%"></i></div>
            <div class="grid gal">${[...s.ids, s.bonus.id].map(id => photoCard(phById(id), id === s.bonus.id)).join('')}</div></div>`;
        }).join('');
    } else {
      const list = ALL.filter(p => !galTier || p.tier === galTier), got = list.filter(p => S.got.includes(p.id)), lock = list.filter(p => !S.got.includes(p.id));
      body = `<div class="intro"><span>📸</span><div>Kareler <b>seviye</b>, <b>özel istek</b>, <b>set</b>, <b>giriş ödülü</b>, <b>kostüm</b> ve <b>haftalık temalarla</b> gelir. Kilitli kartın altında nereden açılacağı yazar.</div></div>` +
        (got.length ? `<div class="hsec"><span>✨ Açılanlar</span><span>${got.length}</span></div><div class="grid gal">${got.map(p => photoCard(p, p.src === 'set')).join('')}</div>` : '') +
        (lock.length ? `<div class="hsec"><span>🔒 Kilitli</span><span>${lock.length}</span></div><div class="grid gal">${lock.map(p => photoCard(p, p.src === 'set')).join('')}</div>` : '');
    }
    $('#shBody').innerHTML = body;
  }
  function shRequests() {
    const pr = primeOn(), done = CS.REQUESTS.filter(r => S.got.includes(r.id)).length;
    sub(`${done} / ${CS.REQUESTS.length} istek yerine getirildi${pr ? ' · 🌙 Prime: %30 indirim' : ''}`);
    $('#shTools').innerHTML = '';
    $('#shBody').innerHTML = `<div class="intro"><span>💌</span><div>Fanların Carmen'den özel kareler istiyor. Bahşiş harca, kare galerine eklensin.${pr ? ' <b>Prime time: tüm istekler %30 indirimli!</b>' : ` Akşam ${p2(CS.PRIME.from)}:00'dan sonra istekler %30 indirimli.`}</div></div><div class="rqs">` +
      CS.REQUESTS.map(r => {
        const got = S.got.includes(r.id), open = lv >= r.minLv, T = CS.TIERS[r.tier], c = reqCost(r);
        const btn = got ? `<button class="btn" data-act="ph" data-id="${r.id}">📸 Gör</button>`
          : open ? `<button class="btn pri" data-act="req" data-id="${r.id}"${S.tips >= c ? '' : ' disabled'}>💎 ${fmt(c)}</button>`
          : `<button class="btn" disabled>🔒 Lv ${r.minLv}</button>`;
        const note = got ? '✓ Galeride' : !open ? `Seviye ${r.minLv}'de açılır` : S.tips >= c ? 'Gönderilmeye hazır' : `${fmt(c - S.tips)} 💎 eksik`;
        return `<div class="rq t${r.tier}${got ? ' done' : ''}"><div class="rq-top"><div class="av" style="background:${nameColor(r.who)}">${r.who[0].toUpperCase()}</div>
          <div class="rq-who"><b>${r.who}</b><small>özel istek gönderdi</small></div><span class="tchip">${T.ic} ${T.n}</span></div>
          <div class="bubble">“${r.ask}”</div><div class="rq-foot"><span>${note}</span>${btn}</div></div>`;
      }).join('') + '</div>';
  }
  function shEvents() {
    ensureTasks(); ensureWeek();
    const ds = dailyState(), th = theme(), goals = CS.THEME_GOALS, maxG = goals[goals.length - 1], pr = primeOn();
    const ready = (ds.can ? 1 : 0) + S.dt.list.filter(t => t.done && !t.claimed).length;
    sub(`🔥 Seri ${ds.streak} gün · ${ready ? ready + ' ödül seni bekliyor' : 'Tüm ödüller alındı'}`);
    $('#shTools').innerHTML = '';
    const days = CS.DAILY_REWARD.map((r, i) => {
      const done = ds.can ? i < ds.idx : i <= ds.idx, now = ds.can && i === ds.idx;
      return `<div class="day${done ? ' done' : ''}${now ? ' now' : ''}${r.photo ? ' big' : ''}"><b>${i + 1}. gün</b><span class="em">${r.photo ? '📸' : '💎'}</span><span class="rw">🎟️ ${r.tok}</span></div>`;
    }).join('');
    const tasks = S.dt.list.map((t, i) => `<div class="task${t.done ? ' done' : ''}${t.claimed ? ' claimed' : ''}"><div class="tic">${TASK_IC[t.k] || '📋'}</div>
        <div class="tt"><span>${taskText(t)}</span><div class="pbar"><i style="width:${Math.min(100, t.prog / t.goal * 100)}%"></i></div>
        <small>${t.k === 'earn' ? fmt(t.prog) + ' / ' + fmt(t.goal) : t.prog + ' / ' + t.goal} · ${['Kolay', 'Orta', 'Zor'][i]}</small></div>
        ${t.claimed ? '<span class="state ok">✓ Alındı</span>' : `<button class="btn${t.done ? ' gold' : ''}" data-act="task" data-i="${i}"${t.done ? '' : ' disabled'}>🎟️ ${t.tok}</button>`}</div>`).join('');
    const marks = goals.map((g, i) => `<span class="ms${S.wk.got.includes(i) ? ' ok' : ''}" style="left:${g / maxG * 100}%">${i === 0 ? '👗' : '📸'}</span>`).join('');
    const ml = goals.map((g, i) => {
      const ok = S.wk.got.includes(i), nm = i === 0 ? costume(th.cos).n : th.ph[i - 1].t;
      return `<div class="${ok ? 'ok' : ''}"><span>${ok ? '✓ Kazanıldı' : g + ' puan'}</span><b>${i === 0 ? '👗' : '📸'} ${nm}</b></div>`;
    }).join('');
    const wkLeft = 6 - ((dayNo() + 3) % 7);
    const nowD = new Date(), prEnd = new Date(nowD); prEnd.setHours(CS.PRIME.to, 0, 0, 0);
    const prStart = new Date(nowD); prStart.setHours(CS.PRIME.from, 0, 0, 0); if (prStart <= nowD) prStart.setDate(prStart.getDate() + 1);
    const cd = s => `${p2(Math.floor(s / 3600))}:${p2(Math.floor(s % 3600 / 60))}:${p2(Math.floor(s % 60))}`;
    $('#shBody').innerHTML = `<div class="ev-grid">
      <div class="card2 hero"><h3>📅 Günlük giriş <span class="sub">Seri: ${ds.streak} gün</span></h3>
        <div class="days">${days}</div>
        ${ds.can ? '<button class="btn pri wide" data-act="daily">🎁 Bugünün ödülünü al</button>' : `<p>✓ Bugünkü ödül alındı. Yeni ödül ${hm(toMidnight())} sonra. Bir gün kaçırırsan seri sıfırlanır; 7. gün özel foto!</p>`}</div>
      <div class="card2"><h3>📋 Günlük görevler <span class="sub">Yenilenme: ${hm(toMidnight())}</span></h3><div class="tasks">${tasks}</div></div>
      <div class="card2 theme"><h3>${th.ic} ${th.n} <span class="sub">${wkLeft} gün ${hm(toMidnight())} kaldı</span></h3>
        <p>${th.d} Tıkla, yayında kal, görev ve canlı istek tamamla: tema puanı topla. Kaçırırsan bu tema 4 hafta sonra döner.</p>
        <div class="track"><div class="pbar pink"><i style="width:${Math.min(100, S.wk.pts / maxG * 100)}%"></i></div>${marks}</div>
        <div class="ms-l">${ml}</div><p>⭐ Bu hafta <b>${S.wk.pts}</b> puan</p></div>
      <div class="card2 prime${pr ? ' on' : ''}"><h3>🌙 Prime time <span class="sub">Her akşam ${p2(CS.PRIME.from)}:00 – ${p2(CS.PRIME.to % 24)}:00</span></h3>
        <div><small class="mut">${pr ? 'Bitmesine' : 'Başlamasına'}</small><div class="bigclock">${cd(((pr ? prEnd : prStart) - nowD) / 1000)}</div></div>
        <div class="perks"><span class="chip acc">💎 x${CS.PRIME.mult} bahşiş</span><span class="chip acc">👁 x${CS.PRIME.viewers} izleyici</span><span class="chip gold">🎁 İstekler %${Math.round((1 - CS.PRIME.reqDisc) * 100)} indirimli</span><span class="chip">💬 Hareketli sohbet</span></div></div>
    </div>`;
  }
  function shShop() {
    sub(`${S.deco.length} / ${CS.DECOR.length} dekor · şu an +%${S.deco.length * 4} bahşiş`);
    $('#shTools').innerHTML = '';
    const item = d => {
      const own = S.deco.includes(d.id), lockLv = lv < d.lv, lockReq = d.req && !S.deco.includes(d.req), can = !own && !lockLv && !lockReq;
      const right = own ? '<span class="state ok">✓ Odada</span>'
        : lockLv ? `<span class="state">🔒 Lv ${d.lv}</span>`
        : lockReq ? '<span class="state">🔒 Önce raf</span>'
        : `<button class="btn pri" data-act="deco" data-id="${d.id}"${S.tips >= d.cost ? '' : ' disabled'}>💎 ${fmt(d.cost)}</button>`;
      return `<div class="item v${own ? ' own' : ''}${lockLv || lockReq ? ' lock' : ''}${can && S.tips >= d.cost ? ' can' : ''}">
        <div class="ihead"><div class="ii">${d.ic}</div><div class="it"><b>${d.n}</b><small>${d.d}</small></div></div>
        <div class="ifoot"><span class="eff">+%4 💎 · +%5 👁</span>${right}</div></div>`;
    };
    const avail = CS.DECOR.filter(d => !S.deco.includes(d.id)), own = CS.DECOR.filter(d => S.deco.includes(d.id));
    $('#shBody').innerHTML = `<div class="intro"><span>🛋️</span><div>Odanı döşe: her dekor yayında görünür ve kalıcı olarak <b>+%4 bahşiş</b>, <b>+%5 izleyici</b> getirir. Oyuncaklar için önce raf gerekir.</div></div>` +
      (avail.length ? `<div class="hsec"><span>🛒 Satışta</span><span>${avail.length}</span></div><div class="shop">${avail.map(item).join('')}</div>` : '') +
      (own.length ? `<div class="hsec"><span>✓ Odanda</span><span>${own.length}</span></div><div class="shop">${own.map(item).join('')}</div>` : '');
  }
  function shAch() {
    const n = S.ach.length, pct = Math.round(n / CS.ACH.length * 100);
    sub(`${n} / ${CS.ACH.length} başarım · +%${n * 2} kalıcı bahşiş`);
    $('#shTools').innerHTML = '';
    const item = a => {
      const got = S.ach.includes(a.id), v = metric(a.m), p = Math.min(100, v / a.v * 100);
      return `<div class="item${got ? ' got' : ''}"><div class="ii">${a.ic}</div><div class="it"><b>${a.n}</b><small>${a.d}</small>
        ${got ? '<small class="state ok">✓ Tamamlandı</small>' : `<div class="pbar gold"><i style="width:${p}%"></i></div><small>${fmt(Math.min(v, a.v))} / ${fmt(a.v)}</small>`}</div>
        <span class="state${got ? ' ok' : ''}">🎟️ ${a.tok}</span></div>`;
    };
    const todo = CS.ACH.filter(a => !S.ach.includes(a.id)).sort((a, b) => metric(b.m) / b.v - metric(a.m) / a.v), done = CS.ACH.filter(a => S.ach.includes(a.id));
    $('#shBody').innerHTML = `<div class="sumbar"><div class="ring" style="--p:${pct}"><span>%${pct}</span></div>
        <div class="st"><span>Tamamlanan</span><b>${n} / ${CS.ACH.length}</b></div><div class="st"><span>Kalıcı bonus</span><b>+%${n * 2} 💎</b></div>
        <div class="st"><span>Kazanılan jeton</span><b>🎟️ ${done.reduce((s, a) => s + a.tok, 0)}</b></div></div>` +
      (todo.length ? `<div class="hsec"><span>🎯 Devam edenler</span><span>${todo.length}</span></div><div class="ach">${todo.map(item).join('')}</div>` : '') +
      (done.length ? `<div class="hsec"><span>🏆 Tamamlananlar</span><span>${done.length}</span></div><div class="ach">${done.map(item).join('')}</div>` : '');
  }
  function shSettings() {
    sub(`Sezon ${S.season} · ⭐ ${S.stars} yıldız · Lv ${lv}`);
    $('#shTools').innerHTML = '';
    const pres = lv >= 40, gain = 1 + Math.floor(Math.max(0, lv - 40) / 5);
    const st = (k, v) => `<div><small>${k}</small><b>${v}</b></div>`;
    $('#shBody').innerHTML = `<div class="set-grid">
      <div class="set wide"><h3>📊 Yayın istatistikleri</h3><div class="stats">
        ${st('Toplam bahşiş', fmt(S.total))}${st('Saniyede', fmt(ps()))}${st('Tıklama', fmt(S.taps))}${st('En iyi kombo', 'x' + S.best)}
        ${st('Rekor izleyici', fmt(S.st.maxView))}${st('Sezon', S.season)}${st('⭐ Yıldız', S.stars + ' · +%' + S.stars * 25)}${st('🎟️ Jeton', S.tok)}
        ${st('🛋️ Dekor', '+%' + S.deco.length * 4)}${st('🏆 Başarım', '+%' + S.ach.length * 2)}${st('📸 Kareler', S.got.length + '/' + ALL.length)}${st('🎯 Canlı istek', S.st.lives)}
      </div></div>
      <div class="set"><h3>🌟 Yeni sezon</h3>
        <p class="mut sm">Seviye 40'tan sonra yeni sezon başlat: bahşiş, yükseltme ve seviye sıfırlanır; galeri, kostüm, dekor, jeton ve başarımlar kalır. Her ⭐ kalıcı <b>+%25 bahşiş</b> verir ve 👑 VIP kareler açar.</p>
        <button class="btn ${pres ? 'gold' : ''} wide" data-act="pres"${pres ? '' : ' disabled'}>${pres ? `🌟 Yeni sezon başlat (+${gain} ⭐)` : '🔒 Seviye 40 gerekli'}</button></div>
      <div class="set"><h3>⚙️ Tercihler</h3><div class="row">
        <button class="btn" data-act="snd">${S.sound ? '🔊 Ses açık' : '🔇 Ses kapalı'}</button>
        <button class="btn" data-act="theme">${S.theme === 'light' ? '🌙 Koyu tema' : '☀️ Açık tema'}</button>
        <button class="btn" data-act="full">⛶ Tam ekran</button></div>
        <p class="mut sm">Tüm karakterler kurgusaldır ve 18 yaşından büyüktür.</p></div>
      <div class="set"><h3>💾 Kayıt</h3><div class="row">
        <button class="btn" data-act="exp">📤 Dışa aktar</button><button class="btn" data-act="imp">📥 İçe aktar</button>
        <button class="btn dan" data-act="reset">🗑️ Sıfırla</button></div><div id="io"></div></div>
    </div>`;
  }
  const encode = () => btoa(unescape(encodeURIComponent(JSON.stringify(S))));

  function openPhoto(id) {
    const p = phById(id);
    if (!p) return;
    if (!S.seen.includes(id)) S.seen.push(id);
    task('photo');
    badge();
    const T = CS.TIERS[p.tier], v = $('#viewer');
    v.innerHTML = `<div class="photo t${p.tier}"><div class="pic"><span class="pt">${T.ic} ${T.n}</span><p>${p.d}</p><span class="wm">@carmen · private</span></div>
      <div class="cap"><b>${p.t}</b><small>${srcLabel(p)}</small></div><button class="x" data-close>✕</button></div>`;
    v.hidden = false;
    if (sheetName === 'gallery') shGallery();
  }

  function fullscreen() {
    const d = document.documentElement;
    const p = d.requestFullscreen ? d.requestFullscreen() : d.webkitRequestFullscreen ? d.webkitRequestFullscreen() : null;
    Promise.resolve(p).then(() => {
      if (screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape');
    }).catch(() => {});
  }
  function wear(id) {
    if (S.outfit !== id) task('wear');
    S.outfit = id; preview = null;
    renderChar(); refreshUps();
  }

  function act(a, b) {
    switch (a) {
      case 'gt': galTier = b.dataset.t === 's' ? 's' : +b.dataset.t; shGallery(); break;
      case 'ph': openPhoto(b.dataset.id); break;
      case 'oft': ofTab = b.dataset.t; shOutfits(); break;
      case 'of': wear(b.dataset.id); shOutfits(); break;
      case 'auto': S.autoOutfit = !S.autoOutfit; shOutfits(); break;
      case 'cos': {
        const c = costume(b.dataset.id);
        if (!c) return;
        if (!S.cos.includes(c.id)) {
          if (c.wk || lv < c.minLv || S.tok < c.cost) { if (!c.wk && S.tok < c.cost) toast('🎟️ Yeterli jeton yok'); return; }
          S.tok -= c.cost; S.cos.push(c.id);
          toast(`${c.ic} Yeni kostüm: ${c.n}`); chime();
          sys(`Carmen yeni kostümünü giydi: ${c.n} ${c.ic}`);
          if (c.ph) grant(c.ph.id);
        }
        wear(c.id); shOutfits();
        break;
      }
      case 'req': {
        const r = CS.REQUESTS.find(x => x.id === b.dataset.id), c = r && reqCost(r);
        if (!r || S.got.includes(r.id) || lv < r.minLv || S.tips < c) return;
        S.tips -= c;
        grant(r.id, false);
        toast('🎁 Özel foto geldi!'); chime();
        sys(`Carmen, ${r.who} için özel bir foto çekti 📸`);
        shRequests(); openPhoto(r.id);
        break;
      }
      case 'daily': claimDaily(); shEvents(); break;
      case 'task': claimTask(+b.dataset.i); shEvents(); break;
      case 'deco': {
        const d = CS.DECOR.find(x => x.id === b.dataset.id);
        if (!d || S.deco.includes(d.id) || lv < d.lv || (d.req && !S.deco.includes(d.req)) || S.tips < d.cost) return;
        S.tips -= d.cost; S.deco.push(d.id);
        decor(); buySnd();
        toast(`${d.ic} ${d.n} odaya eklendi`);
        sys(`Odada yeni bir şey var: ${d.n} ${d.ic} 😏`);
        shShop();
        break;
      }
      case 'snd': S.sound = !S.sound; if (S.sound) initAudio(); shSettings(); break;
      case 'theme': toggleTheme(); shSettings(); break;
      case 'full': fullscreen(); break;
      case 'exp':
        $('#io').innerHTML = `<textarea readonly>${encode()}</textarea><div class="row"><button class="btn" data-act="copy">Kopyala</button></div>`;
        break;
      case 'copy':
        if (navigator.clipboard) navigator.clipboard.writeText(encode()).then(() => toast('📋 Kopyalandı'), () => toast('Kopyalanamadı, metni elle seç'));
        break;
      case 'imp':
        $('#io').innerHTML = `<textarea id="impTxt" placeholder="Kayıt kodunu yapıştır"></textarea><div class="row"><button class="btn pri" data-act="impGo">Yükle</button></div>`;
        break;
      case 'impGo':
        try {
          const o = JSON.parse(decodeURIComponent(escape(atob($('#impTxt').value.trim()))));
          if (!o || typeof o.total !== 'number') throw 0;
          noSave = true;
          localStorage.setItem(KEY, JSON.stringify(Object.assign(fresh(), o, { last: Date.now() })));
          reload();
        } catch (e) { toast('❌ Geçersiz kayıt kodu'); }
        break;
      case 'reset':
        if (!confirm('Tüm ilerleme silinecek. Emin misin?')) return;
        noSave = true; localStorage.removeItem(KEY); reload();
        break;
      case 'pres': {
        if (lv < 40) return;
        const gain = 1 + Math.floor((lv - 40) / 5);
        if (!confirm(`Yeni sezon başlasın mı? Bahşiş, yükseltme ve seviye sıfırlanır; galeri, kostüm, dekor ve başarımlar kalır. +${gain} ⭐ kazanırsın.`)) return;
        Object.assign(S, { tips: 0, total: 0, gens: {}, tapLv: 0, outfit: 'gunluk', stars: S.stars + gain, season: S.season + 1 });
        save(); reload();
        break;
      }
    }
  }

  /* ---------- events ---------- */
  $('#nav').addEventListener('click', e => { const b = e.target.closest('[data-sheet]'); if (b) openSheet(b.dataset.sheet); });
  function toggleTheme() { S.theme = S.theme === 'light' ? 'dark' : 'light'; applyTheme(); save(); }
  $('#themeBtn').addEventListener('click', toggleTheme);
  $('#shClose').addEventListener('click', closeSheet);
  $('#sheet').addEventListener('click', e => {
    if (e.target.id === 'sheet') return closeSheet();
    const b = e.target.closest('[data-act]');
    if (b && !b.disabled) act(b.dataset.act, b);
  });
  ['#viewer', '#modal'].forEach(s => $(s).addEventListener('click', e => {
    if (e.target === e.currentTarget || e.target.closest('[data-close]')) e.currentTarget.hidden = true;
  }));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!$('#viewer').hidden) $('#viewer').hidden = true;
    else if (!$('#modal').hidden) $('#modal').hidden = true;
    else closeSheet();
  });
  $('#rotBtn').addEventListener('click', fullscreen);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  window.addEventListener('pagehide', save);

  /* ---------- boot ---------- */
  function start() {
    ensureTasks(); ensureWeek();
    checkPhotos(false);
    renderChar(); renderUps(); badge(); decor(); viewersTick(); hud();
    if (dailyState().can) openSheet('events');
    offline();
    sys('Yayın başladı 🔴 Hoş geldiniz!');
    if (primeOn()) sys('🌙 Prime time! Bahşişler ve izleyiciler arttı.');
    lastT = performance.now();
    setInterval(tick, 100);
    setInterval(viewersTick, 1500);
    setInterval(save, 5000);
    setTimeout(chatLoop, 800);
    scheduleTipper();
    scheduleLive(rand(45000, 90000));
    if (Fig) requestAnimationFrame(figLoop);
  }
  if (S.age) start();
  else {
    $('#gate').hidden = false;
    $('#gateOk').addEventListener('click', () => { S.age = true; save(); $('#gate').hidden = true; start(); });
    $('#gateNo').addEventListener('click', () => { location.href = 'about:blank'; });
  }
})();
