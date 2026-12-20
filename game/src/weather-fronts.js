// SENJA RUNWAY AGUNG — simulasi 4 front cuaca bernama.
// Front bergerak, menguat, dan menutup jalur; turbulensi,
// downdraught, crosswind, dan hujan diturunkan dari jarak ke front.

import { FRONTS } from './data-sorties.js';

export function createFrontStates() {
  return FRONTS.map((front, i) => ({
    id: front.id,
    name: front.name,
    closesInMin: front.closesInMin,
    windKt: front.windKt,
    rainMm: front.rainMm,
    threat: front.threat,
    distanceKm: 60 + i * 45,
    intensity: 0.45 + i * 0.13,
    closed: false,
  }));
}

// Front mendekat dan menguat seiring waktu terbang.
export function stepFronts(fronts, dtSec, aircraftSpeedKt) {
  for (const front of fronts) {
    front.closesInMin = Math.max(0, front.closesInMin - dtSec / 60);
    front.closed = front.closesInMin <= 0;
    const closingKmPerSec = (front.windKt + aircraftSpeedKt * 0.35) * 1.852 / 3600;
    front.distanceKm = Math.max(0, front.distanceKm - closingKmPerSec * dtSec);
    front.intensity = Math.min(1,
      front.intensity + dtSec * 0.0016 + (front.closed ? dtSec * 0.01 : 0));
  }
  return fronts;
}

export function nearestFront(fronts) {
  return fronts.reduce((best, f) => (f.distanceKm < best.distanceKm ? f : best), fronts[0]);
}

export function mostUrgentFront(fronts) {
  return fronts.reduce((best, f) => (f.closesInMin < best.closesInMin ? f : best), fronts[0]);
}

// Pengaruh front terdekat pada pesawat: turbulensi 0..1,
// downdraught fpm, crosswind kt, hujan 0..1.
export function frontEffects(front, aircraft) {
  const closeness = Math.max(0, 1 - front.distanceKm / 160);
  const tolerance = aircraft ? aircraft.turbulenceTol / 10 : 0.7;
  const rawTurbulence = closeness * front.intensity;
  return {
    turbulence: Math.max(0, rawTurbulence * (1.25 - tolerance * 0.55)),
    downdraughtFpm: Math.round(closeness * front.intensity * 1900),
    crosswindKt: Math.round(front.windKt * (0.45 + closeness * 0.75)),
    rain: Math.min(1, front.rainMm / 70 * (0.4 + closeness)),
    visibilityM: Math.round(8000 - closeness * front.intensity * 7600),
  };
}

// Keputusan menerobos front dinilai dari damage yang sudah terbawa:
// sayap babak belur + front kuat = risiko patah.
export function frontRiskAssessment(front, damage, aircraft) {
  const effects = frontEffects(front, aircraft);
  const wingRisk = damage.wing * 1.7;
  const engineRisk = damage.engine * 1.1;
  const stormRisk = effects.turbulence * 46;
  const totalRisk = Math.min(97, Math.round(wingRisk + engineRisk + stormRisk));
  let verdict = 'Aman diterobos';
  if (totalRisk >= 70) verdict = 'BERBAHAYA — memutar atau darat';
  else if (totalRisk >= 45) verdict = 'Berisiko — damage akan naik';
  else if (totalRisk >= 25) verdict = 'Guncangan sedang, bisa diterobos';
  return { totalRisk, verdict, effects };
}

// Kartu 4 front untuk briefing: nama, jam tutup, angin, hujan, ancaman.
export function frontBriefingLines(fronts) {
  return fronts.map((front) => ({
    title: front.name,
    clock: front.closed ? 'SUDAH MENUTUP' : 'menutup ' + Math.ceil(front.closesInMin) + ' mnt lagi',
    detail: 'Angin ' + front.windKt + ' kt · hujan ' + front.rainMm + ' mm · '
      + Math.round(front.distanceKm) + ' km dari jalur',
    threat: front.threat,
    urgent: front.closesInMin < 35,
  }));
}

// Musim menentukan front mana yang paling sering mengancam.
export function dominantFrontForSeason(seasonIndex) {
  const order = [0, 3, 2];
  return FRONTS[order[seasonIndex % 3]];
}

// Hujan di kaca kokpit: tetesan meluncur sebanding kecepatan.
export function rainStreaks(count, t, speedKt) {
  const streaks = [];
  const fall = 420 + speedKt * 2.4;
  for (let i = 0; i < count; i++) {
    const x = (i * 149 + Math.floor(t * fall * 0.62)) % 1400 - 60;
    const y = (i * 211 + Math.floor(t * fall)) % 760 - 20;
    streaks.push({ x, y, len: 22 + speedKt * 0.09 });
  }
  return streaks;
}

// Kilat jauh di dalam sel badai: kilau singkat tiap beberapa detik.
export function lightningFlash(t, intensity) {
  const cycle = t % 7.3;
  if (cycle > 0.16) return 0;
  return intensity * (1 - cycle / 0.16) * 0.5;
}
