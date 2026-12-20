// SENJA RUNWAY AGUNG — armada, garasi refit, dan tangga karier.
// 6 pesawat beda karakter, 36 refit (6 kategori x 6), 24 feat
// berjenjang. Semua angka tercetak di codex dan HUD.

export const AIRCRAFT = [
  {
    id: 'senja-agung', name: 'Senja Agung SA-7', role: 'Kurir utama segala musim',
    cruiseKt: 168, capacityKg: 760, turbulenceTol: 7, fuelPerHourL: 212,
    tankL: 1450, stallKt: 62, priceK: 0, note: 'Seimbang: karung besar, fuel cukup bingo',
  },
  {
    id: 'garuda-kecil', name: 'Garuda Kecil GK-3', role: 'Sprinter surat prioritas',
    cruiseKt: 196, capacityKg: 430, turbulenceTol: 5, fuelPerHourL: 268,
    tankL: 1100, stallKt: 71, priceK: 42000, note: 'Tercepat, karung kecil, boros di headwind',
  },
  {
    id: 'kerbau-langit', name: 'Kerbau Langit KL-9', role: 'Pengangkut berat landasan tanah',
    cruiseKt: 141, capacityKg: 980, turbulenceTol: 9, fuelPerHourL: 246,
    tankL: 1680, stallKt: 54, priceK: 58000, note: 'Roda besar, stall rendah, lambat tapi pasti',
  },
  {
    id: 'camar-flores', name: 'Camar Flores CF-5', role: 'Spesialis angin monsun',
    cruiseKt: 174, capacityKg: 560, turbulenceTol: 10, fuelPerHourL: 198,
    tankL: 1320, stallKt: 66, priceK: 51000, note: 'Sayap lentur menelan gust 33 kt',
  },
  {
    id: 'fajar-buta', name: 'Fajar Buta FB-2', role: 'Pemburu kabut fajar',
    cruiseKt: 158, capacityKg: 500, turbulenceTol: 6, fuelPerHourL: 186,
    tankL: 1210, stallKt: 60, priceK: 47000, note: 'ILS + lampu badai, hemat fuel holding',
  },
  {
    id: 'raja-senja', name: 'Raja Senja RS-12', role: 'Flagship final musim',
    cruiseKt: 188, capacityKg: 840, turbulenceTol: 8, fuelPerHourL: 231,
    tankL: 1900, stallKt: 58, priceK: 96000, note: 'Jarak 1.390 km tanpa singgah, bingo lega',
  },
];

export const REFIT_CATEGORIES = [
  { id: 'mesin', name: 'MESIN', color: '#ffb347' },
  { id: 'sayap', name: 'SAYAP', color: '#7ee0a3' },
  { id: 'tangki', name: 'TANGKI', color: '#6ec6ff' },
  { id: 'roda', name: 'RODA', color: '#f2e38a' },
  { id: 'radio', name: 'RADIO', color: '#d8a7ff' },
  { id: 'lambung', name: 'LAMBUNG', color: '#ff9d9d' },
];

// 36 refit: tiap kategori 6 tingkat, biaya ribu rupiah + efek berangka.
export const REFITS = [
  // MESIN
  { id: 'mesin-1', cat: 'mesin', name: 'Busi Iridium Ganda', costK: 1800, effect: 'Start dingin −40%, misfire 0', stat: '+2 kt cruise' },
  { id: 'mesin-2', cat: 'mesin', name: 'Turbocharger Kecil', costK: 6400, effect: 'Tenaga di 12.500 ft +18%', stat: '+9 kt di ketinggian' },
  { id: 'mesin-3', cat: 'mesin', name: 'Lean-Mixture Otomatis', costK: 5200, effect: 'Fuel −11% saat cruise', stat: '−23 L/jam' },
  { id: 'mesin-4', cat: 'mesin', name: 'Pendingin Oli Besar', costK: 3900, effect: 'Full throttle aman 2x lebih lama', stat: 'Damage mesin −35%' },
  { id: 'mesin-5', cat: 'mesin', name: 'Propeler 3 Bilah Komposit', costK: 8700, effect: 'Daya dorong takeoff +14%', stat: 'Roll landasan −90 m' },
  { id: 'mesin-6', cat: 'mesin', name: 'Mesin Senja Mk.II', costK: 24000, effect: 'Cruise +16 kt, fuel −8%', stat: 'Damage mesin −50%' },
  // SAYAP
  { id: 'sayap-1', cat: 'sayap', name: 'Winglet Kecil', costK: 2600, effect: 'Drag ujung sayap −6%', stat: 'Fuel −4%' },
  { id: 'sayap-2', cat: 'sayap', name: 'Kulit Sayap Anti-Hujan', costK: 3400, effect: 'Hantaman hujan damage −45%', stat: 'Sayap awet di front' },
  { id: 'sayap-3', cat: 'sayap', name: 'Flaps Fowler Lebar', costK: 7100, effect: 'Stall −8 kt, sentuh lebih pelan', stat: 'Bonus musim mudah' },
  { id: 'sayap-4', cat: 'sayap', name: 'Spar Karbon Lentur', costK: 9800, effect: 'Gust 33 kt teredam 30%', stat: 'Turbulensi tol +2' },
  { id: 'sayap-5', cat: 'sayap', name: 'De-Ice Boot Sayap', costK: 5600, effect: 'Es di 13.500 ft tidak menempel', stat: 'Aman panjat kabut' },
  { id: 'sayap-6', cat: 'sayap', name: 'Sayap Senja Laminar', costK: 21500, effect: 'Cruise +11 kt, stall −6 kt', stat: 'Damage sayap −40%' },
  // TANGKI
  { id: 'tangki-1', cat: 'tangki', name: 'Tangki Sayap Tambahan', costK: 4200, effect: 'Kapasitas +180 L', stat: 'Bingo +180 L' },
  { id: 'tangki-2', cat: 'tangki', name: 'Fuel Gauge Digital', costK: 1500, effect: 'Planner akurat ±5 L', stat: 'Tidak ada fuel kaget' },
  { id: 'tangki-3', cat: 'tangki', name: 'Pompa Transfer Cepat', costK: 2900, effect: 'Seimbang tangki 4x lebih cepat', stat: 'Roll stabil saat bingo' },
  { id: 'tangki-4', cat: 'tangki', name: 'Tangki Perut Lepas-Pasang', costK: 7800, effect: 'Kapasitas +320 L, karung −60 kg', stat: 'Sortie 1.390 km aman' },
  { id: 'tangki-5', cat: 'tangki', name: 'Filter Fuel Anti-Air', costK: 2200, effect: 'Fuel hujan tidak mogok', stat: 'Mesin aman musim hujan' },
  { id: 'tangki-6', cat: 'tangki', name: 'Sistem Fuel Senja Total', costK: 18900, effect: 'Kapasitas +450 L, gauge ±2 L', stat: 'Bingo selalu lega' },
  // RODA
  { id: 'roda-1', cat: 'roda', name: 'Ban Lumpur Lebar', costK: 2400, effect: 'Landasan tanah tidak amblas', stat: 'Damage roda −30%' },
  { id: 'roda-2', cat: 'roda', name: 'Rem Cakram Ganda', costK: 3600, effect: 'Jarak rem basah −28%', stat: 'Aman landasan 1.100 m' },
  { id: 'roda-3', cat: 'roda', name: 'Shock Absorber Gas', costK: 4800, effect: 'Sentuhan 600 fpm tanpa damage', stat: 'Hard landing −50%' },
  { id: 'roda-4', cat: 'roda', name: 'Anti-Skid Aquaplaning', costK: 6100, effect: 'Genangan 3 cm tetap terkendali', stat: 'Musim hujan aman' },
  { id: 'roda-5', cat: 'roda', name: 'Gear Leg Diperkuat', costK: 8900, effect: 'Crab landing 15° tanpa retak', stat: 'Crosswind 28 kt oke' },
  { id: 'roda-6', cat: 'roda', name: 'Kaki Senja Segala Medan', costK: 19800, effect: 'Tanah, basah, crab: semua aman', stat: 'Damage roda −65%' },
  // RADIO
  { id: 'radio-1', cat: 'radio', name: 'Radio VHF Jernih', costK: 1300, effect: 'Pesan menara tidak terpotong', stat: 'Info front lebih awal' },
  { id: 'radio-2', cat: 'radio', name: 'Radar Cuaca Kecil', costK: 9200, effect: 'Sel hujan terlihat 60 km', stat: 'DECISION lebih akurat' },
  { id: 'radio-3', cat: 'radio', name: 'ILS + Glidepath', costK: 8400, effect: 'Kabut 300 m tetap bisa final', stat: 'Bonus fajar mudah' },
  { id: 'radio-4', cat: 'radio', name: 'Transponder ADS-B', costK: 3100, effect: 'Menara lihat posisimu selalu', stat: 'Reputasi +5% tiap sortie' },
  { id: 'radio-5', cat: 'radio', name: 'Radio HF Lintas Laut', costK: 2700, effect: 'Kontak di atas Laut Banda', stat: 'Tidak ada zona bisu' },
  { id: 'radio-6', cat: 'radio', name: 'Kokpit Senja Terpadu', costK: 22700, effect: 'Radar+ILS+ADS-B satu layar', stat: 'Semua info di HUD' },
  // LAMBUNG
  { id: 'lambung-1', cat: 'lambung', name: 'Segel Karung Kedap Air', costK: 1700, effect: 'Karung lembap −70%', stat: 'Bayaran hujan selamat' },
  { id: 'lambung-2', cat: 'lambung', name: 'Ruang Dingin Vaksin', costK: 6600, effect: 'Rantai dingin +120 menit', stat: 'Sortie vaksin aman' },
  { id: 'lambung-3', cat: 'lambung', name: 'Lantai Karung Roller', costK: 2000, effect: 'Muat/bongkar 2x lebih cepat', stat: 'Turnaround −18 mnt' },
  { id: 'lambung-4', cat: 'lambung', name: 'Perisai Ekor Anti-Gust', costK: 4400, effect: 'Damage ekor −40%', stat: 'Badai Arafura ringan' },
  { id: 'lambung-5', cat: 'lambung', name: 'Cat Anti-Garam Laut', costK: 2800, effect: 'Korosi baling −55%', stat: 'Terbang rendah aman' },
  { id: 'lambung-6', cat: 'lambung', name: 'Lambung Senja Monokok', costK: 23600, effect: 'Airframe +25%, karung kedap total', stat: 'Damage semua −30%' },
];

// 24 feat karier: 8 jenjang x 3, syarat berangka + status.
export const FEATS = [
  { tier: 1, name: 'Sayap Pertama', need: 'Selesaikan 1 sortie', rewardK: 500 },
  { tier: 1, name: 'Karung Kering', need: 'Antar 400 kg tanpa lembap', rewardK: 600 },
  { tier: 1, name: 'Tepat Senja', need: 'Tiba ±10 mnt dari tenggat', rewardK: 700 },
  { tier: 2, name: 'Penembus Hujan', need: 'Terobos 2 sel hujan', rewardK: 900 },
  { tier: 2, name: 'Bingo Tenang', need: 'Mendarat sisa fuel < 200 L', rewardK: 1000 },
  { tier: 2, name: 'Sentuhan Sutra', need: 'Landing < 120 fpm, 3x', rewardK: 1100 },
  { tier: 3, name: 'Raja Crosswind', need: 'Mendarat crosswind ≥ 21 kt', rewardK: 1400 },
  { tier: 3, name: 'Vaksin Selamat', need: 'Rantai dingin utuh 2 sortie', rewardK: 1500 },
  { tier: 3, name: 'Musim Hujan Tamat', need: 'Selesaikan sortie 1–6', rewardK: 2000 },
  { tier: 4, name: 'Penjinak Downdraught', need: 'Selamat dari 1.800 fpm', rewardK: 1800 },
  { tier: 4, name: 'Go-Around Bijak', need: 'Go-around lalu mendarat aman', rewardK: 1600 },
  { tier: 4, name: 'Seribu Kilo Pos', need: 'Total karung terkirim 1.000 kg', rewardK: 1900 },
  { tier: 5, name: 'Tepi Badai Arafura', need: 'Potong tepi badai, tiba utuh', rewardK: 2400 },
  { tier: 5, name: 'Musim Angin Tamat', need: 'Selesaikan sortie 7–12', rewardK: 2800 },
  { tier: 5, name: 'Tanpa Goresan', need: '3 sortie damage < 5%', rewardK: 2600 },
  { tier: 6, name: 'Mata Kabut Fajar', need: 'Final visibilitas ≤ 400 m', rewardK: 3000 },
  { tier: 6, name: 'Lima Ribu Kilo', need: 'Total karung terkirim 5.000 kg', rewardK: 3400 },
  { tier: 6, name: 'Reputasi Emas', need: 'Reputasi kurir ≥ 90%', rewardK: 3200 },
  { tier: 7, name: 'Jarak Terpanjang', need: 'Sortie 1.390 km tanpa singgah', rewardK: 4200 },
  { tier: 7, name: 'Garasi Penuh', need: 'Pasang 18 dari 36 refit', rewardK: 4000 },
  { tier: 7, name: 'Saldo Sultan Pos', need: 'Saldo ledger ≥ Rp 250 jt', rewardK: 4500 },
  { tier: 8, name: 'Pulang Senja', need: 'Selesaikan sortie 18 saat senja', rewardK: 6000 },
  { tier: 8, name: 'Delapan Belas Sempurna', need: '18 sortie, 0 karung hilang', rewardK: 8000 },
  { tier: 8, name: 'Legenda Runway Agung', need: 'Semua 24 feat + saldo positif', rewardK: 12000 },
];

export function refitsInCategory(catId) {
  return REFITS.filter((r) => r.cat === catId);
}

export function aircraftById(id) {
  return AIRCRAFT.find((a) => a.id === id) || AIRCRAFT[0];
}

export function featTierName(tier) {
  const names = ['', 'Pemula', 'Kurir Muda', 'Penembus Musim', 'Pilot Celah',
    'Penjinak Badai', 'Mata Fajar', 'Sultan Pos', 'Legenda Senja'];
  return names[tier] || '';
}
