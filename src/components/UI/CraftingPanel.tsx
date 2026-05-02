import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { X, Hammer, ArrowRight } from 'lucide-react';
import { InventoryItem, PlayerData } from '../../types';
import { CRAFTING_RECIPES, ITEMS } from '../../constants';

interface CraftingPanelProps {
  player: PlayerData;
  onCraft: (recipeId: string) => void;
  onClose: () => void;
}

export const CraftingPanel: React.FC<CraftingPanelProps> = ({ player, onCraft, onClose }) => {
  const inventoryMap = useMemo(() => {
    const map: Record<string, number> = {};
    player.inventory.forEach(item => {
      map[item.id] = item.quantity;
    });
    return map;
  }, [player.inventory]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="absolute inset-0 z-50 flex items-center justify-center p-12 bg-black/40 backdrop-blur-sm pointer-events-auto"
    >
      <div className="bg-neutral-900 border border-neutral-700 w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        <div className="p-6 border-b border-neutral-800 flex justify-between items-center bg-neutral-800/50">
          <div className="flex items-center gap-3">
            <Hammer className="text-emerald-400" />
            <h2 className="text-xl font-bold uppercase tracking-wider">Workbench</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto">
          {CRAFTING_RECIPES.map(recipe => {
            const canCraft = recipe.ingredients.every(ing => (inventoryMap[ing.itemId] || 0) >= ing.amount);

            return (
              <div 
                key={recipe.id}
                className={`p-5 rounded-2xl border transition-all ${
                  canCraft ? 'bg-neutral-800 border-emerald-500/30 hover:border-emerald-500 hover:bg-neutral-750' : 'bg-neutral-900/50 border-neutral-800 opacity-60'
                }`}
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-4xl">{recipe.icon}</div>
                  <div className="flex-1">
                    <h3 className="font-bold text-white uppercase tracking-tight">{recipe.name}</h3>
                    <div className="text-[10px] text-neutral-500 font-mono">ID: {recipe.id}</div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-6">
                  {recipe.ingredients.map(ing => {
                    const count = inventoryMap[ing.itemId] || 0;
                    const hasEnought = count >= ing.amount;
                    return (
                      <div key={ing.itemId} className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 border ${
                        hasEnought ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
                      }`}>
                         {ing.itemId.toUpperCase()} {count}/{ing.amount}
                      </div>
                    );
                  })}
                </div>

                <button 
                  onClick={() => canCraft && onCraft(recipe.id)}
                  disabled={!canCraft}
                  className={`w-full py-3 rounded-xl font-black text-xs uppercase tracking-[0.1em] flex items-center justify-center gap-2 transition-all ${
                    canCraft ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/20 active:scale-95' : 'bg-neutral-700 text-neutral-500 cursor-not-allowed'
                  }`}
                >
                  Assemble Item <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};
