import React from 'react';
import { motion } from 'motion/react';
import { Play, Users, Globe, Settings, Map as MapIcon, Award } from 'lucide-react';

interface MainMenuProps {
  onStartSingle: () => void;
  onStartLocal: () => void;
  onStartOnline: () => void;
  unlockedLevels: number[];
}

export const MainMenu: React.FC<MainMenuProps> = ({ onStartSingle, onStartLocal, onStartOnline, unlockedLevels }) => {
  return (
    <div className="relative h-full w-full flex flex-col items-center justify-center bg-gradient-to-b from-neutral-900 to-neutral-950 overflow-hidden">
      {/* Background Animated Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-600 rounded-full blur-[120px] animate-pulse delay-700" />
      </div>

      <motion.div 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="z-10 text-center mb-12"
      >
        <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-emerald-400 to-indigo-400 italic">
          INFINITE REALMS
        </h1>
        <p className="text-blue-400/60 font-mono tracking-widest text-sm uppercase mt-2">Dual World Hybrid Adventure</p>
      </motion.div>

      <div className="z-10 grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl px-6">
        <MenuButton 
            icon={<Play className="w-5 h-5" />}
            label="Single Player" 
            sub="Explore, survive and conquer solo"
            onClick={onStartSingle}
            primary
        />
        <MenuButton 
            icon={<Users className="w-5 h-5" />}
            label="Local Multiplayer" 
            sub="Two players, one keyboard"
            onClick={onStartLocal}
        />
        <MenuButton 
            icon={<Globe className="w-5 h-5" />}
            label="Online Relay" 
            sub="Placeholder for cloud sync"
            onClick={onStartOnline}
            disabled
        />
        <div className="grid grid-cols-2 gap-4">
           <SmallButton icon={<MapIcon className="w-4 h-4" />} label="World Map" />
           <SmallButton icon={<Award className="w-4 h-4" />} label="Achievements" />
        </div>
      </div>

      <div className="mt-12 text-neutral-500 text-xs font-mono">
        v0.1.0 Prototype Alpha
      </div>
    </div>
  );
};

const MenuButton = ({ icon, label, sub, onClick, primary = false, disabled = false }: any) => (
  <motion.button
    whileHover={!disabled ? { scale: 1.02, x: 5 } : {}}
    whileTap={!disabled ? { scale: 0.98 } : {}}
    onClick={onClick}
    disabled={disabled}
    className={`p-6 rounded-2xl border flex flex-col items-start transition-all text-left ${
      disabled ? 'opacity-40 grayscale cursor-not-allowed border-neutral-800 bg-neutral-900/50' : 
      primary ? 'bg-blue-600/10 border-blue-500/50 hover:bg-blue-600/20 hover:border-blue-400' : 
      'bg-neutral-800/50 border-neutral-700 hover:bg-neutral-800 hover:border-neutral-500'
    }`}
  >
    <div className={`p-2 rounded-lg mb-4 ${primary ? 'bg-blue-500 text-white' : 'bg-neutral-700 text-neutral-300'}`}>
      {icon}
    </div>
    <div className="font-bold text-lg">{label}</div>
    <div className="text-xs text-neutral-400 mt-1">{sub}</div>
  </motion.button>
);

const SmallButton = ({ icon, label }: any) => (
    <button className="flex items-center gap-2 p-3 rounded-lg bg-neutral-800/50 border border-neutral-700 hover:bg-neutral-800 transition-colors text-xs font-medium text-neutral-300">
        {icon}
        {label}
    </button>
)
