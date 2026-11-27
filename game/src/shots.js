// Screenshot staging for GOBBLE DASH.
// Each ?shot= scene plays the real rules forward from a fresh world
// for a fixed number of steps, steered by a simple autopilot that
// jumps the tall hazards and slides under the hanging knife, so the
// frame is what a real run looks like and the same seed always gives
// the same frame. The end pilot is deliberately short-sighted, so it
// gets caught as a hurried player would.
import { EVENT_OVER, worldStep, worldTitleStep } from './world.js';
import { turkeyJump } from './turkey.js';
import { STEP } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './hud.js';

const START_SECONDS = 6;
const PLAY_SECONDS = 24;
const CHASE_SECONDS = 34;
const END_LIMIT_SECONDS = 600;

// The autopilot jumps when a hazard is about 0.18 s from the turkey's
// beak: early enough to be high when the hazard slides underneath, late
// enough to still be high when its far edge passes. A reckless pilot
// waits until 0.05 s, which is too late at full speed.
function autopilot(state, reckless, effectiveSpeed) {
  const nearest = state.obstacles.find((o) => o.x + o.w > 250 && o.x < 900);
  if (!nearest) return { jump: false, slide: false };
  if (nearest.kind === 'hang') {
    if (nearest.x < 480 && nearest.x > 200) return { jump: false, slide: true };
    return { jump: false, slide: false };
  }
  const timeToBeak = (nearest.x - 316) / Math.max(200, effectiveSpeed);
  if (timeToBeak < 0.18 && timeToBeak > -0.1) return { jump: true, slide: false };
  if (reckless && timeToBeak < 0.05) return { jump: true, slide: false };
  return { jump: false, slide: false };
}

function drive(world, seconds, reckless, sprint) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const state = world.state;
    if (state.over) break;
    const effectiveSpeed = state.speed + (sprint ? 95 : 0);
    const move = autopilot(state, reckless, effectiveSpeed);
    if (move.jump) turkeyJump(state.turkey);
    if (move.slide) {
      state.turkey.sliding = true;
      state.turkey.slideTime = 0.55;
    }
    const events = worldStep(world, STEP, sprint ? 1 : 0, move.slide);
    if (events & EVENT_OVER) break;
  }
}

// Stage the named scene and return the screen to draw over it.
export function stageShot(name, world) {
  if (name !== 'play' && name !== 'end' && name !== 'chase') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) worldTitleStep(world, STEP);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    drive(world, PLAY_SECONDS, false, true);
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'chase') {
    drive(world, CHASE_SECONDS, false, true);
    // Tighten the chase for the shot: the farmer crowds the turkey.
    world.state.farmer.gap = 74;
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  drive(world, END_LIMIT_SECONDS, true, false);
  const over = world.state.over;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
