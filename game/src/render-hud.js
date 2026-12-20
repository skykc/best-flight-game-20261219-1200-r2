// SENJA RUNWAY AGUNG — HUD kokpit: gauge menyala, tape kecepatan
// dan ketinggian, panel DECISION, checklist, damage per permukaan,
// jam front merah, radio bernama, dan footer strip skala.

import { roundRect, VIEW_W, VIEW_H } from './render-world.js';
import { SCALE_STRIP, GAME_TITLE, RADIO_CALLS } from './data-sorties.js';
import { SURFACES, formatClock, formatRupiahK } from './campaign-state.js';
import { fuelPercent, headingLabel, speedTapeMarks, altitudeTapeMarks } from './flight-model.js';

export const INK = '#f4f7fb';
export const DIM = '#b9c8e2';
export const AMBER = '#ffb347';
export const RED = '#ff4d42';
export const GREEN = '#3dffb0';
export const GOLD = '#ffd24d';
export const PANEL = 'rgba(9,16,34,0.88)';
export const PANEL_LINE = 'rgba(140,180,240,0.55)';

export function panel(ctx, x, y, w, h, title, titleColor) {
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = PANEL_LINE; ctx.lineWidth = 2; ctx.stroke();
  if (title) {
    fittedText(ctx, title, x + 14, y + 26, w - 28, '900', 16, titleColor || GOLD);
    ctx.strokeStyle = 'rgba(140,180,240,0.35)';
    ctx.beginPath(); ctx.moveTo(x + 12, y + 36); ctx.lineTo(x + w - 12, y + 36); ctx.stroke();
  }
}

// Teks yang menyusut sampai muat lebar panel — tidak pernah meluber.
export function fittedText(ctx, text, x, y, maxWidth, weight, size, color) {
  let s = size;
  ctx.font = weight + ' ' + s + 'px system-ui, sans-serif';
  while (ctx.measureText(text).width > maxWidth && s > 9.5) {
    s -= 0.5;
    ctx.font = weight + ' ' + s + 'px system-ui, sans-serif';
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  return s;
}

export function labelValue(ctx, x, y, label, value, valueColor, size) {
  ctx.font = '700 ' + (size || 15) + 'px system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText(label, x, y);
  ctx.font = '900 ' + (size || 15) + 'px system-ui, sans-serif';
  ctx.fillStyle = valueColor || INK;
  ctx.textAlign = 'right';
  ctx.fillText(value, x + 224, y);
  ctx.textAlign = 'left';
}

// Bar top: judul + mekanik kiri, jam front merah + skor kanan.
export function drawTopBar(ctx, campaign, front, flight) {
  ctx.fillStyle = 'rgba(7,12,28,0.92)';
  ctx.fillRect(0, 0, VIEW_W, 58);
  ctx.fillStyle = GOLD;
  ctx.font = '900 29px system-ui, sans-serif';
  ctx.fillText(GAME_TITLE, 16, 38);
  ctx.fillStyle = INK;
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText('Kurir pos udara Nusantara', 398, 37);
  ctx.fillStyle = DIM;
  ctx.font = '700 14.5px system-ui, sans-serif';
  ctx.fillText('18 sortie · 6 pesawat · 36 refit', 640, 37);
  // Jam front merah hitung mundur.
  const fx = 1006;
  ctx.fillStyle = 'rgba(90,10,10,0.92)';
  roundRect(ctx, fx, 6, 262, 46, 9); ctx.fill();
  ctx.strokeStyle = RED; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#ffd9d6';
  ctx.font = '800 14px system-ui, sans-serif';
  ctx.fillText(front.name.toUpperCase(), fx + 12, 24);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.fillText('FRONT TUTUP ' + formatClock(campaign.frontMinutesLeft), fx + 12, 48);
}

// Footer strip skala di tiap frame.
export function drawScaleFooter(ctx, extra) {
  ctx.fillStyle = 'rgba(7,12,28,0.94)';
  ctx.fillRect(0, VIEW_H - 32, VIEW_W, 32);
  ctx.fillStyle = GOLD;
  ctx.font = '900 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(SCALE_STRIP + (extra ? '   ·   ' + extra : ''), VIEW_W / 2, VIEW_H - 10);
  ctx.textAlign = 'left';
}

// Gauge bundar menyala dengan jarum, angka besar, label.
export function drawGauge(ctx, cx, cy, r, label, valueText, fraction, color, warn) {
  ctx.fillStyle = 'rgba(10,18,38,0.92)';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = warn ? RED : color;
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(cx, cy, r - 2, 0, Math.PI * 2); ctx.stroke();
  // Busur nilai.
  const start = Math.PI * 0.75;
  const sweep = Math.PI * 1.5 * Math.max(0, Math.min(1, fraction));
  ctx.strokeStyle = warn ? RED : color;
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(cx, cy, r - 11, start, start + sweep); ctx.stroke();
  // Jarum.
  const ang = start + sweep;
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(ang) * (r - 18), cy + Math.sin(ang) * (r - 18));
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = warn ? '#ffb3ae' : INK;
  ctx.font = '900 21px system-ui, sans-serif';
  ctx.fillText(valueText, cx, cy + r * 0.52);
  ctx.fillStyle = DIM;
  ctx.font = '800 12.5px system-ui, sans-serif';
  ctx.fillText(label, cx, cy + r * 0.52 + 17);
  ctx.textAlign = 'left';
}

// Deretan 8 gauge menyala di bawah: SPD ALT HDG VS FUEL ENG AIR REP.
export function drawGaugeRow(ctx, flight, summary, campaign) {
  const y = 630, r = 42;
  const xs = [392, 482, 572, 662, 752, 842, 932];
  ctx.fillStyle = 'rgba(7,12,28,0.82)';
  roundRect(ctx, 262, 584, 756, 104, 14); ctx.fill();
  ctx.strokeStyle = PANEL_LINE; ctx.lineWidth = 2; ctx.stroke();
  // Kolom skor + reputasi di ujung kiri bar gauge.
  ctx.textAlign = 'center';
  ctx.fillStyle = DIM; ctx.font = '800 13px system-ui, sans-serif';
  ctx.fillText('SKOR', 306, 612);
  ctx.fillStyle = GOLD; ctx.font = '900 23px system-ui, sans-serif';
  ctx.fillText(flight.score.toLocaleString('id-ID'), 306, 638);
  ctx.fillStyle = DIM; ctx.font = '800 12.5px system-ui, sans-serif';
  ctx.fillText('REPUTASI', 306, 660);
  ctx.fillStyle = GREEN; ctx.font = '900 19px system-ui, sans-serif';
  ctx.fillText(campaign.reputation + '%', 306, 681);
  ctx.textAlign = 'left';
  drawGauge(ctx, xs[0], y, r, 'SPD kt', String(Math.round(flight.speedKt)),
    flight.speedKt / 220, GREEN, flight.stallWarning);
  drawGauge(ctx, xs[1], y, r, 'ALT ft', Math.round(flight.altitudeFt).toLocaleString('id-ID'),
    flight.altitudeFt / 14000, '#6ec6ff', flight.altitudeFt < 600);
  drawGauge(ctx, xs[2], y, r, 'HDG °', String(Math.round(flight.headingDeg)).padStart(3, '0') + ' ' + headingLabel(flight.headingDeg),
    flight.headingDeg / 360, GOLD, false);
  drawGauge(ctx, xs[3], y, r, 'VS fpm', String(flight.verticalFpm),
    (flight.verticalFpm + 2000) / 4000, AMBER, flight.verticalFpm < -1100);
  drawGauge(ctx, xs[4], y, r, 'FUEL ' + Math.round(flight.fuelL) + 'L', fuelPercent(flight) + '%',
    flight.fuelL / flight.fuelCapacityL, '#ff9d5c', flight.bingoFuel);
  drawGauge(ctx, xs[5], y, r, 'ENGINE %', summary.engine + '%',
    summary.engine / 100, '#7ee0a3', summary.engine < 70);
  drawGauge(ctx, xs[6], y, r, 'AIRFRAME %', summary.airframe + '%',
    summary.airframe / 100, '#d8a7ff', summary.airframe < 75);
}

// Tape kecepatan vertikal kiri tengah.
export function drawSpeedTape(ctx, flight) {
  const x = 282, y = 196, h = 300;
  ctx.fillStyle = 'rgba(9,16,34,0.82)';
  roundRect(ctx, x, y, 74, h, 10); ctx.fill();
  ctx.strokeStyle = PANEL_LINE; ctx.lineWidth = 2; ctx.stroke();
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const mark of speedTapeMarks(flight.speedKt)) {
    const dy = (mark - flight.speedKt) * 3.4;
    const my = y + h / 2 - dy;
    if (my < y + 18 || my > y + h - 12) continue;
    ctx.fillStyle = DIM;
    ctx.fillText(String(mark), x + 37, my + 5);
    ctx.fillRect(x + 58, my - 1, 12, 2);
  }
  ctx.fillStyle = flight.stallWarning ? RED : GREEN;
  roundRect(ctx, x + 4, y + h / 2 - 20, 66, 40, 8); ctx.fill();
  ctx.fillStyle = '#06281a';
  ctx.font = '900 26px system-ui, sans-serif';
  ctx.fillText(String(Math.round(flight.speedKt)), x + 37, y + h / 2 + 9);
  ctx.fillStyle = DIM; ctx.font = '800 12.5px system-ui, sans-serif';
  ctx.fillText('KT', x + 37, y + 20);
  if (flight.stallWarning) {
    ctx.fillStyle = RED; ctx.font = '900 17px system-ui, sans-serif';
    ctx.fillText('STALL!', x + 37, y + h - 14);
  }
  ctx.textAlign = 'left';
}

// Tape ketinggian vertikal kanan tengah.
export function drawAltitudeTape(ctx, flight) {
  const x = 924, y = 196, h = 300;
  ctx.fillStyle = 'rgba(9,16,34,0.82)';
  roundRect(ctx, x, y, 84, h, 10); ctx.fill();
  ctx.strokeStyle = PANEL_LINE; ctx.lineWidth = 2; ctx.stroke();
  ctx.font = '800 14.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const mark of altitudeTapeMarks(flight.altitudeFt)) {
    const dy = (mark - flight.altitudeFt) * 0.085;
    const my = y + h / 2 - dy;
    if (my < y + 18 || my > y + h - 12) continue;
    ctx.fillStyle = DIM;
    ctx.fillText(mark.toLocaleString('id-ID'), x + 42, my + 5);
  }
  ctx.fillStyle = '#6ec6ff';
  roundRect(ctx, x + 4, y + h / 2 - 20, 76, 40, 8); ctx.fill();
  ctx.fillStyle = '#0a2438';
  ctx.font = '900 22px system-ui, sans-serif';
  ctx.fillText(Math.round(flight.altitudeFt).toLocaleString('id-ID'), x + 42, y + h / 2 + 8);
  ctx.fillStyle = DIM; ctx.font = '800 12.5px system-ui, sans-serif';
  ctx.fillText('FT', x + 42, y + 20);
  ctx.fillStyle = AMBER; ctx.font = '900 15px system-ui, sans-serif';
  ctx.fillText((flight.verticalFpm > 0 ? '+' : '') + flight.verticalFpm + ' fpm', x + 42, y + h - 14);
  ctx.textAlign = 'left';
}

// Kompas heading di atas tengah.
export function drawHeadingStrip(ctx, flight) {
  const x = 490, y = 66, w = 300;
  ctx.fillStyle = 'rgba(9,16,34,0.85)';
  roundRect(ctx, x, y, w, 42, 10); ctx.fill();
  ctx.strokeStyle = PANEL_LINE; ctx.lineWidth = 2; ctx.stroke();
  ctx.font = '900 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (let d = -60; d <= 60; d += 15) {
    const heading = ((Math.round(flight.headingDeg) + d) % 360 + 360) % 360;
    const mx = x + w / 2 + d * 2.2;
    ctx.fillStyle = d === 0 ? GOLD : DIM;
    const text = heading % 90 === 0 ? headingLabel(heading) : String(heading).padStart(3, '0');
    ctx.fillText(text, mx, y + 27);
  }
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(x + w / 2 - 8, y + 42); ctx.lineTo(x + w / 2 + 8, y + 42); ctx.lineTo(x + w / 2, y + 32);
  ctx.closePath(); ctx.fill();
  ctx.textAlign = 'left';
}

// Panel DECISION dua pilihan berangka; mengembalikan kotak klik.
export function drawDecisionPanel(ctx, x, y, w, decision, taken) {
  const h = 196;
  panel(ctx, x, y, w, h, decision.title, RED);
  const boxes = [];
  const keys = ['a', 'b'];
  keys.forEach((key, i) => {
    const choice = decision[key];
    const by = y + 46 + i * 74;
    const selected = taken === key;
    ctx.fillStyle = selected ? 'rgba(30,90,60,0.95)' : (i === 0 ? 'rgba(96,34,26,0.92)' : 'rgba(26,52,96,0.92)');
    roundRect(ctx, x + 10, by, w - 20, 68, 10); ctx.fill();
    ctx.strokeStyle = selected ? GREEN : (i === 0 ? '#ff8a70' : '#7ab8ff');
    ctx.lineWidth = selected ? 3.5 : 2; ctx.stroke();
    fittedText(ctx, (i + 1) + ' · ' + choice.label, x + 20, by + 24, w - 40, '900', 17, '#ffffff');
    const parts = [];
    if (choice.fuel) parts.push('fuel ' + choice.fuel + '%');
    for (const s of SURFACES) if (choice[s.id]) parts.push(s.name.toLowerCase() + ' +' + choice[s.id] + '%');
    if (choice.timeMin) parts.push((choice.timeMin > 0 ? '+' : '') + choice.timeMin + ' mnt');
    if (choice.pay) parts.push('bayaran ' + (choice.pay > 0 ? '+' : '') + choice.pay + '%');
    fittedText(ctx, parts.join(' · '), x + 20, by + 45, w - 40, '800', 14.5, '#ffe9b8');
    fittedText(ctx, choice.note, x + 20, by + 62, w - 40, '700', 13.5, DIM);
    boxes.push({ key, x: x + 10, y: by, w: w - 20, h: 68 });
  });
  return boxes;
}

// Checklist misi / pendaratan dengan centang hijau atau silang merah.
export function drawChecklist(ctx, x, y, w, title, items) {
  const h = 44 + items.length * 27;
  panel(ctx, x, y, w, h, title, GREEN);
  items.forEach((item, i) => {
    const iy = y + 64 + i * 27;
    ctx.fillStyle = item.ok ? GREEN : RED;
    ctx.font = '900 17px system-ui, sans-serif';
    ctx.fillText(item.ok ? '✓' : '✗', x + 14, iy);
    fittedText(ctx, item.label, x + 38, iy, w * 0.52, '700', 15, INK);
    ctx.textAlign = 'right';
    fittedText(ctx, item.value, x + w - 12, iy, w * 0.42, '800', 13.5,
      item.ok ? '#b8ffd9' : '#ffb3ae');
    ctx.textAlign = 'left';
  });
  return h;
}

// Damage per permukaan: 5 bar bernama persen, terbawa antar-sortie.
export function drawDamageBars(ctx, x, y, w, damage) {
  const h = 44 + SURFACES.length * 26;
  panel(ctx, x, y, w, h, 'DAMAGE PER PERMUKAAN — terbawa antar-sortie', AMBER);
  SURFACES.forEach((surface, i) => {
    const iy = y + 58 + i * 26;
    const pct = damage[surface.id];
    ctx.fillStyle = INK;
    ctx.font = '800 14.5px system-ui, sans-serif';
    ctx.fillText(surface.name, x + 14, iy + 5);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    roundRect(ctx, x + 82, iy - 8, w - 150, 15, 5); ctx.fill();
    ctx.fillStyle = pct >= 25 ? RED : pct >= 12 ? AMBER : GREEN;
    roundRect(ctx, x + 82, iy - 8, Math.max(8, (w - 150) * Math.min(1, pct / 40)), 15, 5); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 15px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(pct + '%', x + w - 12, iy + 5);
    ctx.textAlign = 'left';
  });
  return h;
}

// Radio bernama: callsign + pesan, bergilir tiap beberapa detik.
export function drawRadio(ctx, x, y, w, t) {
  const call = RADIO_CALLS[Math.floor(t / 6) % RADIO_CALLS.length];
  panel(ctx, x, y, w, 76, 'RADIO · ' + call.from, '#6ec6ff');
  ctx.fillStyle = INK;
  ctx.font = '700 14.5px system-ui, sans-serif';
  wrapText(ctx, '“' + call.text + '”', x + 14, y + 58, w - 28, 19, 2);
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  let line = '', lines = 0;
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      lines++;
      if (lines >= maxLines) return;
      line = word;
    } else line = trial;
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight);
}

// Fuel planner: perlu + taxi + bingo = total, lawan tangki.
export function drawFuelPlanner(ctx, x, y, w, plan, flight) {
  panel(ctx, x, y, w, 184, 'FUEL PLANNER — bingo fuel decision', '#ff9d5c');
  const rows = [
    ['Trip ' + plan.hours + ' jam x ' + plan.burnPerHour + ' L/jam', plan.tripL + ' L'],
    ['Taxi + takeoff', plan.taxiL + ' L'],
    ['Cadangan bingo 45 mnt', plan.bingoL + ' L'],
    ['TOTAL perlu', plan.totalL + ' L'],
    ['Tangki pesawat', plan.tankL + ' L'],
    ['Sisa margin', plan.marginL + ' L'],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 60 + i * 18;
    const strong = i === 3 || i === 5;
    ctx.font = (strong ? '900 ' : '700 ') + '14.5px system-ui, sans-serif';
    ctx.fillStyle = strong ? GOLD : DIM;
    ctx.fillText(label, x + 14, ry);
    ctx.fillStyle = i === 5 && plan.marginL < 0 ? RED : INK;
    ctx.textAlign = 'right';
    ctx.fillText(value, x + w - 14, ry);
    ctx.textAlign = 'left';
  });
  fittedText(ctx, flight.bingoFuel
    ? '⚠ BINGO FUEL — putuskan sekarang!'
    : 'Fuel aman di atas bingo', x + 14, y + 174, w - 28, '900', 15,
    flight.bingoFuel ? RED : GREEN);
}

// Ringkasan kampanye kecil: refits x/36, pos kg, feat, saldo.
export function drawCampaignStrip(ctx, x, y, w, campaign, summary) {
  panel(ctx, x, y, w, 118, 'KAMPANYE POS NUSANTARA', GOLD);
  const lines = [
    ['Refit terpasang', summary.refitCount + '/' + summary.refitTotal],
    ['Pos terkirim', campaign.mailDeliveredKg.toLocaleString('id-ID') + '/' + campaign.mailTotalKg.toLocaleString('id-ID') + ' kg'],
    ['Feat terbuka', summary.featCount + '/' + summary.featTotal],
    ['Saldo ledger', formatRupiahK(summary.ledger.balanceK)],
  ];
  lines.forEach(([label, value], i) => {
    const ly = y + 56 + i * 17;
    fittedText(ctx, label, x + 14, ly, w * 0.48, '700', 14, DIM);
    ctx.textAlign = 'right';
    fittedText(ctx, value, x + w - 14, ly, w * 0.48, '900', 15, INK);
    ctx.textAlign = 'left';
  });
}

// Attitude indicator: horizon buatan mengikuti pitch + roll pesawat.
export function drawAttitudeIndicator(ctx, cx, cy, r, flight) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  ctx.translate(cx, cy);
  ctx.rotate(-flight.rollDeg * Math.PI / 180);
  const pitchPx = flight.pitchDeg * 2.2;
  ctx.fillStyle = '#3d7ab8';
  ctx.fillRect(-r - 10, -r - 30 + pitchPx, (r + 10) * 2, r + 30);
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(-r - 10, pitchPx, (r + 10) * 2, r + 30);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-r, pitchPx); ctx.lineTo(r, pitchPx); ctx.stroke();
  ctx.lineWidth = 1.8;
  for (const step of [-20, -10, 10, 20]) {
    const ly = pitchPx - step * 2.2;
    const half = step % 20 === 0 ? r * 0.42 : r * 0.26;
    ctx.beginPath(); ctx.moveTo(-half, ly); ctx.lineTo(half, ly); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  // Simbol pesawat tetap di tengah.
  ctx.strokeStyle = '#ffd24d'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.62, cy); ctx.lineTo(cx - r * 0.2, cy);
  ctx.lineTo(cx - r * 0.2, cy + 7);
  ctx.moveTo(cx + r * 0.62, cy); ctx.lineTo(cx + r * 0.2, cy);
  ctx.lineTo(cx + r * 0.2, cy + 7);
  ctx.stroke();
  ctx.fillStyle = '#ffd24d';
  ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = DIM;
  ctx.font = '800 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ATTITUDE', cx, cy + r + 16);
  ctx.textAlign = 'left';
}

// Panah angin: arah + kecepatan crosswind terhadap heading pesawat.
export function drawWindArrow(ctx, cx, cy, flight) {
  ctx.fillStyle = 'rgba(9,16,34,0.85)';
  ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PANEL_LINE; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = DIM;
  ctx.font = '800 11.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ANGIN', cx, cy - 26);
  const fromLeft = flight.crosswindKt >= 0;
  const ang = fromLeft ? Math.PI * 0.82 : Math.PI * 0.18;
  const len = 24;
  const tipX = cx + Math.cos(ang) * len;
  const tipY = cy + Math.sin(ang) * len * 0.55;
  ctx.strokeStyle = AMBER; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx - Math.cos(ang) * len, cy - Math.sin(ang) * len * 0.55);
  ctx.lineTo(tipX, tipY); ctx.stroke();
  ctx.fillStyle = AMBER;
  ctx.save();
  ctx.translate(tipX, tipY);
  ctx.rotate(Math.atan2(Math.sin(ang) * 0.55, Math.cos(ang)));
  ctx.beginPath();
  ctx.moveTo(9, 0); ctx.lineTo(-6, -6); ctx.lineTo(-6, 6);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = INK;
  ctx.font = '900 15px system-ui, sans-serif';
  ctx.fillText(Math.abs(flight.crosswindKt) + ' kt', cx, cy + 32);
  ctx.textAlign = 'left';
}

// Throttle quadrant vertikal: tuas + persen + tanda bingo-power.
export function drawThrottleQuadrant(ctx, x, y, h, flight) {
  ctx.fillStyle = 'rgba(9,16,34,0.85)';
  roundRect(ctx, x, y, 52, h, 10); ctx.fill();
  ctx.strokeStyle = PANEL_LINE; ctx.lineWidth = 2; ctx.stroke();
  const trackY = y + 30, trackH = h - 62;
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, x + 21, trackY, 10, trackH, 5); ctx.fill();
  const fillH = trackH * flight.throttle;
  ctx.fillStyle = flight.throttle > 0.88 ? RED : AMBER;
  roundRect(ctx, x + 21, trackY + trackH - fillH, 10, fillH, 5); ctx.fill();
  const leverY = trackY + trackH - fillH;
  ctx.fillStyle = '#f4f7fb';
  roundRect(ctx, x + 8, leverY - 8, 36, 16, 6); ctx.fill();
  ctx.strokeStyle = '#2b3a6e'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = DIM; ctx.font = '800 11.5px system-ui, sans-serif';
  ctx.fillText('THR', x + 26, y + 20);
  ctx.fillStyle = INK; ctx.font = '900 15px system-ui, sans-serif';
  ctx.fillText(Math.round(flight.throttle * 100) + '%', x + 26, y + h - 10);
  ctx.textAlign = 'left';
}
