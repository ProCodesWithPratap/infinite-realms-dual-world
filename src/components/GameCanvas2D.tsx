import React, { useRef, useEffect } from 'react';
import { PlayerData, GameState, BiomeType, ObjectType } from '../types';
import { CHUNK_SIZE, TILE_SIZE, BIOME_COLORS } from '../constants';

interface GameCanvas2DProps {
  players: PlayerData[];
  gameState: GameState;
}

const hash = (x: number, y: number) => {
  let h = 0x811c9dc5;
  const combined = Math.floor(x) + "," + Math.floor(y);
  for (let i = 0; i < combined.length; i++) {
    h ^= combined.charCodeAt(i);
    h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
  }
  return (h >>> 0) / 4294967295;
};

export const GameCanvas2D: React.FC<GameCanvas2DProps> = ({ players, gameState }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const getBiome = (cx: number, cy: number): BiomeType => {
    const val = hash(cx * 0.1, cy * 0.1);
    if (val < 0.3) return BiomeType.FOREST;
    if (val < 0.5) return BiomeType.DESERT;
    if (val < 0.6) return BiomeType.WATER_ISLAND;
    if (val < 0.7) return BiomeType.MOUNTAINS;
    if (val < 0.8) return BiomeType.CITY_RUINS;
    if (val < 0.9) return BiomeType.SNOW;
    return BiomeType.HORROR_ZONE;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      ctx.clearRect(0, 0, width, height);
      ctx.save();
      
      const p1 = players[0];
      if (p1) {
        ctx.translate(width / 2 - p1.pos.x, height / 2 - p1.pos.y);
      }

      const chunkSizePixels = CHUNK_SIZE * TILE_SIZE;
      const startCX = Math.floor((p1.pos.x - width / 1) / chunkSizePixels);
      const endCX = Math.ceil((p1.pos.x + width / 1) / chunkSizePixels);
      const startCY = Math.floor((p1.pos.y - height / 1) / chunkSizePixels);
      const endCY = Math.ceil((p1.pos.y + height / 1) / chunkSizePixels);

      // 1. Draw Terrain Chunks
      for (let cx = startCX; cx <= endCX; cx++) {
        for (let cy = startCY; cy <= endCY; cy++) {
          const biome = getBiome(cx, cy);
          ctx.fillStyle = BIOME_COLORS[biome];
          ctx.fillRect(cx * chunkSizePixels, cy * chunkSizePixels, chunkSizePixels + 1, chunkSizePixels + 1);

          // Biome specific details
          const h = hash(cx, cy);
          ctx.save();
          ctx.translate(cx * chunkSizePixels, cy * chunkSizePixels);
          
          if (biome === BiomeType.FOREST) {
              ctx.fillStyle = 'rgba(0,0,0,0.05)';
              for(let i=0; i<4; i++) {
                  const x = (hash(cx, cy + i) * chunkSizePixels);
                  const y = (hash(cx + i, cy) * chunkSizePixels);
                  ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI*2); ctx.fill();
              }
          } else if (biome === BiomeType.SNOW) {
              ctx.fillStyle = 'rgba(255,255,255,0.3)';
              for(let i=0; i<5; i++) {
                const x = (hash(cx, cy + i) * chunkSizePixels);
                const y = (hash(cx + i, cy) * chunkSizePixels);
                ctx.fillRect(x, y, 4, 4);
              }
          } else if (biome === BiomeType.DESERT) {
              ctx.fillStyle = 'rgba(0,0,0,0.03)';
              for(let i=0; i<3; i++) {
                const x = (hash(cx, cy + i) * chunkSizePixels);
                const y = (hash(cx + i, cy) * chunkSizePixels);
                ctx.fillRect(x, y, 40, 4);
              }
          } else if (biome === BiomeType.CITY_RUINS) {
              ctx.fillStyle = 'rgba(0,0,0,0.1)';
              ctx.fillRect(20, 20, chunkSizePixels - 40, 5);
              ctx.fillRect(20, chunkSizePixels - 20, chunkSizePixels - 40, 5);
          } else if (biome === BiomeType.WATER_ISLAND) {
              const pulse = Math.sin(Date.now() * 0.002 + h * 10) * 5;
              ctx.fillStyle = 'rgba(255,255,255,0.1)';
              ctx.beginPath();
              ctx.arc(chunkSizePixels/2, chunkSizePixels/2, (chunkSizePixels/3) + pulse, 0, Math.PI*2);
              ctx.fill();
          }
          ctx.restore();

          // Border blending
          ctx.strokeStyle = 'rgba(0,0,0,0.03)';
          ctx.strokeRect(cx * chunkSizePixels, cy * chunkSizePixels, chunkSizePixels, chunkSizePixels);
        }
      }

      // 2. Draw World Objects (Trees, Rocks)
      (gameState.activeObjects || []).forEach(obj => {
          if (obj.type === ObjectType.TREE) {
              ctx.fillStyle = '#1a3a14';
              ctx.beginPath();
              ctx.arc(obj.pos.x, obj.pos.y, 25, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#8b4513';
              ctx.fillRect(obj.pos.x - 5, obj.pos.y - 5, 10, 20);
          } else if (obj.type === ObjectType.ROCK) {
              ctx.fillStyle = '#666';
              ctx.beginPath();
              ctx.moveTo(obj.pos.x - 15, obj.pos.y + 10);
              ctx.lineTo(obj.pos.x, obj.pos.y - 15);
              ctx.lineTo(obj.pos.x + 15, obj.pos.y + 10);
              ctx.fill();
          }
      });

      // 3. Draw Collectibles
      (gameState.activeCollectibles || []).forEach(item => {
          ctx.fillStyle = '#ffd700';
          ctx.beginPath();
          ctx.arc(item.pos.x, item.pos.y, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'white';
          ctx.font = '10px Arial';
          ctx.textAlign = 'center';
          ctx.fillText(item.itemId[0].toUpperCase(), item.pos.x, item.pos.y + 4);
      });

      // 4. Draw Enemies
      (gameState.activeEnemies || []).forEach(en => {
          ctx.fillStyle = '#991b1b';
          ctx.beginPath();
          ctx.moveTo(en.pos.x - 12, en.pos.y + 12);
          ctx.lineTo(en.pos.x, en.pos.y - 12);
          ctx.lineTo(en.pos.x + 12, en.pos.y + 12);
          ctx.fill();
          
          // Health bar for enemies
          ctx.fillStyle = 'rgba(255,0,0,0.3)';
          ctx.fillRect(en.pos.x - 15, en.pos.y - 20, 30, 4);
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(en.pos.x - 15, en.pos.y - 20, 30 * (en.health / en.maxHealth), 4);
      });

      // 5. Draw Players
      players.forEach((p, i) => {
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.ellipse(p.pos.x, p.pos.y + 10, 15, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = i === 0 ? '#3b82f6' : '#10b981';
        ctx.beginPath();
        ctx.arc(p.pos.x, p.pos.y, 14, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.arc(p.pos.x, p.pos.y - 10, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'white';
        ctx.font = 'bold 12px Inter';
        ctx.textAlign = 'center';
        ctx.shadowBlur = 4;
        ctx.shadowColor = 'black';
        ctx.fillText(p.name, p.pos.x, p.pos.y - 25);
        ctx.shadowBlur = 0;
      });

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [players, gameState]);

  return <canvas ref={canvasRef} className="h-full w-full block bg-[#0a1a0a]" />;
};
