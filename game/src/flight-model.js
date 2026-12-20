// SENJA RUNWAY AGUNG — model terbang yang benar-benar dimainkan.
// Throttle, pitch, roll, yaw, stall, turbulensi front, bahan bakar
// terbakar, ring gate, crosswind, dan pendaratan dihitung di sini.

export function createFlight(preset) {
  const base = {
    speedKt: 154,
    altitudeFt: 8450,
    headingDeg: 68,
    verticalFpm: -320,
    throttle: 0.72,
    pitchDeg: 2,
    rollDeg: -6,
    yawDeg: 0,
    fuelL: 486,
    fuelCapacityL: 1630,
    gearDown: false,
    flaps: 1,
    lamps: true,
    crosswindKt: 14,
    downdraughtFpm: 0,
    turbulence: 0.35,
    ringIndex: 4,
    ringTotal: 6,
    distanceToRunwayKm: 38,
    elapsedSec: 0,
    stallWarning: false,
    bingoFuel: false,
    landed: false,
    crashed: false,
    goArounds: 0,
    score: 18450,
  };
  return Object.assign(base, preset || {});
}

export function clamp(value, lo, hi) {
  return Math.max(lo, Math.min(hi, value));
}

export function wrapHeading(deg) {
  let d = deg % 360;
  if (d < 0) d += 360;
  return d;
}

export function headingLabel(deg) {
  const points = ['U', 'TL', 'T', 'TG', 'S', 'BD', 'B', 'BL'];
  return points[Math.round(wrapHeading(deg) / 45) % 8];
}

// Satu langkah fisika. input: {throttleDelta, pitch, roll, yaw}
// masing-masing -1..1. aircraft memberi stall dan konsumsi.
export function stepFlight(flight, input, aircraft, dtSec) {
  if (flight.landed || flight.crashed) return flight;
  const dt = Math.min(dtSec, 0.05);
  flight.elapsedSec += dt;

  // Throttle dan kecepatan: dorong lawan drag + komponen gravitasi pitch.
  flight.throttle = clamp(flight.throttle + input.throttleDelta * dt * 0.55, 0, 1);
  const dragKt = 0.028 * flight.speedKt
    + (flight.gearDown ? 14 : 0)
    + flight.flaps * 6;
  const thrustKt = flight.throttle * 128;
  const gravityKt = -Math.sin(flight.pitchDeg * Math.PI / 180) * 96;
  flight.speedKt = clamp(
    flight.speedKt + (thrustKt - dragKt + gravityKt) * dt * 0.42,
    0, 240);

  // Pitch dan roll menjawab input, lalu kembali perlahan ke trim.
  flight.pitchDeg = clamp(flight.pitchDeg + input.pitch * dt * 26, -18, 20);
  flight.rollDeg = clamp(flight.rollDeg + input.roll * dt * 68, -52, 52);
  if (input.pitch === 0) flight.pitchDeg *= (1 - dt * 0.35);
  if (input.roll === 0) flight.rollDeg *= (1 - dt * 0.9);

  // Belok dari roll + yaw rudder; crosswind mendorong heading.
  const turnRate = Math.tan(flight.rollDeg * Math.PI / 180) * 9.5
    + input.yaw * 7;
  flight.headingDeg = wrapHeading(flight.headingDeg + turnRate * dt);
  flight.yawDeg = clamp(input.yaw * 12 - flight.crosswindKt * 0.35, -16, 16);

  // Ketinggian: pitch x kecepatan, dikurangi downdraught front.
  const climbFpm = Math.sin(flight.pitchDeg * Math.PI / 180)
    * flight.speedKt * 101.3;
  flight.verticalFpm = Math.round(climbFpm - flight.downdraughtFpm);
  flight.altitudeFt = Math.max(0,
    flight.altitudeFt + flight.verticalFpm * dt / 60);

  // Stall: di bawah kecepatan stall (flaps menurunkannya) hidung jatuh.
  const stallKt = aircraft.stallKt - flight.flaps * 5;
  flight.stallWarning = flight.speedKt < stallKt + 9 && flight.altitudeFt > 120;
  if (flight.speedKt < stallKt && flight.altitudeFt > 60) {
    flight.pitchDeg = Math.max(-16, flight.pitchDeg - dt * 30);
    flight.verticalFpm = Math.min(flight.verticalFpm, -1400);
    flight.altitudeFt = Math.max(0, flight.altitudeFt - 24 * dt);
  }

  // Bahan bakar terbakar sebanding throttle; bingo di bawah cadangan.
  const burnL = aircraft.fuelPerHourL * (0.35 + flight.throttle * 0.85)
    * dt / 3600;
  flight.fuelL = Math.max(0, flight.fuelL - burnL);
  flight.bingoFuel = flight.fuelL <= 182;
  if (flight.fuelL <= 0) flight.throttle = 0;

  // Jarak ke runway menyusut sebanding kecepatan darat.
  const groundKmPerSec = flight.speedKt * 1.852 / 3600;
  flight.distanceToRunwayKm = Math.max(0,
    flight.distanceToRunwayKm - groundKmPerSec * dt);

  // Turbulensi front mengguncang roll dan ketinggian.
  if (flight.turbulence > 0) {
    const t = flight.elapsedSec;
    flight.rollDeg += Math.sin(t * 7.3) * flight.turbulence * dt * 9;
    flight.altitudeFt = Math.max(0,
      flight.altitudeFt + Math.sin(t * 5.1) * flight.turbulence * dt * 26);
  }

  // Sentuhan tanah: nilai pendaratan dari vertical speed + gear.
  if (flight.altitudeFt <= 0 && flight.distanceToRunwayKm < 3) {
    flight.landed = true;
    flight.landingFpm = flight.verticalFpm;
    flight.landingScore = landingScore(flight);
  } else if (flight.altitudeFt <= 0 && flight.verticalFpm < -900) {
    flight.crashed = true;
  }
  return flight;
}

export function landingScore(flight) {
  let score = 1000;
  score -= Math.abs(flight.verticalFpm) * 1.4;
  if (!flight.gearDown) score -= 650;
  if (flight.flaps < 2) score -= 120;
  if (!flight.lamps) score -= 80;
  if (flight.speedKt > 105) score -= (flight.speedKt - 105) * 9;
  if (Math.abs(flight.rollDeg) > 8) score -= 180;
  return Math.max(0, Math.round(score));
}

// Checklist pendaratan: gear, flaps, kecepatan, lampu — tercentang
// dari keadaan pesawat sungguhan, bukan hiasan.
export function landingChecklist(flight, aircraft) {
  return [
    { label: 'Gear turun', ok: flight.gearDown, value: flight.gearDown ? 'DOWN · 3 hijau' : 'UP — tekan G' },
    { label: 'Flaps landing', ok: flight.flaps >= 2, value: 'FLAPS ' + flight.flaps + '/3' },
    {
      label: 'Kecepatan final',
      ok: flight.speedKt >= aircraft.stallKt + 14 && flight.speedKt <= 105,
      value: Math.round(flight.speedKt) + ' kt / 82–105',
    },
    { label: 'Lampu landasan', ok: flight.lamps, value: flight.lamps ? 'MENYALA' : 'MATI — tekan L' },
    {
      label: 'Crosswind terkendali',
      ok: Math.abs(flight.crosswindKt) <= 24,
      value: flight.crosswindKt + ' kt kiri',
    },
    {
      label: 'Fuel di atas bingo',
      ok: !flight.bingoFuel,
      value: Math.round(flight.fuelL) + '/182 L',
    },
  ];
}

// Keputusan go-around berangka: biaya fuel/waktu vs risiko lanjut.
export function goAroundMath(flight, sortie) {
  const goAroundFuelL = 96;
  const goAroundMin = 11;
  const latePayLoss = 6;
  const continueRisk = Math.min(92, Math.round(
    18 + Math.abs(flight.crosswindKt) * 1.6
    + Math.abs(flight.downdraughtFpm) / 38
    + (flight.gearDown ? 0 : 22)));
  return {
    goAroundFuelL, goAroundMin, latePayLoss, continueRisk,
    fuelAfterGoAroundL: Math.max(0, Math.round(flight.fuelL) - goAroundFuelL),
    payAfterLateK: Math.round(sortie.payK * (100 - latePayLoss) / 100),
  };
}

// Ring gate berikutnya: melewatinya memberi skor dan membuka yang baru.
export function passRing(flight) {
  if (flight.ringIndex >= flight.ringTotal) return 0;
  flight.ringIndex += 1;
  const bonus = 300;
  flight.score += bonus;
  return bonus;
}

export function fuelPercent(flight) {
  return Math.round(flight.fuelL / flight.fuelCapacityL * 100);
}

export function speedTapeMarks(speedKt) {
  const marks = [];
  const base = Math.round(speedKt / 10) * 10;
  for (let d = -30; d <= 30; d += 10) marks.push(base + d);
  return marks;
}

// Segitiga angin: heading + angin = track dan kecepatan darat nyata.
export function windTriangle(flight, windFromDeg, windKt) {
  const headingRad = flight.headingDeg * Math.PI / 180;
  const windRad = windFromDeg * Math.PI / 180;
  const airX = Math.sin(headingRad) * flight.speedKt;
  const airY = Math.cos(headingRad) * flight.speedKt;
  const windX = -Math.sin(windRad) * windKt;
  const windY = -Math.cos(windRad) * windKt;
  const groundX = airX + windX;
  const groundY = airY + windY;
  const groundSpeedKt = Math.round(Math.hypot(groundX, groundY));
  const trackDeg = Math.round(wrapHeading(Math.atan2(groundX, groundY) * 180 / Math.PI));
  const driftDeg = Math.round(((trackDeg - flight.headingDeg + 540) % 360) - 180);
  return { groundSpeedKt, trackDeg, driftDeg };
}

// Keadaan energi: kecepatan + ketinggian sebagai satu cadangan.
// Pilot kurir menukar ketinggian jadi kecepatan saat bingo fuel.
export function energyState(flight) {
  const kineticFt = Math.pow(flight.speedKt * 1.688, 2) / (2 * 32.174);
  const totalFt = Math.round(flight.altitudeFt + kineticFt);
  let verdict = 'Energi sehat';
  if (flight.speedKt < 80 && flight.altitudeFt < 800) verdict = 'Energi kritis — tambah throttle';
  else if (flight.verticalFpm < -1000) verdict = 'Energi bocor ke downdraught';
  else if (flight.bingoFuel) verdict = 'Tukar ketinggian jadi jarak, hemat fuel';
  return { kineticFt: Math.round(kineticFt), totalFt, verdict };
}

// Autopilot sederhana (tombol P): jaga heading, ketinggian, kecepatan
// target sortie. Input manual selalu mengalahkan autopilot.
export function autopilotInput(flight, target) {
  const headingError = ((target.headingDeg - flight.headingDeg + 540) % 360) - 180;
  const altitudeError = target.altitudeFt - flight.altitudeFt;
  const speedError = target.speedKt - flight.speedKt;
  return {
    throttleDelta: clamp(speedError / 28, -1, 1),
    pitch: clamp(altitudeError / 900, -0.8, 0.8),
    roll: clamp(headingError / 32, -0.9, 0.9),
    yaw: 0,
  };
}

export function mergeInputs(manual, auto, autopilotOn) {
  if (!autopilotOn) return manual;
  const manualActive = manual.pitch !== 0 || manual.roll !== 0
    || manual.throttleDelta !== 0 || manual.yaw !== 0;
  if (manualActive) return manual;
  return auto;
}

// Estimasi waktu tiba dari jarak + kecepatan darat segitiga angin.
export function etaMinutes(flight, windFromDeg, windKt) {
  const { groundSpeedKt } = windTriangle(flight, windFromDeg, windKt);
  if (groundSpeedKt <= 20) return null;
  return Math.round(flight.distanceToRunwayKm / (groundSpeedKt * 1.852) * 60);
}

export function altitudeTapeMarks(altitudeFt) {
  const marks = [];
  const base = Math.round(altitudeFt / 500) * 500;
  for (let d = -1500; d <= 1500; d += 500) marks.push(base + d);
  return marks;
}
