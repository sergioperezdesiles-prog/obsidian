import React from 'react';
import { SidebarTab } from '../types';
import { horrorAudio } from '../utils/audio';

interface FooterProps {
  onSelectTab: (tab: SidebarTab) => void;
  onExitClick: () => void;
}

export default function Footer({ onSelectTab, onExitClick }: FooterProps) {
  const handleAction = (tab: SidebarTab) => {
    horrorAudio.init();
    horrorAudio.playClick();
    onSelectTab(tab);
  };

  return (
    <footer className="fixed bottom-0 left-0 w-full flex flex-col items-center gap-2 pb-4 z-50 bg-gradient-to-t from-black to-transparent select-none">
      <div className="flex gap-6 sm:gap-12 mb-1.5 text-xs font-status-code">
        <button
          onClick={() => handleAction('LOGS')}
          className="text-on-secondary-fixed-variant hover:text-primary transition-colors cursor-pointer tracking-wider font-mono uppercase"
        >
          TERMINAL_LOGS
        </button>
        <button
          onClick={() => handleAction('SYSTEM')}
          className="text-on-secondary-fixed-variant hover:text-primary transition-colors cursor-pointer tracking-wider font-mono uppercase"
        >
          SENSITIVITY_ADJUST
        </button>
        <button
          onClick={() => {
            horrorAudio.init();
            horrorAudio.playDamage();
            onExitClick();
          }}
          className="text-error hover:text-red-400 transition-colors cursor-pointer tracking-wider font-mono uppercase"
        >
          SIGNAL_EXIT
        </button>
      </div>
      <p className="font-status-code text-[10px] text-tertiary tracking-widest opacity-60 uppercase">
        SYSTEM FAILURE IMMINENT. NO ESCAPE DETECTED.
      </p>
    </footer>
  );
}
