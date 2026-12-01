import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, BookOpen, GraduationCap, Landmark, ExternalLink, ChevronDown, ChevronUp, FileText } from 'lucide-react';

const portalLinks = [
  { id: 'lib', title: 'Digitálna Knižnica', icon: BookOpen, url: 'https://www.romarchive.eu/en/' },
  { id: 'edu', title: 'Vzdelávanie a Výskum', icon: GraduationCap, url: 'https://romovia.vlada.gov.sk/' },
  { id: 'eu', title: 'EU Granty a Projekty', icon: Landmark, url: 'https://eurofondy.gov.sk/vyzvy/vyzvy-pre-hodnotitelov/urad-vlady-sr-urad-splnomocnenca-vlady-sr-pre-romske-komunity/' },
];

const EXTRA_PORTAL_RESOURCES = [
  { title: 'Stratégia rovnosti a inklúzie 2030', url: 'https://rokovania.gov.sk/RVL/Material/25860/1' },
  { title: 'Roma Civil Monitoring 2024', url: 'https://romacivilmonitoring.eu/wp-content/uploads/2025/09/RCM2-2024-C1-Slovakia-FINAL-Slovak.pdf' },
  { title: 'Inštitút ľudských práv — Rómovia', url: 'https://www.ludskeprava.sk/romovia/' },
];

export default function RomeistikaWidget() {
  const [isExpanded, setIsExpanded] = useState(true);
  const [showPortalDrawer, setShowPortalDrawer] = useState(false);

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
                    target="_blank"
                    rel="noopener noreferrer"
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

              <button
                onClick={() => setShowPortalDrawer((v) => !v)}
                className="w-full mt-3 py-2 text-xs font-semibold text-indigo-300 bg-indigo-900/30 border border-indigo-900/50 rounded-lg hover:bg-indigo-800/60 hover:text-white transition-colors flex items-center justify-center gap-2"
              >
                <BookOpen size={14} />
                {showPortalDrawer ? 'Skryť dokumenty V3' : 'Otvoriť celý portál V3'}
              </button>

              {showPortalDrawer && (
                <div className="mt-2 pt-2 border-t border-indigo-900/40 space-y-1.5">
                  {EXTRA_PORTAL_RESOURCES.map((res) => (
                    <a
                      key={res.title}
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-indigo-950/50 hover:bg-indigo-900/50 text-[11px] text-indigo-200 transition-colors"
                    >
                      <FileText size={12} className="text-indigo-400 flex-shrink-0" />
                      <span className="truncate flex-1">{res.title}</span>
                      <ExternalLink size={10} className="text-indigo-500 flex-shrink-0" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}