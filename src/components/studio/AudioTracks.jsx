import { useState } from 'react';
import { motion } from 'framer-motion';
import { Music, Plus, Trash2, Volume2, VolumeX, Play, Pause } from 'lucide-react';

export default function AudioTracks() {
  const [tracks, setTracks] = useState([
    { id: '1', name: 'Background Chill.mp3', duration: '03:45', type: 'music', volume: 70, isMuted: false },
    { id: '2', name: 'Intro Jingle.wav', duration: '00:12', type: 'sfx', volume: 100, isMuted: false },
  ]);
  const [playingId, setPlayingId] = useState(null);

  const toggleMute = (id) => {
    setTracks(tracks.map(t => t.id === id ? { ...t, isMuted: !t.isMuted } : t));
  };

  const updateVolume = (id, volume) => {
    setTracks(tracks.map(t => t.id === id ? { ...t, volume } : t));
  };

  const removeTrack = (id) => {
    setTracks(tracks.filter(t => t.id !== id));
  };

  const togglePlay = (id) => {
    setPlayingId(playingId === id ? null : id);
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
        <button className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-xs font-medium text-white transition-colors">
          <Plus size={16} /> Pridať stopu
        </button>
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
                  onChange={(e) => updateVolume(track.id, parseInt(e.target.value))}
                  className="flex-1 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>

              <div className="flex items-center gap-1">
                <button onClick={() => togglePlay(track.id)} className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors">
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
          <button className="text-xs font-bold text-white hover:text-indigo-300 transition-colors">Prehliadať knižnicu &rarr;</button>
        </div>
        <div className="bg-emerald-900/10 border border-emerald-500/20 p-5 rounded-2xl">
          <h4 className="font-semibold text-emerald-400 mb-1 text-sm">AI Mixáž</h4>
          <p className="text-xs text-neutral-400 mb-3">Nechajte AI automaticky vyvážiť hlasitosť medzi hudbou a hovoreným slovom.</p>
          <button className="text-xs font-bold text-white hover:text-emerald-300 transition-colors">Aktivovať Auto-Duck &rarr;</button>
        </div>
      </div>
    </div>
  );
}