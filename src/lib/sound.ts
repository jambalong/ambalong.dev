// The optional 8-bit sound. Off until a visitor turns it on, and the choice is kept
// on that device only (localStorage). Nothing plays without a press from the visitor.
const KEY = 'ambalong-sound';

let context: AudioContext | undefined;
// Used when storage is blocked, so the toggle still works for this visit.
let fallback = false;

export function soundOn(): boolean {
  try {
    return localStorage.getItem(KEY) === 'on';
  } catch {
    return fallback;
  }
}

export function setSound(on: boolean): void {
  fallback = on;
  try {
    if (on) localStorage.setItem(KEY, 'on');
    else localStorage.removeItem(KEY);
  } catch {
    // Storage can be blocked. soundOn() then uses the fallback.
  }
}

/** One short, quiet blip. Plays only when the sound is on, unless `force` is set. */
export function blip(force = false): void {
  if (!force && !soundOn()) return;
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    context ??= new Ctx();
    const t = context.currentTime;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(660, t);
    osc.frequency.exponentialRampToValueAtTime(1320, t + 0.06);
    gain.gain.setValueAtTime(0.03, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    osc.connect(gain);
    gain.connect(context.destination);
    osc.start(t);
    osc.stop(t + 0.13);
  } catch {
    // No Web Audio. The page works the same without the sound.
  }
}
