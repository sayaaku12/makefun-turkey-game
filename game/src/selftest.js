// Headless self-test for GOBBLE DASH (?selftest=1).
// Runs the real world rules with no rendering and no user gestures:
// title amble advances, a started run gains distance and score, the
// HUD values move, three forced hits end the run, and a reset starts
// clean again. Results print to the console and into the page.
import { createWorld, EVENT_HIT, EVENT_OVER, resetWorld, worldStep, worldTitleStep } from './world.js';
import { turkeyJump } from './turkey.js';
import { STEP } from './config.js';
import { stageShot } from './shots.js';

function check(results, name, ok, detail) {
  results.push({ name, ok: Boolean(ok), detail: detail ?? '' });
}

export function runSelfTest() {
  const results = [];
  const lines = [];
  try {
    const world = createWorld(1);
    check(results, 'world starts with 3 lives', world.state.lives === 3, `lives=${world.state.lives}`);
    check(results, 'world starts at 0 metres', world.state.distanceM === 0, `distance=${world.state.distanceM}`);
    check(results, 'world starts un-finished', world.state.over === false, '');

    worldTitleStep(world, STEP);
    check(results, 'title amble advances time', world.state.time > 0, `time=${world.state.time.toFixed(3)}`);
    check(results, 'title amble keeps turkey alive', world.state.lives === 3, '');

    // Play 20 seconds with a plain jump-every-hazard autopilot that sprints,
    // the way a real player holds Right to stay ahead of the farmer.
    let hits = 0;
    let over = false;
    for (let i = 0; i < 20 / STEP; i += 1) {
      const state = world.state;
      const near = state.obstacles.find((o) => o.x + o.w > 250 && o.x < 560);
      let jump = false;
      let slide = false;
      if (near) {
        const timeToBeak = (near.x - 316) / Math.max(200, state.speed + 95);
        if (near.kind === 'hang') slide = near.x < 480;
        else if (timeToBeak < 0.18 && timeToBeak > -0.1) jump = true;
      }
      if (jump) turkeyJump(state.turkey);
      if (slide) {
        state.turkey.sliding = true;
        state.turkey.slideTime = 0.55;
      }
      const events = worldStep(world, STEP, 1, slide);
      if (events & EVENT_HIT) hits += 1;
      if (events & EVENT_OVER) { over = true; break; }
    }
    check(results, 'run gains distance', world.state.distanceM > 50, `distance=${world.state.distanceM}m`);
    check(results, 'run gains score', world.state.score > 0, `score=${world.state.score}`);
    check(results, 'run spawns obstacles', world.state.obstacles.length > 0, `obstacles=${world.state.obstacles.length}`);
    check(results, 'run survived 20s or ended fairly', over === false || world.state.lives === 0, `hits=${hits} over=${over}`);

    // Force three hits: park the turkey inside a hazard three times.
    const hitWorld = createWorld(7);
    let hitEvents = 0;
    for (let round = 0; round < 3; round += 1) {
      hitWorld.state.invuln = 0;
      hitWorld.state.obstacles = [{ kind: 'hay', x: 260, y: 600 - 52, w: 104, h: 52, passed: false, swing: 0 }];
      const events = worldStep(hitWorld, STEP, 0, false);
      if (events & EVENT_HIT) hitEvents += 1;
      if (events & EVENT_OVER) break;
    }
    check(results, 'three forced hits end the run', hitWorld.state.over === true && hitWorld.state.lives === 0, `hits=${hitEvents} lives=${hitWorld.state.lives}`);
    check(results, 'end reason is caught', hitWorld.state.overReason === 'caught', `reason=${hitWorld.state.overReason}`);

    // Restart resets everything.
    resetWorld(hitWorld);
    check(results, 'restart restores 3 lives', hitWorld.state.lives === 3, `lives=${hitWorld.state.lives}`);
    check(results, 'restart resets distance', hitWorld.state.distanceM === 0, '');
    check(results, 'restart clears obstacles', hitWorld.state.obstacles.length === 0, '');

    // Staged shots behave: play runs, end ends.
    const playWorld = createWorld(1);
    const playShot = stageShot('play', playWorld);
    check(results, 'shot play stages a live run', playShot.screen === 'play' && playWorld.state.distanceM > 20, `screen=${playShot.screen} distance=${playWorld.state.distanceM}m`);
    const endWorld = createWorld(1);
    const endShot = stageShot('end', endWorld);
    check(results, 'shot end stages a finished run', endShot.screen === 'over' && endWorld.state.over === true, `screen=${endShot.screen} over=${endWorld.state.over}`);

    // Determinism: the same seed plays the same run.
    const a = createWorld(42);
    const b = createWorld(42);
    for (let i = 0; i < 600; i += 1) {
      worldStep(a, STEP, 0, false);
      worldStep(b, STEP, 0, false);
      if (a.state.over || b.state.over) break;
    }
    check(results, 'same seed gives same distance', a.state.distanceM === b.state.distanceM, `a=${a.state.distanceM} b=${b.state.distanceM}`);
    check(results, 'same seed gives same score', a.state.score === b.state.score, `a=${a.state.score} b=${b.state.score}`);
  } catch (error) {
    check(results, 'self-test ran without throwing', false, String(error && error.message ? error.message : error));
  }

  const passed = results.filter((r) => r.ok).length;
  const failed = results.filter((r) => !r.ok);
  lines.push(`GOBBLE DASH SELF-TEST: ${passed}/${results.length} passed`);
  for (const result of results) {
    lines.push(`${result.ok ? 'PASS' : 'FAIL'}  ${result.name}${result.detail ? `  (${result.detail})` : ''}`);
  }
  const text = lines.join('\n');
  const pre = document.createElement('pre');
  pre.id = 'selftest';
  pre.textContent = text;
  pre.style.cssText = 'position:fixed;left:8px;top:8px;z-index:9;background:#111;color:#7f7;'
    + 'font:14px monospace;padding:10px;white-space:pre-wrap;max-width:90vw';
  document.body.appendChild(pre);
  console.log(text);
  window.__selftest = { passed, total: results.length, failed: failed.map((f) => f.name) };
  window.__selftestDone = true;
  document.title = failed.length === 0 ? 'SELFTEST PASS' : 'SELFTEST FAIL';
}
