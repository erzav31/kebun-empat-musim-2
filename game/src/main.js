// Kebun Empat Musim — main.js
// Boot + loop: baca ?shot= untuk adegan tangkapan layar, bangun state,
// jalankan gambar tiap frame, dan buka state untuk pengujian otomatis.

import { CROPS, CROP_BY_ID } from './config.js';
import { createState, seasonOf } from './state.js';
import { endDay, harvestAt, hoeAt, plantAt, waterAt } from './simulation.js';
import { buySeed, closeShop, openShop, sellAll } from './shop.js';
import { attachInput } from './input.js';
import { draw } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function seedFromQuery() {
  const q = new URLSearchParams(location.search);
  const s = Number(q.get('seed'));
  return Number.isFinite(s) && s > 0 ? s : Math.floor(Math.random() * 100000) + 1;
}

// Satu petak terisi dengan tahap yang diminta (0..3).
function fillPlot(state, index, cropId, stage, moisture) {
  const plot = state.plots[index];
  const crop = CROP_BY_ID[cropId];
  plot.crop = cropId;
  plot.moisture = moisture;
  plot.progress = stage === 3 ? crop.growDays : stage === 2 ? crop.growDays * 0.7 : stage === 1 ? crop.growDays * 0.4 : crop.growDays * 0.1;
}

// Adegan tetap untuk screenshot: semua angka ditulis di sini, bukan dari main.
function demoState(state, shot) {
  if (shot === 'cover') {
    state.day = 11;
    state.weather = 'sun';
    state.forecast = ['rain', 'sun', 'cloud'];
    state.coins = 342;
    state.seeds = { selada: 2, wortel: 3, tomat: 2, jagung: 3, stroberi: 1, labu: 1 };
    state.basket = { selada: 0, wortel: 3, tomat: 2, jagung: 2, stroberi: 1, labu: 1 };
    state.seasonHarvest = 5;
    state.seasonCoins = 96;
    state.tool = 'water';
    state.selectedSeed = 'tomat';
    const plan = [
      ['tomat', 3], ['jagung', 2], ['wortel', 1], ['selada', 0], ['stroberi', 2], ['labu', 1],
      ['jagung', 3], ['tomat', 2], ['wortel', 3], ['labu', 2], ['selada', 1], ['stroberi', 3],
      ['wortel', 2], ['labu', 3], ['tomat', 1], ['jagung', 1], ['stroberi', 0], ['selada', 3],
      ['tomat', 2], ['jagung', 3], ['wortel', 0], ['labu', 2], ['stroberi', 1],
    ];
    plan.forEach(([crop, stage], i) => fillPlot(state, i, crop, stage, 45 + ((i * 37) % 50)));
    state.log = [
      'Hari 11: cerah — petak mengering 25.',
      'Tomat di petak 1 siap panen!',
      'Jagung favorit musim Panas: harga jual 2x.',
      'Target Panas: 5/8 panen · 96/180 koin.',
    ];
  } else if (shot === 'shop') {
    state.day = 4;
    state.weather = 'cloud';
    state.forecast = ['sun', 'rain', 'sun'];
    state.coins = 210;
    state.seeds = { selada: 1, wortel: 1, tomat: 0, jagung: 0, stroberi: 0, labu: 0 };
    state.shopOpen = true;
    state.shopRow = 4;
    fillPlot(state, 0, 'selada', 2, 80);
    fillPlot(state, 1, 'wortel', 1, 70);
    fillPlot(state, 6, 'tomat', 1, 65);
    state.log = ['Toko Benih dibuka.', 'Stroberi favorit musim Semi — jual 2x.'];
  } else if (shot === 'harvest') {
    state.day = 18;
    state.weather = 'sun';
    state.forecast = ['cloud', 'rain', 'sun'];
    state.coins = 128;
    state.seeds = { selada: 0, wortel: 2, tomat: 1, jagung: 0, stroberi: 0, labu: 2 };
    state.basket = { selada: 2, wortel: 3, tomat: 4, jagung: 3, stroberi: 1, labu: 3 };
    state.harvestedTotal = 16;
    state.seasonHarvest = 9;
    state.seasonCoins = 210;
    state.tool = 'harvest';
    state.selectedSeed = 'labu';
    const ready = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    const crops = ['labu', 'labu', 'labu', 'labu', 'labu', 'labu', 'tomat', 'tomat', 'jagung', 'jagung'];
    ready.forEach((idx, k) => fillPlot(state, idx, crops[k], 3, 60 + ((k * 13) % 35)));
    fillPlot(state, 12, 'stroberi', 2, 55);
    fillPlot(state, 13, 'wortel', 1, 70);
    fillPlot(state, 18, 'selada', 2, 50);
    state.log = [
      'Hari 18: 10 tanaman matang — Labu dominan!',
      'Labu favorit musim Gugur: harga jual 2x.',
      'Keranjang 16 buah — jual (J) untuk koin.',
    ];
  } else if (shot === 'winter') {
    state.day = 24;
    state.weather = 'cloud';
    state.forecast = ['rain', 'cloud', 'sun'];
    state.coins = 265;
    state.seeds = { selada: 0, wortel: 4, tomat: 0, jagung: 1, stroberi: 0, labu: 0 };
    state.basket = { selada: 0, wortel: 2, tomat: 0, jagung: 0, stroberi: 0, labu: 1 };
    state.seasonHarvest = 7;
    state.seasonCoins = 188;
    state.tool = 'water';
    state.selectedSeed = 'wortel';
    fillPlot(state, 0, 'wortel', 3, 75);
    fillPlot(state, 1, 'wortel', 2, 60);
    fillPlot(state, 2, 'wortel', 1, 45);
    fillPlot(state, 3, 'labu', 2, 40);
    fillPlot(state, 6, 'tomat', 2, 55);
    fillPlot(state, 7, 'jagung', 1, 50);
    state.plots[4].crop = 'selada';
    state.plots[4].progress = 0.5;
    state.plots[4].moisture = 12;
    state.plots[4].dryDays = 2;
    state.plots[4].wilted = true;
    state.log = [
      'Hari 24: berawan — musim Dingin.',
      'Wortel favorit musim Dingin: harga jual 2x.',
      '1 tanaman layu di petak 5! Cangkul (C).',
    ];
  }
}

const query = new URLSearchParams(location.search);
const shot = query.get('shot');
let state = createState(seedFromQuery());
if (shot) demoState(state, shot);

function restart() {
  const fresh = createState(Math.floor(Math.random() * 100000) + 1);
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
}

const mouse = attachInput(canvas, state, restart);

let lastStatus = '';
function loop() {
  draw(state, ctx, mouse);
  const season = seasonOf(Math.min(state.day, 28));
  const status = state.over
    ? `Tahun selesai. Koin akhir ${state.coins}, total panen ${state.harvestedTotal}.`
    : `Hari ${state.day} dari 28, musim ${season.name}, ${state.coins} koin, alat ${state.tool}.`;
  if (status !== lastStatus) {
    statusEl.textContent = status;
    lastStatus = status;
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Kait pengujian: Playwright membaca dan memanggil ini, bukan mengedit state.
window.__kebun = {
  get state() {
    return state;
  },
  plantAt: (i) => plantAt(state, i),
  waterAt: (i) => waterAt(state, i),
  harvestAt: (i) => harvestAt(state, i),
  hoeAt: (i) => hoeAt(state, i),
  endDay: () => endDay(state),
  buySeed: (id) => buySeed(state, id),
  sellAll: () => sellAll(state),
  openShop: () => openShop(state),
  closeShop: () => closeShop(state),
  crops: CROPS,
};
