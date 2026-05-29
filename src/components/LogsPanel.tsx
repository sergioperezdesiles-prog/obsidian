import React, { useEffect, useRef } from 'react';
import { Terminal, Shield, RefreshCw, AlertTriangle, Radio } from 'lucide-react';
import { LogEntry } from '../types';

interface LogsPanelProps {
  logs: LogEntry[];
}

export default function LogsPanel({ logs }: LogsPanelProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto scroll logs container to the absolute bottom when new records spawn
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs]);

  const getLogStyle = (type: LogEntry['type']) => {
    switch (type) {
      case 'WARNING':
        return {
          icon: AlertTriangle,
          containerClass: 'border-l-2 border-amber-500 bg-amber-500/5 text-amber-300',
          timeClass: 'text-amber-500',
        };
      case 'ALERT':
        return {
          icon: Radio,
          containerClass: 'border-l-2 border-error bg-error/10 text-error animate-pulse font-bold',
          timeClass: 'text-error',
        };
      case 'SYSTEM':
        return {
          icon: RefreshCw,
          containerClass: 'border-l-2 border-primary bg-primary/5 text-primary',
          timeClass: 'text-primary',
        };
      default:
        return {
          icon: Terminal,
          containerClass: 'border-l-2 border-outline-variant bg-black/20 text-on-surface-variant/80',
          timeClass: 'text-outline',
        };
    }
  };

  return (
    <div className="w-full bg-surface-container/60 border border-outline-variant/40 p-5 rounded-none flex flex-col gap-4 font-status-code h-full min-h-[350px]">
      <div className="border-b border-outline-variant pb-2 flex justify-between items-center">
        <span className="font-label-caps text-xs text-primary flex items-center gap-1.5 uppercase">
          <Terminal className="w-4 h-4" /> Registro de EventoS (Sector 7)
        </span>
        <span className="text-[10px] text-outline-variant font-mono">STATUS: LIVE_FEED</span>
      </div>

      <div
        ref={containerRef}
        className="flex-grow overflow-y-auto max-h-[400px] flex flex-col gap-2 pr-1 custom-scrollbar text-xs leading-relaxed"
      >
        {logs.length === 0 ? (
          <div className="text-center text-outline-variant italic py-8">
            Espere... Cargando flujos de datos.
          </div>
        ) : (
          logs.map((log) => {
            const styles = getLogStyle(log.type);
            const LogIcon = styles.icon;

            return (
              <div
                key={log.id}
                className={`p-2.5 flex items-start gap-2.5 transition-all text-[11px] ${styles.containerClass}`}
              >
                <LogIcon className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 opacity-80" />
                <div className="flex-grow">
                  <span className={`font-mono text-[10px] ${styles.timeClass} mr-1.5`}>
                    [{log.time}]
                  </span>
                  <span className="font-mono">{log.text}</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="border-t border-outline-variant/30 pt-2 flex justify-between text-[10px] text-outline-variant uppercase">
        <span>ENLACE: ESTABLE</span>
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> SENSOR EN TIEMPO REAL
        </span>
      </div>
    </div>
  );
}
