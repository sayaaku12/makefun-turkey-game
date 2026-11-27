// GOBBLE DASH — boot and the one loop.
// The game moves between four screens: title, play, paused and over.
// Input is read every frame, the world advances in fixed 1/60 s steps,
// and the renderer paints what is there. ?shot=start|play|chase|end
// (with &seed=N) stages that scene instead of running the loop and
// sets window.__shotReady for a screenshot. ?selftest=1 runs the
// headless checks in selftest.js instead of the game.
import { BEST_KEY, STEP } from './config.js';
import { createAudio } from './audio.js';
import { ACT_JUMP, ACT_MUTE, ACT_PAUSE, ACT_RESTART, ACT_SLIDE, ACT_START, createInput } from './input.js';
import { createWorld, EVENT_CORN, EVENT_ESCAPED, EVENT_HIT, EVENT_OVER, resetWorld, worldStep, worldTitleStep } from './world.js';
import { turkeyJump, turkeySlide } from './turkey.js';
import { createRenderer } from './render.js';
import { pointInRect, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './hud.js';
import { stageShot } from './shots.js';
import { runSelfTest } from './selftest.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

if (params.get('selftest') === '1') {
  runSelfTest();
} else {
  const canvas = document.getElementById('game');
  const status = document.getElementById('status');
  const world = createWorld(seed);
  const renderer = createRenderer(canvas);
  const audio = createAudio();

  function readBest() {
    try {
      return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
    } catch {
      return 0;
    }
  }

  function saveBest(value) {
    try {
      window.localStorage.setItem(BEST_KEY, String(value));
    } catch {
      // Storage can be off (private windows): the best score then lasts this visit only.
    }
  }

  function runShot(name) {
    const scene = stageShot(name, world);
    // In shot mode there is no stored best: hide the BEST line on the
    // title/play/chase frames, and let the end screen report this run.
    const best = scene.screen === SCREEN_OVER ? scene.best : 0;
    let painted = 0;
    function paint() {
      renderer.draw(world.state, scene.screen, best, false);
      painted += 1;
      if (painted < 2) requestAnimationFrame(paint);
      else window.__shotReady = true;
    }
    requestAnimationFrame(paint);
  }

  function runGame() {
    const input = createInput(canvas);
    let screen = SCREEN_TITLE;
    let best = readBest();
    let muted = false;
    let accumulator = 0;
    let last = performance.now();
    let buttons = null;

    function announce(message) {
      status.textContent = message;
    }

    function startGame() {
      resetWorld(world);
      accumulator = 0;
      screen = SCREEN_PLAY;
      audio.unlock();
      audio.gobble();
      announce('Playing. Three lives. Reach the forest gate.');
    }

    function endGame() {
      screen = SCREEN_OVER;
      if (world.state.score > best) {
        best = world.state.score;
        saveBest(best);
      }
      if (world.state.escaped) audio.escapeFanfare();
      else audio.caughtLament();
      announce(world.state.escaped
        ? `Escaped! Score ${world.state.score}. Best ${best}.`
        : `Caught. Score ${world.state.score}. Best ${best}.`);
    }

    function handleActions() {
      const actions = input.takeActions();
      const click = input.takeClick();
      if (actions & ACT_MUTE) {
        muted = audio.toggleMute();
        announce(muted ? 'Muted.' : 'Sound on.');
      }
      if (click) {
        if (screen === SCREEN_TITLE && buttons && pointInRect(click, buttons.start)) {
          startGame();
          return;
        }
        if (screen === SCREEN_OVER && buttons && pointInRect(click, buttons.restart)) {
          startGame();
          return;
        }
      }
      if (screen === SCREEN_TITLE && (actions & (ACT_START | ACT_JUMP))) startGame();
      else if (screen === SCREEN_OVER && (actions & (ACT_RESTART | ACT_START | ACT_JUMP))) startGame();
      else if (screen === SCREEN_PLAY && (actions & ACT_PAUSE)) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
      } else if (screen === SCREEN_PAUSED && (actions & (ACT_PAUSE | ACT_START))) {
        screen = SCREEN_PLAY;
        announce('Playing.');
      } else if (screen === SCREEN_PAUSED && (actions & ACT_RESTART)) {
        startGame();
      }
      if (screen === SCREEN_PLAY) {
        if (actions & ACT_JUMP) {
          if (turkeyJump(world.state.turkey)) audio.jump();
        }
        if (actions & ACT_SLIDE) {
          if (turkeySlide(world.state.turkey)) audio.slide();
        }
      }
    }

    function step() {
      if (screen === SCREEN_TITLE) {
        worldTitleStep(world, STEP);
        return;
      }
      if (screen !== SCREEN_PLAY) return;
      const events = worldStep(world, STEP, input.speedAdjust(), input.slidingHeld());
      if (events & EVENT_HIT) {
        audio.thud();
        announce(world.state.lives === 1 ? 'Hit. One life left. The farmer is close.' : `Hit. ${world.state.lives} lives left.`);
      }
      if (events & EVENT_CORN) audio.cornChime();
      if (events & EVENT_ESCAPED) announce('Escaped! Through the forest gate.');
      if (events & EVENT_OVER) endGame();
    }

    function frame(now) {
      requestAnimationFrame(frame);
      accumulator += Math.min((now - last) / 1000, MAX_FRAME);
      last = now;
      handleActions();
      if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
        while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
          step();
          accumulator -= STEP;
        }
      } else {
        accumulator = 0;
      }
      buttons = renderer.draw(world.state, screen, best, muted);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
      }
    });

    announce('Gobble Dash. Press Space or click Start to run from the farmer.');
    requestAnimationFrame(frame);
  }

  if (shot) runShot(shot);
  else runGame();
}
