import React from 'react';
import { HeartPulse, Backpack, Terminal, Settings as SettingsIcon, RefreshCw } from 'lucide-react';
import { SidebarTab } from '../types';
import { horrorAudio } from '../utils/audio';

interface SidebarProps {
  activeTab: SidebarTab;
  setActiveTab: (tab: SidebarTab) => void;
  onReboot: () => void;
  playerHealthPercent: number;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  onReboot,
  playerHealthPercent,
}: SidebarProps) {
  const getVitalSignsText = () => {
    if (playerHealthPercent <= 0) return 'SYSTEM OFFLINE';
    if (playerHealthPercent < 0.3) return 'CRITICAL FAIL';
    if (playerHealthPercent < 0.6) return 'HEAVILY DAMAGED';
    return 'VITAL SIGNS: NOMINAL';
  };

  const getVitalSignsColor = () => {
    if (playerHealthPercent <= 0) return 'text-outline-variant';
    if (playerHealthPercent < 0.35) return 'text-error animate-pulse font-bold';
    if (playerHealthPercent < 0.65) return 'text-primary';
    return 'text-emerald-500';
  };

  const menuItems = [
    {
      id: 'STATUS' as SidebarTab,
      label: 'Status',
      icon: HeartPulse,
    },
    {
      id: 'INVENTORY' as SidebarTab,
      label: 'Inventory',
      icon: Backpack,
    },
    {
      id: 'LOGS' as SidebarTab,
      label: 'Logs',
      icon: Terminal,
    },
    {
      id: 'SYSTEM' as SidebarTab,
      label: 'System',
      icon: SettingsIcon,
    },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-64 border-r border-outline-variant bg-surface/85 backdrop-blur-md hidden md:flex flex-col py-8 z-40 select-none">
      <div className="px-6 mb-8 mt-16">
        <h2 className="font-display-horror text-2xl text-primary tracking-tight">SECTOR 7</h2>
        <p className={`font-label-caps text-[10px] tracking-widest ${getVitalSignsColor()}`}>
          {getVitalSignsText()}
        </p>
      </div>

      <nav className="flex-grow flex flex-col gap-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                horrorAudio.init();
                horrorAudio.playClick();
                setActiveTab(item.id);
              }}
              className={`w-full px-6 py-3 flex items-center gap-3 font-status-code text-left transition-all cursor-pointer ${
                isActive
                  ? 'text-primary border-l-2 border-primary bg-primary-container/15'
                  : 'text-on-surface-variant hover:bg-primary-container/5 hover:text-primary'
              }`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className="font-label-caps text-xs tracking-wider uppercase">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="px-4 mt-auto">
        <button
          onClick={() => {
            horrorAudio.init();
            horrorAudio.playDeath();
            onReboot();
          }}
          className="w-full border border-primary text-primary font-label-caps py-3 hover:bg-primary hover:text-black transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer uppercase text-xs"
        >
          <RefreshCw className="w-4 h-4 animate-spin-slow" />
          REBOOT SYSTEM
        </button>
      </div>
    </aside>
  );
}
