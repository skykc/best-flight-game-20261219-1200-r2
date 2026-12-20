// SENJA RUNWAY AGUNG — titik masuk game kurir pos udara Nusantara.
// Mengikat kampanye 18 sortie, model terbang, empat frame utama,
// dan kendali keyboard+mouse. Query ?scene=cover|approach|codex|ledger
// memilih frame deterministik untuk screenshot; tanpa query game
// langsung bisa dimainkan dari cover yang hidup.

import {
  createCampaign, campaignSummary, applyDecision, completeSortie,
  installRefit, currentSortie,
} from './campaign-state.js';
import {
  createFlight, stepFlight, passRing, autopilotInput, mergeInputs, etaMinutes,
} from './flight-model.js';
import {
  drawCoverScene, drawApproachScene, drawCodexScene, drawLedgerScene,
} from './render-scenes.js';
import {
  createInput, attachInput, readFlightInput, hitBox, CONTROL_HELP,
  readGamepadInput, mergePadInput,
} from './input-controls.js';
import { roundRect } from './render-world.js';
import { drawBriefingScene } from './render-briefing.js';
import {
  createFrontStates, stepFronts, frontEffects, nearestFront,
} from './weather-fronts.js';
import {
  createCareerStats, syncStatsFromCampaign, recordLanding, recordDecision,
  unlockedCount,
} from './career-feats.js';
import {
  ensureAudio, updateEngineSound, decisionChime, ringChime, radioBeep,
  stallWarningTone, bingoTone, touchdownThud, refitClank, sortieFanfare,
  setMuted, isMuted,
} from './sound-engine.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const sceneParam = params.get('scene');
const frozen = sceneParam !== null;

const campaign = createCampaign();
const fronts = createFrontStates();
const careerStats = syncStatsFromCampaign(createCareerStats(), campaign);
let scene = ['cover', 'approach', 'codex', 'ledger', 'briefing'].includes(sceneParam)
  ? sceneParam : 'cover';

// Preset deterministik tiap frame: angka HUD sama di screenshot
// dan saat pemain membuka frame yang sama.
function flightForScene(name) {
  if (name === 'approach') {
    return createFlight({
      speedKt: 96, altitudeFt: 1240, headingDeg: 72, verticalFpm: -880,
      throttle: 0.38, pitchDeg: -4, rollDeg: 7, fuelL: 264,
      gearDown: true, flaps: 2, lamps: true, crosswindKt: 24,
      downdraughtFpm: 1450, turbulence: 0.7, ringIndex: 6,
      distanceToRunwayKm: 2.4, score: 19250,
    });
  }
  return createFlight({
    speedKt: 154, altitudeFt: 8450, headingDeg: 68, verticalFpm: -320,
    throttle: 0.72, pitchDeg: 2, rollDeg: -6, fuelL: 168,
    gearDown: false, flaps: 1, lamps: true, crosswindKt: 14,
    downdraughtFpm: 0, turbulence: 0.35, ringIndex: 4,
    distanceToRunwayKm: 38, score: campaign.score, bingoFuel: true,
  });
}

let flight = flightForScene(scene);
let clickBoxes = [];
let autopilotOn = false;
let toast = '';
let toastUntil = 0;
let ringTimer = 0;

function announce(text) {
  toast = text;
  toastUntil = performance.now() + 4200;
  if (statusEl) statusEl.textContent = text;
}

function state() {
  return { campaign, flight, summary: campaignSummary(campaign) };
}

function drawScene(nowMs) {
  const t = frozen ? 12.5 : nowMs / 1000;
  if (scene === 'cover') clickBoxes = drawCoverScene(ctx, state(), t);
  else if (scene === 'approach') clickBoxes = drawApproachScene(ctx, state(), t);
  else if (scene === 'codex') clickBoxes = drawCodexScene(ctx, state(), t);
  else if (scene === 'briefing') clickBoxes = drawBriefingScene(ctx, state(), fronts, careerStats, t);
  else clickBoxes = drawLedgerScene(ctx, state(), t);
  if (!frozen) drawHelpStrip(nowMs);
}

function drawHelpStrip(nowMs) {
  ctx.fillStyle = 'rgba(7,12,28,0.82)';
  roundRect(ctx, 352, 688 - 64, 576, 26, 8); ctx.fill();
  ctx.fillStyle = '#b9c8e2';
  ctx.font = '700 13.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(CONTROL_HELP.join('  ·  '), 640, 688 - 46);
  ctx.textAlign = 'left';
  if (toast && nowMs < toastUntil) {
    ctx.font = '900 19px system-ui, sans-serif';
    const w = ctx.measureText(toast).width + 36;
    ctx.fillStyle = 'rgba(20,60,40,0.95)';
    roundRect(ctx, 640 - w / 2, 120, w, 42, 11); ctx.fill();
    ctx.strokeStyle = '#3dffb0'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#eafff4';
    ctx.textAlign = 'center';
    ctx.fillText(toast, 640, 148);
    ctx.textAlign = 'left';
  }
}

function chooseDecision(key) {
  const choice = applyDecision(campaign, key);
  if (!choice) return;
  if (choice.fuel) flight.fuelL = Math.max(0, flight.fuelL * (1 + choice.fuel / 100));
  flight.score += choice.pay > 0 ? choice.pay * 40 : choice.pay * 25;
  recordDecision(careerStats, key, currentSortie(campaign));
  syncStatsFromCampaign(careerStats, campaign);
  campaign.featsUnlocked = Math.max(campaign.featsUnlocked, unlockedCount(careerStats));
  decisionChime();
  announce('DECISION: ' + choice.label + ' — ' + choice.note);
}

function handleAction(kind, payload) {
  ensureAudio();
  if (kind === 'click') {
    const box = hitBox(clickBoxes, payload);
    if (!box) return;
    if (scene === 'codex') {
      if (installRefit(campaign, box.key)) {
        refitClank();
        syncStatsFromCampaign(careerStats, campaign);
        announce('Refit terpasang — biaya masuk ledger musim');
      } else {
        announce('Refit itu sudah terpasang');
      }
    } else if (box.key === 'a' || box.key === 'b') {
      chooseDecision(box.key);
    }
    return;
  }
  const key = payload;
  if (key === '1') chooseDecision('a');
  else if (key === '2') chooseDecision('b');
  else if (key === 'g') {
    flight.gearDown = !flight.gearDown;
    announce(flight.gearDown ? 'Gear DOWN — 3 hijau' : 'Gear UP');
  } else if (key === 'f') {
    flight.flaps = (flight.flaps + 1) % 4;
    announce('Flaps ' + flight.flaps + '/3');
  } else if (key === 'l') {
    flight.lamps = !flight.lamps;
    announce(flight.lamps ? 'Lampu landasan MENYALA' : 'Lampu MATI — kabut fajar berbahaya');
  } else if (key === 'c') {
    scene = scene === 'codex' ? 'cover' : 'codex';
  } else if (key === 'm') {
    scene = scene === 'ledger' ? 'cover' : 'ledger';
  } else if (key === 'h') {
    scene = scene === 'briefing' ? 'cover' : 'briefing';
    radioBeep();
  } else if (key === '0') {
    announce(setMuted(!isMuted()) ? 'Suara mati' : 'Suara menyala');
  } else if (key === 'p') {
    autopilotOn = !autopilotOn;
    const eta = etaMinutes(flight, 250, flight.crosswindKt);
    announce(autopilotOn
      ? 'Autopilot ON — jaga 150 kt / 8.500 ft' + (eta ? ', ETA ' + eta + ' mnt' : '')
      : 'Autopilot OFF — kendali manual');
  } else if (key === 'enter') {
    advanceSortie();
  } else if (key === 'r') {
    flight = flightForScene(scene);
    announce('Sortie diulang dari titik keputusan');
  }
}

// Enter: selesaikan sortie saat ini (landing dinilai dari vertical
// speed) dan buka sortie berikutnya; damage tetap terbawa.
function advanceSortie() {
  const sortie = currentSortie(campaign);
  recordLanding(careerStats, flight, sortie);
  completeSortie(campaign, flight.verticalFpm);
  syncStatsFromCampaign(careerStats, campaign);
  campaign.featsUnlocked = Math.max(campaign.featsUnlocked, unlockedCount(careerStats));
  sortieFanfare();
  scene = 'cover';
  flight = flightForScene('cover');
  flight.fuelL = 920;
  flight.bingoFuel = false;
  announce('Sortie ' + sortie.n + ' selesai: ' + sortie.mailKg + ' kg diterima di '
    + sortie.to + '. Sortie ' + campaign.sortieNumber + ' dibuka.');
}

const input = createInput();
attachInput(canvas, input, handleAction);

let lastMs = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastMs) / 1000);
  lastMs = nowMs;
  if (!frozen && (scene === 'cover' || scene === 'approach')) {
    const summary = campaignSummary(campaign);
    // Front cuaca hidup: mendekat, menguat, memengaruhi pesawat.
    stepFronts(fronts, dt, flight.speedKt);
    const effects = frontEffects(nearestFront(fronts), summary.aircraft);
    if (scene === 'cover') {
      flight.turbulence = effects.turbulence;
      flight.crosswindKt = effects.crosswindKt;
    }
    const manual = mergePadInput(readFlightInput(input), readGamepadInput());
    const auto = autopilotInput(flight, { headingDeg: 68, altitudeFt: 8500, speedKt: 150 });
    stepFlight(flight, mergeInputs(manual, auto, autopilotOn), summary.aircraft, dt);
    updateEngineSound(flight);
    if (flight.stallWarning && Math.random() < dt * 0.8) stallWarningTone();
    if (flight.bingoFuel && !flight.bingoAnnounced) {
      flight.bingoAnnounced = true;
      bingoTone();
      announce('BINGO FUEL — cadangan 182 L tersentuh, putuskan sekarang!');
    }
    // Front menutup perlahan; jam merah bergerak nyata.
    campaign.frontMinutesLeft = Math.max(0, campaign.frontMinutesLeft - dt / 60);
    // Ring gate berikutnya tercapai tiap ~14 detik terbang lurus.
    ringTimer += dt;
    if (ringTimer > 14 && flight.ringIndex < flight.ringTotal) {
      ringTimer = 0;
      const bonus = passRing(flight);
      ringChime();
      announce('Ring gate bersih! +' + bonus + ' skor (' + flight.ringIndex + '/' + flight.ringTotal + ')');
    }
    if (flight.landed && !flight.announcedLanding) {
      flight.announcedLanding = true;
      touchdownThud(flight.landingFpm);
      announce('Mendarat ' + flight.landingFpm + ' fpm — skor landing '
        + flight.landingScore + '. Tekan Enter untuk sortie berikut.');
    }
    if (flight.crashed && !flight.announcedCrash) {
      flight.announcedCrash = true;
      announce('Pesawat rusak berat. Tekan R untuk mengulang sortie.');
    }
  }
  drawScene(nowMs);
  requestAnimationFrame(frame);
}

announce('SENJA RUNWAY AGUNG — sortie ' + campaign.sortieNumber
  + ': ' + currentSortie(campaign).name);
requestAnimationFrame(frame);
