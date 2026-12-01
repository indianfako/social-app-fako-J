import React from 'react';
import { Languages, Loader2, Sparkles } from 'lucide-react';
import VideoDropzone from '@/components/video/VideoDropzone';
import SubtitleList from '@/components/video/SubtitleList';
import BurnInPanel from '@/components/video/BurnInPanel';
import { base44 } from '@/api/base44Client';
import useVideoTranslation, { DIRECTIONS } from '@/hooks/useVideoTranslation';

export default function PrekladVidea() {
  const {
    file, videoUrl, duration, segments, status, phase, progress, error,
    direction, activeDirection, changeDirection,
    selectFile, translate, editSegment, deleteSegment,
  } = useVideoTranslation();

  const working = status === 'working';

  const handleTranslate = () => {
    base44.analytics.track({ eventName: 'video_translation_started' });
    translate();
  };
  const percent = progress.total ? Math.round((progress.current / progress.total) * 100) : 0;

  return (
    <div className="min-h-screen bg-black px-4 pt-6 pb-24">
      <div className="max-w-3xl mx-auto space-y-5">
        <header className="border-b border-cyan-900/40 pb-4">
          <h1 className="text-2xl md:text-3xl font-black tracking-tighter text-white flex items-center gap-2">
            <Languages className="text-cyan-500" size={24} />
            Preklad videa
          </h1>
          <p className="text-xs text-slate-400 mt-2">
            Nahrajte video — aplikácia prepíše reč a vypáli preložené titulky priamo do videa.
          </p>
        </header>

        <div className="rounded-2xl border border-cyan-900/40 bg-slate-900/40 p-3 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Smer prekladu (jazyk videa → jazyk titulkov)
          </p>
          <div className="flex gap-2">
            {DIRECTIONS.map((option) => (
              <button
                key={option.id}
                onClick={() => changeDirection(option.id)}
                disabled={working}
                className={`flex-1 px-3 py-2 rounded-xl text-xs font-bold border transition-all disabled:opacity-60 ${
                  direction === option.id
                    ? 'bg-cyan-600 text-black border-cyan-400'
                    : 'bg-black/40 text-slate-300 border-slate-700 hover:border-cyan-700'
                }`}
              >
                {option.title}
              </button>
            ))}
          </div>
        </div>

        <VideoDropzone
          videoUrl={videoUrl}
          fileName={file?.name}
          onSelect={selectFile}
          disabled={working}
        />

        {videoUrl && !segments.length && (
          <button
            onClick={handleTranslate}
            disabled={working}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-cyan-700 to-cyan-600 text-black text-sm font-bold hover:from-cyan-600 hover:to-cyan-500 transition-all disabled:opacity-50"
          >
            {working ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {working ? 'Pracujem…' : 'Vytvoriť titulky'}
          </button>
        )}

        {working && (
          <div className="rounded-2xl border border-cyan-900/40 bg-slate-900/40 p-4 space-y-2">
            <p className="text-xs text-cyan-300 font-medium">{phase}</p>
            {progress.total > 0 && (
              <>
                <div className="h-2 rounded-full bg-black/60 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 transition-all"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-400">
                  {progress.current} / {progress.total} segmentov
                </p>
              </>
            )}
          </div>
        )}

        {error && (
          <div className="p-3 rounded-2xl bg-red-500/10 border border-red-900/50 text-red-300 text-xs">
            {error}
          </div>
        )}

        {segments.length > 0 && (
          <section className="space-y-3">
            <div>
              <h2 className="text-sm font-bold text-white">
                {activeDirection.title} · {segments.length} titulkov
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Skontrolujte a upravte text — presne to, čo tu vidíte, sa vypáli do videa.
              </p>
            </div>
            <SubtitleList segments={segments} onEditText={editSegment} onDelete={deleteSegment} />
          </section>
        )}

        {segments.length > 0 && (
          <BurnInPanel videoUrl={videoUrl} segments={segments} duration={duration} />
        )}

        <p className="text-[11px] text-slate-500 leading-relaxed">
          Zvukové segmenty sa na prepis nahrávajú do verejného úložiska (stored publicly — anyone with the link can open them).
        </p>
      </div>
    </div>
  );
}