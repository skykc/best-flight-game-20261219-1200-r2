// SENJA RUNWAY AGUNG — empat frame utama game.
// Cover bingo-fuel, final approach downdraught, codex refit/karier,
// dan ledger musim + flight recorder. Tiap frame: footer strip skala
// dan satu keputusan berbiaya berangka.

import {
  drawSunsetSky, drawArchipelago, drawRingGate, drawCourierPlane,
  drawRainFront, drawRunwayApproach, roundRect, polygon,
} from './render-world.js';
import {
  panel, fittedText, drawTopBar, drawScaleFooter, drawGaugeRow, drawSpeedTape,
  drawAltitudeTape, drawHeadingStrip, drawDecisionPanel, drawChecklist,
  drawDamageBars, drawRadio, drawFuelPlanner, drawCampaignStrip,
  drawAttitudeIndicator, drawThrottleQuadrant, drawWindArrow,
  INK, DIM, AMBER, RED, GREEN, GOLD,
} from './render-hud.js';
import { SEASONS, SORTIES, FRONTS, seasonOfSortie } from './data-sorties.js';
import { AIRCRAFT, REFITS, REFIT_CATEGORIES, FEATS, featTierName } from './data-fleet.js';
import {
  planFuel, buildLedger, formatRupiahK, formatClock, featStatus,
} from './campaign-state.js';
import { landingChecklist, goAroundMath } from './flight-model.js';

// ---------- FRAME 1: COVER — bingo fuel decision ----------
export function drawCoverScene(ctx, state, t) {
  const { campaign, flight, summary } = state;
  const sortie = summary.sortie;
  drawSunsetSky(ctx, t);
  drawArchipelago(ctx, t);
  drawRainFront(ctx, t, 0.55);
  drawRingGate(ctx, 640, 300, 104, flight, t);
  drawCourierPlane(ctx, 640, 452, 1.06, flight.rollDeg, t);
  drawTopBar(ctx, campaign, summary.front, flight);
  drawHeadingStrip(ctx, flight);
  drawSpeedTape(ctx, flight);
  drawAltitudeTape(ctx, flight);
  drawThrottleQuadrant(ctx, 362, 196, 300, flight);
  drawAttitudeIndicator(ctx, 862, 158, 40, flight);

  // Panel kiri: misi sortie + checklist + fuel planner.
  panel(ctx, 10, 66, 262, 118, 'SORTIE ' + sortie.n + '/18 · ' + seasonOfSortie(sortie).name, GOLD);
  ctx.fillStyle = INK;
  ctx.font = '900 18px system-ui, sans-serif';
  ctx.fillText(sortie.name, 24, 112);
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9b8';
  ctx.fillText(sortie.from + ' → ' + sortie.to + ' · ' + sortie.distanceKm + ' km', 24, 136);
  ctx.font = '700 14.5px system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText('Karung ' + sortie.mailKg + ' kg · ' + sortie.cargo, 24, 156);
  ctx.fillText('Bayaran ' + formatRupiahK(sortie.payK) + ' · tenggat ' + sortie.deadlineMin + ' mnt', 24, 174);

  drawChecklist(ctx, 10, 192, 262, 'CHECKLIST MISI', [
    { label: 'Karung tersegel', ok: true, value: sortie.mailKg + ' kg' },
    { label: 'Ring gate', ok: flight.ringIndex >= 4, value: flight.ringIndex + '/' + flight.ringTotal + ' bersih' },
    { label: 'Fuel vs bingo', ok: !flight.bingoFuel, value: Math.round(flight.fuelL) + '/182 L' },
    { label: 'Front belum tutup', ok: true, value: formatClock(campaign.frontMinutesLeft) + ' lagi' },
  ]);
  const plan = planFuel(sortie, summary.aircraft, campaign.installedRefits);
  drawFuelPlanner(ctx, 10, 388, 262, plan, flight);

  // Panel kanan: DECISION + kampanye + radio.
  const boxes = drawDecisionPanel(ctx, 1008, 66, 262, sortie.decision, campaign.decisionTaken);
  drawCampaignStrip(ctx, 1008, 270, 262, campaign, summary);
  drawRadio(ctx, 1008, 396, 262, t);
  panel(ctx, 1008, 480, 262, 66, 'PESAWAT · ' + summary.aircraft.name, AMBER);
  fittedText(ctx, 'Cruise ' + summary.aircraft.cruiseKt + ' kt · karung ' + summary.aircraft.capacityKg
    + ' kg · tol turbulensi ' + summary.aircraft.turbulenceTol + '/10', 1022, 526, 234, '700', 14, DIM);

  drawGaugeRow(ctx, flight, summary, campaign);
  drawScaleFooter(ctx, 'Cover: bingo fuel — terobos front atau memutar?');
  return boxes;
}

// ---------- FRAME 2: FINAL APPROACH + DOWNDRAUGHT ----------
export function drawApproachScene(ctx, state, t) {
  const { campaign, flight, summary } = state;
  const sortie = summary.sortie;
  drawSunsetSky(ctx, t);
  drawRunwayApproach(ctx, t, flight);
  drawRainFront(ctx, t, 0.35);
  // Pesawat lebih kecil, di atas glidepath menuju runway.
  drawCourierPlane(ctx, 640, 300, 0.62, flight.rollDeg, t);
  drawTopBar(ctx, campaign, summary.front, flight);
  drawHeadingStrip(ctx, flight);
  drawWindArrow(ctx, 380, 150, flight);
  drawAttitudeIndicator(ctx, 905, 150, 40, flight);

  // Peringatan downdraught besar di tengah atas.
  ctx.fillStyle = 'rgba(90,10,10,0.92)';
  roundRect(ctx, 430, 118, 420, 54, 12); ctx.fill();
  ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.fillText('⚠ DOWNDRAUGHT −' + flight.downdraughtFpm + ' fpm', 640, 146);
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillStyle = '#ffd9d6';
  ctx.fillText('Crosswind ' + flight.crosswindKt + ' kt gusting 31 · runway 07 basah · PAPI 3 merah', 640, 166);
  ctx.textAlign = 'left';

  // Kiri: checklist pendaratan sungguhan.
  const checklist = landingChecklist(flight, summary.aircraft);
  drawChecklist(ctx, 10, 66, 300, 'CHECKLIST PENDARATAN — ' + sortie.to, checklist);
  drawDamageBars(ctx, 10, 306, 300, campaign.damage);

  // Kanan: keputusan GO-AROUND vs LANJUT berangka.
  const math = goAroundMath(flight, sortie);
  const decision = {
    title: 'DECISION — Final approach ' + sortie.to,
    a: {
      label: 'LANJUT mendarat',
      fuel: 0, gear: 11, timeMin: -11, pay: 0,
      note: 'Risiko hard landing ' + math.continueRisk + '%, roda +11%',
    },
    b: {
      label: 'GO-AROUND sekarang',
      fuel: -15, timeMin: math.goAroundMin, pay: -math.latePayLoss,
      note: 'Bakar ' + math.goAroundFuelL + ' L, sisa ' + math.fuelAfterGoAroundL + ' L, bayaran ' + formatRupiahK(math.payAfterLateK),
    },
  };
  const boxes = drawDecisionPanel(ctx, 970, 66, 300, decision, campaign.decisionTaken);
  drawRadio(ctx, 970, 270, 300, t);
  panel(ctx, 970, 354, 300, 118, 'ANGKA FINAL APPROACH', GOLD);
  const rows = [
    ['Kecepatan final', Math.round(flight.speedKt) + ' kt (target 82–105)'],
    ['Ketinggian', Math.round(flight.altitudeFt).toLocaleString('id-ID') + ' ft'],
    ['Jarak runway', flight.distanceToRunwayKm.toFixed(1) + ' km'],
    ['Vertical speed', flight.verticalFpm + ' fpm'],
    ['Fuel tersisa', Math.round(flight.fuelL) + ' L (bingo 182 L)'],
  ];
  rows.forEach(([label, value], i) => {
    ctx.font = '700 14.5px system-ui, sans-serif';
    ctx.fillStyle = DIM;
    ctx.fillText(label, 984, 398 + i * 18);
    ctx.font = '900 14.5px system-ui, sans-serif';
    ctx.fillStyle = INK;
    ctx.textAlign = 'right';
    ctx.fillText(value, 1256, 398 + i * 18);
    ctx.textAlign = 'left';
  });

  drawGaugeRow(ctx, flight, summary, campaign);
  drawScaleFooter(ctx, 'Final approach: lanjut atau go-around?');
  return boxes;
}

// ---------- FRAME 3: CODEX REFIT + KARIER ----------
export function drawCodexScene(ctx, state, t) {
  const { campaign, summary } = state;
  // Hanggar senja: gradasi gelap + siluet pesawat + lampu gantung.
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#1a2440');
  g.addColorStop(0.6, '#2b2a4e');
  g.addColorStop(1, '#141c30');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = 'rgba(255,190,110,0.16)';
  for (let i = 0; i < 6; i++) {
    const lx = 120 + i * 210;
    ctx.beginPath();
    ctx.moveTo(lx, 58); ctx.lineTo(lx - 90, 300); ctx.lineTo(lx + 90, 300);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd98c';
    ctx.beginPath(); ctx.arc(lx, 62, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,190,110,0.16)';
  }
  drawTopBar(ctx, campaign, summary.front, state.flight);
  ctx.fillStyle = GOLD;
  ctx.font = '900 26px system-ui, sans-serif';
  ctx.fillText('CODEX GARASI — 36 refit · 6 pesawat · 24 feat karier', 16, 92);
  ctx.fillStyle = DIM;
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillText('Terpasang ' + summary.refitCount + '/36 refit · saldo ' + formatRupiahK(summary.ledger.balanceK)
    + ' · klik refit untuk pasang (biaya masuk ledger)', 16, 114);

  drawFleetCards(ctx, campaign);
  const boxes = drawRefitGrid(ctx, campaign);
  drawFeatStrip(ctx, campaign);
  drawScaleFooter(ctx, 'Codex: pilih refit, bayar dari saldo ledger');
  return boxes;
}

export function drawFleetCards(ctx, campaign) {
  const y = 124, w = 204, h = 104, gap = 8;
  AIRCRAFT.forEach((plane, i) => {
    const x = 12 + i * (w + gap);
    const active = plane.id === campaign.aircraftId;
    ctx.fillStyle = active ? 'rgba(70,44,18,0.95)' : 'rgba(12,20,42,0.92)';
    roundRect(ctx, x, y, w, h, 10); ctx.fill();
    ctx.strokeStyle = active ? GOLD : 'rgba(140,180,240,0.5)';
    ctx.lineWidth = active ? 3 : 1.8; ctx.stroke();
    // Siluet pesawat kecil.
    ctx.save();
    ctx.translate(x + w / 2, y + 30);
    ctx.scale(0.16, 0.16);
    ctx.fillStyle = active ? '#f07a3a' : '#7d94bd';
    polygon(ctx, [[-258, -20], [-40, 10], [-36, 34], [-240, 26]]);
    polygon(ctx, [[258, -20], [40, 10], [36, 34], [240, 26]]);
    ctx.beginPath(); ctx.ellipse(0, 0, 52, 118, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.textAlign = 'center';
    ctx.fillStyle = active ? GOLD : INK;
    ctx.font = '900 15.5px system-ui, sans-serif';
    ctx.fillText(plane.name + (active ? ' ★' : ''), x + w / 2, y + 62);
    ctx.fillStyle = DIM;
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText(plane.role, x + w / 2, y + 79);
    ctx.fillStyle = '#ffe9b8';
    ctx.font = '800 13.5px system-ui, sans-serif';
    ctx.fillText(plane.cruiseKt + ' kt · ' + plane.capacityKg + ' kg · tol ' + plane.turbulenceTol
      + ' · ' + plane.fuelPerHourL + ' L/j', x + w / 2, y + 96);
    ctx.textAlign = 'left';
  });
}

export function drawRefitGrid(ctx, campaign) {
  const boxes = [];
  const top = 234, colW = 204, rowH = 47, gap = 8;
  REFIT_CATEGORIES.forEach((cat, col) => {
    const x = 12 + col * (colW + gap);
    ctx.fillStyle = cat.color;
    ctx.font = '900 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(cat.name + ' 6', x + colW / 2, top + 16);
    ctx.textAlign = 'left';
    const items = REFITS.filter((r) => r.cat === cat.id);
    items.forEach((refit, row) => {
      const y = top + 24 + row * (rowH + 4);
      const installed = campaign.installedRefits.includes(refit.id);
      ctx.fillStyle = installed ? 'rgba(22,74,48,0.94)' : 'rgba(14,24,48,0.92)';
      roundRect(ctx, x, y, colW, rowH, 8); ctx.fill();
      ctx.strokeStyle = installed ? GREEN : 'rgba(140,180,240,0.45)';
      ctx.lineWidth = installed ? 2.6 : 1.5; ctx.stroke();
      fittedText(ctx, (installed ? '✓ ' : '') + refit.name, x + 8, y + 17, colW - 16,
        '900', 13.5, installed ? '#b8ffd9' : INK);
      fittedText(ctx, refit.effect, x + 8, y + 32, colW - 16, '700', 12, DIM);
      fittedText(ctx, formatRupiahK(refit.costK) + ' · ' + refit.stat, x + 8, y + 45,
        colW - 16, '900', 12.5, GOLD);
      boxes.push({ key: refit.id, x, y, w: colW, h: rowH });
    });
  });
  return boxes;
}

export function drawFeatStrip(ctx, campaign) {
  const y = 574;
  panel(ctx, 12, y, 1256, 110, '24 FEAT KARIER — 8 jenjang · terbuka ' + campaign.featsUnlocked + '/24', GOLD);
  fittedText(ctx, 'Jenjang: ' + [1, 2, 3, 4, 5, 6, 7, 8]
    .map((n) => n + ' ' + featTierName(n)).join(' · '), 26, y + 52, 1228, '700', 13, DIM);
  FEATS.forEach((feat, i) => {
    const col = i % 8, row = Math.floor(i / 8);
    const x = 26 + col * 156, fy = y + 72 + row * 18;
    const open = featStatus(campaign, i) === 'TERBUKA';
    fittedText(ctx, (open ? '★ ' : '☆ ') + feat.name, x, fy, 150, '900', 12.5,
      open ? GREEN : 'rgba(185,200,226,0.75)');
  });
}

// ---------- FRAME 4: LEDGER MUSIM + FLIGHT RECORDER ----------
export function drawLedgerScene(ctx, state, t) {
  const { campaign, summary } = state;
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#16223e');
  g.addColorStop(1, '#0e1628');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);
  drawTopBar(ctx, campaign, summary.front, state.flight);
  ctx.fillStyle = GOLD;
  ctx.font = '900 26px system-ui, sans-serif';
  ctx.fillText('LEDGER MUSIM POS + FLIGHT RECORDER — 18 sortie Nusantara', 16, 92);

  drawSortieTable(ctx, campaign);
  drawRouteMap(ctx, campaign);
  drawRecorderLog(ctx, campaign);
  drawLedgerMath(ctx, campaign, summary);
  drawScaleFooter(ctx, 'Ledger: setiap rupiah tutup aritmetikanya');
  return [];
}

export function drawSortieTable(ctx, campaign) {
  const x = 12, y = 104, w = 640;
  panel(ctx, x, y, w, 452, 'TABEL 18 SORTIE — 3 musim pos', GOLD);
  const colX = [x + 14, x + 42, x + 248, x + 382, x + 444, x + 512, x + 578];
  ctx.font = '900 13.5px system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ['#', 'Sortie bernama', 'Rute', 'Karung', 'Jarak', 'Bayaran', 'Status'].forEach((h, i) => {
    ctx.fillText(h, colX[i], y + 58);
  });
  SORTIES.forEach((sortie, i) => {
    const ry = y + 78 + i * 20;
    const done = sortie.n <= campaign.completed;
    const current = sortie.n === campaign.sortieNumber;
    if (current) {
      ctx.fillStyle = 'rgba(120,70,20,0.85)';
      roundRect(ctx, x + 8, ry - 15, w - 16, 20, 6); ctx.fill();
    } else if (i % 2 === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(x + 8, ry - 15, w - 16, 20);
    }
    ctx.font = '800 13.5px system-ui, sans-serif';
    ctx.fillStyle = current ? GOLD : done ? GREEN : DIM;
    ctx.fillText(String(sortie.n), colX[0], ry);
    fittedText(ctx, sortie.name, colX[1], ry, 200, '700', 13, INK);
    fittedText(ctx, sortie.from + '→' + sortie.to, colX[2], ry, 128, '700', 12.5, DIM);
    ctx.fillStyle = INK;
    ctx.font = '800 13px system-ui, sans-serif';
    ctx.fillText(sortie.mailKg + ' kg', colX[3], ry);
    ctx.fillText(sortie.distanceKm + ' km', colX[4], ry);
    ctx.fillStyle = '#ffe9b8';
    ctx.fillText(formatRupiahK(sortie.payK), colX[5], ry);
    fittedText(ctx, current ? 'TERBANG' : done ? '✓ SELESAI' : 'Musim ' + (sortie.season + 1),
      colX[6], ry, 58, '800', 12.5, current ? GOLD : done ? GREEN : DIM);
  });
  const totalKg = SORTIES.reduce((s, v) => s + v.mailKg, 0);
  const totalKm = SORTIES.reduce((s, v) => s + v.distanceKm, 0);
  const totalPay = SORTIES.reduce((s, v) => s + v.payK, 0);
  ctx.fillStyle = GOLD;
  ctx.font = '900 15px system-ui, sans-serif';
  ctx.fillText('TOTAL 18 sortie: ' + totalKg.toLocaleString('id-ID') + ' kg · '
    + totalKm.toLocaleString('id-ID') + ' km · bayaran ' + formatRupiahK(totalPay), x + 14, y + 440);
}

// Peta rute musim: titik kota + garis rute selesai/berikutnya.
export function drawRouteMap(ctx, campaign) {
  const x = 664, y = 104, w = 604, h = 218;
  panel(ctx, x, y, w, h, 'PETA RUTE MUSIM — Makassar sampai Merauke', '#6ec6ff');
  ctx.fillStyle = '#1d3a5e';
  roundRect(ctx, x + 12, y + 46, w - 24, h - 58, 10); ctx.fill();
  const cities = [
    ['Makassar', 0.16, 0.62], ['Ambon', 0.52, 0.52], ['Kendari', 0.34, 0.66],
    ['Ternate', 0.55, 0.26], ['Gorontalo', 0.36, 0.34], ['Palu', 0.27, 0.44],
    ['Manado', 0.45, 0.20], ['Balikpapan', 0.20, 0.36], ['Denpasar', 0.17, 0.90],
    ['Labuan Bajo', 0.39, 0.85], ['Kupang', 0.51, 0.92], ['Sorong', 0.68, 0.34],
    ['Jayapura', 0.88, 0.30], ['Biak', 0.78, 0.22], ['Nabire', 0.74, 0.44],
    ['Timika', 0.80, 0.60], ['Merauke', 0.92, 0.78], ['Mataram', 0.27, 0.76],
  ];
  const pos = {};
  for (const [name, fx, fy] of cities) {
    pos[name] = [x + 24 + fx * (w - 48), y + 54 + fy * (h - 76)];
  }
  SORTIES.forEach((sortie) => {
    const a = pos[sortie.from], b = pos[sortie.to];
    if (!a || !b) return;
    const done = sortie.n <= campaign.completed;
    const current = sortie.n === campaign.sortieNumber;
    ctx.strokeStyle = current ? GOLD : done ? GREEN : 'rgba(160,190,235,0.4)';
    ctx.lineWidth = current ? 3.5 : 2;
    ctx.setLineDash(done || current ? [] : [5, 5]);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.setLineDash([]);
  });
  ctx.font = '800 12px system-ui, sans-serif';
  for (const [name] of cities) {
    const [cx, cy] = pos[name];
    ctx.fillStyle = GOLD;
    ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = INK;
    ctx.fillText(name, cx + 7, cy + 4);
  }
  // 4 front di peta.
  ctx.fillStyle = RED;
  ctx.font = '900 13px system-ui, sans-serif';
  ctx.fillText('◉ ' + FRONTS[0].name, x + 30, y + 72);
  ctx.fillText('◉ ' + FRONTS[1].name, x + 330, y + h - 22);
  ctx.fillText('◉ Kabut Jayawijaya', x + 400, y + 72);
  ctx.fillText('◉ ' + FRONTS[3].name, x + 150, y + h - 22);
}

export function drawRecorderLog(ctx, campaign) {
  const x = 664, y = 332, w = 604, h = 224;
  panel(ctx, x, y, w, h, 'FLIGHT RECORDER — log kejadian berwaktu', AMBER);
  const entries = campaign.recorder.slice(-8);
  entries.forEach((entry, i) => {
    const ry = y + 66 + i * 20;
    ctx.fillStyle = GOLD;
    ctx.font = '900 14px system-ui, sans-serif';
    ctx.fillText(entry.time, x + 16, ry);
    ctx.fillStyle = INK;
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.fillText(entry.text, x + 76, ry);
  });
  ctx.fillStyle = DIM;
  ctx.font = '800 13.5px system-ui, sans-serif';
  ctx.fillText('Damage terbawa: sayap ' + campaign.damage.wing + '% · mesin ' + campaign.damage.engine
    + '% · roda ' + campaign.damage.gear + '% · ekor ' + campaign.damage.tail
    + '% · baling ' + campaign.damage.prop + '%', x + 16, y + h - 14);
}

// Aritmetika ledger yang tutup persis, dicetak besar di bawah.
export function drawLedgerMath(ctx, campaign, summary) {
  const ledger = buildLedger(campaign.completed, campaign.installedRefits, campaign.damage);
  const x = 12, y = 566, w = 1256, h = 118;
  panel(ctx, x, y, w, h, 'ARITMETIKA LEDGER — ' + ledger.completedCount + ' sortie selesai · '
    + ledger.mailKg.toLocaleString('id-ID') + ' kg terkirim · ' + ledger.distanceKm.toLocaleString('id-ID') + ' km', GREEN);
  const cells = [
    ['Saldo awal musim', ledger.openingK, INK],
    ['+ Pendapatan ' + ledger.completedCount + ' sortie', ledger.incomeK, GREEN],
    ['− Biaya fuel', -ledger.fuelCostK, RED],
    ['− Refit ' + campaign.installedRefits.length + '/36 terpasang', -ledger.refitCostK, RED],
    ['− Perbaikan damage', -ledger.repairCostK, RED],
    ['= SALDO LEDGER', ledger.balanceK, GOLD],
  ];
  cells.forEach(([label, valueK, color], i) => {
    const cx = x + 18 + i * 206;
    ctx.fillStyle = DIM;
    ctx.font = '800 13.5px system-ui, sans-serif';
    ctx.fillText(label, cx, y + 66);
    ctx.fillStyle = color;
    ctx.font = '900 23px system-ui, sans-serif';
    ctx.fillText(formatRupiahK(valueK), cx, y + 94);
    if (i < cells.length - 1) {
      ctx.fillStyle = DIM;
      ctx.font = '900 20px system-ui, sans-serif';
      ctx.fillText(i === cells.length - 2 ? '=' : '·', cx + 188, y + 92);
    }
  });
  // Keputusan berbiaya di frame ledger: perbaiki sekarang atau terbang babak.
  ctx.fillStyle = '#ffe9b8';
  ctx.font = '800 14.5px system-ui, sans-serif';
  ctx.fillText('DECISION garasi: perbaiki semua damage sekarang ' + formatRupiahK(ledger.repairCostK)
    + ' — atau terbang sortie ' + campaign.sortieNumber + ' babak belur dan simpan saldo untuk refit.', x + 18, y + 46);
}
