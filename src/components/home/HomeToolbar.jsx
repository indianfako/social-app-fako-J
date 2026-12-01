import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Shield, Zap, History, Users, Sparkles, Languages, MapPin, Mic, User } from 'lucide-react';
import ChatExport from '@/components/ChatExport';
import AIModeSwitcher from '@/components/AIModeSwitcher';

const BTN_BASE = 'flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-all';
const BTN_OFF = 'bg-slate-900/50 ';

export default function HomeToolbar({
  i18n, t,
  showHistory, setShowHistory,
  webSearchEnabled, setWebSearchEnabled,
  showMemory, setShowMemory,
  aiMode, setAiMode,
  chat,
  onOpenComposer,
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-5 bg-slate-900/40 backdrop-blur-xl border border-cyan-900/40 rounded-2xl p-3 shadow-lg shadow-cyan-950/20">
      <div className="flex items-center gap-2 flex-wrap">
        <motion.button
          onClick={() => i18n.changeLanguage(i18n.language.startsWith('sk') ? 'en' : 'sk')}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`${BTN_BASE} bg-slate-800 border-cyan-500 text-cyan-300 font-bold`}
          title="Zmeniť jazyk / Change language"
        >
          {i18n.language.startsWith('sk') ? 'SK' : 'EN'}
        </motion.button>
        <ToggleButton active={showHistory} onClick={() => setShowHistory(!showHistory)} icon={<History size={14} />}>
          {t('home.history', 'História')}
        </ToggleButton>
        <ToggleButton active={webSearchEnabled} color="green" onClick={() => setWebSearchEnabled(!webSearchEnabled)} icon={<Zap size={14} />} title="Povoliť vyhľadávanie na internete">
          {t('home.web_search', 'Web Search')}
        </ToggleButton>
        <ToggleButton active={showMemory} color="purple" onClick={() => setShowMemory(!showMemory)} icon={<Shield size={14} />}>
          {t('home.memory', 'Pamäť')}
        </ToggleButton>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <AIModeSwitcher currentMode={aiMode} onChange={setAiMode} />
        <ChatExport messages={chat} />
        <Link to="/Mapa">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`${BTN_BASE} bg-cyan-950/40 border-cyan-800/50 text-cyan-300 hover:bg-cyan-900/40`}
          >
            <MapPin size={14} />
            {t('nav.map', 'Mapa')}
          </motion.button>
        </Link>
        <Link to="/studio">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`${BTN_BASE} bg-indigo-900/30 border-indigo-700/50 text-indigo-300 hover:bg-indigo-800/40`}
          >
            <Mic size={14} />
            {t('nav.studio', 'Štúdio')}
          </motion.button>
        </Link>
        <Link to="/preklad-videa">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`${BTN_BASE} bg-orange-900/30 border-orange-700/50 text-orange-400 hover:bg-orange-800/40`}
          >
            <Languages size={14} />
            {t('nav.video_translate', 'Preklad videa')}
          </motion.button>
        </Link>
        <Link to="/socialna-siet">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`${BTN_BASE} bg-blue-900/30 border-blue-700/50 text-blue-400 hover:bg-blue-800/40`}
          >
            <Users size={14} />
            {t('nav.social', 'Soc. Sieť')}
          </motion.button>
        </Link>
        <motion.button
          onClick={onOpenComposer}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`${BTN_BASE} bg-cyan-900/30 border-cyan-700/50 text-cyan-400 hover:bg-cyan-800/40`}
        >
          <Sparkles size={14} />
          {t('home.ai_post', 'AI Post')}
        </motion.button>
        <Link to="/AccountSettings">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`${BTN_BASE} bg-slate-900/60 border-slate-700 text-slate-300 hover:bg-slate-800`}
            title={t('nav.account', 'Účet')}
          >
            <User size={14} />
            <span className="hidden xl:inline">{t('nav.account', 'Účet')}</span>
          </motion.button>
        </Link>
      </div>
    </div>
  );
}

function ToggleButton({ active, color = 'cyan', icon, children, ...props }) {
  const onClass = {
    cyan: 'bg-cyan-600 border-cyan-500 text-black',
    green: 'bg-green-600 border-green-500 text-black',
    purple: 'bg-purple-600 border-purple-500 text-black',
  }[color];
  const offClass = {
    cyan: 'border-cyan-900 text-cyan-400',
    green: 'border-green-900 text-green-400',
    purple: 'border-purple-900 text-purple-400',
  }[color];
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`${BTN_BASE} ${active ? onClass : BTN_OFF + offClass}`}
      {...props}
    >
      {icon}
      {children}
    </motion.button>
  );
}