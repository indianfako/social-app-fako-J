import React from 'react';
import { motion } from 'framer-motion';

export default function HomeHeader() {
  return (
    <header className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-cyan-900/40 pb-5 mb-6 gap-4">
      <div>
        <motion.h1
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-3xl md:text-4xl font-black tracking-tighter text-white"
        >
          AGI.HORIZON <span className="text-cyan-500">V3</span>
        </motion.h1>
        <div className="flex items-center gap-2 mt-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
          </span>
          <p className="text-xs text-cyan-700 uppercase tracking-wider">Architect: Johan F. | Status: Online</p>
        </div>
      </div>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 59, repeat: Infinity, ease: "linear" }}
        className="w-14 h-14 md:w-16 md:h-16 shrink-0"
      >
        <img
          src="https://media.base44.com/images/public/6997acf9fc8089b4ff4454e4/3656a95b6_original-icon1.svg"
          alt="Logo"
          className="w-full h-full object-contain"
        />
      </motion.div>
    </header>
  );
}