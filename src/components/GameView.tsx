import React, { useState, useEffect, useRef } from 'react';
import { GameState, ViewMode, Vec2, ObjectType, WorldObject, Enemy, Collectible } from '../types';
import { HUD } from './UI/HUD';
import { GameCanvas2D } from './GameCanvas2D';
import { GameCanvas3D } from './GameCanvas3D';
import { useGameInput } from '../hooks/useGameInput';
import { WORLD_DYNAMICS, ITEMS, CRAFTING_RECIPES, CHUNK_SIZE, TILE_SIZE } from '../constants';
import { InventoryPanel } from './UI/InventoryPanel';
import { CraftingPanel } from './UI/CraftingPanel';
import { AnimatePresence } from 'motion/react';

interface GameViewProps {
  gameState: GameState;
  setGameState: React.Dispatch<React.SetStateAction<GameState>>;
  onExit: () => void;
}

export const GameView: React.FC<GameViewProps> = ({ gameState, setGameState, onExit }) => {
  const input = useGameInput();
  const lastTimeRef = useRef<number>(0);
  const requestRef = useRef<number>(0);
  const [showInventory, setShowInventory] = useState(false);
  const [showCrafting, setShowCrafting] = useState(false);

  // Initialize objects and enemies if empty
  useEffect(() => {
    if ((gameState.activeObjects || []).length === 0) {
        const objects: WorldObject[] = [];
        const enemies: Enemy[] = [];
        const collectibles: Collectible[] = [];

        // Simple seed-based random generation for initial area
        for (let i = 0; i < 80; i++) {
            objects.push({
                id: `tree_${i}`,
                type: ObjectType.TREE,
                pos: { x: (Math.random() - 0.5) * 6000, y: (Math.random() - 0.5) * 6000 },
                health: 100,
                yields: [{ itemId: 'wood', amount: 3 }]
            });
            objects.push({
                id: `rock_${i}`,
                type: ObjectType.ROCK,
                pos: { x: (Math.random() - 0.5) * 6000, y: (Math.random() - 0.5) * 6000 },
                health: 100,
                yields: [{ itemId: 'stone', amount: 2 }]
            });
        }

        for (let i = 0; i < 20; i++) {
            enemies.push({
                id: `slime_${i}`,
                type: 'SLIME',
                pos: { x: (Math.random() - 0.5) * 5000, y: (Math.random() - 0.5) * 5000 },
                health: 50,
                maxHealth: 50,
                speed: 40,
                damage: 5
            });
        }

        for (let i = 0; i < 60; i++) {
            collectibles.push({
                id: `food_${i}`,
                itemId: 'food',
                pos: { x: (Math.random() - 0.5) * 4000, y: (Math.random() - 0.5) * 4000 },
                amount: 1
            });
            collectibles.push({
                id: `wood_pickup_${i}`,
                itemId: 'wood',
                pos: { x: (Math.random() - 0.5) * 4000, y: (Math.random() - 0.5) * 4000 },
                amount: 2
            });
        }

        setGameState(prev => ({
            ...prev,
            activeObjects: objects,
            activeEnemies: enemies,
            activeCollectibles: collectibles,
            missions: [
                { id: 'm1', title: 'First Steps', description: 'Collect 5 Wood and 3 Food to survive the first night.', completed: false, reward: { coins: 50, xp: 100 } }
            ]
        }));
    }
  }, []);

  const handleCraft = (recipeId: string) => {
      const recipe = CRAFTING_RECIPES.find(r => r.id === recipeId);
      if (!recipe) return;

      setGameState(prev => {
          const p1 = { ...prev.players[0] };
          const newInventory = [...p1.inventory];

          // Consume ingredients
          recipe.ingredients.forEach(ing => {
              const item = newInventory.find(i => i.id === ing.itemId);
              if (item) item.quantity -= ing.amount;
          });

          // Add result
          const existing = newInventory.find(i => i.id === recipe.resultItemId);
          if (existing) {
              existing.quantity += 1;
          } else {
              const itemInfo = Object.values(ITEMS).find(it => it.id === recipe.resultItemId);
              newInventory.push({
                  id: recipe.resultItemId,
                  name: (itemInfo as any)?.name || recipe.resultItemId,
                  type: (itemInfo as any)?.type || 'resource',
                  quantity: 1
              });
          }

          p1.inventory = newInventory.filter(i => i.quantity > 0);
          const newPlayers = [...prev.players];
          newPlayers[0] = p1;

          return { ...prev, players: newPlayers };
      });
  };

  const update = (time: number) => {
    const deltaTime = (time - lastTimeRef.current) / 1000;
    lastTimeRef.current = time;
    if (deltaTime > 0.1) return;

    setGameState(prev => {
      // 1. Player logic
      const newPlayers = prev.players.map((p, i) => {
        const controls = i === 0 ? input.p1 : input.p2;
        if (!controls) return p;

        const speed = p.isSprinting ? 250 : 150;
        const dx = controls.left ? -1 : controls.right ? 1 : 0;
        const dy = controls.up ? -1 : controls.down ? 1 : 0;

        let nextX = p.pos.x + dx * speed * deltaTime;
        let nextY = p.pos.y + dy * speed * deltaTime;

        // Water drag logic
        const cx = Math.floor(p.pos.x / (CHUNK_SIZE * TILE_SIZE));
        const cy = Math.floor(p.pos.y / (CHUNK_SIZE * TILE_SIZE));
        const hVal = (h: number, x: number, y: number) => {
            let res = 0x811c9dc5;
            const combined = Math.floor(x) + "," + Math.floor(y);
            for (let i = 0; i < combined.length; i++) {
                res ^= combined.charCodeAt(i);
                res += (res << 1) + (res << 4) + (res << 7) + (res << 8) + (res << 24);
            }
            return (res >>> 0) / 4294967295;
        };
        const val = hVal(0, cx * 0.1, cy * 0.1);
        const isWater = val >= 0.5 && val < 0.6; // Same logic as getBiome in Canvas2D
        if (isWater) {
            nextX = p.pos.x + dx * speed * deltaTime * WORLD_DYNAMICS.WATER_DRAG;
            nextY = p.pos.y + dy * speed * deltaTime * WORLD_DYNAMICS.WATER_DRAG;
        }

        // Collision detection with objects
        const collision = (prev.activeObjects || []).find(obj => {
            const dist = Math.sqrt((nextX - obj.pos.x)**2 + (nextY - obj.pos.y)**2);
            return dist < (obj.type === ObjectType.TREE ? 30 : 25);
        });

        if (collision) {
            nextX = p.pos.x;
            nextY = p.pos.y;
        }

        const newStats = { ...p.stats };
        if (p.isSprinting && (dx !== 0 || dy !== 0)) {
            newStats.stamina = Math.max(0, newStats.stamina - 15 * deltaTime);
        } else {
            newStats.stamina = Math.min(newStats.maxStamina, newStats.stamina + 10 * deltaTime);
        }
        newStats.hunger = Math.max(0, newStats.hunger - WORLD_DYNAMICS.HUNGER_RATE * 10 * deltaTime);

        return {
          ...p,
          pos: { x: nextX, y: nextY },
          stats: newStats,
          isSprinting: controls.sprint && newStats.stamina > 0,
        };
      });

      // 2. Enemy AI logic (move toward P1)
      const p1 = newPlayers[0];
      const newEnemies = (prev.activeEnemies || []).map(en => {
          const dist = Math.sqrt((p1.pos.x - en.pos.x)**2 + (p1.pos.y - en.pos.y)**2);
          if (dist < 400 && dist > 20) {
              const dx = (p1.pos.x - en.pos.x) / dist;
              const dy = (p1.pos.y - en.pos.y) / dist;
              return {
                  ...en,
                  pos: {
                      x: en.pos.x + dx * en.speed * deltaTime,
                      y: en.pos.y + dy * en.speed * deltaTime
                  }
              };
          }
          return en;
      });

      // 3. Collection logic
      let newCollectibles = [...(prev.activeCollectibles || [])];
      const updatedPlayers = newPlayers.map(p => {
          const near = newCollectibles.find(c => {
              const dist = Math.sqrt((p.pos.x - c.pos.x)**2 + (p.pos.y - c.pos.y)**2);
              return dist < 30;
          });

          if (near) {
              newCollectibles = newCollectibles.filter(c => c.id !== near.id);
              const newInventory = [...p.inventory];
              const existing = newInventory.find(i => i.id === near.itemId);
              if (existing) {
                  existing.quantity += near.amount;
              } else {
                  const itemInfo = Object.values(ITEMS).find(it => (it as any).id === near.itemId);
                  newInventory.push({
                      id: near.itemId,
                      name: (itemInfo as any)?.name || near.itemId,
                      type: (itemInfo as any)?.type || 'resource',
                      quantity: near.amount
                  });
              }
              return { ...p, inventory: newInventory };
          }
          return p;
      });

      // 4. Mission Logic
      const missions = prev.missions.map(m => {
          if (m.id === 'm1' && !m.completed) {
              const wood = p1.inventory.find(i => i.id === 'wood')?.quantity || 0;
              const food = p1.inventory.find(i => i.id === 'food')?.quantity || 0;
              if (wood >= 5 && food >= 3) {
                  return { ...m, completed: true };
              }
          }
          return m;
      });

      return {
        ...prev,
        players: updatedPlayers,
        activeEnemies: newEnemies,
        activeCollectibles: newCollectibles,
        missions,
        gameTime: prev.gameTime + deltaTime,
      };
    });

    requestRef.current = requestAnimationFrame(update);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(update);
    return () => cancelAnimationFrame(requestRef.current);
  }, []);

  const toggleViewMode = () => {
    setGameState(prev => ({
      ...prev,
      viewMode: prev.viewMode === ViewMode.VIEW_2D ? ViewMode.VIEW_3D : ViewMode.VIEW_2D,
    }));
  };

  // Input listeners for panels
  useEffect(() => {
    if (input.p1.inventory) setShowInventory(prev => !prev);
    if (input.p1.craft) setShowCrafting(prev => !prev);
  }, [input.p1.inventory, input.p1.craft]);

  return (
    <div className="relative h-full w-full bg-black overflow-hidden">
      {gameState.viewMode === ViewMode.VIEW_2D ? (
        <GameCanvas2D players={gameState.players} gameState={gameState} />
      ) : (
        <GameCanvas3D players={gameState.players} gameState={gameState} />
      )}

      {/* HUD Layer */}
      <HUD 
        players={gameState.players} 
        missions={gameState.missions}
        gameTime={gameState.gameTime} 
        onExit={onExit}
        onToggleView={toggleViewMode}
        onToggleInventory={() => setShowInventory(prev => !prev)}
        onToggleCrafting={() => setShowCrafting(prev => !prev)}
      />

      <AnimatePresence>
          {showInventory && (
              <InventoryPanel 
                items={gameState.players[0]?.inventory || []} 
                onClose={() => setShowInventory(false)} 
              />
          )}
          {showCrafting && (
              <CraftingPanel 
                player={gameState.players[0]}
                onCraft={handleCraft}
                onClose={() => setShowCrafting(false)} 
              />
          )}
      </AnimatePresence>
    </div>
  );
};
