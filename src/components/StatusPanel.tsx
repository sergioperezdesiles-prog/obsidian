import React from 'react';
import { Heart, Shield, Gauge, HelpCircle, Key, Cpu } from 'lucide-react';
import { Player } from '../types';

interface StatusPanelProps {
  player: Player;
  timeSurvivedString: string;
  assassinsCount: number;
}

export default function StatusPanel({
  player,
  timeSurvivedString,
  assassinsCount,
}: StatusPanelProps) {
  const healthPercent = (player.health / player.maxHealth) * 100;
  
  return (
    <div className="w-full bg-surface-container/60 border border-outline-variant/40 p-5 rounded-none flex flex-col gap-4 font-status-code">
      <div className="border-b border-outline-variant pb-2 flex justify-between items-center">
        <span className="font-label-caps text-xs text-primary flex items-center gap-1.5 uppercase">
          <Cpu className="w-4 h-4" /> Diagnóstico del Sujeto
        </span>
        <span className="text-[10px] text-outline-variant font-mono">ID: REF_07-B</span>
      </div>

      {/* Health Status */}
      <div className="flex flex-col gap-1">
        <div className="flex justify-between items-center text-xs">
          <span className="text-on-surface-variant flex items-center gap-1">
            <Heart className="w-3.5 h-3.5 text-error" /> VITALIDAD:
          </span>
          <span className={`font-bold ${player.health < 2 ? 'text-error animate-pulse' : 'text-primary'}`}>
            {Math.round((player.health / player.maxHealth) * 100)}%
          </span>
        </div>
        <div className="w-full h-4 bg-outline-variant/20 border border-outline-variant p-0.5 flex gap-0.5">
          {Array.from({ length: player.maxHealth }).map((_, i) => (
            <div
              key={i}
              className={`flex-1 h-full transition-colors duration-300 ${
                i < player.health
                  ? player.health <= 1
                    ? 'bg-error animate-pulse'
                    : 'bg-primary'
                  : 'bg-transparent'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Equipment Indicators */}
      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="border border-outline-variant/30 p-2.5 bg-black/30 flex flex-col gap-1">
          <span className="text-on-surface-variant flex items-center gap-1.5">
            <Shield className={`w-4 h-4 ${player.shield ? 'text-primary' : 'text-outline-variant'}`} /> ESCUDO DEFENSIVO:
          </span>
          <span className={`font-bold uppercase ${player.shield ? 'text-primary' : 'text-outline-variant'}`}>
            {player.shield ? 'COMPLETADO' : 'INACTIVO'}
          </span>
        </div>
        <div className="border border-outline-variant/30 p-2.5 bg-black/30 flex flex-col gap-1">
          <span className="text-on-surface-variant flex items-center gap-1.5">
            <Gauge className={`w-4 h-4 ${player.speed > 1.2 ? 'text-primary' : 'text-outline-variant'}`} /> MULTIPLICADOR VELOCIDAD:
          </span>
          <span className="font-bold text-primary">
            {player.speed > 1.2 ? '1.5x (ADRENALINA)' : '1.0x (NOMINAL)'}
          </span>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="bg-black/50 p-3 border border-outline-variant/20 flex flex-col gap-2 text-xs">
        <div className="flex justify-between">
          <span className="text-on-surface-variant">Duración de Supervivencia:</span>
          <span className="text-primary font-mono font-bold leading-none">{timeSurvivedString}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-on-surface-variant">Asesinos en el Sector:</span>
          <span className="text-error font-bold">{assassinsCount}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-on-surface-variant">Estado del Sector:</span>
          <span className="text-primary animate-pulse">{assassinsCount > 3 ? 'FASE AMENAZA ALTA' : 'EXPLORACIÓN HOSTIL'}</span>
        </div>
      </div>

      {/* Controls Quick Manual */}
      <div className="border-t border-outline-variant/30 pt-3 flex flex-col gap-2 text-xs">
        <div className="font-label-caps text-[10px] text-outline flex items-center gap-1 uppercase">
          <Key className="w-3.5 h-3.5" /> Manual de Comandos
        </div>
        <div className="flex flex-col gap-1 text-[11px] text-on-surface-variant leading-tight">
          <div className="flex justify-between"><kbd className="bg-outline-variant/20 px-1 py-0.5 border border-outline-variant text-[10px]">W A S D / Arrow Keys</kbd><span>Desplazamiento</span></div>
          <div className="flex justify-between mt-1"><kbd className="bg-outline-variant/20 px-1 py-0.5 border border-outline-variant text-[10px]">Apuntar con Ratón</kbd><span>Seguimiento Automático</span></div>
          <div className="flex justify-between mt-1"><kbd className="bg-outline-variant/20 px-1 py-0.5 border border-outline-variant text-[10px]">Teclas [1] [2] [3]</kbd><span>Gastar Suministros</span></div>
        </div>
      </div>
    </div>
  );
}
