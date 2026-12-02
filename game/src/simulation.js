// Kebun Empat Musim — simulation.js
// Semua aksi permainan: tanam, siram, panen, cangkul, dan pergantian hari
// (cuaca, kelembapan, tumbuh, layu, hama, ganti musim, bonus target).

import {
  CROPS,
  CROP_BY_ID,
  DAYS_TOTAL,
  DRY_DAYS_TO_WILT,
  DRY_MOISTURE,
  FAVORITE_GROWTH,
  GROW_MOISTURE,
  PEST_CHANCE,
  PLOT_COUNT,
  RAIN_MOISTURE,
  SEASONS,
  SEASON_BONUS,
  WEATHER,
} from './config.js';
import { addLog, isFavorite, seasonIndexOf, seasonOf, stageOf } from './state.js';

export function plantAt(state, index) {
  const plot = state.plots[index];
  if (!plot || plot.crop) return false;
  const cropId = state.selectedSeed;
  if ((state.seeds[cropId] || 0) <= 0) {
    addLog(state, `Benih ${CROP_BY_ID[cropId].name} habis — beli di Toko (B).`);
    return false;
  }
  state.seeds[cropId]--;
  plot.crop = cropId;
  plot.progress = 0;
  plot.dryDays = 0;
  plot.wilted = false;
  plot.pest = false;
  addLog(state, `Menanam ${CROP_BY_ID[cropId].name} di petak ${index + 1}.`);
  return true;
}

export function waterAt(state, index) {
  const plot = state.plots[index];
  if (!plot) return false;
  plot.moisture = 100;
  plot.dryDays = 0;
  return true;
}

export function harvestAt(state, index) {
  const plot = state.plots[index];
  if (!plot || !plot.crop || plot.wilted || plot.pest) return false;
  if (stageOf(plot) !== 3) return false;
  const cropId = plot.crop;
  state.basket[cropId] = (state.basket[cropId] || 0) + 1;
  state.harvestedTotal++;
  state.seasonHarvest++;
  plot.crop = null;
  plot.progress = 0;
  plot.dryDays = 0;
  addLog(state, `Panen ${CROP_BY_ID[cropId].name} — masuk keranjang.`);
  return true;
}

export function hoeAt(state, index) {
  const plot = state.plots[index];
  if (!plot) return false;
  if (!plot.crop && !plot.wilted && !plot.pest) return false;
  const what = plot.wilted ? 'tanaman layu' : plot.pest ? 'hama' : CROP_BY_ID[plot.crop].name;
  plot.crop = null;
  plot.progress = 0;
  plot.dryDays = 0;
  plot.wilted = false;
  plot.pest = false;
  plot.moisture = Math.max(plot.moisture, 50);
  addLog(state, `Mencangkul ${what} di petak ${index + 1} — petak bersih.`);
  return true;
}

function applyWeatherToPlots(state) {
  const w = WEATHER[state.weather];
  for (const plot of state.plots) {
    if (state.weather === 'rain') {
      plot.moisture = Math.max(plot.moisture, RAIN_MOISTURE);
    } else {
      plot.moisture = Math.max(0, plot.moisture - w.dry);
    }
  }
}

function growPlots(state) {
  for (const plot of state.plots) {
    if (!plot.crop || plot.wilted || plot.pest) continue;
    if (plot.moisture < GROW_MOISTURE) continue;
    const boost = isFavorite(plot.crop, state.day) ? FAVORITE_GROWTH : 1;
    plot.progress += boost;
  }
}

function wiltCheck(state) {
  let wiltedNow = 0;
  for (const plot of state.plots) {
    if (!plot.crop || plot.wilted) continue;
    if (plot.moisture < DRY_MOISTURE) {
      plot.dryDays++;
      if (plot.dryDays >= DRY_DAYS_TO_WILT) {
        plot.wilted = true;
        wiltedNow++;
      }
    } else {
      plot.dryDays = 0;
    }
  }
  return wiltedNow;
}

function pestRoll(state) {
  if (!state.rng.chance(PEST_CHANCE)) return null;
  const growing = [];
  for (let i = 0; i < PLOT_COUNT; i++) {
    const p = state.plots[i];
    if (p.crop && !p.wilted && !p.pest) growing.push(i);
  }
  if (growing.length === 0) return null;
  const idx = state.rng.pick(growing);
  state.plots[idx].pest = true;
  return idx;
}

function seasonBonusCheck(state, endedSeasonIndex) {
  const s = SEASONS[endedSeasonIndex];
  if (state.bonusPaid[endedSeasonIndex]) return;
  if (state.seasonHarvest >= s.targetHarvest && state.seasonCoins >= s.targetCoins) {
    state.coins += SEASON_BONUS;
    state.bonusPaid[endedSeasonIndex] = true;
    addLog(state, `Target ${s.name} tercapai! Bonus +${SEASON_BONUS} koin.`);
  }
}

export function endDay(state) {
  if (state.over) return false;
  const seasonBefore = seasonIndexOf(state.day);
  const weatherToday = WEATHER[state.weather];

  applyWeatherToPlots(state);
  growPlots(state);
  const wiltedNow = wiltCheck(state);
  const pestIdx = pestRoll(state);

  if (state.weather === 'rain') addLog(state, `Hari ${state.day}: hujan — semua petak basah.`);
  else addLog(state, `Hari ${state.day}: ${weatherToday.name.toLowerCase()} — petak mengering ${weatherToday.dry}.`);
  if (wiltedNow > 0) addLog(state, `${wiltedNow} tanaman layu! Cangkul (C) untuk membersihkan.`);
  if (pestIdx !== null) addLog(state, `Hama menyerang petak ${pestIdx + 1}! Cangkul (C) untuk mengusir.`);

  // Tutup musim yang berakhir sebelum hari berganti.
  if (state.day % 7 === 0) seasonBonusCheck(state, seasonBefore);

  state.day++;
  if (state.day > DAYS_TOTAL) {
    state.over = true;
    const s = SEASONS[seasonBefore];
    seasonBonusCheck(state, seasonBefore);
    addLog(state, `Tahun selesai! Panen total ${state.harvestedTotal}, terjual ${state.soldTotal}, koin akhir ${state.coins}.`);
    return true;
  }

  // Cuaca besok adalah ramalan pertama; ramalan bergeser dan terisi baru.
  const nextSeason = seasonOf(state.day);
  state.weather = state.forecast.shift();
  const r = state.rng.next();
  const w = nextSeason.weather;
  state.forecast.push(r < w.rain ? 'rain' : r < w.rain + w.cloud ? 'cloud' : 'sun');

  if (seasonIndexOf(state.day) !== seasonBefore) {
    const ns = seasonOf(state.day);
    state.seasonHarvest = 0;
    state.seasonCoins = 0;
    addLog(state, `Musim ${ns.name} tiba! Favorit: ${CROP_BY_ID[ns.favorite].name} tumbuh 1,5x, harga 2x.`);
  }
  return true;
}

export function cropList() {
  return CROPS;
}
