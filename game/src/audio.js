// Synthesised sound, no audio files: a tiny WebAudio kit — a click, a pickup
// chime, a winding ratchet, a gull's cry and a win fanfare. Everything is built
// from oscillators on the first user gesture, so the game stays fully offline.

export function createAudio() {
  let context = null;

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

  function tone(frequency, seconds, type, gainValue, when = 0) {
    const audio = ensure();
    if (!audio) return;
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    const start = audio.currentTime + when;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.05);
  }

  function squawk() {
    const audio = ensure();
    if (!audio) return;
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    const start = audio.currentTime;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(1400, start);
    oscillator.frequency.linearRampToValueAtTime(700, start + 0.18);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.06, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.2);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.25);
  }

  return {
    /** Warm the context up on the first gesture so later sounds play at once. */
    unlock() {
      ensure();
    },
    click() {
      tone(660, 0.07, 'triangle', 0.08);
    },
    pickup() {
      tone(523, 0.12, 'sine', 0.1);
      tone(784, 0.18, 'sine', 0.1, 0.07);
    },
    wind() {
      tone(220, 0.06, 'square', 0.05);
      tone(330, 0.06, 'square', 0.05, 0.06);
    },
    talk() {
      squawk();
    },
    error() {
      tone(180, 0.16, 'sawtooth', 0.05);
    },
    success() {
      tone(523, 0.14, 'sine', 0.1);
      tone(659, 0.14, 'sine', 0.1, 0.1);
      tone(784, 0.22, 'sine', 0.1, 0.2);
    },
    win() {
      [523, 659, 784, 1047].forEach((frequency, i) => tone(frequency, 0.3, 'sine', 0.11, i * 0.13));
      tone(1319, 0.6, 'sine', 0.08, 0.55);
    },
  };
}
