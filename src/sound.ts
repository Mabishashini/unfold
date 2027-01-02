/** Small sounds, made on the spot, so there is nothing to download. People can switch them off, and the choice is kept. */
const KEY = 'unfold-sound';
let audio: AudioContext | undefined;
export const soundOn = () => {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
};
export function setSound(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    // The choice then lasts until the page closes.
  }
  if (!on) hush();
}
export function hush() {
  audio?.close().catch(() => {});
  audio = undefined;
}
/** Gives the place to play to, or nothing when sound is off or the browser does not allow it. */
function speaker() {
  if (!soundOn()) return undefined;
  try {
    audio ??= new AudioContext();
    audio.resume().catch(() => {});
    return audio;
  } catch {
    return undefined;
  }
}

/** Soft bell notes, one after another. */
export function chime(notes: number[], gap = 0.12, loud = 0.16) {
  const out = speaker();
  if (!out) return;
  notes.forEach((note, i) => {
    const at = out.currentTime + 0.02 + i * gap;
    const tone = out.createOscillator();
    const volume = out.createGain();
    tone.type = 'sine';
    tone.frequency.value = note;
    volume.gain.setValueAtTime(0, at);
    volume.gain.linearRampToValueAtTime(loud, at + 0.015);
    volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.7);
    tone.connect(volume).connect(out.destination);
    tone.start(at);
    tone.stop(at + 0.75);
  });
}

/** A small crowd clapping for about two seconds: many short bursts of noise, each a little different. */
export function applause() {
  const out = speaker();
  if (!out) return;
  const clap = out.createBuffer(1, out.sampleRate * 0.05, out.sampleRate);
  const data = clap.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (out.sampleRate * 0.008));
  const all = out.createGain();
  const begin = out.currentTime + 0.05;
  all.gain.setValueAtTime(0.0001, begin);
  all.gain.linearRampToValueAtTime(0.3, begin + 0.35);
  all.gain.setValueAtTime(0.3, begin + 1.2);
  all.gain.linearRampToValueAtTime(0.0001, begin + 2.3);
  all.connect(out.destination);
  for (let person = 0; person < 14; person++) {
    const pitch = 900 + Math.random() * 1500;
    const pace = 0.17 + Math.random() * 0.09;
    for (let t = Math.random() * 0.3; t < 2.2; t += pace * (0.9 + Math.random() * 0.2)) {
      const hit = out.createBufferSource();
      const tone = out.createBiquadFilter();
      const volume = out.createGain();
      hit.buffer = clap;
      tone.type = 'bandpass';
      tone.frequency.value = pitch;
      tone.Q.value = 1.1;
      volume.gain.value = 0.35 + Math.random() * 0.5;
      hit.connect(tone).connect(volume).connect(all);
      hit.start(begin + t);
    }
  }
}
