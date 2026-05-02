import { useState, useEffect } from 'react';

export interface PlayerInput {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  action: boolean;
  sprint: boolean;
  interact: boolean;
  inventory: boolean;
  craft: boolean;
}

export const useGameInput = () => {
  const [p1, setP1] = useState<PlayerInput>({
    up: false, down: false, left: false, right: false,
    action: false, sprint: false, interact: false, inventory: false, craft: false
  });

  const [p2, setP2] = useState<PlayerInput>({
    up: false, down: false, left: false, right: false,
    action: false, sprint: false, interact: false, inventory: false, craft: false
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // P1 Controls: WASD, Shift, E, Space, I, C
      switch(e.code) {
        case 'KeyW': setP1(prev => ({ ...prev, up: true })); break;
        case 'KeyS': setP1(prev => ({ ...prev, down: true })); break;
        case 'KeyA': setP1(prev => ({ ...prev, left: true })); break;
        case 'KeyD': setP1(prev => ({ ...prev, right: true })); break;
        case 'ShiftLeft': setP1(prev => ({ ...prev, sprint: true })); break;
        case 'Space': setP1(prev => ({ ...prev, action: true })); break;
        case 'KeyE': setP1(prev => ({ ...prev, interact: true })); break;
        case 'KeyI': setP1(prev => ({ ...prev, inventory: true })); break;
        case 'KeyC': setP1(prev => ({ ...prev, craft: true })); break;

        // P2 Controls: Arrow Keys, Enter
        case 'ArrowUp': setP2(prev => ({ ...prev, up: true })); break;
        case 'ArrowDown': setP2(prev => ({ ...prev, down: true })); break;
        case 'ArrowLeft': setP2(prev => ({ ...prev, left: true })); break;
        case 'ArrowRight': setP2(prev => ({ ...prev, right: true })); break;
        case 'Enter': setP2(prev => ({ ...prev, action: true })); break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      switch(e.code) {
        case 'KeyW': setP1(prev => ({ ...prev, up: false })); break;
        case 'KeyS': setP1(prev => ({ ...prev, down: false })); break;
        case 'KeyA': setP1(prev => ({ ...prev, left: false })); break;
        case 'KeyD': setP1(prev => ({ ...prev, right: false })); break;
        case 'ShiftLeft': setP1(prev => ({ ...prev, sprint: false })); break;
        case 'Space': setP1(prev => ({ ...prev, action: false })); break;
        case 'KeyE': setP1(prev => ({ ...prev, interact: false })); break;
        case 'KeyI': setP1(prev => ({ ...prev, inventory: false })); break;
        case 'KeyC': setP1(prev => ({ ...prev, craft: false })); break;

        case 'ArrowUp': setP2(prev => ({ ...prev, up: false })); break;
        case 'ArrowDown': setP2(prev => ({ ...prev, down: false })); break;
        case 'ArrowLeft': setP2(prev => ({ ...prev, left: false })); break;
        case 'ArrowRight': setP2(prev => ({ ...prev, right: false })); break;
        case 'Enter': setP2(prev => ({ ...prev, action: false })); break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  return { p1, p2 };
};
