import React from 'react';
import { Sliders, Volume2, ShieldAlert, CheckCircle, Sparkles, SlidersHorizontal, MousePointer, Keyboard } from 'lucide-react';
import { GameSettings } from '../types';
import { horrorAudio } from '../utils/audio';

interface SettingsPanelProps {
  settings: GameSettings;
  onUpdateSettings: (settings: Partial<GameSettings>) => void;
  onResetHighscores: () => void;
}

export default function SettingsPanel({
  settings,
  onUpdateSettings,
  onResetHighscores,
}: SettingsPanelProps) {
  const colorOptions = [
    { name: 'Estándar', value: '#ffffff', shadow: 'rgba(255,255,255,0.8)' },
    { name: 'Obsidiana', value: '#ffb4a8', shadow: 'rgba(255,180,168,0.8)' },
    { name: 'Esmeralda', value: '#2ecc71', shadow: 'rgba(46,204,113,0.8)' },
    { name: 'Cero Absoluto', value: '#00d2ff', shadow: 'rgba(0,210,255,0.8)' },
    { name: 'Radiación', value: '#ffd700', shadow: 'rgba(255,215,0,0.8)' },
  ];

  const handleSensitivityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value);
    onUpdateSettings({ sensitivity: val });
  };

  const handleSoundToggle = () => {
    const target = !settings.soundEnabled;
    horrorAudio.init(); // ensure initiated on client touch
    horrorAudio.setMute(!target);
    onUpdateSettings({ soundEnabled: target });
    horrorAudio.playClick();
  };

  const handleControlType = (type: GameSettings['controlType']) => {
    onUpdateSettings({ controlType: type });
    horrorAudio.init();
    horrorAudio.playClick();
  };

  return (
    <div className="w-full bg-surface-container/60 border border-outline-variant/40 p-5 rounded-none flex flex-col gap-4 font-status-code">
      <div className="border-b border-outline-variant pb-2 flex justify-between items-center">
        <span className="font-label-caps text-xs text-primary flex items-center gap-1.5 uppercase">
          <Sliders className="w-4 h-4" /> Calibración del Sistema
        </span>
        <span className="text-[10px] text-outline-variant font-mono">CONF_REF: SYS30</span>
      </div>

      {/* Control Type Selection */}
      <div className="flex flex-col gap-2">
        <label className="text-xs text-on-surface-variant flex items-center gap-1">
          <SlidersHorizontal className="w-3.5 h-3.5" /> MÉTODO DE CONTROL DE ENLACE:
        </label>
        <div className="grid grid-cols-3 gap-2">
          {(['KEYBOARD', 'MOUSE', 'BOTH'] as const).map((type) => {
            let label = 'Teclado';
            let Icon = Keyboard;
            if (type === 'MOUSE') {
              label = 'Ratón';
              Icon = MousePointer;
            } else if (type === 'BOTH') {
              label = 'Híbrido';
              Icon = Sparkles;
            }

            const isSelected = settings.controlType === type;
            return (
              <button
                key={type}
                onClick={() => handleControlType(type)}
                className={`p-2 border text-[10px] font-label-caps flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                  isSelected
                    ? 'border-primary bg-primary-container/20 text-primary'
                    : 'border-outline-variant/30 text-on-surface-variant/70 hover:border-outline-variant/80'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
        <p className="text-[10px] text-outline leading-tight mt-1">
          {settings.controlType === 'KEYBOARD' && '* Mueve el núcleo con las flechas o teclas WASD.'}
          {settings.controlType === 'MOUSE' && '* El núcleo persigue suavemente la mira/puntero del ratón en la arena.'}
          {settings.controlType === 'BOTH' && '* Se permiten ambos métodos a la vez. ¡Ideal para control versátil!'}
        </p>
      </div>

      {/* Mouse Sensitivity Slider */}
      {settings.controlType !== 'KEYBOARD' && (
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between items-center text-xs">
            <span className="text-on-surface-variant">Sensibilidad de Célula (Ratón):</span>
            <span className="text-primary font-bold font-mono">{settings.sensitivity}x</span>
          </div>
          <input
            type="range"
            min="1"
            max="5"
            step="1"
            value={settings.sensitivity}
            onChange={handleSensitivityChange}
            className="w-full h-1 bg-outline-variant accent-primary rounded-none outline-none cursor-pointer"
          />
        </div>
      )}

      {/* Audio Setup */}
      <div className="flex justify-between items-center bg-black/40 p-3 border border-outline-variant/30">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs text-on-surface-variant font-bold uppercase flex items-center gap-1.5">
            <Volume2 className="w-4 h-4 text-primary" /> Audio Sintetizado
          </span>
          <span className="text-[10px] text-outline leading-none font-sans">Drones de tensión y señales de latido</span>
        </div>
        <button
          onClick={handleSoundToggle}
          className={`px-3 py-1 text-xs font-label-caps border cursor-pointer select-none transition-all ${
            settings.soundEnabled
              ? 'border-primary bg-primary-container/10 text-primary hover:bg-primary hover:text-black'
              : 'border-outline-variant/30 text-outline-variant'
          }`}
        >
          {settings.soundEnabled ? 'ACTIVO' : 'SORDERA'}
        </button>
      </div>

      {/* Color Core Selection */}
      <div className="flex flex-col gap-2">
        <label className="text-xs text-on-surface-variant">COLOR ASIGNADO AL SUJETO (NÚCLEO):</label>
        <div className="flex gap-2">
          {colorOptions.map((opt) => {
            const isSelected = settings.playerColor.toLowerCase() === opt.value.toLowerCase();
            return (
              <button
                key={opt.value}
                onClick={() => {
                  onUpdateSettings({ playerColor: opt.value });
                  horrorAudio.init();
                  horrorAudio.playClick();
                }}
                className={`flex-1 p-2 border flex flex-col items-center gap-1.5 cursor-pointer relative ${
                  isSelected ? 'border-primary bg-primary-container/10' : 'border-outline-variant/20 hover:border-outline-variant/50'
                }`}
                title={opt.name}
              >
                <div
                  className="w-4 h-4 rounded-full"
                  style={{
                    backgroundColor: opt.value,
                    boxShadow: `0 0 8px ${opt.shadow}`,
                  }}
                />
                <span className="text-[8px] font-mono select-none truncate max-w-full text-on-surface-variant">{opt.name}</span>
                {isSelected && (
                  <CheckCircle className="w-3 h-3 text-primary absolute -top-1.5 -right-1.5 bg-black rounded-full" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Reset Statistics */}
      <div className="border border-outline-variant/20 p-3 bg-error-container/5 mt-2 flex flex-col gap-2">
        <span className="text-xs text-error font-bold flex items-center gap-1.5">
          <ShieldAlert className="w-4 h-4 text-error" /> RECONSTRUCCIÓN DE ARCHIVOS
        </span>
        <p className="text-[10px] text-outline-variant leading-relaxed">
          Esta acción purga de la memoria interna la base de datos completa de puntuaciones y bajas ("Historial de Víctimas"). Es irreversible.
        </p>
        <button
          onClick={() => {
            if (confirm('¿Eliminar por completo el historial de víctimas? Esta acción es irreversible.')) {
              onResetHighscores();
            }
          }}
          className="w-full text-center border border-error bg-transparent hover:bg-error hover:text-black py-1.5 text-[10px] font-label-caps transition-all cursor-pointer"
        >
          BORRAR HISTORIAL COMPLETO
        </button>
      </div>
    </div>
  );
}
