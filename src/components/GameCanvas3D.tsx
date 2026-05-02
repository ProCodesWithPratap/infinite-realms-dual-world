import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { PlayerData, GameState } from '../types';

interface GameCanvas3DProps {
  players: PlayerData[];
  gameState: GameState;
}

export const GameCanvas3D: React.FC<GameCanvas3DProps> = ({ players, gameState }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#00071a');
    scene.fog = new THREE.FogExp2('#00071a', 0.02);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambient);

    const sun = new THREE.DirectionalLight(0x4488ff, 1);
    sun.position.set(50, 100, 50);
    sun.castShadow = true;
    scene.add(sun);

    // Floor
    const floorGeo = new THREE.PlaneGeometry(1000, 1000);
    const floorMat = new THREE.MeshStandardMaterial({ 
        color: '#111', 
        roughness: 0.8,
        metalness: 0.2
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Grid helper
    const grid = new THREE.GridHelper(1000, 50, 0x00ff00, 0x222222);
    scene.add(grid);

    // Player Representions
    const playerMeshes: THREE.Group[] = [];
    players.forEach((p, i) => {
        const group = new THREE.Group();
        
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(1, 1.6, 0.5),
            new THREE.MeshStandardMaterial({ color: i === 0 ? 0x3b82f6 : 0x10b981 })
        );
        body.position.y = 0.8;
        body.castShadow = true;
        group.add(body);

        const head = new THREE.Mesh(
            new THREE.SphereGeometry(0.3),
            new THREE.MeshStandardMaterial({ color: 0xffdbac })
        );
        head.position.y = 1.7;
        head.castShadow = true;
        group.add(head);

        scene.add(group);
        playerMeshes.push(group);
    });

    let animId: number;
    const animate = () => {
        // Update player positions in 3D scene based on 2D state for now
        // Normally you'd have a separate 3D state, but for hybrid we sync them
        players.forEach((p, i) => {
            if (playerMeshes[i]) {
                // Map 2D (x, y) to 3D (x, z)
                playerMeshes[i].position.x = p.pos.x / 10; // Scale down for 3D units
                playerMeshes[i].position.z = p.pos.y / 10;
            }
        });

        // Camera follow P1
        if (players[0] && camera) {
            const p1 = players[0];
            const targetX = p1.pos.x / 10;
            const targetZ = p1.pos.y / 10;
            
            // Smooth follow
            camera.position.x += (targetX - camera.position.x) * 0.1;
            camera.position.z += (targetZ + 10 - camera.position.z) * 0.1;
            camera.position.y = 8;
            camera.lookAt(targetX, 0, targetZ);
        }

        renderer.render(scene, camera);
        animId = requestAnimationFrame(animate);
    };

    const handleResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);
    animate();

    return () => {
        cancelAnimationFrame(animId);
        window.removeEventListener('resize', handleResize);
        if (rendererRef.current && rendererRef.current.domElement.parentElement) {
            rendererRef.current.domElement.parentElement.removeChild(rendererRef.current.domElement);
        }
    };
  }, [players]);

  return <div ref={containerRef} className="h-full w-full bg-black overflow-hidden" />;
};
