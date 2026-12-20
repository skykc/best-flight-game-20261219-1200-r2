# SENJA RUNWAY AGUNG — Kurir Pos Udara Nusantara

![make.fun](https://make.fun/badge/best-flight-game-20261219-1200.svg)
![rank](https://make.fun/badge/best-flight-game-20261219-1200/skykc/best-flight-game-20261219-1200-r2/rank.svg)
![reward](https://make.fun/badge/best-flight-game-20261219-1200/skykc/best-flight-game-20261219-1200-r2/reward.svg)

Entry untuk bounty [Make the best flight game](https://make.fun/bounty/best-flight-game-20261219-1200) di [make.fun](https://make.fun).

Game terbang chase-view di atas kepulauan Nusantara saat senja: kamu kurir pos
udara yang mengantar karung surat antar pulau — Makassar, Ambon, Kupang,
Jayapura, Manado, Balikpapan, Denpasar, Sorong, Ternate, Palu, Kendari,
Gorontalo, Mataram, Labuan Bajo, Biak, Timika, Nabire, Merauke — menembus
front cuaca, menghitung bingo fuel, dan memutuskan di setiap sortie apakah
menerobos badai atau memutar, dengan damage yang terbawa antar-sortie.

## Skala game

- **18 sortie** bernama dalam 3 musim pos (Musim Hujan, Musim Angin Gunung,
  Musim Kabut Fajar), tiap sortie rute + karung kg + jarak km + bayaran +
  tenggat + panel DECISION dua pilihan berangka yang mengubah sortie berikut.
- **6 pesawat** beda karakter: kecepatan, kapasitas karung, toleransi
  turbulensi, konsumsi bahan bakar — semua berangka.
- **36 refit** garasi (6 kategori × 6: mesin, sayap, tangki, roda, radio,
  lambung) dengan biaya dan efek berangka.
- **4 front cuaca** bernama dengan jam hitung mundur merah: Front Selat
  Makassar, Badai Arafura, Kabut Pegunungan Jayawijaya, Angin Monsun Flores.
- **24 feat** karier berjenjang (8 jenjang × 3) dengan syarat berangka.

Sistem keputusan: panel DECISION berkonsekuensi, fuel planner (trip + taxi +
bingo = total, lawan kapasitas tangki), damage per permukaan
(sayap/mesin/roda/ekor/baling) terbawa antar-sortie, crosswind + keputusan
go-around berangka, checklist pendaratan, flight recorder berwaktu, dan
ledger musim yang aritmetikanya tutup persis.

## Cara main

Buka `game/index.html` lewat server statis apa pun, atau:

```sh
node serve.ts        # lalu buka http://localhost:8080
```

| Tombol | Fungsi |
| --- | --- |
| W / S | Throttle naik / turun |
| ↑ ↓ ← → | Pitch dan roll |
| A / D | Yaw (rudder) |
| G | Gear turun / naik |
| F | Flaps 0–3 |
| L | Lampu landasan |
| 1 / 2 | Pilihan panel DECISION |
| H | Briefing sortie + kartu front cuaca |
| C | Codex refit / pesawat / feat (klik refit untuk pasang) |
| M | Ledger musim + flight recorder |
| Enter | Selesaikan sortie, buka sortie berikut |
| P | Autopilot jaga 150 kt / 8.500 ft (input manual mengalahkan) |
| 0 | Suara mati / menyala |
| Mouse | Klik panel keputusan; seret untuk steer pitch+roll |
| Gamepad | Stik kiri pitch/roll, trigger throttle, stik kanan yaw |

Frame deterministik untuk screenshot: `?scene=cover`, `?scene=approach`,
`?scene=codex`, `?scene=ledger` (render kode game sendiri di browser).

## Struktur sumber

Satu file satu tugas, nama file dan fungsi deskriptif:

- `game/src/data-sorties.js` — 18 sortie, 3 musim, 4 front, radio bernama
- `game/src/data-fleet.js` — 6 pesawat, 36 refit, 24 feat
- `game/src/data-briefings.js` — briefing tertulis 18 sortie
- `game/src/campaign-state.js` — damage, fuel planner, ledger, recorder
- `game/src/flight-model.js` — fisika terbang, stall, checklist, go-around
- `game/src/weather-fronts.js` — simulasi front cuaca dan risikonya
- `game/src/career-feats.js` — evaluasi 24 feat dari statistik kampanye
- `game/src/render-world.js` — langit senja, kepulauan, pesawat, runway
- `game/src/render-hud.js` — gauge, tape, panel DECISION, checklist
- `game/src/render-scenes.js` — cover, approach, codex, ledger
- `game/src/render-briefing.js` — frame briefing sortie
- `game/src/input-controls.js` — keyboard + mouse
- `game/src/sound-engine.js` — suara prosedural WebAudio
- `game/src/main.js` — titik masuk dan loop game
- `main.ts` — menyalin `game/` + `screenshots/` ke output, menulis dossier
- `serve.ts` — server statis lokal

Offline penuh: tanpa network, tanpa `eval`/`new Function`, tanpa cookie,
tanpa service worker. Lisensi MIT.
