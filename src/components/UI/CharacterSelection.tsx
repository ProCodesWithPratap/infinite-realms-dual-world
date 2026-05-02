import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Check, Shield, Sword, Zap } from 'lucide-react';

interface CharacterSelectionProps {
  isMultiplayer: boolean;
  onSelect: (players: { name: string; characterId: string }[]) => void;
  onBack: () => void;
}

const CHARACTERS = [
  { id: 'warrior', name: 'Warrior', icon: <Shield />, color: '#ef4444', stats: { atk: 8, def: 10, spd: 4 } },
  { id: 'scout', name: 'Scout', icon: <Zap />, color: '#eab308', stats: { atk: 5, def: 5, spd: 10 } },
  { id: 'mercenary', name: 'Mercenary', icon: <Sword />, color: '#3b82f6', stats: { atk: 10, def: 4, spd: 6 } },
];

export const CharacterSelection: React.FC<CharacterSelectionProps> = ({ isMultiplayer, onSelect, onBack }) => {
  const [p1, setP1] = useState({ name: 'Player 1', characterId: 'warrior' });
  const [p2, setP2] = useState({ name: 'Player 2', characterId: 'scout' });

  return (
    <div className="h-full w-full flex flex-col p-12 bg-neutral-950 overflow-y-auto">
      <button onClick={onBack} className="flex gap-2 items-center text-neutral-400 hover:text-white transition-colors mb-8">
        <ArrowLeft className="w-4 h-4" />
        Back to Menu
      </button>

      <div className="flex flex-col md:flex-row gap-12 justify-center">
        <div className="flex-1 max-w-md">
          <h2 className="text-3xl font-bold mb-6 text-blue-400">Player 1 Configuration</h2>
          <div className="space-y-4">
             <input 
                value={p1.name} 
                onChange={e => setP1(prev => ({ ...prev, name: e.target.value }))}
                className="w-full bg-neutral-900 border border-neutral-700 p-3 rounded-lg focus:outline-none focus:border-blue-500"
                placeholder="Enter Name"
             />
             <div className="grid grid-cols-1 gap-3">
               {CHARACTERS.map(c => (
                 <CharCard 
                    key={c.id} 
                    char={c} 
                    selected={p1.characterId === c.id} 
                    onClick={() => setP1(prev => ({ ...prev, characterId: c.id }))} 
                 />
               ))}
             </div>
          </div>
        </div>

        {isMultiplayer && (
          <div className="flex-1 max-w-md">
            <h2 className="text-3xl font-bold mb-6 text-emerald-400">Player 2 Configuration</h2>
            <div className="space-y-4">
               <input 
                  value={p2.name} 
                  onChange={e => setP2(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-neutral-900 border border-neutral-700 p-3 rounded-lg focus:outline-none focus:border-emerald-500"
                  placeholder="Enter Name"
               />
               <div className="grid grid-cols-1 gap-3">
                 {CHARACTERS.map(c => (
                   <CharCard 
                      key={c.id} 
                      char={c} 
                      selected={p2.characterId === c.id} 
                      onClick={() => setP2(prev => ({ ...prev, characterId: c.id }))} 
                   />
                 ))}
               </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-12 flex justify-center">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            const players = [p1];
            if (isMultiplayer) players.push(p2);
            onSelect(players);
          }}
          className="px-12 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2"
        >
          <Check className="w-5 h-5" />
          ENTER THE REALM
        </motion.button>
      </div>
    </div>
  );
};

const CharCard = ({ char, selected, onClick }: any) => (
  <button 
    onClick={onClick}
    className={`p-4 rounded-xl border flex items-center gap-4 transition-all text-left ${
      selected ? 'bg-blue-600/20 border-blue-500' : 'bg-neutral-900 border-neutral-800 hover:border-neutral-600'
    }`}
  >
    <div className={`p-3 rounded-lg bg-neutral-800 ${selected ? 'text-blue-400' : 'text-neutral-500'}`}>
        {char.icon}
    </div>
    <div className="flex-1">
      <div className="font-bold">{char.name}</div>
      <div className="text-[10px] uppercase tracking-wider text-neutral-500 mt-1 flex gap-4">
          <span>ATK {char.stats.atk}</span>
          <span>DEF {char.stats.def}</span>
          <span>SPD {char.stats.spd}</span>
      </div>
    </div>
    {selected && <div className="w-4 h-4 rounded-full bg-blue-500" />}
  </button>
)
