import { useState, useRef, useEffect } from 'react';
import { Radio, Square, Video, Eye, MessageCircle } from 'lucide-react';

export default function LiveStream() {
  const [isLive, setIsLive] = useState(false);
  const [viewers, setViewers] = useState(0);
  const [duration, setDuration] = useState(0);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const formatTime = (s) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const startStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setIsLive(true);
      setDuration(0);
      setViewers(Math.floor(Math.random() * 50) + 1);
      timerRef.current = setInterval(() => {
        setDuration(p => p + 1);
        setViewers(v => v + Math.floor(Math.random() * 5) - 2);
      }, 1000);
    } catch (err) {
      console.error('Camera/mic access failed:', err);
    }
  };

  const stopStream = () => {
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    if (timerRef.current) clearInterval(timerRef.current);
    setIsLive(false);
  };

  const sendMessage = () => {
    if (!input.trim()) return;
    setMessages(prev => [...prev, { id: Date.now(), user: 'Ja', text: input, time: new Date() }]);
    setInput('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex items-center gap-2">
        <Radio size={18} className="text-indigo-400" />
        <h2 className="text-lg font-bold text-white">Live Stream</h2>
        {isLive && (
          <span className="flex items-center gap-1 px-2 py-0.5 bg-red-600 text-white text-[10px] font-bold rounded-full">
            <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" /> LIVE
          </span>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        {/* Video preview */}
        <div className="flex-1 space-y-3">
          <div className="aspect-video bg-black rounded-xl border border-neutral-800 overflow-hidden relative">
            <video ref={videoRef} autoPlay muted className="w-full h-full object-cover" />
            {!isLive && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <Video size={48} className="text-neutral-800 mx-auto mb-2" />
                  <p className="text-slate-600 text-sm">Stream nie je aktívny</p>
                </div>
              </div>
            )}
            {isLive && (
              <div className="absolute top-3 left-3 flex items-center gap-2">
                <span className="px-2 py-1 bg-red-600 text-white text-[10px] font-bold rounded">LIVE</span>
                <span className="flex items-center gap-1 px-2 py-1 bg-black/60 text-white text-[10px] rounded">
                  <Eye size={10} /> {viewers}
                </span>
                <span className="px-2 py-1 bg-black/60 text-white text-[10px] font-mono rounded">{formatTime(duration)}</span>
              </div>
            )}
          </div>

          <button
            onClick={isLive ? stopStream : startStream}
            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all ${isLive ? 'bg-red-600 text-white hover:bg-red-500' : 'bg-indigo-600 text-white hover:bg-indigo-500'}`}
          >
            {isLive ? <><Square size={16} /> Zastaviť stream</> : <><Radio size={16} /> Spustiť stream</>}
          </button>
        </div>

        {/* Chat */}
        <div className="w-full lg:w-72 flex flex-col bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden h-80 lg:h-auto">
          <div className="p-3 border-b border-neutral-800 flex items-center gap-2">
            <MessageCircle size={14} className="text-indigo-400" />
            <span className="text-xs font-bold text-white">Live Chat</span>
            <span className="ml-auto text-[10px] text-slate-500">{messages.length} správ</span>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {messages.length === 0 ? (
              <p className="text-center text-[10px] text-slate-600 py-4">Žiadne správy</p>
            ) : (
              messages.map(msg => (
                <div key={msg.id} className="text-xs">
                  <span className="font-bold text-indigo-400">{msg.user}:</span>{' '}
                  <span className="text-slate-300">{msg.text}</span>
                </div>
              ))
            )}
          </div>
          <div className="p-2 border-t border-neutral-800 flex gap-1">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Správa..."
              className="flex-1 bg-neutral-950 border border-neutral-800 rounded px-2 py-1.5 text-xs text-white focus:border-indigo-500 outline-none"
            />
            <button onClick={sendMessage} className="px-2 py-1.5 bg-indigo-600 text-white rounded text-xs font-bold hover:bg-indigo-500">→</button>
          </div>
        </div>
      </div>
    </div>
  );
}