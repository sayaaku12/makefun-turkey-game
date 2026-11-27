// The renderer: paints the farmyard at Thanksgiving dusk — sky, sun,
// clouds, hills, fences and trees scrolling at three depths — then the
// turkey, the farmer and the obstacles, then the HUD and the screens.
// The canvas is a fixed 1280×720 stage scaled to the window.
import { GROUND_Y, VIEW_H, VIEW_W } from './config.js';
import { drawTurkey } from './turkey.js';
import { drawFarmer } from './farmer.js';
import { drawHud, drawEnd, drawPaused, drawTitle, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './hud.js';
import { drawWorldObjects } from './world.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;

  function resize() {
    const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
    canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
    canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
  }
  window.addEventListener('resize', resize);
  resize();

  function drawBackground(state, screen) {
    const progress = Math.min(1, state.distanceM / 1000);
    // The sky deepens from orange dusk to forest dark as the run goes on.
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, mix('#7a4a8f', '#1d2f4a', progress));
    sky.addColorStop(0.55, mix('#e2703a', '#3a2f5e', progress));
    sky.addColorStop(1, mix('#f7b733', '#7a5a3a', progress));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y);

    // Low sun.
    ctx.fillStyle = '#ffdf8a';
    ctx.beginPath();
    ctx.arc(1020, 150, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 223, 138, 0.35)';
    ctx.beginPath();
    ctx.arc(1020, 150, 84, 0, Math.PI * 2);
    ctx.fill();

    // Clouds drifting slowly.
    ctx.fillStyle = 'rgba(255, 236, 200, 0.5)';
    for (let i = 0; i < 5; i += 1) {
      const cx = ((i * 317 - state.scroll * 0.12) % (VIEW_W + 260) + VIEW_W + 260) % (VIEW_W + 260) - 130;
      const cy = 70 + i * 26;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 62, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 34, cy + 6, 44, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Far hills.
    ctx.fillStyle = mix('#8a5a6e', '#2c4632', progress);
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW_W; x += 40) {
      ctx.lineTo(x, GROUND_Y - 70 - Math.sin((x + state.scroll * 0.3) * 0.006) * 34);
    }
    ctx.lineTo(VIEW_W, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    // Barn silhouette on the horizon.
    const barnX = VIEW_W - ((state.scroll * 0.3) % 1600) - 120;
    ctx.fillStyle = mix('#5e2a22', '#1e3324', progress);
    ctx.fillRect(barnX, GROUND_Y - 130, 150, 130);
    ctx.beginPath();
    ctx.moveTo(barnX - 12, GROUND_Y - 130);
    ctx.lineTo(barnX + 75, GROUND_Y - 178);
    ctx.lineTo(barnX + 162, GROUND_Y - 130);
    ctx.closePath();
    ctx.fill();

    // Near trees, scrolling faster.
    ctx.fillStyle = mix('#4a2e1a', '#223d24', progress);
    for (let i = 0; i < 7; i += 1) {
      const tx = ((i * 251 - state.scroll * 0.55) % (VIEW_W + 200) + VIEW_W + 200) % (VIEW_W + 200) - 100;
      ctx.fillRect(tx, GROUND_Y - 90, 14, 90);
      ctx.beginPath();
      ctx.arc(tx + 7, GROUND_Y - 110, 42, 0, Math.PI * 2);
      ctx.arc(tx - 26, GROUND_Y - 84, 28, 0, Math.PI * 2);
      ctx.arc(tx + 34, GROUND_Y - 84, 28, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ground: packed dirt with grass fringe.
    const ground = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
    ground.addColorStop(0, '#8a6a35');
    ground.addColorStop(1, '#5d421f');
    ctx.fillStyle = ground;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = mix('#7a9a3a', '#3f6b2e', progress);
    ctx.fillRect(0, GROUND_Y, VIEW_W, 12);

    // Fence: two long rails and posts whipping past.
    ctx.fillStyle = '#6b4a22';
    ctx.fillRect(0, GROUND_Y - 44, VIEW_W, 6);
    ctx.fillRect(0, GROUND_Y - 26, VIEW_W, 6);
    for (let x = -((state.scroll) % 160); x < VIEW_W; x += 160) {
      ctx.fillRect(x, GROUND_Y - 50, 10, 50);
    }

    // Speed lines of dust at the turkey's feet while running.
    if (screen === SCREEN_PLAY) {
      ctx.fillStyle = 'rgba(220, 190, 130, 0.35)';
      for (let i = 0; i < 6; i += 1) {
        const px = 180 - ((state.scroll * 2 + i * 47) % 160);
        const py = GROUND_Y + 18 + ((i * 29) % 70);
        ctx.beginPath();
        ctx.ellipse(px, py, 14, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // The forest gate: a dark arch that grows on the horizon near the goal.
    if (progress > 0.72) {
      const gateAlpha = Math.min(1, (progress - 0.72) / 0.28);
      ctx.globalAlpha = gateAlpha;
      ctx.fillStyle = '#1e3a1e';
      ctx.fillRect(1120, GROUND_Y - 190, 160, 190);
      ctx.fillStyle = '#0e2410';
      ctx.beginPath();
      ctx.arc(1200, GROUND_Y, 62, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#ffd76a';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('FOREST', 1200, GROUND_Y - 150);
      ctx.globalAlpha = 1;
    }
  }

  function mix(a, b, t) {
    const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
    const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
    const out = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
    return `rgb(${out[0]}, ${out[1]}, ${out[2]})`;
  }

  function draw(state, screen, best, muted) {
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    const view = { ...state, best };
    drawBackground(view, screen);
    drawWorldObjects(ctx, { state });
    drawFarmer(ctx, state.farmer, state.time);
    drawTurkey(ctx, state.turkey, state.invuln > 0, state.time);
    let buttons = null;
    if (screen === SCREEN_TITLE) buttons = drawTitle(ctx, best);
    else if (screen === SCREEN_PAUSED) drawPaused(ctx);
    else if (screen === SCREEN_OVER) buttons = drawEnd(ctx, state, best);
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(ctx, view, muted);
    return buttons;
  }

  return { draw, ctx };
}
