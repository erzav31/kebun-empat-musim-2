// Kebun Empat Musim — input.js
// Keyboard + mouse: memilih alat dan benih, mengklik petak, membuka toko,
// mengakhiri hari, menjual panen. Semua hitung-hitungan posisi diambil dari
// render.js supaya klik selalu cocok dengan yang digambar.

import { CROPS } from './config.js';
import { endDay, harvestAt, hoeAt, plantAt, waterAt } from './simulation.js';
import { buySeed, buyShopRow, closeShop, sellAll, toggleShop } from './shop.js';
import { hitEndDay, hitSeedRow, hitSellButton, hitShopClose, hitShopRow, hitTool, plotFromPoint } from './render.js';

export function applyTool(state, index) {
  if (state.over || state.shopOpen) return false;
  if (state.tool === 'plant') return plantAt(state, index);
  if (state.tool === 'water') return waterAt(state, index);
  if (state.tool === 'harvest') return harvestAt(state, index);
  if (state.tool === 'hoe') return hoeAt(state, index);
  return false;
}

function handleKey(state, restart, key) {
  if (key === 'Escape') {
    closeShop(state);
    return;
  }
  if (state.over) {
    if (key === 'r' || key === 'R') restart();
    return;
  }
  if (state.shopOpen) {
    if (key === 'ArrowDown') state.shopRow = (state.shopRow + 1) % CROPS.length;
    else if (key === 'ArrowUp') state.shopRow = (state.shopRow + CROPS.length - 1) % CROPS.length;
    else if (key === 'Enter') buyShopRow(state);
    else if (key === 'b' || key === 'B') closeShop(state);
    return;
  }
  if (key === ' ') {
    endDay(state);
    return;
  }
  const lower = key.toLowerCase();
  if (lower === 't') state.tool = 'plant';
  else if (lower === 's') state.tool = 'water';
  else if (lower === 'p') state.tool = 'harvest';
  else if (lower === 'c') state.tool = 'hoe';
  else if (lower === 'b') toggleShop(state);
  else if (lower === 'j') sellAll(state);
  else if (key >= '1' && key <= '6') {
    state.selectedSeed = CROPS[Number(key) - 1].id;
    state.tool = 'plant';
  }
}

function handleClick(state, restart, x, y) {
  if (state.over) {
    restart();
    return;
  }
  if (state.shopOpen) {
    const row = hitShopRow(x, y);
    if (row >= 0) {
      state.shopRow = row;
      buySeed(state, CROPS[row].id);
      return;
    }
    if (hitShopClose(x, y)) {
      closeShop(state);
      return;
    }
    return;
  }
  const tool = hitTool(x, y);
  if (tool) {
    state.tool = tool;
    return;
  }
  const seedRow = hitSeedRow(x, y);
  if (seedRow >= 0) {
    state.selectedSeed = CROPS[seedRow].id;
    state.tool = 'plant';
    return;
  }
  if (hitSellButton(x, y)) {
    sellAll(state);
    return;
  }
  if (hitEndDay(x, y)) {
    endDay(state);
    return;
  }
  const plot = plotFromPoint(x, y);
  if (plot >= 0) applyTool(state, plot);
}

export function attachInput(canvas, state, restart) {
  const mouse = { x: -1, y: -1, plot: -1 };
  const toGame = (e) => {
    const rect = canvas.getBoundingClientRect();
    const sx = 1280 / rect.width;
    const sy = 800 / rect.height;
    return { x: (e.clientX - rect.left) * sx, y: (e.clientY - rect.top) * sy };
  };
  canvas.addEventListener('mousemove', (e) => {
    const p = toGame(e);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.plot = plotFromPoint(p.x, p.y);
  });
  canvas.addEventListener('mouseleave', () => {
    mouse.x = -1;
    mouse.y = -1;
    mouse.plot = -1;
  });
  canvas.addEventListener('click', (e) => {
    const p = toGame(e);
    handleClick(state, restart, p.x, p.y);
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === ' ') e.preventDefault();
    handleKey(state, restart, e.key);
  });
  return mouse;
}
