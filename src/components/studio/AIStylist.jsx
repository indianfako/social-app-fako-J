import { useState } from 'react';
import { motion } from 'framer-motion';
import { Wand2, Loader2, Palette, Check } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const STYLES = [
  { id: 'modern', label: 'Moderný', desc: 'Čisté línie, mininalistický', colors: ['#6366f1', '#0a0a0a', '#ffffff'] },
  { id: 'retro', label: 'Retro', desc: 'Vintage 80s, neon', colors: ['#f59e0b', '#7c3aed', '#1e1b4b'] },
  { id: 'cinematic', label: 'Cinematic', desc: 'Filmový look, dramatický', colors: ['#0f172a', '#dc2626', '#fbbf24'] },
  { id: 'podcast', label: 'Podcast', desc: 'Teplé, profesionálne', colors: ['#92400e', '#fbbf24', '#fef3c7'] },
  { id: 'gaming', label: 'Gaming', desc: 'Neon, energický', colors: ['#06b6d4', '#a855f7', '#0f172a'] },
  { id: 'nature', label: 'Príroda', desc: 'Zelený, organický', colors: ['#16a34a', '#86efac', '#052e16'] },
];

export default function AIStylist() {
  const [selected, setSelected] = useState('modern');
  const [customPrompt, setCustomPrompt] = useState('');
  const [suggestion, setSuggestion] = useState(null);
  const [loading, setLoading] = useState(false);

  const generateStyle = async () => {
    setLoading(true);
    setSuggestion(null);
    try {
      const styleLabel = STYLES.find(s => s.id === selected)?.label || 'Moderný';
      const text = await base44.integrations.Core.InvokeLLM({
        prompt: `Ako AI stylista pre podcast štúdio, navrhni kompletný vizuálny štýl.
Štýl: ${styleLabel}
${customPrompt ? `Dodatočné požiadavky: ${customPrompt}` : ''}

Navrhni:
1. Farebnú paletu (3-5 farieb s hex kódmi)
2. Typografiu (hlavička + text)
3. Rozmiestnenie prvkov
4. Špeciálne efekty alebo textúry

Odpovedz v slovenčine, stručne a konkrétne.`,
        response_json_schema: {
          type: "object",
          properties: {
            palette: { type: "array", items: { type: "string" } },
            typography: { type: "string" },
            layout: { type: "string" },
            effects: { type: "string" }
          }
        }
      });
      setSuggestion(text);
    } catch {
      console.error('AI styling failed');
    }
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <Wand2 size={18} className="text-indigo-400" />
        <h2 className="text-lg font-bold text-white">AI Stylista</h2>
      </div>
      <p className="text-sm text-slate-400">Vyberte vizuálny štýl pre váš podcast alebo nechajte AI navrhnúť custom.</p>

      {/* Style grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {STYLES.map(style => (
          <motion.button
            key={style.id}
            onClick={() => setSelected(style.id)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className={`relative p-3 rounded-xl border-2 transition-all text-left ${selected === style.id ? 'border-indigo-500 bg-indigo-950/30' : 'border-neutral-800 bg-neutral-900 hover:border-neutral-700'}`}
          >
            <div className="flex gap-1 mb-2">
              {style.colors.map((color, i) => (
                <div key={i} className="w-6 h-6 rounded-full" style={{ backgroundColor: color }} />
              ))}
            </div>
            <p className="text-sm font-bold text-white">{style.label}</p>
            <p className="text-[10px] text-slate-500">{style.desc}</p>
            {selected === style.id && (
              <div className="absolute top-2 right-2 w-5 h-5 bg-indigo-500 rounded-full flex items-center justify-center">
                <Check size={12} className="text-white" />
              </div>
            )}
          </motion.button>
        ))}
      </div>

      {/* Custom prompt */}
      <div>
        <label className="text-xs text-slate-500 uppercase tracking-wider mb-1 block">Vlastné požiadavky (voliteľné)</label>
        <textarea value={customPrompt} onChange={(e) => setCustomPrompt(e.target.value)} placeholder="Napr.: chcem tmavé pozadie s neonovými akcentmi..." rows={2} className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-indigo-500 outline-none resize-none" />
      </div>

      <motion.button
        onClick={generateStyle}
        disabled={loading}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-2.5 rounded-lg text-sm font-bold hover:bg-indigo-500 disabled:opacity-50 transition-all"
      >
        {loading ? <Loader2 size={16} className="animate-spin" /> : <Palette size={16} />}
        {loading ? 'Navrhujem...' : 'Generovať štýl'}
      </motion.button>

      {suggestion && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-neutral-900 border border-indigo-900/50 rounded-lg p-4 space-y-3">
          <div>
            <p className="text-xs font-bold text-indigo-400 uppercase mb-2">Farebná paleta</p>
            <div className="flex gap-2">
              {suggestion.palette?.map((color, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div className="w-12 h-12 rounded-lg border border-neutral-700" style={{ backgroundColor: color }} />
                  <span className="text-[9px] text-slate-500 font-mono">{color}</span>
                </div>
              ))}
            </div>
          </div>
          {suggestion.typography && <div><p className="text-xs font-bold text-indigo-400 uppercase mb-1">Typografia</p><p className="text-sm text-slate-300">{suggestion.typography}</p></div>}
          {suggestion.layout && <div><p className="text-xs font-bold text-indigo-400 uppercase mb-1">Rozmiestnenie</p><p className="text-sm text-slate-300">{suggestion.layout}</p></div>}
          {suggestion.effects && <div><p className="text-xs font-bold text-indigo-400 uppercase mb-1">Efekty</p><p className="text-sm text-slate-300">{suggestion.effects}</p></div>}
        </motion.div>
      )}
    </div>
  );
}