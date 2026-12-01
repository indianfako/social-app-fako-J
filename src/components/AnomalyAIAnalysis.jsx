import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';

export default function AnomalyAIAnalysis({ anomaly, allAnomalies }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const runAnalysis = async () => {
    setLoading(true);
    setResult(null);

    // Build historical context from nearby anomalies of the same type
    const historical = allAnomalies
      .filter(a => a.id !== anomaly.id && a.type === anomaly.type)
      .slice(-5)
      .map(a => `- ${a.type} @ ${a.lat.toFixed(3)},${a.lng.toFixed(3)} výška:${a.altitude}m rýchlosť:${a.velocity}km/h závažnosť:${a.severity}`)
      .join('\n') || 'Žiadne historické dáta pre tento typ.';

    const prompt = `Si pokročilý systém detekcie vzdušných anomálií V5. Analyzuj nasledujúcu anomáliu a historické dáta.

AKTUÁLNA ANOMÁLIA:
- ID: ${anomaly.id}
- Typ: ${anomaly.type}
- Poloha: ${anomaly.lat.toFixed(4)}, ${anomaly.lng.toFixed(4)}
- Výška: ${anomaly.altitude} m
- Rýchlosť: ${anomaly.velocity} km/h
- Závažnosť: ${anomaly.severity}
- Čas: ${anomaly.timestamp.toLocaleString()}

HISTORICKÉ ANOMÁLIE (rovnaký typ):
${historical}

Vykonaj analýzu a vráť JSON s presne týmito poľami:
- collision_risk_score: číslo 0-100 (skóre rizika kolízie)
- risk_label: "KRITICKÉ" | "VYSOKÉ" | "STREDNÉ" | "NÍZKE"
- trajectory_prediction: string (predikcia trajektórie v 1-2 vetách)
- threat_assessment: string (hodnotenie hrozby v 1-2 vetách)
- recommended_actions: pole 3 konkrétnych reakčných postupov (strings)
- estimated_time_to_impact: string (odhadovaný čas do možného incidentu, napr. "12 minút" alebo "Nie je relevantné")`;

    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: 'object',
          properties: {
            collision_risk_score: { type: 'number' },
            risk_label: { type: 'string' },
            trajectory_prediction: { type: 'string' },
            threat_assessment: { type: 'string' },
            recommended_actions: { type: 'array', items: { type: 'string' } },
            estimated_time_to_impact: { type: 'string' },
          },
        },
      });
      setResult(response);
    } catch (e) {
      setResult({ error: 'Analýza zlyhala.' });
    }
    setLoading(false);
  };

  const riskColor = (label) => {
    if (label === 'KRITICKÉ') return '#ef4444';
    if (label === 'VYSOKÉ') return '#f97316';
    if (label === 'STREDNÉ') return '#eab308';
    return '#22c55e';
  };

  return (
    <div className="mt-2">
      {!result && !loading && (
        <button
          onClick={runAnalysis}
          className="w-full py-2 bg-purple-700 hover:bg-purple-600 text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-all border border-purple-500/40"
        >
          ⚡ Spustiť AI Analýzu
        </button>
      )}

      {loading && (
        <div className="flex items-center justify-center gap-2 py-3 bg-purple-950/40 rounded-lg border border-purple-500/30">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-3 h-3 border-2 border-purple-400 border-t-transparent rounded-full"
          />
          <span className="text-[10px] text-purple-300 uppercase tracking-wider">AI analyzuje...</span>
        </div>
      )}

      <AnimatePresence>
        {result && !result.error && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-2"
          >
            {/* Risk Score */}
            <div className="bg-black/60 p-3 rounded-lg border border-white/10">
              <p className="text-[9px] text-gray-500 uppercase mb-1 font-bold">Skóre rizika kolízie</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-white/10 rounded-full h-2">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${result.collision_risk_score}%` }}
                    transition={{ duration: 0.8 }}
                    className="h-2 rounded-full"
                    style={{ background: riskColor(result.risk_label) }}
                  />
                </div>
                <span className="text-sm font-black" style={{ color: riskColor(result.risk_label) }}>
                  {result.collision_risk_score}%
                </span>
              </div>
              <div className="flex justify-between items-center mt-1">
                <span className="text-[9px] font-black uppercase tracking-wider" style={{ color: riskColor(result.risk_label) }}>
                  {result.risk_label}
                </span>
                <span className="text-[9px] text-gray-500">Čas dopadu: {result.estimated_time_to_impact}</span>
              </div>
            </div>

            {/* Trajectory */}
            <div className="bg-blue-950/40 p-2.5 rounded-lg border border-blue-500/20">
              <p className="text-[9px] text-blue-400 uppercase mb-1 font-bold">Predikcia trajektórie</p>
              <p className="text-[10px] text-gray-300 leading-relaxed">{result.trajectory_prediction}</p>
            </div>

            {/* Threat */}
            <div className="bg-orange-950/30 p-2.5 rounded-lg border border-orange-500/20">
              <p className="text-[9px] text-orange-400 uppercase mb-1 font-bold">Hodnotenie hrozby</p>
              <p className="text-[10px] text-gray-300 leading-relaxed">{result.threat_assessment}</p>
            </div>

            {/* Actions */}
            <div className="bg-green-950/30 p-2.5 rounded-lg border border-green-500/20">
              <p className="text-[9px] text-green-400 uppercase mb-1.5 font-bold">Odporúčané reakčné postupy</p>
              <ol className="space-y-1">
                {result.recommended_actions?.map((action, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-[9px] font-black text-green-500 mt-0.5">{i + 1}.</span>
                    <p className="text-[10px] text-gray-300 leading-relaxed">{action}</p>
                  </li>
                ))}
              </ol>
            </div>

            <button
              onClick={() => setResult(null)}
              className="w-full py-1.5 bg-white/5 hover:bg-white/10 text-gray-500 hover:text-gray-300 text-[9px] uppercase tracking-wider rounded-lg transition-all"
            >
              Nová analýza
            </button>
          </motion.div>
        )}
        {result?.error && (
          <p className="text-[10px] text-red-400 text-center py-2">{result.error}</p>
        )}
      </AnimatePresence>
    </div>
  );
}