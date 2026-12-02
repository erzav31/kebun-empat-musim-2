// Kebun Empat Musim — config.js
// Satu-satunya tempat angka-angka permainan tinggal: tanaman, musim, cuaca,
// ekonomi, dan semua konstanta papan. Tidak ada logika di sini.

export const DAYS_TOTAL = 28;
export const SEASON_DAYS = 7;
export const PLOT_COLS = 6;
export const PLOT_ROWS = 4;
export const PLOT_COUNT = PLOT_COLS * PLOT_ROWS;
export const START_COINS = 60;
export const GROW_MOISTURE = 40; // tanaman tumbuh hanya bila kelembapan >= ini
export const DRY_MOISTURE = 20; // di bawah ini petak dihitung kering
export const DRY_DAYS_TO_WILT = 2; // hari kering berturut-turut sebelum layu
export const PEST_CHANCE = 0.12; // peluang hama muncul tiap hari
export const SEASON_BONUS = 50; // bonus koin saat target musim tercapai
export const FAVORITE_GROWTH = 1.5; // favorit musim tumbuh lebih cepat
export const FAVORITE_PRICE = 2; // favorit musim harga jual berlipat
export const SUNNY_DRY = 25; // cerah mengeringkan petak per hari
export const CLOUDY_DRY = 10; // berawan mengeringkan petak per hari
export const RAIN_MOISTURE = 80; // hujan membasahi semua petak sampai sini

// 6 tanaman. sell = harga jual dasar (favorit musim: x2, jadi 9..46 koin).
export const CROPS = [
  { id: 'selada', name: 'Selada', growDays: 2, seedCost: 4, sell: 9, leaf: '#7ed957', fruit: '#a8e063', desc: 'Cepat panen, 2 hari' },
  { id: 'wortel', name: 'Wortel', growDays: 3, seedCost: 5, sell: 13, leaf: '#4da34d', fruit: '#ff7f2a', desc: 'Akar oranye manis' },
  { id: 'tomat', name: 'Tomat', growDays: 4, seedCost: 8, sell: 16, leaf: '#3d8b40', fruit: '#e5383b', desc: 'Buah merah segar' },
  { id: 'jagung', name: 'Jagung', growDays: 4, seedCost: 10, sell: 19, leaf: '#5aa843', fruit: '#ffd23f', desc: 'Tongkol kuning tinggi' },
  { id: 'stroberi', name: 'Stroberi', growDays: 5, seedCost: 12, sell: 21, leaf: '#2f7d32', fruit: '#ff4d6d', desc: 'Manis, favorit Semi' },
  { id: 'labu', name: 'Labu', growDays: 6, seedCost: 14, sell: 23, leaf: '#2e7d32', fruit: '#ff8c00', desc: 'Besar, panen 6 hari' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

// 4 musim x 7 hari. favorite = tanaman yang tumbuh 1,5x dan harga jual 2x.
export const SEASONS = [
  { id: 'semi', name: 'Semi', color: '#f7a8c4', dark: '#c25e86', favorite: 'stroberi', targetHarvest: 6, targetCoins: 120, weather: { rain: 0.3, cloud: 0.35, sun: 0.35 } },
  { id: 'panas', name: 'Panas', color: '#ffd23f', dark: '#b8860b', favorite: 'jagung', targetHarvest: 8, targetCoins: 180, weather: { rain: 0.15, cloud: 0.3, sun: 0.55 } },
  { id: 'gugur', name: 'Gugur', color: '#ff8c42', dark: '#a34d12', favorite: 'labu', targetHarvest: 10, targetCoins: 240, weather: { rain: 0.35, cloud: 0.35, sun: 0.3 } },
  { id: 'dingin', name: 'Dingin', color: '#a8d8f0', dark: '#3d7ea6', favorite: 'wortel', targetHarvest: 12, targetCoins: 300, weather: { rain: 0.25, cloud: 0.4, sun: 0.35 } },
];

export const WEATHER = {
  sun: { id: 'sun', name: 'Cerah', icon: '☀', dry: SUNNY_DRY },
  cloud: { id: 'cloud', name: 'Berawan', icon: '☁', dry: CLOUDY_DRY },
  rain: { id: 'rain', name: 'Hujan', icon: '☂', dry: 0 },
};

export const TOOLS = [
  { id: 'plant', key: 'T', name: 'Tanam', hint: 'klik petak kosong' },
  { id: 'water', key: 'S', name: 'Siram', hint: 'gembor di tangan' },
  { id: 'harvest', key: 'P', name: 'Panen', hint: 'klik tanaman matang' },
  { id: 'hoe', key: 'C', name: 'Cangkul', hint: 'bersihkan layu/hama' },
];

export const START_SEEDS = { selada: 3, wortel: 2, tomat: 1, jagung: 0, stroberi: 0, labu: 0 };
