import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Mic, Cpu, Download, Radio, ChevronLeft, Tv,
  LayoutDashboard, Activity, Video, Music, Type,
  Image as ImageIcon, Wand2, Settings, Save, Check
} from 'lucide-react';
import RecordingStudio from '@/components/studio/RecordingStudio';
import AudioTracks from '@/components/studio/AudioTracks';
import AIPodcastEngine from '@/components/studio/AIPodcastEngine';
import AudioVisualizer from '@/components/studio/AudioVisualizer';
import VideoEditor from '@/components/studio/VideoEditor';
import LiveStream from '@/components/studio/LiveStream';
import SubtitlesManager from '@/components/studio/SubtitlesManager';
import AssetsManager from '@/components/studio/AssetsManager';
import AIStylist from '@/components/studio/AIStylist';
import SettingsPanel from '@/components/studio/SettingsPanel';
import TvPlMatrixStudio from '@/components/studio/TvPlMatrixStudio';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tvpl', label: 'TV PL Matrix', icon: Tv },
  { id: 'record', label: 'Podcast Studio', icon: Mic },
  { id: 'ai', label: 'AI Podcast Engine', icon: Cpu },
  { id: 'visualizer', label: 'Audio Visualizer', icon: Activity },
  { id: 'video', label: 'Video Editor', icon: Video },
  { id: 'live', label: 'Live Stream', icon: Radio },
  { id: 'tracks', label: 'Audio Tracks', icon: Music },
  { id: 'subtitles', label: 'Subtitles', icon: Type },
  { id: 'assets', label: 'Assets', icon: ImageIcon },
  { id: 'stylist', label: 'AI Stylist', icon: Wand2 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const PROJECT_KEY = 'cm_studio_project_v1';

export default function StudioPL() {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(
    NAV_ITEMS.some((i) => i.id === initialTab) ? initialTab : 'record'
  );

  useEffect(() => {
    const requested = searchParams.get('tab');
    if (requested && NAV_ITEMS.some((i) => i.id === requested)) {
      setActiveTab(requested);
    }
  }, [searchParams]);

  const [projectTitle, setProjectTitle] = useState(() => {
    try {
      const saved = localStorage.getItem(PROJECT_KEY);
      if (saved) return JSON.parse(saved).title || 'Podcast Epizóda V3';
    } catch { /* ignore */ }
    return 'Podcast Epizóda V3';
  });
  const [savedNotice, setSavedNotice] = useState(false);

  const collectProjectBundle = () => {
    const safeParse = (k, fallback) => {
      try {
        const raw = localStorage.getItem(k);
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    };
    return {
      title: projectTitle.trim() || 'Podcast Epizóda V3',
      updatedAt: new Date().toISOString(),
      tracks: safeParse('cm_studio_tracks_v1', []),
      subtitles: safeParse('cm_studio_subtitles_v1', []),
      settings: safeParse('cm_studio_settings_v1', {}),
    };
  };

  const handleSaveProject = () => {
    try {
      const bundle = collectProjectBundle();
      localStorage.setItem(PROJECT_KEY, JSON.stringify(bundle));
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2000);
    } catch { /* ignore */ }
  };

  const handleExportProject = () => {
    const bundle = collectProjectBundle();
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(bundle.title || 'studio-project').replace(/[^a-zA-Z0-9_-]+/g, '_')}.studio.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'tvpl': return <TvPlMatrixStudio />;
      case 'record': return <RecordingStudio />;
      case 'ai': return <AIPodcastEngine />;
      case 'visualizer': return <AudioVisualizer />;
      case 'video': return <VideoEditor />;
      case 'live': return <LiveStream />;
      case 'tracks': return <AudioTracks />;
      case 'subtitles': return <SubtitlesManager />;
      case 'assets': return <AssetsManager />;
      case 'stylist': return <AIStylist />;
      case 'settings': return <SettingsPanel />;
      case 'dashboard':
        return (
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-2xl font-bold text-white">Dashboard</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {NAV_ITEMS.filter(n => n.id !== 'dashboard').map(item => {
                const Icon = item.icon;
                return (
                  <motion.button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 flex flex-col items-center gap-2 hover:border-indigo-600 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg bg-indigo-900/40 flex items-center justify-center">
                      <Icon size={18} className="text-indigo-400" />
                    </div>
                    <span className="text-xs text-slate-300 text-center">{item.label}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        );
      default: return null;
    }
  };

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-neutral-200 font-sans flex flex-col">
      {/* Header */}
      <header className="h-14 border-b border-neutral-800 bg-[#111] flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <Link to="/" className="text-neutral-500 hover:text-white transition-colors">
            <ChevronLeft size={20} />
          </Link>
          <div className="w-7 h-7 rounded bg-indigo-600 flex items-center justify-center">
            <Mic size={15} className="text-white" />
          </div>
          <span className="font-bold text-white tracking-tight">Studio PL</span>
          <input
            type="text"
            value={projectTitle}
            onChange={(e) => setProjectTitle(e.target.value)}
            aria-label="Názov projektu"
            className="hidden sm:inline-block bg-neutral-900 border border-neutral-800 focus:border-indigo-500 rounded px-2 py-1 text-xs text-neutral-300 outline-none w-48"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleSaveProject}
            className="px-3 py-1.5 text-xs font-medium bg-neutral-800 hover:bg-neutral-700 rounded-md flex items-center gap-1.5 text-white transition-colors"
          >
            {savedNotice ? <><Check size={14} className="text-emerald-400" /> <span className="hidden sm:inline">Uložené</span></> : <><Save size={14} /> <span className="hidden sm:inline">Uložiť</span></>}
          </button>
          <button
            onClick={handleExportProject}
            className="px-3 py-1.5 text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-md flex items-center gap-1.5 transition-colors"
          >
            <Download size={14} /> <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar nav */}
        <aside className="w-14 md:w-52 border-r border-neutral-800 bg-[#111] flex flex-col py-3 gap-1 px-1.5 overflow-y-auto">
          {NAV_ITEMS.slice(0, -1).map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-all ${
                  activeTab === item.id ? 'bg-indigo-600 text-white' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
                }`}
              >
                <Icon size={16} className="flex-shrink-0" />
                <span className="hidden md:inline">{item.label}</span>
              </button>
            );
          })}
          <div className="mt-auto pt-1 border-t border-neutral-800">
            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'settings' ? 'bg-indigo-600 text-white' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              <Settings size={16} className="flex-shrink-0" />
              <span className="hidden md:inline">Settings</span>
            </button>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 p-4 md:p-6 overflow-y-auto">
          {renderContent()}
        </div>
      </div>
    </main>
  );
}