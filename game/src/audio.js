"use strict";
/* Twin Postcards sound: tiny WebAudio oscillator bleeps, no audio files. */
window.TwinAudio = (() => {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, start, dur, type, gain) {
    const ac = ensureContext();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    const t0 = ac.currentTime + start;
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(gain || 0.12, t0);
    amp.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(amp).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  return {
    unlock() { ensureContext(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    find() { tone(880, 0, 0.14, "sine", 0.14); tone(1318, 0.09, 0.2, "sine", 0.12); },
    wrong() { tone(196, 0, 0.22, "square", 0.06); tone(147, 0.05, 0.24, "square", 0.05); },
    hint() { tone(1568, 0, 0.12, "triangle", 0.1); tone(2093, 0.1, 0.16, "triangle", 0.08); },
    tick() { tone(1175, 0, 0.06, "sine", 0.05); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.3, "triangle", 0.13)); },
    lose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.3, "triangle", 0.11)); },
  };
})();
