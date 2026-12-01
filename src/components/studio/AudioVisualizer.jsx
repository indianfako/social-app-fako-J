import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Activity, Mic, Square, Image as ImageIcon } from 'lucide-react';

export default function AudioVisualizer() {
  const [isRecording, setIsRecording] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [bgImage, setBgImage] = useState(null);

  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animFrameRef = useRef(null);
  const fileInputRef = useRef(null);
  const bgImgObjRef = useRef(null);
  const [bgVersion, setBgVersion] = useState(0);

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') audioContextRef.current.close();
    };
  }, []);

  useEffect(() => {
    if (!bgImage) {
      bgImgObjRef.current = null;
      return;
    }
    const img = new Image();
    img.src = bgImage;
    img.onload = () => {
      bgImgObjRef.current = img;
      setBgVersion((v) => v + 1);
    };
    return () => {
      URL.revokeObjectURL(bgImage);
    };
  }, [bgImage]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;
      audioContextRef.current = audioContext;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const update = () => {
        analyser.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
        setAudioLevel(avg);
        animFrameRef.current = requestAnimationFrame(update);
      };
      update();
      setIsRecording(true);
    } catch (err) {
      console.error('Mic access failed:', err);
    }
  };

  const stopRecording = () => {
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    setIsRecording(false);
    setAudioLevel(0);
  };

  const handleBgUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBgImage(URL.createObjectURL(file));
  };

  // Draw on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    if (bgImgObjRef.current) {
      ctx.drawImage(bgImgObjRef.current, 0, 0, w, h);
    } else {
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, w, h);
    }

    // Grid
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < w; i += 40) { ctx.moveTo(i, 0); ctx.lineTo(i, h); }
    for (let i = 0; i < h; i += 40) { ctx.moveTo(0, i); ctx.lineTo(w, i); }
    ctx.stroke();

    // Bars
    const barCount = 32;
    const barWidth = (w - 40) / barCount;
    for (let i = 0; i < barCount; i++) {
      const height = isRecording ? Math.max(4, (audioLevel / 255) * (h - 80) * (0.4 + Math.random() * 0.6)) : 4;
      const gradient = ctx.createLinearGradient(0, h - 40, 0, h - 40 - height);
      gradient.addColorStop(0, '#4f46e5');
      gradient.addColorStop(1, '#818cf8');
      ctx.fillStyle = gradient;
      ctx.fillRect(20 + i * barWidth, h - 40 - height, barWidth - 2, height);
    }
  }, [audioLevel, isRecording, bgVersion]);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <Activity size={18} className="text-indigo-400" />
        <h2 className="text-lg font-bold text-white">Audio Vizualizér</h2>
      </div>

      <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
        <canvas ref={canvasRef} width={640} height={360} className="w-full" />
      </div>

      <div className="flex items-center justify-center gap-3">
        <button
          onClick={isRecording ? stopRecording : startRecording}
          className={`px-6 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${isRecording ? 'bg-red-600 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-500'}`}
        >
          {isRecording ? <Square size={16} /> : <Mic size={16} />}
          {isRecording ? 'Stop' : 'Štart vizualizácie'}
        </button>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="px-4 py-2.5 rounded-lg text-sm font-bold bg-neutral-800 text-slate-300 hover:bg-neutral-700 flex items-center gap-2 transition-all"
        >
          <ImageIcon size={16} /> Pozadie
        </button>
        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleBgUpload} />
      </div>

      {/* Live bars preview */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 h-32 flex items-end justify-center gap-1">
        {[...Array(32)].map((_, i) => {
          const height = isRecording ? Math.max(4, (audioLevel / 255) * 96 * (0.5 + Math.random() * 0.5)) : 4;
          return <motion.div key={i} animate={{ height: isRecording ? height : 4 }} transition={{ duration: 0.05 }} className="w-2 bg-gradient-to-t from-indigo-600 to-indigo-400 rounded-full" style={{ height: 4 }} />;
        })}
      </div>
    </div>
  );
}