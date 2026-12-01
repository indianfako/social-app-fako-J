import React from 'react';
import { Clock, Trash2 } from 'lucide-react';
import { formatClock } from '@/lib/videoTranslation';

export default function SubtitleList({ segments, onEditText, onDelete }) {
  if (!segments.length) return null;

  return (
    <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
      {segments.map((segment, index) => (
        <div
          key={`${segment.start}-${index}`}
          className="rounded-xl border border-cyan-900/40 bg-slate-900/40 p-3 flex flex-col gap-2"
        >
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[11px] text-cyan-400 font-medium">
              <Clock size={11} />
              {formatClock(segment.start)} – {formatClock(segment.end)}
            </span>
            <button
              onClick={() => onDelete(index)}
              className="p-1 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
              title="Odstrániť titulok"
            >
              <Trash2 size={13} />
            </button>
          </div>
          <textarea
            value={segment.text}
            onChange={(e) => onEditText(index, e.target.value)}
            rows={2}
            className="w-full bg-black/50 border border-cyan-900/40 rounded-lg px-3 py-2 text-sm text-white resize-none focus:outline-none focus:border-cyan-600"
          />
        </div>
      ))}
    </div>
  );
}