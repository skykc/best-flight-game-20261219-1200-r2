// SENJA RUNWAY AGUNG — keadaan kampanye kurir pos.
// Damage per permukaan, fuel planner, ledger musim, flight recorder,
// dan akibat DECISION yang terbawa antar-sortie tinggal di sini.

import { SORTIES, FRONTS, sortieByNumber } from './data-sorties.js';
import { AIRCRAFT, REFITS, FEATS, aircraftById } from './data-fleet.js';

export const SURFACES = [
  { id: 'wing', name: 'Sayap' },
  { id: 'engine', name: 'Mesin' },
  { id: 'gear', name: 'Roda' },
  { id: 'tail', name: 'Ekor' },
  { id: 'prop', name: 'Baling' },
];

export function freshDamage() {
  return { wing: 12, engine: 8, gear: 6, tail: 4, prop: 5 };
}

export function airframePercent(damage) {
  const total = SURFACES.reduce((sum, s) => sum + damage[s.id], 0);
  return Math.max(0, Math.round(100 - total / SURFACES.length));
}

export function enginePercent(damage) {
  return Math.max(0, 100 - damage.engine * 2);
}

// Fuel planner: angka harus tutup aritmetikanya.
// perlu = jarak / kecepatan x konsumsi, dibulatkan ke liter.
// cadangan bingo = 45 menit holding. total = perlu + bingo.
export function planFuel(sortie, aircraft, installedRefits) {
  const hours = sortie.distanceKm / (aircraft.cruiseKt * 1.852);
  let burnPerHour = aircraft.fuelPerHourL;
  if (installedRefits.includes('mesin-3')) burnPerHour = Math.round(burnPerHour * 0.89);
  if (installedRefits.includes('sayap-1')) burnPerHour = Math.round(burnPerHour * 0.96);
  const tripL = Math.round(hours * burnPerHour);
  const bingoL = Math.round(burnPerHour * 0.75);
  const taxiL = 38;
  const totalL = tripL + bingoL + taxiL;
  let tankL = aircraft.tankL;
  if (installedRefits.includes('tangki-1')) tankL += 180;
  if (installedRefits.includes('tangki-4')) tankL += 320;
  if (installedRefits.includes('tangki-6')) tankL += 450;
  return {
    hours: Math.round(hours * 100) / 100,
    burnPerHour, tripL, bingoL, taxiL, totalL, tankL,
    marginL: tankL - totalL,
    fits: totalL <= tankL,
  };
}

// Ledger musim contoh yang tutup persis: pendapatan dari sortie
// selesai, dikurangi fuel, refit, dan perbaikan = saldo.
export function buildLedger(completedCount, installedRefits, damage) {
  const done = SORTIES.slice(0, completedCount);
  const incomeK = done.reduce((sum, s) => sum + s.payK, 0);
  const mailKg = done.reduce((sum, s) => sum + s.mailKg, 0);
  const distanceKm = done.reduce((sum, s) => sum + s.distanceKm, 0);
  const fuelCostK = Math.round(distanceKm * 0.9);
  const refitCostK = REFITS
    .filter((r) => installedRefits.includes(r.id))
    .reduce((sum, r) => sum + r.costK, 0);
  const repairCostK = SURFACES.reduce((sum, s) => sum + damage[s.id] * 42, 0);
  const openingK = 60000;
  const balanceK = openingK + incomeK - fuelCostK - refitCostK - repairCostK;
  return {
    completedCount, incomeK, mailKg, distanceKm,
    fuelCostK, refitCostK, repairCostK, openingK, balanceK,
  };
}

export function formatRupiahK(k) {
  if (Math.abs(k) >= 1000) {
    const jt = k / 1000;
    return 'Rp ' + jt.toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
  }
  return 'Rp ' + k.toLocaleString('id-ID') + ' rb';
}

export function formatClock(totalMinutes) {
  const m = Math.max(0, Math.round(totalMinutes));
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  return hh + ':' + mm;
}

// Keadaan awal kampanye: sortie 6 (final musim hujan) sedang terbang,
// 5 sortie selesai, 11 refit terpasang, reputasi 86%.
export function createCampaign() {
  return {
    sortieNumber: 6,
    completed: 5,
    aircraftId: 'senja-agung',
    installedRefits: [
      'mesin-1', 'mesin-3', 'sayap-1', 'sayap-2', 'tangki-1', 'tangki-2',
      'roda-1', 'roda-2', 'radio-1', 'radio-4', 'lambung-1',
    ],
    damage: freshDamage(),
    reputation: 86,
    score: 18450,
    mailDeliveredKg: 2405,
    mailTotalKg: 9480,
    frontIndex: 0,
    frontMinutesLeft: FRONTS[0].closesInMin,
    decisionTaken: null,
    recorder: [
      { time: '16:42', text: 'Takeoff Palu runway 15, karung 590 kg tersegel' },
      { time: '17:05', text: 'DECISION sortie 5: selam di bawah awan, ekor +7%' },
      { time: '17:31', text: 'Ring gate 4/6 bersih, +300 skor, fuel 612 L' },
      { time: '17:48', text: 'Turbulensi front sedang, sayap flex 12%' },
      { time: '18:02', text: 'Bingo fuel diumumkan: cadangan 182 L' },
      { time: '18:07', text: 'Makassar Tower: front menutup 47 menit lagi' },
    ],
    featsUnlocked: 9,
  };
}

export function currentSortie(campaign) {
  return sortieByNumber(campaign.sortieNumber);
}

export function currentAircraft(campaign) {
  return aircraftById(campaign.aircraftId);
}

export function currentFront(campaign) {
  return FRONTS[campaign.frontIndex % FRONTS.length];
}

// Menerapkan pilihan DECISION: damage, fuel, waktu, bayaran berubah
// dan terbawa ke sortie berikutnya. Mengembalikan ringkasan akibat.
export function applyDecision(campaign, choiceKey) {
  const sortie = currentSortie(campaign);
  const choice = sortie.decision[choiceKey];
  if (!choice) return null;
  for (const surface of SURFACES) {
    if (choice[surface.id]) {
      campaign.damage[surface.id] = Math.min(95,
        campaign.damage[surface.id] + choice[surface.id]);
    }
  }
  if (choice.pay >= 8) campaign.reputation = Math.min(99, campaign.reputation + 3);
  if (choice.pay <= -10) campaign.reputation = Math.max(40, campaign.reputation - 4);
  campaign.decisionTaken = choiceKey;
  campaign.recorder.push({
    time: '18:09',
    text: 'DECISION: ' + choice.label + ' (' + choice.note + ')',
  });
  return choice;
}

// Menyelesaikan sortie: karung terkirim, bayaran masuk ledger,
// sortie berikutnya dibuka, damage TIDAK sembuh sendiri.
export function completeSortie(campaign, landingFpm) {
  const sortie = currentSortie(campaign);
  campaign.completed = Math.min(18, campaign.completed + 1);
  campaign.mailDeliveredKg += sortie.mailKg;
  campaign.score += 1000 + Math.max(0, 600 - Math.abs(landingFpm));
  if (Math.abs(landingFpm) > 450) {
    campaign.damage.gear = Math.min(95, campaign.damage.gear + 14);
    campaign.recorder.push({ time: '18:24', text: 'Hard landing ' + landingFpm + ' fpm, roda +14%' });
  } else {
    campaign.recorder.push({ time: '18:24', text: 'Mendarat ' + landingFpm + ' fpm, karung ' + sortie.mailKg + ' kg diterima' });
  }
  if (campaign.sortieNumber < 18) campaign.sortieNumber += 1;
  campaign.decisionTaken = null;
  campaign.frontIndex = (campaign.frontIndex + 1) % FRONTS.length;
  campaign.frontMinutesLeft = currentFront(campaign).closesInMin;
  return sortie;
}

export function repairAll(campaign) {
  const costK = SURFACES.reduce((sum, s) => sum + campaign.damage[s.id] * 42, 0);
  for (const surface of SURFACES) campaign.damage[surface.id] = 0;
  campaign.recorder.push({ time: '19:00', text: 'Perbaikan total garasi, biaya ' + formatRupiahK(costK) });
  return costK;
}

export function installRefit(campaign, refitId) {
  if (campaign.installedRefits.includes(refitId)) return false;
  campaign.installedRefits.push(refitId);
  const refit = REFITS.find((r) => r.id === refitId);
  if (refit) {
    campaign.recorder.push({ time: '19:05', text: 'Refit terpasang: ' + refit.name });
  }
  return true;
}

export function featStatus(campaign, index) {
  return index < campaign.featsUnlocked ? 'TERBUKA' : 'TERKUNCI';
}

// Progres tiap musim pos: sortie selesai, karung, bayaran terkumpul.
export function seasonProgress(campaign) {
  return [0, 1, 2].map((seasonIndex) => {
    const seasonSorties = SORTIES.filter((s) => s.season === seasonIndex);
    const done = seasonSorties.filter((s) => s.n <= campaign.completed);
    return {
      seasonIndex,
      total: seasonSorties.length,
      done: done.length,
      mailKg: done.reduce((sum, s) => sum + s.mailKg, 0),
      mailTotalKg: seasonSorties.reduce((sum, s) => sum + s.mailKg, 0),
      payK: done.reduce((sum, s) => sum + s.payK, 0),
      payTotalK: seasonSorties.reduce((sum, s) => sum + s.payK, 0),
      complete: done.length === seasonSorties.length,
    };
  });
}

// Biaya perbaikan per permukaan, untuk panel garasi.
export function repairQuote(damage) {
  return SURFACES.map((surface) => ({
    name: surface.name,
    damagePct: damage[surface.id],
    costK: damage[surface.id] * 42,
    hours: Math.round(damage[surface.id] * 0.35 * 10) / 10,
  }));
}

// Pratinjau sortie berikutnya: yang menunggu setelah pendaratan ini.
export function nextSortiePreview(campaign) {
  if (campaign.sortieNumber >= 18) return null;
  const next = sortieByNumber(campaign.sortieNumber + 1);
  return {
    number: next.n,
    name: next.name,
    route: next.from + ' → ' + next.to,
    mailKg: next.mailKg,
    distanceKm: next.distanceKm,
    payK: next.payK,
    seasonName: ['Musim Hujan', 'Musim Angin Gunung', 'Musim Kabut Fajar'][next.season],
  };
}

export function campaignSummary(campaign) {
  const ledger = buildLedger(campaign.completed, campaign.installedRefits, campaign.damage);
  return {
    sortie: currentSortie(campaign),
    aircraft: currentAircraft(campaign),
    front: currentFront(campaign),
    ledger,
    airframe: airframePercent(campaign.damage),
    engine: enginePercent(campaign.damage),
    refitCount: campaign.installedRefits.length,
    refitTotal: REFITS.length,
    featCount: campaign.featsUnlocked,
    featTotal: FEATS.length,
    fleetCount: AIRCRAFT.length,
  };
}
