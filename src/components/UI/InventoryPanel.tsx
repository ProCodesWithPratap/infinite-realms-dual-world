import React from 'react';
import { motion } from 'motion/react';
import { X, Package } from 'lucide-react';
import { InventoryItem } from '../../types';

interface InventoryPanelProps {
  items: InventoryItem[];
  onClose: () => void;
}

export const InventoryPanel: React.FC<InventoryPanelProps> = ({ items, onClose }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="absolute inset-0 z-50 flex items-center justify-center p-12 bg-black/40 backdrop-blur-sm pointer-events-auto"
    >
      <div className="bg-neutral-900 border border-neutral-700 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        <div className="p-6 border-b border-neutral-800 flex justify-between items-center bg-neutral-800/50">
          <div className="flex items-center gap-3">
            <Package className="text-blue-400" />
            <h2 className="text-xl font-bold uppercase tracking-wider">Inventory</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-8 grid grid-cols-4 gap-4 max-h-[60vh] overflow-y-auto">
          {items.length === 0 ? (
            <div className="col-span-4 text-center py-20 text-neutral-500 font-mono text-sm">
              [ EMPTY STORAGE ]
            </div>
          ) : (
            items.map(item => (
              <div key={item.id} className="bg-neutral-800 p-4 rounded-2xl border border-neutral-700 flex flex-col items-center gap-2 group hover:border-blue-500/50 transition-colors">
                <div className="text-3xl filter saturate-50 group-hover:saturate-100 transition-all">
                  {getItemIcon(item.id)}
                </div>
                <div className="text-[10px] font-bold text-neutral-400 uppercase text-center truncate w-full">
                  {item.name}
                </div>
                <div className="text-xs font-black text-blue-400">
                  x{item.quantity}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </motion.div>
  );
};

const getItemIcon = (id: string) => {
  switch(id) {
    case 'wood': return '🪵';
    case 'stone': return '🪨';
    case 'food': return '🍎';
    case 'coin': return '🪙';
    case 'energy': return '⚡';
    case 'sword_wooden': return '🗡️';
    case 'health_kit': return '🩹';
    case 'campfire': return '🔥';
    default: return '📦';
  }
}
