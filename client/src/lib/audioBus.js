// Guarantees that only one <audio> plays at a time across the whole app.
let current = null;

export function claimAudio(audioEl) {
  if (current && current !== audioEl && !current.paused) current.pause();
  current = audioEl;
}

export function releaseAudio(audioEl) {
  if (current === audioEl) current = null;
}
