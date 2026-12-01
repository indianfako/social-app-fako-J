import React, { useRef, useState } from 'react';
import { Film, Upload } from 'lucide-react';

export default function VideoDropzone({ videoUrl, fileName, onSelect, disabled }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files) => {
    const file = files && files[0];
    if (file) onSelect(file);
  };

  if (videoUrl) {
    return (
      <div className="rounded-2xl border border-cyan-900/40 bg-slate-900/40 p-3">
        <video src={videoUrl} controls className="w-full max-h-72 rounded-xl bg-black" />
        <div className="flex items-center justify-between gap-3 mt-3">
          <span className="text-xs text-slate-400 truncate">{fileName}</span>
          <button
            onClick={() => inputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-800 text-xs text-cyan-300 hover:bg-cyan-900/30 transition-colors shrink-0"
          >
            <Upload size={13} /> Zmeniť video
          </button>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
      onClick={() => !disabled && inputRef.current?.click()}
      className={`rounded-2xl border-2 border-dashed p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${
        dragging ? 'border-cyan-500 bg-cyan-950/30' : 'border-cyan-900/50 bg-slate-900/30 hover:border-cyan-700'
      }`}
    >
      <Film size={40} className="text-cyan-600 mb-3" />
      <p className="text-sm font-medium text-white">Vyberte alebo presuňte video</p>
      <p className="text-xs text-slate-400 mt-1">MP4, MOV, WebM — zvuk sa použije na prepis reči</p>
      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}