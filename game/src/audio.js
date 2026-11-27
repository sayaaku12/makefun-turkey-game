// Synthesised sound effects for GOBBLE DASH.
// Everything is built from oscillators at run time: no audio files,
// no network, nothing to download. The context is created lazily on
// the first player gesture, so a quiet page load stays silent.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      context = null;
    }
    return context;
  }

  function tone(freqStart, freqEnd, seconds, type, volume, delay) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const when = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freqStart), when);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), when + seconds);
    gain.gain.setValueAtTime(volume, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(when);
    osc.stop(when + seconds + 0.02);
  }

  function unlock() {
    const ctx = ensure();
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  // The turkey's own voice: three fast descending clucks.
  function gobble() {
    tone(520, 300, 0.09, 'square', 0.10, 0);
    tone(460, 260, 0.09, 'square', 0.10, 0.10);
    tone(400, 210, 0.13, 'square', 0.12, 0.20);
  }

  function jump() {
    tone(280, 640, 0.16, 'sine', 0.12, 0);
  }

  function slide() {
    tone(320, 140, 0.18, 'triangle', 0.08, 0);
  }

  function thud() {
    tone(160, 55, 0.28, 'sawtooth', 0.16, 0);
    tone(90, 40, 0.22, 'sine', 0.18, 0.02);
  }

  function cornChime() {
    tone(880, 880, 0.08, 'sine', 0.10, 0);
    tone(1318, 1318, 0.12, 'sine', 0.10, 0.08);
  }

  function escapeFanfare() {
    const notes = [523, 659, 784, 1046, 1318];
    notes.forEach((note, index) => tone(note, note, 0.22, 'triangle', 0.12, index * 0.11));
  }

  function caughtLament() {
    const notes = [392, 330, 262, 196];
    notes.forEach((note, index) => tone(note, note * 0.94, 0.3, 'sawtooth', 0.08, index * 0.16));
  }

  function click() {
    tone(700, 700, 0.05, 'sine', 0.08, 0);
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  function isMuted() {
    return muted;
  }

  return { unlock, gobble, jump, slide, thud, cornChime, escapeFanfare, caughtLament, click, toggleMute, isMuted };
}
