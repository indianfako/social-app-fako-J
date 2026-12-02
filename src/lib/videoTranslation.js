// Pomocné funkcie pre preklad videa: dekódovanie zvuku, rezanie na segmenty
// a skladanie titulkových riadkov.

export const CHUNK_SECONDS = 25;
export const TARGET_SAMPLE_RATE = 16000;

const MAX_DECODE_BYTES = 150 * 1024 * 1024;

// Dekóduje zvukovú stopu súboru (video aj audio) priamo do 16 kHz.
export async function decodeAudio(file) {
  if (file?.size > MAX_DECODE_BYTES) {
    throw new Error('Súbor je príliš veľký pre priame prehliadačové dekódovanie zvuku (max. 150 MB). Odporúčame kratší úsek alebo zvukovú stopu MP3/WAV.');
  }
  const Ctx = window.AudioContext || window['webkitAudioContext'];
  const ctx = new Ctx({ sampleRate: TARGET_SAMPLE_RATE });
  try {
    const arrayBuffer = await file.arrayBuffer();
    return await ctx.decodeAudioData(arrayBuffer);
  } finally {
    try { await ctx.close(); } catch { /* ignore */ }
  }
}

// Rozdelí celú stopu na rovnako dlhé úseky (kvôli časovým značkám titulkov).
export function buildChunks(duration) {
  const chunks = [];
  for (let start = 0; start < duration; start += CHUNK_SECONDS) {
    chunks.push({ start, end: Math.min(start + CHUNK_SECONDS, duration) });
  }
  return chunks;
}

// Vystrihne časť stopy a vráti ju ako mono 16-bit WAV súbor.
export function sliceToWav(buffer, startSec, endSec) {
  const rate = buffer.sampleRate;
  const start = Math.max(0, Math.floor(startSec * rate));
  const end = Math.min(buffer.length, Math.ceil(endSec * rate));
  const frames = Math.max(0, end - start);
  const channels = buffer.numberOfChannels;

  const mixed = new Float32Array(frames);
  for (let c = 0; c < channels; c++) {
    const src = buffer.getChannelData(c);
    for (let i = 0; i < frames; i++) mixed[i] += src[start + i] / channels;
  }

  const pcm = new Int16Array(frames);
  for (let i = 0; i < frames; i++) {
    const v = Math.max(-1, Math.min(1, mixed[i]));
    pcm[i] = v < 0 ? v * 32768 : v * 32767;
  }

  const header = new ArrayBuffer(44);
  const view = new DataView(header);
  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + pcm.byteLength, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, pcm.byteLength, true);

  return new Blob([header, pcm], { type: 'audio/wav' });
}

// Rozdelí text úseku na čitateľné titulkové riadky a rozdelí medzi ne čas.
export function splitLines(text, start, end) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];

  const sentences = clean.match(/[^.!?…]+[.!?…]*/g)?.map((s) => s.trim()).filter(Boolean) || [clean];
  const MAX_CHARS = 90;
  const groups = [];
  sentences.forEach((sentence) => {
    const last = groups[groups.length - 1];
    if (last && (last + ' ' + sentence).length <= MAX_CHARS) groups[groups.length - 1] = last + ' ' + sentence;
    else groups.push(sentence);
  });

  const totalChars = groups.reduce((n, g) => n + g.length, 0) || 1;
  let cursor = start;
  return groups.map((g) => {
    const duration = (end - start) * (g.length / totalChars);
    const segment = { start: cursor, end: cursor + duration, text: g };
    cursor += duration;
    return segment;
  });
}

// "0:12" — krátky zápis času pre zoznam titulkov.
export function formatClock(seconds) {
  const s = Math.max(0, Math.round(seconds));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}