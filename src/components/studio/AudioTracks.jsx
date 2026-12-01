import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Music, Plus, Trash2, Volume2, VolumeX, Play, Pause, Check } from 'lucide-react';

const TRACKS_KEY = 'cm_studio_tracks_v1';
const DEFAULT_TRACKS = [
  { id: '1', name: 'Background Chill.mp3', duration: '03:45', type: 'music', volume: 70, isMuted: false, freq: 220 },
  { id: '2', name: 'Intro Jingle.wav', duration: '00:12', type: 'sfx', volume: 100, isMuted: false, freq: 440 },
];

const LIBRARY_PRESETS = [
  { id: 'lib-1', name: 'Cybernetic Synth Pad', duration: '02:30', type: 'music', volume: 65, isMuted: false, freq: 196 },
  { id: 'lib-2', name: 'Podcast Transition Chime', duration: '00:05', type: 'sfx', volume: 90, isMuted: false, freq: 523.25 },
  { id: 'lib-3', name: 'Lo-Fi Ambient Bed', duration: '04:10', type: 'music', volume: 60, isMuted: false, freq: 261.63 },
];

export default function AudioTracks() {
  const [tracks, setTracks] = useState(() => {
    try {
      const saved = localStorage.getItem(TRACKS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch { /* ignore */ }
    return DEFAULT_TRACKS;
  });
  const [playingId, setPlayingId] = useState(null);
  const [showLibrary, setShowLibrary] = useState(false);
  const [autoDuckActive, setAutoDuckActive] = useState(false);
  const fileInputRef = useRef(null);
  const audioRef = useRef(null);
  const ctxRef = useRef(null);
  const oscRef = useRef(null);

  useEffect(() => {
    try {
      const serializable = tracks.map(({ url: _u, ...rest }) => rest);
      localStorage.setItem(TRACKS_KEY, JSON.stringify(serializable));
    } catch { /* ignore */ }
  }, [tracks]);

  const stopAudioEngine = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (oscRef.current) {
      try { oscRef.current.stop(); } catch { /* ignore */ }
      oscRef.current = null;
    }
  };

  useEffect(() => () => stopAudioEngine(), []);

  const toggleMute = (id) => {
    setTracks(prev => prev.map(t => t.id === id ? { ...t, isMuted: !t.isMuted } : t));
  };

  const updateVolume = (id, volume) => {
    setTracks(prev => prev.map(t => t.id === id ? { ...t, volume } : t));
  };

  const removeTrack = (id) => {
    if (playingId === id) {
      stopAudioEngine();
      setPlayingId(null);
    }
    setTracks(prev => prev.filter(t => t.id !== id));
  };

  const togglePlay = (track) => {
    if (playingId === track.id) {
      stopAudioEngine();
      setPlayingId(null);
      return;
    }
    stopAudioEngine();
    setPlayingId(track.id);
    if (track.url) {
      const audio = new Audio(track.url);
      audio.volume = track.isMuted ? 0 : (track.volume || 70) / 100;
      audio.onended = () => setPlayingId(null);
      audio.play().catch(() => setPlayingId(null));
      audioRef.current = audio;
    } else {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!ctxRef.current) ctxRef.current = new AudioCtx();
        const ctx = ctxRef.current;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = track.type === 'sfx' ? 'triangle' : 'sine';
        osc.frequency.value = track.freq || 261.63;
        gain.gain.value = track.isMuted ? 0 : ((track.volume || 70) / 100) * 0.08;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        oscRef.current = osc;
      } catch { /* ignore */ }
    }
  };

  const handleUploadTrack = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const audio = new Audio(url);
    audio.onloadedmetadata = () => {
      const totalSec = Math.round(audio.duration || 0);
      const mins = Math.floor(totalSec / 60).toString().padStart(2, '0');
      const secs = (totalSec % 60).toString().padStart(2, '0');
      setTracks(prev => [...prev, {
        id: Date.now().toString(),
        name: file.name,
        duration: `${mins}:${secs}`,
        type: 'audio',
        volume: 80,
        isMuted: false,
        url,
      }]);
    };
    e.target.value = '';
  };

  const addFromLibrary = (preset) => {
    setTracks(prev => [...prev, { ...preset, id: `${preset.id}-${Date.now()}` }]);
  };

  const activateAutoDuck = () => {
    setTracks(prev => prev.map(t => ({
      ...t,
      volume: t.type === 'music' ? 35 : 85,
      isMuted: false,
    })));
    setAutoDuckActive(true);
    setTimeout(() => setAutoDuckActive(false), 2500);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2 text-white">
            <Music className="text-indigo-500" size={20} /> Audio Tracks
          </h2>
          <p className="text-neutral-400 text-sm mt-1">Spravujte hudbu na pozadí a zvukové efekty</p>
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-xs font-medium text-white transition-colors"
        >
          <Plus size={16} /> Pridať stopu
        </button>
        <input ref={fileInputRef} type="file" accept="audio/*" className="hidden" onChange={handleUploadTrack} />
      </div>

      <div className="space-y-3">
        {tracks.length === 0 ? (
          <div className="border-2 border-dashed border-neutral-800 rounded-xl p-12 flex flex-col items-center justify-center text-neutral-500">
            <Music size={48} className="mb-4 opacity-20" />
            <p>Žiadne zvukové stopy neboli pridané</p>
          </div>
        ) : (
          tracks.map(track => (
            <motion.div
              key={track.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#111] border border-neutral-800 rounded-xl p-3 md:p-4 flex items-center gap-3 md:gap-6 group"
            >
              <div className="w-10 h-10 md:w-12 md:h-12 bg-neutral-900 rounded-lg flex items-center justify-center text-indigo-400 flex-shrink-0">
                <Music size={20} />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-white truncate">{track.name}</h3>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-[10px] px-1.5 py-0.5 bg-neutral-800 rounded text-neutral-400 uppercase font-bold">{track.type}</span>
                  <span className="text-xs text-neutral-500">{track.duration}</span>
                </div>
              </div>

              <div className="hidden md:flex items-center gap-3 w-40">
                <button onClick={() => toggleMute(track.id)} className="text-neutral-500 hover:text-white transition-colors">
                  {track.isMuted || track.volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={track.isMuted ? 0 : track.volume}
                  onChange={(e) => updateVolume(track.id, parseInt(e.target.value, 10))}
                  className="flex-1 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>

              <div className="flex items-center gap-1">
                <button onClick={() => togglePlay(track)} className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors">
                  {playingId === track.id ? <Pause size={16} /> : <Play size={16} />}
                </button>
                <button onClick={() => removeTrack(track.id)} className="p-2 text-neutral-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors">
                  <Trash2 size={16} />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
        <div className="bg-indigo-900/10 border border-indigo-500/20 p-5 rounded-2xl">
          <h4 className="font-semibold text-indigo-400 mb-1 text-sm">Knižnica zvukov</h4>
          <p className="text-xs text-neutral-400 mb-3">Vyberte si z našej bezplatnej knižnice hudby a efektov pre váš podcast.</p>
          <button onClick={() => setShowLibrary(v => !v)} className="text-xs font-bold text-white hover:text-indigo-300 transition-colors">
            {showLibrary ? 'Skryť knižnicu' : 'Prehliadať knižnicu →'}
          </button>
          {showLibrary && (
            <div className="mt-3 pt-3 border-t border-indigo-500/20 space-y-2">
              {LIBRARY_PRESETS.map(preset => (
                <div key={preset.id} className="flex items-center justify-between text-xs bg-black/40 px-2.5 py-2 rounded-lg">
                  <span className="text-neutral-200 truncate">{preset.name}</span>
                  <button onClick={() => addFromLibrary(preset)} className="text-indigo-400 hover:text-indigo-300 font-bold ml-2">+ Pridať</button>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="bg-emerald-900/10 border border-emerald-500/20 p-5 rounded-2xl">
          <h4 className="font-semibold text-emerald-400 mb-1 text-sm">AI Mixáž</h4>
          <p className="text-xs text-neutral-400 mb-3">Nechajte AI automaticky vyvážiť hlasitosť medzi hudbou a hovoreným slovom.</p>
          <button onClick={activateAutoDuck} className="text-xs font-bold text-white hover:text-emerald-300 transition-colors flex items-center gap-1">
            {autoDuckActive ? <><Check size={14} className="text-emerald-400" /> Auto-Duck aktivovaný (35% hudba)</> : 'Aktivovať Auto-Duck →'}
          </button>
        </div>
      </div>
    </div>
  );
}