// SENJA RUNWAY AGUNG — render dunia: langit senja, kepulauan
// Nusantara, gunung berapi, sawah terasering, kota pelabuhan,
// ring gate, pesawat chase-view, dan runway final approach.

import { PLACE_LABELS } from './data-sorties.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;

export function skyGradient(ctx, top, mid, low) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, top);
  g.addColorStop(0.45, mid);
  g.addColorStop(0.72, low);
  g.addColorStop(1, '#1b2a4a');
  return g;
}

export function drawSunsetSky(ctx, t) {
  ctx.fillStyle = skyGradient(ctx, '#2b3a6e', '#8a4a7a', '#ff9a4d');
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawEarlyStars(ctx, t);
  // Matahari senja besar di horizon tengah.
  const sunX = 640, sunY = 468;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 260);
  glow.addColorStop(0, 'rgba(255,214,140,0.95)');
  glow.addColorStop(0.25, 'rgba(255,150,70,0.55)');
  glow.addColorStop(1, 'rgba(255,120,60,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 280, sunY - 280, 560, 560);
  ctx.fillStyle = '#ffd98c';
  ctx.beginPath(); ctx.arc(sunX, sunY, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();
  drawCloudBand(ctx, t, 120, 'rgba(70,52,110,0.75)', 1.0);
  drawCloudBand(ctx, t, 205, 'rgba(150,80,110,0.65)', 0.7);
  drawCloudBand(ctx, t, 300, 'rgba(255,150,100,0.45)', 0.45);
}

// Bintang pertama muncul di langit atas saat senja menggelap.
export function drawEarlyStars(ctx, t) {
  for (let i = 0; i < 70; i++) {
    const x = (i * 181 + 37) % VIEW_W;
    const y = (i * 67 + 13) % 190;
    const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.7 + i * 2.1));
    ctx.fillStyle = 'rgba(235,242,255,' + (twinkle * (1 - y / 230)).toFixed(3) + ')';
    const r = i % 9 === 0 ? 2 : 1.2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawCloudBand(ctx, t, y, color, speed) {
  ctx.fillStyle = color;
  const drift = (t * 6 * speed) % 340;
  for (let i = -1; i < 6; i++) {
    const cx = i * 300 - drift + ((i * 67) % 90);
    cloudPuff(ctx, cx, y + ((i * 37) % 26), 130, 26);
    cloudPuff(ctx, cx + 80, y + 14 + ((i * 53) % 18), 96, 20);
  }
}

export function cloudPuff(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.ellipse(x - w * 0.28, y + h * 0.18, w / 3.2, h / 2.4, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w * 0.3, y + h * 0.15, w / 3.4, h / 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Laut dengan jalur cahaya matahari dan ombak kecil.
export function drawSea(ctx, t, horizonY) {
  const g = ctx.createLinearGradient(0, horizonY, 0, VIEW_H);
  g.addColorStop(0, '#3d6f9e');
  g.addColorStop(0.35, '#26507e');
  g.addColorStop(1, '#142c4e');
  ctx.fillStyle = g;
  ctx.fillRect(0, horizonY, VIEW_W, VIEW_H - horizonY);
  // Jalur kilau matahari.
  ctx.fillStyle = 'rgba(255,190,110,0.5)';
  for (let i = 0; i < 26; i++) {
    const y = horizonY + 8 + i * 9;
    const w = 26 + i * 7 + Math.sin(t * 2 + i * 1.7) * 14;
    ctx.fillRect(640 - w / 2, y, w, 3);
  }
  // Ombak putih tersebar deterministik.
  ctx.fillStyle = 'rgba(220,240,255,0.35)';
  for (let i = 0; i < 90; i++) {
    const x = (i * 173 + 41) % VIEW_W;
    const y = horizonY + 14 + ((i * 97) % 210);
    const w = 8 + ((i * 31) % 22);
    ctx.fillRect(x, y, w, 2);
  }
}

// Pulau hijau dengan pantai pasir, bentuk poligon berlapis.
export function drawIsland(ctx, points, beachColor, landColor, ridgeColor) {
  ctx.fillStyle = beachColor;
  polygon(ctx, points.map(([x, y]) => [x, y + 7]));
  ctx.fillStyle = landColor;
  polygon(ctx, points);
  const cx = points.reduce((s, p) => s + p[0], 0) / points.length;
  const cy = points.reduce((s, p) => s + p[1], 0) / points.length;
  ctx.fillStyle = ridgeColor;
  polygon(ctx, points.map(([x, y]) => [cx + (x - cx) * 0.62, cy + (y - cy) * 0.55 - 6]));
}

export function polygon(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

// Gunung berapi kerucut dengan asap dan lereng beralur.
export function drawVolcano(ctx, x, baseY, w, h, t) {
  ctx.fillStyle = '#4a5d7e';
  polygon(ctx, [[x - w / 2, baseY], [x - w * 0.12, baseY - h], [x + w * 0.12, baseY - h], [x + w / 2, baseY]]);
  ctx.fillStyle = '#5d7196';
  polygon(ctx, [[x, baseY - h], [x + w * 0.12, baseY - h], [x + w / 2, baseY], [x + w * 0.08, baseY]]);
  ctx.fillStyle = '#39496a';
  for (let i = -2; i <= 2; i++) {
    polygon(ctx, [
      [x + i * w * 0.05, baseY - h + 4],
      [x + i * w * 0.16, baseY],
      [x + i * w * 0.16 + 9, baseY],
      [x + i * w * 0.05 + 5, baseY - h + 4],
    ]);
  }
  ctx.fillStyle = '#e8eef7';
  ctx.beginPath(); ctx.ellipse(x, baseY - h, w * 0.13, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Asap kawah melayang.
  ctx.fillStyle = 'rgba(240,240,248,0.55)';
  for (let i = 0; i < 5; i++) {
    const rise = ((t * 9 + i * 17) % 70);
    cloudPuff(ctx, x + rise * 0.55, baseY - h - 12 - rise, 44 + rise * 0.7, 15);
  }
}

// Sawah terasering: pita hijau berundak mengikuti lereng.
export function drawTerraces(ctx, x, y, w, rows) {
  const greens = ['#7ec850', '#63b83e', '#93d95e', '#54a832', '#a8e06e'];
  for (let r = 0; r < rows; r++) {
    ctx.fillStyle = greens[r % greens.length];
    const inset = r * 13;
    const ry = y + r * 13;
    ctx.beginPath();
    ctx.moveTo(x + inset, ry);
    ctx.quadraticCurveTo(x + w / 2, ry - 16, x + w - inset, ry);
    ctx.lineTo(x + w - inset - 8, ry + 12);
    ctx.quadraticCurveTo(x + w / 2, ry - 3, x + inset + 8, ry + 12);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(190,235,255,0.65)';
  for (let r = 0; r < rows; r += 2) {
    ctx.fillRect(x + r * 13 + 16, y + r * 13 + 3, w - r * 26 - 40, 3);
  }
}

// Kota pelabuhan: deretan bangunan + menara + kapal pinisi.
export function drawPortCity(ctx, x, y, scale) {
  const buildings = [
    [0, 34, 22], [26, 48, 18], [48, 28, 26], [78, 56, 20], [102, 38, 24],
    [130, 64, 18], [152, 32, 22], [178, 46, 20], [202, 30, 26],
  ];
  for (const [bx, bh, bw] of buildings) {
    ctx.fillStyle = '#2c3a5c';
    ctx.fillRect(x + bx * scale, y - bh * scale, bw * scale, bh * scale);
    ctx.fillStyle = '#ffd98c';
    for (let wy = 0; wy < bh - 8; wy += 9) {
      for (let wx = 3; wx < bw - 4; wx += 7) {
        if ((bx + wy + wx) % 3 !== 0) {
          ctx.fillRect(x + (bx + wx) * scale, y - (bh - wy - 5) * scale, 3 * scale, 4 * scale);
        }
      }
    }
  }
  // Menara mercusuar.
  ctx.fillStyle = '#e8eef7';
  ctx.fillRect(x + 238 * scale, y - 74 * scale, 11 * scale, 74 * scale);
  ctx.fillStyle = '#e04a3a';
  ctx.fillRect(x + 238 * scale, y - 58 * scale, 11 * scale, 9 * scale);
  ctx.fillRect(x + 238 * scale, y - 38 * scale, 11 * scale, 9 * scale);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(x + 243.5 * scale, y - 78 * scale, 6 * scale, 0, Math.PI * 2); ctx.fill();
  drawPinisi(ctx, x + 40 * scale, y + 14 * scale, scale);
  drawPinisi(ctx, x + 170 * scale, y + 22 * scale, scale * 0.8);
}

// Kapal pinisi layar segitiga khas Nusantara.
export function drawPinisi(ctx, x, y, s) {
  ctx.fillStyle = '#5a3a22';
  polygon(ctx, [[x, y], [x + 62 * s, y], [x + 52 * s, y + 11 * s], [x + 9 * s, y + 11 * s]]);
  ctx.strokeStyle = '#3a2616'; ctx.lineWidth = 2.5 * s;
  ctx.beginPath(); ctx.moveTo(x + 22 * s, y); ctx.lineTo(x + 22 * s, y - 44 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 42 * s, y); ctx.lineTo(x + 42 * s, y - 36 * s); ctx.stroke();
  ctx.fillStyle = '#f4ead2';
  polygon(ctx, [[x + 22 * s, y - 44 * s], [x + 22 * s, y - 4 * s], [x + 40 * s, y - 4 * s]]);
  polygon(ctx, [[x + 42 * s, y - 36 * s], [x + 42 * s, y - 4 * s], [x + 58 * s, y - 4 * s]]);
}

// Terrain cover lengkap: laut, pulau kiri-kanan, vulkano, sawah,
// kota pelabuhan, label tempat.
export function drawArchipelago(ctx, t) {
  drawSea(ctx, t, 470);
  drawIsland(ctx,
    [[-40, 520], [90, 478], [230, 492], [330, 528], [300, 566], [120, 578], [-40, 562]],
    '#e8cf96', '#3f8a4c', '#2f6e3a');
  drawIsland(ctx,
    [[950, 512], [1080, 476], [1220, 490], [1330, 524], [1300, 564], [1060, 576], [960, 552]],
    '#e8cf96', '#45924f', '#32703c');
  drawIsland(ctx,
    [[430, 540], [540, 516], [660, 528], [720, 556], [640, 580], [480, 578]],
    '#dfc488', '#4b9a52', '#377a40');
  drawVolcano(ctx, 512, 536, 300, 168, t);
  drawVolcano(ctx, 1096, 522, 190, 104, t + 30);
  drawTerraces(ctx, 96, 528, 230, 5);
  drawTerraces(ctx, 972, 534, 210, 4);
  drawPortCity(ctx, 252, 560, 0.92);
  drawLighthouseBeam(ctx, 472, 488, t);
  drawBirdFlock(ctx, t);
  drawPlaceLabels(ctx);
}

// Sinar mercusuar berputar di atas pelabuhan senja.
export function drawLighthouseBeam(ctx, x, y, t) {
  const angle = Math.sin(t * 0.45) * 0.7 - 0.25;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, 330, 0);
  beam.addColorStop(0, 'rgba(255,233,168,0.5)');
  beam.addColorStop(1, 'rgba(255,233,168,0)');
  ctx.fillStyle = beam;
  polygon(ctx, [[0, 0], [330, -34], [330, 34]]);
  ctx.restore();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
}

// Kawanan burung laut melintas formasi V di langit senja.
export function drawBirdFlock(ctx, t) {
  ctx.strokeStyle = 'rgba(24,30,54,0.85)';
  ctx.lineWidth = 2.6;
  const baseX = 240 + (t * 14) % 760;
  const baseY = 168 + Math.sin(t * 0.8) * 16;
  for (let i = 0; i < 9; i++) {
    const row = Math.floor((i + 1) / 2);
    const side = i === 0 ? 0 : (i % 2 === 1 ? -1 : 1);
    const bx = baseX + side * row * 34;
    const by = baseY + row * 17;
    const flap = Math.sin(t * 7 + i * 1.3) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by - flap);
    ctx.quadraticCurveTo(bx - 4, by + 3, bx, by);
    ctx.quadraticCurveTo(bx + 4, by + 3, bx + 13, by - flap);
    ctx.stroke();
  }
}

export function drawPlaceLabels(ctx) {
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const place of PLACE_LABELS) {
    const x = place.x * VIEW_W, y = place.y * VIEW_H;
    const w = ctx.measureText(place.name).width + 16;
    ctx.fillStyle = 'rgba(10,18,36,0.62)';
    roundRect(ctx, x - w / 2, y - 12, w, 24, 6); ctx.fill();
    ctx.fillStyle = '#ffe9b8';
    ctx.fillText(place.name, x, y + 5);
    ctx.fillStyle = '#ffd24d';
    ctx.beginPath(); ctx.arc(x, y + 17, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.textAlign = 'left';
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Ring gate target di depan pesawat dengan panduan kecepatan/ketinggian.
export function drawRingGate(ctx, cx, cy, radius, flight, t) {
  const pulse = 1 + Math.sin(t * 3.2) * 0.03;
  const r = radius * pulse;
  ctx.save();
  ctx.strokeStyle = 'rgba(80,255,190,0.35)';
  ctx.lineWidth = 16;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#3dffb0';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#eafff4';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([14, 10]);
  ctx.beginPath(); ctx.arc(cx, cy, r - 9, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  // Panah panduan ke tengah ring.
  ctx.fillStyle = '#3dffb0';
  for (const [dx, dy, rot] of [[0, -1, 0], [0, 1, Math.PI], [-1, 0, -Math.PI / 2], [1, 0, Math.PI / 2]]) {
    ctx.save();
    ctx.translate(cx + dx * (r + 20), cy + dy * (r + 20));
    ctx.rotate(rot);
    polygon(ctx, [[-10, 8], [10, 8], [0, -9]]);
    ctx.restore();
  }
  // Label panduan kecepatan / ketinggian ring.
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const label = 'RING ' + flight.ringIndex + '/' + flight.ringTotal
    + ' · target 150 kt · 8.500 ft';
  const w = ctx.measureText(label).width + 22;
  ctx.fillStyle = 'rgba(6,30,24,0.82)';
  roundRect(ctx, cx - w / 2, cy - r - 52, w, 30, 8); ctx.fill();
  ctx.strokeStyle = '#3dffb0'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#b8ffd9';
  ctx.fillText(label, cx, cy - r - 31);
  ctx.textAlign = 'left';
  ctx.restore();
}

// Pesawat kurir chase-view besar dari belakang-atas: badan, sayap,
// ekor, baling blur, karung pos terlihat di jendela kargo, lampu.
export function drawCourierPlane(ctx, cx, cy, scale, rollDeg, t) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rollDeg * Math.PI / 180);
  ctx.scale(scale, scale);
  // Bayangan lembut di bawah.
  ctx.fillStyle = 'rgba(8,16,34,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 92, 210, 26, 0, 0, Math.PI * 2); ctx.fill();

  // Sayap utama lebar dengan ujung melengkung ke atas.
  const wingGrad = ctx.createLinearGradient(-260, 0, 260, 0);
  wingGrad.addColorStop(0, '#c94f2e');
  wingGrad.addColorStop(0.5, '#f07a3a');
  wingGrad.addColorStop(1, '#c94f2e');
  ctx.fillStyle = wingGrad;
  polygon(ctx, [[-258, -34], [-64, 6], [-58, 34], [-246, 26], [-266, -8]]);
  polygon(ctx, [[258, -34], [64, 6], [58, 34], [246, 26], [266, -8]]);
  ctx.fillStyle = '#ffe9b8';
  ctx.fillRect(-258, -16, 196, 7);
  ctx.fillRect(62, -16, 196, 7);
  // Lampu navigasi ujung sayap: kiri merah, kanan hijau.
  ctx.fillStyle = '#ff3b30';
  ctx.beginPath(); ctx.arc(-262, -12, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2eff7a';
  ctx.beginPath(); ctx.arc(262, -12, 8, 0, Math.PI * 2); ctx.fill();

  // Badan pesawat: silinder meruncing ke ekor (ke arah penonton bawah).
  const bodyGrad = ctx.createLinearGradient(-58, 0, 58, 0);
  bodyGrad.addColorStop(0, '#8a3b26');
  bodyGrad.addColorStop(0.32, '#e8eef7');
  bodyGrad.addColorStop(0.55, '#ffffff');
  bodyGrad.addColorStop(1, '#9a4a30');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(0, -128);
  ctx.bezierCurveTo(46, -118, 60, -60, 56, 8);
  ctx.bezierCurveTo(52, 66, 34, 108, 0, 122);
  ctx.bezierCurveTo(-34, 108, -52, 66, -56, 8);
  ctx.bezierCurveTo(-60, -60, -46, -118, 0, -128);
  ctx.fill();
  // Garis livery senja sepanjang badan.
  ctx.fillStyle = '#f07a3a';
  ctx.beginPath();
  ctx.moveTo(-56, -18); ctx.lineTo(56, -18); ctx.lineTo(52, 6); ctx.lineTo(-52, 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2b3a6e';
  ctx.fillRect(-53, 8, 106, 6);

  // Kokpit kaca dengan pantulan senja.
  const glass = ctx.createLinearGradient(0, -124, 0, -66);
  glass.addColorStop(0, '#bfe8ff');
  glass.addColorStop(0.6, '#3d7ab8');
  glass.addColorStop(1, '#1d4470');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(0, -124);
  ctx.bezierCurveTo(34, -116, 42, -88, 36, -64);
  ctx.lineTo(-36, -64);
  ctx.bezierCurveTo(-42, -88, -34, -116, 0, -124);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,220,170,0.75)';
  polygon(ctx, [[-26, -112], [-6, -118], [-16, -70], [-30, -74]]);

  // Jendela kargo: karung pos cokelat bertumpuk terlihat.
  ctx.fillStyle = '#24365e';
  roundRect(ctx, -34, 26, 68, 52, 10); ctx.fill();
  ctx.strokeStyle = '#ffd24d'; ctx.lineWidth = 3; ctx.stroke();
  for (const [sx, sy] of [[-18, 44], [8, 40], [-6, 62], [16, 64]]) {
    ctx.fillStyle = '#b07a3f';
    ctx.beginPath(); ctx.ellipse(sx, sy, 15, 12, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a5226'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sx - 12, sy - 6); ctx.lineTo(sx + 12, sy + 6); ctx.stroke();
  }
  ctx.fillStyle = '#fff3cf';
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('POS', 0, 95);
  ctx.textAlign = 'left';

  // Ekor: sirip vertikal + sayap ekor horizontal.
  ctx.fillStyle = '#c94f2e';
  polygon(ctx, [[-96, 96], [-14, 78], [-12, 102], [-88, 116]]);
  polygon(ctx, [[96, 96], [14, 78], [12, 102], [88, 116]]);
  const finGrad = ctx.createLinearGradient(0, 30, 0, 124);
  finGrad.addColorStop(0, '#f07a3a');
  finGrad.addColorStop(1, '#a83e22');
  ctx.fillStyle = finGrad;
  polygon(ctx, [[0, 34], [15, 96], [10, 124], [-10, 124], [-15, 96]]);
  ctx.fillStyle = '#ffe9b8';
  ctx.beginPath(); ctx.arc(0, 82, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c94f2e';
  ctx.font = '900 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SA', 0, 88);
  ctx.textAlign = 'left';
  // Lampu anti-tabrakan berkedip.
  if (Math.sin(t * 6) > 0.2) {
    ctx.fillStyle = '#ff3b30';
    ctx.beginPath(); ctx.arc(0, 40, 6, 0, Math.PI * 2); ctx.fill();
  }

  // Baling-baling blur di hidung (di depan, tampak dari belakang atas).
  ctx.save();
  ctx.translate(0, -132);
  ctx.fillStyle = 'rgba(230,240,255,0.30)';
  ctx.beginPath(); ctx.ellipse(0, 0, 96, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, 0, 96, 15, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#2b3a6e';
  ctx.beginPath(); ctx.ellipse(0, 0, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.restore();
}

// Hujan miring + kilat jauh untuk front cuaca.
export function drawRainFront(ctx, t, intensity) {
  ctx.strokeStyle = 'rgba(190,225,255,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  const count = Math.round(90 * intensity);
  for (let i = 0; i < count; i++) {
    const x = (i * 149 + Math.floor(t * 420)) % 1400 - 60;
    const y = (i * 211 + Math.floor(t * 640)) % 720;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 9, y + 30);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(38,48,86,0.55)';
  cloudPuff(ctx, 180, 96, 420, 74);
  cloudPuff(ctx, 1100, 84, 460, 82);
  cloudPuff(ctx, 640, 60, 520, 66);
}

// Runway final approach besar: perspektif, marka, PAPI, lampu tepi.
export function drawRunwayApproach(ctx, t, flight) {
  // Tanah + laut di sekitar bandara pesisir.
  const g = ctx.createLinearGradient(0, 300, 0, VIEW_H);
  g.addColorStop(0, '#4b9a52');
  g.addColorStop(1, '#2c6e3c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 330, VIEW_W, VIEW_H - 330);
  ctx.fillStyle = '#26507e';
  polygon(ctx, [[0, 330], [330, 330], [120, 720], [0, 720]]);
  polygon(ctx, [[1280, 330], [950, 330], [1160, 720], [1280, 720]]);
  drawTerraces(ctx, 150, 470, 240, 5);
  drawTerraces(ctx, 900, 480, 230, 5);
  drawPortCity(ctx, 60, 452, 0.7);

  // Badan runway trapesium menuju horizon.
  const topY = 352, botY = 720;
  const topHalf = 46, botHalf = 300;
  ctx.fillStyle = '#333a46';
  polygon(ctx, [[640 - topHalf, topY], [640 + topHalf, topY],
    [640 + botHalf, botY], [640 - botHalf, botY]]);
  ctx.fillStyle = '#3d4552';
  polygon(ctx, [[640 - topHalf + 8, topY], [640 + topHalf - 8, topY],
    [640 + botHalf - 34, botY], [640 - botHalf + 34, botY]]);
  // Marka tengah putus-putus membesar ke penonton.
  ctx.fillStyle = '#f4f7fb';
  for (let i = 0; i < 9; i++) {
    const p = i / 9;
    const y = topY + Math.pow(p, 1.7) * (botY - topY);
    const h = 8 + p * 52;
    const w = 3 + p * 15;
    ctx.fillRect(640 - w / 2, y, w, h);
  }
  // Ambang runway + nomor 07.
  ctx.fillStyle = '#f4f7fb';
  for (let i = -3; i <= 3; i++) {
    if (i === 0) continue;
    ctx.fillRect(640 + i * 56 - 12, 540, 24, 62);
  }
  ctx.font = '900 56px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('07', 640, 532);
  ctx.textAlign = 'left';
  // Lampu tepi runway menyala kuning.
  for (let i = 0; i <= 10; i++) {
    const p = i / 10;
    const y = topY + Math.pow(p, 1.6) * (botY - topY - 8);
    const half = topHalf + Math.pow(p, 1.6) * (botHalf - topHalf);
    const r = 2.5 + p * 5.5;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(640 - half - 8, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(640 + half + 8, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // PAPI: 2 merah 2 putih = di glidepath; downdraught membuatnya 3 merah.
  const reds = flight.downdraughtFpm > 600 ? 3 : 2;
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i < reds ? '#ff3b30' : '#ffffff';
    ctx.strokeStyle = '#101828'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(872 + i * 34, 516, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('PAPI ' + reds + ' MERAH', 858, 552);
  // Glidepath guide: garis putus-putus ke titik sentuh.
  ctx.strokeStyle = 'rgba(61,255,176,0.8)';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 10]);
  ctx.beginPath(); ctx.moveTo(640, 250); ctx.lineTo(640, 560); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#3dffb0';
  ctx.beginPath(); ctx.arc(640, 560, 26, 0, Math.PI * 2); ctx.stroke();
  // Windsock menunjukkan crosswind.
  ctx.strokeStyle = '#e8eef7'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(330, 620); ctx.lineTo(330, 540); ctx.stroke();
  ctx.fillStyle = '#ff7a2e';
  polygon(ctx, [[330, 540], [392, 530 + Math.sin(t * 5) * 4], [392, 548], [330, 556]]);
  ctx.fillStyle = '#ffffff';
  polygon(ctx, [[352, 537], [368, 535], [368, 551], [352, 553]]);
}
