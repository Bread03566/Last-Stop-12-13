import { story, moments } from './story.js';
import { createInitialState, applyChoice, getViewModel } from './engine.js';
import { createInterface } from './ui.js';
import { spaces } from './locations.js';
import { createSceneCamera, drawWorld } from './renderer.js';
import { createAudio } from './audio.js';
import { STEP_LENGTH } from './character.js';

const ui = createInterface(document.getElementById('app'));
const sceneCamera = createSceneCamera(ui.canvas);
const audio = createAudio();
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const keys = new Set();
const pointers = new Map();
const directions = new Map([['ArrowLeft', -1], ['a', -1], ['ArrowRight', 1], ['d', 1]]);
const TRAIN_CHIME = 2.25;
const TRAIN_OPEN = 2.8;
const SPEED = 126;
const BAKERY_STOP_X = 337;
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const phone = { kind: 'phone', message: moments.phone[0][1] };
const stationPhone = { ...phone, time: '12:13 AM', signal: 'No signal', status: 'Not sent', sent: false };
const streetPhone = { ...phone, time: '12:14 AM', signal: 'Signal restored', status: 'Sent ✓', sent: true };
const LOCK_PINS = [
  { start: 34, width: 32, speed: 62 },
  { start: 54, width: 24, speed: 84 },
  { start: 22, width: 19, speed: 104 },
];
const DAWN_WAVES = [
  { start: 30, width: 34, speed: 56 },
  { start: 48, width: 26, speed: 74 },
  { start: 26, width: 22, speed: 92 },
];
const RADIO_TARGET = 121.3;

let state, view, space, player, dialogue, nearby, visited;
let clock, sceneStart, trainStart, trainPhase, camera, lastFrame, pickupUntil, muted = false;
let viewport = 512;
let fallbackFullscreen = false;
let onDashboard = true;
let demoStarted = false;
let introActive = false;
let introBeatStart = 0;
let lockChallenge = null;
let radioChallenge = null;
const discoveredEndings = new Set();

new ResizeObserver(([entry]) => {
  const { width, height } = entry.contentRect;
  const scale = height > 0 ? Math.max(height / 220, 1) : 2;
  viewport = clamp(Math.round(width / scale), 294, 620);
}).observe(ui.stage);

function nativeFullscreenElement() {
  return document.fullscreenElement || document.webkitFullscreenElement || null;
}

function isFullscreen() {
  return nativeFullscreenElement() === ui.shell || fallbackFullscreen;
}

function syncFullscreen() {
  const active = isFullscreen();
  ui.shell.classList.toggle('is-fullscreen', active);
  ui.setFullscreen(active);
}

async function exitFullscreen() {
  if (!isFullscreen()) return;
  fallbackFullscreen = false;
  if (nativeFullscreenElement()) {
    try {
      if (document.exitFullscreen) await document.exitFullscreen();
      else if (document.webkitExitFullscreen) await document.webkitExitFullscreen();
    } catch {
      // Ignore and sync UI state below.
    }
  }
  syncFullscreen();
}

async function toggleFullscreen() {
  if (isFullscreen()) {
    await exitFullscreen();
    return;
  }

  const request = ui.shell.requestFullscreen || ui.shell.webkitRequestFullscreen;
  if (request) {
    try {
      await request.call(ui.shell);
      fallbackFullscreen = false;
      syncFullscreen();
      return;
    } catch {
      // Fall back to viewport-filling mode when native fullscreen is unavailable or blocked.
    }
  }
  fallbackFullscreen = true;
  syncFullscreen();
}

function openDashboard() {
  clearInput();
  closeLockChallenge(false);
  closeRadioChallenge(false);
  exitFullscreen();
  audio.reset();
  onDashboard = true;
  lastFrame = undefined;
  ui.showDashboard(demoStarted, discoveredEndings.size);
}

function openDemo() {
  audio.unlock();
  onDashboard = false;
  ui.showGame();
  if (!demoStarted) {
    demoStarted = true;
    startIntro();
    return;
  }
  lastFrame = undefined;
  if (introActive) {
    audio.enter((dialogue?.index ?? 0) < 2 ? 'office' : 'arrival');
    if (dialogue) renderDialogue();
    return;
  }
  audio.enter(state.sceneId);
  if (dialogue) {
    renderDialogue();
  } else if (view.ending && visited.ending) {
    ui.showEnding(moments.outcomes[view.ending], view.ending, discoveredEndings);
  } else {
    ui.heading.focus({ preventScroll: true });
  }
}

function caption(id, sound) {
  ui.setCaption(moments.captions[id]);
  if (sound) audio.cue(sound);
}

function clearInput() {
  keys.clear();
  pointers.clear();
}

function closeDialogue(complete = true) {
  const previous = dialogue;
  if (!previous) return;
  dialogue = null;
  ui.hideDialogue();
  ui.heading.focus({ preventScroll: true });
  if (complete) previous.done?.();
}

function voicePitch(speaker) {
  const lower = speaker.toLowerCase();
  if (lower.includes('whisper')) return 275;
  if (lower.includes('loudspeaker') || lower.includes('carriage')) return 320;
  if (lower.includes('angkas')) return 385;
  if (lower.includes('first shift') || lower.includes('attendant') || lower.includes('dawn')) return 510;
  if (lower.includes('phone') || lower.includes('log')) return 560;
  if (lower.includes('baker')) return 365;
  return 420;
}

function closeLockChallenge(refocus = true) {
  if (!lockChallenge) return;
  lockChallenge = null;
  ui.hideLockGame();
  if (refocus) ui.heading.focus({ preventScroll: true });
}

function openTimingChallenge(mode, choiceId) {
  clearInput();
  nearby = undefined;
  ui.showPrompt(null);
  const stages = mode === 'dawn' ? DAWN_WAVES : LOCK_PINS;
  const copy = mode === 'dawn'
    ? {
        eyebrow: 'SHELTER LAMP · HOLD YOUR GROUND',
        title: 'Resist the voice on Track 1',
        hint: 'Press E, Space, or Stay under lamp inside the warm zone to keep steady until sunrise.',
        actionLabel: 'Stay under lamp',
        startFeedback: 'Wave 1 of 3 — don’t answer the voice.',
        hitFeedback: (step) => `Steady! Wave ${step} of 3 — hold on.`,
        missFeedback: 'The voice pulls at you—wait for the warm lamp zone!',
        hitCue: 'lampPulse',
        missCue: 'whisper',
      }
    : {
        eyebrow: 'JAMMED STAFF LOCK',
        title: 'Turn the Staff key',
        hint: 'Press E, Space, or Turn key inside the glowing brass zone.',
        actionLabel: 'Turn key',
        startFeedback: 'Tumbler 1 of 3 — steady your hand.',
        hitFeedback: (step) => `Click! Tumbler ${step} of 3.`,
        missFeedback: 'Jammed! Wait for the glowing brass zone.',
        hitCue: 'lockHit',
        missCue: 'lockMiss',
      };
  lockChallenge = { mode, stages, copy, choiceId, pin: 0, pos: 10, dir: 1 };
  const cfg = stages[0];
  ui.showLockGame({
    ...copy,
    pin: 0,
    zoneStart: cfg.start,
    zoneWidth: cfg.width,
    feedback: copy.startFeedback,
  });
  ui.updateLockNeedle(lockChallenge.pos);
}

function updateLockChallenge(dt) {
  if (!lockChallenge) return;
  const cfg = lockChallenge.stages[lockChallenge.pin];
  const speed = motion.matches ? cfg.speed * 0.5 : cfg.speed;
  lockChallenge.pos += lockChallenge.dir * speed * dt;
  if (lockChallenge.pos >= 96) {
    lockChallenge.pos = 96;
    lockChallenge.dir = -1;
  } else if (lockChallenge.pos <= 4) {
    lockChallenge.pos = 4;
    lockChallenge.dir = 1;
  }
  ui.updateLockNeedle(lockChallenge.pos);
}

function attemptLockTurn() {
  if (!lockChallenge) return;
  const { stages, copy } = lockChallenge;
  const cfg = stages[lockChallenge.pin];
  const hit = lockChallenge.pos >= cfg.start - 2 && lockChallenge.pos <= cfg.start + cfg.width + 2;
  if (!hit) {
    audio.cue(copy.missCue);
    ui.setLockFeedback(copy.missFeedback, 'miss');
    return;
  }
  audio.cue(copy.hitCue);
  lockChallenge.pin += 1;
  if (lockChallenge.pin >= stages.length) {
    const id = lockChallenge.choiceId;
    closeLockChallenge(false);
    choose(id);
    return;
  }
  const next = stages[lockChallenge.pin];
  lockChallenge.pos = lockChallenge.pin % 2 ? 92 : 8;
  lockChallenge.dir = lockChallenge.pin % 2 ? -1 : 1;
  const msg = copy.hitFeedback(lockChallenge.pin + 1);
  ui.showLockGame({
    ...copy,
    pin: lockChallenge.pin,
    zoneStart: next.start,
    zoneWidth: next.width,
    feedback: msg,
  });
  ui.setLockFeedback(msg, 'hit');
  ui.updateLockNeedle(lockChallenge.pos);
}

function radioStrength(freq) {
  const diff = Math.abs(freq - RADIO_TARGET);
  return clamp(1 - diff / 2.6, 0.08, 1);
}

function closeRadioChallenge(refocus = true) {
  if (!radioChallenge) return;
  radioChallenge = null;
  ui.hideRadioGame();
  if (refocus) ui.heading.focus({ preventScroll: true });
}

function openRadioChallenge() {
  clearInput();
  nearby = undefined;
  ui.showPrompt(null);
  radioChallenge = { freq: 118.9 };
  ui.showRadioGame(radioChallenge.freq, radioStrength(radioChallenge.freq), 'Heavy static… scan for a clear voice.');
}

function stepRadio(delta) {
  if (!radioChallenge) return;
  radioChallenge.freq = Math.round(clamp(radioChallenge.freq + delta, 118.1, 123.7) * 10) / 10;
  const strength = radioStrength(radioChallenge.freq);
  audio.cue('radioTune');
  const feedback = strength >= 0.92
    ? 'Signal locked! A frantic voice is coming through—press Tune in!'
    : strength >= 0.65
      ? 'Getting closer… a voice is breaking through the static.'
      : 'Mostly rain static… keep scanning.';
  ui.updateRadioGame(radioChallenge.freq, strength, feedback);
}

function confirmRadioTune() {
  if (!radioChallenge) return;
  const strength = radioStrength(radioChallenge.freq);
  if (strength < 0.92) {
    audio.cue('lockMiss');
    ui.updateRadioGame(radioChallenge.freq, strength, 'Too much static! Keep tuning until the signal bar fills.');
    return;
  }
  audio.cue('reply');
  visited.radioTuned = true;
  closeRadioChallenge(false);
  speak(moments.radioFound);
}

function isTyping() {
  if (!dialogue) return false;
  const fullText = dialogue.pages[dialogue.index]?.[1] ?? '';
  return (dialogue.typed ?? fullText.length) < fullText.length;
}

function finishTyping() {
  if (!dialogue) return;
  const fullText = dialogue.pages[dialogue.index]?.[1] ?? '';
  dialogue.typed = fullText.length;
  dialogue.typeWait = 0;
  ui.setDialogueLine(fullText, false);
}

function updateTypewriter(dt) {
  if (!dialogue) return;
  const [speaker, fullText] = dialogue.pages[dialogue.index];
  if (dialogue.typed >= fullText.length) return;
  if (motion.matches) {
    finishTyping();
    return;
  }
  dialogue.typeWait -= dt;
  let changed = false;
  while (dialogue.typeWait <= 0 && dialogue.typed < fullText.length) {
    const ch = fullText[dialogue.typed];
    dialogue.typed++;
    changed = true;
    if (/\S/.test(ch)) {
      dialogue.blipCount = (dialogue.blipCount || 0) + 1;
      if (dialogue.blipCount % 2 === 1) {
        audio.blip(voicePitch(speaker) + ((dialogue.blipCount % 3) - 1) * 18);
      }
    }
    dialogue.typeWait += /[.!?—]/.test(ch) ? 0.085 : ch === ',' ? 0.05 : ch === ' ' ? 0.016 : 0.025;
  }
  if (changed) {
    ui.setDialogueLine(fullText.slice(0, dialogue.typed), dialogue.typed < fullText.length);
  }
}

function advanceDialogue() {
  if (!dialogue || dialogue.choice) return;
  if (isTyping()) {
    finishTyping();
    return;
  }
  if (++dialogue.index < dialogue.pages.length) renderDialogue();
  else closeDialogue();
}

function syncDialogueAnchor() {
  const actor = dialogue?.pages[dialogue.index]?.[2];
  ui.setSpeakerAnchor(actor ? sceneCamera.speakerAnchor(actor) : null);
}

function renderDialogue() {
  const active = dialogue;
  const index = active.index;
  const page = active.pages[index];
  const fullText = page[1];
  const stillCurrent = (run) => () => {
    if (dialogue === active && active.index === index) run();
  };
  const final = active.index === active.pages.length - 1;
  const buttons = active.choice
    ? [
        { label: active.choice.label, run: stillCurrent(() => {
          closeDialogue(false);
          if (active.choice.id === 'wait_until_dawn') {
            openTimingChallenge('dawn', active.choice.id);
          } else {
            choose(active.choice.id);
          }
        }), primary: true },
        { label: 'Cancel', run: stillCurrent(() => closeDialogue(false)) },
      ]
    : [
        { label: final ? (active.finalLabel ?? 'Close') : 'Continue', run: stillCurrent(advanceDialogue), primary: true },
        ...(!final && active.dismissible ? [{ label: active.dismissLabel ?? 'Dismiss', run: stillCurrent(closeDialogue) }] : []),
      ];
  if (active.played !== active.index) {
    active.onPage?.(active.index);
    active.played = active.index;
    active.pageAt = clock;
    active.typed = motion.matches ? fullText.length : 0;
    active.typeWait = 0;
    active.blipCount = 0;
  }
  ui.showDialogue(page, buttons, {
    inspection: active.inspections?.[index] ?? active.inspection,
    index,
    total: active.pages.length,
    visibleText: fullText.slice(0, active.typed ?? fullText.length),
  });
  syncDialogueAnchor();
}

function speak(pages, options = {}) {
  clearInput();
  nearby = undefined;
  ui.showPrompt(null);
  dialogue = { pages, index: 0, dismissible: true, ...options };
  renderDialogue();
}

function enterScene(previous) {
  closeDialogue(false);
  closeLockChallenge(false);
  closeRadioChallenge(false);
  clearInput();
  view = getViewModel(story, state);
  space = spaces[state.sceneId];
  player.x = space.spawn?.[previous] ?? space.start;
  player.facing = previous === 'staff_exit' && state.sceneId === 'office' ? -1 : player.facing;
  if (view.ending === 'escape') {
    player.facing = 1;
    if (motion.matches) player.x = BAKERY_STOP_X;
  }
  player.pose = state.sceneId === 'arrival' && !visited.stood ? 'seated' : 'idle';
  player.poseAt = clock;
  player.moving = false;
  player.walk = 0;
  player.gaitWeight = 0;
  nearby = undefined;
  ui.showPrompt(null);
  sceneStart = clock;
  pickupUntil = undefined;
  visited.crossing = false;
  camera = cameraTarget();
  audio.enter(state.sceneId);
  ui.showScene(view, space.name);

  switch (state.sceneId) {
    case 'arrival':
      if (!visited.stood) ui.setCaption(moments.opening);
      else caption('rain');
      break;
    case 'office':
      caption('office');
      break;
    case 'staff_exit':
      caption('corridor');
      break;
    case 'platform':
      if (trainStart === null) {
        trainStart = clock;
        caption('rail', 'rail');
      } else if (clock - trainStart >= TRAIN_OPEN) caption('doors');
      else caption('rail', 'rail');
      break;
    case 'carriage':
      caption('threshold');
      if (visited.threshold) {
        speak(moments.thresholdAgain);
      } else {
        visited.threshold = true;
        speak(moments.threshold, { dismissible: false });
      }
      break;
    case 'ending_escape':
      caption('escape', 'latch');
      break;
    case 'ending_unknown':
      caption('depart', 'depart');
      break;
    case 'ending_rescue':
      caption('dawn');
      break;
  }
}

function choose(choiceId) {
  const next = applyChoice(story, state, choiceId);
  if (next === state) {
    const choice = view.choices.find(({ id }) => id === choiceId);
    if (choice?.blockedReason) {
      audio.cue('latch');
      speak([['Staff door · Locked', choice.blockedReason]]);
    }
    return;
  }
  const previous = state.sceneId;
  const acquired = next.inventory.find(item => !state.inventory.includes(item));
  state = next;
  enterScene(previous);
  if (acquired) {
    ui.showPickup(story.items[acquired]);
    pickupUntil = clock + 3;
    audio.cue('reply');
  }
}

function labelFor(target) {
  if (target.id === 'bench' && !visited.stood) return 'Stand up';
  if (target.id === 'radio' && visited.radioTuned) return 'Check desk radio';
  if (target.id === 'drawer' && state.inventory.length) return 'Check STAFF KEY drawer';
  if (target.id === 'lock' && state.inventory.length) return 'Unlock staff door';
  if (target.id === 'carriage' && clock - trainStart < TRAIN_OPEN) return 'Watch the train arrive';
  return target.label;
}

function speakOnce(key, first, repeat, options = {}) {
  const pages = visited[key] ? repeat : first;
  visited[key] = true;
  speak(pages, options);
}

function interact() {
  if (dialogue) {
    advanceDialogue();
    return;
  }
  if (!nearby || view.ending) return;
  player.pose = 'interact';
  player.poseAt = clock;
  const choice = view.choices.find(({ id }) => id === nearby.choice);
  switch (nearby.id) {
    case 'bench':
      if (!visited.stood) {
        visited.stood = true;
        player.pose = 'rise';
      } else {
        const alreadyChecked = visited.checked;
        visited.checked = true;
        visited.phoneX ??= player.x;
        audio.cue('phone');
        speak(alreadyChecked ? moments.phoneAgain : moments.phone, {
          inspection: stationPhone,
          done: () => caption('rain'),
        });
      }
      break;
    case 'grille': speakOnce('grille', moments.grille, moments.grilleAgain); break;
    case 'tickets': speakOnce('tickets', moments.tickets, moments.ticketsAgain); break;
    case 'cabinet': speakOnce('cabinet', moments.cabinet, moments.cabinetAgain); break;
    case 'radio':
      if (visited.radioTuned) speak(moments.radioAgain);
      else openRadioChallenge();
      break;
    case 'lockers': speakOnce('lockers', moments.lockers, moments.lockersAgain); break;
    case 'signboard': speakOnce('signboard', moments.signboard, moments.signboardAgain); break;
    case 'log': speakOnce('log', moments.log, moments.logAgain, { inspection: { kind: 'log' } }); break;
    case 'drawer':
      audio.cue('latch');
      speak(state.inventory.length ? moments.drawerEmpty : moments.drawer, {
        done: () => {
          if (state.inventory.includes('staff_key')) return;
          const granted = applyChoice(story, state, choice.id);
          if (granted === state) return;
          const acquired = granted.inventory.find(item => !state.inventory.includes(item));
          // Stay in the office after picking up the key so the player walks to a door instead of teleporting.
          state = applyChoice(story, granted, 'return_office');
          view = getViewModel(story, state);
          ui.setInventory(view.inventoryLabels);
          if (acquired) {
            ui.showPickup(story.items[acquired]);
            pickupUntil = clock + 3;
            audio.cue('reply');
          }
        },
      });
      break;
    case 'corridor':
      if (state.sceneId === 'office' && !state.inventory.includes('staff_key')) {
        speakOnce(
          'corridorBlocked',
          [['Service passage', 'Locked ahead. Grab the Staff key from the desk drawer first.']],
          [['You', 'Still need the key from the desk.', 'traveler']],
        );
        break;
      }
      choose(choice.id);
      break;
    case 'carriage':
      if (clock - trainStart >= TRAIN_OPEN) choose(choice.id);
      break;
    case 'board':
      audio.cue('warning');
      speak(moments.board, { choice });
      break;
    case 'shelter':
      speak(moments.shelter, { choice });
      break;
    case 'lock':
      if (state.inventory.includes('staff_key')) {
        openTimingChallenge('lock', choice.id);
        break;
      }
      choose(choice.id);
      break;
    default: choose(choice.id);
  }
}

function resetSession() {
  audio.reset();
  state = createInitialState(story);
  visited = {};
  trainStart = null;
  trainPhase = 0;
  clock = 0;
  lastFrame = undefined;
  player = { facing: 1 };
}

function startIntro() {
  resetSession();
  introActive = true;
  introBeatStart = 0;
  speak(moments.intro, {
    dismissLabel: 'Skip intro',
    finalLabel: 'Begin',
    onPage(index) {
      introBeatStart = clock;
      ui.showIntroBeat(index);
      if (index === 0) {
        audio.enter('office');
        caption('introOffice');
      } else if (index === 2) {
        audio.enter('arrival');
        caption('introRush');
      }
    },
    done() {
      introActive = false;
      enterScene();
    },
  });
}

function restart() {
  introActive = false;
  resetSession();
  enterScene();
}

function directionHeld() {
  let direction = 0;
  for (const key of keys) direction = directions.get(key);
  for (const value of pointers.values()) direction = value;
  return direction;
}

function cameraTarget() {
  const visible = Math.min(viewport, space.width);
  return clamp(player.x - visible / 2, 0, space.width - visible);
}

function updatePlayer(dt) {
  const direction = dialogue || lockChallenge || radioChallenge || view.ending || !visited.stood ? 0 : directionHeld();
  const before = player.x;
  const phoneInReach = state.sceneId === 'arrival' && !visited.checked;
  const min = phoneInReach ? space.start - 15 : space.min ?? 24;
  const max = phoneInReach ? space.start + 15 : space.max ?? space.width - 24;
  if (direction) {
    if (direction !== player.facing) {
      // Mirror the stride phase so a planted shoe stays under the same side of the body.
      const stride = 2 * STEP_LENGTH;
      player.walk = (stride + STEP_LENGTH - player.walk % stride) % stride;
      player.pose = 'turn';
      player.poseAt = clock;
    }
    player.facing = direction;
    player.x = clamp(player.x + direction * SPEED * dt, min, max);
  }
  if (view.ending === 'escape' && player.x < BAKERY_STOP_X) {
    player.x = Math.min(BAKERY_STOP_X, player.x + 48 * dt);
  }
  const distance = Math.abs(player.x - before);
  player.moving = distance > 0;
  player.gaitWeight = player.moving
    ? Math.min(1, player.gaitWeight + dt / 0.09)
    : Math.max(0, player.gaitWeight - dt / 0.14);
  if (player.moving) {
    const previous = player.walk;
    player.walk += distance;
    if (Math.floor(previous / STEP_LENGTH) < Math.floor(player.walk / STEP_LENGTH)) audio.step();
  }
  if (player.pose !== 'seated' && clock - player.poseAt > (player.pose === 'rise' ? 0.42 : 0.24)) {
    player.pose = 'idle';
  }
}

function updateCues() {
  if (state.sceneId === 'arrival' && !dialogue && visited.checked && !visited.broadcast &&
      Math.abs(player.x - visited.phoneX) >= 24) {
    visited.broadcast = true;
    speak(moments.broadcast, {
      dismissible: false,
      onPage(index) {
        if (index === 0) audio.cue('pa');
        if (index === 1) audio.cue('warning');
      },
    });
  }
  if (state.sceneId === 'staff_exit' && clock - sceneStart > 0.6 && !visited.crossing) {
    visited.crossing = true;
    caption('crossing', 'crossing');
  }
  if (state.sceneId === 'platform') {
    const age = clock - trainStart;
    if (age >= TRAIN_CHIME && trainPhase < 2) {
      trainPhase = 2;
      caption('doors', 'doors');
    } else if (age >= 1.4 && trainPhase < 1) {
      trainPhase = 1;
      audio.cue('brakes');
    }
    const nearTrain = age >= TRAIN_OPEN ? clamp(1 - Math.abs(player.x - 420) / 126, 0, 1) : 0;
    if (nearTrain > 0.25 && age >= TRAIN_OPEN + 0.85 && !visited.humming) {
      visited.humming = true;
      caption('humming');
    }
    audio.proximity(nearTrain);
  }
  if (view.ending && !visited.ending && clock - sceneStart > (motion.matches ? 0.25 : 1.65)) {
    visited.ending = true;
    discoveredEndings.add(view.ending);
    speak(moments.endings[view.ending], {
      dismissible: false,
      inspections: view.ending === 'escape' ? { 1: streetPhone }
        : view.ending === 'unknown' ? { 5: stationPhone } : undefined,
      done: () => ui.showEnding(moments.outcomes[view.ending], view.ending, discoveredEndings),
      onPage(index) {
        if (view.ending === 'escape') {
          if (index === 1) audio.cue('reply');
          if (index === 2) audio.cue('angkasArrive');
          if (index === 3) audio.cue('pa');
          if (index === 4) audio.cue('angkasRide');
        } else if (view.ending === 'unknown') {
          if (index === 0) audio.cue('aura');
          if (index === 3) audio.cue('whisper');
          if (index === 4) audio.cue('flash');
        } else if (view.ending === 'rescue') {
          if (index === 0) audio.cue('depart');
          if (index === 7) audio.cue('reply');
        }
      },
    });
  }
  if (pickupUntil !== undefined && clock >= pickupUntil) {
    pickupUntil = undefined;
    ui.hidePickup();
  }
}

function updatePrompt() {
  nearby = undefined;
  let distance = 34;
  if (!dialogue && !lockChallenge && !radioChallenge) {
    for (const target of space.objects) {
      const gap = Math.abs(player.x - target.x);
      if (gap > distance) continue;
      nearby = target;
      distance = gap;
    }
  }
  ui.showPrompt(nearby, nearby && labelFor(nearby), nearby && sceneCamera.screenPercent(nearby.x));
}

function frame(now) {
  if (onDashboard) {
    lastFrame = undefined;
    requestAnimationFrame(frame);
    return;
  }
  const dt = lastFrame === undefined ? 0 : Math.min((now - lastFrame) / 1000, 0.05);
  clock += dt;
  lastFrame = now;
  updateTypewriter(dt);
  updateLockChallenge(dt);
  if (introActive) {
    sceneCamera.draw({
      sceneId: 'intro',
      introPage: dialogue?.index ?? 0,
      time: clock - introBeatStart,
      clock,
      reduced: motion.matches,
    }, 512);
    syncDialogueAnchor();
    requestAnimationFrame(frame);
    return;
  }
  updatePlayer(dt);
  updateCues();
  const target = cameraTarget();
  camera = motion.matches ? target : camera + (target - camera) * (1 - Math.exp(-16 * dt));
  if (Math.abs(camera - target) < 0.5) camera = target;
  const visible = Math.min(viewport, space.width);
  sceneCamera.draw({
    sceneId: state.sceneId, width: space.width, x: player.x, camera, facing: player.facing,
    walk: player.walk, moving: player.moving, gaitWeight: player.gaitWeight,
    pose: player.pose, poseAge: clock - player.poseAt,
    time: clock - sceneStart, clock, reduced: motion.matches,
    train: trainStart === null ? -1 : clock - trainStart,
    objects: space.objects, hasKey: state.inventory.includes('staff_key'),
    dialogueIndex: dialogue ? dialogue.index : -1,
    dialogueAge: dialogue ? Math.max(0, clock - (dialogue.pageAt ?? clock)) : 0,
    endingDone: Boolean(view.ending && visited.ending && !dialogue),
  }, visible);
  syncDialogueAnchor();
  updatePrompt();
  requestAnimationFrame(frame);
}

window.addEventListener('keydown', event => {
  if (onDashboard) return;
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (directions.has(key) || key === 'e' || key === 'Enter' || key === ' ') audio.unlock();
  if (lockChallenge) {
    if (key === 'e' || key === ' ') {
      event.preventDefault();
      if (!event.repeat) attemptLockTurn();
    } else if (key === 'Escape') {
      event.preventDefault();
      closeLockChallenge(true);
    }
    return;
  }
  if (radioChallenge) {
    if (key === 'ArrowLeft' || key === 'a') {
      event.preventDefault();
      stepRadio(-0.4);
    } else if (key === 'ArrowRight' || key === 'd') {
      event.preventDefault();
      stepRadio(0.4);
    } else if (key === 'e' || key === ' ') {
      event.preventDefault();
      if (!event.repeat) confirmRadioTune();
    } else if (key === 'Escape') {
      event.preventDefault();
      closeRadioChallenge(true);
    }
    return;
  }
  if (directions.has(key) && !dialogue && !view.ending) {
    event.preventDefault();
    keys.add(key);
  } else if (key === 'e') {
    event.preventDefault();
    if (!event.repeat) interact();
  } else if (key === 'Escape' && dialogue && (dialogue.choice || dialogue.dismissible)) {
    event.preventDefault();
    closeDialogue(!dialogue.choice);
  } else if (key === 'Escape' && !dialogue && fallbackFullscreen) {
    event.preventDefault();
    fallbackFullscreen = false;
    syncFullscreen();
  }
});
window.addEventListener('keyup', event => keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key));
window.addEventListener('blur', clearInput);
document.addEventListener('visibilitychange', clearInput);
ui.stage.addEventListener('pointerdown', () => audio.unlock());

for (const button of ui.directions) {
  button.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    audio.unlock();
    if (dialogue) return;
    button.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, button.dataset.move === 'left' ? -1 : 1);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(type, event => pointers.delete(event.pointerId));
  }
  // Native keyboard/assistive activation moves one step. Holding a physical
  // direction key or touch button walks continuously.
  button.addEventListener('click', event => {
    if (event.detail !== 0 || dialogue || view.ending || !visited.stood) return;
    audio.unlock();
    const key = button.dataset.move === 'left' ? 'a' : 'd';
    keys.add(key);
    updatePlayer(16 / SPEED);
    keys.delete(key);
    updateCues();
    updatePrompt();
  });
}

ui.prompt.addEventListener('click', () => { audio.unlock(); interact(); });
ui.interact.addEventListener('click', () => { audio.unlock(); interact(); });
ui.dialogueLine.addEventListener('click', () => {
  if (isTyping()) finishTyping();
});
ui.lockTurn.addEventListener('click', () => {
  audio.unlock();
  attemptLockTurn();
});
ui.lockCancel.addEventListener('click', () => closeLockChallenge(true));
ui.radioDown.addEventListener('click', () => { audio.unlock(); stepRadio(-0.4); });
ui.radioUp.addEventListener('click', () => { audio.unlock(); stepRadio(0.4); });
ui.radioLock.addEventListener('click', () => { audio.unlock(); confirmRadioTune(); });
ui.radioCancel.addEventListener('click', () => closeRadioChallenge(true));
ui.playDemo.addEventListener('click', openDemo);
for (const button of [ui.dashboardButton, ui.endingDashboard]) {
  button.addEventListener('click', openDashboard);
}
ui.fullscreen.addEventListener('click', () => {
  audio.unlock();
  toggleFullscreen();
});
document.addEventListener('fullscreenchange', syncFullscreen);
document.addEventListener('webkitfullscreenchange', syncFullscreen);
ui.mute.addEventListener('click', () => {
  muted = !muted;
  audio.setMuted(muted);
  audio.unlock();
  ui.setMute(muted);
});
for (const button of [ui.restart, ui.playAgain]) {
  button.addEventListener('click', () => { audio.unlock(); restart(); });
}

drawWorld(ui.storyStill, {
  sceneId: 'platform', width: spaces.platform.width, camera: 185, x: 374,
  facing: 1, pose: 'idle', poseAge: 1, moving: false, walk: 0,
  clock: 3, time: 3, train: 4, reduced: true, objects: spaces.platform.objects,
});
ui.showDashboard(false);
requestAnimationFrame(frame);
