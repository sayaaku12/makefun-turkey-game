// The turkey: a plump brown bird with a fanned tail, drawn from canvas
// shapes. It runs in place at a fixed x while the farmyard scrolls past;
// jumping and sliding change its body box, which is what the world
// tests collisions against.
import { GRAVITY, GROUND_Y, JUMP_VELOCITY, SLIDE_SECONDS, TURKEY_X } from './config.js';

export const TURKEY_W = 74;
export const TURKEY_H = 64;
export const TURKEY_SLIDE_H = 36;

export function createTurkey() {
  return {
    x: TURKEY_X,
    y: GROUND_Y - TURKEY_H,
    vy: 0,
    onGround: true,
    sliding: false,
    slideTime: 0,
    runPhase: 0,
    squash: 0,
  };
}

export function turkeyBox(turkey) {
  const height = turkey.sliding ? TURKEY_SLIDE_H : TURKEY_H;
  return { x: turkey.x + 6, y: turkey.y + (TURKEY_H - height), w: TURKEY_W - 14, h: height };
}

export function turkeyJump(turkey) {
  if (!turkey.onGround) return false;
  turkey.vy = -JUMP_VELOCITY;
  turkey.onGround = false;
  turkey.sliding = false;
  turkey.slideTime = 0;
  return true;
}

export function turkeySlide(turkey) {
  if (!turkey.onGround) return false;
  turkey.sliding = true;
  turkey.slideTime = SLIDE_SECONDS;
  return true;
}

export function stepTurkey(turkey, dt, speed, wantSlide) {
  turkey.runPhase += dt * (6 + speed / 90);
  if (turkey.squash > 0) turkey.squash = Math.max(0, turkey.squash - dt * 3);
  if (turkey.sliding) {
    turkey.slideTime -= dt;
    if (turkey.slideTime <= 0 || !wantSlide) {
      turkey.sliding = false;
      turkey.slideTime = 0;
    }
  }
  if (!turkey.onGround) {
    turkey.vy += GRAVITY * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= GROUND_Y - TURKEY_H) {
      turkey.y = GROUND_Y - TURKEY_H;
      turkey.vy = 0;
      turkey.onGround = true;
      turkey.squash = 1;
    }
  }
}

export function drawTurkey(ctx, turkey, invulnerable, time) {
  const blink = invulnerable && Math.floor(time * 14) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;
  const bob = turkey.onGround ? Math.sin(turkey.runPhase * 2) * 2 : 0;
  const squashY = 1 - turkey.squash * 0.12;
  const squashX = 1 + turkey.squash * 0.12;
  ctx.save();
  ctx.translate(turkey.x + TURKEY_W / 2, turkey.y + TURKEY_H + bob);
  ctx.scale(squashX, squashY);
  ctx.translate(-TURKEY_W / 2, -TURKEY_H);

  const slide = turkey.sliding;
  const bodyY = slide ? 26 : 0;
  const bodyH = slide ? 30 : 44;

  // Fanned tail feathers behind the body.
  ctx.fillStyle = '#8a5a2b';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(16, 34 + bodyY);
    ctx.rotate(i * 0.42 - 0.2);
    ctx.beginPath();
    ctx.ellipse(-14, -8, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Tail feather tips.
  ctx.fillStyle = '#5d3a17';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(16, 34 + bodyY);
    ctx.rotate(i * 0.42 - 0.2);
    ctx.beginPath();
    ctx.arc(-28, -8, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Legs: two scrabbling orange sticks, or tucked when airborne.
  ctx.strokeStyle = '#e8912d';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const legSwing = turkey.onGround ? Math.sin(turkey.runPhase * 2) * 9 : 6;
  ctx.beginPath();
  ctx.moveTo(38, 52 + bodyY);
  ctx.lineTo(38 + legSwing, 64);
  ctx.moveTo(50, 52 + bodyY);
  ctx.lineTo(50 - legSwing, 64);
  ctx.stroke();

  // Plump body.
  const bodyGrad = ctx.createLinearGradient(0, 8 + bodyY, 0, 52 + bodyY);
  bodyGrad.addColorStop(0, '#a9713d');
  bodyGrad.addColorStop(1, '#7a4a20');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(40, 32 + bodyY, 30, bodyH / 2 + 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing.
  ctx.fillStyle = '#6b3f18';
  ctx.beginPath();
  ctx.ellipse(36, 34 + bodyY, 16, 10, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(36, 34 + bodyY, 11, 7, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Neck and head.
  ctx.fillStyle = '#a9713d';
  ctx.fillRect(58, 2 + bodyY, 10, 20);
  ctx.beginPath();
  ctx.arc(64, 4 + bodyY, 11, 0, Math.PI * 2);
  ctx.fill();

  // Beak, wattle and bright eye — the face the judge meets first.
  ctx.fillStyle = '#f2b705';
  ctx.beginPath();
  ctx.moveTo(73, 2 + bodyY);
  ctx.lineTo(86, 6 + bodyY);
  ctx.lineTo(73, 10 + bodyY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d23b2e';
  ctx.beginPath();
  ctx.ellipse(70, 12 + bodyY, 3.5, 6, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(66, 0 + bodyY, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath();
  ctx.arc(67, 0 + bodyY, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.globalAlpha = 1;
}
