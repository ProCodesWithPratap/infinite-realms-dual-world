import React from 'react';
import { motion } from 'motion/react';
import { Lock, MapPin, CheckCircle } from 'lucide-react';
import { LEVELS } from '../../constants';

interface LevelSelectionProps {
  unlockedLevels: number[];
  currentLevel: number;
  onSelect: (id: number) => void;
  onBack: () => void;
}

export const LevelSelection: React.FC<LevelSelectionProps> = ({ unlockedLevels, currentLevel, onSelect, onBack }) => {
  return (
    <div className="h-full w-full flex flex-col p-12 bg-neutral-950 overflow-y-auto">
      <h2 className="text-4xl font-black mb-8 text-white uppercase tracking-wider">Select Realm</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {LEVELS.map((level) => {
          const isUnlocked = unlockedLevels.includes(level.id);
          const isCurrent = currentLevel === level.id;

          return (
            <motion.button
              key={level.id}
              whileHover={isUnlocked ? { scale: 1.02, y: -5 } : {}}
              onClick={() => isUnlocked && onSelect(level.id)}
              disabled={!isUnlocked}
              className={`relative p-6 rounded-2xl border text-left flex flex-col justify-between h-48 transition-all ${
                isCurrent ? 'border-blue-500 bg-blue-600/10' : 
                isUnlocked ? 'border-neutral-700 bg-neutral-900 hover:border-neutral-500' : 
                'border-neutral-800 bg-neutral-900/30 opacity-50 grayscale cursor-not-allowed'
              }`}
            >
              <div>
                 <div className="flex justify-between items-start">
                    <div className={`p-2 rounded-lg ${isUnlocked ? 'bg-blue-500/20 text-blue-400' : 'bg-neutral-800 text-neutral-600'}`}>
                        <MapPin className="w-5 h-5" />
                    </div>
                    {isUnlocked ? (
                         <CheckCircle className={`w-5 h-5 ${isCurrent ? 'text-blue-400' : 'text-neutral-600'}`} />
                    ) : (
                        <Lock className="w-5 h-5 text-neutral-600" />
                    )}
                 </div>
                 <h3 className="text-xl font-bold mt-4">{level.name}</h3>
                 <p className="text-xs text-neutral-500 mt-1">{level.biome}</p>
              </div>
              
              {!isUnlocked && (
                <div className="text-[10px] font-mono text-amber-500/80 uppercase">
                   Unlock: {level.unlockCondition}
                </div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
