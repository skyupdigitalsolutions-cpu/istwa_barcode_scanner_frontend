let audio;

export function playBeep(ok = true) {
  try {
    audio ??= new AudioContext();
    const sound = audio.createOscillator();
    const volume = audio.createGain();
    sound.frequency.value = ok ? 880 : 220;
    volume.gain.value = 0.1;
    sound.connect(volume).connect(audio.destination);
    sound.start();
    sound.stop(audio.currentTime + (ok ? 0.08 : 0.3));
  } catch {
    // Sound is only an extra; the screen shows the same information.
  }
}
