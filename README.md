# Kebun Empat Musim — 6 tanaman, 24 petak, 4 musim

[![Bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/erzav31/kebun-empat-musim-2/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/erzav31/kebun-empat-musim-2/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

Game berkebun 2D canvas orisinil untuk [make.fun — Make the best gardening game](https://make.fun/c/best-gardening-game-20261201-2200). Jalan dari static files tanpa network request, dimainkan dengan keyboard + mouse di desktop Chrome.

## Cara main

Kelola **24 petak** (4 bedeng × 6) selama **28 hari** — satu tahun penuh dalam **4 musim** × 7 hari. Tiap musim punya tanaman favorit yang tumbuh 1,5× lebih cepat dan harga jual 2×:

| Musim | Favorit | Target |
|---|---|---|
| Semi (hari 1–7) | Stroberi | panen 6 + 120 koin |
| Panas (hari 8–14) | Jagung | panen 8 + 180 koin |
| Gugur (hari 15–21) | Labu | panen 10 + 240 koin |
| Dingin (hari 22–28) | Wortel | panen 12 + 300 koin |

Capai target musim dan dapat bonus **+50 koin**.

**6 tanaman** (4 tahap tumbuh: benih → kecambah → tumbuh → siap panen):

| Tanaman | Tumbuh | Benih | Jual |
|---|---|---|---|
| Selada | 2 hari | 4 | 9 |
| Wortel | 3 hari | 5 | 13 |
| Tomat | 4 hari | 8 | 16 |
| Jagung | 4 hari | 10 | 19 |
| Stroberi | 5 hari | 12 | 21 |
| Labu | 6 hari | 14 | 23 |

**Kelembapan tanah** 0–100% per petak (bar biru): tanaman hanya tumbuh bila ≥40. Cerah mengeringkan 25/hari, berawan 10/hari, hujan membasahi semua petak gratis (≥80). 2 hari kering (<20) → tanaman layu, harus dicangkul. **Hama** 12%/hari menyerang satu petak tumbuh dan menghentikan tumbuh sampai dicangkul. Ramalan cuaca 3 hari terlihat di HUD.

## Kontrol

- **T** Tanam · **S** Siram (gembor di tangan) · **P** Panen · **C** Cangkul
- **1–6** pilih benih · **Spasi** akhiri hari · **B** Toko Benih · **J** jual semua panen · **Esc** tutup toko
- Semua alat dan benih juga bisa diklik dengan mouse.

## Menjalankan

```sh
node serve.ts   # atau: python3 -m http.server 8080 --directory game
```

Buka `game/index.html` di desktop Chrome. Adegan tangkapan layar (dipakai untuk `screenshots/`):

- `?shot=cover` — hari 11/28 musim Panas, 23 petak terisi, gembor di tangan
- `?shot=shop` — Toko Benih terbuka, hari 4 musim Semi
- `?shot=harvest` — hari 18 musim Gugur, 10 tanaman matang
- `?shot=winter` — hari 24 musim Dingin, 1 petak layu

## Struktur source

- `game/src/config.js` — tanaman, musim, cuaca, ekonomi
- `game/src/random.js` — RNG ber-seed (mulberry32)
- `game/src/state.js` — bentuk permainan + hitungan turunan
- `game/src/simulation.js` — tanam, siram, panen, cangkul, ganti hari
- `game/src/shop.js` — Toko Benih + jual panen
- `game/src/input.js` — keyboard + mouse
- `game/src/render.js` — semua gambar + hit-test
- `game/src/main.js` — boot, loop, adegan screenshot
- `main.ts` — menyerahkan game + menulis `dossier.json`
- `vendor/makefun-game.ts` — library make.fun dari kit, tanpa diubah

Lisensi: MIT.
