import React from 'react';
import LiveClockWidget from '@/components/sidebar/LiveClockWidget';
import { QuickActionsSidebar } from '@/components/QuickActions';
import MiniTaskBoard from '@/components/sidebar/MiniTaskBoard';
import AIMoodTracker from '@/components/sidebar/AIMoodTracker';
import SocialWidget from '@/components/SocialWidget';
import MemoryPanel from '@/components/MemoryPanel';
import SystemStats from '@/components/SystemStats';

export default function RightSidebar({ showMemory, onActionSelect }) {
  return (
    <div className="lg:col-span-1 flex flex-col gap-4 overflow-y-auto max-h-[calc(100vh-200px)] pr-1 scrollbar-thin scrollbar-thumb-cyan-900 scrollbar-track-transparent">
      <LiveClockWidget />
      <QuickActionsSidebar onActionSelect={onActionSelect} />
      <MiniTaskBoard />
      <AIMoodTracker />
      <SocialWidget />
      {showMemory ? <MemoryPanel isVisible={showMemory} /> : <SystemStats />}
    </div>
  );
}