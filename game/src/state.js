// Kebun Empat Musim — state.js
// Bentuk satu permainan dan semua hitungan turunannya: musim hari ini, tahap
// tumbuh tiap petak, harga jual, dan target musim. Tidak ada yang menggambar
// atau membaca input di sini.

import {
  CROPS,
  CROP_BY_ID,
  DAYS_TOTAL,
  PLOT_COUNT,
  SEASONS,
  SEASON_DAYS,
  START_COINS,
  START_SEEDS,
  WEATHER,
} from './config.js';
import { makeRng } from './random.js';

export function seasonIndexOf(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / SEASON_DAYS));
}

export function seasonOf(day) {
  return SEASONS[seasonIndexOf(day)];
}

export function isFavorite(cropId, day) {
  return seasonOf(day).favorite === cropId;
}

export function sellPrice(cropId, day) {
  const base = CROP_BY_ID[cropId].sell;
  return isFavorite(cropId, day) ? base * 2 : base;
}

// Tahap tumbuh 0..3 dari progres: benih, kecambah, tumbuh, siap panen.
export function stageOf(plot) {
  if (!plot.crop) return -1;
  const crop = CROP_BY_ID[plot.crop];
  const frac = plot.progress / crop.growDays;
  if (frac >= 1) return 3;
  if (frac >= 0.67) return 2;
  if (frac >= 0.34) return 1;
  return 0;
}

export function plotAt(state, index) {
  return state.plots[index];
}

export function emptyPlotCount(state) {
  return state.plots.filter((p) => !p.crop).length;
}

export function readyPlotCount(state) {
  return state.plots.filter((p) => p.crop && stageOf(p) === 3 && !p.wilted && !p.pest).length;
}

export function basketCount(state) {
  return Object.values(state.basket).reduce((a, b) => a + b, 0);
}

export function basketValue(state) {
  return CROPS.reduce((sum, c) => sum + (state.basket[c.id] || 0) * sellPrice(c.id, state.day), 0);
}

export function seasonTarget(state) {
  const s = seasonOf(state.day);
  return {
    season: s,
    harvest: state.seasonHarvest,
    needHarvest: s.targetHarvest,
    coins: state.seasonCoins,
    needCoins: s.targetCoins,
    met: state.seasonHarvest >= s.targetHarvest && state.seasonCoins >= s.targetCoins,
  };
}

function rollWeather(rng, season) {
  const r = rng.next();
  const w = season.weather;
  if (r < w.rain) return WEATHER.rain.id;
  if (r < w.rain + w.cloud) return WEATHER.cloud.id;
  return WEATHER.sun.id;
}

export function createState(seed) {
  const rng = makeRng(seed);
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) {
    plots.push({ crop: null, progress: 0, moisture: 55, dryDays: 0, wilted: false, pest: false });
  }
  const state = {
    seed,
    rng,
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    basket: { selada: 0, wortel: 0, tomat: 0, jagung: 0, stroberi: 0, labu: 0 },
    plots,
    weather: rollWeather(rng, SEASONS[0]),
    forecast: [],
    tool: 'plant',
    selectedSeed: 'wortel',
    shopOpen: false,
    shopRow: 0,
    harvestedTotal: 0,
    soldTotal: 0,
    seasonHarvest: 0,
    seasonCoins: 0,
    bonusPaid: [false, false, false, false],
    over: false,
    log: ['Selamat datang di Kebun Empat Musim!', 'Tanam benih (T), siram (S), akhiri hari (Spasi).'],
  };
  for (let i = 0; i < 3; i++) {
    state.forecast.push(rollWeather(rng, SEASONS[0]));
  }
  return state;
}

export function addLog(state, text) {
  state.log.push(text);
  if (state.log.length > 4) state.log.shift();
}

export function daysLeft(state) {
  return DAYS_TOTAL - state.day;
}
