// SENJA RUNWAY AGUNG — evaluasi 24 feat karier berjenjang.
// Statistik kampanye diuji terhadap syarat berangka tiap feat;
// feat yang baru terbuka memberi hadiah masuk ledger.

import { FEATS, featTierName } from './data-fleet.js';
import { buildLedger } from './campaign-state.js';

export function createCareerStats() {
  return {
    sortiesDone: 5,
    dryCargoKg: 1900,
    onTimeArrivals: 3,
    rainCellsPierced: 2,
    bingoLandings: 1,
    silkLandings: 2,
    maxCrosswindKt: 19,
    vaccineRunsClean: 1,
    season1Done: false,
    downdraughtSurvivedFpm: 1200,
    wiseGoArounds: 0,
    mailKgTotal: 2405,
    arafuraEdgeRuns: 0,
    season2Done: false,
    cleanSorties: 2,
    minVisibilityM: 900,
    reputation: 86,
    longestKm: 980,
    refitsInstalled: 11,
    balanceK: 101200,
    sunsetFinalDone: false,
    mailLostKg: 0,
  };
}

// Syarat tiap feat sebagai fungsi statistik -> boolean, urut FEATS.
export const FEAT_CHECKS = [
  (s) => s.sortiesDone >= 1,
  (s) => s.dryCargoKg >= 400,
  (s) => s.onTimeArrivals >= 1,
  (s) => s.rainCellsPierced >= 2,
  (s) => s.bingoLandings >= 1,
  (s) => s.silkLandings >= 3,
  (s) => s.maxCrosswindKt >= 21,
  (s) => s.vaccineRunsClean >= 2,
  (s) => s.season1Done,
  (s) => s.downdraughtSurvivedFpm >= 1800,
  (s) => s.wiseGoArounds >= 1,
  (s) => s.mailKgTotal >= 1000,
  (s) => s.arafuraEdgeRuns >= 1,
  (s) => s.season2Done,
  (s) => s.cleanSorties >= 3,
  (s) => s.minVisibilityM <= 400,
  (s) => s.mailKgTotal >= 5000,
  (s) => s.reputation >= 90,
  (s) => s.longestKm >= 1390,
  (s) => s.refitsInstalled >= 18,
  (s) => s.balanceK >= 250000,
  (s) => s.sunsetFinalDone,
  (s) => s.sortiesDone >= 18 && s.mailLostKg === 0,
  (s) => s.balanceK > 0 && s.sortiesDone >= 18,
];

export function evaluateFeats(stats) {
  return FEATS.map((feat, i) => ({
    ...feat,
    index: i,
    tierName: featTierName(feat.tier),
    unlocked: FEAT_CHECKS[i](stats),
  }));
}

export function unlockedCount(stats) {
  return evaluateFeats(stats).filter((f) => f.unlocked).length;
}

export function nextFeat(stats) {
  return evaluateFeats(stats).find((f) => !f.unlocked) || null;
}

// Statistik disinkronkan dari kampanye + ledger nyata.
export function syncStatsFromCampaign(stats, campaign) {
  const ledger = buildLedger(campaign.completed, campaign.installedRefits, campaign.damage);
  stats.sortiesDone = campaign.completed;
  stats.mailKgTotal = campaign.mailDeliveredKg;
  stats.reputation = campaign.reputation;
  stats.refitsInstalled = campaign.installedRefits.length;
  stats.balanceK = ledger.balanceK;
  stats.season1Done = campaign.completed >= 6;
  stats.season2Done = campaign.completed >= 12;
  stats.sunsetFinalDone = campaign.completed >= 18;
  return stats;
}

// Kejadian terbang memperbarui statistik karier.
export function recordLanding(stats, flight, sortie) {
  if (Math.abs(flight.verticalFpm) < 120) stats.silkLandings += 1;
  if (flight.fuelL < 200) stats.bingoLandings += 1;
  if (flight.crosswindKt > stats.maxCrosswindKt) {
    stats.maxCrosswindKt = flight.crosswindKt;
  }
  if (flight.downdraughtFpm > stats.downdraughtSurvivedFpm) {
    stats.downdraughtSurvivedFpm = flight.downdraughtFpm;
  }
  if (sortie.distanceKm > stats.longestKm) stats.longestKm = sortie.distanceKm;
  return stats;
}

export function recordDecision(stats, choiceKey, sortie) {
  if (choiceKey === 'a') {
    stats.rainCellsPierced += 1;
    if (sortie.n === 11) stats.arafuraEdgeRuns += 1;
  }
  if (choiceKey === 'b' && sortie.n === 8) stats.wiseGoArounds += 1;
  return stats;
}

// Hadiah feat yang terbuka masuk sebagai baris ledger tersendiri.
export function featRewardTotalK(stats) {
  return evaluateFeats(stats)
    .filter((f) => f.unlocked)
    .reduce((sum, f) => sum + f.rewardK, 0);
}

export function careerRank(stats) {
  const count = unlockedCount(stats);
  if (count >= 24) return 'Legenda Runway Agung';
  if (count >= 18) return 'Sultan Pos Nusantara';
  if (count >= 12) return 'Penjinak Badai';
  if (count >= 6) return 'Penembus Musim';
  if (count >= 3) return 'Kurir Muda';
  return 'Pemula Senja';
}
