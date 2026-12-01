import { motion } from 'framer-motion';
import { FileText, ExternalLink, Download, Landmark, ChevronRight } from 'lucide-react';

const DOCUMENTS = [
  {
    id: 'strategy_2030',
    title: 'Stratégia rovnosti a inklúzie Rómov 2030',
    description: 'Národná stratégia inklúzie a participácie',
    url: 'https://rokovania.gov.sk/RVL/Material/25860/1',
    type: 'document'
  },
  {
    id: 'strategy_2020',
    title: 'Stratégia integrácie Rómov do roku 2020',
    description: 'Komplexná strategická dokumentácia',
    url: 'https://www.employment.gov.sk/files/legislativa/dokumenty-zoznamy-pod/strategia-integracie-romov-do-roku-2020.pdf',
    type: 'document'
  },
  {
    id: 'monitoring',
    title: 'Monitorovanie inkluzívnych politík',
    description: 'Národný projekt hodnotenia dopadov',
    url: 'https://www.minv.sk/?NP-monitorovanie-hodnotenie-MRK',
    type: 'document'
  },
  {
    id: 'civil_monitoring',
    title: 'Roma Civil Monitoring 2024',
    description: 'Nezávislé monitorovanie situácie Rómov',
    url: 'https://romacivilmonitoring.eu/wp-content/uploads/2025/09/RCM2-2024-C1-Slovakia-FINAL-Slovak.pdf',
    type: 'document'
  }
];

const LINKS = [
  {
    id: 'usvrk',
    title: 'Úrad splnomocnenca vlády SR',
    url: 'https://romovia.vlada.gov.sk/'
  },
  {
    id: 'usvrk_fb',
    title: 'USVRK Facebook',
    url: 'https://www.facebook.com/usvrk.sk/'
  },
  {
    id: 'eurofondy',
    title: 'Eurofondy — USVRK',
    url: 'https://eurofondy.gov.sk/vyzvy/vyzvy-pre-hodnotitelov/urad-vlady-sr-urad-splnomocnenca-vlady-sr-pre-romske-komunity/'
  },
  {
    id: 'ludske_prava',
    title: 'Inštitút ľudských práv — Rómovia',
    url: 'https://www.ludskeprava.sk/romovia/'
  }
];

export default function DigitalMinistryWidget() {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-slate-900/50 backdrop-blur-sm border border-amber-900/50 rounded-xl p-3 flex flex-col gap-3"
    >
      <div className="flex items-center gap-2">
        <Landmark size={14} className="text-amber-400" />
        <p className="text-[9px] text-amber-500/80 uppercase font-bold tracking-widest">
          Digitálne Ministerstvo Rómov
        </p>
      </div>

      {/* Documents */}
      <div className="flex flex-col gap-1.5">
        <p className="text-[9px] text-slate-500 uppercase font-semibold tracking-wide">Dokumenty</p>
        {DOCUMENTS.map((doc) => {
          const Icon = doc.type === 'download' ? Download : FileText;
          return (
            <motion.a
              key={doc.id}
              href={doc.url}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-start gap-2 px-2 py-2 border rounded-lg text-xs transition-all text-left w-full bg-amber-900/10 border-amber-800/30 text-amber-200 hover:bg-amber-800/20 hover:border-amber-700/50"
            >
              <Icon size={13} className="flex-shrink-0 mt-0.5 text-amber-400" />
              <div className="min-w-0 flex-1">
                <p className="font-medium leading-tight text-amber-100 truncate">{doc.title}</p>
                <p className="text-[10px] text-amber-400/60 leading-tight mt-0.5 truncate">{doc.description}</p>
              </div>
            </motion.a>
          );
        })}
      </div>

      {/* Links */}
      <div className="flex flex-col gap-1.5">
        <p className="text-[9px] text-slate-500 uppercase font-semibold tracking-wide">Odkazy</p>
        {LINKS.map((link) => (
          <motion.a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-[11px] transition-all text-left w-full text-slate-400 hover:text-amber-300 hover:bg-amber-900/10"
          >
            <ExternalLink size={11} className="flex-shrink-0 text-amber-500/60" />
            <span className="flex-1 truncate">{link.title}</span>
            <ChevronRight size={11} className="flex-shrink-0 text-slate-600" />
          </motion.a>
        ))}
      </div>
    </motion.div>
  );
}