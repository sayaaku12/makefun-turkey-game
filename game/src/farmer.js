// The farmer: the chase itself. He runs in from the left edge and the
// gap between him and the turkey is the run's real health bar — slow
// down and he gains, speed up and he falls behind, take a hit and he
// lunges closer. When the gap closes, dinner is served.
import { FARMER_CATCH_GAP, FARMER_LUNGE, FARMER_MAX_GAP, FARMER_START_GAP, GROUND_Y, TURKEY_X } from './config.js';

export function createFarmer() {
  return { gap: FARMER_START_GAP, runPhase: 0, angry: 0 };
}

export function farmerX(farmer) {
  return TURKEY_X - farmer.gap - 66;
}

// The gap drifts shut slowly on its own — the farmer never gives up —
// opens fast while the turkey sprints (Right / D) and closes fast while
// it dawdles (Left / A). It is clamped so the chase never ends by
// accident, but it CAN close all the way: that is how the farmer wins.
export function stepFarmer(farmer, dt, speedAdjust) {
  farmer.runPhase += dt * (7 + Math.max(0, speedAdjust) * 4);
  if (farmer.angry > 0) farmer.angry = Math.max(0, farmer.angry - dt);
  const changePerSecond = -12 + speedAdjust * 55;
  farmer.gap += changePerSecond * dt;
  if (farmer.gap < FARMER_CATCH_GAP) farmer.gap = FARMER_CATCH_GAP;
  if (farmer.gap > FARMER_MAX_GAP) farmer.gap = FARMER_MAX_GAP;
}

export function farmerLunge(farmer) {
  farmer.gap = Math.max(FARMER_CATCH_GAP + 6, farmer.gap - FARMER_LUNGE);
  farmer.angry = 1.2;
}

export function farmerCaught(farmer) {
  return farmer.gap <= FARMER_CATCH_GAP;
}

export function drawFarmer(ctx, farmer, time) {
  // Never let the farmer slide fully off the left edge: even at his
  // furthest he keeps a shoulder in frame, so the chase always reads.
  const x = Math.max(farmerX(farmer), -30);
  const legSwing = Math.sin(farmer.runPhase * 2) * 10;
  const bob = Math.abs(Math.sin(farmer.runPhase * 2)) * -3;
  ctx.save();
  ctx.translate(x, GROUND_Y - 118 + bob);

  // Legs in blue overalls, mid-stride.
  ctx.strokeStyle = '#2e4a7a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(28, 74);
  ctx.lineTo(28 + legSwing, 116);
  ctx.moveTo(44, 74);
  ctx.lineTo(44 - legSwing, 116);
  ctx.stroke();

  // Overalls body and red shirt.
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(14, 34, 46, 44);
  ctx.fillStyle = '#2e4a7a';
  ctx.fillRect(18, 52, 38, 28);
  ctx.fillStyle = '#f4d03f';
  ctx.fillRect(22, 52, 6, 22);
  ctx.fillRect(48, 52, 6, 22);

  // Arms pumping; one fist shakes at the turkey.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(16, 42);
  ctx.lineTo(2, 58 - legSwing);
  ctx.moveTo(58, 42);
  ctx.lineTo(72, 30 + legSwing * 0.5);
  ctx.stroke();

  // Head, moustache, angry brows and straw hat.
  ctx.fillStyle = '#f0c08a';
  ctx.beginPath();
  ctx.arc(37, 22, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d3a17';
  ctx.fillRect(28, 26, 18, 4);
  ctx.strokeStyle = '#1c1c1c';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(26, 14);
  ctx.lineTo(34, 11);
  ctx.moveTo(48, 14);
  ctx.lineTo(40, 11);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(31, 20, 2.5, 0, Math.PI * 2);
  ctx.arc(43, 20, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath();
  ctx.arc(32, 20, 1.2, 0, Math.PI * 2);
  ctx.arc(44, 20, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath();
  ctx.ellipse(37, 10, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(24, -4, 26, 14);
  ctx.fillStyle = '#8a6d1f';
  ctx.fillRect(24, 6, 26, 3);

  // Shout bubble when he lunges after a hit.
  if (farmer.angry > 0) {
    ctx.fillStyle = '#fff8e0';
    ctx.strokeStyle = '#7a4a20';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(58, -34, 96, 30, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#a01812';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('COME BACK!', 66, -18);
  }
  ctx.restore();
}
