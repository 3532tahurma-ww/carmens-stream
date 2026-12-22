/*
 * Yükseltmeler. cost: ilk fiyat (her alımda x1.15), rate: saniyede bahşiş (her 25 adette x2).
 */
window.CS = window.CS || {};
CS.TAP = { ic: '💋', n: 'Flört' };
CS.GENS = [
  { id: 'cam', ic: '📷', n: 'HD Webcam', cost: 15, rate: 0.4 },
  { id: 'light', ic: '💡', n: 'Ring Light', cost: 110, rate: 2.5 },
  { id: 'mic', ic: '🎙️', n: 'Mikrofon', cost: 750, rate: 12 },
  { id: 'decor', ic: '🛋️', n: 'Oda Dekoru', cost: 5200, rate: 65 },
  { id: 'mod', ic: '🛡️', n: 'Moderatör', cost: 36000, rate: 340 },
  { id: 'sponsor', ic: '🤝', n: 'Sponsor', cost: 250000, rate: 1800 },
  { id: 'cam4k', ic: '🎥', n: '4K Kamera', cost: 1.8e6, rate: 9500 },
  { id: 'agency', ic: '🏢', n: 'Menajerlik Ajansı', cost: 1.3e7, rate: 52000 },
  { id: 'global', ic: '🌍', n: 'Global Yayın', cost: 1e8, rate: 300000 },
  { id: 'vipclub', ic: '👑', n: 'VIP Kulüp', cost: 8e8, rate: 1.7e6 }
];
