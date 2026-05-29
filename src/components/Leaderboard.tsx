import React from 'react';
import { Trophy, X, Skull, Award, Calendar, ChevronRight } from 'lucide-react';
import { HighScore } from '../types';
import { horrorAudio } from '../utils/audio';

interface LeaderboardProps {
  highscores: HighScore[];
  onClose: () => void;
}

export default function Leaderboard({ highscores, onClose }: LeaderboardProps) {
  const getRankBadgeColor = (index: number) => {
    switch (index) {
      case 0:
        return 'text-primary border-primary bg-primary/10';
      case 1:
        return 'text-amber-400 border-amber-500/40 bg-amber-500/5';
      case 2:
        return 'text-cyan-400 border-cyan-500/40 bg-cyan-500/5';
      default:
        return 'text-on-surface-variant/60 border-outline-variant/30';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      {/* Central Card resembling a technical report sheet */}
      <div className="relative w-full max-w-2xl bg-surface border border-outline-variant p-6 md:p-8 shadow-[0_0_50px_rgba(0,0,0,1)] flex flex-col max-h-[85vh] overflow-hidden">
        
        {/* Deco brackets */}
        <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-primary"></div>
        <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-primary"></div>
        <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-primary"></div>
        <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-primary"></div>

        {/* Top Header */}
        <div className="flex justify-between items-center border-b border-outline-variant pb-4 mb-6 mt-2">
          <div className="flex items-center gap-2.5">
            <Skull className="w-6 h-6 text-primary animate-pulse flex-shrink-0" />
            <div>
              <h2 className="font-display-horror text-xl md:text-2xl text-primary tracking-tight uppercase leading-none">
                HISTORIAL DE VÍCTIMAS
              </h2>
              <p className="font-label-caps text-[9px] text-outline tracking-[0.2em] mt-1.5 uppercase">
                EXPEDIENTES INTERNOS // FALLO BIOMÉTRICO DETECTADO
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              horrorAudio.init();
              horrorAudio.playClick();
              onClose();
            }}
            className="p-1 border border-outline-variant hover:border-primary hover:text-primary text-on-surface-variant transition-all cursor-pointer flex items-center justify-center"
            title="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scroll list */}
        <div className="flex-grow overflow-y-auto pr-1 flex flex-col gap-3 custom-scrollbar">
          {highscores.length === 0 ? (
            <div className="text-center py-12 flex flex-col items-center gap-3">
              <div className="w-12 h-12 border border-outline-variant/30 flex items-center justify-center bg-black/40 text-outline-variant opacity-60">
                <Skull className="w-6 h-6" />
              </div>
              <p className="font-status-code text-xs text-outline italic">
                Ninguna víctima registrada bajo este sector todavía. El vacío espera.
              </p>
            </div>
          ) : (
            highscores
              .slice(0, 50) // Show top 50
              .map((score, idx) => (
                <div
                  key={score.id || idx}
                  className={`border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-black/30 transition-all hover:bg-black/50 ${
                    idx === 0 ? 'border-primary/50' : 'border-outline-variant/30'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Rank indicator */}
                    <div className={`w-8 h-8 border flex items-center justify-center font-status-code text-xs font-bold ${getRankBadgeColor(idx)}`}>
                      {idx + 1}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-label-caps text-xs text-primary uppercase font-bold truncate max-w-[150px] sm:max-w-[200px]">
                          {score.playerName || 'SUJETO_ANÓNIMO'}
                        </span>
                        {idx === 0 && (
                          <span className="text-[8px] bg-primary-container/20 text-primary border border-primary/40 px-1 py-0.5 rounded-none uppercase tracking-widest font-mono">
                            Última Cumbre
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-outline font-mono mt-0.5">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-outline-variant" /> {score.timestamp}
                        </span>
                        <span>•</span>
                        <span>{score.assassinsCount} {score.assassinsCount === 1 ? 'ASESINO' : 'ASESINOS'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Score details */}
                  <div className="flex items-center gap-4 border-t border-dotted border-outline-variant/40 sm:border-t-0 pt-2 sm:pt-0 justify-between sm:justify-start">
                    <div className="text-right flex flex-col justify-center">
                      <span className="text-[9px] text-on-surface-variant/60 font-mono uppercase">Tiempo de Supervivencia</span>
                      <span className="font-display-horror text-xl text-primary leading-none glow-text mt-1">
                        {score.timeSurvivedString}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-outline-variant hidden sm:block" />
                  </div>
                </div>
              ))
          )}
        </div>

        {/* Warning advisory notice */}
        <div className="mt-6 border-t border-outline-variant/20 pt-4 text-center">
          <p className="font-status-code text-[10px] text-outline-variant leading-relaxed">
            * CUALQUIER INTENTO DE ESCAPAR DEL CUADRANTE RESULTARÁ EN UNA EJECUCIÓN INMEDIATA DEL SISTEMA.
            <br />
            EL HISTORIAL CONTINÚA EXPANDIÉNDOSE.
          </p>
        </div>
      </div>
    </div>
  );
}
