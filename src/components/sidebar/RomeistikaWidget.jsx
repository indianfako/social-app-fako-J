import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, BookOpen, GraduationCap, Landmark, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';

const portalLinks = [
  { id: 'lib', title: 'Digitálna Knižnica', icon: BookOpen, url: '#' },
  { id: 'edu', title: 'Vzdelávanie a Výskum', icon: GraduationCap, url: '#' },
  { id: 'eu', title: 'EU Granty a Projekty', icon: Landmark, url: '#' },
];

export default function RomeistikaWidget() {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-black/40 backdrop-blur-md border border-indigo-900/50 rounded-xl overflow-hidden shadow-lg shadow-indigo-900/20"
    >
      <div 
        className="p-3 bg-gradient-to-r from-indigo-950/80 to-purple-950/80 border-b border-indigo-900/50 flex items-center justify-between cursor-pointer hover:bg-indigo-900/50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-500/20 rounded-md">
            <Globe className="text-indigo-400" size={16} />
          </div>
          <h3 className="font-bold text-sm text-indigo-100 tracking-wide uppercase">Romeistika EU</h3>
        </div>
        {isExpanded ? <ChevronUp size={16} className="text-indigo-400" /> : <ChevronDown size={16} className="text-indigo-400" />}
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="p-3 space-y-2">
              <p className="text-xs text-indigo-300/70 mb-3 px-1 leading-relaxed">
                Centrálny portál pre európske fondy, výskum a digitálnu knižnicu pre romistiku.
              </p>
              
              <div className="space-y-1.5">
                {portalLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-indigo-950/30 border border-indigo-900/30 hover:bg-indigo-900/60 hover:border-indigo-500/50 transition-all group"
                  >
                    <div className="flex items-center gap-2.5">
                      <link.icon size={16} className="text-indigo-400 group-hover:text-indigo-300 transition-colors" />
                      <span className="text-[13px] font-medium text-indigo-100">{link.title}</span>
                    </div>
                    <ExternalLink size={12} className="text-indigo-600 group-hover:text-indigo-400 transition-colors" />
                  </a>
                ))}
              </div>

              <button className="w-full mt-3 py-2 text-xs font-semibold text-indigo-300 bg-indigo-900/30 border border-indigo-900/50 rounded-lg hover:bg-indigo-800/60 hover:text-white transition-colors flex items-center justify-center gap-2">
                <BookOpen size={14} />
                Otvoriť celý portál V3
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}