// Obstacles and corn: the things the turkey must clear, duck, or eat.
// Four hazards, each with its own answer — jump the oven, jump the
// knife block, jump the hay bale, slide under the hanging knife — plus
// corn cobs that pay points and push the farmer back a step.
import { GROUND_Y, VIEW_W } from './config.js';

export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_HAY = 'hay';
export const KIND_HANG = 'hang';
export const KIND_CORN = 'corn';

const SIZES = {
  [KIND_OVEN]: { w: 96, h: 118 },
  [KIND_KNIFE]: { w: 78, h: 74 },
  [KIND_HAY]: { w: 104, h: 52 },
  [KIND_HANG]: { w: 46, h: 120 },
  [KIND_CORN]: { w: 44, h: 52 },
};

export function spawnObstacle(random, x, speed) {
  const roll = random.next();
  let kind = KIND_HAY;
  if (roll < 0.3) kind = KIND_OVEN;
  else if (roll < 0.55) kind = KIND_KNIFE;
  else if (roll < 0.75) kind = KIND_HANG;
  const size = SIZES[kind];
  const obstacle = { kind, x, y: GROUND_Y - size.h, w: size.w, h: size.h, passed: false, swing: random.range(0, Math.PI * 2) };
  if (kind === KIND_HANG) {
    // The hanging knife dangles from a branch: its blade hangs low,
    // so the turkey slides under it instead of jumping.
    obstacle.y = GROUND_Y - 190;
    obstacle.h = 120;
  }
  return obstacle;
}

export function spawnCorn(random, x, height) {
  return { kind: KIND_CORN, x, y: GROUND_Y - height, w: 44, h: 52, passed: false, bob: random.range(0, Math.PI * 2) };
}

export function obstacleBox(obstacle) {
  if (obstacle.kind === KIND_HANG) {
    // Only the blade at the bottom of the swing can hurt the turkey.
    return { x: obstacle.x + 10, y: obstacle.y + 74, w: 26, h: 46 };
  }
  if (obstacle.kind === KIND_OVEN) return { x: obstacle.x + 6, y: obstacle.y + 8, w: obstacle.w - 12, h: obstacle.h - 8 };
  if (obstacle.kind === KIND_KNIFE) return { x: obstacle.x + 8, y: obstacle.y + 14, w: obstacle.w - 16, h: obstacle.h - 14 };
  return { x: obstacle.x + 4, y: obstacle.y + 4, w: obstacle.w - 8, h: obstacle.h - 4 };
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function drawObstacle(ctx, obstacle, time) {
  const { x, y, w, h } = obstacle;
  if (obstacle.kind === KIND_OVEN) {
    // The oven: the dinner the turkey is running from, door and all.
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, '#5a5f6b');
    grad.addColorStop(1, '#2e323c');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#3a3f4a';
    ctx.fillRect(x - 6, y - 16, 26, 16);
    ctx.fillStyle = '#1c1e24';
    ctx.fillRect(x + 14, y + 34, w - 28, 52);
    ctx.fillStyle = '#ff9d2e';
    ctx.fillRect(x + 20, y + 40, w - 40, 8);
    ctx.fillStyle = '#ff5a1f';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 62, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8e8e8';
    ctx.fillRect(x + 12, y + 96, w - 24, 6);
    ctx.fillStyle = '#c8c8c8';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('OVEN', x + w / 2, y + 16);
    ctx.fillStyle = '#ffcf5a';
    ctx.beginPath();
    ctx.arc(x + 18, y + 30, 3, 0, Math.PI * 2);
    ctx.arc(x + w - 18, y + 30, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (obstacle.kind === KIND_KNIFE) {
    // A carving knife stabbed blade-up into a chopping block.
    ctx.fillStyle = '#7a4a20';
    ctx.fillRect(x + 6, y + h - 22, w - 12, 22);
    ctx.fillStyle = '#c9a35a';
    ctx.fillRect(x, y + h - 28, w, 8);
    const sway = Math.sin(time * 2 + obstacle.swing) * 2;
    ctx.save();
    ctx.translate(x + w / 2, y + h - 26);
    ctx.rotate(sway * 0.02);
    ctx.fillStyle = '#dfe6ee';
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(14, 0);
    ctx.lineTo(4, -52);
    ctx.lineTo(-6, -52);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a3a17';
    ctx.fillRect(-7, -66, 14, 16);
    ctx.restore();
    ctx.fillStyle = '#ff5a1f';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', x + w / 2, y - 8);
  } else if (obstacle.kind === KIND_HAY) {
    // A hay bale, low and wide: an easy hop, a hard landing if mistimed.
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a67c1e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2 - 10, h / 2 - 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2 - 22, h / 2 - 16, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (obstacle.kind === KIND_HANG) {
    // A carving knife hanging from a branch on a rope, swinging low.
    const swing = Math.sin(time * 1.8 + obstacle.swing) * 10;
    ctx.strokeStyle = '#8a6d3f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x + w / 2 + swing, y + 78);
    ctx.stroke();
    ctx.fillStyle = '#2e323c';
    ctx.fillRect(x + w / 2 + swing - 4, y - 8, 30, 8);
    ctx.fillStyle = '#dfe6ee';
    ctx.save();
    ctx.translate(x + w / 2 + swing, y + 78);
    ctx.rotate(0.12);
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(6, 0);
    ctx.lineTo(0, 42);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#ff5a1f';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('DUCK!', x + w / 2, y + 132);
  } else if (obstacle.kind === KIND_CORN) {
    // A golden corn cob, bobbing for the taking.
    const bob = Math.sin(time * 3 + obstacle.bob) * 5;
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2 + bob);
    ctx.fillStyle = '#f2c230';
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 20, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a41e';
    for (let row = -1; row <= 1; row += 1) {
      ctx.fillRect(-9, row * 10 - 2, 18, 3);
    }
    ctx.fillStyle = '#4e9b2e';
    ctx.beginPath();
    ctx.ellipse(-12, -8, 8, 5, -0.6, 0, Math.PI * 2);
    ctx.ellipse(12, -8, 8, 5, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
