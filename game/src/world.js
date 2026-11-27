// The world: one run of GOBBLE DASH.
// Holds the turkey, the farmer, the obstacles and the corn, advances
// them in fixed steps, and reports what happened (hit, corn, over,
// escaped) so the main loop can play sounds and change screens.
import {
  BASE_SPEED, CORN_SCORE, ESCAPE_BONUS, GOAL_METRES, INVULN_SECONDS,
  MAX_SPEED, METRE_SCORE, SPEED_RAMP, START_LIVES, VIEW_W,
} from './config.js';
import { createRandom } from './rng.js';
import { createTurkey, stepTurkey, turkeyBox } from './turkey.js';
import { createFarmer, farmerCaught, farmerLunge, stepFarmer } from './farmer.js';
import { boxesOverlap, drawObstacle, KIND_CORN, obstacleBox, spawnCorn, spawnObstacle } from './obstacles.js';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_OVER = 4;
export const EVENT_ESCAPED = 8;

export function createWorld(seed) {
  const random = createRandom(seed);
  const state = {
    seed,
    turkey: createTurkey(),
    farmer: createFarmer(),
    obstacles: [],
    corns: [],
    distancePx: 0,
    distanceM: 0,
    score: 0,
    lives: START_LIVES,
    speed: BASE_SPEED,
    invuln: 0,
    over: false,
    escaped: false,
    overReason: '',
    time: 0,
    scroll: 0,
    nextSpawnX: VIEW_W + 240,
    cornStreak: 0,
    hits: 0,
  };
  return { state, random };
}

export function resetWorld(world) {
  const fresh = createWorld(world.state.seed);
  world.state = fresh.state;
  world.random = fresh.random;
}

function currentSpeed(state) {
  const ramp = 1 + Math.min(1.15, state.distanceM / GOAL_METRES) * SPEED_RAMP * 2.4;
  return Math.min(MAX_SPEED, BASE_SPEED * ramp);
}

function spawnAhead(world) {
  const state = world.state;
  const random = world.random;
  while (state.nextSpawnX < VIEW_W + 900) {
    const gap = random.range(300, 520);
    const x = state.nextSpawnX;
    state.obstacles.push(spawnObstacle(random, x, state.speed));
    if (random.chance(0.55)) {
      const height = random.pick([90, 150, 210]);
      state.corns.push(spawnCorn(random, x + random.range(-160, 160), height));
    }
    state.nextSpawnX = x + gap + random.range(120, 320);
  }
}

export function worldStep(world, dt, speedAdjust, wantSlide) {
  const state = world.state;
  if (state.over) return EVENT_NONE;
  let events = EVENT_NONE;
  state.time += dt;
  state.speed = currentSpeed(state);
  const effective = Math.max(190, state.speed + speedAdjust * 95);
  state.distancePx += effective * dt;
  state.distanceM = Math.floor(state.distancePx / 40);
  state.scroll += effective * dt;
  state.score = state.distanceM * METRE_SCORE + state.cornStreak * CORN_SCORE;

  stepTurkey(state.turkey, dt, effective, wantSlide);
  stepFarmer(state.farmer, dt, speedAdjust);

  if (state.invuln > 0) state.invuln = Math.max(0, state.invuln - dt);

  const move = effective * dt;
  // The spawn cursor scrolls left with the world, so new hazards keep
  // arriving at the right edge for the whole run, not just the first seconds.
  state.nextSpawnX -= move;
  const tBox = turkeyBox(state.turkey);

  for (const obstacle of state.obstacles) {
    obstacle.x -= move;
    if (!obstacle.passed && obstacle.x + obstacle.w < state.turkey.x) {
      obstacle.passed = true;
    }
    if (state.invuln <= 0 && boxesOverlap(tBox, obstacleBox(obstacle))) {
      state.lives -= 1;
      state.hits += 1;
      state.invuln = INVULN_SECONDS;
      farmerLunge(state.farmer);
      events |= EVENT_HIT;
      obstacle.x = -9999;
      if (state.lives <= 0) {
        state.over = true;
        state.overReason = 'caught';
        events |= EVENT_OVER;
        return events;
      }
    }
  }
  state.obstacles = state.obstacles.filter((o) => o.x > -220);

  for (const corn of state.corns) {
    corn.x -= move;
    if (boxesOverlap(tBox, { x: corn.x, y: corn.y, w: corn.w, h: corn.h })) {
      state.cornStreak += 1;
      state.farmer.gap = Math.min(360, state.farmer.gap + 26);
      events |= EVENT_CORN;
      corn.x = -9999;
    }
  }
  state.corns = state.corns.filter((c) => c.x > -120);
  spawnAhead(world);

  if (farmerCaught(state.farmer)) {
    state.over = true;
    state.overReason = 'caught';
    events |= EVENT_OVER;
    return events;
  }

  if (state.distanceM >= GOAL_METRES) {
    state.over = true;
    state.escaped = true;
    state.overReason = 'escaped';
    state.score += ESCAPE_BONUS;
    events |= EVENT_ESCAPED | EVENT_OVER;
    return events;
  }

  return events;
}

// A title-screen amble: the turkey jogs in place while the farmyard
// drifts past behind the title card. No farmer, no danger.
export function worldTitleStep(world, dt) {
  const state = world.state;
  state.time += dt;
  state.scroll += 90 * dt;
  stepTurkey(state.turkey, dt, 90, false);
  if (state.time > 2 && state.turkey.onGround && world.random.chance(dt * 0.5)) {
    state.turkey.vy = -520;
    state.turkey.onGround = false;
  }
}

export function drawWorldObjects(ctx, world) {
  for (const corn of world.state.corns) drawObstacle(ctx, corn, world.state.time);
  for (const obstacle of world.state.obstacles) drawObstacle(ctx, obstacle, world.state.time);
}
