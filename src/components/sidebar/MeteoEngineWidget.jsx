import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Map as MapIcon, CloudRain, ThermometerSun, Wind } from 'lucide-react';

export default function MeteoEngineWidget() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-black/40 border border-cyan-900/50 rounded-xl p-4 backdrop-blur-md relative overflow-hidden group"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/20 to-transparent pointer-events-none" />
      
      <div className="flex items-center justify-between mb-3 relative z-10">
        <div className="flex items-center gap-2">
          <MapIcon className="text-cyan-400" size={18} />
          <h3 className="font-bold text-cyan-50 text-sm tracking-wider">METEO V3</h3>
        </div>
        <div className="flex gap-1 text-cyan-600">
          <ThermometerSun size={14} />
          <CloudRain size={14} />
          <Wind size={14} />
        </div>
      </div>
      
      <div className="bg-[#0a0a12] rounded-lg border border-cyan-900/30 p-3 mb-3 relative z-10">
        <p className="text-xs text-slate-400 mb-2">
          Živé poveternostné mapy, sledovanie teploty, oblačnosti a zrážok.
        </p>
        <div className="h-20 w-full bg-[#1a1a2e] rounded border border-cyan-900/50 overflow-hidden relative opacity-70 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <MapIcon size={24} className="text-cyan-800" />
            <div className="absolute inset-0 bg-cyan-500/10 mix-blend-overlay" />
        </div>
      </div>
      
      <Link to="/mapa" className="relative z-10 block w-full">
        <button className="w-full bg-cyan-900/30 hover:bg-cyan-800/40 border border-cyan-700/50 text-cyan-400 py-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-2">
          <MapIcon size={14} />
          Otvoriť živú mapu
        </button>
      </Link>
    </motion.div>
  );
}