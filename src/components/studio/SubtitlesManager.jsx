import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Type, Plus, Trash2, Wand2, Play, Square, Clock, Loader2, Download } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const SUBTITLES_KEY = 'cm_studio_subtitles_v1';
const DEFAULT_SUBS = [
  { id: '1', startTime: '00:00:01', endTime: '00:00:05', text: 'Vitame všetkých poslucháčov v podcast štúdiu.' },
  { id: '2', startTime: '00:00:06', endTime: '00:00:10', text: 'Dnes sa budeme rozprávať o umelej inteligencii.' },
];

export default function SubtitlesManager() {
  const [subtitles, setSubtitles] = useState(() => {
    try {
      const saved = localStorage.getItem(SUBTITLES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch { /* ignore */ }
    return DEFAULT_SUBS;
  });
  const [showAutoGen, setShowAutoGen] = useState(false);
  const [autoGen, setAutoGen] = useState(false);
  const [scriptText, setScriptText] = useState('');
  const [speakingId, setSpeakingId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(SUBTITLES_KEY, JSON.stringify(subtitles));
    } catch { /* ignore */ }
  }, [subtitles]);

  const addSubtitle = () => {
    setSubtitles(prev => [...prev, { id: Date.now().toString(), startTime: '00:00:00', endTime: '00:00:05', text: 'Nový titulok...' }]);
  };

  const updateSubtitle = (id, field, value) => {
    setSubtitles(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const removeSubtitle = (id) => {
    setSubtitles(prev => prev.filter(s => s.id !== id));
  };

  const previewSubtitle = (sub) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (speakingId === sub.id) {
      setSpeakingId(null);
      return;
    }
    const utt = new SpeechSynthesisUtterance(sub.text);
    utt.lang = 'sk-SK';
    utt.onstart = () => setSpeakingId(sub.id);
    utt.onend = () => setSpeakingId(null);
    window.speechSynthesis.speak(utt);
  };

  const exportSrt = () => {
    const srt = subtitles
      .map((s, idx) => `${idx + 1}\n${s.startTime},000 --> ${s.endTime},000\n${s.text}\n`)
      .join('\n');
    const blob = new Blob([srt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'studio-subtitles.srt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const autoGenerate = async () => {
    if (!scriptText.trim()) return;
    setAutoGen(true);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Rozdeľ tento text na titulky s časovými značkami (5 sekúnd na každý titulok).
Text: "${scriptText}"

Formát výstupu (JSON):
{
  "subtitles": [
    {"startTime": "00:00:00", "endTime": "00:00:05", "text": "..."}
  ]
}

Každý titulok max 2 vety.`,
        response_json_schema: {
          type: "object",
          properties: {
            subtitles: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  startTime: { type: "string" },
                  endTime: { type: "string" },
                  text: { type: "string" }
                }
              }
            }
          }
        }
      });
      if (result.subtitles) {
        const newSubs = result.subtitles.map((s, i) => ({ ...s, id: Date.now().toString() + i }));
        setSubtitles(newSubs);
      }
    } catch {
      console.error('Auto-generation failed');
    }
    setAutoGen(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2 text-white"><Type className="text-indigo-500" size={20} /> Titulky</h2>
          <p className="text-neutral-400 text-sm mt-1">Generujte a upravujte titulky pre váš podcast</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowAutoGen(v => !v)} className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-xs font-medium text-white transition-colors">
            <Wand2 size={16} /> Auto-generovať
          </button>
          <button onClick={addSubtitle} className="flex items-center gap-1.5 px-3 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-xs font-medium text-white transition-colors">
            <Plus size={16} /> Pridať
          </button>
          {subtitles.length > 0 && (
            <button onClick={exportSrt} className="flex items-center gap-1.5 px-3 py-2 bg-emerald-700 hover:bg-emerald-600 rounded-lg text-xs font-medium text-white transition-colors">
              <Download size={14} /> .SRT
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showAutoGen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="bg-neutral-900 border border-indigo-900/50 rounded-lg p-4 space-y-2">
              <textarea value={scriptText} onChange={(e) => setScriptText(e.target.value)} placeholder="Vložte text podcastu pre automatické rozdelenie na titulky..." rows={3} className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-sm text-white focus:border-indigo-500 outline-none resize-none" />
              <button onClick={autoGenerate} disabled={!scriptText.trim() || autoGen} className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold disabled:opacity-50">
                {autoGen ? <Loader2 size={14} className="animate-spin" /> : <Wand2 size={14} />} Generovať titulky
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-3">
        {subtitles.length === 0 ? (
          <div className="border-2 border-dashed border-neutral-800 rounded-xl p-12 flex flex-col items-center text-neutral-500">
            <Type size={48} className="mb-4 opacity-20" />
            <p>Žiadne titulky neboli pridané</p>
          </div>
        ) : (
          subtitles.map(sub => (
            <div key={sub.id} className="bg-[#111] border border-neutral-800 rounded-xl p-4 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-neutral-900 border border-neutral-800 rounded px-2 py-1.5">
                  <Clock size={12} className="text-neutral-500" />
                  <input type="text" value={sub.startTime} onChange={(e) => updateSubtitle(sub.id, 'startTime', e.target.value)} className="bg-transparent text-xs w-14 focus:outline-none text-neutral-300" />
                  <span className="text-neutral-600">→</span>
                  <input type="text" value={sub.endTime} onChange={(e) => updateSubtitle(sub.id, 'endTime', e.target.value)} className="bg-transparent text-xs w-14 focus:outline-none text-neutral-300" />
                </div>
                <div className="flex-1" />
                <button
                  onClick={() => previewSubtitle(sub)}
                  className={`p-1.5 rounded-lg transition-colors ${speakingId === sub.id ? 'bg-indigo-600 text-white' : 'text-neutral-500 hover:text-white hover:bg-neutral-800'}`}
                  title="Prehrať nahlas"
                >
                  {speakingId === sub.id ? <Square size={14} /> : <Play size={14} />}
                </button>
                <button onClick={() => removeSubtitle(sub.id)} className="p-1.5 text-neutral-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"><Trash2 size={14} /></button>
              </div>
              <textarea value={sub.text} onChange={(e) => updateSubtitle(sub.id, 'text', e.target.value)} rows={2} className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none" />
            </div>
          ))
        )}
      </div>
    </div>
  );
}