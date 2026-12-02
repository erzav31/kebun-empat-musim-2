// Kebun Empat Musim — render.js
// Semua yang terlihat: latar musim, HUD, 24 petak dengan 4 tahap tumbuh,
// panel alat/benih/keranjang/kalender/target, overlay toko, dan gembor di
// tangan kursor. Hit-test di sini juga, supaya klik sama dengan gambar.

import { CROPS, CROP_BY_ID, DAYS_TOTAL, SEASONS, TOOLS, WEATHER } from './config.js';
import { basketCount, basketValue, seasonOf, seasonTarget, sellPrice, stageOf } from './state.js';

// ---- geometri (dipakai input.js juga) ----
export const GX = 16, GY = 68, PW = 128, PH = 130, GAPX = 10, GAPY = 10;
export const TOOL_X = 860, TOOL_Y = 76, TOOL_W = 94, TOOL_H = 40, TOOL_GAP = 8;
export const SEED_X = 860, SEED_Y = 156, SEED_W = 400, SEED_H = 34, SEED_GAP = 4;
export const SELL_BTN = { x: 1080, y: 466, w: 172, h: 34 };
export const END_BTN = { x: 640, y: 648, w: 194, h: 52 };
export const SHOP = { x: 340, y: 80, w: 600, h: 640 };
export const SHOP_ROW_Y = 168, SHOP_ROW_H = 76, SHOP_ROW_GAP = 6;
export const SHOP_CLOSE = { x: 820, y: 96, w: 104, h: 32 };
export const CAL_X = 900, CAL_Y = 552, CAL_W = 48, CAL_H = 30, CAL_GAP = 4;

export function plotRect(index) {
  const col = index % 6;
  const row = Math.floor(index / 6);
  return { x: GX + col * (PW + GAPX), y: GY + row * (PH + GAPY), w: PW, h: PH };
}

export function plotFromPoint(x, y) {
  const col = Math.floor((x - GX) / (PW + GAPX));
  const row = Math.floor((y - GY) / (PH + GAPY));
  if (col < 0 || col > 5 || row < 0 || row > 3) return -1;
  const r = plotRect(row * 6 + col);
  if (x < r.x || x > r.x + r.w || y < r.y || y > r.y + r.h) return -1;
  return row * 6 + col;
}

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function hitTool(x, y) {
  for (let i = 0; i < TOOLS.length; i++) {
    const r = { x: TOOL_X + i * (TOOL_W + TOOL_GAP), y: TOOL_Y, w: TOOL_W, h: TOOL_H };
    if (inRect(x, y, r)) return TOOLS[i].id;
  }
  return null;
}

export function hitSeedRow(x, y) {
  for (let i = 0; i < CROPS.length; i++) {
    const r = { x: SEED_X, y: SEED_Y + i * (SEED_H + SEED_GAP), w: SEED_W, h: SEED_H };
    if (inRect(x, y, r)) return i;
  }
  return -1;
}

export function hitSellButton(x, y) {
  return inRect(x, y, SELL_BTN);
}

export function hitEndDay(x, y) {
  return inRect(x, y, END_BTN);
}

export function hitShopRow(x, y) {
  for (let i = 0; i < CROPS.length; i++) {
    const r = { x: SHOP.x + 20, y: SHOP_ROW_Y + i * (SHOP_ROW_H + SHOP_ROW_GAP), w: SHOP.w - 40, h: SHOP_ROW_H };
    if (inRect(x, y, r)) return i;
  }
  return -1;
}

export function hitShopClose(x, y) {
  return inRect(x, y, SHOP_CLOSE);
}

// ---- util gambar ----
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 'normal'} ${size}px sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function drawWeatherIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'sun') {
    ctx.strokeStyle = '#e8a100';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.7, Math.sin(a) * s * 0.7);
      ctx.lineTo(Math.cos(a) * s, Math.sin(a) * s);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.55, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'cloud') {
    ctx.fillStyle = '#e8eef2';
    ctx.beginPath();
    ctx.arc(-s * 0.4, s * 0.15, s * 0.45, 0, Math.PI * 2);
    ctx.arc(s * 0.1, -s * 0.15, s * 0.55, 0, Math.PI * 2);
    ctx.arc(s * 0.5, s * 0.15, s * 0.4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#b8c8d8';
    ctx.beginPath();
    ctx.arc(-s * 0.4, 0, s * 0.45, 0, Math.PI * 2);
    ctx.arc(s * 0.1, -s * 0.25, s * 0.55, 0, Math.PI * 2);
    ctx.arc(s * 0.5, 0, s * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3d7ea6';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * s * 0.45, s * 0.45);
      ctx.lineTo(i * s * 0.45 - s * 0.12, s * 0.85);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawCrop(ctx, crop, stage, cx, cy, wilted, pest) {
  ctx.save();
  ctx.translate(cx, cy);
  if (wilted) {
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.quadraticCurveTo(-14, -6, -20, 4);
    ctx.moveTo(0, 8);
    ctx.quadraticCurveTo(12, -8, 20, 2);
    ctx.stroke();
    ctx.fillStyle = '#a08c66';
    ctx.beginPath();
    ctx.arc(0, 10, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  if (stage === 0) {
    ctx.fillStyle = '#4a2f18';
    for (const [dx, dy] of [[-14, 4], [0, -2], [14, 5]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  // batang + daun
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  const height = stage === 1 ? 14 : stage === 2 ? 26 : 34;
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.lineTo(0, 12 - height);
  ctx.stroke();
  ctx.fillStyle = crop.leaf;
  const leaves = stage === 1 ? 2 : stage === 2 ? 4 : 6;
  for (let i = 0; i < leaves; i++) {
    const a = -Math.PI / 2 + (i - (leaves - 1) / 2) * 0.55;
    const len = stage === 1 ? 10 : 16;
    const lx = Math.cos(a) * len;
    const ly = 12 - height * 0.55 + Math.sin(a) * len * 0.7;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 9, 4.5, a, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 3) {
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy, r] of [[-12, -6, 7], [10, -14, 8], [2, -26, 7]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(dx - 2, dy - 2, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
    }
  }
  if (pest) {
    ctx.fillStyle = '#222';
    for (const [dx, dy] of [[-8, 0], [6, -8], [12, 4]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawWateringCan(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#4a7fb5';
  ctx.strokeStyle = '#2c5578';
  ctx.lineWidth = 2;
  // badan
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.lineTo(14, -6);
  ctx.lineTo(18, 12);
  ctx.lineTo(-12, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // cerat
  ctx.beginPath();
  ctx.moveTo(14, -2);
  ctx.lineTo(30, -14);
  ctx.lineTo(34, -10);
  ctx.lineTo(18, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // gagang
  ctx.beginPath();
  ctx.arc(-16, 2, 8, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  // tetes air
  ctx.fillStyle = '#7ec8f0';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(34 + i * 5, -4 + i * 8, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawTag(ctx, label, x, y, bg) {
  ctx.font = 'bold 11px sans-serif';
  const w = ctx.measureText(label).width + 12;
  ctx.fillStyle = bg;
  rr(ctx, x - w / 2, y - 9, w, 18, 9);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y + 0.5);
}

// ---- gambar utama ----
export function draw(state, ctx, mouse) {
  const season = seasonOf(state.day);
  const bgBySeason = { semi: '#bfe3b0', panas: '#a8d97a', gugur: '#e8c98a', dingin: '#cfe4ef' };
  ctx.fillStyle = bgBySeason[season.id];
  ctx.fillRect(0, 0, 1280, 800);

  drawHud(state, ctx, season);
  drawGarden(state, ctx, mouse);
  drawBottom(state, ctx);
  drawPanel(state, ctx, season);
  if (state.shopOpen) drawShop(state, ctx, season);
  if (state.over) drawGameOver(state, ctx);
  drawCursor(state, ctx, mouse);
}

function drawHud(state, ctx, season) {
  ctx.fillStyle = '#2e4d2a';
  ctx.fillRect(0, 0, 1280, 56);
  text(ctx, 'KEBUN EMPAT MUSIM', 16, 20, 22, '#fff', 'bold');
  text(ctx, '6 tanaman · 24 petak · 4 musim · 28 hari', 16, 42, 12, '#cfe8c0');
  // tengah: hari + musim + cuaca + ramalan
  const fav = CROP_BY_ID[season.favorite];
  text(ctx, `Hari ${Math.min(state.day, 28)} / 28`, 520, 20, 20, '#fff', 'bold', 'center');
  text(ctx, `Musim ${season.name} — favorit: ${fav.name} (tumbuh 1,5x, jual 2x)`, 520, 42, 12, season.color, 'bold', 'center');
  drawWeatherIcon(ctx, state.weather, 760, 20, 12);
  text(ctx, WEATHER[state.weather].name, 782, 20, 14, '#fff', 'bold');
  let fx = 860;
  text(ctx, 'Ramalan:', fx, 20, 12, '#cfe8c0');
  fx += 62;
  for (const f of state.forecast) {
    drawWeatherIcon(ctx, f, fx, 20, 9);
    fx += 26;
  }
  // kanan: koin + target ringkas
  const t = seasonTarget(state);
  text(ctx, `${state.coins} koin`, 1264, 20, 22, '#ffd23f', 'bold', 'right');
  text(ctx, `Target ${season.name}: ${t.harvest}/${t.needHarvest} panen · ${t.coins}/${t.needCoins} koin`, 1264, 42, 12, '#fff', 'normal', 'right');
}

function drawGarden(state, ctx, mouse) {
  // bedeng
  ctx.fillStyle = 'rgba(90, 60, 30, 0.35)';
  rr(ctx, GX - 8, GY - 8, 6 * PW + 5 * GAPX + 16, 4 * PH + 3 * GAPY + 16, 12);
  ctx.fill();
  for (let i = 0; i < state.plots.length; i++) {
    const plot = state.plots[i];
    const r = plotRect(i);
    const hover = mouse && mouse.plot === i;
    ctx.fillStyle = hover ? '#8a6a42' : '#6b4423';
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    rr(ctx, r.x + 6, r.y + 6, r.w - 12, r.h - 30, 6);
    ctx.fill();
    // nomor petak kecil
    text(ctx, `${i + 1}`, r.x + 8, r.y + 12, 10, 'rgba(255,255,255,0.5)');
    if (plot.crop) {
      const crop = CROP_BY_ID[plot.crop];
      const stage = stageOf(plot);
      drawCrop(ctx, crop, stage, r.x + r.w / 2, r.y + 62, plot.wilted, plot.pest);
      text(ctx, crop.name, r.x + r.w / 2, r.y + 96, 12, '#fff', 'bold', 'center');
      if (plot.wilted) drawTag(ctx, 'LAYU — cangkul!', r.x + r.w / 2, r.y + 106, '#7a4a21');
      else if (plot.pest) drawTag(ctx, 'HAMA! — cangkul!', r.x + r.w / 2, r.y + 106, '#8b1e1e');
      else if (stage === 3) drawTag(ctx, 'PANEN!', r.x + r.w / 2, r.y + 106, '#2e7d32');
      else text(ctx, `tahap ${stage + 1}/4`, r.x + r.w / 2, r.y + 106, 11, '#d8c8a8', 'normal', 'center');
    } else {
      text(ctx, 'kosong', r.x + r.w / 2, r.y + 62, 13, 'rgba(255,255,255,0.45)', 'normal', 'center');
      text(ctx, 'klik: tanam', r.x + r.w / 2, r.y + 84, 11, 'rgba(255,255,255,0.35)', 'normal', 'center');
    }
    // bar kelembapan
    const bx = r.x + 8, by = r.y + r.h - 12, bw = r.w - 16;
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    rr(ctx, bx, by, bw, 8, 4);
    ctx.fill();
    ctx.fillStyle = plot.moisture >= 40 ? '#3d9be9' : '#e8a13d';
    if (plot.moisture > 0) {
      rr(ctx, bx, by, Math.max(8, bw * (plot.moisture / 100)), 8, 4);
      ctx.fill();
    }
    text(ctx, `${Math.round(plot.moisture)}%`, r.x + r.w - 8, by + 4, 9, '#fff', 'normal', 'right');
  }
}

function drawBottom(state, ctx) {
  // log
  text(ctx, 'CATATAN KEBUN', 16, 640, 11, '#4a5a3a', 'bold');
  state.log.slice(-4).forEach((line, i) => {
    text(ctx, line, 16, 662 + i * 20, 13, '#2e3d24');
  });
  // tombol akhiri hari
  ctx.fillStyle = state.over ? '#888' : '#2e7d32';
  rr(ctx, END_BTN.x, END_BTN.y, END_BTN.w, END_BTN.h, 10);
  ctx.fill();
  text(ctx, 'AKHIRI HARI >>>', END_BTN.x + END_BTN.w / 2, END_BTN.y + 18, 15, '#fff', 'bold', 'center');
  text(ctx, '(Spasi)', END_BTN.x + END_BTN.w / 2, END_BTN.y + 38, 11, '#d8f0d0', 'normal', 'center');
  text(ctx, 'T Tanam · S Siram · P Panen · C Cangkul · 1-6 Benih · B Toko · J Jual · Spasi Akhiri Hari', 16, 762, 12, '#4a5a3a');
  text(ctx, `Panen total ${state.harvestedTotal} · Terjual ${state.soldTotal} · Sisa ${DAYS_TOTAL - Math.min(state.day, 28)} hari`, 16, 784, 12, '#4a5a3a');
}

function drawPanel(state, ctx, season) {
  const px = 856;
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  rr(ctx, px, 68, 408, 724, 12);
  ctx.fill();
  // alat
  text(ctx, 'ALAT  (klik / tombol)', px + 4, 70, 12, '#4a5a3a', 'bold');
  TOOLS.forEach((tool, i) => {
    const x = TOOL_X + i * (TOOL_W + TOOL_GAP);
    const active = state.tool === tool.id;
    ctx.fillStyle = active ? '#2e7d32' : '#e8e2d0';
    rr(ctx, x, TOOL_Y, TOOL_W, TOOL_H, 8);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 2;
      rr(ctx, x, TOOL_Y, TOOL_W, TOOL_H, 8);
      ctx.stroke();
    }
    text(ctx, `${tool.name} (${tool.key})`, x + TOOL_W / 2, TOOL_Y + 20, 12, active ? '#fff' : '#3a3a3a', 'bold', 'center');
  });
  // benih
  text(ctx, 'BENIH  (pilih 1-6, lalu klik petak)', px + 4, 140, 12, '#4a5a3a', 'bold');
  CROPS.forEach((crop, i) => {
    const y = SEED_Y + i * (SEED_H + SEED_GAP);
    const selected = state.selectedSeed === crop.id;
    const fav = season.favorite === crop.id;
    ctx.fillStyle = selected ? '#fff3c4' : '#f4efe2';
    rr(ctx, SEED_X, y, SEED_W, SEED_H, 6);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#2e7d32';
      ctx.lineWidth = 2;
      rr(ctx, SEED_X, y, SEED_W, SEED_H, 6);
      ctx.stroke();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(SEED_X + 16, y + SEED_H / 2, 8, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${i + 1}. ${crop.name}`, SEED_X + 30, y + SEED_H / 2, 13, '#222', 'bold');
    const priceLine = `${crop.growDays} hari · benih ${crop.seedCost} · jual ${sellPrice(crop.id, state.day)}${fav ? ' · 2x favorit' : ''}`;
    text(ctx, priceLine, SEED_X + 150, y + SEED_H / 2, 11, fav ? '#c25e00' : '#555', fav ? 'bold' : 'normal');
    text(ctx, `x${state.seeds[crop.id] || 0}`, SEED_X + SEED_W - 10, y + SEED_H / 2, 13, '#222', 'bold', 'right');
  });
  // keranjang
  text(ctx, 'KERANJANG PANEN', px + 4, 392, 12, '#4a5a3a', 'bold');
  const items = CROPS.filter((c) => (state.basket[c.id] || 0) > 0);
  if (items.length === 0) {
    text(ctx, 'Keranjang kosong — panen tanaman matang (P).', px + 4, 420, 12, '#777');
  } else {
    text(ctx, items.map((c) => `${state.basket[c.id]}x ${c.name}`).join(' · '), px + 4, 420, 13, '#222');
  }
  text(ctx, `${basketCount(state)} buah = ${basketValue(state)} koin`, px + 4, 444, 13, '#222', 'bold');
  ctx.fillStyle = basketCount(state) > 0 ? '#b8860b' : '#999';
  rr(ctx, SELL_BTN.x, SELL_BTN.y, SELL_BTN.w, SELL_BTN.h, 8);
  ctx.fill();
  text(ctx, 'JUAL SEMUA (J)', SELL_BTN.x + SELL_BTN.w / 2, SELL_BTN.y + 17, 13, '#fff', 'bold', 'center');
  // kalender
  text(ctx, 'KALENDER 28 HARI — 4 MUSIM', px + 4, 532, 12, '#4a5a3a', 'bold');
  SEASONS.forEach((s, si) => {
    text(ctx, s.name, CAL_X - 4, CAL_Y + si * (CAL_H + CAL_GAP) + CAL_H / 2, 10, s.dark, 'bold', 'right');
    for (let d = 0; d < 7; d++) {
      const day = si * 7 + d + 1;
      const x = CAL_X + d * (CAL_W + CAL_GAP);
      const y = CAL_Y + si * (CAL_H + CAL_GAP);
      ctx.fillStyle = day < state.day ? '#d8d8d8' : s.color;
      rr(ctx, x, y, CAL_W, CAL_H, 5);
      ctx.fill();
      if (day === Math.min(state.day, 28) && !state.over) {
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3;
        rr(ctx, x, y, CAL_W, CAL_H, 5);
        ctx.stroke();
      }
      text(ctx, `${day}`, x + CAL_W / 2, y + CAL_H / 2, 13, day < state.day ? '#888' : '#222', day === state.day ? 'bold' : 'normal', 'center');
    }
  });
  // target musim
  const t = seasonTarget(state);
  text(ctx, `TARGET MUSIM ${t.season.name.toUpperCase()} — bonus +50 koin`, px + 4, 706, 12, '#4a5a3a', 'bold');
  text(ctx, `Panen ${t.harvest}/${t.needHarvest}  ·  Koin ${t.coins}/${t.needCoins}`, px + 4, 730, 13, '#222');
  const bw = 400, bx = px + 4;
  ctx.fillStyle = '#ddd';
  rr(ctx, bx, 744, bw, 10, 5);
  ctx.fill();
  const frac = Math.min(1, (t.harvest / t.needHarvest + t.coins / t.needCoins) / 2);
  ctx.fillStyle = t.met ? '#2e7d32' : '#e8a100';
  if (frac > 0) {
    rr(ctx, bx, 744, Math.max(10, bw * frac), 10, 5);
    ctx.fill();
  }
  text(ctx, t.met ? 'TARGET TERCAPAI!' : 'Capai panen + koin sebelum musim berganti.', px + 4, 772, 12, t.met ? '#2e7d32' : '#777', 'bold');
}

function drawShop(state, ctx, season) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#fff8e6';
  rr(ctx, SHOP.x, SHOP.y, SHOP.w, SHOP.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#8a6a42';
  ctx.lineWidth = 3;
  rr(ctx, SHOP.x, SHOP.y, SHOP.w, SHOP.h, 14);
  ctx.stroke();
  text(ctx, 'TOKO BENIH', SHOP.x + 20, SHOP.y + 26, 24, '#3a2a12', 'bold');
  text(ctx, `Musim ${season.name} — favorit ${CROP_BY_ID[season.favorite].name}: harga jual 2x`, SHOP.x + 20, SHOP.y + 52, 13, '#7a5a2a');
  text(ctx, `Koin: ${state.coins}`, SHOP.x + SHOP.w - 130, SHOP.y + 26, 18, '#b8860b', 'bold', 'right');
  ctx.fillStyle = '#b8860b';
  rr(ctx, SHOP_CLOSE.x, SHOP_CLOSE.y, SHOP_CLOSE.w, SHOP_CLOSE.h, 8);
  ctx.fill();
  text(ctx, 'TUTUP (X)', SHOP_CLOSE.x + SHOP_CLOSE.w / 2, SHOP_CLOSE.y + 16, 12, '#fff', 'bold', 'center');
  CROPS.forEach((crop, i) => {
    const y = SHOP_ROW_Y + i * (SHOP_ROW_H + SHOP_ROW_GAP);
    const selected = state.shopRow === i;
    const fav = season.favorite === crop.id;
    ctx.fillStyle = selected ? '#fff3c4' : '#f4efe2';
    rr(ctx, SHOP.x + 20, y, SHOP.w - 40, SHOP_ROW_H, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#2e7d32';
      ctx.lineWidth = 2;
      rr(ctx, SHOP.x + 20, y, SHOP.w - 40, SHOP_ROW_H, 8);
      ctx.stroke();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(SHOP.x + 48, y + SHOP_ROW_H / 2, 16, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${i + 1}. ${crop.name}`, SHOP.x + 76, y + 24, 16, '#222', 'bold');
    text(ctx, `${crop.desc} — tumbuh ${crop.growDays} hari`, SHOP.x + 76, y + 50, 12, '#555');
    text(ctx, `Benih ${crop.seedCost} koin`, SHOP.x + 330, y + 24, 13, '#222', 'bold');
    text(ctx, `Jual ${sellPrice(crop.id, state.day)} koin${fav ? ' (favorit 2x!)' : ''}`, SHOP.x + 330, y + 50, 12, fav ? '#c25e00' : '#555', fav ? 'bold' : 'normal');
    ctx.fillStyle = state.coins >= crop.seedCost ? '#2e7d32' : '#999';
    rr(ctx, SHOP.x + SHOP.w - 110, y + 20, 80, 36, 8);
    ctx.fill();
    text(ctx, 'BELI', SHOP.x + SHOP.w - 70, y + 38, 13, '#fff', 'bold', 'center');
  });
  text(ctx, 'Atas/Bawah pilih · Enter / klik BELI · Esc / B tutup toko', SHOP.x + 20, SHOP.y + SHOP.h - 24, 13, '#7a5a2a');
}

function drawGameOver(state, ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#fff8e6';
  rr(ctx, 390, 240, 500, 300, 16);
  ctx.fill();
  text(ctx, 'TAHUN SELESAI!', 640, 290, 32, '#2e7d32', 'bold', 'center');
  text(ctx, '28 hari, 4 musim sudah dilewati.', 640, 330, 15, '#555', 'normal', 'center');
  text(ctx, `Koin akhir: ${state.coins}`, 640, 380, 20, '#b8860b', 'bold', 'center');
  text(ctx, `Total panen: ${state.harvestedTotal}  ·  Terjual: ${state.soldTotal}`, 640, 414, 16, '#222', 'normal', 'center');
  const bonus = state.bonusPaid.filter(Boolean).length;
  text(ctx, `Bonus target musim: ${bonus} dari 4 (+${bonus * 50} koin)`, 640, 444, 16, '#222', 'normal', 'center');
  text(ctx, 'Tekan R untuk berkebun satu tahun lagi.', 640, 500, 15, '#2e7d32', 'bold', 'center');
}

function drawCursor(state, ctx, mouse) {
  if (!mouse || mouse.x < 0 || state.shopOpen) return;
  if (state.tool === 'water') {
    drawWateringCan(ctx, mouse.x + 18, mouse.y - 6);
    drawTag(ctx, 'SIRAM — gembor di tangan', mouse.x + 60, mouse.y + 30, '#2c5578');
  } else {
    const tool = TOOLS.find((t) => t.id === state.tool);
    const label = tool ? `${tool.name.toUpperCase()} — ${tool.hint}` : '';
    drawTag(ctx, label, mouse.x + 10, mouse.y - 14, '#333');
  }
}
