import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, SkipBack, SkipForward, Scissors, Trash2, Undo2, Redo2, Plus, ZoomIn, ZoomOut, Monitor, Video as VideoIcon, Music } from 'lucide-react';

export default function VideoEditor() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [uploadedVideo, setUploadedVideo] = useState(null);
  const [activeTab, setActiveTab] = useState('properties');
  const [tracks, setTracks] = useState([
    { id: 1, type: 'video', name: 'Video Track 1', color: 'bg-indigo-600' },
    { id: 2, type: 'audio', name: 'Audio Track 1', color: 'bg-emerald-600' },
  ]);
  const videoRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) setUploadedVideo(URL.createObjectURL(file));
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) { videoRef.current.pause(); setIsPlaying(false); }
    else { videoRef.current.play(); setIsPlaying(true); }
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
      {/* Left: Preview & Timeline */}
      <div className="flex-1 flex flex-col min-h-0 border-r border-neutral-800">
        {/* Toolbar */}
        <div className="h-12 border-b border-neutral-800 bg-[#111] flex items-center px-4 gap-2 flex-wrap">
          <button className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded transition-colors"><Scissors size={16} /></button>
          <button className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded transition-colors"><Trash2 size={16} /></button>
          <div className="h-4 w-px bg-neutral-800 mx-1" />
          <button className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded transition-colors"><Undo2 size={16} /></button>
          <button className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded transition-colors"><Redo2 size={16} /></button>
          <div className="h-4 w-px bg-neutral-800 mx-1" />
          <button className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded transition-colors"><ZoomIn size={16} /></button>
          <button className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded transition-colors"><ZoomOut size={16} /></button>
          <div className="flex-1" />
          <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors">
            <Plus size={14} /> Nahrať Video
          </button>
          <input ref={fileInputRef} type="file" accept="video/*" className="hidden" onChange={handleUpload} />
          <div className="flex items-center gap-2 bg-neutral-900 px-3 py-1 rounded border border-neutral-800">
            <Monitor size={14} className="text-neutral-500" />
            <span className="text-xs font-mono text-indigo-400">1080p / 30fps</span>
          </div>
        </div>

        {/* Preview */}
        <div className="flex-1 p-6 flex items-center justify-center bg-black relative group">
          <div className="aspect-video w-full max-w-3xl bg-neutral-900 rounded-lg border border-neutral-800 flex items-center justify-center relative overflow-hidden shadow-2xl">
            {uploadedVideo ? (
              <video ref={videoRef} src={uploadedVideo} className="w-full h-full object-contain" onEnded={() => setIsPlaying(false)} />
            ) : (
              <div className="text-center">
                <VideoIcon size={64} className="text-neutral-800 mb-4 mx-auto" />
                <p className="text-neutral-600 text-sm font-medium">Nahrajte video pre náhľad</p>
              </div>
            )}
            {/* Controls overlay */}
            {uploadedVideo && (
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="flex items-center justify-center gap-4">
                  <button className="text-white hover:text-indigo-400"><SkipBack size={20} /></button>
                  <button onClick={togglePlay} className="text-white hover:text-indigo-400">{isPlaying ? <Pause size={24} /> : <Play size={24} />}</button>
                  <button className="text-white hover:text-indigo-400"><SkipForward size={20} /></button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Timeline */}
        <div className="h-48 border-t border-neutral-800 bg-[#111] overflow-y-auto">
          <div className="p-3 space-y-2">
            {tracks.map(track => (
              <div key={track.id} className="flex items-center gap-2">
                <div className="w-32 flex items-center gap-2 flex-shrink-0">
                  {track.type === 'video' ? <VideoIcon size={12} className="text-indigo-400" /> : <Music size={12} className="text-emerald-400" />}
                  <span className="text-[10px] text-slate-400 truncate">{track.name}</span>
                </div>
                <div className="flex-1 h-8 bg-neutral-900 rounded relative overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: '60%' }} transition={{ duration: 0.5 }} className={`absolute inset-y-0 left-0 ${track.color} opacity-60`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Properties panel */}
      <div className="w-full lg:w-64 border-l border-neutral-800 bg-[#111] flex flex-col">
        <div className="flex border-b border-neutral-800">
          {['properties', 'effects', 'assets'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider transition-colors ${activeTab === tab ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-neutral-500 hover:text-neutral-300'}`}>
              {tab === 'properties' ? 'Vlastnosti' : tab === 'effects' ? 'Efekty' : 'Assety'}
            </button>
          ))}
        </div>
        <div className="flex-1 p-4 space-y-3 overflow-y-auto">
          {activeTab === 'properties' && (
            <>
              <div><label className="text-[10px] text-slate-500 uppercase">Názov</label><input className="w-full bg-neutral-900 border border-neutral-800 rounded px-2 py-1.5 text-xs text-white mt-1" defaultValue="Interview_01" /></div>
              <div><label className="text-[10px] text-slate-500 uppercase">Rozlíšenie</label><input className="w-full bg-neutral-900 border border-neutral-800 rounded px-2 py-1.5 text-xs text-white mt-1" defaultValue="1920x1080" readOnly /></div>
              <div><label className="text-[10px] text-slate-500 uppercase">FPS</label><input className="w-full bg-neutral-900 border border-neutral-800 rounded px-2 py-1.5 text-xs text-white mt-1" defaultValue="30" /></div>
            </>
          )}
          {activeTab === 'effects' && (
            <div className="space-y-2">
              {['Blur', 'Sharpen', 'Grayscale', 'Sepia', 'Invert', 'Brightness'].map(effect => (
                <button key={effect} className="w-full text-left px-3 py-2 bg-neutral-900 hover:bg-neutral-800 rounded text-xs text-slate-300 transition-colors">{effect}</button>
              ))}
            </div>
          )}
          {activeTab === 'assets' && (
            <div className="text-center py-8">
              <VideoIcon size={32} className="text-neutral-800 mx-auto mb-2" />
              <p className="text-[10px] text-slate-500">Žiadne assety</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}