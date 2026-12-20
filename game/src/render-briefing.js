// SENJA RUNWAY AGUNG — frame briefing sebelum sortie (tombol H).
// Cerita karung, bahaya rute, fuel planner, kartu 4 front cuaca,
// penilaian risiko front, dan feat karier berikutnya.

import { drawSunsetSky, drawArchipelago, drawCourierPlane, roundRect } from './render-world.js';
import {
  panel, fittedText, drawTopBar, drawScaleFooter, wrapText,
  INK, DIM, AMBER, RED, GREEN, GOLD,
} from './render-hud.js';
import { briefingFor } from './data-briefings.js';
import { seasonOfSortie } from './data-sorties.js';
import { planFuel, formatRupiahK, seasonProgress } from './campaign-state.js';
import { SEASONS } from './data-sorties.js';
import { frontBriefingLines, frontRiskAssessment, nearestFront } from './weather-fronts.js';
import { nextFeat, careerRank, featRewardTotalK } from './career-feats.js';

export function drawBriefingScene(ctx, state, fronts, stats, t) {
  const { campaign, summary } = state;
  const sortie = summary.sortie;
  const briefing = briefingFor(sortie.n);
  drawSunsetSky(ctx, t);
  drawArchipelago(ctx, t);
  ctx.fillStyle = 'rgba(8,14,30,0.55)';
  ctx.fillRect(0, 58, 1280, 630);
  drawCourierPlane(ctx, 1090, 560, 0.55, -4, t);
  drawTopBar(ctx, campaign, summary.front, state.flight);

  ctx.fillStyle = GOLD;
  ctx.font = '900 28px system-ui, sans-serif';
  ctx.fillText('BRIEFING SORTIE ' + sortie.n + '/18 — ' + briefing.headline, 16, 98);
  ctx.fillStyle = INK;
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.fillText(seasonOfSortie(sortie).name + ' · ' + sortie.from + ' → ' + sortie.to
    + ' · ' + sortie.distanceKm + ' km · karung ' + sortie.mailKg + ' kg · bayaran '
    + formatRupiahK(sortie.payK) + ' · tenggat ' + sortie.deadlineMin + ' menit', 16, 124);

  // Cerita + bahaya + saran.
  panel(ctx, 12, 140, 620, 210, 'CERITA KARUNG — ' + sortie.cargo, GOLD);
  ctx.fillStyle = INK;
  ctx.font = '700 16.5px system-ui, sans-serif';
  wrapText(ctx, briefing.story, 28, 192, 588, 24, 4);
  ctx.fillStyle = RED;
  ctx.font = '900 16px system-ui, sans-serif';
  ctx.fillText('⚠ Bahaya: ', 28, 300);
  ctx.fillStyle = '#ffd9d6';
  ctx.font = '700 15.5px system-ui, sans-serif';
  wrapText(ctx, briefing.hazard, 128, 300, 488, 22, 2);
  ctx.fillStyle = GREEN;
  ctx.font = '900 16px system-ui, sans-serif';
  ctx.fillText('Saran: ', 28, 334);
  ctx.fillStyle = '#b8ffd9';
  ctx.font = '700 15.5px system-ui, sans-serif';
  wrapText(ctx, briefing.tip, 92, 334, 524, 22, 2);

  // Fuel planner briefing dengan aritmetika tutup.
  const plan = planFuel(sortie, summary.aircraft, campaign.installedRefits);
  panel(ctx, 12, 362, 620, 150, 'FUEL PLANNER — ' + summary.aircraft.name, '#ff9d5c');
  const rows = [
    ['Jarak ' + sortie.distanceKm + ' km ÷ cruise ' + summary.aircraft.cruiseKt + ' kt', plan.hours + ' jam'],
    ['Trip ' + plan.hours + ' jam x ' + plan.burnPerHour + ' L/jam', plan.tripL + ' L'],
    ['Taxi + takeoff', plan.taxiL + ' L'],
    ['Cadangan bingo 45 menit', plan.bingoL + ' L'],
    ['TOTAL perlu vs tangki ' + plan.tankL + ' L', plan.totalL + ' L (margin ' + plan.marginL + ' L)'],
  ];
  rows.forEach(([label, value], i) => {
    const ry = 408 + i * 21;
    fittedText(ctx, label, 28, ry, 400, i === 4 ? '900' : '700', 15, i === 4 ? GOLD : DIM);
    ctx.textAlign = 'right';
    fittedText(ctx, value, 616, ry, 210, '900', 15, plan.fits ? INK : RED);
    ctx.textAlign = 'left';
  });

  // Kartu 4 front cuaca.
  panel(ctx, 644, 140, 624, 252, '4 FRONT CUACA — jam tutup dan ancaman', RED);
  frontBriefingLines(fronts).forEach((line, i) => {
    const fy = 196 + i * 50;
    ctx.fillStyle = line.urgent ? 'rgba(96,26,22,0.9)' : 'rgba(20,34,64,0.9)';
    roundRect(ctx, 658, fy - 24, 596, 44, 9); ctx.fill();
    ctx.strokeStyle = line.urgent ? RED : 'rgba(140,180,240,0.5)';
    ctx.lineWidth = 2; ctx.stroke();
    fittedText(ctx, '◉ ' + line.title, 670, fy - 4, 330, '900', 16, line.urgent ? '#ffb3ae' : INK);
    ctx.textAlign = 'right';
    fittedText(ctx, line.clock, 1242, fy - 4, 220, '900', 15, line.urgent ? RED : AMBER);
    ctx.textAlign = 'left';
    fittedText(ctx, line.detail + ' — ' + line.threat, 670, fy + 15, 572, '700', 13.5, DIM);
  });

  // Penilaian risiko front terdekat lawan damage terbawa.
  const risk = frontRiskAssessment(nearestFront(fronts), campaign.damage, summary.aircraft);
  panel(ctx, 644, 404, 624, 108, 'PENILAIAN RISIKO FRONT TERDEKAT', AMBER);
  ctx.fillStyle = risk.totalRisk >= 45 ? RED : GREEN;
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.fillText(risk.totalRisk + '%', 662, 472);
  ctx.fillStyle = INK;
  ctx.font = '900 17px system-ui, sans-serif';
  ctx.fillText(risk.verdict, 762, 452);
  fittedText(ctx, 'Turbulensi ' + Math.round(risk.effects.turbulence * 100)
    + '% · downdraught ' + risk.effects.downdraughtFpm + ' fpm · crosswind '
    + risk.effects.crosswindKt + ' kt · visibilitas ' + risk.effects.visibilityM + ' m',
    762, 478, 492, '700', 14.5, DIM);
  fittedText(ctx, 'Damage terbawa: sayap ' + campaign.damage.wing + '% · mesin '
    + campaign.damage.engine + '% — risiko naik tiap sortie babak belur.',
    762, 500, 492, '700', 14.5, DIM);

  // Karier: peringkat, feat berikut, hadiah terkumpul.
  const upcoming = nextFeat(stats);
  panel(ctx, 12, 524, 620, 160, 'KARIER KURIR — ' + careerRank(stats), GOLD);
  ctx.fillStyle = INK;
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.fillText('Feat terbuka ' + campaign.featsUnlocked + '/24 · hadiah feat terkumpul '
    + formatRupiahK(featRewardTotalK(stats)), 28, 572);
  if (upcoming) {
    ctx.fillStyle = GOLD;
    ctx.font = '900 17px system-ui, sans-serif';
    ctx.fillText('Feat berikutnya: ★ ' + upcoming.name + ' (jenjang ' + upcoming.tier
      + ' ' + upcoming.tierName + ')', 28, 602);
    ctx.fillStyle = DIM;
    ctx.font = '700 15.5px system-ui, sans-serif';
    ctx.fillText('Syarat: ' + upcoming.need + ' · hadiah ' + formatRupiahK(upcoming.rewardK), 28, 628);
  }
  const progress = seasonProgress(campaign);
  fittedText(ctx, progress.map((p, i) => SEASONS[i].name + ' ' + p.done + '/' + p.total
    + ' (' + p.mailKg + '/' + p.mailTotalKg + ' kg)').join(' · '), 28, 652, 588, '700', 14, DIM);
  ctx.fillText('Tekan H kembali terbang · C codex · M ledger · P autopilot · 1/2 DECISION', 28, 674);

  drawScaleFooter(ctx, 'Briefing: baca front, hitung fuel, baru terbang');
  return [];
}
