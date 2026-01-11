
import React, { useRef, useEffect, useState } from 'react';
import { GameState } from '../types';
import { CURRICULUM } from '../levels';

interface GameCanvasProps {
  gameState: GameState;
  onTick: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  char?: string;
}

interface Ripple {
  x: number;
  y: number;
  r: number; // radius
  strength: number;
}

interface FloatingText {
    x: number;
    y: number;
    text: string;
    life: number;
    color: string;
    vy: number;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ gameState, onTick }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const lastPosRef = useRef({ x: 50, y: 200 });
  const rainRef = useRef<number[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);
  const floatingTextsRef = useRef<FloatingText[]>([]);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  
  // Track previous values to trigger text
  const prevGameState = useRef<GameState>(gameState);

  useEffect(() => {
    const interval = setInterval(onTick, 40);
    return () => clearInterval(interval);
  }, [onTick]);

  // Track mouse for "The One" effect (Reality Bending)
  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      setMousePos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    }
  };

  // Add a ripple when player jumps or takes damage
  useEffect(() => {
    if (gameState.health < 100 && gameState.health < prevGameState.current.health) {
      ripplesRef.current.push({ x: gameState.playerX, y: gameState.playerY, r: 10, strength: 1.0 });
      floatingTextsRef.current.push({
          x: gameState.playerX, y: gameState.playerY - 20, 
          text: `-${prevGameState.current.health - gameState.health}`, 
          life: 1.0, color: '#ef4444', vy: -1
      });
    } else if (gameState.health > prevGameState.current.health) {
      floatingTextsRef.current.push({
          x: gameState.playerX, y: gameState.playerY - 20, 
          text: `PATCHED: +${gameState.health - prevGameState.current.health}`, 
          life: 1.5, color: '#22c55e', vy: -0.5
      });
    }

    if (gameState.ammo !== prevGameState.current.ammo) {
        // Floating text for ammo
        const diff = gameState.ammo - prevGameState.current.ammo;
        floatingTextsRef.current.push({
            x: gameState.playerX + 20, y: gameState.playerY - 10,
            text: diff > 0 ? `+${diff}` : `${diff}`,
            life: 0.8, color: '#eab308', vy: -1.5
        });
    }

    if (gameState.isAdmin !== prevGameState.current.isAdmin && gameState.isAdmin) {
        floatingTextsRef.current.push({
            x: gameState.playerX, y: gameState.playerY - 40,
            text: "ROOT PRIVILEGE ESCALATED",
            life: 3.0, color: '#fff', vy: -0.2
        });
    }

    prevGameState.current = gameState;
  }, [gameState]);

  // Particle System Logic
  useEffect(() => {
    if (gameState.playerX !== lastPosRef.current.x || gameState.playerY !== lastPosRef.current.y) {
       for(let i=0; i<2; i++) {
         particlesRef.current.push({
           x: gameState.playerX + 9,
           y: gameState.playerY + 18,
           vx: (Math.random() - 0.5) * 2,
           vy: (Math.random() - 1.0) * 1, 
           life: 1.0,
           color: '#22c55e',
           char: Math.random() > 0.5 ? '1' : '0'
         });
       }
       lastPosRef.current = { x: gameState.playerX, y: gameState.playerY };
    }
  }, [gameState.playerX, gameState.playerY]);

  // Matrix Rain Initialization
  useEffect(() => {
      const cols = Math.floor(800 / 10);
      rainRef.current = Array(cols).fill(1).map(() => Math.random() * -320);
  }, []);

  // Helper: Draw Corrupted VRAM (Noise Rect)
  const drawGlitchRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, colorBase: string) => {
      const segs = 4;
      const segH = h / segs;
      
      for(let i=0; i<segs; i++) {
          const shift = (Math.random() - 0.5) * 4; // Horizontal tearing
          const flicker = Math.random() > 0.8 ? 0.2 : 1.0; // Alpha flicker
          
          ctx.fillStyle = colorBase;
          ctx.globalAlpha = flicker * 0.8;
          ctx.fillRect(x + shift, y + (i*segH), w, segH - 1);
          
          // Render raw byte artifacts
          if (Math.random() > 0.7) {
              ctx.fillStyle = '#fff';
              ctx.font = '6px monospace';
              ctx.fillText(((Math.random()*255)|0).toString(16).toUpperCase(), x + shift + 2, y + (i*segH) + 8);
          }
      }
      ctx.globalAlpha = 1.0;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // IMMERSION MODE: If scanning, everything becomes wireframe
    const isScanning = gameState.activeTool === 'scanner' || gameState.espEnabled;

    // 1. Clear with Trail Effect (Slower fade means longer trails)
    ctx.fillStyle = isScanning ? 'rgba(0, 10, 0, 0.4)' : 'rgba(0, 0, 0, 0.2)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 2. Perspective Grid (Cyberpunk Floor)
    const time = gameState.gameTick * 0.5;
    ctx.strokeStyle = isScanning ? 'rgba(0, 255, 0, 0.2)' : 'rgba(5, 34, 5, 0.8)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    
    // Vertical vanishing lines
    for (let i = 0; i < canvas.width; i += 80) {
        // Perspective distortion
        const xStart = i;
        const xEnd = (i - 400) * 4 + 400; // Fanning out
        ctx.moveTo(xStart, 0); 
        ctx.lineTo(xEnd, canvas.height); 
    }
    // Horizontal moving lines
    for(let i=0; i<10; i++) {
        const y = (time + i * 40) % 400;
        // Perspective scaling for y
        const yPersp = Math.pow(y / 400, 2) * canvas.height; 
        if (yPersp > 50) { // Don't draw too close to vanishing point
            ctx.moveTo(0, yPersp);
            ctx.lineTo(canvas.width, yPersp);
        }
    }
    ctx.stroke();

    // 3. Matrix Rain (Background Code)
    ctx.font = '8px monospace';
    for (let i = 0; i < rainRef.current.length; i++) {
        const char = String.fromCharCode(0x30A0 + Math.random() * 96); 
        let x = i * 10;
        let y = rainRef.current[i];
        
        // INTERACTIVITY: Push code away from mouse
        const dx = x - mousePos.x;
        const dy = y - mousePos.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 80) {
            x += (dx / dist) * 10;
            y += (dy / dist) * 10;
        }

        // Vary opacity to create depth
        ctx.fillStyle = `rgba(0, 255, 70, ${Math.random() * 0.3})`;
        ctx.fillText(char, x, y);
        
        if (y > canvas.height && Math.random() > 0.975) {
            rainRef.current[i] = 0;
        }
        rainRef.current[i] += 10; 
    }

    // 4. Hazards (Render as Wireframe Glitches if Scanning)
    gameState.hazards.forEach(h => {
      if (h.type === 'firewall') {
          // Solid Wall
          ctx.fillStyle = '#b91c1c';
          ctx.fillRect(h.x, h.y, h.width, h.height);
          // Texture
          ctx.fillStyle = '#7f1d1d';
          for(let i=0; i<h.height; i+=10) ctx.fillRect(h.x, h.y + i, h.width, 1);
          // Glitch overlay
          if (Math.random() > 0.9) drawGlitchRect(ctx, h.x, h.y, h.width, h.height, '#ef4444');
      } else {
          // Normal Hazards
          drawGlitchRect(ctx, h.x, h.y, h.width, h.height, '#ef4444');
      }
      
      // ESP Tether
      if (gameState.espEnabled) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 0, 0, 0.4)';
        ctx.setLineDash([2, 4]);
        ctx.beginPath();
        ctx.moveTo(gameState.playerX + 9, gameState.playerY + 9);
        ctx.lineTo(h.x + h.width/2, h.y + h.height/2);
        ctx.stroke();
        ctx.restore();
      }
    });

    // 5. Platforms (Solid vs Wireframe)
    gameState.platforms.forEach(p => {
      if (isScanning) {
          ctx.strokeStyle = '#0f0';
          ctx.lineWidth = 1;
          ctx.strokeRect(p.x, p.y, p.width, p.height);
          ctx.fillStyle = 'rgba(0, 50, 0, 0.5)';
          ctx.fillRect(p.x, p.y, p.width, p.height);
          // Diagonal hatching
          ctx.beginPath();
          for(let i=0; i<p.width; i+=10) {
              ctx.moveTo(p.x + i, p.y);
              ctx.lineTo(p.x + i - 10, p.y + p.height);
          }
          ctx.strokeStyle = 'rgba(0, 255, 0, 0.2)';
          ctx.stroke();
      } else {
          ctx.fillStyle = '#0a0a0a';
          ctx.fillRect(p.x, p.y, p.width, p.height);
          ctx.strokeStyle = '#15803d'; // Green-700
          ctx.lineWidth = 1;
          ctx.strokeRect(p.x, p.y, p.width, p.height);
      }
      
      // "Texture" memory addresses on the block
      if (p.width > 40) {
        ctx.fillStyle = isScanning ? '#0f0' : '#14532d';
        ctx.font = '6px monospace';
        ctx.fillText(`0x${p.id.toUpperCase()}`, p.x + 4, p.y + 8);
      }
    });

    const currentLvl = CURRICULUM.find(l => l.id === gameState.level);
    const objectiveMet = currentLvl?.objective(gameState);

    // 6. EXIT PORTAL (The Uplink)
    if (objectiveMet) {
      const portalX = 720, portalY = 180;
      const flicker = Math.random() > 0.1 ? 1 : 0.5;
      
      // Portal "Singularity" Effect
      const grad = ctx.createRadialGradient(portalX + 20, portalY + 50, 0, portalX + 20, portalY + 50, 60);
      grad.addColorStop(0, `rgba(255, 255, 255, ${0.9 * flicker})`);
      grad.addColorStop(0.5, 'rgba(0, 255, 255, 0.3)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      
      ctx.fillStyle = grad;
      ctx.fillRect(portalX - 20, portalY - 20, 80, 140); 

      // Vertical Data Beam
      ctx.fillStyle = `rgba(255, 255, 255, ${0.1 * flicker})`;
      ctx.fillRect(portalX, 0, 40, canvas.height);

      ctx.strokeStyle = '#fff';
      ctx.strokeRect(portalX, portalY, 40, 100);
      
      ctx.fillStyle = '#fff';
      ctx.font = '10px "JetBrains Mono"';
      ctx.fillText("UPLINK_ESTABLISHED", portalX - 25, portalY - 10);
    }

    // 7. Player (The Avatar)
    const pSize = 18;
    const pColor = objectiveMet ? '#fff' : (isScanning ? '#00ff00' : '#22c55e');
    
    // Glitch effect on player if damaged
    const dx = gameState.health < 30 ? (Math.random() - 0.5) * 4 : 0;
    
    // Player Shadow/Glow
    ctx.shadowBlur = 15;
    ctx.shadowColor = pColor;
    
    if (isScanning) {
        // Wireframe Player
        ctx.strokeStyle = pColor;
        ctx.strokeRect(gameState.playerX + dx, gameState.playerY, pSize, pSize);
        ctx.beginPath();
        ctx.moveTo(gameState.playerX + dx, gameState.playerY);
        ctx.lineTo(gameState.playerX + dx + pSize, gameState.playerY + pSize);
        ctx.moveTo(gameState.playerX + dx + pSize, gameState.playerY);
        ctx.lineTo(gameState.playerX + dx, gameState.playerY + pSize);
        ctx.stroke();
    } else {
        // Solid Player
        ctx.fillStyle = pColor;
        ctx.fillRect(gameState.playerX + dx, gameState.playerY, pSize, pSize);
    }
    ctx.shadowBlur = 0;
    
    // The "Soul" code
    ctx.fillStyle = pColor;
    ctx.font = '7px monospace';
    ctx.fillText(gameState.isAdmin ? 'ROOT' : 'USR', gameState.playerX - 2 + dx, gameState.playerY - 4);

    // 8. Floating Texts (Events)
    floatingTextsRef.current.forEach((ft, i) => {
        ctx.fillStyle = ft.color;
        ctx.globalAlpha = Math.max(0, ft.life);
        ctx.font = 'bold 10px monospace';
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.globalAlpha = 1.0;
        
        ft.y += ft.vy;
        ft.life -= 0.02;
        if (ft.life <= 0) floatingTextsRef.current.splice(i, 1);
    });

    // 9. THE STRUCT LENS (X-Ray Vision)
    // When ESP is enabled, hovering near the player or hazards reveals their "Source Code"
    if (gameState.espEnabled) {
       // Check hover on player
       const distToPlayer = Math.sqrt(Math.pow(mousePos.x - gameState.playerX, 2) + Math.pow(mousePos.y - gameState.playerY, 2));
       if (distToPlayer < 50) {
           // Render Struct Overlay
           const lx = gameState.playerX + 30;
           const ly = gameState.playerY - 40;
           
           ctx.fillStyle = 'rgba(0,0,0,0.9)';
           ctx.fillRect(lx, ly, 160, 80);
           ctx.strokeStyle = '#22c55e';
           ctx.strokeRect(lx, ly, 160, 80);
           
           // Header with Memory Address
           ctx.fillStyle = '#22c55e';
           ctx.font = 'bold 9px "JetBrains Mono"';
           ctx.fillText(`PlayerEntity* ptr = 0x${gameState.baseAddress};`, lx + 5, ly + 12);
           
           // Struct Body
           ctx.font = '9px "JetBrains Mono"';
           ctx.fillText("struct PlayerEntity {", lx + 5, ly + 24);
           ctx.fillStyle = '#a8a8a8';
           ctx.fillText(`  float x: ${gameState.playerX.toFixed(1)};`, lx + 10, ly + 36);
           ctx.fillText(`  float y: ${gameState.playerY.toFixed(1)};`, lx + 10, ly + 48);
           ctx.fillText(`  int health: ${gameState.health};`, lx + 10, ly + 60);
           ctx.fillStyle = '#22c55e';
           ctx.fillText("};", lx + 5, ly + 72);

           // Connection line
           ctx.beginPath();
           ctx.moveTo(gameState.playerX + pSize, gameState.playerY);
           ctx.lineTo(lx, ly + 40);
           ctx.stroke();
       }

       // Check hover on hazards
       gameState.hazards.forEach(h => {
         const dx = mousePos.x - (h.x + h.width/2);
         const dy = mousePos.y - (h.y + h.height/2);
         if (Math.sqrt(dx*dx + dy*dy) < 50) {
           const lx = h.x + h.width + 10;
           const ly = h.y;
           
           ctx.fillStyle = 'rgba(20,0,0,0.9)';
           ctx.fillRect(lx, ly, 150, 60);
           ctx.strokeStyle = '#ef4444';
           ctx.strokeRect(lx, ly, 150, 60);
           
           ctx.fillStyle = '#ef4444';
           ctx.font = '9px "JetBrains Mono"';
           ctx.fillText(`Hazard* h = 0x${(parseInt(h.id, 36) + 0x500000).toString(16).toUpperCase()};`, lx + 5, ly + 12);
           ctx.fillText("struct Hazard {", lx + 5, ly + 24);
           ctx.fillStyle = '#a8a8a8';
           ctx.fillText(`  int damage: ${h.damage};`, lx + 10, ly + 36);
           ctx.fillText(`  char type[]: "${h.type}";`, lx + 10, ly + 48);
           ctx.fillStyle = '#ef4444';
           ctx.fillText("};", lx + 5, ly + 58);
         }
       });
       
       // Tether Logic
       const hudX = 580;
       let hudYStart = 45;

       ctx.strokeStyle = 'rgba(34, 197, 94, 0.2)'; 
       ctx.lineWidth = 1;
       
       currentLvl?.memoryLayout.forEach((m, idx) => {
           if (['health', 'ammo', 'playerX', 'isAdmin', 'inventory'].includes(m.key)) {
               ctx.beginPath();
               ctx.moveTo(gameState.playerX + pSize, gameState.playerY + pSize/2);
               ctx.bezierCurveTo(
                   gameState.playerX + 50, gameState.playerY, 
                   hudX - 50, hudYStart + (idx * 14), 
                   hudX, hudYStart + (idx * 14)
               );
               ctx.stroke();
           }
       });
    }

    // 10. Heap Visualization (Level 10)
    if (gameState.level === 10 && gameState.heap && gameState.heap.length > 0) {
      const heapX = 50, heapY = 50;
      const blockWidth = 80, blockHeight = 40, blockGap = 10;
      
      ctx.fillStyle = 'rgba(10, 10, 20, 0.95)';
      ctx.fillRect(heapX - 10, heapY - 25, (blockWidth + blockGap) * gameState.heap.length + 10, blockHeight + 50);
      ctx.strokeStyle = '#eab308';
      ctx.strokeRect(heapX - 10, heapY - 25, (blockWidth + blockGap) * gameState.heap.length + 10, blockHeight + 50);
      
      ctx.fillStyle = '#eab308';
      ctx.font = 'bold 10px "JetBrains Mono"';
      ctx.fillText('HEAP ALLOCATIONS', heapX, heapY - 10);
      
      gameState.heap.forEach((block, idx) => {
        const x = heapX + idx * (blockWidth + blockGap);
        const y = heapY;
        
        const grad = ctx.createLinearGradient(x, y, x, y + blockHeight);
        grad.addColorStop(0, 'rgba(234, 179, 8, 0.3)');
        grad.addColorStop(1, 'rgba(234, 179, 8, 0.1)');
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, blockWidth, blockHeight);
        
        ctx.strokeStyle = '#eab308';
        ctx.strokeRect(x, y, blockWidth, blockHeight);
        
        ctx.fillStyle = '#fff';
        ctx.font = '8px "JetBrains Mono"';
        ctx.fillText(`ID: ${block.id}`, x + 5, y + 15);
        ctx.fillText(`${block.size} bytes`, x + 5, y + 28);
        
        ctx.fillStyle = '#eab308';
        ctx.font = '6px monospace';
        ctx.fillText(`0x${(0x800000 + idx * 0x1000).toString(16).toUpperCase()}`, x + 5, y + 38);
      });
    }

    // 11. Stack Visualization (Level 9)
    if (gameState.level === 9 && gameState.stack && gameState.stack.length > 0) {
      const stackX = 50, stackY = 200;
      const stackItemHeight = 20, stackWidth = 100;
      
      ctx.fillStyle = 'rgba(10, 10, 20, 0.95)';
      ctx.fillRect(stackX - 10, stackY - stackItemHeight * gameState.stack.length - 30, stackWidth + 20, stackItemHeight * gameState.stack.length + 50);
      ctx.strokeStyle = '#06b6d4';
      ctx.strokeRect(stackX - 10, stackY - stackItemHeight * gameState.stack.length - 30, stackWidth + 20, stackItemHeight * gameState.stack.length + 50);
      
      ctx.fillStyle = '#06b6d4';
      ctx.font = 'bold 10px "JetBrains Mono"';
      ctx.fillText('STACK', stackX, stackY - stackItemHeight * gameState.stack.length - 15);
      
      gameState.stack.forEach((item, idx) => {
        const y = stackY - (idx + 1) * stackItemHeight;
        
        ctx.fillStyle = 'rgba(6, 182, 212, 0.2)';
        ctx.fillRect(stackX, y, stackWidth, stackItemHeight - 2);
        ctx.strokeStyle = '#06b6d4';
        ctx.strokeRect(stackX, y, stackWidth, stackItemHeight - 2);
        
        ctx.fillStyle = '#fff';
        ctx.font = '8px "JetBrains Mono"';
        ctx.fillText(item.toString(), stackX + 5, y + 13);
      });
      
      ctx.fillStyle = '#06b6d4';
      ctx.font = 'bold 8px "JetBrains Mono"';
      ctx.fillText(`ESP: ${gameState.esp}`, stackX, stackY + 15);
    }

    // HUD (Draggable Window Style)
    const hudX = 580, hudY = 20;
    ctx.fillStyle = 'rgba(5, 10, 5, 0.9)';
    ctx.fillRect(hudX, hudY, 200, 90);
    ctx.strokeStyle = '#15803d';
    ctx.strokeRect(hudX, hudY, 200, 90);
    
    // Header
    ctx.fillStyle = '#14532d';
    ctx.fillRect(hudX, hudY, 200, 15);
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 9px "JetBrains Mono"';
    ctx.fillText("PROCESS_MONITOR.EXE", hudX + 5, hudY + 10);

    let yOff = hudY + 25;
    currentLvl?.memoryLayout.forEach(m => {
        const val = gameState[m.key as keyof GameState];
        const displayVal = typeof val === 'number' ? val.toFixed(0) : val;
        
        ctx.fillStyle = '#86efac';
        ctx.fillText(`${m.label}:`, hudX + 8, yOff);
        
        ctx.fillStyle = '#fff';
        ctx.fillText(`${displayVal}`, hudX + 100, yOff);
        yOff += 14;
    });

  }, [gameState, mousePos]);

  return (
    <div 
      className="relative border border-zinc-800 rounded-xl overflow-hidden bg-black h-full shadow-[0_0_20px_rgba(0,0,0,0.8)] cursor-crosshair group"
      onMouseMove={handleMouseMove}
    >
      <canvas ref={canvasRef} width={800} height={320} className="relative z-10 w-full h-full object-cover" />
      
      {/* Visual overlay for "Connected" state */}
      <div className="absolute inset-0 bg-green-500/0 group-hover:bg-green-500/5 transition-colors pointer-events-none"></div>

      <div className="absolute bottom-3 left-4 flex gap-2 z-20">
        <div className="text-[9px] text-green-500 font-black tracking-widest bg-black/80 px-2 py-1 border-l-2 border-green-500">
          KERNEL_TICK: {gameState.gameTick}
        </div>
      </div>
    </div>
  );
};

export default GameCanvas;
