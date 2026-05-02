import React, { useState, useEffect } from 'react';
import { GameMode, ViewMode, GameState, PlayerData } from './types';
import { MainMenu } from './components/UI/MainMenu';
import { GameView } from './components/GameView';
import { CharacterSelection } from './components/UI/CharacterSelection';
import { LevelSelection } from './components/UI/LevelSelection';
import { motion, AnimatePresence } from 'motion/react';

const INITIAL_PLAYER_STATS = {
  health: 100,
  maxHealth: 100,
  stamina: 100,
  maxStamina: 100,
  hunger: 100,
  maxHunger: 100,
  oxygen: 100,
  maxOxygen: 100,
  xp: 0,
  level: 1,
  coins: 0,
};

const createNewPlayer = (id: string, name: string): PlayerData => ({
  id,
  name,
  pos: { x: 0, y: 0 },
  pos3d: { x: 0, y: 1.6, z: 0 },
  inventory: [],
  stats: { ...INITIAL_PLAYER_STATS },
  characterId: 'warrior',
  isSprinting: false,
});

export default function App() {
  const [gameState, setGameState] = useState<GameState>({
    mode: GameMode.MENU,
    viewMode: ViewMode.VIEW_2D,
    players: [],
    currentLevel: 1,
    unlockedLevels: [1],
    missions: [],
    worldSeed: Math.random().toString(36).substring(7),
    gameTime: 0,
    activeObjects: [],
    activeEnemies: [],
    activeCollectibles: [],
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load game state
    const saved = localStorage.getItem('infinite_realms_save');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setGameState(prev => ({ ...prev, ...parsed, mode: GameMode.MENU }));
      } catch (e) {
        console.error("Failed to load save", e);
      }
    }
    setLoading(false);
  }, []);

  const saveGame = (state: GameState) => {
    localStorage.setItem('infinite_realms_save', JSON.stringify({
      unlockedLevels: state.unlockedLevels,
      players: state.players,
      currentLevel: state.currentLevel,
    }));
  };

  const [pendingPlayers, setPendingPlayers] = useState<{ name: string, characterId: string }[] | null>(null);
  const [showLevelSelect, setShowLevelSelect] = useState(false);

  const startGame = (mode: GameMode, selectedPlayers: { name: string, characterId: string }[]) => {
    const players = selectedPlayers.map((p, i) => {
      const player = createNewPlayer(`p${i + 1}`, p.name);
      player.characterId = p.characterId;
      return player;
    });

    setGameState(prev => ({
      ...prev,
      mode,
      players,
      viewMode: ViewMode.VIEW_2D,
    }));
  };

  if (loading) return <div className="h-screen w-screen bg-black flex items-center justify-center text-white font-mono uppercase tracking-[0.3em]">Loading Realities...</div>;

  return (
    <div className="h-screen w-screen overflow-hidden bg-neutral-900 text-neutral-100 font-sans selection:bg-blue-500/30">
      <AnimatePresence mode="wait">
        {gameState.mode === GameMode.MENU && (
          <motion.div
            key="menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-full w-full"
          >
            <MainMenu 
              onStartSingle={() => setGameState(prev => ({ ...prev, mode: GameMode.SINGLE_PLAYER }))}
              onStartLocal={() => setGameState(prev => ({ ...prev, mode: GameMode.LOCAL_MULTIPLAYER }))}
              onStartOnline={() => setGameState(prev => ({ ...prev, mode: GameMode.ONLINE_LOBBY }))}
              unlockedLevels={gameState.unlockedLevels}
            />
          </motion.div>
        )}

        {(gameState.mode === GameMode.SINGLE_PLAYER || gameState.mode === GameMode.LOCAL_MULTIPLAYER) && gameState.players.length === 0 && (
           <motion.div
            key="char-select"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="h-full w-full"
           >
             <CharacterSelection 
                isMultiplayer={gameState.mode === GameMode.LOCAL_MULTIPLAYER}
                onSelect={(players) => {
                    setPendingPlayers(players);
                    setShowLevelSelect(true);
                }}
                onBack={() => setGameState(prev => ({ ...prev, mode: GameMode.MENU }))}
             />
           </motion.div>
        )}

        {showLevelSelect && (
            <motion.div
                key="level-select"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="h-full w-full fixed inset-0 z-50 bg-black"
            >
                <LevelSelection 
                    unlockedLevels={gameState.unlockedLevels}
                    currentLevel={gameState.currentLevel}
                    onSelect={(id) => {
                        if (pendingPlayers) {
                            setGameState(prev => ({ ...prev, currentLevel: id }));
                            startGame(gameState.mode, pendingPlayers);
                            setShowLevelSelect(false);
                            setPendingPlayers(null);
                        }
                    }}
                    onBack={() => setShowLevelSelect(false)}
                />
            </motion.div>
        )}

        {gameState.players.length > 0 && (
          <motion.div
            key="game"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-full w-full"
          >
            <GameView 
              gameState={gameState}
              setGameState={setGameState}
              onExit={() => {
                saveGame(gameState);
                setGameState(prev => ({ ...prev, mode: GameMode.MENU, players: [] }));
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
