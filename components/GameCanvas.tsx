
import React, { useRef, useEffect, useState } from 'react';
import { GameState } from '../types';
import { CURRICULUM } from '../levels';

interface GameCanvasProps {
  gameState: GameState;
  onTick: () => void;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ gameState, onTick }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [flashTick, setFlashTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(onTick, 40);
    return () => clearInterval(interval);
  }, [onTick]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw Background
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid
    ctx.strokeStyle = '#0e0e0e';
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.width; i += 40) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
    }
    for (let i = 0; i < canvas.height; i += 40) {
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke();
    }

    // Hazards
    gameState.hazards.forEach(h => {
      const pulse = Math.sin(gameState.gameTick * 0.3) * 0.3 + 0.4;
      ctx.fillStyle = `rgba(239, 68, 68, ${pulse})`;
      ctx.fillRect(h.x, h.y, h.width, h.height);
      ctx.strokeStyle = '#ef4444';
      ctx.strokeRect(h.x, h.y, h.width, h.height);
    });

    // Platforms
    gameState.platforms.forEach(p => {
      ctx.fillStyle = '#111';
      ctx.fillRect(p.x, p.y, p.width, p.height);
      ctx.strokeStyle = '#222';
      ctx.strokeRect(p.x, p.y, p.width, p.height);
    });

    const currentLvl = CURRICULUM.find(l => l.id === gameState.level);
    const objectiveMet = currentLvl?.objective(gameState);

    // EXIT PORTAL
    if (objectiveMet) {
      const portalX = 720, portalY = 180;
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#00ffff';
      ctx.strokeStyle = '#00ffff';
      ctx.strokeRect(portalX, portalY, 40, 100);
      ctx.fillStyle = 'rgba(0, 255, 255, 0.1)';
      ctx.fillRect(portalX, portalY, 40, 100);
      ctx.shadowBlur = 0;
    }

    // Player
    const pSize = 18;
    const pColor = objectiveMet ? '#00ffff' : '#22c55e';
    ctx.fillStyle = pColor;
    ctx.shadowBlur = 10;
    ctx.shadowColor = pColor;
    ctx.fillRect(gameState.playerX, gameState.playerY, pSize, pSize);
    ctx.shadowBlur = 0;

    // MODULAR MISSION HUD
    const hudX = 580, hudY = 20;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.fillRect(hudX, hudY, 200, 80);
    ctx.strokeStyle = objectiveMet ? '#00ffff' : '#333';
    ctx.strokeRect(hudX, hudY, 200, 80);

    ctx.fillStyle = '#666';
    ctx.font = 'bold 7px "JetBrains Mono"';
    ctx.fillText("CURR_LEVEL_SEQUENCE: " + gameState.level, hudX + 10, hudY + 12);
    
    // Dynamic instrumentation from level memoryLayout
    ctx.fillStyle = '#aaa';
    ctx.font = 'bold 8px "JetBrains Mono"';
    let yOff = hudY + 25;
    currentLvl?.memoryLayout.forEach(m => {
        const val = gameState[m.key as keyof GameState];
        const displayVal = typeof val === 'number' ? val.toFixed(0) : val;
        ctx.fillText(`${m.label}: ${displayVal}`, hudX + 10, yOff);
        yOff += 12;
    });

    if (objectiveMet) {
        ctx.fillStyle = '#00ffff';
        ctx.fillText(">>> EXIT_PORTAL_ACTIVE", hudX + 10, hudY + 70);
    } else {
        ctx.fillStyle = '#444';
        ctx.fillText("WAITING_FOR_PATCH...", hudX + 10, hudY + 70);
    }

  }, [gameState]);

  return (
    <div className="relative border border-zinc-900 rounded-xl overflow-hidden bg-black h-full">
      <canvas ref={canvasRef} width={800} height={320} className="w-full h-full object-cover" />
      <div className="absolute bottom-4 left-4 text-[8px] text-zinc-800 font-black tracking-widest bg-black/50 px-2 py-1">
        NEURAL_SYNC_0x{gameState.gameTick.toString(16).toUpperCase()}
      </div>
    </div>
  );
};

export default GameCanvas;
