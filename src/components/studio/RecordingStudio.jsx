import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mic, Square, Play, Pause, Download, Trash2, Radio } from 'lucide-react';

export default function RecordingStudio() {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordings, setRecordings] = useState([]);
  const [playingId, setPlayingId] = useState(null);
  const [permissionError, setPermissionError] = useState(null);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);
  const startTimeRef = useRef(0);
  const streamRef = useRef(null);
  const audioRefs = useRef({});

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    };
  }, []);

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const startRecording = async () => {
    setPermissionError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      startTimeRef.current = Date.now();

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        const elapsedSec = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
        setRecordings(prev => [...prev, { id: Date.now(), url, name: `Recording ${prev.length + 1}`, date: new Date(), duration: elapsedSec }]);
        stream.getTracks().forEach(t => t.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => setRecordingTime(p => p + 1), 1000);
    } catch {
      setPermissionError('Prístup k mikrofónu zamietnutý. Povoľte mikrofón v nastaveniach prehliadača.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const togglePlay = (id) => {
    const audio = audioRefs.current[id];
    if (!audio) return;
    if (playingId === id) {
      audio.pause();
      setPlayingId(null);
    } else {
      Object.values(audioRefs.current).forEach(a => { if (a && a !== audio) a.pause(); });
      audio.play();
      setPlayingId(id);
    }
  };

  const deleteRecording = (id) => {
    const target = recordings.find(r => r.id === id);
    if (target?.url) URL.revokeObjectURL(target.url);
    setRecordings(prev => prev.filter(r => r.id !== id));
    if (playingId === id) setPlayingId(null);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {permissionError && (
        <div className="p-3 bg-red-900/30 border border-red-700/50 rounded-lg text-red-300 text-sm">{permissionError}</div>
      )}

      <div className="flex flex-col items-center gap-4 py-8">
        <motion.button
          onClick={isRecording ? stopRecording : startRecording}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all ${isRecording ? 'bg-red-600 shadow-xl shadow-red-600/50' : 'bg-indigo-600 shadow-xl shadow-indigo-600/50'}`}
        >
          {isRecording && (
            <>
              <motion.div animate={{ scale: [1, 2, 1], opacity: [0.5, 0, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }} className="absolute inset-0 rounded-full bg-red-500" />
              <motion.div animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0, 0.3] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }} className="absolute inset-0 rounded-full bg-red-400" />
            </>
          )}
          {isRecording ? <Square size={24} className="text-white relative z-10" /> : <Mic size={28} className="text-white relative z-10" />}
        </motion.button>
        <div className="text-center">
          <p className="text-2xl font-mono font-bold text-white">{formatTime(recordingTime)}</p>
          <p className="text-xs text-slate-500 uppercase tracking-wider">{isRecording ? 'Nahrávam...' : 'Pripravený'}</p>
        </div>
        {isRecording && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-red-900/30 border border-red-700/50 rounded-full">
            <Radio size={12} className="text-red-400 animate-pulse" />
            <span className="text-xs text-red-300 font-medium">LIVE</span>
          </div>
        )}
      </div>

      {recordings.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Nahrávky ({recordings.length})</h3>
          {recordings.map(rec => (
            <div key={rec.id} className="flex items-center gap-3 bg-neutral-900 border border-neutral-800 rounded-lg p-3">
              <button onClick={() => togglePlay(rec.id)} className="text-indigo-400 hover:text-indigo-300">
                {playingId === rec.id ? <Pause size={16} /> : <Play size={16} />}
              </button>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white">{rec.name}</p>
                <p className="text-[10px] text-slate-500">{rec.date.toLocaleString('sk-SK')} · {formatTime(rec.duration)}</p>
              </div>
              <a href={rec.url} download={`${rec.name}.webm`} className="text-slate-500 hover:text-indigo-400"><Download size={14} /></a>
              <button onClick={() => deleteRecording(rec.id)} className="text-slate-500 hover:text-red-500"><Trash2 size={14} /></button>
              <audio ref={el => audioRefs.current[rec.id] = el} src={rec.url} onEnded={() => setPlayingId(null)} className="hidden" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}