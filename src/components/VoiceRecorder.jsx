import { motion } from 'framer-motion';
import { Mic, Square } from 'lucide-react';
import { useState, useRef } from 'react';

export default function VoiceRecorder({ onRecordingComplete, disabled }) {
  const [isRecording, setIsRecording] = useState(false);
  const [micError, setMicError] = useState('');
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const startRecording = async () => {
    setMicError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const audioFile = new File([audioBlob], `voice-${Date.now()}.webm`, { type: 'audio/webm' });
        onRecordingComplete(audioFile);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Mikrofón nie je dostupný:', error);
      setMicError('Mikrofón nie je dostupný');
      setTimeout(() => setMicError(''), 4000);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="relative flex items-center">
      <motion.button
        onClick={isRecording ? stopRecording : startRecording}
        disabled={disabled}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`px-4 py-3 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 ${
          isRecording
            ? 'bg-red-600 text-white border border-red-500 animate-pulse'
            : 'bg-purple-900/50 border border-purple-700 text-purple-300 hover:bg-purple-800/50'
        }`}
        title={micError || (isRecording ? 'Zastaviť nahrávanie' : 'Hlasové nahrávanie')}
      >
        {isRecording ? (
          <>
            <Square size={18} />
            <span className="text-xs">STOP</span>
          </>
        ) : (
          <Mic size={18} />
        )}
      </motion.button>
      {micError && (
        <span className="absolute -top-7 right-0 whitespace-nowrap bg-red-950 border border-red-700 text-red-300 text-[10px] px-2 py-0.5 rounded">
          {micError}
        </span>
      )}
    </div>
  );
}