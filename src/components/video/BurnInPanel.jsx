import React, { useRef, useState } from 'react';
import { Flame, Loader2, Download, AlertTriangle } from 'lucide-react';
import { burnSubtitles } from '@/lib/burnSubtitles';

export default function BurnInPanel({ videoUrl, segments, duration }) {
  const canvasRef = useRef(null);
  const cancelRef = useRef(false);
  const [status, setStatus] = useState('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const start = async () => {
    setStatus('burning');
    setError('');
    setProgress(0);
    cancelRef.current = false;
    try {
      const { blob, cancelled } = await burnSubtitles({
        videoUrl,
        segments,
        canvas: canvasRef.current,
        onProgress: setProgress,
        shouldCancel: () => cancelRef.current,
      });
      if (cancelled) {
        setStatus('idle');
        setProgress(0);
        return;
      }
      setResult({
        url: URL.createObjectURL(blob),
        ext: blob.type.includes('mp4') ? 'mp4' : 'webm',
      });
      setStatus('done');
    } catch (e) {
      setError(e.message || 'Vypaľovanie sa nepodarilo.');
      setStatus('error');
    }
  };

  const cancel = () => {
    cancelRef.current = true;
  };

  const remaining = duration ? Math.max(0, Math.round(duration * (1 - progress))) : null;
  const isBurning = status === 'burning';

  return (
    <div className="rounded-2xl border border-cyan-900/40 bg-slate-900/40 p-4 space-y-4">
      <div>
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Flame size={15} className="text-orange-400" /> Vypáliť titulky do videa
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          Vytvorí nový video súbor s natrvalo vypálenými titulkami. Vypaľovanie prebieha v reálnom čase —
          nechajte túto kartu otvorenú, kým sa dokončí.
        </p>
      </div>

      {(isBurning || status === 'done') && (
        <canvas
          ref={canvasRef}
          className={`w-full rounded-xl border border-cyan-900/40 bg-black ${status === 'done' ? 'hidden' : ''}`}
        />
      )}

      {status === 'done' && result && (
        <video src={result.url} controls className="w-full max-h-72 rounded-xl bg-black" />
      )}

      {isBurning && (
        <div className="space-y-1.5">
          <div className="h-2 rounded-full bg-black/60 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 transition-all"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
          <p className="text-[11px] text-cyan-400">
            Vypaľujem… {Math.round(progress * 100)}%
            {remaining !== null && remaining > 0 ? ` · zvyšných ~${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}` : ''}
          </p>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-900/50 text-red-300 text-xs flex items-start gap-2">
          <AlertTriangle size={14} className="shrink-0 mt-0.5" />
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {!isBurning && (
          <button
            onClick={start}
            disabled={!segments.length}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-700 to-cyan-600 text-black text-sm font-bold hover:from-cyan-600 hover:to-cyan-500 transition-all disabled:opacity-40"
          >
            <Flame size={15} />
            {status === 'done' ? 'Vypáliť znova' : 'Vypáliť titulky do videa'}
          </button>
        )}
        {isBurning && (
          <button
            onClick={cancel}
            className="px-4 py-2.5 rounded-xl border border-red-900 text-red-300 text-sm font-medium hover:bg-red-950/40 transition-colors"
          >
            Zastaviť
          </button>
        )}
        {status === 'done' && result && (
          <a
            href={result.url}
            download={`video-titulky.${result.ext}`}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-green-800 text-green-300 text-sm font-medium hover:bg-green-950/40 transition-colors"
          >
            <Download size={15} /> Stiahnuť hotové video
          </a>
        )}
        {isBurning && <Loader2 size={16} className="text-cyan-500 animate-spin" />}
      </div>
    </div>
  );
}