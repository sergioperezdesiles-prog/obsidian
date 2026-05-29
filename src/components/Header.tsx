import React from 'react';
import { Settings, CircleHelp, Volume2, VolumeX } from 'lucide-react';
import { horrorAudio } from '../utils/audio';

interface HeaderProps {
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export default function Header({
  onOpenSettings,
  onOpenHelp,
  soundEnabled,
  onToggleSound,
}: HeaderProps) {
  const handleClickSound = () => {
    onToggleSound();
    horrorAudio.init(); // Initialize audio context on player click
    horrorAudio.playClick();
  };

  return (
    <header className="fixed top-0 left-0 w-full flex justify-between items-center px-6 py-4 z-50 bg-gradient-to-b from-black/80 to-transparent">
      <div className="font-display-horror text-3xl md:text-5xl text-primary uppercase tracking-tighter text-glow select-none">
        OBSIDIAN DREAD
      </div>
      <div className="flex gap-4 items-center">
        <button
          onClick={handleClickSound}
          className="text-primary hover:text-white transition-all transform active:scale-95 cursor-pointer flex items-center justify-center p-1"
          title={soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos'}
        >
          {soundEnabled ? (
            <Volume2 className="w-6 h-6" />
          ) : (
            <VolumeX className="text-outline-variant w-6 h-6" />
          )}
        </button>
        <button
          onClick={() => {
            horrorAudio.init();
            horrorAudio.playClick();
            onOpenHelp();
          }}
          className="text-primary hover:text-white transition-all transform active:scale-95 cursor-pointer flex items-center justify-center p-1"
          title="Manual de Supervivencia"
        >
          <CircleHelp className="w-6 h-6" />
        </button>
        <button
          onClick={() => {
            horrorAudio.init();
            horrorAudio.playClick();
            onOpenSettings();
          }}
          className="text-primary hover:text-white transition-all transform active:scale-95 cursor-pointer flex items-center justify-center p-1"
          title="Ajustes de Sistema"
        >
          <Settings className="w-6 h-6" />
        </button>
      </div>
    </header>
  );
}
