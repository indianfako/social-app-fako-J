// Vypaľovanie titulkov priamo do videa: video sa prehráva do canvas plátna,
// cez ktoré sa kreslia titulky, a výsledok sa zaznamenáva reálnom čase.

function pickMimeType() {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  return candidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  words.forEach((word) => {
    const candidate = line ? line + ' ' + word : word;
    if (line && ctx.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  });
  if (line) lines.push(line);
  return lines;
}

function drawSubtitle(ctx, segment, width, height) {
  if (!segment || !segment.text.trim()) return;
  const fontSize = Math.max(16, Math.round(height * 0.045));
  ctx.font = `bold ${fontSize}px system-ui, "Segoe UI", Roboto, Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';

  const lines = wrapText(ctx, segment.text, width * 0.9);
  const lineHeight = fontSize * 1.3;
  let y = height - height * 0.06 - (lines.length - 1) * lineHeight;

  ctx.lineWidth = Math.max(3, fontSize * 0.16);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.9)';
  ctx.fillStyle = '#ffffff';
  lines.forEach((line) => {
    ctx.strokeText(line, width / 2, y);
    ctx.fillText(line, width / 2, y);
    y += lineHeight;
  });
}

function activeSegment(segments, time) {
  return segments.find((s) => time >= s.start && time < s.end);
}

export function isBurnSupported() {
  return typeof MediaRecorder !== 'undefined' && typeof HTMLCanvasElement !== 'undefined'
    && typeof HTMLCanvasElement.prototype.captureStream === 'function';
}

// Vráti hotový video súbor (Blob) s vypálenými titulkami.
export async function burnSubtitles({ videoUrl, segments, canvas, onProgress, shouldCancel }) {
  if (!isBurnSupported()) {
    throw new Error('Vypaľovanie titulkov tento prehliadač nepodporuje. Skúste Chrome alebo Edge.');
  }

  const video = document.createElement('video');
  video.src = videoUrl;
  video.playsInline = true;
  video.preload = 'auto';
  await new Promise((resolve, reject) => {
    video.onloadedmetadata = () => resolve();
    video.onerror = () => reject(new Error('Video sa nepodarilo načítať.'));
  });

  const duration = video.duration;
  const scale = Math.min(1, 1280 / video.videoWidth);
  const width = Math.round((video.videoWidth * scale) / 2) * 2;
  const height = Math.round((video.videoHeight * scale) / 2) * 2;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const stream = canvas.captureStream(30);
  let audioCtx = null;
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const source = audioCtx.createMediaElementSource(video);
    const destination = audioCtx.createMediaStreamDestination();
    source.connect(destination);
    destination.stream.getAudioTracks().forEach((track) => stream.addTrack(track));
  } catch {
    // bez zvukovej stopy sa vypáli len obraz
  }

  const mimeType = pickMimeType();
  const recorder = new MediaRecorder(
    stream,
    mimeType ? { mimeType, videoBitsPerSecond: 4000000 } : undefined,
  );
  const parts = [];
  recorder.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
  const finished = new Promise((resolve) => {
    recorder.onstop = () => resolve(new Blob(parts, { type: mimeType || 'video/webm' }));
  });
  recorder.start(1000);

  let frame;
  const draw = () => {
    ctx.drawImage(video, 0, 0, width, height);
    drawSubtitle(ctx, activeSegment(segments, video.currentTime), width, height);
    if (onProgress) onProgress(Math.min(1, video.currentTime / duration));
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);

  await video.play();

  await new Promise((resolve) => {
    const timer = setInterval(() => {
      if (video.ended || (shouldCancel && shouldCancel())) {
        clearInterval(timer);
        resolve();
      }
    }, 400);
  });

  const cancelled = !!(shouldCancel && shouldCancel());
  cancelAnimationFrame(frame);
  video.pause();
  recorder.stop();
  const blob = await finished;

  stream.getTracks().forEach((track) => track.stop());
  if (audioCtx) { try { await audioCtx.close(); } catch { /* ignore */ } }

  if (cancelled) return { blob: null, cancelled: true };
  if (onProgress) onProgress(1);

  return { blob, duration, cancelled: false };
}