// SENJA RUNWAY AGUNG — data musim pos, sortie, dan front cuaca.
// Kurir pos udara Nusantara: 18 sortie bernama dalam 3 musim pos,
// 4 front cuaca bernama. Semua angka di sini tercetak di frame game.

export const GAME_TITLE = 'SENJA RUNWAY AGUNG';
export const GAME_TAGLINE = 'Kurir pos udara Nusantara — terbang, putuskan, antar karungnya';
export const SCALE_STRIP = '18 sortie · 6 pesawat · 36 refit · 4 front cuaca · 24 feat';

export const SEASONS = [
  {
    id: 'musim-hujan',
    name: 'Musim Hujan',
    span: 'Sortie 1–6',
    hazard: 'Sel hujan tropis, landasan basah, karung rawan lembap',
    bonus: 'Bayaran +10% untuk karung kering sempurna',
  },
  {
    id: 'musim-angin-gunung',
    name: 'Musim Angin Gunung',
    span: 'Sortie 7–12',
    hazard: 'Downdraught lereng vulkanik, crosswind celah pegunungan',
    bonus: 'Bayaran +15% untuk pendaratan di bawah 90 kt',
  },
  {
    id: 'musim-kabut-fajar',
    name: 'Musim Kabut Fajar',
    span: 'Sortie 13–18',
    hazard: 'Kabut fajar, jarak pandang 400 m, lampu landasan wajib',
    bonus: 'Bayaran +20% untuk tiba sebelum matahari terbit penuh',
  },
];

// Tiap sortie: rute antar pulau bernama, karung kg, jarak km,
// bayaran rupiah ribu, tenggat menit, dan panel DECISION dua pilihan
// berangka. Pilihan mengubah sortie berikutnya lewat damage, fuel,
// reputasi, dan kondisi karung yang terbawa.
export const SORTIES = [
  {
    n: 1, season: 0, name: 'Surat Pertama ke Ambon',
    from: 'Makassar', to: 'Ambon', mailKg: 420, distanceKm: 980,
    payK: 18400, deadlineMin: 210, cruiseFt: 9500, windKt: 14,
    cargo: 'Surat dinas + vaksin dingin',
    decision: {
      title: 'DECISION — Sel hujan di atas Laut Banda',
      a: { label: 'TEROBOS sel hujan', fuel: -18, wing: 12, timeMin: -14, pay: 0, note: 'Tiba 14 mnt awal, sayap kena hantaman hujan' },
      b: { label: 'MEMUTAR via celah selatan', fuel: -6, wing: 0, timeMin: 22, pay: -8, note: 'Fuel aman, karung lembap −8% bayaran' },
    },
  },
  {
    n: 2, season: 0, name: 'Karung Basah dari Kendari',
    from: 'Ambon', to: 'Kendari', mailKg: 510, distanceKm: 760,
    payK: 15200, deadlineMin: 180, cruiseFt: 8500, windKt: 11,
    cargo: 'Paket dagang + dokumen tanah',
    decision: {
      title: 'DECISION — Landasan Kendari tergenang 3 cm',
      a: { label: 'MENDARAT sekarang', fuel: -2, gear: 9, timeMin: -18, pay: 0, note: 'Aquaplaning: roda +9% damage' },
      b: { label: 'HOLDING 18 menit', fuel: -11, gear: 0, timeMin: 18, pay: -5, note: 'Bakar fuel holding, tenggat mepet −5%' },
    },
  },
  {
    n: 3, season: 0, name: 'Vaksin untuk Ternate',
    from: 'Kendari', to: 'Ternate', mailKg: 380, distanceKm: 690,
    payK: 16800, deadlineMin: 170, cruiseFt: 10500, windKt: 16,
    cargo: 'Vaksin rantai dingin 2–8°C',
    decision: {
      title: 'DECISION — Rantai dingin tersisa 95 menit',
      a: { label: 'NAIK ke 12.500 ft', fuel: -14, engine: 6, timeMin: -9, pay: 6, note: 'Udara dingin jaga vaksin, mesin kerja keras' },
      b: { label: 'TETAP 8.500 ft', fuel: -4, engine: 0, timeMin: 6, pay: -12, note: 'Sebagian vaksin hangat −12% bayaran' },
    },
  },
  {
    n: 4, season: 0, name: 'Benih Padi ke Gorontalo',
    from: 'Ternate', to: 'Gorontalo', mailKg: 640, distanceKm: 720,
    payK: 14100, deadlineMin: 190, cruiseFt: 9000, windKt: 9,
    cargo: 'Benih padi unggul 640 kg',
    decision: {
      title: 'DECISION — Muatan berat, landasan pendek 1.100 m',
      a: { label: 'KURANGI fuel cadangan', fuel: -16, gear: 4, timeMin: -4, pay: 0, note: 'Bingo mepet, roda rem keras +4%' },
      b: { label: 'SPLIT dua kali angkut', fuel: -9, gear: 0, timeMin: 48, pay: -10, note: 'Dua trip, separuh benih telat −10%' },
    },
  },
  {
    n: 5, season: 0, name: 'Surat Lebaran Palu',
    from: 'Gorontalo', to: 'Palu', mailKg: 455, distanceKm: 540,
    payK: 12300, deadlineMin: 150, cruiseFt: 8000, windKt: 12,
    cargo: 'Kartu lebaran + parcel keluarga',
    decision: {
      title: 'DECISION — Petir di celah Teluk Tomini',
      a: { label: 'SELAM di bawah awan 3.000 ft', fuel: -8, tail: 7, timeMin: -6, pay: 0, note: 'Turbulensi rendah hantam ekor +7%' },
      b: { label: 'TUNGGU di Gorontalo 30 mnt', fuel: 0, tail: 0, timeMin: 30, pay: -7, note: 'Aman, parcel telat −7% bayaran' },
    },
  },
  {
    n: 6, season: 0, name: 'Final Musim Hujan: Manado',
    from: 'Palu', to: 'Manado', mailKg: 590, distanceKm: 610,
    payK: 19700, deadlineMin: 165, cruiseFt: 11000, windKt: 19,
    cargo: 'Obat + surat prioritas provinsi',
    decision: {
      title: 'DECISION — Front Selat Makassar menutup jalur',
      a: { label: 'TEROBOS front sekarang', fuel: -21, wing: 15, timeMin: -16, pay: 10, note: 'Bonus tepat waktu +10%, sayap babak belur' },
      b: { label: 'DARAT darurat di Luwuk', fuel: -5, wing: 0, timeMin: 55, pay: -18, note: 'Semalam di Luwuk, −18% bayaran' },
    },
  },
  {
    n: 7, season: 1, name: 'Kopi Toraja ke Balikpapan',
    from: 'Manado', to: 'Balikpapan', mailKg: 700, distanceKm: 890,
    payK: 21500, deadlineMin: 200, cruiseFt: 11500, windKt: 21,
    cargo: 'Kopi arabika sangrai 700 kg',
    decision: {
      title: 'DECISION — Downdraught lereng Klabat 1.800 fpm',
      a: { label: 'LAWAN dengan full throttle', fuel: -17, engine: 10, timeMin: -8, pay: 0, note: 'Mesin panas +10%, ketinggian selamat' },
      b: { label: 'IKUTI turun lalu panjat lagi', fuel: -7, engine: 0, timeMin: 13, pay: -4, note: 'Hemat mesin, kopi terguncang −4%' },
    },
  },
  {
    n: 8, season: 1, name: 'Suku Cadang ke Denpasar',
    from: 'Balikpapan', to: 'Denpasar', mailKg: 520, distanceKm: 940,
    payK: 22800, deadlineMin: 205, cruiseFt: 12000, windKt: 17,
    cargo: 'Suku cadang kapal feri',
    decision: {
      title: 'DECISION — Crosswind Ngurah Rai 24 kt gusting 31',
      a: { label: 'MENDARAT crab 12°', fuel: -3, gear: 11, timeMin: -12, pay: 0, note: 'Roda samping kena beban +11%' },
      b: { label: 'GO-AROUND + divert Mataram', fuel: -15, gear: 0, timeMin: 64, pay: -14, note: 'Selamat, feri telat berangkat −14%' },
    },
  },
  {
    n: 9, season: 1, name: 'Tenun Ikat Labuan Bajo',
    from: 'Denpasar', to: 'Labuan Bajo', mailKg: 340, distanceKm: 520,
    payK: 13600, deadlineMin: 140, cruiseFt: 7500, windKt: 15,
    cargo: 'Tenun ikat Flores + surat wisata',
    decision: {
      title: 'DECISION — Angin Monsun Flores menguat',
      a: { label: 'TERBANG rendah di atas laut', fuel: -9, prop: 8, timeMin: -5, pay: 0, note: 'Semprotan garam di baling +8%' },
      b: { label: 'NAIK di atas monsun 11.000 ft', fuel: -13, prop: 0, timeMin: 9, pay: -3, note: 'Fuel boros, tenun aman −3% waktu' },
    },
  },
  {
    n: 10, season: 1, name: 'Ikan Asin ke Kupang',
    from: 'Labuan Bajo', to: 'Kupang', mailKg: 610, distanceKm: 480,
    payK: 12900, deadlineMin: 135, cruiseFt: 7000, windKt: 18,
    cargo: 'Ikan asin + garam rakyat',
    decision: {
      title: 'DECISION — Landasan Kupang crosswind 21 kt',
      a: { label: 'FLAPS penuh, sentuh 78 kt', fuel: -4, wing: 5, timeMin: -7, pay: 8, note: 'Bonus musim +8%, sayap flex +5%' },
      b: { label: 'KECEPATAN aman 105 kt', fuel: -6, wing: 0, timeMin: 4, pay: -6, note: 'Rem panjang, sebagian ikan tumpah −6%' },
    },
  },
  {
    n: 11, season: 1, name: 'Dokumen Tambang Sorong',
    from: 'Kupang', to: 'Sorong', mailKg: 465, distanceKm: 1240,
    payK: 26400, deadlineMin: 260, cruiseFt: 12500, windKt: 20,
    cargo: 'Dokumen tambang + peta geologi',
    decision: {
      title: 'DECISION — Badai Arafura di jalur lurus',
      a: { label: 'POTONG tepi badai', fuel: -19, tail: 12, timeMin: -21, pay: 0, note: 'Ekor dihantam gust +12%' },
      b: { label: 'MEMUTAR via Banda', fuel: -24, tail: 0, timeMin: 38, pay: -9, note: 'Fuel planner kritis, −9% tenggat' },
    },
  },
  {
    n: 12, season: 1, name: 'Final Angin Gunung: Jayapura',
    from: 'Sorong', to: 'Jayapura', mailKg: 575, distanceKm: 1080,
    payK: 28900, deadlineMin: 240, cruiseFt: 13000, windKt: 23,
    cargo: 'Peralatan puskesmas pegunungan',
    decision: {
      title: 'DECISION — Kabut Jayawijaya menutup celah',
      a: { label: 'IKUTI sungai sebagai panduan', fuel: -12, wing: 9, timeMin: -11, pay: 12, note: 'Bonus berani +12%, sayap nyaris tebing' },
      b: { label: 'PANJAT di atas kabut', fuel: -18, wing: 0, timeMin: 17, pay: -5, note: 'Oksigen tipis, −5% bayaran' },
    },
  },
  {
    n: 13, season: 2, name: 'Fajar Pertama di Biak',
    from: 'Jayapura', to: 'Biak', mailKg: 430, distanceKm: 560,
    payK: 17400, deadlineMin: 150, cruiseFt: 9000, windKt: 8,
    cargo: 'Surat fajar + koran pagi',
    decision: {
      title: 'DECISION — Kabut fajar, visibilitas 400 m',
      a: { label: 'ILS + lampu penuh, lanjut', fuel: -5, gear: 6, timeMin: -13, pay: 10, note: 'Bonus fajar +10%, sentuhan keras +6%' },
      b: { label: 'HOLDING sampai kabut naik', fuel: -14, gear: 0, timeMin: 35, pay: -11, note: 'Koran jadi koran siang −11%' },
    },
  },
  {
    n: 14, season: 2, name: 'Cokelat Nabire',
    from: 'Biak', to: 'Nabire', mailKg: 555, distanceKm: 430,
    payK: 14900, deadlineMin: 130, cruiseFt: 8000, windKt: 10,
    cargo: 'Biji kakao fermentasi',
    decision: {
      title: 'DECISION — Landasan tanah Nabire lembek',
      a: { label: 'SENTUH pelan roda belakang dulu', fuel: -3, gear: 8, timeMin: -6, pay: 0, note: 'Roda amblas ringan +8%' },
      b: { label: 'BUANG sebagian fuel demi ringan', fuel: -20, gear: 0, timeMin: 2, pay: -8, note: 'Fuel terbuang = biaya −8%' },
    },
  },
  {
    n: 15, season: 2, name: 'Emas Surat Timika',
    from: 'Nabire', to: 'Timika', mailKg: 390, distanceKm: 510,
    payK: 20100, deadlineMin: 145, cruiseFt: 10000, windKt: 13,
    cargo: 'Dokumen tambang tersegel',
    decision: {
      title: 'DECISION — Awan cumulonimbus di atas Mimika',
      a: { label: 'SELIP di antara dua sel', fuel: -11, engine: 7, timeMin: -10, pay: 0, note: 'Turbulensi sedang, mesin +7%' },
      b: { label: 'MEMUTAR jauh ke selatan', fuel: -16, engine: 0, timeMin: 29, pay: -13, note: 'Segel telat dibuka −13%' },
    },
  },
  {
    n: 16, season: 2, name: 'Sagu Merauke',
    from: 'Timika', to: 'Merauke', mailKg: 680, distanceKm: 720,
    payK: 19300, deadlineMin: 185, cruiseFt: 9500, windKt: 12,
    cargo: 'Sagu + surat perbatasan',
    decision: {
      title: 'DECISION — Rawa kabut di final Merauke',
      a: { label: 'RENDAH ikuti lampu jalan', fuel: -7, prop: 6, timeMin: -9, pay: 9, note: 'Bonus fajar +9%, baling kena serangga rawa' },
      b: { label: 'NAIK tunggu matahari', fuel: -13, prop: 0, timeMin: 27, pay: -10, note: 'Sagu lembap kabut −10%' },
    },
  },
  {
    n: 17, season: 2, name: 'Balik ke Mataram',
    from: 'Merauke', to: 'Mataram', mailKg: 500, distanceKm: 1390,
    payK: 29700, deadlineMin: 290, cruiseFt: 13500, windKt: 22,
    cargo: 'Arsip musim + oleh-oleh pos',
    decision: {
      title: 'DECISION — Jarak terpanjang, bingo fuel ketat',
      a: { label: 'LEAN mixture maksimal', fuel: -10, engine: 12, timeMin: 8, pay: 0, note: 'Mesin panas lean +12%, fuel selamat' },
      b: { label: 'SINGGAH isi fuel di Kupang', fuel: -4, engine: 0, timeMin: 52, pay: -15, note: 'Aman tapi −15% tenggat' },
    },
  },
  {
    n: 18, season: 2, name: 'Pulang Senja ke Makassar',
    from: 'Mataram', to: 'Makassar', mailKg: 720, distanceKm: 640,
    payK: 32500, deadlineMin: 175, cruiseFt: 11000, windKt: 16,
    cargo: 'Karung terakhir: surat seluruh Nusantara',
    decision: {
      title: 'DECISION — Senja terakhir, front di Selat Makassar',
      a: { label: 'TEROBOS demi tiba saat senja', fuel: -17, wing: 10, timeMin: -15, pay: 20, note: 'Bonus senja +20%, sayap terakhir babak' },
      b: { label: 'MEMUTAR tiba malam hari', fuel: -8, wing: 0, timeMin: 31, pay: -6, note: 'Selamat, pesta pos tanpa kamu −6%' },
    },
  },
];

// 4 front cuaca bernama dengan jam hitung mundur merah di HUD.
export const FRONTS = [
  { id: 'front-selat-makassar', name: 'Front Selat Makassar', closesInMin: 47, windKt: 28, rainMm: 42, threat: 'Menutup jalur Makassar–Manado' },
  { id: 'badai-arafura', name: 'Badai Arafura', closesInMin: 83, windKt: 41, rainMm: 68, threat: 'Sel petir Kupang–Sorong' },
  { id: 'kabut-jayawijaya', name: 'Kabut Pegunungan Jayawijaya', closesInMin: 26, windKt: 12, rainMm: 4, threat: 'Visibilitas celah turun ke 300 m' },
  { id: 'monsun-flores', name: 'Angin Monsun Flores', closesInMin: 64, windKt: 33, rainMm: 18, threat: 'Crosswind Denpasar–Labuan Bajo' },
];

// Label tempat di terrain cover, dikenali sebagai Nusantara.
export const PLACE_LABELS = [
  { name: 'Makassar', x: 0.335, y: 0.725 },
  { name: 'G. Bawakaraeng', x: 0.40, y: 0.545 },
  { name: 'Selat Makassar', x: 0.375, y: 0.475 },
  { name: 'Sawah Maros', x: 0.665, y: 0.705 },
  { name: 'Pelabuhan Paotere', x: 0.315, y: 0.755 },
  { name: 'Laut Flores', x: 0.68, y: 0.505 },
];

// Radio bernama: callsign menara + pesan bergilir.
export const RADIO_CALLS = [
  { from: 'Makassar Tower 118.1', text: 'Senja Agung, front menutup 47 menit lagi, bingo fuel 182 L.' },
  { from: 'Ambon Approach 121.7', text: 'Karung vaksin diterima, rantai dingin aman 94 menit.' },
  { from: 'Kupang Tower 118.7', text: 'Crosswind 21 kt gusting 28, runway 07 basah.' },
  { from: 'Jayapura Info 126.9', text: 'Kabut celah 300 meter, lampu landasan menyala penuh.' },
  { from: 'Pos Nusantara Ops', text: '18 sortie musim ini, reputasi kurir di tanganmu.' },
];

export function sortieByNumber(n) {
  return SORTIES.find((s) => s.n === n) || SORTIES[0];
}

export function seasonOfSortie(sortie) {
  return SEASONS[sortie.season];
}

export function totalMailKg() {
  return SORTIES.reduce((sum, s) => sum + s.mailKg, 0);
}

export function totalDistanceKm() {
  return SORTIES.reduce((sum, s) => sum + s.distanceKm, 0);
}

export function totalPayK() {
  return SORTIES.reduce((sum, s) => sum + s.payK, 0);
}
