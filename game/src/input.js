// Keyboard and mouse input for GOBBLE DASH.
// Keys are read as a held set plus a one-shot action queue, so a tap
// of Space jumps exactly once even if the frame rate wobbles.
// Clicks on the canvas jump; clicks on buttons are reported as points
// for the screens to test against their own button rectangles.
export const ACT_JUMP = 1;
export const ACT_SLIDE = 2;
export const ACT_START = 4;
export const ACT_PAUSE = 8;
export const ACT_RESTART = 16;
export const ACT_MUTE = 32;

export function createInput(canvas) {
  const held = new Set();
  let queued = 0;
  let clickPoint = null;
  let clickQueued = false;

  function keyToAction(code) {
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') return ACT_JUMP;
    if (code === 'ArrowDown' || code === 'KeyS') return ACT_SLIDE;
    if (code === 'Enter') return ACT_START;
    if (code === 'KeyP' || code === 'Escape') return ACT_PAUSE;
    if (code === 'KeyR') return ACT_RESTART;
    if (code === 'KeyM') return ACT_MUTE;
    return 0;
  }

  function onKeyDown(event) {
    const action = keyToAction(event.code);
    if (action) {
      event.preventDefault();
      if (!event.repeat) queued |= action;
      held.add(event.code);
    }
  }

  function onKeyUp(event) {
    held.delete(event.code);
  }

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = 1280 / rect.width;
    const scaleY = 720 / rect.height;
    return { x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY };
  }

  function onPointerDown(event) {
    clickPoint = canvasPoint(event);
    clickQueued = true;
    queued |= ACT_JUMP;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  function takeActions() {
    const actions = queued;
    queued = 0;
    return actions;
  }

  function takeClick() {
    if (!clickQueued) return null;
    clickQueued = false;
    const point = clickPoint;
    clickPoint = null;
    return point;
  }

  // Left / A slows the turkey down (the farmer gains); Right / D speeds up.
  function speedAdjust() {
    let adjust = 0;
    if (held.has('ArrowLeft') || held.has('KeyA')) adjust -= 1;
    if (held.has('ArrowRight') || held.has('KeyD')) adjust += 1;
    return adjust;
  }

  function slidingHeld() {
    return held.has('ArrowDown') || held.has('KeyS');
  }

  return { takeActions, takeClick, speedAdjust, slidingHeld };
}
