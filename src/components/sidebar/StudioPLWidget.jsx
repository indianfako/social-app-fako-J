import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Square, Play, Pause, Radio, Cpu, Loader2, ExternalLink, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';

export default function StudioPLWidget() {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioUrl, setAudioUrl] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [aiResult, setAiResult] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        stream.getTracks().forEach(t => t.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => setRecordingTime(p => p + 1), 1000);
    } catch (err) {
      console.error('Mic access failed:', err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const generatePodcast = async () => {
    if (!aiTopic.trim()) return;
    setAiLoading(true);
    setAiResult('');
    try {
      const text = await base44.integrations.Core.InvokeLLM({
        prompt: `Vytvor krátky podcastový scenár (2-3 minúty) v slovenčine na tému: "${aiTopic}".
Štruktúra:
1. Úvod (predstavenie témy, 2-3 vety)
2. Hlavná časť (diskusia, fakty, zaujímavosti)
3. Záver (zhrnutie, výzva pre poslucháčov)

Formát: označ sekcie [MODERÁTOR] a [HOST]. Text priamo, bez markdown formátovania.`,
      });
      setAiResult(text);
    } catch {
      setAiResult('Generovanie zlyhalo. Skúste znova.');
    }
    setAiLoading(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-black/60 backdrop-blur-sm border border-indigo-900/50 rounded-xl p-3 space-y-3"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-indigo-600 flex items-center justify-center">
            <Mic size={12} className="text-white" />
          </div>
          <span className="text-[10px] font-bold text-white uppercase tracking-wider">Studio PL</span>
        </div>
        <Link to="/studio" className="text-indigo-400 hover:text-indigo-300 transition-colors">
          <ExternalLink size={12} />
        </Link>
      </div>

      {/* Recording section */}
      <div className="flex flex-col items-center gap-2 py-1">
        <button
          onClick={isRecording ? stopRecording : startRecording}
          className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-all ${
            isRecording
              ? 'bg-red-600 shadow-lg shadow-red-600/50'
              : 'bg-indigo-700 hover:bg-indigo-600 shadow-lg shadow-indigo-700/50'
          }`}
        >
          {isRecording && (
            <motion.div
              animate={{ scale: [1, 1.8, 1], opacity: [0.6, 0, 0.6] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="absolute inset-0 rounded-full bg-red-500"
            />
          )}
          {isRecording ? <Square size={16} className="text-white relative z-10" /> : <Mic size={18} className="text-white relative z-10" />}
        </button>
        <span className="text-[10px] text-slate-400 font-mono">
          {isRecording ? `● ${formatTime(recordingTime)}` : audioUrl ? 'Nahraté' : 'Stlač pre nahrávanie'}
        </span>
      </div>

      {/* Playback */}
      {audioUrl && (
        <div className="flex items-center gap-2 bg-slate-900/50 rounded-lg p-2">
          <button onClick={togglePlay} className="text-indigo-400 hover:text-indigo-300">
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          </button>
          <audio ref={audioRef} src={audioUrl} onEnded={() => setIsPlaying(false)} className="flex-1 h-6" controls={false} />
          <a href={audioUrl} download="recording.webm" className="text-slate-500 hover:text-indigo-400">
            <Download size={12} />
          </a>
        </div>
      )}

      {/* AI Podcast toggle */}
      <button
        onClick={() => setShowAI(!showAI)}
        className={`w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
          showAI ? 'bg-indigo-700 text-white' : 'bg-slate-900/50 border border-indigo-900/50 text-indigo-400'
        }`}
      >
        <Cpu size={11} />
        AI Podcast
      </button>

      <AnimatePresence>
        {showAI && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden space-y-2"
          >
            <input
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              placeholder="Téma podcastu..."
              className="w-full bg-black border border-indigo-900 rounded-lg px-2.5 py-1.5 text-[10px] text-slate-200 focus:border-indigo-500 outline-none"
            />
            <button
              onClick={generatePodcast}
              disabled={!aiTopic.trim() || aiLoading}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-indigo-600 text-white rounded-lg text-[10px] font-bold hover:bg-indigo-500 disabled:opacity-50 transition-all"
            >
              {aiLoading ? <Loader2 size={11} className="animate-spin" /> : <Radio size={11} />}
              {aiLoading ? 'Generujem...' : 'Generovať'}
            </button>
            {aiResult && (
              <div className="bg-slate-900/50 border border-indigo-900/30 rounded-lg p-2 max-h-32 overflow-y-auto">
                <p className="text-[9px] text-slate-300 whitespace-pre-wrap leading-relaxed">{aiResult}</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}