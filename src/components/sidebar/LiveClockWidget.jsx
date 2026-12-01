import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';

const CITIES = [
  { name: 'Košice', tz: 'Europe/Bratislava', flag: '🇸🇰' },
  { name: 'London', tz: 'Europe/London', flag: '🇬🇧' },
  { name: 'New York', tz: 'America/New_York', flag: '🇺🇸' },
];

function getTime(tz) {
  return new Date().toLocaleTimeString('sk-SK', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
}

function getDate() {
  return new Date().toLocaleDateString('sk-SK', { weekday: 'long', day: 'numeric', month: 'long' });
}

export default function LiveClockWidget() {
  const [tick, setTick] = useState(0);
  const hour = new Date().getHours();
  const isDay = hour >= 6 && hour < 20;

  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-slate-900/50 backdrop-blur-sm border border-cyan-900/50 rounded-xl p-4"
    >
      <div className="flex items-center gap-2 mb-3">
        {isDay ? <Sun size={13} className="text-amber-400" /> : <Moon size={13} className="text-blue-300" />}
        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Živé hodiny</span>
      </div>

      {/* Main clock */}
      <div className="text-center mb-3">
        <motion.p
          key={getTime('Europe/Bratislava')}
          initial={{ opacity: 0.4 }}
          animate={{ opacity: 1 }}
          className="text-3xl font-black text-cyan-300 tracking-tight font-mono tabular-nums"
        >
          {getTime('Europe/Bratislava')}
        </motion.p>
        <p className="text-[10px] text-slate-500 mt-0.5 capitalize">{getDate()}</p>
      </div>

      {/* World clocks */}
      <div className="space-y-1.5 border-t border-cyan-900/30 pt-3">
        {CITIES.map(city => (
          <div key={city.name} className="flex items-center justify-between text-[10px]">
            <span className="text-slate-500">{city.flag} {city.name}</span>
            <span className="font-mono text-slate-300 tabular-nums">{getTime(city.tz)}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}