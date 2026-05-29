import React from 'react';
import { Shield, Zap, Sparkles, Activity, AlertCircle } from 'lucide-react';
import { Player, Assassin, PowerUp, LogEntry, ItemType } from '../types';

interface ArenaProps {
  player: Player;
  assassins: Assassin[];
  powerups: PowerUp[];
  timeSurvivedString: string;
  logs: LogEntry[];
  inventory: Record<ItemType, number>;
  onUseItem: (type: ItemType) => void;
  arenaRef: React.RefObject<HTMLDivElement | null>;
  onMouseMove: (e: React.MouseEvent<HTMLDivElement>) => void;
}

export default function Arena({
  player,
  assassins,
  powerups,
  timeSurvivedString,
  logs,
  inventory,
  onUseItem,
  arenaRef,
  onMouseMove,
}: ArenaProps) {
  // Take last 3 logs to display in the bottom-left comm overlay
  const latestOverlayLogs = logs.slice(-3);

  // Render health vitality blocks
  const maxHp = player.maxHealth;
  const activeHp = player.health;

  return (
    <div className="relative w-full max-w-2xl aspect-square flex items-center justify-center select-none">
      
      {/* Absolute Arena Frame / Game Board */}
      <div
        ref={arenaRef}
        onMouseMove={onMouseMove}
        className="relative w-full h-full border border-outline-variant/60 bg-surface arena-frame overflow-hidden cursor-crosshair"
      >
        {/* Dynamic Matrix Grid Background */}
        <div className="absolute inset-0 arena-grid opacity-75" />

        {/* Cinematic Vignette Shadows */}
        <div className="absolute inset-0 vignette pointer-events-none z-10" />

        {/* Digital CRT Scanlines */}
        <div className="absolute inset-0 scanline-overlay pointer-events-none opacity-20 z-20" />

        {/* 1. RENDER PLAYER */}
        <div
          className={`absolute w-5 h-5 rounded-full z-30 transition-all duration-75 flex items-center justify-center`}
          style={{
            left: `${player.x}%`,
            top: `${player.y}%`,
            transform: 'translate(-50%, -50%)',
            opacity: player.invulnerable && Math.floor(Date.now() / 100) % 2 === 0 ? 0.3 : 1,
          }}
        >
          {/* Glowing Inner Core */}
          <div
            className="w-3.5 h-3.5 rounded-full transition-colors duration-300"
            style={{
              backgroundColor: player.color,
              boxShadow: `0 0 16px 4px ${player.color}`,
            }}
          />

          {/* Active Shield Barrier Ring */}
          {player.shield && (
            <div className="absolute inset-0 w-8 h-8 rounded-full border-2 border-cyan-400 animate-pulse-slow"
              style={{
                transform: 'translate(-18%, -18%)',
                boxShadow: '0 0 10px rgba(34, 211, 238, 0.4)',
              }}
            />
          )}

          {/* Adrenaline Trails Effect */}
          {player.speed > 1.2 && (
            <div className="absolute inset-0 w-6 h-6 rounded-full border border-amber-400 animate-ping opacity-60"
              style={{ transform: 'translate(-6%, -6%)' }}
            />
          )}
        </div>

        {/* 2. RENDER POPULATING ASSASSINS */}
        {assassins.map((killer) => {
          // Phantom fade-in-out calculation
          let opacityStyle = 1;
          if (killer.type === 'PHANTOM') {
            opacityStyle = 0.15 + (Math.sin(killer.phase) + 1) * 0.42; // Phantoms fade between 15% and 100% opacity
          }

          // Render type specifics
          let colorBg = 'fill-red-600';
          let glowColor = 'drop-shadow-[0_0_8px_rgba(239,68,68,0.7)]';
          if (killer.type === 'STALKER') {
            // Stalker brightens up when locking on / preparing to dash
            const isLockingOn = killer.phase < 15; // standard lockphase timer checked in loop
            colorBg = isLockingOn ? 'fill-amber-500' : 'fill-rose-700';
            glowColor = isLockingOn ? 'drop-shadow-[0_0_12px_rgba(245,158,11,0.9)]' : 'drop-shadow-[0_0_8px_rgba(225,29,72,0.6)]';
          }

          return (
            <div
              key={keyFromAssassin(killer)}
              className="absolute w-6 h-6 z-20 flex items-center justify-center"
              style={{
                left: `${killer.x}%`,
                top: `${killer.y}%`,
                transform: `translate(-50%, -50%) rotate(${killer.angle}deg)`,
                opacity: opacityStyle,
              }}
            >
              <svg
                viewBox="0 0 24 24"
                className={`w-full h-full ${glowColor} transition-transform`}
              >
                {/* Clean geometric sharp triangles for mechanical/predator horror tone */}
                <polygon
                  points="12,2 2,22 12,17 22,22"
                  className={colorBg}
                />
              </svg>
            </div>
          );
        })}

        {/* 3. RENDER POWERUPS / CONTAINERS */}
        {powerups.map((pup) => {
          let IconComp = Zap;
          let glowColor = 'shadow-[0_0_12px_#fbbf24] border-amber-400 text-amber-300';
          if (pup.type === 'SHIELD') {
            IconComp = Shield;
            glowColor = 'shadow-[0_0_12px_#22d3ee] border-cyan-400 text-cyan-300';
          } else if (pup.type === 'EMP') {
            IconComp = Sparkles;
            glowColor = 'shadow-[0_0_12px_#e879f9] border-fuchsia-400 text-fuchsia-300';
          }

          return (
            <div
              key={pup.id}
              className={`absolute w-6 h-6 border bg-black/80 flex items-center justify-center animate-bounce z-20 ${glowColor}`}
              style={{
                left: `${pup.x}%`,
                top: `${pup.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <IconComp className="w-3.5 h-3.5" />
            </div>
          );
        })}

        {/* 4. TECHNICAL DETAILS (PERIPHERAL OVERLAYS IN CANVAS CORNERS) */}
        {/* Decorative corner bracket markers */}
        <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-primary/55 select-none pointer-events-none"></div>
        <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-primary/55 select-none pointer-events-none"></div>
        <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-primary/55 select-none pointer-events-none"></div>
        <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-primary/55 select-none pointer-events-none"></div>

        {/* Coordinates feedback: lower-left decorative string updating in real time */}
        <div className="absolute bottom-4 left-4 font-status-code text-[10px] text-outline-variant opacity-50 select-none z-10 leading-relaxed pl-3 pb-3">
          COORD_X: {player.x.toFixed(1)}
          <br />
          COORD_Y: {player.y.toFixed(1)}
          <br />
          REF_SYS: OBSIDIAN_v4.02
        </div>

        {/* Action Quick Bar Display: bottom-right inside arena */}
        <div className="absolute bottom-4 right-4 z-10 font-status-code pr-3 pb-3 flex flex-col items-end gap-2">
          {/* Quick Slot Activations */}
          <div className="flex gap-1.5">
            <button
              onClick={() => onUseItem('ADRENALINE')}
              disabled={inventory.ADRENALINE <= 0}
              className={`w-9 h-9 border flex items-center justify-center bg-black/80 hover:bg-amber-600/30 transition-all cursor-pointer ${
                inventory.ADRENALINE > 0 ? 'border-amber-400/80 text-amber-400' : 'border-outline-variant/20 text-outline-variant opacity-40'
              }`}
              title="Adrenalina [Tecla 1]"
            >
              <Zap className="w-4 h-4" />
            </button>
            <button
              onClick={() => onUseItem('SHIELD')}
              disabled={inventory.SHIELD <= 0 || player.shield}
              className={`w-9 h-9 border flex items-center justify-center bg-black/80 hover:bg-cyan-600/30 transition-all cursor-pointer ${
                inventory.SHIELD > 0 && !player.shield ? 'border-cyan-400/80 text-cyan-400' : 'border-outline-variant/20 text-outline-variant opacity-40'
              }`}
              title="Escudo [Tecla 2]"
            >
              <Shield className="w-4 h-4" />
            </button>
            <button
              onClick={() => onUseItem('EMP')}
              disabled={inventory.EMP <= 0}
              className={`w-9 h-9 border flex items-center justify-center bg-black/80 hover:bg-fuchsia-600/30 transition-all cursor-pointer ${
                inventory.EMP > 0 ? 'border-fuchsia-400/80 text-fuchsia-400' : 'border-outline-variant/20 text-outline-variant opacity-40'
              }`}
              title="Batería EMP [Tecla 3]"
            >
              <Sparkles className="w-4 h-4" />
            </button>
          </div>
          <div className="bg-surface-container/90 border border-outline-variant/50 px-2 py-0.5 text-[8px] uppercase tracking-widest text-[#e4beb8]">
            MODO DEFENSIVO:{' '}
            <span className={player.shield ? 'text-cyan-400 animate-pulse font-bold' : 'text-primary'}>
              {player.shield ? 'BARRERA' : 'NORMAL'}
            </span>
          </div>
        </div>

        {/* Vitality Overlay HUD block */}
        <div className="absolute top-4 left-4 z-40 pl-3 pt-3 flex flex-col gap-1 text-xs font-status-code">
          <div className="flex items-center gap-2">
            <span className="font-label-caps text-[10px] text-primary tracking-widest leading-none">VITALIDAD</span>
            <div className="flex gap-0.5">
              {Array.from({ length: maxHp }).map((_, i) => (
                <div
                  key={i}
                  className={`w-3.5 h-4 border ${i < activeHp ? 'bg-primary border-primary' : 'bg-transparent border-outline-variant/30'}`}
                />
              ))}
            </div>
          </div>
          {player.health <= 1 ? (
            <div className="bg-error/15 border border-error text-[9px] text-error px-2 py-0.5 uppercase tracking-widest flicker w-fit mt-1">
              ESTADO CRÍTICO DETECTADO
            </div>
          ) : (
            <div className="bg-surface-container/80 border border-outline-variant/40 text-[9px] text-on-surface-variant/80 px-2 py-0.5 uppercase tracking-widest w-fit mt-1">
              SEÑAL DE ALINEACIÓN: ESTABLE
            </div>
          )}
        </div>

        {/* Timeline Survivability Countdown Block */}
        <div className="absolute top-4 right-4 z-40 text-right pr-3 pt-3 flex flex-col gap-1 text-xs font-status-code md:scale-100 scale-95 origin-top-right">
          <div className="bg-primary/5 border border-primary p-2 md:p-2.5 bloom-red">
            <p className="font-label-caps text-[9px] tracking-wider text-primary mb-0.5 uppercase leading-none">Tiempo Sobrevivido</p>
            <p className="font-display-horror text-2xl md:text-3xl text-primary leading-none tracking-tight">
              {timeSurvivedString}
            </p>
          </div>
          <div className="bg-surface-container/80 border border-outline-variant p-1.5 text-right w-fit mt-1 self-end">
            <p className="font-label-caps text-[8px] tracking-wider text-on-surface-variant leading-none">ASESINOS SPW: {assassins.length}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Minimal deterministic unique key calculations for keeping list rendering clean in React
function keyFromAssassin(assassin: Assassin): string {
  return `${assassin.id}-${assassin.type}`;
}
