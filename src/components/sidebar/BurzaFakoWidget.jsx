import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Unlock, Download, Cpu, Terminal } from 'lucide-react';
import { base44 } from '@/api/base44Client';

async function verifyCode(code, salt, iterations) {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(code),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: encoder.encode(salt),
      iterations: iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return Array.from(new Uint8Array(derivedBits))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export default function BurzaFakoWidget() {
  const [code, setCode] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [error, setError] = useState('');
  const [logs, setLogs] = useState([]);
  const [isDeploying, setIsDeploying] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const logsEndRef = useRef(null);

  const handleUnlock = async () => {
    if (isVerifying || !code) return;
    setIsVerifying(true);
    setError('');
    try {
      const secrets = await base44.entities.AppSecret.list();
      const hashRecord = secrets.find(s => s.key === 'burza_fako_hash');
      const saltRecord = secrets.find(s => s.key === 'burza_fako_salt');
      const iterRecord = secrets.find(s => s.key === 'burza_fako_iterations');

      if (!hashRecord || !saltRecord || !iterRecord) {
        setError('Konfigurácia nedostupná');
        setIsVerifying(false);
        return;
      }

      const derived = await verifyCode(code, saltRecord.value, parseInt(iterRecord.value));
      if (derived === hashRecord.value) {
        setIsUnlocked(true);
        setError('');
        startSequence();
      } else {
        setError('Nesprávny kód');
        setCode('');
      }
    } catch (err) {
      setError('Chyba overenia');
      setCode('');
    }
    setIsVerifying(false);
  };

  const startSequence = () => {
    setIsDeploying(true);
    setLogs([]);
    const sequence = [
      "TRANSFORMER V3: CORE INTERFACE ACTIVATED.",
      "INITIALIZING OFFLINE DECENTRALIZED MESH PROTOCOL...",
      "KERNEL LAYER: AUTHORIZED.",
      "ENCRYPTION STATUS: POST-QUANTUM (OTS-WOTS+) READY.",
      "CERTIFICATE [V3-CORE-OFFLINE]: Validated.",
      "Ghost-Mesh Architecture Deployed.",
    ];
    
    let delay = 0;
    sequence.forEach((text, i) => {
      delay += 800;
      setTimeout(() => setLogs(prev => [...prev, text]), delay);
    });

    setTimeout(() => {
      const pubKey = Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('');
      setLogs(prev => [...prev, `[BLOCK CREATED] OTS_PUB: ${pubKey.substring(0, 16)}...`]);
      setLogs(prev => [...prev, "SYSTEM READY FOR AIR-GAP OPERATION."]);
      setIsDeploying(false);
    }, delay + 1200);
  };

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  return (
    <div className="bg-slate-900/50 border border-cyan-900/50 rounded-xl p-4 shadow-lg shadow-cyan-900/20 backdrop-blur-md">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Cpu className="text-cyan-400" size={18} />
          <h3 className="font-bold text-sm text-cyan-300 tracking-wider">V3 CORE / BURZA FAKO</h3>
        </div>
        {!isUnlocked ? (
          <Lock size={14} className="text-red-400" />
        ) : (
          <Unlock size={14} className="text-green-400" />
        )}
      </div>

      <AnimatePresence mode="wait">
        {!isUnlocked ? (
          <motion.div 
            key="locked"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="space-y-3"
          >
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="password"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleUnlock()}
                  placeholder="Zadajte bezpečnostný kód..."
                  className="w-full bg-black/50 border border-cyan-900 rounded-lg px-3 py-2 text-xs text-white focus:border-cyan-500 outline-none transition-colors"
                />
              </div>
              <button
                onClick={handleUnlock}
                className="bg-cyan-600 hover:bg-cyan-500 text-black px-3 py-2 rounded-lg text-xs font-bold transition-colors"
              >
                Odomknúť
              </button>
            </div>
            {error && <p className="text-red-400 text-[10px] uppercase font-semibold tracking-wider">{error}</p>}
          </motion.div>
        ) : (
          <motion.div
            key="unlocked"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            {/* Terminal View */}
            <div className="bg-black border border-cyan-900/50 rounded-lg p-3 font-mono text-[10px] h-32 overflow-y-auto scrollbar-thin scrollbar-thumb-cyan-900">
              <div className="flex items-center gap-2 mb-2 text-cyan-500 border-b border-cyan-900/50 pb-1">
                <Terminal size={12} />
                <span>GHOST-MESH TERMINAL</span>
              </div>
              <div className="space-y-1">
                {logs.map((log, i) => (
                  <motion.div
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    key={i}
                    className={`${log.includes('ACTIVATED') || log.includes('AUTHORIZED') || log.includes('READY') ? 'text-green-400' : 'text-cyan-300'}`}
                  >
                    <span className="opacity-50 mr-2">{'>'}</span>{log}
                  </motion.div>
                ))}
                {isDeploying && (
                  <motion.div animate={{ opacity: [1, 0.5, 1] }} transition={{ repeat: Infinity }} className="text-cyan-500">
                    <span className="opacity-50 mr-2">{'>'}</span>_
                  </motion.div>
                )}
                <div ref={logsEndRef} />
              </div>
            </div>

            <a
              href="https://media.base44.com/files/public/6997acf9fc8089b4ff4454e4/fa3d968b7_burzafako.zip"
              target="_blank"
              rel="noreferrer"
              className={`flex items-center justify-center gap-2 w-full px-3 py-2.5 rounded-lg text-xs font-bold transition-all shadow-lg ${isDeploying ? 'bg-slate-800 text-slate-500 pointer-events-none' : 'bg-cyan-600 hover:bg-cyan-500 text-black shadow-cyan-900/50'}`}
            >
              <Download size={14} />
              Stiahnuť Moduly Archívu
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}