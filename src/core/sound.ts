import { currentSettings } from "./settings.ts";

let audio: AudioContext | null = null;

export function playTone(
  frequency: number,
  duration = 0.08,
  type: OscillatorType = "square",
  volume = 0.04,
  delay = 0,
) {
  try {
    audio =
      audio ||
      new (
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      )();
    const start = audio.currentTime + delay;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.03);
  } catch {}
}

export function beep(
  frequency: number,
  duration?: number,
  type?: OscillatorType,
  volume?: number,
  delay?: number,
) {
  if (currentSettings().soundOn) playTone(frequency, duration, type, volume, delay);
}
