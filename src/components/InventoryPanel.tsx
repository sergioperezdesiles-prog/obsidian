import React from 'react';
import { Backpack, Shield, Zap, Sparkles, AlertCircle } from 'lucide-react';
import { ItemType } from '../types';
import { horrorAudio } from '../utils/audio';

interface InventoryPanelProps {
  inventory: Record<ItemType, number>;
  activeShield: boolean;
  onUseItem: (type: ItemType) => void;
}

export default function InventoryPanel({
  inventory,
  activeShield,
  onUseItem,
}: InventoryPanelProps) {
  const items = [
    {
      id: 'ADRENALINE' as ItemType,
      name: 'Inyector de Adrenalina',
      description: 'Aumenta sustancialmente tu velocidad de desplazamiento por 6 segundos. Recarga energética inmediata.',
      hotkey: '1',
      icon: Zap,
      color: 'text-amber-400 border-amber-500/40',
      activeText: 'Adrenalina cargada',
    },
    {
      id: 'SHIELD' as ItemType,
      name: 'Módulo de Escudo',
      description: 'Despliega una barrera estática. Absorbe y anula por completo la próxima herida directa de un asesino.',
      hotkey: '2',
      icon: Shield,
      color: 'text-cyan-400 border-cyan-500/40',
      activeText: activeShield ? 'ESCUDO ACTIVO' : 'Disponible para activación',
    },
    {
      id: 'EMP' as ItemType,
      name: 'Batería de Pulso EMP',
      description: 'Lanza una descarga destructiva local que ralentiza de forma masiva a todos los asesinos en el sector durante 4 segundos.',
      hotkey: '3',
      icon: Sparkles,
      color: 'text-fuchsia-400 border-fuchsia-500/40',
      activeText: 'Listo para emitir pulso',
    },
  ];

  const handleUse = (type: ItemType) => {
    if (inventory[type] <= 0) return;
    if (type === 'SHIELD' && activeShield) {
      return; // Can't double up shield
    }
    horrorAudio.init();
    onUseItem(type);
  };

  return (
    <div className="w-full bg-surface-container/60 border border-outline-variant/40 p-5 rounded-none flex flex-col gap-4 font-status-code">
      <div className="border-b border-outline-variant pb-2 flex justify-between items-center">
        <span className="font-label-caps text-xs text-primary flex items-center gap-1.5 uppercase">
          <Backpack className="w-4 h-4" /> Sistema de Suministros
        </span>
        <span className="text-[10px] text-outline-variant font-mono">ENLACE INVENTARIO</span>
      </div>

      <div className="flex flex-col gap-3">
        {items.map((item) => {
          const Icon = item.icon;
          const count = inventory[item.id] || 0;
          const isButtonDisabled = count <= 0 || (item.id === 'SHIELD' && activeShield);

          return (
            <div
              key={item.id}
              className={`border p-3.5 flex flex-col gap-1.5 transition-all bg-black/40 ${
                count > 0 ? 'border-outline-variant/60' : 'border-outline-variant/15 opacity-50'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 border ${count > 0 ? item.color : 'border-outline-variant/30 text-outline-variant'} bg-black`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold font-label-caps text-primary uppercase">{item.name}</h4>
                    <p className="text-[10px] text-outline font-mono">CANTIDAD: {count}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="bg-outline-variant/10 text-on-surface-variant text-[9px] px-1.5 py-0.5 border border-outline-variant/30 font-mono">
                    Tecla [{item.hotkey}]
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-on-surface-variant/80 leading-relaxed bg-black/20 p-1.5 border-l border-outline-variant/35 mt-1 font-sans">
                {item.description}
              </p>

              {item.id === 'SHIELD' && activeShield && (
                <div className="text-[10px] text-cyan-400 font-bold bg-cyan-950/20 px-2 py-0.5 border border-cyan-800/40 flex items-center gap-1 mt-1 justify-center">
                  <Shield className="w-3.5 h-3.5 animate-pulse" /> BARRERA ACTIVA INTEGRADA
                </div>
              )}

              <button
                onClick={() => handleUse(item.id)}
                disabled={isButtonDisabled}
                className={`w-full text-center py-1.5 mt-2 font-label-caps text-[10px] border transition-all cursor-pointer select-none ${
                  isButtonDisabled
                    ? 'border-outline-variant/20 bg-transparent text-outline-variant cursor-not-allowed'
                    : 'border-primary bg-primary-container/10 text-primary hover:bg-primary hover:text-black hover:drop-shadow-[0_0_8px_rgba(255,180,168,0.3)] active:scale-98'
                }`}
              >
                {count <= 0 ? 'SIN SUMINISTROS' : item.id === 'SHIELD' && activeShield ? 'ESCUDO YA EQUIPADO' : 'ACTIVAR DISPOSITIVO'}
              </button>
            </div>
          );
        })}
      </div>

      <div className="bg-primary-container/5 border border-primary/20 p-3 flex gap-2 items-start text-xs text-on-surface-variant">
        <AlertCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
        <p className="leading-snug">
          Los suministros aparecen en el mapa como esferas pulsantes luminosas. Acércate a ellos para que sean integrados en tu cinturón táctico de manera instantánea o actívalos usando sus respectivos atajos de teclado.
        </p>
      </div>
    </div>
  );
}
