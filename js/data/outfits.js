/*
 * Kıyafet aşamaları. lv: açıldığı seviye, bonus: bahşiş çarpanı.
 * fig: Carmen anime figürünün (js/vendor/figure.js) parçaları (ust / alt / elbise / sutyen / tanga / corap / shoe), col: [üst, alt] rengi.
 * cut / c1 / c2: figure.js yüklenemezse SVG yer tutucu. Görsel: img/outfit-<id>.png varsa o gösterilir.
 */
window.CS = window.CS || {};
CS.CARMEN = {
  id: 'carmen-stream', name: 'Carmen',
  traits: ['Hair Color: Blonde', 'Hair Length: Very Long', 'Hairstyle: Loose', 'Eye Color: Green', 'Skin Tone: Olive',
    'Body Type: Hourglass', 'Boob Size: 85', 'Flörtöz']
};
CS.OUTFITS = [
  { id: 'gunluk', lv: 1, ic: '👕', n: 'Günlük', bonus: 1, cut: 'full', c1: '#c9b8a6', c2: '#3d5a80',
    fig: { ust: 'kazak', alt: 'kot', shoe: 'sneakers' }, col: ['#e8dccb', '#3b5b8c'],
    d: 'Bol örgü kazak, yüksek bel kot, dağınık topuz.' },
  { id: 'elbise', lv: 5, ic: '👗', n: 'Dar Elbise', bonus: 1.1, cut: 'dress', c1: '#1d1f26', c2: '#1d1f26',
    fig: { elbise: 'kilif', shoe: 'heels' }, col: ['#17171d', '#17171d'],
    d: 'Diz üstü, vücuda oturan siyah elbise.' },
  { id: 'dekolte', lv: 10, ic: '💋', n: 'Dekolteli Bluz', bonus: 1.25, cut: 'deep', c1: '#00a2e0', c2: '#22252c',
    fig: { ust: 'dekolte', alt: 'deri', sutyen: 'dantelsutyen', shoe: 'heels' }, col: ['#00a2e0', '#16141a'],
    d: 'Derin V yaka saten bluz, dar deri pantolon.' },
  { id: 'mini', lv: 15, ic: '🔥', n: 'Mini Etek & Crop', bonus: 1.45, cut: 'mini', c1: '#f4f6f8', c2: '#1b1d22',
    fig: { ust: 'crop', alt: 'plise', corap: 'file', shoe: 'heels' }, col: ['#f4f6f8', '#1b1d22'],
    d: 'Göbeği açık crop top, pileli mini etek, file çorap.' },
  { id: 'dantel', lv: 20, ic: '👙', n: 'Dantel Takım', bonus: 1.75, cut: 'lingerie', c1: '#111318', c2: '#bfe9fb',
    fig: { ust: '', alt: '', elbise: 'seffafsabahlik', sutyen: 'dantelsutyen', tanga: 'dantelkulot', shoe: 'barefoot' }, col: ['#111318', '#111318'],
    d: 'Siyah dantel sütyen ve külot, üstünde şeffaf sabahlık.' },
  { id: 'vip', lv: 30, ic: '💎', n: 'VIP Gece', bonus: 2.1, cut: 'vip', c1: '#d0002a', c2: '#111318',
    fig: { ust: '', alt: '', sutyen: 'plunge', tanga: 'acikkulot', corap: 'jartiyer', shoe: 'heels' }, col: ['#d0002a', '#d0002a'],
    d: 'Jartiyerli kırmızı dantel takım ve topuklular. Sadece VIP yayın için.' }
];
