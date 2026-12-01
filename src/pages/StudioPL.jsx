import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Mic, Cpu, Download, Radio, ChevronLeft,
  LayoutDashboard, Activity, Video, Music, Type,
  Image as ImageIcon, Wand2, Settings, Save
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

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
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

export default function StudioPL() {
  const [activeTab, setActiveTab] = useState('record');

  const renderContent = () => {
    switch (activeTab) {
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
          <span className="text-xs text-neutral-500 hidden sm:inline">Project: Untitled Podcast Episode</span>
        </div>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1.5 text-xs font-medium bg-neutral-800 hover:bg-neutral-700 rounded-md flex items-center gap-1.5 text-white transition-colors">
            <Save size={14} /> <span className="hidden sm:inline">Uložiť</span>
          </button>
          <button className="px-3 py-1.5 text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-md flex items-center gap-1.5 transition-colors">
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