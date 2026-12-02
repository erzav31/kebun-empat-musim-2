// Kebun Empat Musim — shop.js
// Toko Benih dan penjualan: buka/tutup toko, beli benih, jual isi keranjang
// dengan harga musim yang sedang berjalan.

import { CROPS, CROP_BY_ID } from './config.js';
import { addLog, basketCount, basketValue, sellPrice } from './state.js';

export function openShop(state) {
  state.shopOpen = true;
  state.shopRow = 0;
}

export function closeShop(state) {
  state.shopOpen = false;
}

export function toggleShop(state) {
  if (state.shopOpen) closeShop(state);
  else openShop(state);
}

export function buySeed(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (state.coins < crop.seedCost) {
    addLog(state, `Koin kurang untuk benih ${crop.name} (${crop.seedCost} koin).`);
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  addLog(state, `Beli benih ${crop.name} −${crop.seedCost} koin (sisa ${state.coins}).`);
  return true;
}

export function buyShopRow(state) {
  return buySeed(state, CROPS[state.shopRow].id);
}

export function sellAll(state) {
  const count = basketCount(state);
  if (count === 0) {
    addLog(state, 'Keranjang kosong — panen dulu (P) sebelum menjual.');
    return 0;
  }
  let total = 0;
  const parts = [];
  for (const crop of CROPS) {
    const n = state.basket[crop.id] || 0;
    if (n === 0) continue;
    const price = sellPrice(crop.id, state.day);
    total += n * price;
    parts.push(`${n}x ${crop.name} @${price}`);
    state.basket[crop.id] = 0;
  }
  state.coins += total;
  state.soldTotal += count;
  state.seasonCoins += total;
  addLog(state, `Jual ${count} hasil: ${parts.join(', ')} = +${total} koin.`);
  return total;
}
