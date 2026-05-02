import React from 'react';
import { PlayerData, Mission } from '../../types';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Zap, Coffee, Wind, Compass, LogOut, Box, Hammer, MapIcon, Maximize2, CheckCircle2, Circle } from 'lucide-react';

interface HUDProps {
  players: PlayerData[];
  missions: Mission[];
  gameTime: number;
  onExit: () => void;
  onToggleView: () => void;
  onToggleInventory: () => void;
  onToggleCrafting: () => void;
}

export const HUD: React.FC<HUDProps> = ({ players, missions, gameTime, onExit, onToggleView, onToggleInventory, onToggleCrafting }) => {
  return (
    <div className="absolute inset-0 pointer-events-none p-6 flex flex-col justify-between">
      {/* Top Bar */}
      <div className="flex justify-between items-start">
        <div className="flex gap-8">
           {players.map((p, i) => (
             <PlayerStatus key={p.id} player={p} index={i} />
           ))}
        </div>

        <div className="flex items-center gap-4 pointer-events-auto">
           <div className="bg-black/60 backdrop-blur-md border border-white/10 px-4 py-2 rounded-xl text-xs font-mono text-white/80">
              {formatTime(gameTime)}
           </div>
           <button 
             onClick={onToggleView}
             className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-xl text-white transition-all active:scale-95 border border-white/20"
           >
              <Maximize2 className="w-5 h-5" />
           </button>
           <button 
             onClick={onExit}
             className="p-3 bg-red-500/20 hover:bg-red-500/40 backdrop-blur-md rounded-xl text-red-400 transition-all border border-red-500/20"
           >
              <LogOut className="w-5 h-5" />
           </button>
        </div>
      </div>

      {/* Missions Tracker (Middle Left) */}
      <div className="flex flex-col gap-2 max-w-xs mt-32">
          <div className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-1 px-4">Active Missions</div>
          <AnimatePresence>
              {missions.map(m => (
                  <motion.div 
                    key={m.id}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    className={`p-4 rounded-xl border backdrop-blur-md flex items-start gap-3 transition-all ${
                        m.completed ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-black/40 border-white/10'
                    }`}
                  >
                      <div className="mt-0.5">
                          {m.completed ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Circle className="w-4 h-4 text-white/20" />}
                      </div>
                      <div>
                          <div className={`text-xs font-bold ${m.completed ? 'text-emerald-200 line-through opacity-50' : 'text-white'}`}>{m.title}</div>
                          <div className="text-[10px] text-white/40 mt-1 leading-tight">{m.description}</div>
                      </div>
                  </motion.div>
              ))}
          </AnimatePresence>
      </div>

      {/* Bottom Interface */}
      <div className="flex justify-center gap-4 pointer-events-auto">
         <ActionButton icon={<Box />} label="Inventory (I)" onClick={onToggleInventory} />
         <ActionButton icon={<Hammer />} label="Crafting (C)" onClick={onToggleCrafting} />
         <ActionButton icon={<MapIcon />} label="Map (M)" />
         <div className="w-px h-12 bg-white/10 mx-2 self-center" />
         <div className="flex flex-col items-center">
            <div className="text-[10px] text-white/40 uppercase tracking-tighter mb-1 font-bold">Quick Slot</div>
            <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="w-12 h-12 rounded-xl bg-black/60 border border-white/10 flex items-center justify-center text-xs font-bold text-white/20">
                        {i}
                    </div>
                ))}
            </div>
         </div>
      </div>

      {/* Side Alerts / Info */}
      <div className="absolute top-1/2 right-6 -translate-y-1/2 flex flex-col gap-4 items-end">
          <motion.div 
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="flex items-center gap-3 bg-blue-500/10 border border-blue-500/30 p-4 rounded-2xl backdrop-blur-md"
          >
              <div className="text-right">
                  <div className="text-[10px] font-bold text-blue-400/60 uppercase">Biome</div>
                  <div className="text-sm font-bold text-blue-100">Deep Woods</div>
              </div>
              <Compass className="w-6 h-6 text-blue-400 animate-spin-slow" />
          </motion.div>
      </div>
    </div>
  );
};

const PlayerStatus: React.FC<{ player: PlayerData; index: number }> = ({ player, index }) => (
  <div className={`p-4 bg-black/60 backdrop-blur-xl rounded-2xl border ${index === 0 ? 'border-blue-500/30' : 'border-emerald-500/30'} flex flex-col gap-3 min-w-[240px]`}>
    <div className="flex justify-between items-center mb-1">
        <span className={`text-xs font-black uppercase tracking-widest ${index === 0 ? 'text-blue-400' : 'text-emerald-400'}`}>
            PLAYER {index + 1}: {player.name}
        </span>
        <span className="text-[10px] font-mono text-white/40">LVL {player.stats.level}</span>
    </div>
    
    <div className="space-y-1.5">
        <StatBar icon={<Heart className="w-3 h-3" />} color="bg-red-500" value={player.stats.health} max={player.stats.maxHealth} />
        <StatBar icon={<Zap className="w-3 h-3" />} color="bg-amber-400" value={player.stats.stamina} max={player.stats.maxStamina} />
        <StatBar icon={<Coffee className="w-3 h-3" />} color="bg-orange-600" value={player.stats.hunger} max={player.stats.maxHunger} />
        {player.stats.oxygen < 100 && (
            <StatBar icon={<Wind className="w-3 h-3" />} color="bg-blue-400" value={player.stats.oxygen} max={player.stats.maxOxygen} />
        )}
    </div>

    <div className="h-1 bg-white/5 rounded-full overflow-hidden mt-1">
        <div 
          className="h-full bg-blue-400/50" 
          style={{ width: `${(player.stats.xp % 100)}%` }} 
        />
    </div>
  </div>
);

const StatBar: React.FC<{ icon: any; color: string; value: number; max: number }> = ({ icon, color, value, max }) => (
  <div className="flex items-center gap-2">
    <div className="text-white/40 opacity-70">{icon}</div>
    <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
        <motion.div 
            className={`h-full ${color}`}
            initial={{ width: 0 }}
            animate={{ width: `${(value / max) * 100}%` }}
            transition={{ type: 'spring', damping: 20 }}
        />
    </div>
  </div>
);

const ActionButton = ({ icon, label }: any) => (
    <button className="flex flex-col items-center gap-1 group">
        <div className="p-3 rounded-2xl bg-black/60 border border-white/10 text-white/60 group-hover:bg-white/10 group-hover:text-white transition-all transform group-active:scale-90 flex items-center justify-center">
            {React.cloneElement(icon as React.ReactElement, { className: 'w-6 h-6' })}
        </div>
        <span className="text-[10px] font-bold text-white/30 uppercase tracking-tighter group-hover:text-white/60 transition-colors">
            {label}
        </span>
    </button>
)

const formatTime = (seconds: number) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};
