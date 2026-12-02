// Client-side Web Audio API Soundboard & Broadcast Audio Engine for TV PL Plešivec SK

let sharedAudioCtx = null;
let broadcastMasterDest = null;
let keepaliveOscillator = null;
let keepaliveGain = null;
let activeBeepOsc = null;
let activeBeepGain = null;

export function getAudioContext() {
  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    const AudioContextClass = window.AudioContext || window['webkitAudioContext'];
    sharedAudioCtx = new AudioContextClass();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function getBroadcastMasterDestination() {
  const ctx = getAudioContext();
  if (!broadcastMasterDest) {
    broadcastMasterDest = ctx.createMediaStreamDestination();
  }
  return broadcastMasterDest;
}

export function ensureMasterKeepaliveAudio() {
  try {
    const ctx = getAudioContext();
    const dest = getBroadcastMasterDestination();
    if (!keepaliveOscillator) {
      keepaliveOscillator = ctx.createOscillator();
      keepaliveGain = ctx.createGain();
      keepaliveOscillator.type = 'sine';
      keepaliveOscillator.frequency.setValueAtTime(20, ctx.currentTime);
      keepaliveGain.gain.setValueAtTime(0.00001, ctx.currentTime);
      keepaliveOscillator.connect(keepaliveGain);
      keepaliveGain.connect(dest);
      keepaliveOscillator.start();
    }
  } catch {
    // Ignore audio context restriction errors
  }
}

function routeToOutputs(ctx, sourceNode, alsoToSpeakers = true) {
  try {
    const dest = getBroadcastMasterDestination();
    sourceNode.connect(dest);
  } catch {
    // Ignore routing errors
  }
  if (alsoToSpeakers && ctx.destination) {
    sourceNode.connect(ctx.destination);
  }
}

export function playNewsFanfare(alsoToSpeakers = true) {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  const notes = [
    { freq: 261.63, start: 0.0, dur: 0.25 },
    { freq: 329.63, start: 0.25, dur: 0.25 },
    { freq: 392.0, start: 0.5, dur: 0.35 },
    { freq: 523.25, start: 0.85, dur: 0.8 },
    { freq: 659.25, start: 0.85, dur: 0.8 },
  ];
  notes.forEach(({ freq, start, dur }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now + start);
    gain.gain.setValueAtTime(0.001, now + start);
    gain.gain.exponentialRampToValueAtTime(0.22, now + start + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
    osc.connect(gain);
    routeToOutputs(ctx, gain, alsoToSpeakers);
    osc.start(now + start);
    osc.stop(now + start + dur + 0.1);
  });
}

export function playBreakingNewsAlert(alsoToSpeakers = true) {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  for (let i = 0; i < 3; i++) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(880, now + i * 0.18);
    osc.frequency.exponentialRampToValueAtTime(440, now + i * 0.18 + 0.12);
    gain.gain.setValueAtTime(0.18, now + i * 0.18);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.18 + 0.15);
    osc.connect(gain);
    routeToOutputs(ctx, gain, alsoToSpeakers);
    osc.start(now + i * 0.18);
    osc.stop(now + i * 0.18 + 0.16);
  }
}

export function playInterviewJingle(alsoToSpeakers = true) {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  const arpeggio = [523.25, 659.25, 783.99, 1046.5];
  arpeggio.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.1);
    gain.gain.setValueAtTime(0.001, now + idx * 0.1);
    gain.gain.exponentialRampToValueAtTime(0.2, now + idx * 0.1 + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.4);
    osc.connect(gain);
    routeToOutputs(ctx, gain, alsoToSpeakers);
    osc.start(now + idx * 0.1);
    osc.stop(now + idx * 0.1 + 0.45);
  });
}

export function playRomaniTheme(alsoToSpeakers = true) {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  const notes = [
    { freq: 440.0, start: 0.0, dur: 0.25 },
    { freq: 493.88, start: 0.22, dur: 0.2 },
    { freq: 523.25, start: 0.42, dur: 0.22 },
    { freq: 622.25, start: 0.64, dur: 0.3 },
    { freq: 659.25, start: 0.94, dur: 0.4 },
    { freq: 523.25, start: 1.34, dur: 0.25 },
    { freq: 440.0, start: 1.59, dur: 0.7 },
  ];
  notes.forEach(({ freq, start, dur }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + start);
    gain.gain.setValueAtTime(0.001, now + start);
    gain.gain.exponentialRampToValueAtTime(0.26, now + start + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
    osc.connect(gain);
    routeToOutputs(ctx, gain, alsoToSpeakers);
    osc.start(now + start);
    osc.stop(now + start + dur + 0.1);
  });
}

export function playTvGong(alsoToSpeakers = true) {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  const freqs = [130.81, 196.0, 261.63, 392.0];
  freqs.forEach((freq) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.0);
    osc.connect(gain);
    routeToOutputs(ctx, gain, alsoToSpeakers);
    osc.start(now);
    osc.stop(now + 3.1);
  });
}

export function playCameraShutter(alsoToSpeakers = true) {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(1200, now);
  osc.frequency.exponentialRampToValueAtTime(300, now + 0.07);
  gain.gain.setValueAtTime(0.28, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
  osc.connect(gain);
  routeToOutputs(ctx, gain, alsoToSpeakers);
  osc.start(now);
  osc.stop(now + 0.09);
}

export function play1KhzCalibrationTone() {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(1000, now);
  gain.gain.setValueAtTime(0.18, now);
  gain.gain.setValueAtTime(0.18, now + 0.8);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
  osc.connect(gain);
  routeToOutputs(ctx, gain, true);
  osc.start(now);
  osc.stop(now + 1.05);
}

export function startCensorshipBeep() {
  if (activeBeepOsc) return;
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(1000, ctx.currentTime);
  gain.gain.setValueAtTime(0.32, ctx.currentTime);
  osc.connect(gain);
  routeToOutputs(ctx, gain, true);
  osc.start();
  activeBeepOsc = osc;
  activeBeepGain = gain;
}

export function stopCensorshipBeep() {
  if (activeBeepOsc) {
    try {
      activeBeepOsc.stop();
      activeBeepOsc.disconnect();
      if (activeBeepGain) activeBeepGain.disconnect();
    } catch {
      // Ignore
    }
    activeBeepOsc = null;
    activeBeepGain = null;
  }
}
