import { useState } from 'react';
import { motion } from 'framer-motion';
import { Cpu, Loader2, Download, Play, Pause, FileText, Volume2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function AIPodcastEngine() {
  const [topic, setTopic] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [generatingAudio, setGeneratingAudio] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const generateScript = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setResult('');
    setAudioUrl(null);
    try {
      const text = await base44.integrations.Core.InvokeLLM({
        prompt: `Vytvor profesionálny podcastový scenár v slovenčine na tému: "${topic}".
Dĺžka: 3-5 minút.
Štruktúra:
1. [ÚVOD] — moderátor predstaví tému a hosťa
2. [HLAVNÁ ČASŤ] — dialóg medzi moderátorom (M:) a hosťom (H:), zaujímavé fakty, príklady
3. [ZÁVER] — zhrnutie, výzva pre poslucháčov

Použi živý, prirodzený rozhovor. Bez markdown formátovania.`,
      });
      setResult(text);
    } catch {
      setResult('Generovanie zlyhalo. Skúste znova.');
    }
    setLoading(false);
  };

  const generateAudio = async () => {
    if (!result) return;
    setGeneratingAudio(true);
    try {
      const { url } = await base44.integrations.Core.GenerateSpeech({ text: result.slice(0, 5000), voice: 'storm' });
      setAudioUrl(url);
    } catch {
      console.error('TTS generation failed');
    }
    setGeneratingAudio(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Cpu size={18} className="text-indigo-400" />
        <h2 className="text-lg font-bold text-white">AI Podcast Engine</h2>
      </div>
      <p className="text-sm text-slate-400">Zadaj tému a AI vytvorí kompletný podcastový scenár s možnosťou syntézy reči.</p>

      <textarea
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        placeholder="Napr.: Budúcnosť umelej inteligencie v školstve..."
        rows={3}
        className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-3 text-sm text-white focus:border-indigo-500 outline-none resize-none"
      />

      <motion.button
        onClick={generateScript}
        disabled={!topic.trim() || loading}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-2.5 rounded-lg text-sm font-bold hover:bg-indigo-500 disabled:opacity-50 transition-all"
      >
        {loading ? <Loader2 size={16} className="animate-spin" /> : <FileText size={16} />}
        {loading ? 'Generujem scenár...' : 'Generovať podcast scenár'}
      </motion.button>

      {result && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          <div className="bg-neutral-900 border border-indigo-900/50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Scenár</span>
              <button onClick={() => navigator.clipboard?.writeText(result)} className="text-slate-500 hover:text-indigo-400 text-xs">Kopírovať</button>
            </div>
            <pre className="text-sm text-slate-200 whitespace-pre-wrap font-sans leading-relaxed max-h-64 overflow-y-auto">{result}</pre>
          </div>

          <motion.button
            onClick={generateAudio}
            disabled={generatingAudio}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white py-2.5 rounded-lg text-sm font-bold hover:bg-emerald-500 disabled:opacity-50 transition-all"
          >
            {generatingAudio ? <Loader2 size={16} className="animate-spin" /> : <Volume2 size={16} />}
            {generatingAudio ? 'Generujem audio...' : 'Syntetizovať reč (TTS)'}
          </motion.button>

          {audioUrl && (
            <div className="bg-neutral-900 border border-emerald-900/50 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <button onClick={() => {
                  const audio = document.getElementById('tts-audio');
                  if (isPlaying) { audio.pause(); setIsPlaying(false); }
                  else { audio.play(); setIsPlaying(true); }
                }} className="text-emerald-400 hover:text-emerald-300">
                  {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                </button>
                <span className="text-sm text-slate-400">AI generovaný podcast</span>
              </div>
              <audio id="tts-audio" src={audioUrl} onEnded={() => setIsPlaying(false)} className="w-full" controls />
              <a href={audioUrl} download="ai-podcast.mp3" className="mt-2 flex items-center gap-1 text-xs text-slate-500 hover:text-emerald-400">
                <Download size={12} /> Stiahnuť MP3
              </a>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}