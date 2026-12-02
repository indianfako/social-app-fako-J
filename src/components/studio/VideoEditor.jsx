import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Play, Pause, SkipBack, SkipForward, Scissors, Trash2, Undo2, Redo2, Plus, ZoomIn, ZoomOut, Monitor, Video as VideoIcon, Music, Share2 } from 'lucide-react';
import { saveLocalMediaFile } from '@/utils/mediaStore';

const EFFECT_FILTERS = {
  Blur: 'blur(3px)',
  Sharpen: 'contrast(1.35)',
  Grayscale: 'grayscale(1)',
  Sepia: 'sepia(0.9)',
  Invert: 'invert(1)',
  Brightness: 'brightness(1.3)',
};

function formatTime(secs) {
  if (!Number.isFinite(secs) || secs < 0) return '0:00';
  const total = Math.floor(secs);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function VideoEditor() {
  const navigate = useNavigate();
  const [isPlaying, setIsPlaying] = useState(false);
  const [uploadedVideo, setUploadedVideo] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [isSharing, setIsSharing] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [videoName, setVideoName] = useState('Interview_01');
  const [fps, setFps] = useState('30');
  const [activeTab, setActiveTab] = useState('properties');
  const [zoom, setZoom] = useState(60);
  const [activeEffects, setActiveEffects] = useState([]);
  const [history, setHistory] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [cutMarkers, setCutMarkers] = useState([]);
  const [tracks] = useState([
    { id: 1, type: 'video', name: 'Video Track 1', color: 'bg-indigo-600' },
    { id: 2, type: 'audio', name: 'Audio Track 1', color: 'bg-emerald-600' },
  ]);
  const videoRef = useRef(null);
  const fileInputRef = useRef(null);
  const uploadedVideoRef = useRef(null);
  uploadedVideoRef.current = uploadedVideo;

  useEffect(() => {
    return () => {
      if (uploadedVideoRef.current) URL.revokeObjectURL(uploadedVideoRef.current);
    };
  }, []);

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (uploadedVideo) URL.revokeObjectURL(uploadedVideo);
      setUploadedVideo(URL.createObjectURL(file));
      setVideoFile(file);
      setVideoName(file.name.replace(/\.[^/.]+$/, ''));
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
    }
    e.target.value = '';
  };

  const handleShareToSocial = async () => {
    if (!videoFile || isSharing) return;
    setIsSharing(true);
    try {
      const { mediaRef } = await saveLocalMediaFile(videoFile);
      navigate('/socialna-siet', {
        state: {
          prefillImage: mediaRef,
          prefillMediaType: 'video',
          prefillPost: videoName,
        },
      });
    } catch (err) {
      console.error('Share to social failed:', err);
    }
    setIsSharing(false);
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) { videoRef.current.pause(); setIsPlaying(false); }
    else { videoRef.current.play().catch(() => {}); setIsPlaying(true); }
  };

  const seekBy = (delta) => {
    if (!videoRef.current) return;
    const next = Math.max(0, Math.min(videoRef.current.duration || 0, videoRef.current.currentTime + delta));
    videoRef.current.currentTime = next;
    setCurrentTime(next);
  };

  const addCutMarker = () => {
    const time = videoRef.current ? Math.round(videoRef.current.currentTime * 10) / 10 : 0;
    setHistory(prev => [...prev, { activeEffects, cutMarkers }]);
    setRedoStack([]);
    setCutMarkers(prev => [...prev, time]);
  };

  const resetClip = () => {
    if (uploadedVideo) URL.revokeObjectURL(uploadedVideo);
    setUploadedVideo(null);
    setVideoFile(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setActiveEffects([]);
    setCutMarkers([]);
  };

  const toggleEffect = (effect) => {
    setHistory(prev => [...prev, { activeEffects, cutMarkers }]);
    setRedoStack([]);
    setActiveEffects(prev =>
      prev.includes(effect) ? prev.filter(e => e !== effect) : [...prev, effect]
    );
  };

  const undo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setRedoStack(r => [...r, { activeEffects, cutMarkers }]);
    setHistory(h => h.slice(0, -1));
    setActiveEffects(prev.activeEffects);
    setCutMarkers(prev.cutMarkers);
  };

  const redo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setHistory(h => [...h, { activeEffects, cutMarkers }]);
    setRedoStack(r => r.slice(0, -1));
    setActiveEffects(next.activeEffects);
    setCutMarkers(next.cutMarkers);
  };

  const cssFilter = activeEffects.map(e => EFFECT_FILTERS[e]).filter(Boolean).join(' ');

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
      {/* Left: Preview & Timeline */}
      <div className="flex-1 flex flex-col min-h-0 border-r border-neutral-800">
        {/* Toolbar */}
        <div className="h-12 border-b border-neutral-800 bg-[#111] flex items-center px-4 gap-2 flex-wrap">
          <button onClick={addCutMarker} title="Pridať strih (Cut)" className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded transition-colors"><Scissors size={16} /></button>
          <button onClick={resetClip} title="Vyčistiť náhľad" className="p-2 text-neutral-400 hover:text-red-400 hover:bg-neutral-800 rounded transition-colors"><Trash2 size={16} /></button>
          <div className="h-4 w-px bg-neutral-800 mx-1" />
          <button onClick={undo} disabled={history.length === 0} title="Späť" className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded transition-colors disabled:opacity-30"><Undo2 size={16} /></button>
          <button onClick={redo} disabled={redoStack.length === 0} title="Znova" className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded transition-colors disabled:opacity-30"><Redo2 size={16} /></button>
          <div className="h-4 w-px bg-neutral-800 mx-1" />
          <button onClick={() => setZoom(z => Math.min(100, z + 15))} title="Priblížiť timeline" className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded transition-colors"><ZoomIn size={16} /></button>
          <button onClick={() => setZoom(z => Math.max(25, z - 15))} title="Oddialiť timeline" className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded transition-colors"><ZoomOut size={16} /></button>
          <div className="flex-1" />
          {videoFile && (
            <button onClick={handleShareToSocial} disabled={isSharing} className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 disabled:opacity-60 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors">
              <Share2 size={14} /> {isSharing ? 'Pripravujem...' : 'Zdieľať na sieť'}
            </button>
          )}
          <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors">
            <Plus size={14} /> Nahrať Video
          </button>
          <input ref={fileInputRef} type="file" accept="video/*" className="hidden" onChange={handleUpload} />
          <div className="flex items-center gap-2 bg-neutral-900 px-3 py-1 rounded border border-neutral-800">
            <Monitor size={14} className="text-neutral-500" />
            <span className="text-xs font-mono text-indigo-400">1080p / {fps}fps</span>
          </div>
        </div>

        {/* Preview */}
        <div className="flex-1 p-6 flex items-center justify-center bg-black relative group">
          <div className="aspect-video w-full max-w-3xl bg-neutral-900 rounded-lg border border-neutral-800 flex items-center justify-center relative overflow-hidden shadow-2xl">
            {uploadedVideo ? (
              <video
                ref={videoRef}
                src={uploadedVideo}
                preload="metadata"
                playsInline
                style={{ filter: cssFilter || undefined }}
                className="w-full h-full object-contain transition-all"
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
                onEnded={() => setIsPlaying(false)}
              />
            ) : (
              <div className="text-center">
                <VideoIcon size={64} className="text-neutral-800 mb-4 mx-auto" />
                <p className="text-neutral-600 text-sm font-medium">Nahrajte video pre náhľad</p>
              </div>
            )}
            {/* Controls overlay */}
            {uploadedVideo && (
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity space-y-2">
                {duration > 0 && (
                  <div className="flex items-center gap-2 text-[11px] font-mono text-slate-300">
                    <span>{formatTime(currentTime)}</span>
                    <input
                      type="range"
                      min="0"
                      max={duration}
                      step="0.1"
                      value={currentTime}
                      onChange={(e) => {
                        const t = parseFloat(e.target.value);
                        if (videoRef.current) videoRef.current.currentTime = t;
                        setCurrentTime(t);
                      }}
                      className="flex-1 accent-indigo-500 h-1 cursor-pointer"
                    />
                    <span>{formatTime(duration)}</span>
                  </div>
                )}
                <div className="flex items-center justify-center gap-4">
                  <button onClick={() => seekBy(-5)} className="text-white hover:text-indigo-400" title="-5s"><SkipBack size={20} /></button>
                  <button onClick={togglePlay} className="text-white hover:text-indigo-400">{isPlaying ? <Pause size={24} /> : <Play size={24} />}</button>
                  <button onClick={() => seekBy(5)} className="text-white hover:text-indigo-400" title="+5s"><SkipForward size={20} /></button>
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
                  <motion.div animate={{ width: `${zoom}%` }} transition={{ duration: 0.25 }} className={`absolute inset-y-0 left-0 ${track.color} opacity-60`} />
                </div>
              </div>
            ))}
            {cutMarkers.length > 0 && (
              <p className="text-[10px] text-indigo-400 pt-1">
                Strihy: {cutMarkers.map(m => `${m}s`).join(', ')}
              </p>
            )}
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
              <div><label className="text-[10px] text-slate-500 uppercase">Názov</label><input value={videoName} onChange={(e) => setVideoName(e.target.value)} className="w-full bg-neutral-900 border border-neutral-800 rounded px-2 py-1.5 text-xs text-white mt-1" /></div>
              <div><label className="text-[10px] text-slate-500 uppercase">Rozlíšenie</label><input className="w-full bg-neutral-900 border border-neutral-800 rounded px-2 py-1.5 text-xs text-white mt-1" value="1920x1080" readOnly /></div>
              <div><label className="text-[10px] text-slate-500 uppercase">FPS</label><input value={fps} onChange={(e) => setFps(e.target.value)} className="w-full bg-neutral-900 border border-neutral-800 rounded px-2 py-1.5 text-xs text-white mt-1" /></div>
            </>
          )}
          {activeTab === 'effects' && (
            <div className="space-y-2">
              {Object.keys(EFFECT_FILTERS).map(effect => {
                const active = activeEffects.includes(effect);
                return (
                  <button
                    key={effect}
                    onClick={() => toggleEffect(effect)}
                    className={`w-full text-left px-3 py-2 rounded text-xs transition-colors flex items-center justify-between ${active ? 'bg-indigo-600 text-white font-semibold' : 'bg-neutral-900 hover:bg-neutral-800 text-slate-300'}`}
                  >
                    <span>{effect}</span>
                    {active && <span className="text-[10px]">ON</span>}
                  </button>
                );
              })}
            </div>
          )}
          {activeTab === 'assets' && (
            uploadedVideo ? (
              <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-3 space-y-2">
                <p className="text-xs text-white font-medium truncate">{videoName}</p>
                <button onClick={resetClip} className="text-[11px] text-red-400 hover:text-red-300">Odstrániť klip</button>
              </div>
            ) : (
              <div className="text-center py-8">
                <VideoIcon size={32} className="text-neutral-800 mx-auto mb-2" />
                <p className="text-[10px] text-slate-500">Žiadne assety</p>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}