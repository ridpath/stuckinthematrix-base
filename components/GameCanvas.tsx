
import React, { useRef, useEffect, useState } from 'react';
import { level27CanvasState, level44CanvasState } from './canvas/levelCanvasPredicates';
import { GameState } from '../types';
import { CURRICULUM } from '../levels';
import { ropChainInOrder } from '../level37';
import { synth } from '../utils/audioSynth';
import {
  createCyberRendererState,
  renderCyberBackdrop,
  renderCyberEntities,
  spawnPlasmaBolt,
} from './canvas/cyberRenderer';
import { LOGICAL_W, LOGICAL_H, getCanvasDpr, syncBackingStore, beginLogicalFrame, prefersReducedMotion } from './canvas/canvasViewport';
import { PostFx } from './canvas/postProcessGl';
import { stepParticles, stepRipples, stepFloatingTexts, type Particle, type Ripple, type FloatingText } from './canvas/particles';

interface GameCanvasProps {
  gameState: GameState;
  onTick: () => void;
  /** Called when the player spends a plasma bolt, so firing costs real ammo. */
  onFirePlasma?: () => void;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ gameState, onTick, onFirePlasma }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const lastPosRef = useRef({ x: 50, y: 200 });
  const rainRef = useRef<number[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);
  const floatingTextsRef = useRef<FloatingText[]>([]);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  
  // Track previous values to trigger text
  const prevGameState = useRef<GameState>(gameState);
  const cyberStateRef = useRef(createCyberRendererState());
  const latestRef = useRef({ gameState, mousePos });
  latestRef.current = { gameState, mousePos };
  const fireRef = useRef(onFirePlasma);
  fireRef.current = onFirePlasma;
  const [muted, setMuted] = useState(() => synth.isMuted());

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const gs = latestRef.current.gameState;
      if (gs.isArchiveOpen || gs.phreakingActive || gs.agentInterdictionActive || gs.isGameOver || gs.bsodActive) return;
      if (e.code === 'Space') {
        // A bolt costs a round, so ammo is a value the player can watch change.
        if ((gs.ammo ?? 0) <= 0) return;
        spawnPlasmaBolt(cyberStateRef.current);
        fireRef.current?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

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

    if (gameState.inventory[0] !== prevGameState.current.inventory[0]) {
        floatingTextsRef.current.push({
            x: gameState.playerX, y: gameState.playerY - 40,
            text: `ID: ${gameState.inventory[0]}`,
            life: 2.5, color: gameState.inventory[0] === 'TRINITY' ? '#06b6d4' : '#fbbf24', vy: -0.3
        });
    }

    if (gameState.isNopEnabled !== prevGameState.current.isNopEnabled && gameState.isNopEnabled) {
        floatingTextsRef.current.push({
            x: gameState.playerX, y: gameState.playerY - 40,
            text: "NOP SLED ACTIVE",
            life: 3.0, color: '#a855f7', vy: -0.2
        });
        // Add particle burst
        for(let i = 0; i < 20; i++) {
            particlesRef.current.push({
                x: gameState.playerX + 9,
                y: gameState.playerY + 9,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                life: 1.5,
                color: '#a855f7',
                char: '90',
                size: 8,
                glow: 1.0
            });
        }
    }

    if (gameState.doorLocked !== prevGameState.current.doorLocked && !gameState.doorLocked) {
        floatingTextsRef.current.push({
            x: gameState.playerX, y: gameState.playerY - 40,
            text: "DOOR UNLOCKED",
            life: 3.0, color: '#22c55e', vy: -0.2
        });
        // Add particle burst with lock symbols
        for(let i = 0; i < 15; i++) {
            particlesRef.current.push({
                x: gameState.playerX + 9,
                y: gameState.playerY + 9,
                vx: (Math.random() - 0.5) * 3,
                vy: (Math.random() - 0.5) * 3,
                life: 1.8,
                color: '#22c55e',
                char: '🔓',
                size: 10,
                glow: 1.2
            });
        }
    }

    if (gameState.esp !== prevGameState.current.esp && gameState.esp === '0x00000400') {
        floatingTextsRef.current.push({
            x: gameState.playerX, y: gameState.playerY - 40,
            text: "ESP RESET - HISTORY ERASED",
            life: 3.0, color: '#22c55e', vy: -0.2
        });
        // Add particle burst with stack symbols
        for(let i = 0; i < 20; i++) {
            particlesRef.current.push({
                x: gameState.playerX + 9,
                y: gameState.playerY + 9,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                life: 2.0,
                color: '#22c55e',
                char: '⬇',
                size: 10,
                glow: 1.3
            });
        }
    }

    if (prevGameState.current.heap && gameState.heap.length === 0 && prevGameState.current.heap.length > 0) {
        floatingTextsRef.current.push({
            x: gameState.playerX, y: gameState.playerY - 40,
            text: "HEAP FREED - MEMORY RECLAIMED",
            life: 3.0, color: '#22c55e', vy: -0.2
        });
        // Add particle burst with memory symbols
        for(let i = 0; i < 25; i++) {
            particlesRef.current.push({
                x: gameState.playerX + 9,
                y: gameState.playerY + 9,
                vx: (Math.random() - 0.5) * 5,
                vy: (Math.random() - 0.5) * 5,
                life: 2.2,
                color: '#22c55e',
                char: '🗑',
                size: 11,
                glow: 1.4
            });
        }
    }

    if (gameState.level === 11 && gameState.isAdmin === true && prevGameState.current.isAdmin === false) {
        floatingTextsRef.current.push({
            x: gameState.playerX, y: gameState.playerY - 40,
            text: "FIREWALL ACTIVE - UPLINK SEVERED",
            life: 3.0, color: '#22c55e', vy: -0.2
        });
        // Add particle burst with firewall/block symbols
        for(let i = 0; i < 20; i++) {
            particlesRef.current.push({
                x: gameState.playerX + 9,
                y: gameState.playerY + 9,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                life: 2.0,
                color: '#22c55e',
                char: '🛡',
                size: 10,
                glow: 1.3
            });
        }
    }

    if (gameState.level === 12 && gameState.score === 0 && prevGameState.current.score !== 0) {
        floatingTextsRef.current.push({
            x: gameState.playerX, y: gameState.playerY - 40,
            text: "XOR_KEY NULLIFIED - CIPHER COLLAPSED",
            life: 3.0, color: '#22c55e', vy: -0.2
        });
        // Add particle burst with XOR symbols and binary
        for(let i = 0; i < 25; i++) {
            particlesRef.current.push({
                x: gameState.playerX + 9,
                y: gameState.playerY + 9,
                vx: (Math.random() - 0.5) * 5,
                vy: (Math.random() - 0.5) * 5,
                life: 2.2,
                color: i % 2 === 0 ? '#22c55e' : '#06b6d4',
                char: i % 3 === 0 ? '⊕' : (i % 3 === 1 ? '0' : '1'),
                size: i % 3 === 0 ? 12 : 9,
                glow: 1.4
            });
        }
    }

    if (gameState.level === 13 && gameState.mutexLocked === false && prevGameState.current.mutexLocked === true) {
        floatingTextsRef.current.push({
            x: gameState.playerX, y: gameState.playerY - 40,
            text: "MUTEX SEIZED - DEADLOCK BROKEN",
            life: 3.0, color: '#22c55e', vy: -0.2
        });
        // Add particle burst with lock/unlock symbols
        for(let i = 0; i < 20; i++) {
            particlesRef.current.push({
                x: gameState.playerX + 9,
                y: gameState.playerY + 9,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                life: 2.0,
                color: i % 3 === 0 ? '#22c55e' : (i % 3 === 1 ? '#06b6d4' : '#f59e0b'),
                char: i % 2 === 0 ? '🔓' : '⏱',
                size: 11,
                glow: 1.3
            });
        }
    }

    if (gameState.level === 14) {
        const healthValid = gameState.health === 100;
        const hashValid = gameState.score === (gameState.health ^ 0x5A);
        const sumValid = gameState.sortValue1 === (gameState.health + gameState.score);
        const keyValid = gameState.sortValue2 === (gameState.health * 3);
        const allValid = healthValid && hashValid && sumValid && keyValid;
        
        const prevHealthValid = prevGameState.current.health === 100;
        const prevHashValid = prevGameState.current.score === (prevGameState.current.health ^ 0x5A);
        const prevSumValid = prevGameState.current.sortValue1 === (prevGameState.current.health + prevGameState.current.score);
        const prevKeyValid = prevGameState.current.sortValue2 === (prevGameState.current.health * 3);
        const prevAllValid = prevHealthValid && prevHashValid && prevSumValid && prevKeyValid;
        
        if (allValid && !prevAllValid) {
            floatingTextsRef.current.push({
                x: gameState.playerX, y: gameState.playerY - 40,
                text: "INTEGRITY FORGED - ALL CHECKSUMS VALID",
                life: 3.0, color: '#22c55e', vy: -0.2
            });
            // Add particle burst with checksum symbols
            for(let i = 0; i < 30; i++) {
                particlesRef.current.push({
                    x: gameState.playerX + 9,
                    y: gameState.playerY + 9,
                    vx: (Math.random() - 0.5) * 5,
                    vy: (Math.random() - 0.5) * 5,
                    life: 2.5,
                    color: i % 3 === 0 ? '#22c55e' : (i % 3 === 1 ? '#06b6d4' : '#10b981'),
                    char: i % 4 === 0 ? '✓' : (i % 4 === 1 ? '⊕' : (i % 4 === 2 ? '∑' : '×')),
                    size: i % 4 === 0 ? 14 : 10,
                    glow: 1.5
                });
            }
        }
    }

    // Level 15: Navigation path complete particle effects
    if (gameState.level === 15) {
        const node1Valid = gameState.sortValue1 === 100;
        const node2Valid = gameState.sortValue2 === 200;
        const node3Valid = gameState.sortValue3 === 300;
        const allValid = node1Valid && node2Valid && node3Valid;
        
        const prevNode1Valid = prevGameState.current.sortValue1 === 100;
        const prevNode2Valid = prevGameState.current.sortValue2 === 200;
        const prevNode3Valid = prevGameState.current.sortValue3 === 300;
        const prevAllValid = prevNode1Valid && prevNode2Valid && prevNode3Valid;
        
        if (allValid && !prevAllValid) {
            floatingTextsRef.current.push({
                x: gameState.playerX, y: gameState.playerY - 40,
                text: "NAVIGATION PATH COMPLETE",
                life: 3.0, color: '#22c55e', vy: -0.2
            });
            // Add particle burst with path symbols
            for(let i = 0; i < 30; i++) {
                particlesRef.current.push({
                    x: gameState.playerX + 9,
                    y: gameState.playerY + 9,
                    vx: (Math.random() - 0.5) * 5,
                    vy: (Math.random() - 0.5) * 5,
                    life: 2.5,
                    color: i % 3 === 0 ? '#22c55e' : (i % 3 === 1 ? '#06b6d4' : '#10b981'),
                    char: i % 4 === 0 ? '→' : (i % 4 === 1 ? '⬤' : (i % 4 === 2 ? '✓' : '▸')),
                    size: i % 4 === 0 ? 12 : 10,
                    glow: 1.5
                });
            }
        }
    }

    // Level 16: All opcodes patched particle effects
    if (gameState.level === 16) {
        const op1Patched = gameState.health === 0x90;
        const op2Patched = gameState.ammo === 0x90;
        const op3Patched = gameState.score === 0x90;
        const allPatched = op1Patched && op2Patched && op3Patched;
        
        const prevOp1Patched = prevGameState.current.health === 0x90;
        const prevOp2Patched = prevGameState.current.ammo === 0x90;
        const prevOp3Patched = prevGameState.current.score === 0x90;
        const prevAllPatched = prevOp1Patched && prevOp2Patched && prevOp3Patched;
        
        if (allPatched && !prevAllPatched) {
            floatingTextsRef.current.push({
                x: gameState.playerX, y: gameState.playerY - 40,
                text: "OPCODES PATCHED - FLOW HIJACKED",
                life: 3.0, color: '#22c55e', vy: -0.2
            });
            // Add particle burst with assembly/hex symbols
            for(let i = 0; i < 35; i++) {
                particlesRef.current.push({
                    x: gameState.playerX + 9,
                    y: gameState.playerY + 9,
                    vx: (Math.random() - 0.5) * 6,
                    vy: (Math.random() - 0.5) * 6,
                    life: 2.8,
                    color: i % 3 === 0 ? '#22c55e' : (i % 3 === 1 ? '#06b6d4' : '#a78bfa'),
                    char: i % 5 === 0 ? '90' : (i % 5 === 1 ? 'NOP' : (i % 5 === 2 ? '0x' : (i % 5 === 3 ? '✓' : '»'))),
                    size: i % 5 === 1 ? 9 : (i % 5 === 0 ? 10 : 12),
                    glow: 1.8
                });
            }
        }
    }

    // Level 17: All hooks installed particle effects
    if (gameState.level === 17) {
        const hook1Valid = gameState.sortValue1 === 0x1000 && gameState.health === 1 && gameState.multiStageStatus[0];
        const hook2Valid = gameState.sortValue2 === 0x2000 && gameState.ammo === 1 && gameState.multiStageStatus[1];
        const hook3Valid = gameState.sortValue3 === 0x3000 && gameState.score === 1 && gameState.multiStageStatus[2];
        const allHooksValid = hook1Valid && hook2Valid && hook3Valid;
        
        const prevHook1Valid = prevGameState.current.sortValue1 === 0x1000 && prevGameState.current.health === 1 && prevGameState.current.multiStageStatus[0];
        const prevHook2Valid = prevGameState.current.sortValue2 === 0x2000 && prevGameState.current.ammo === 1 && prevGameState.current.multiStageStatus[1];
        const prevHook3Valid = prevGameState.current.sortValue3 === 0x3000 && prevGameState.current.score === 1 && prevGameState.current.multiStageStatus[2];
        const prevAllHooksValid = prevHook1Valid && prevHook2Valid && prevHook3Valid;
        
        if (allHooksValid && !prevAllHooksValid) {
            floatingTextsRef.current.push({
                x: gameState.playerX, y: gameState.playerY - 40,
                text: "ALL HOOKS ACTIVE - FUNCTIONS INTERCEPTED",
                life: 3.0, color: '#22c55e', vy: -0.2
            });
            // Add particle burst with hooking symbols
            for(let i = 0; i < 40; i++) {
                particlesRef.current.push({
                    x: gameState.playerX + 9,
                    y: gameState.playerY + 9,
                    vx: (Math.random() - 0.5) * 6,
                    vy: (Math.random() - 0.5) * 6,
                    life: 3.0,
                    color: i % 3 === 0 ? '#22c55e' : (i % 3 === 1 ? '#06b6d4' : '#fbbf24'),
                    char: i % 6 === 0 ? '⚡' : (i % 6 === 1 ? '⟿' : (i % 6 === 2 ? '⇄' : (i % 6 === 3 ? '◉' : (i % 6 === 4 ? '✓' : '⟶')))),
                    size: i % 6 === 0 ? 14 : 11,
                    glow: 2.0
                });
            }
        }
    }

    // Level 18: Trampoline injection complete particle effects
    if (gameState.level === 18) {
        const heapValid = gameState.sortValue1 === 0x5000;
        const sizeValid = gameState.sortValue2 === 64;
        const payloadValid = gameState.health === 0xC3;
        const detourValid = gameState.ammo === 0xE9;
        const returnValid = gameState.score === 0xEB;
        const allValid = heapValid && sizeValid && payloadValid && detourValid && returnValid;
        
        const prevHeapValid = prevGameState.current.sortValue1 === 0x5000;
        const prevSizeValid = prevGameState.current.sortValue2 === 64;
        const prevPayloadValid = prevGameState.current.health === 0xC3;
        const prevDetourValid = prevGameState.current.ammo === 0xE9;
        const prevReturnValid = prevGameState.current.score === 0xEB;
        const prevAllValid = prevHeapValid && prevSizeValid && prevPayloadValid && prevDetourValid && prevReturnValid;
        
        if (allValid && !prevAllValid) {
            floatingTextsRef.current.push({
                x: gameState.playerX, y: gameState.playerY - 40,
                text: "TRAMPOLINE INJECTED - CODE EXECUTING",
                life: 3.2, color: '#22c55e', vy: -0.2
            });
            // Add particle burst with injection/flow symbols
            for(let i = 0; i < 45; i++) {
                particlesRef.current.push({
                    x: gameState.playerX + 9,
                    y: gameState.playerY + 9,
                    vx: (Math.random() - 0.5) * 7,
                    vy: (Math.random() - 0.5) * 7,
                    life: 3.2,
                    color: i % 4 === 0 ? '#22c55e' : (i % 4 === 1 ? '#06b6d4' : (i % 4 === 2 ? '#a78bfa' : '#f59e0b')),
                    char: i % 7 === 0 ? '⟿' : (i % 7 === 1 ? '⇝' : (i % 7 === 2 ? '◉' : (i % 7 === 3 ? '⬢' : (i % 7 === 4 ? '✓' : (i % 7 === 5 ? 'JMP' : '⚡'))))),
                    size: i % 7 === 5 ? 9 : (i % 7 === 0 ? 13 : 11),
                    glow: 2.2
                });
            }
        }
    }

    prevGameState.current = gameState;
  }, [gameState]);

  // Enhanced Particle System Logic with Cyberpunk Colors
  useEffect(() => {
    if (gameState.playerX !== lastPosRef.current.x || gameState.playerY !== lastPosRef.current.y) {
       const colors = ['#00ffff', '#ff00ff', '#ffff00', '#22c55e', '#00ff88'];
       const chars = ['0', '1', 'X', '+', '*', '•'];
       
       for(let i=0; i<3; i++) {
         particlesRef.current.push({
           x: gameState.playerX + 9,
           y: gameState.playerY + 18,
           vx: (Math.random() - 0.5) * 3,
           vy: (Math.random() - 0.5) * 2, 
           life: 1.0,
           color: colors[Math.floor(Math.random() * colors.length)],
           char: chars[Math.floor(Math.random() * chars.length)],
           size: 6 + Math.random() * 4,
           glow: 10 + Math.random() * 10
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

  // Helper: wrapped, centered text. The last line stays on `y`; extra lines grow upward,
  // and maxWidth is clamped so no glyph crosses x<0 or x>800.
  const drawWrappedCenteredText = (ctx: CanvasRenderingContext2D, text: string, cx: number, y: number, maxWidth: number, lineHeight: number) => {
      const limit = Math.max(40, Math.min(maxWidth, 2 * Math.min(cx, 800 - cx) - 8));
      const words = text.split(' ');
      const lines: string[] = [];
      let cur = '';
      for (const w of words) {
          const trial = cur ? `${cur} ${w}` : w;
          if (cur && ctx.measureText(trial).width > limit) { lines.push(cur); cur = w; } else { cur = trial; }
      }
      if (cur) lines.push(cur);
      const prevAlign = ctx.textAlign;
      ctx.textAlign = 'center';
      lines.forEach((ln, i) => ctx.fillText(ln, cx, y - (lines.length - 1 - i) * lineHeight));
      ctx.textAlign = prevAlign;
  };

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
              ctx.font = '10px monospace';
              ctx.fillText(((Math.random()*255)|0).toString(16).toUpperCase(), x + shift + 2, y + (i*segH) + 8);
          }
      }
      ctx.globalAlpha = 1.0;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const visibleCtx = canvas.getContext('2d');
    if (!visibleCtx) return;

    // Optional WebGL2 CRT compositor: the scene renders into an offscreen 2D
    // canvas and is blitted back into this single visible canvas. Reduced
    // motion or no WebGL2 -> draw straight to the visible canvas.
    const reducedMotion = prefersReducedMotion();
    let postFx: PostFx | null = reducedMotion ? null : PostFx.create();
    const sceneCanvas = postFx ? document.createElement('canvas') : canvas;
    const ctx = (sceneCanvas === canvas ? visibleCtx : sceneCanvas.getContext('2d')) as CanvasRenderingContext2D;
    if (!ctx) return;
    let lastHealth = latestRef.current.gameState.health;
    let glitch = 0;

    let animId = 0;
    const renderFrame = () => {
      const { gameState, mousePos } = latestRef.current;
      const isScanning = gameState.activeTool === 'scanner' || gameState.espEnabled;
      const time = cyberStateRef.current.frameCount * 0.6;

      const dpr = getCanvasDpr();
      syncBackingStore(canvas, dpr);
      if (sceneCanvas !== canvas) syncBackingStore(sceneCanvas, dpr);
      beginLogicalFrame(ctx, dpr);

      renderCyberBackdrop(ctx, LOGICAL_W, LOGICAL_H, gameState, cyberStateRef.current, mousePos);

    // 3. Enhanced Matrix Rain with Cyberpunk Colors
    ctx.font = '10px monospace';
    for (let i = 0; i < rainRef.current.length; i++) {
        const chars = ['0', '1', 'x', '+', '*', '•', 'λ', 'Σ', 'Δ', '∴'];
        const char = Math.random() > 0.3 ? chars[Math.floor(Math.random() * chars.length)] : String.fromCharCode(0x30A0 + Math.random() * 96); 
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

        // Cyberpunk color palette with depth
        const colorIndex = i % 4;
        const colors = [
            `rgba(0, 255, 70, ${Math.random() * 0.4})`,
            `rgba(0, 255, 255, ${Math.random() * 0.3})`,
            `rgba(255, 0, 255, ${Math.random() * 0.25})`,
            `rgba(255, 255, 0, ${Math.random() * 0.2})`
        ];
        ctx.fillStyle = colors[colorIndex];
        
        if (Math.random() > 0.95) {
            ctx.shadowBlur = 8;
            ctx.shadowColor = colors[colorIndex];
        }
        
        ctx.fillText(char, x, y);
        ctx.shadowBlur = 0;
        
        if (y > LOGICAL_H && Math.random() > 0.975) {
            rainRef.current[i] = 0;
        }
        rainRef.current[i] += 10; 
    }

    // Level 1: project the VOID's energy beam down to the floor contact (y=280) so the
    // drawn hazard visibly grounds on the platform without touching level data.
    if (gameState.level === 1) {
      gameState.hazards.forEach(h => {
        const floorY = 280;
        const gapTop = h.y + h.height;
        if (h.type === 'void' && gapTop < floorY) {
          ctx.save();
          const beam = ctx.createLinearGradient(0, gapTop, 0, floorY);
          beam.addColorStop(0, 'rgba(185, 28, 28, 0.55)');
          beam.addColorStop(1, 'rgba(248, 113, 113, 0.18)');
          ctx.fillStyle = beam;
          ctx.fillRect(h.x + 6, gapTop, h.width - 12, floorY - gapTop);
          ctx.fillStyle = 'rgba(248, 113, 113, 0.75)';
          ctx.fillRect(h.x, floorY - 2, h.width, 2);
          ctx.restore();
        }
      });
    }

    // 4. Hazards: grounded volumetric barrier columns with metallic anchor caps
    const drawBarrierColumn = (h: { x: number; y: number; width: number; height: number }, rgb: string, intensity: number) => {
      const body = ctx.createLinearGradient(h.x, 0, h.x + h.width, 0);
      body.addColorStop(0, `rgba(${rgb}, ${0.18 * intensity})`);
      body.addColorStop(0.5, `rgba(${rgb}, ${0.42 * intensity})`);
      body.addColorStop(1, `rgba(${rgb}, ${0.18 * intensity})`);
      ctx.fillStyle = body;
      ctx.fillRect(h.x, h.y, h.width, h.height);
      // Interference sine-waves travelling down the field
      ctx.save();
      ctx.beginPath();
      ctx.rect(h.x, h.y, h.width, h.height);
      ctx.clip();
      ctx.strokeStyle = `rgba(${rgb}, ${0.55 * intensity})`;
      ctx.lineWidth = 1;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        for (let yy = 0; yy <= h.height; yy += 4) {
          const xx = h.x + h.width / 2 + Math.sin(yy * 0.08 + time * 0.08 + k * 2.1) * (h.width * 0.38);
          if (yy === 0) ctx.moveTo(xx, h.y + yy);
          else ctx.lineTo(xx, h.y + yy);
        }
        ctx.stroke();
      }
      ctx.restore();
      // Edge rails
      ctx.strokeStyle = `rgba(${rgb}, ${0.9 * intensity})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(h.x + 0.75, h.y);
      ctx.lineTo(h.x + 0.75, h.y + h.height);
      ctx.moveTo(h.x + h.width - 0.75, h.y);
      ctx.lineTo(h.x + h.width - 0.75, h.y + h.height);
      ctx.stroke();
      // Brushed-metal anchor caps
      const cap = (cy: number) => {
        const g = ctx.createLinearGradient(0, cy, 0, cy + 6);
        g.addColorStop(0, '#cbd5e1');
        g.addColorStop(0.5, '#64748b');
        g.addColorStop(1, '#1e293b');
        ctx.fillStyle = g;
        ctx.fillRect(h.x - 2, cy, h.width + 4, 6);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(h.x + 2, cy + 2, 2, 2);
        ctx.fillRect(h.x + h.width - 4, cy + 2, 2, 2);
      };
      cap(h.y - 3);
      cap(h.y + h.height - 3);
    };
    const drawCenteredLabel = (text: string, cx: number, cy: number, color: string) => {
      ctx.save();
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      const tw = ctx.measureText(text).width + 10;
      ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
      ctx.fillRect(cx - tw / 2, cy - 9, tw, 14);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - tw / 2 + 0.5, cy - 8.5, tw - 1, 13);
      ctx.fillStyle = color;
      ctx.fillText(text, cx, cy + 2);
      ctx.restore();
    };

    gameState.hazards.forEach(h => {
      if (h.type === 'firewall') {
          // Determine if firewall is bypassed based on level
          const isBypassed = (gameState.level === 4 && gameState.isAdmin) ||
                            (gameState.level === 7 && !gameState.doorLocked);

          if (isBypassed) {
              drawBarrierColumn(h, '34, 197, 94', 0.55 + Math.sin(time * 0.05) * 0.1);
              const unlockText = gameState.level === 7 ? 'DOOR OPEN' : 'UNLOCKED';
              drawCenteredLabel(unlockText, h.x + h.width / 2, h.y + h.height / 2, '#4ade80');
          } else {
              drawBarrierColumn(h, '239, 68, 68', 0.85 + Math.sin(time * 0.05) * 0.15);
              if (gameState.level === 7) {
                  drawCenteredLabel('LOCKED', h.x + h.width / 2, h.y + h.height / 2, '#f87171');
              }
          }
      } else {
          // VOID / damage field: volumetric column + vector warning glyph
          drawBarrierColumn(h, '220, 38, 38', 0.8);
          const cx = h.x + h.width / 2;
          const cy = h.y + h.height / 2;
          ctx.save();
          ctx.strokeStyle = '#fbbf24';
          ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(cx, cy - 9);
          ctx.lineTo(cx + 9, cy + 7);
          ctx.lineTo(cx - 9, cy + 7);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fbbf24';
          ctx.fillRect(cx - 0.75, cy - 3, 1.5, 5);
          ctx.fillRect(cx - 0.75, cy + 3.5, 1.5, 1.5);
          ctx.restore();
      }

      // ESP Tether with animated dash
      if (gameState.espEnabled) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 0, 255, 0.6)';
        ctx.setLineDash([4, 8]);
        ctx.lineDashOffset = -time * 0.5;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(gameState.playerX + 9, gameState.playerY + 9);
        ctx.lineTo(h.x + h.width/2, h.y + h.height/2);
        ctx.stroke();
        ctx.restore();
      }
    });

    // 5. Platforms: brushed dark-slate material, or blueprint wireframe under Scanner/ESP
    gameState.platforms.forEach(p => {
      if (isScanning) {
          ctx.fillStyle = 'rgba(0, 40, 16, 0.55)';
          ctx.fillRect(p.x, p.y, p.width, p.height);
          ctx.save();
          ctx.beginPath();
          ctx.rect(p.x, p.y, p.width, p.height);
          ctx.clip();
          ctx.strokeStyle = 'rgba(74, 222, 128, 0.18)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let gx = p.x; gx <= p.x + p.width; gx += 10) { ctx.moveTo(gx + 0.5, p.y); ctx.lineTo(gx + 0.5, p.y + p.height); }
          for (let gy = p.y; gy <= p.y + p.height; gy += 10) { ctx.moveTo(p.x, gy + 0.5); ctx.lineTo(p.x + p.width, gy + 0.5); }
          ctx.stroke();
          ctx.restore();
          ctx.strokeStyle = '#4ade80';
          ctx.lineWidth = 1;
          ctx.strokeRect(p.x + 0.5, p.y + 0.5, p.width - 1, p.height - 1);
      } else {
          const body = ctx.createLinearGradient(0, p.y, 0, p.y + p.height);
          body.addColorStop(0, '#1e293b');
          body.addColorStop(0.15, '#111827');
          body.addColorStop(1, '#05070b');
          ctx.fillStyle = body;
          ctx.fillRect(p.x, p.y, p.width, p.height);
          // Brushed hairlines
          ctx.fillStyle = 'rgba(148, 163, 184, 0.05)';
          for (let hy = p.y + 4; hy < p.y + p.height; hy += 3) ctx.fillRect(p.x, hy, p.width, 1);
          // Top specular rim
          ctx.fillStyle = 'rgba(134, 239, 172, 0.75)';
          ctx.fillRect(p.x, p.y, p.width, 1);
          ctx.fillStyle = 'rgba(21, 128, 61, 0.6)';
          ctx.fillRect(p.x, p.y + 1, p.width, 1);
          // Beveled corner brackets
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
          ctx.lineWidth = 1;
          const b = Math.min(8, p.width / 4, p.height / 2);
          ctx.beginPath();
          ctx.moveTo(p.x + 0.5, p.y + b); ctx.lineTo(p.x + 0.5, p.y + 0.5); ctx.lineTo(p.x + b, p.y + 0.5);
          ctx.moveTo(p.x + p.width - b, p.y + 0.5); ctx.lineTo(p.x + p.width - 0.5, p.y + 0.5); ctx.lineTo(p.x + p.width - 0.5, p.y + b);
          ctx.moveTo(p.x + 0.5, p.y + p.height - b); ctx.lineTo(p.x + 0.5, p.y + p.height - 0.5); ctx.lineTo(p.x + b, p.y + p.height - 0.5);
          ctx.moveTo(p.x + p.width - b, p.y + p.height - 0.5); ctx.lineTo(p.x + p.width - 0.5, p.y + p.height - 0.5); ctx.lineTo(p.x + p.width - 0.5, p.y + p.height - b);
          ctx.stroke();
      }

      // Etched memory-block ID
      if (p.width > 40 && p.height >= 12) {
        ctx.fillStyle = isScanning ? '#86efac' : 'rgba(148, 163, 184, 0.55)';
        ctx.font = '10px monospace';
        ctx.fillText(`0x${p.id.toUpperCase()}`, p.x + 5, p.y + 12);
      }
    });

    // --- LEVELS 3 / 5 / 6: early mechanic diagrams (pointer, string, NOP patch) ---
    if (gameState.level === 3 || gameState.level === 5 || gameState.level === 6) {
      const panelX = 140, panelY = 38, panelW = 520, panelH = 200;
      const px = (x: number) => panelX + x;
      const py = (y: number) => panelY + y;
      ctx.save();
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';

      if (gameState.level === 3) {
        const done = gameState.ammo > 900;
        const accent = done ? '#22c55e' : '#38bdf8';
        ctx.fillStyle = accent;
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(done ? '[ POINTER DEREFERENCE — TARGET RESOLVED ]' : '[ POINTER DEREFERENCE — FOLLOW THE WITNESS ]', 400, 30);
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(8, 15, 26, 0.92)';
        ctx.fillRect(panelX, panelY, panelW, panelH);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.strokeRect(panelX + 0.5, panelY + 0.5, panelW - 1, panelH - 1);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.fillRect(panelX, panelY, panelW, 22);
        ctx.fillStyle = accent;
        ctx.font = 'bold 10px monospace';
        ctx.fillText('THE_WITNESS → TRANSIENT_DATA — POINTER DEREFERENCE CHAIN', px(12), py(15));

        const boxW = 218, boxH = 92, boxTop = py(36);
        ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
        ctx.fillRect(px(18), boxTop, boxW, boxH);
        ctx.fillRect(px(284), boxTop, boxW, boxH);
        ctx.strokeStyle = done ? '#22c55e' : '#38bdf8';
        ctx.lineWidth = 1;
        ctx.strokeRect(px(18) + 0.5, boxTop + 0.5, boxW - 1, boxH - 1);
        ctx.strokeRect(px(284) + 0.5, boxTop + 0.5, boxW - 1, boxH - 1);

        ctx.fillStyle = done ? '#22c55e' : '#38bdf8';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('STATIC POINTER · 0x0000', px(28), boxTop + 16);
        ctx.fillText('DYNAMIC HEAP · 0x001C', px(294), boxTop + 16);
        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 11px monospace';
        ctx.fillText('THE_WITNESS', px(28), boxTop + 34);
        ctx.fillText('TRANSIENT_DATA', px(294), boxTop + 34);
        ctx.fillStyle = accent;
        ctx.font = 'bold 12px monospace';
        ctx.fillText(String(gameState.baseAddress || '0x00000000'), px(28), boxTop + 52);
        ctx.fillStyle = done ? '#22c55e' : '#fbbf24';
        ctx.fillText(`ammo: ${gameState.ammo}`, px(294), boxTop + 52);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText('points into →', px(28), boxTop + 72);
        ctx.fillText('must rise above 900', px(294), boxTop + 72);

        // Dereference arrow between the two cells
        const arrowY = boxTop + 48;
        ctx.strokeStyle = accent;
        ctx.fillStyle = accent;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px(242), arrowY);
        ctx.lineTo(px(278), arrowY);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(px(279), arrowY);
        ctx.lineTo(px(271), arrowY - 4);
        ctx.lineTo(px(271), arrowY + 4);
        ctx.closePath();
        ctx.fill();
        ctx.font = '10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('deref', px(260), arrowY - 7);
        ctx.textAlign = 'left';

        ctx.fillStyle = done ? '#22c55e' : '#fbbf24';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`ammo = ${gameState.ammo}  ·  objective: ammo > 900`, 400, py(156));
        ctx.fillStyle = accent;
        ctx.font = '10px monospace';
        ctx.fillText(
          done
            ? 'POINTER CHAIN RESOLVED — REACH THE EXIT PORTAL'
            : 'FOLLOW THE WITNESS, THEN RAISE THE POINTED-TO AMMO ABOVE 900',
          400,
          py(180),
        );
        ctx.textAlign = 'left';
      }

      if (gameState.level === 5) {
        const currentRaw = Array.isArray(gameState.inventory) ? gameState.inventory[0] : gameState.inventory;
        const current = String(currentRaw ?? '');
        const target = 'TRINITY';
        const done = current === target;
        const accent = done ? '#22c55e' : '#c084fc';
        ctx.fillStyle = accent;
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(done ? '[ STRING PATCH — IDENTITY VERIFIED ]' : '[ STRING PATCH — REWRITE IDENTITY ]', 400, 30);
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(8, 7, 14, 0.92)';
        ctx.fillRect(panelX, panelY, panelW, panelH);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.strokeRect(panelX + 0.5, panelY + 0.5, panelW - 1, panelH - 1);
        ctx.fillStyle = 'rgba(24, 16, 36, 0.95)';
        ctx.fillRect(panelX, panelY, panelW, 22);
        ctx.fillStyle = accent;
        ctx.font = 'bold 10px monospace';
        ctx.fillText('IDENTITY BUFFER — USER_ID_STR @ 0x0064', px(12), py(15));

        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText(`CURRENT: ${current || '(empty)'}`, px(22), py(46));
        ctx.textAlign = 'right';
        ctx.fillStyle = done ? '#22c55e' : '#c084fc';
        ctx.fillText(`TARGET: ${target}`, px(panelW - 22), py(46));
        ctx.textAlign = 'left';

        const cellW = 32, cellH = 42, gap = 4;
        const totalW = 8 * cellW + 7 * gap;
        const cellX = 400 - totalW / 2;
        const cellTop = py(54);
        for (let i = 0; i < 8; i += 1) {
          const ch = current[i] ?? '';
          const targetCh = target[i] ?? '';
          const x = cellX + i * (cellW + gap);
          const isTargetSlot = i < target.length;
          const match = isTargetSlot && ch === targetCh;
          ctx.fillStyle = match ? 'rgba(34, 197, 94, 0.16)' : 'rgba(30, 41, 59, 0.9)';
          ctx.fillRect(x, cellTop, cellW, cellH);
          ctx.strokeStyle = match ? '#22c55e' : isTargetSlot ? accent : '#334155';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, cellTop + 0.5, cellW - 1, cellH - 1);
          ctx.fillStyle = match ? '#86efac' : ch ? '#f8fafc' : '#64748b';
          ctx.font = 'bold 12px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(ch || '·', x + cellW / 2, cellTop + 18);
          ctx.fillStyle = match ? '#4ade80' : '#94a3b8';
          ctx.font = '10px monospace';
          ctx.fillText((ch ? ch.charCodeAt(0) : 0).toString(16).toUpperCase().padStart(2, '0'), x + cellW / 2, cellTop + 34);
          ctx.textAlign = 'left';
        }

        ctx.textAlign = 'center';
        ctx.fillStyle = done ? '#22c55e' : accent;
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`inventory[0] = "${current}"  ·  target "${target}"`, 400, py(156));
        ctx.fillStyle = accent;
        ctx.font = '10px monospace';
        ctx.fillText(
          done
            ? 'IDENTITY PATCHED — REACH THE EXIT PORTAL'
            : 'EDIT USER_ID_STR BYTES IN THE HEX EDITOR TO SPELL TRINITY',
          400,
          py(180),
        );
        ctx.textAlign = 'left';
      }

      if (gameState.level === 6) {
        const patched = gameState.isNopEnabled === true;
        const accent = patched ? '#22c55e' : '#fbbf24';
        ctx.fillStyle = accent;
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(patched ? '[ NOP PATCH — BRANCH NEUTRALIZED ]' : '[ NOP PATCH — NEUTRALIZE THE BRANCH ]', 400, 30);
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(10, 10, 8, 0.92)';
        ctx.fillRect(panelX, panelY, panelW, panelH);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.strokeRect(panelX + 0.5, panelY + 0.5, panelW - 1, panelH - 1);
        ctx.fillStyle = 'rgba(30, 24, 10, 0.95)';
        ctx.fillRect(panelX, panelY, panelW, 22);
        ctx.fillStyle = accent;
        ctx.font = 'bold 10px monospace';
        ctx.fillText('CONTROL-FLOW GUARD — DISASSEMBLY @ 0x0040100E', px(12), py(15));

        ctx.fillStyle = 'rgba(2, 6, 23, 0.9)';
        ctx.fillRect(px(18), py(36), 484, 88);
        ctx.strokeStyle = patched ? '#22c55e' : '#fbbf24';
        ctx.lineWidth = 1;
        ctx.strokeRect(px(18) + 0.5, py(36) + 0.5, 483, 87);
        ctx.font = 'bold 10px monospace';
        ctx.fillStyle = patched ? '#4ade80' : '#f87171';
        ctx.fillText(
          `0x0040100E   ${patched ? '90 90' : '74 05'}        ${patched ? 'NOP NOP' : 'JE 0x00401015'}`,
          px(28),
          py(58),
        );
        ctx.fillStyle = patched ? '#86efac' : '#fde68a';
        ctx.fillText('0x00401010   E8 12 00 00 00  CALL 0x00401027', px(28), py(78));
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('0x00401015   ...            lock check / denial path', px(28), py(98));
        ctx.fillStyle = accent;
        ctx.fillText(
          patched ? 'BRANCH BYPASSED — LOCK CHECK NOT REACHED' : 'BRANCH ACTIVE — JE JUMPS OVER THE UNLOCK PATH',
          px(28),
          py(114),
        );

        ctx.textAlign = 'center';
        ctx.fillStyle = accent;
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`OPCODE_OVERWRITE = ${patched ? 'true' : 'false'}  ·  ${patched ? 'PATCHED' : 'UNPATCHED'}`, 400, py(156));
        ctx.font = '10px monospace';
        ctx.fillText(
          patched
            ? 'WALK TO THE EXIT PORTAL — THE BRANCH NO LONGER GUARDS IT'
            : 'SET OPCODE_OVERWRITE IN THE HEX EDITOR TO PATCH THE JE WITH NOPS',
          400,
          py(180),
        );
        ctx.textAlign = 'left';
      }

      ctx.restore();
    }

    // --- LEVEL 8: MEMORY SORTING VISUALIZATION ---
    if (gameState.level === 8) {
      const blockWidth = 80;
      const blockHeight = 60;
      const startX = 200;
      const startY = 120;
      const spacing = 100;
      
      const blocks = [
        { value: gameState.sortValue1, label: 'MEM_BLOCK_A', offset: '0xA0', x: startX },
        { value: gameState.sortValue2, label: 'MEM_BLOCK_B', offset: '0xA4', x: startX + spacing },
        { value: gameState.sortValue3, label: 'MEM_BLOCK_C', offset: '0xA8', x: startX + spacing * 2 }
      ];
      
      blocks.forEach((block, idx) => {
        const isCorrect = (idx === 0 && block.value === 2) || 
                         (idx === 1 && block.value === 5) || 
                         (idx === 2 && block.value === 8);
        
        // Block container with glow effect
        const blockColor = isCorrect ? '#22c55e' : '#3b82f6';
        const glowColor = isCorrect ? 'rgba(34, 197, 94, 0.5)' : 'rgba(59, 130, 246, 0.4)';
        
        ctx.shadowBlur = 15;
        ctx.shadowColor = glowColor;
        ctx.fillStyle = 'rgba(10, 10, 10, 0.9)';
        ctx.fillRect(block.x, startY, blockWidth, blockHeight);
        ctx.shadowBlur = 0;
        
        // Border
        ctx.strokeStyle = blockColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(block.x, startY, blockWidth, blockHeight);
        
        // Label (top)
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(block.label, block.x + blockWidth / 2, startY - 8);
        
        // Offset (below label)
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(block.offset, block.x + blockWidth / 2, startY - 0);
        
        // Value (large, centered)
        ctx.fillStyle = blockColor;
        ctx.font = 'bold 28px monospace';
        ctx.fillText(block.value.toString(), block.x + blockWidth / 2, startY + blockHeight / 2 + 10);
        
        // Checkmark if correct
        if (isCorrect) {
          ctx.fillStyle = '#22c55e';
          ctx.font = 'bold 12px monospace';
          ctx.fillText('✓', block.x + blockWidth - 12, startY + 15);
        }
      });
      
      // Title above blocks
      ctx.fillStyle = '#9ca3af';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('[ UNSORTED ARRAY - SORT ASCENDING ]', 400, 100);
      ctx.textAlign = 'left';
    }

    const currentLvl = CURRICULUM.find(l => l.id === gameState.level);
    const objectiveMet = currentLvl?.objective(gameState);

    // 6. EXIT PORTAL: geometric containment gate (deterministic, no random flicker)
    if (objectiveMet) {
      const portalX = 720, portalY = 180;
      const cx = portalX + 20, cy = portalY + 50;
      const portalPulse = Math.sin(time * 0.1) * 0.25 + 0.75;

      // Additive core bloom
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, 80);
      core.addColorStop(0, `rgba(224, 255, 255, ${0.55 * portalPulse})`);
      core.addColorStop(0.35, `rgba(34, 211, 238, ${0.32 * portalPulse})`);
      core.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = core;
      ctx.fillRect(portalX - 60, portalY - 30, 160, 160);
      ctx.restore();

      // Vertical data-stream columns
      for (let c = 0; c < 4; c++) {
        const colX = portalX + 6 + c * 9;
        ctx.fillStyle = 'rgba(34, 211, 238, 0.08)';
        ctx.fillRect(colX, 0, 2, LOGICAL_H);
        for (let k = 0; k < 4; k++) {
          const py = (time * (1.6 + c * 0.35) + k * 100 + c * 37) % LOGICAL_H;
          ctx.fillStyle = 'rgba(165, 243, 252, 0.6)';
          ctx.fillRect(colX, py, 2, 10);
        }
      }

      // Counter-rotating vector chevrons
      for (let ring = 0; ring < 2; ring++) {
        const radius = 36 + ring * 16;
        const dir = ring === 0 ? 1 : -1;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(dir * time * 0.02);
        ctx.strokeStyle = ring === 0 ? `rgba(103, 232, 249, ${0.7 * portalPulse})` : `rgba(192, 132, 252, ${0.55 * portalPulse})`;
        ctx.lineWidth = 1.5;
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const ox = Math.cos(a) * radius, oy = Math.sin(a) * radius;
          const tx = -Math.sin(a) * 5 * dir, ty = Math.cos(a) * 5 * dir;
          ctx.beginPath();
          ctx.moveTo(ox - tx - Math.cos(a) * 4, oy - ty - Math.sin(a) * 4);
          ctx.lineTo(ox + tx, oy + ty);
          ctx.lineTo(ox - tx + Math.cos(a) * 4, oy - ty + Math.sin(a) * 4);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Containment gate frame with corner brackets
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 2;
      ctx.shadowBlur = 12;
      ctx.shadowColor = '#22d3ee';
      ctx.strokeRect(portalX, portalY, 40, 100);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1;
      ctx.beginPath();
      [[portalX - 4, portalY - 4, 1, 1], [portalX + 44, portalY - 4, -1, 1], [portalX - 4, portalY + 104, 1, -1], [portalX + 44, portalY + 104, -1, -1]].forEach(([bx, by, sx, sy]) => {
        ctx.moveTo(bx, by + sy * 8); ctx.lineTo(bx, by); ctx.lineTo(bx + sx * 8, by);
      });
      ctx.stroke();

      ctx.fillStyle = `rgba(240, 253, 255, ${0.75 + 0.25 * portalPulse})`;
      ctx.font = 'bold 14px monospace';
      ctx.fillText("UPLINK_ESTABLISHED", portalX - 84, portalY - 16);
    }

    // 7. Player (The Avatar)
    const pSize = 18;
    const pColor = objectiveMet ? '#fff' : (isScanning ? '#00ff00' : '#22c55e');
    
    // Glitch effect on player if damaged
    const dx = gameState.health < 30 ? (Math.random() - 0.5) * 4 : 0;
    
    // Solid avatar is the vector rig in cyberRenderer; Scanner/ESP adds a blueprint hitbox.
    if (isScanning) {
        ctx.save();
        ctx.strokeStyle = pColor;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 2]);
        ctx.strokeRect(gameState.playerX + dx + 0.5, gameState.playerY + 0.5, pSize - 1, pSize - 1);
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(gameState.playerX + dx, gameState.playerY);
        ctx.lineTo(gameState.playerX + dx + pSize, gameState.playerY + pSize);
        ctx.moveTo(gameState.playerX + dx + pSize, gameState.playerY);
        ctx.lineTo(gameState.playerX + dx, gameState.playerY + pSize);
        ctx.globalAlpha = 0.35;
        ctx.stroke();
        ctx.restore();
    }

    // The "Soul" code
    ctx.fillStyle = pColor;
    ctx.font = 'bold 12px monospace';
    ctx.fillText(gameState.isAdmin ? 'ROOT' : 'USR', gameState.playerX - 2 + dx, gameState.playerY - 9);

    // 7.5. Pooled particles, shockwave rings and floating feedback text
    stepRipples(ctx, ripplesRef.current, reducedMotion);
    stepParticles(ctx, particlesRef.current, reducedMotion);
    stepFloatingTexts(ctx, floatingTextsRef.current, reducedMotion);

    // 9. THE STRUCT LENS (X-Ray Vision)
    // When ESP is enabled, hovering near the player or hazards reveals their "Source Code"
    if (gameState.espEnabled) {
       // Syntax-coloured code line: [text, colour] segments drawn left to right.
       const drawCode = (segs: [string, string][], x: number, y: number) => {
           let cx = x;
           segs.forEach(([t, c]) => { ctx.fillStyle = c; ctx.fillText(t, cx, y); cx += ctx.measureText(t).width; });
       };
       const KW = '#c084fc', TY = '#67e8f9', ID = '#f1f5f9', VAL = '#fbbf24', PUN = '#94a3b8';
       const glassCard = (x: number, y: number, w: number, h: number, edge: string) => {
           ctx.fillStyle = 'rgba(2, 6, 23, 0.9)';
           ctx.fillRect(x, y, w, h);
           ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
           ctx.fillRect(x, y, w, 18);
           ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
           ctx.fillRect(x, y, w, 1);
           ctx.strokeStyle = edge;
           ctx.lineWidth = 1;
           ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
       };

       // Optical X-ray reticle around the cursor
       if (mousePos.x > 0 && mousePos.y > 0) {
           ctx.save();
           ctx.strokeStyle = 'rgba(134, 239, 172, 0.7)';
           ctx.lineWidth = 1;
           ctx.beginPath();
           ctx.arc(mousePos.x, mousePos.y, 22, 0, Math.PI * 2);
           ctx.stroke();
           ctx.setLineDash([2, 4]);
           ctx.beginPath();
           ctx.arc(mousePos.x, mousePos.y, 30, time * 0.01, time * 0.01 + Math.PI * 2);
           ctx.stroke();
           ctx.setLineDash([]);
           ctx.beginPath();
           [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([ux, uy]) => {
               ctx.moveTo(mousePos.x + ux * 16, mousePos.y + uy * 16);
               ctx.lineTo(mousePos.x + ux * 26, mousePos.y + uy * 26);
           });
           ctx.stroke();
           ctx.restore();
       }

       // Check hover on player
       const distToPlayer = Math.sqrt(Math.pow(mousePos.x - gameState.playerX, 2) + Math.pow(mousePos.y - gameState.playerY, 2));
       if (distToPlayer < 50) {
           // Keep the enlarged card on-canvas when the player stands near an edge.
           const lx = Math.max(4, Math.min(gameState.playerX + 30, LOGICAL_W - 294));
           const ly = Math.max(4, Math.min(gameState.playerY - 40, LOGICAL_H - 118));

           glassCard(lx, ly, 290, 114, '#22c55e');
           ctx.font = 'bold 14px monospace';
           drawCode([['PlayerEntity', TY], ['* ', PUN], ['ptr', ID], [' = ', PUN], [`0x${gameState.baseAddress}`, VAL], [';', PUN]], lx + 6, ly + 14);
           ctx.font = '14px monospace';
           drawCode([['struct ', KW], ['PlayerEntity', TY], [' {', PUN]], lx + 6, ly + 38);
           drawCode([['  float ', TY], ['x', ID], [': ', PUN], [gameState.playerX.toFixed(1), VAL], [';', PUN]], lx + 12, ly + 58);
           drawCode([['  float ', TY], ['y', ID], [': ', PUN], [gameState.playerY.toFixed(1), VAL], [';', PUN]], lx + 12, ly + 78);
           drawCode([['  int ', TY], ['health', ID], [': ', PUN], [String(gameState.health), VAL], [';', PUN]], lx + 12, ly + 98);
           drawCode([['};', PUN]], lx + 6, ly + 111);

           // Glowing cubic tether to the card
           ctx.save();
           ctx.strokeStyle = 'rgba(74, 222, 128, 0.8)';
           ctx.shadowBlur = 6;
           ctx.shadowColor = '#22c55e';
           ctx.beginPath();
           ctx.moveTo(gameState.playerX + pSize, gameState.playerY);
           ctx.bezierCurveTo(gameState.playerX + pSize + 20, gameState.playerY - 10, lx - 20, ly + 40, lx, ly + 40);
           ctx.stroke();
           ctx.restore();
       }

       // Check hover on hazards
       gameState.hazards.forEach(h => {
         const dx = mousePos.x - (h.x + h.width/2);
         const dy = mousePos.y - (h.y + h.height/2);
         if (Math.sqrt(dx*dx + dy*dy) < 50) {
           const lx = Math.max(4, Math.min(h.x + h.width + 10, LOGICAL_W - 289));
           const ly = Math.max(4, Math.min(h.y, LOGICAL_H - 98));

           glassCard(lx, ly, 285, 94, '#ef4444');
           ctx.font = 'bold 14px monospace';
           drawCode([['Hazard', TY], ['* ', PUN], ['h', ID], [' = ', PUN], [`0x${(parseInt(h.id, 36) + 0x500000).toString(16).toUpperCase()}`, VAL], [';', PUN]], lx + 6, ly + 14);
           ctx.font = '14px monospace';
           drawCode([['struct ', KW], ['Hazard', TY], [' {', PUN]], lx + 6, ly + 38);
           drawCode([['  int ', TY], ['damage', ID], [': ', PUN], [String(h.damage), VAL], [';', PUN]], lx + 12, ly + 58);
           drawCode([['  char ', TY], ['type[]', ID], [': ', PUN], [`"${h.type}"`, '#86efac'], [';', PUN]], lx + 12, ly + 78);
           drawCode([['};', PUN]], lx + 6, ly + 92);
         }
       });

       // Tether Logic
       const hudX = 580;
       let hudYStart = 45;

       ctx.save();
       ctx.strokeStyle = 'rgba(74, 222, 128, 0.35)';
       ctx.shadowBlur = 4;
       ctx.shadowColor = '#22c55e';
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
       ctx.restore();
    }

    // 10. Enhanced Heap Visualization (Level 10)
    if (gameState.level === 10) {
      const heapX = 200, heapY = 80;
      const blockWidth = 90, blockHeight = 50, blockGap = 12;
      const isCleared = gameState.heap.length === 0;
      const allocCount = gameState.heap?.length || 0;
      
      // Calculate total allocated bytes
      const totalBytes = gameState.heap?.reduce((sum, block) => sum + block.size, 0) || 0;
      
      // Title
      ctx.fillStyle = isCleared ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        isCleared ? '[ HEAP FREED - MEMORY RECLAIMED ]' : `[ HEAP LEAK DETECTED - ${allocCount} ALLOCATION${allocCount !== 1 ? 'S' : ''} ]`,
        400,
        heapY - 35
      );
      ctx.textAlign = 'left';
      
      if (!isCleared) {
        // Container background with warning glow
        const containerWidth = (blockWidth + blockGap) * allocCount + 30;
        const containerHeight = blockHeight + 80;
        
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#ef4444';
        ctx.fillStyle = 'rgba(239, 68, 68, 0.1)';
        ctx.fillRect(heapX - 15, heapY - 15, containerWidth, containerHeight);
        ctx.shadowBlur = 0;
        
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.strokeRect(heapX - 15, heapY - 15, containerWidth, containerHeight);
        
        // Heap blocks
        gameState.heap.forEach((block, idx) => {
          const x = heapX + idx * (blockWidth + blockGap);
          const y = heapY;
          
          // Block with warning color
          const grad = ctx.createLinearGradient(x, y, x, y + blockHeight);
          grad.addColorStop(0, 'rgba(239, 68, 68, 0.4)');
          grad.addColorStop(1, 'rgba(239, 68, 68, 0.15)');
          ctx.fillStyle = grad;
          ctx.fillRect(x, y, blockWidth, blockHeight);
          
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, blockWidth, blockHeight);
          
          // Block info
          ctx.fillStyle = '#cbd5e1';
          ctx.font = '10px monospace';
          ctx.fillText(`Alloc ${block.id}:`, x + 5, y + 12);
          
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 11px monospace';
          ctx.fillText(`${block.size}B`, x + 5, y + 28);
          
          ctx.fillStyle = '#ef4444';
          ctx.font = '10px monospace';
          ctx.fillText(`0x${(0x800000 + idx * 0x1000).toString(16).toUpperCase()}`, x + 5, y + 42);
        });
        
        // Leak warning
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`Total Leaked: ${totalBytes} bytes`, heapX + containerWidth / 2, heapY + blockHeight + 30);
        ctx.fillText('⚠ Memory not freed - heap exhausted', heapX + containerWidth / 2, heapY + blockHeight + 45);
        ctx.textAlign = 'left';
      } else {
        // Cleared state - show success
        const successWidth = 300;
        const successHeight = 100;
        
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#22c55e';
        ctx.fillStyle = 'rgba(34, 197, 94, 0.15)';
        ctx.fillRect(250, heapY - 15, successWidth, successHeight);
        ctx.shadowBlur = 0;
        
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 2;
        ctx.strokeRect(250, heapY - 15, successWidth, successHeight);
        
        ctx.fillStyle = '#22c55e';
        ctx.font = 'bold 14px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('✓ ALL MEMORY FREED', 400, heapY + 20);
        
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText('Heap allocations: 0', 400, heapY + 40);
        ctx.fillText('Memory leaks: None detected', 400, heapY + 55);
        ctx.textAlign = 'left';
      }
    }

    // 11. Enhanced Stack Visualization (Level 9)
    if (gameState.level === 9 && gameState.stack && gameState.stack.length > 0) {
      const stackX = 200, stackY = 320;
      const stackItemHeight = 25, stackWidth = 140;
      const isComplete = gameState.esp === '0x00000400';
      
      // Title
      ctx.fillStyle = isComplete ? '#22c55e' : '#9ca3af';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('[ CALL STACK - ESP CONTROL ]', stackX + stackWidth / 2, stackY - stackItemHeight * gameState.stack.length - 40);
      ctx.textAlign = 'left';
      
      // Container background with glow
      const containerHeight = stackItemHeight * gameState.stack.length + 60;
      const containerColor = isComplete ? 'rgba(34, 197, 94, 0.15)' : 'rgba(59, 130, 246, 0.1)';
      const borderColor = isComplete ? '#22c55e' : '#3b82f6';
      
      ctx.shadowBlur = 12;
      ctx.shadowColor = borderColor;
      ctx.fillStyle = containerColor;
      ctx.fillRect(stackX - 15, stackY - stackItemHeight * gameState.stack.length - 25, stackWidth + 30, containerHeight);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(stackX - 15, stackY - stackItemHeight * gameState.stack.length - 25, stackWidth + 30, containerHeight);
      
      // Stack frames
      gameState.stack.forEach((item, idx) => {
        const y = stackY - (idx + 1) * stackItemHeight;
        
        // Stack frame with subtle glow
        ctx.fillStyle = isComplete ? 'rgba(34, 197, 94, 0.2)' : 'rgba(59, 130, 246, 0.25)';
        ctx.fillRect(stackX, y, stackWidth, stackItemHeight - 3);
        ctx.strokeStyle = isComplete ? '#22c55e' : '#3b82f6';
        ctx.lineWidth = 1;
        ctx.strokeRect(stackX, y, stackWidth, stackItemHeight - 3);
        
        // Frame address label
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(`Frame ${idx}:`, stackX + 5, y + 10);
        
        // Return address value
        ctx.fillStyle = isComplete ? '#22c55e' : '#60a5fa';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(item.toString(), stackX + 5, y + 20);
      });
      
      // ESP Indicator Box
      const espBoxY = stackY + 5;
      ctx.fillStyle = isComplete ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)';
      ctx.fillRect(stackX, espBoxY, stackWidth, 25);
      ctx.strokeStyle = isComplete ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(stackX, espBoxY, stackWidth, 25);
      
      // ESP label and value
      ctx.fillStyle = '#9ca3af';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('ESP (Stack Pointer):', stackX + 5, espBoxY + 10);
      
      ctx.fillStyle = isComplete ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(gameState.esp, stackX + 5, espBoxY + 20);
      
      // Status indicator
      if (isComplete) {
        ctx.fillStyle = '#22c55e';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('✓ RESET', stackX + stackWidth - 45, espBoxY + 20);
      } else {
        // Show target hint
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText('Target: 0x00000400', stackX, espBoxY + 38);
      }
    }

    // 12. Enhanced Packet Filtering Visualization (Level 11)
    if (gameState.level === 11 && gameState.packets && gameState.packets.length > 0) {
      const netX = 150, netY = 80;
      const isBlocked = gameState.isAdmin === true;
      const packet = gameState.packets[0];
      
      // Title
      ctx.fillStyle = isBlocked ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        isBlocked ? '[ FIREWALL: ACTIVE - CONNECTION DROPPED ]' : '[ FIREWALL: DISABLED - UPLINK ACTIVE ]',
        400,
        netY - 20
      );
      ctx.textAlign = 'left';
      
      // Firewall status box
      const fwBoxWidth = 500, fwBoxHeight = 140;
      const fwX = 150, fwY = netY;
      
      // Container with glow
      ctx.shadowBlur = 15;
      ctx.shadowColor = isBlocked ? '#22c55e' : '#ef4444';
      ctx.fillStyle = isBlocked ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)';
      ctx.fillRect(fwX, fwY, fwBoxWidth, fwBoxHeight);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = isBlocked ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(fwX, fwY, fwBoxWidth, fwBoxHeight);
      
      // Packet visualization
      const packetBoxWidth = 200, packetBoxHeight = 80;
      const packetX = fwX + 20, packetY = fwY + 30;
      
      // Packet container
      ctx.fillStyle = isBlocked ? 'rgba(239, 68, 68, 0.3)' : 'rgba(239, 68, 68, 0.5)';
      ctx.fillRect(packetX, packetY, packetBoxWidth, packetBoxHeight);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1;
      ctx.strokeRect(packetX, packetY, packetBoxWidth, packetBoxHeight);
      
      // Packet header
      ctx.fillStyle = '#fee2e2';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('TCP PACKET', packetX + 5, packetY + 12);
      
      // Packet details
      ctx.fillStyle = '#fff';
      ctx.font = '10px monospace';
      ctx.fillText(`Source: ${packet.source}`, packetX + 5, packetY + 28);
      ctx.fillText(`Dest: ${packet.destination}`, packetX + 5, packetY + 40);
      ctx.fillText(`Type: ${packet.type}`, packetX + 5, packetY + 52);
      
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('⚠ MALICIOUS', packetX + 5, packetY + 68);
      
      // Firewall rule box
      const ruleX = packetX + packetBoxWidth + 40;
      const ruleY = packetY;
      const ruleWidth = 200;
      const ruleHeight = 80;
      
      ctx.fillStyle = isBlocked ? 'rgba(34, 197, 94, 0.3)' : 'rgba(156, 163, 175, 0.2)';
      ctx.fillRect(ruleX, ruleY, ruleWidth, ruleHeight);
      ctx.strokeStyle = isBlocked ? '#22c55e' : '#9ca3af';
      ctx.lineWidth = 1;
      ctx.strokeRect(ruleX, ruleY, ruleWidth, ruleHeight);
      
      // Rule header
      ctx.fillStyle = isBlocked ? '#22c55e' : '#9ca3af';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('FIREWALL RULE', ruleX + 5, ruleY + 12);
      
      // Rule details
      ctx.fillStyle = '#fff';
      ctx.font = '10px monospace';
      ctx.fillText('Status: ' + (isBlocked ? 'ACTIVE' : 'DISABLED'), ruleX + 5, ruleY + 28);
      ctx.fillText('Action: ' + (isBlocked ? 'DROP' : 'ACCEPT'), ruleX + 5, ruleY + 40);
      ctx.fillText('Source: 192.168.1.50', ruleX + 5, ruleY + 52);
      
      ctx.fillStyle = isBlocked ? '#22c55e' : '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(isBlocked ? '✓ BLOCKED' : '○ ALLOWING', ruleX + 5, ruleY + 68);
      
      // Arrow between packet and rule (blocked or flowing)
      const arrowStartX = packetX + packetBoxWidth;
      const arrowEndX = ruleX;
      const arrowY = packetY + packetBoxHeight / 2;
      
      ctx.strokeStyle = isBlocked ? '#ef4444' : '#f59e0b';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(arrowStartX, arrowY);
      ctx.lineTo(arrowEndX, arrowY);
      ctx.stroke();
      ctx.setLineDash([]);
      
      // Arrow head
      if (!isBlocked) {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(arrowEndX - 8, arrowY - 5);
        ctx.lineTo(arrowEndX, arrowY);
        ctx.lineTo(arrowEndX - 8, arrowY + 5);
        ctx.fill();
      } else {
        // X mark for blocked
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        const midX = (arrowStartX + arrowEndX) / 2;
        ctx.beginPath();
        ctx.moveTo(midX - 8, arrowY - 8);
        ctx.lineTo(midX + 8, arrowY + 8);
        ctx.moveTo(midX + 8, arrowY - 8);
        ctx.lineTo(midX - 8, arrowY + 8);
        ctx.stroke();
      }
      
      // Bottom status text
      ctx.textAlign = 'center';
      ctx.fillStyle = isBlocked ? '#22c55e' : '#ef4444';
      ctx.font = '11px monospace';
      ctx.fillText(
        isBlocked 
          ? 'FIREWALL_STATUS = TRUE → All packets from 192.168.1.50 dropped' 
          : 'FIREWALL_STATUS = FALSE → C&C server maintains connection',
        400,
        fwY + fwBoxHeight + 20
      );
      ctx.textAlign = 'left';
    }

    // 13. XOR Cipher Visualization (Level 12)
    if (gameState.level === 12) {
      const cryptoX = 200, cryptoY = 50;
      const xorKey = gameState.score; // XOR_KEY
      const isDecrypted = xorKey === 0;
      const encryptedValue = 720; // Exit portal X position (target)
      const decryptedValue = isDecrypted ? encryptedValue : (encryptedValue ^ xorKey);
      
      // Title
      ctx.fillStyle = isDecrypted ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        isDecrypted ? '[ CIPHER COLLAPSED - IDENTITY TRANSFORMATION ]' : '[ XOR ENCRYPTION ACTIVE - COORDINATES OBFUSCATED ]',
        500,
        cryptoY - 15
      );
      ctx.textAlign = 'left';
      
      // Main container
      const boxWidth = 450, boxHeight = 140;
      const boxX = 275, boxY = cryptoY;
      
      // Container with glow
      ctx.shadowBlur = 15;
      ctx.shadowColor = isDecrypted ? '#22c55e' : '#f59e0b';
      ctx.fillStyle = isDecrypted ? 'rgba(34, 197, 94, 0.1)' : 'rgba(245, 158, 11, 0.1)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = isDecrypted ? '#22c55e' : '#f59e0b';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      // Left panel: Encrypted State
      const leftPanelX = boxX + 10;
      const leftPanelY = boxY + 20;
      const panelWidth = 120;
      
      ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
      ctx.fillRect(leftPanelX, leftPanelY, panelWidth, 100);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1;
      ctx.strokeRect(leftPanelX, leftPanelY, panelWidth, 100);
      
      // Encrypted panel header
      ctx.fillStyle = '#fee2e2';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('CIPHERTEXT', leftPanelX + 5, leftPanelY + 12);
      
      // Encrypted data
      ctx.fillStyle = '#fff';
      ctx.font = '10px monospace';
      ctx.fillText('Exit_X (Encrypted):', leftPanelX + 5, leftPanelY + 28);
      ctx.fillStyle = isDecrypted ? '#94a3b8' : '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(`${encryptedValue}`, leftPanelX + 5, leftPanelY + 42);
      
      ctx.fillStyle = '#9ca3af';
      ctx.font = '10px monospace';
      ctx.fillText('Binary:', leftPanelX + 5, leftPanelY + 56);
      ctx.fillStyle = isDecrypted ? '#94a3b8' : '#fff';
      ctx.font = '10px monospace';
      ctx.fillText(encryptedValue.toString(2).padStart(10, '0'), leftPanelX + 5, leftPanelY + 66);
      
      ctx.fillStyle = '#9ca3af';
      ctx.font = '10px monospace';
      ctx.fillText('Hex:', leftPanelX + 5, leftPanelY + 78);
      ctx.fillStyle = isDecrypted ? '#94a3b8' : '#fff';
      ctx.font = '10px monospace';
      ctx.fillText('0x' + encryptedValue.toString(16).toUpperCase().padStart(4, '0'), leftPanelX + 5, leftPanelY + 88);
      
      ctx.fillStyle = isDecrypted ? '#94a3b8' : '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(isDecrypted ? '(EXPOSED)' : '(PROTECTED)', leftPanelX + 5, leftPanelY + 102);
      
      // Center: XOR operation
      const centerX = leftPanelX + panelWidth + 20;
      const centerY = leftPanelY + 30;
      
      ctx.fillStyle = isDecrypted ? '#22c55e' : '#f59e0b';
      ctx.font = 'bold 14px monospace';
      ctx.fillText('⊕', centerX, centerY);
      
      // XOR key display
      ctx.fillStyle = '#9ca3af';
      ctx.font = '10px monospace';
      ctx.fillText('XOR_KEY:', centerX - 10, centerY + 20);
      ctx.fillStyle = isDecrypted ? '#22c55e' : '#f59e0b';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(`0x${xorKey.toString(16).toUpperCase().padStart(2, '0')}`, centerX - 10, centerY + 32);
      
      ctx.fillStyle = '#9ca3af';
      ctx.font = '10px monospace';
      ctx.fillText(`(${xorKey} dec)`, centerX - 10, centerY + 44);
      
      // Status indicator
      ctx.fillStyle = isDecrypted ? '#22c55e' : '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(isDecrypted ? '✓ NULL' : '○ ACTIVE', centerX - 10, centerY + 58);
      
      // Right panel: Decrypted Result
      const rightPanelX = centerX + 45;
      const rightPanelY = leftPanelY;
      
      ctx.fillStyle = isDecrypted ? 'rgba(34, 197, 94, 0.3)' : 'rgba(113, 113, 122, 0.2)';
      ctx.fillRect(rightPanelX, rightPanelY, panelWidth, 100);
      ctx.strokeStyle = isDecrypted ? '#22c55e' : '#71717a';
      ctx.lineWidth = 1;
      ctx.strokeRect(rightPanelX, rightPanelY, panelWidth, 100);
      
      // Decrypted panel header
      ctx.fillStyle = isDecrypted ? '#22c55e' : '#9ca3af';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('PLAINTEXT', rightPanelX + 5, rightPanelY + 12);
      
      // Decrypted data
      ctx.fillStyle = '#fff';
      ctx.font = '10px monospace';
      ctx.fillText('Exit_X (Decrypted):', rightPanelX + 5, rightPanelY + 28);
      ctx.fillStyle = isDecrypted ? '#22c55e' : '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(isDecrypted ? `${encryptedValue}` : '???', rightPanelX + 5, rightPanelY + 42);
      
      if (isDecrypted) {
        ctx.fillStyle = '#9ca3af';
        ctx.font = '10px monospace';
        ctx.fillText('Binary:', rightPanelX + 5, rightPanelY + 56);
        ctx.fillStyle = '#22c55e';
        ctx.font = '10px monospace';
        ctx.fillText(encryptedValue.toString(2).padStart(10, '0'), rightPanelX + 5, rightPanelY + 66);
        
        ctx.fillStyle = '#9ca3af';
        ctx.font = '10px monospace';
        ctx.fillText('Hex:', rightPanelX + 5, rightPanelY + 78);
        ctx.fillStyle = '#22c55e';
        ctx.font = '10px monospace';
        ctx.fillText('0x' + encryptedValue.toString(16).toUpperCase().padStart(4, '0'), rightPanelX + 5, rightPanelY + 88);
      } else {
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText('Binary: ??????????', rightPanelX + 5, rightPanelY + 66);
        ctx.fillText('Hex: 0x????', rightPanelX + 5, rightPanelY + 88);
      }
      
      ctx.fillStyle = isDecrypted ? '#22c55e' : '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(isDecrypted ? '✓ REVEALED' : '(ENCRYPTED)', rightPanelX + 5, rightPanelY + 102);
      
      // Bottom formula display
      ctx.textAlign = 'center';
      ctx.fillStyle = isDecrypted ? '#22c55e' : '#f59e0b';
      ctx.font = '10px monospace';
      ctx.fillText(
        isDecrypted 
          ? `${encryptedValue} ⊕ 0x00 = ${encryptedValue} → XOR Identity: A ⊕ 0 = A` 
          : `${encryptedValue} ⊕ 0x${xorKey.toString(16).toUpperCase()} = ${decryptedValue} → Coordinates obfuscated`,
        500,
        boxY + boxHeight + 18
      );
      ctx.textAlign = 'left';
    }

    // 14. Mutex/Deadlock Visualization (Level 13)
    if (gameState.level === 13) {
      const mutexX = 250, mutexY = 50;
      const isLocked = gameState.mutexLocked === true;
      
      // Title
      ctx.fillStyle = isLocked ? '#ef4444' : '#22c55e';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        isLocked ? '[ DEADLOCK DETECTED - THREAD BLOCKED ]' : '[ MUTEX RELEASED - THREAD GRANTED ACCESS ]',
        500,
        mutexY - 15
      );
      ctx.textAlign = 'left';
      
      // Main container
      const boxWidth = 480, boxHeight = 140;
      const boxX = 260, boxY = mutexY;
      
      // Container with glow
      ctx.shadowBlur = 15;
      ctx.shadowColor = isLocked ? '#ef4444' : '#22c55e';
      ctx.fillStyle = isLocked ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = isLocked ? '#ef4444' : '#22c55e';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      // Left: Thread_ID_0x7F (Agent - Holder)
      const thread1X = boxX + 15;
      const thread1Y = boxY + 20;
      const threadWidth = 135;
      
      ctx.fillStyle = 'rgba(239, 68, 68, 0.3)';
      ctx.fillRect(thread1X, thread1Y, threadWidth, 100);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1;
      ctx.strokeRect(thread1X, thread1Y, threadWidth, 100);
      
      ctx.fillStyle = '#fee2e2';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('Thread_ID_0x7F', thread1X + 5, thread1Y + 12);
      
      ctx.fillStyle = '#fff';
      ctx.font = '10px monospace';
      ctx.fillText('Agent_Sentinel', thread1X + 5, thread1Y + 24);
      ctx.fillText('Status:', thread1X + 5, thread1Y + 38);
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(isLocked ? 'RUNNING' : 'TERMINATED', thread1X + 5, thread1Y + 48);
      
      ctx.fillStyle = '#9ca3af';
      ctx.font = '10px monospace';
      ctx.fillText('Holds:', thread1X + 5, thread1Y + 62);
      ctx.fillStyle = isLocked ? '#ef4444' : '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('SYS_MUTEX_0', thread1X + 5, thread1Y + 72);
      
      ctx.fillStyle = '#9ca3af';
      ctx.font = '10px monospace';
      ctx.fillText('while(true) {}', thread1X + 5, thread1Y + 86);
      ctx.fillStyle = isLocked ? '#ef4444' : '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(isLocked ? '∞ DEADLOCK' : '✓ RESOLVED', thread1X + 5, thread1Y + 96);
      
      // Center: Mutex representation
      const mutexCenterX = thread1X + threadWidth + 35;
      const mutexCenterY = thread1Y + 40;
      
      // Lock icon
      if (isLocked) {
        ctx.strokeStyle = '#ef4444';
        ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(mutexCenterX, mutexCenterY - 8, 8, Math.PI, 0, false);
        ctx.stroke();
        ctx.fillRect(mutexCenterX - 12, mutexCenterY - 8, 24, 18);
        ctx.strokeRect(mutexCenterX - 12, mutexCenterY - 8, 24, 18);
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(mutexCenterX, mutexCenterY + 2, 3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = '#22c55e';
        ctx.fillStyle = 'rgba(34, 197, 94, 0.2)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(mutexCenterX + 5, mutexCenterY - 8, 8, Math.PI, 0, false);
        ctx.stroke();
        ctx.fillRect(mutexCenterX - 7, mutexCenterY - 8, 24, 18);
        ctx.strokeRect(mutexCenterX - 7, mutexCenterY - 8, 24, 18);
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(mutexCenterX + 5, mutexCenterY + 2, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Open shackle
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(mutexCenterX - 8, mutexCenterY - 8, 6, Math.PI, 0, false);
        ctx.stroke();
      }
      
      // Mutex label
      ctx.fillStyle = isLocked ? '#ef4444' : '#22c55e';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('SYS_MUTEX_0', mutexCenterX, mutexCenterY + 28);
      ctx.fillStyle = '#9ca3af';
      ctx.font = '10px monospace';
      ctx.fillText(isLocked ? 'LOCKED' : 'AVAILABLE', mutexCenterX, mutexCenterY + 38);
      ctx.textAlign = 'left';
      
      // Right: Thread_ID_0x01 (Player - Waiting)
      const thread2X = mutexCenterX + 50;
      const thread2Y = thread1Y;
      
      ctx.fillStyle = isLocked ? 'rgba(245, 158, 11, 0.2)' : 'rgba(34, 197, 94, 0.3)';
      ctx.fillRect(thread2X, thread2Y, threadWidth, 100);
      ctx.strokeStyle = isLocked ? '#f59e0b' : '#22c55e';
      ctx.lineWidth = 1;
      ctx.strokeRect(thread2X, thread2Y, threadWidth, 100);
      
      ctx.fillStyle = isLocked ? '#fef3c7' : '#dcfce7';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('Thread_ID_0x01', thread2X + 5, thread2Y + 12);
      
      ctx.fillStyle = '#fff';
      ctx.font = '10px monospace';
      ctx.fillText('Player', thread2X + 5, thread2Y + 24);
      ctx.fillText('Status:', thread2X + 5, thread2Y + 38);
      ctx.fillStyle = isLocked ? '#f59e0b' : '#22c55e';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(isLocked ? 'BLOCKED' : 'RUNNING', thread2X + 5, thread2Y + 48);
      
      ctx.fillStyle = '#9ca3af';
      ctx.font = '10px monospace';
      ctx.fillText('Waiting for:', thread2X + 5, thread2Y + 62);
      ctx.fillStyle = isLocked ? '#f59e0b' : '#22c55e';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(isLocked ? 'SYS_MUTEX_0' : 'N/A', thread2X + 5, thread2Y + 72);
      
      ctx.fillStyle = '#9ca3af';
      ctx.font = '10px monospace';
      ctx.fillText('acquire_mutex()', thread2X + 5, thread2Y + 86);
      ctx.fillStyle = isLocked ? '#f59e0b' : '#22c55e';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(isLocked ? '⏳ WAITING' : '✓ ACQUIRED', thread2X + 5, thread2Y + 96);
      
      // Bottom status
      ctx.textAlign = 'center';
      ctx.fillStyle = isLocked ? '#ef4444' : '#22c55e';
      ctx.font = '10px monospace';
      ctx.fillText(
        isLocked 
          ? 'SYS_MUTEX_0 = TRUE → Agent holds lock, Player blocked indefinitely' 
          : 'SYS_MUTEX_0 = FALSE → Lock released, Player granted access',
        500,
        boxY + boxHeight + 18
      );
      ctx.textAlign = 'left';
    }

    // 15. Multi-Stage Integrity Validation Visualization (Level 14)
    if (gameState.level === 14) {
      const intX = 150, intY = 50;
      const health = gameState.health;
      const integrityHash = gameState.score;
      const validationSum = gameState.sortValue1;
      const guardianKey = gameState.sortValue2;
      
      // Calculate expected values
      const expectedHash = health ^ 0x5A; // XOR transformation
      const expectedSum = health + integrityHash;
      const expectedKey = health * 3;
      
      // Check each stage
      const healthValid = health === 100;
      const hashValid = integrityHash === expectedHash;
      const sumValid = validationSum === expectedSum;
      const keyValid = guardianKey === expectedKey;
      const allValid = healthValid && hashValid && sumValid && keyValid;
      
      // Title
      ctx.fillStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allValid ? '[ INTEGRITY VALIDATED - ALL CHECKSUMS MATCH ]' : '[ INTEGRITY VIOLATION - CHECKSUM MISMATCH DETECTED ]',
        400,
        intY - 15
      );
      ctx.textAlign = 'left';
      
      // Main container
      const boxWidth = 500, boxHeight = 160;
      const boxX = intX, boxY = intY;
      
      // Container with glow
      ctx.shadowBlur = 15;
      ctx.shadowColor = allValid ? '#22c55e' : '#ef4444';
      ctx.fillStyle = allValid ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      // Four validation stages arranged vertically
      const stageHeight = 32;
      const stageGap = 5;
      const stageX = boxX + 15;
      let stageY = boxY + 15;
      
      // Stage 1: HEALTH_VAL
      const s1Color = healthValid ? '#22c55e' : '#ef4444';
      ctx.fillStyle = healthValid ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)';
      ctx.fillRect(stageX, stageY, 470, stageHeight);
      ctx.strokeStyle = s1Color;
      ctx.lineWidth = 1;
      ctx.strokeRect(stageX, stageY, 470, stageHeight);
      
      ctx.fillStyle = '#9ca3af';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('STAGE 1: BASE VALUE', stageX + 5, stageY + 10);
      ctx.fillStyle = s1Color;
      ctx.font = 'bold 11px monospace';
      ctx.fillText(`HEALTH_VAL = ${health}`, stageX + 5, stageY + 23);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '10px monospace';
      ctx.fillText(healthValid ? '✓ base locked' : '✗ base value mismatch', stageX + 150, stageY + 23);
      
      stageY += stageHeight + stageGap;
      
      // Stage 2: INTEGRITY_HASH
      const s2Color = hashValid ? '#22c55e' : '#ef4444';
      ctx.fillStyle = hashValid ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)';
      ctx.fillRect(stageX, stageY, 470, stageHeight);
      ctx.strokeStyle = s2Color;
      ctx.strokeRect(stageX, stageY, 470, stageHeight);
      
      ctx.fillStyle = '#9ca3af';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('STAGE 2: XOR TRANSFORMATION', stageX + 5, stageY + 10);
      ctx.fillStyle = s2Color;
      ctx.font = 'bold 11px monospace';
      ctx.fillText(`INTEGRITY_HASH = ${integrityHash}`, stageX + 5, stageY + 23);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '10px monospace';
      ctx.fillText(`${hashValid ? '✓' : '✗'} Rule: HEALTH ⊕ 0x5A`, stageX + 190, stageY + 23);
      
      stageY += stageHeight + stageGap;
      
      // Stage 3: VALIDATION_SUM
      const s3Color = sumValid ? '#22c55e' : '#ef4444';
      ctx.fillStyle = sumValid ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)';
      ctx.fillRect(stageX, stageY, 470, stageHeight);
      ctx.strokeStyle = s3Color;
      ctx.strokeRect(stageX, stageY, 470, stageHeight);
      
      ctx.fillStyle = '#9ca3af';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('STAGE 3: CUMULATIVE CHECK', stageX + 5, stageY + 10);
      ctx.fillStyle = s3Color;
      ctx.font = 'bold 11px monospace';
      ctx.fillText(`VALIDATION_SUM = ${validationSum}`, stageX + 5, stageY + 23);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '10px monospace';
      ctx.fillText(`${sumValid ? '✓' : '✗'} Rule: HEALTH + HASH`, stageX + 190, stageY + 23);
      
      stageY += stageHeight + stageGap;
      
      // Stage 4: GUARDIAN_KEY
      const s4Color = keyValid ? '#22c55e' : '#ef4444';
      ctx.fillStyle = keyValid ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)';
      ctx.fillRect(stageX, stageY, 470, stageHeight);
      ctx.strokeStyle = s4Color;
      ctx.strokeRect(stageX, stageY, 470, stageHeight);
      
      ctx.fillStyle = '#9ca3af';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('STAGE 4: MASTER KEY', stageX + 5, stageY + 10);
      ctx.fillStyle = s4Color;
      ctx.font = 'bold 11px monospace';
      ctx.fillText(`GUARDIAN_KEY = ${guardianKey}`, stageX + 5, stageY + 23);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '10px monospace';
      ctx.fillText(`${keyValid ? '✓' : '✗'} Rule: HEALTH × 3`, stageX + 190, stageY + 23);
      
      // Bottom status
      ctx.textAlign = 'center';
      ctx.fillStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.font = '10px monospace';
      const statusText = allValid 
        ? 'All validation stages passed → Integrity warden satisfied → Exit unlocked'
        : 'Checksum mismatch detected → Anti-tamper triggered → System lockout active';
      ctx.fillText(statusText, 400, boxY + boxHeight + 18);
      ctx.textAlign = 'left';
    }

    // 16. Navigation Graph Pathfinding Visualization (Level 15)
    if (gameState.level === 15) {
      const graphX = 100, graphY = 40;
      const node1 = gameState.sortValue1; // PATH_NODE_1 (should be 100)
      const node2 = gameState.sortValue2; // PATH_NODE_2 (should be 200)
      const node3 = gameState.sortValue3; // PATH_NODE_3 (should be 300)
      
      const node1Valid = node1 === 100;
      const node2Valid = node2 === 200;
      const node3Valid = node3 === 300;
      const allValid = node1Valid && node2Valid && node3Valid;
      
      // Title
      ctx.fillStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allValid ? '[ NAVIGATION PATH VALIDATED - ALL NODES CONNECTED ]' : '[ PATH CORRUPTED - WAYPOINT CONNECTIONS BROKEN ]',
        400,
        graphY - 10
      );
      ctx.textAlign = 'left';
      
      // Graph container
      const boxWidth = 600, boxHeight = 180;
      const boxX = graphX, boxY = graphY;
      
      ctx.shadowBlur = 15;
      ctx.shadowColor = allValid ? '#22c55e' : '#ef4444';
      ctx.fillStyle = allValid ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.08)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      // Node positions (horizontal flow: START -> A -> B -> EXIT)
      const nodeRadius = 28;
      const nodeY = boxY + boxHeight / 2;
      const startX = boxX + 60;
      const nodeAX = boxX + 180;
      const nodeBX = boxX + 320;
      const exitX = boxX + 480;
      
      // Draw connections (edges) first
      const drawEdge = (x1: number, y1: number, x2: number, y2: number, valid: boolean) => {
        ctx.strokeStyle = valid ? '#22c55e' : '#ef4444';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        
        // Arrow head
        const angle = Math.atan2(y2 - y1, x2 - x1);
        const arrowSize = 8;
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - arrowSize * Math.cos(angle - Math.PI / 6), y2 - arrowSize * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(x2 - arrowSize * Math.cos(angle + Math.PI / 6), y2 - arrowSize * Math.sin(angle + Math.PI / 6));
        ctx.closePath();
        ctx.fillStyle = valid ? '#22c55e' : '#ef4444';
        ctx.fill();
      };
      
      // Edge 1: START -> WAYPOINT_A
      drawEdge(startX + nodeRadius, nodeY, nodeAX - nodeRadius, nodeY, node1Valid);
      
      // Edge 2: WAYPOINT_A -> WAYPOINT_B
      drawEdge(nodeAX + nodeRadius, nodeY, nodeBX - nodeRadius, nodeY, node2Valid);
      
      // Edge 3: WAYPOINT_B -> EXIT
      drawEdge(nodeBX + nodeRadius, nodeY, exitX - nodeRadius, nodeY, node3Valid);
      
      // Draw nodes (circles)
      const drawNode = (x: number, y: number, label: string, id: string, isValid: boolean, isStatic = false) => {
        ctx.fillStyle = isStatic ? 'rgba(100, 116, 139, 0.3)' : (isValid ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)');
        ctx.beginPath();
        ctx.arc(x, y, nodeRadius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = isStatic ? '#64748b' : (isValid ? '#22c55e' : '#ef4444');
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.fillStyle = isStatic ? '#94a3b8' : (isValid ? '#22c55e' : '#ef4444');
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(label, x, y - 4);
        ctx.font = '10px monospace';
        ctx.fillText(id, x, y + 8);
      };
      
      drawNode(startX, nodeY, 'START', 'SPAWN', true, true);
      drawNode(nodeAX, nodeY, 'WAYPOINT_A', 'ID:100', node1Valid);
      drawNode(nodeBX, nodeY, 'WAYPOINT_B', 'ID:200', node2Valid);
      drawNode(exitX, nodeY, 'EXIT', 'ID:300', node3Valid);
      
      // Connection status below nodes
      ctx.textAlign = 'center';
      const statusY = nodeY + nodeRadius + 35;
      
      ctx.fillStyle = node1Valid ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(`PATH_NODE_1 = ${node1}`, (startX + nodeAX) / 2, statusY);
      ctx.font = '10px monospace';
      ctx.fillStyle = '#9ca3af';
      ctx.fillText(node1Valid ? '✓ Connected' : '✗ Disconnected', (startX + nodeAX) / 2, statusY + 12);
      
      ctx.fillStyle = node2Valid ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(`PATH_NODE_2 = ${node2}`, (nodeAX + nodeBX) / 2, statusY);
      ctx.font = '10px monospace';
      ctx.fillStyle = '#9ca3af';
      ctx.fillText(node2Valid ? '✓ Connected' : '✗ Disconnected', (nodeAX + nodeBX) / 2, statusY + 12);
      
      ctx.fillStyle = node3Valid ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(`PATH_NODE_3 = ${node3}`, (nodeBX + exitX) / 2, statusY);
      ctx.font = '10px monospace';
      ctx.fillStyle = '#9ca3af';
      ctx.fillText(node3Valid ? '✓ Connected' : '✗ Disconnected', (nodeBX + exitX) / 2, statusY + 12);
      
      // Bottom status
      ctx.textAlign = 'center';
      ctx.fillStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.font = '10px monospace';
      const pathStatus = allValid
        ? 'All waypoints connected → Navigation graph complete → AI pathfinding enabled'
        : 'Missing connections → Graph traversal impossible → Pathfinding failure';
      ctx.fillText(pathStatus, boxX + boxWidth / 2, boxY + boxHeight + 18);
      ctx.textAlign = 'left';
    }

    // 17. Assembly Opcode Patching Visualization (Level 16)
    if (gameState.level === 16) {
      const asmX = 120, asmY = 40;
      const opcode1 = gameState.health;  // Should be 0x90 (NOP)
      const opcode2 = gameState.ammo;    // Should be 0x90 (NOP)
      const opcode3 = gameState.score;   // Should be 0x90 (NOP)
      
      const op1Patched = opcode1 === 0x90;
      const op2Patched = opcode2 === 0x90;
      const op3Patched = opcode3 === 0x90;
      const allPatched = op1Patched && op2Patched && op3Patched;
      
      // Title
      ctx.fillStyle = allPatched ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allPatched ? '[ ALL OPCODES PATCHED - CONTROL FLOW HIJACKED ]' : '[ VALIDATION ACTIVE - CONDITIONAL JUMPS DETECTED ]',
        400,
        asmY - 10
      );
      ctx.textAlign = 'left';
      
      // Disassembly container
      const boxWidth = 560, boxHeight = 200;
      const boxX = asmX, boxY = asmY;
      
      ctx.shadowBlur = 15;
      ctx.shadowColor = allPatched ? '#22c55e' : '#ef4444';
      ctx.fillStyle = allPatched ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.08)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = allPatched ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      // Header
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 20);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('DISASSEMBLY VIEW - LICENSE_VALIDATION_ROUTINE', boxX + 8, boxY + 13);
      
      // Three instruction blocks
      const instrHeight = 50;
      const instrGap = 8;
      let instrY = boxY + 28;
      
      const drawInstruction = (y: number, addr: string, opcode: number, mnemonic: string, target: string, patched: boolean) => {
        const color = patched ? '#22c55e' : '#ef4444';
        const bgColor = patched ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)';
        
        ctx.fillStyle = bgColor;
        ctx.fillRect(boxX + 10, y, boxWidth - 20, instrHeight);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.strokeRect(boxX + 10, y, boxWidth - 20, instrHeight);
        
        // Address
        ctx.fillStyle = '#64748b';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(addr, boxX + 18, y + 12);
        
        // Opcode bytes (hex)
        ctx.fillStyle = color;
        ctx.font = 'bold 10px monospace';
        const opcodeHex = `0x${opcode.toString(16).toUpperCase().padStart(2, '0')}`;
        ctx.fillText(opcodeHex, boxX + 18, y + 28);
        
        // Mnemonic (instruction name)
        ctx.fillStyle = patched ? '#22c55e' : '#f59e0b';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(mnemonic, boxX + 85, y + 28);
        
        // Target/operand
        ctx.fillStyle = '#9ca3af';
        ctx.font = '11px monospace';
        ctx.fillText(target, boxX + 135, y + 28);
        
        // Status indicator
        ctx.fillStyle = patched ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        const status = patched ? '✓ PATCHED (NOP)' : '✗ ACTIVE JUMP';
        ctx.fillText(status, boxX + 380, y + 28);
        
        // Explanation
        ctx.fillStyle = '#6b7280';
        ctx.font = '10px monospace';
        const explanation = patched 
          ? 'CPU executes through - no branch taken'
          : 'CPU branches to ACCESS_DENIED handler';
        ctx.fillText(explanation, boxX + 18, y + 42);
      };
      
      // Instruction 1: OPCODE_1
      const op1Mnemonic = op1Patched ? 'NOP' : 'JZ';
      const op1Target = op1Patched ? '(no operation)' : 'loc_ACCESS_DENIED_1';
      drawInstruction(instrY, '0x0040_0600', opcode1, op1Mnemonic, op1Target, op1Patched);
      instrY += instrHeight + instrGap;
      
      // Instruction 2: OPCODE_2
      const op2Mnemonic = op2Patched ? 'NOP' : 'JNZ';
      const op2Target = op2Patched ? '(no operation)' : 'loc_ACCESS_DENIED_2';
      drawInstruction(instrY, '0x0040_0604', opcode2, op2Mnemonic, op2Target, op2Patched);
      instrY += instrHeight + instrGap;
      
      // Instruction 3: OPCODE_3
      const op3Mnemonic = op3Patched ? 'NOP' : 'JMP';
      const op3Target = op3Patched ? '(no operation)' : 'loc_ACCESS_DENIED_3';
      drawInstruction(instrY, '0x0040_0608', opcode3, op3Mnemonic, op3Target, op3Patched);
      
      // Bottom status
      ctx.textAlign = 'center';
      ctx.fillStyle = allPatched ? '#22c55e' : '#ef4444';
      ctx.font = '10px monospace';
      const flowStatus = allPatched
        ? 'All jumps neutralized → Linear execution flow → Validation bypassed'
        : 'Conditional jumps active → Execution branches to denial → Access blocked';
      ctx.fillText(flowStatus, boxX + boxWidth / 2, boxY + boxHeight + 18);
      ctx.textAlign = 'left';
    }

    // 18. Function Hooking Configuration Table Visualization (Level 17)
    if (gameState.level === 17) {
      const hookX = 100, hookY = 30;
      
      // Hook configurations
      const hook1Target = gameState.sortValue1;
      const hook1Payload = gameState.health;
      const hook1Enabled = gameState.multiStageStatus[0];
      
      const hook2Target = gameState.sortValue2;
      const hook2Payload = gameState.ammo;
      const hook2Enabled = gameState.multiStageStatus[1];
      
      const hook3Target = gameState.sortValue3;
      const hook3Payload = gameState.score;
      const hook3Enabled = gameState.multiStageStatus[2];
      
      // Validation
      const hook1Valid = hook1Target === 0x1000 && hook1Payload === 1 && hook1Enabled;
      const hook2Valid = hook2Target === 0x2000 && hook2Payload === 1 && hook2Enabled;
      const hook3Valid = hook3Target === 0x3000 && hook3Payload === 1 && hook3Enabled;
      const allHooksValid = hook1Valid && hook2Valid && hook3Valid;
      
      // Title
      ctx.fillStyle = allHooksValid ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allHooksValid ? '[ ALL HOOKS INSTALLED - FUNCTIONS INTERCEPTED ]' : '[ HOOK ENGINE INACTIVE - VALIDATION RUNNING ]',
        400,
        hookY - 5
      );
      ctx.textAlign = 'left';
      
      // Hook table container
      const boxWidth = 600, boxHeight = 210;
      const boxX = hookX, boxY = hookY;
      
      ctx.shadowBlur = 15;
      ctx.shadowColor = allHooksValid ? '#22c55e' : '#ef4444';
      ctx.fillStyle = allHooksValid ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.08)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = allHooksValid ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      // Table header
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 22);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('DETOURS HOOK ENGINE - CONFIGURATION TABLE', boxX + 8, boxY + 14);
      
      // Column headers
      const headerY = boxY + 38;
      ctx.fillStyle = '#334155';
      ctx.fillRect(boxX + 5, headerY - 12, boxWidth - 10, 16);
      
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('HOOK ID', boxX + 15, headerY);
      ctx.fillText('FUNCTION', boxX + 95, headerY);
      ctx.fillText('TARGET ADDR', boxX + 230, headerY);
      ctx.fillText('PAYLOAD', boxX + 340, headerY);
      ctx.fillText('STATUS', boxX + 460, headerY);
      
      // Draw hook row
      const drawHookRow = (y: number, hookId: string, funcName: string, target: number, payload: number, enabled: boolean, valid: boolean) => {
        const rowColor = valid ? '#22c55e' : '#ef4444';
        const rowBg = valid ? 'rgba(34, 197, 94, 0.12)' : 'rgba(239, 68, 68, 0.12)';
        
        const targetValid = (hookId === '1' && target === 0x1000) || (hookId === '2' && target === 0x2000) || (hookId === '3' && target === 0x3000);
        const payloadValid = payload === 1;
        
        ctx.fillStyle = rowBg;
        ctx.fillRect(boxX + 5, y, boxWidth - 10, 45);
        ctx.strokeStyle = rowColor;
        ctx.lineWidth = 1;
        ctx.strokeRect(boxX + 5, y, boxWidth - 10, 45);
        
        // Hook ID
        ctx.fillStyle = '#64748b';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`Hook ${hookId}`, boxX + 15, y + 16);
        
        // Function name + the target this function lives at in the table.
        const targetNeed = hookId === '1' ? 0x1000 : hookId === '2' ? 0x2000 : 0x3000;
        ctx.fillStyle = rowColor;
        ctx.font = 'bold 11px monospace';
        ctx.fillText(funcName, boxX + 95, y + 16);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText(`table target: 0x${targetNeed.toString(16).toUpperCase().padStart(4, '0')}`, boxX + 95, y + 28);
        
        // Target address
        const targetHex = `0x${target.toString(16).toUpperCase().padStart(4, '0')}`;
        ctx.fillStyle = targetValid ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(targetHex, boxX + 230, y + 16);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(targetValid ? '✓ Correct' : '✗ Target mismatch', boxX + 230, y + 28);
        
        // Payload (return value)
        ctx.fillStyle = payloadValid ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`${payload}`, boxX + 340, y + 16);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(payloadValid ? '✓ Returns TRUE' : '✗ Return value fails', boxX + 340, y + 28);
        
        // Status
        ctx.fillStyle = enabled ? '#22c55e' : '#f59e0b';
        ctx.font = 'bold 11px monospace';
        const status = enabled ? '⚡ ACTIVE' : '⏸ PENDING';
        ctx.fillText(status, boxX + 460, y + 16);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(enabled ? 'Intercepting calls' : 'Awaiting config', boxX + 460, y + 28);
        
        // Config check
        ctx.fillStyle = '#64748b';
        ctx.font = '10px monospace';
        const configStatus = valid ? '✓ Hook configured correctly' : '✗ Target or payload incorrect';
        ctx.fillText(configStatus, boxX + 15, y + 39);
      };
      
      // Three hook rows
      let rowY = headerY + 10;
      drawHookRow(rowY, '1', 'CheckLicense()', hook1Target, hook1Payload, hook1Enabled, hook1Valid);
      rowY += 50;
      drawHookRow(rowY, '2', 'VerifyHardware()', hook2Target, hook2Payload, hook2Enabled, hook2Valid);
      rowY += 50;
      drawHookRow(rowY, '3', 'ValidateCloud()', hook3Target, hook3Payload, hook3Enabled, hook3Valid);
      
      // Function table + bottom status
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(
        'FUNCTION TABLE: CheckLicense() 0x1000 | VerifyHardware() 0x2000 | ValidateCloud() 0x3000 — payload 1 returns TRUE',
        boxX + boxWidth / 2,
        boxY + boxHeight + 17
      );
      ctx.fillStyle = allHooksValid ? '#22c55e' : '#ef4444';
      ctx.font = '10px monospace';
      const hookStatus = allHooksValid
        ? 'All hooks active → Functions return spoofed values → DRM bypassed'
        : 'Hooks not configured → Validation functions executing normally → Access denied';
      ctx.fillText(hookStatus, boxX + boxWidth / 2, boxY + boxHeight + 32);
      ctx.textAlign = 'left';
    }

    // 19. Trampoline Code Injection Flow Visualization (Level 18)
    if (gameState.level === 18) {
      const tramX = 80, tramY = 25;
      
      const heapAlloc = gameState.sortValue1;
      const heapSize = gameState.sortValue2;
      const payloadInject = gameState.health;
      const detourJmp = gameState.ammo;
      const returnJmp = gameState.score;
      
      const heapValid = heapAlloc === 0x5000;
      const sizeValid = heapSize === 64;
      const payloadValid = payloadInject === 0xC3;
      const detourValid = detourJmp === 0xE9;
      const returnValid = returnJmp === 0xEB;
      const allValid = heapValid && sizeValid && payloadValid && detourValid && returnValid;
      
      // Title
      ctx.fillStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allValid ? '[ TRAMPOLINE CONFIGURED - CODE INJECTION READY ]' : '[ INJECTION INCOMPLETE - TRAMPOLINE NOT CONFIGURED ]',
        400,
        tramY - 2
      );
      ctx.textAlign = 'left';
      
      const boxWidth = 640, boxHeight = 245;
      const boxX = tramX, boxY = tramY;
      
      ctx.shadowBlur = 15;
      ctx.shadowColor = allValid ? '#22c55e' : '#ef4444';
      ctx.fillStyle = allValid ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.08)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      // Header
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 20);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('TRAMPOLINE INJECTION - EXECUTION FLOW ARCHITECTURE', boxX + 8, boxY + 13);
      
      // Execution flow visualization
      const flowY = boxY + 35;
      
      // Stage 1: Original Function
      const func1X = boxX + 30;
      const func1Y = flowY;
      const func1Color = detourValid ? '#22c55e' : '#64748b';
      
      ctx.fillStyle = detourValid ? 'rgba(34, 197, 94, 0.15)' : 'rgba(100, 116, 139, 0.15)';
      ctx.fillRect(func1X, func1Y, 110, 60);
      ctx.strokeStyle = func1Color;
      ctx.lineWidth = 2;
      ctx.strokeRect(func1X, func1Y, 110, 60);
      
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('ORIGINAL FUNCTION', func1X + 8, func1Y + 12);
      
      ctx.fillStyle = func1Color;
      ctx.font = 'bold 11px monospace';
      ctx.fillText('IsUserAdmin()', func1X + 8, func1Y + 26);
      ctx.font = '10px monospace';
      ctx.fillText('@ 0x1000', func1X + 8, func1Y + 38);
      
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px monospace';
      ctx.fillText(detourValid ? '✓ Detour installed' : '○ No detour', func1X + 8, func1Y + 52);
      
      // Arrow 1: Function -> Heap
      if (detourValid && heapValid) {
        const arrow1StartX = func1X + 110;
        const arrow1Y = func1Y + 30;
        const heapX = boxX + 240;
        
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 2]);
        ctx.beginPath();
        ctx.moveTo(arrow1StartX, arrow1Y);
        ctx.lineTo(heapX - 10, arrow1Y);
        ctx.stroke();
        ctx.setLineDash([]);
        
        // Arrow head
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.moveTo(heapX - 10, arrow1Y);
        ctx.lineTo(heapX - 18, arrow1Y - 4);
        ctx.lineTo(heapX - 18, arrow1Y + 4);
        ctx.closePath();
        ctx.fill();
        
        // Label
        ctx.fillStyle = '#22c55e';
        ctx.font = '10px monospace';
        ctx.fillText('NEAR JMP', arrow1StartX + 20, arrow1Y - 5);
      }
      
      // Stage 2: Heap Allocation
      const heapBoxX = boxX + 240;
      const heapBoxY = flowY;
      const heapColor = (heapValid && sizeValid) ? '#22c55e' : '#ef4444';
      
      ctx.fillStyle = (heapValid && sizeValid) ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)';
      ctx.fillRect(heapBoxX, heapBoxY, 130, 60);
      ctx.strokeStyle = heapColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(heapBoxX, heapBoxY, 130, 60);
      
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('HEAP ALLOCATION', heapBoxX + 8, heapBoxY + 12);
      
      ctx.fillStyle = heapColor;
      ctx.font = 'bold 11px monospace';
      const heapHex = `0x${heapAlloc.toString(16).toUpperCase().padStart(4, '0')}`;
      ctx.fillText(`Cave @ ${heapHex}`, heapBoxX + 8, heapBoxY + 26);
      ctx.font = '10px monospace';
      ctx.fillText(`Size: ${heapSize} bytes`, heapBoxX + 8, heapBoxY + 38);
      
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px monospace';
      const heapStatus = (heapValid && sizeValid) ? '✓ Allocated' : '✗ Not allocated';
      ctx.fillText(heapStatus, heapBoxX + 8, heapBoxY + 52);
      
      // Stage 3: Payload in Heap
      const payloadBoxX = heapBoxX;
      const payloadBoxY = heapBoxY + 70;
      const payloadColor = payloadValid ? '#22c55e' : '#ef4444';
      
      ctx.fillStyle = payloadValid ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)';
      ctx.fillRect(payloadBoxX, payloadBoxY, 130, 60);
      ctx.strokeStyle = payloadColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(payloadBoxX, payloadBoxY, 130, 60);
      
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('PAYLOAD SHELLCODE', payloadBoxX + 8, payloadBoxY + 12);
      
      ctx.fillStyle = payloadColor;
      ctx.font = 'bold 11px monospace';
      const payloadHex = `0x${payloadInject.toString(16).toUpperCase().padStart(2, '0')}`;
      ctx.fillText(`Opcode: ${payloadHex}`, payloadBoxX + 8, payloadBoxY + 26);
      ctx.font = '10px monospace';
      ctx.fillText('Set ADMIN_FLAG', payloadBoxX + 8, payloadBoxY + 38);
      
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px monospace';
      ctx.fillText(payloadValid ? '✓ Injected' : '✗ Not written', payloadBoxX + 8, payloadBoxY + 52);
      
      // Arrow 2: Heap -> Return
      if (returnValid && heapValid) {
        const arrow2StartX = heapBoxX + 130;
        const arrow2Y = payloadBoxY + 30;
        const returnX = boxX + 480;
        
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 2]);
        ctx.beginPath();
        ctx.moveTo(arrow2StartX, arrow2Y);
        ctx.lineTo(returnX - 10, arrow2Y);
        ctx.stroke();
        ctx.setLineDash([]);
        
        // Arrow head
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.moveTo(returnX - 10, arrow2Y);
        ctx.lineTo(returnX - 18, arrow2Y - 4);
        ctx.lineTo(returnX - 18, arrow2Y + 4);
        ctx.closePath();
        ctx.fill();
        
        // Label
        ctx.fillStyle = '#22c55e';
        ctx.font = '10px monospace';
        ctx.fillText('SHORT JMP', arrow2StartX + 20, arrow2Y - 5);
      }
      
      // Stage 4: Return Flow
      const returnBoxX = boxX + 480;
      const returnBoxY = flowY;
      const returnColor = returnValid ? '#22c55e' : '#ef4444';
      
      ctx.fillStyle = returnValid ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)';
      ctx.fillRect(returnBoxX, returnBoxY, 130, 60);
      ctx.strokeStyle = returnColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(returnBoxX, returnBoxY, 130, 60);
      
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('RETURN FLOW', returnBoxX + 8, returnBoxY + 12);
      
      ctx.fillStyle = returnColor;
      ctx.font = 'bold 11px monospace';
      const returnHex = `0x${returnJmp.toString(16).toUpperCase().padStart(2, '0')}`;
      ctx.fillText(`Return: ${returnHex}`, returnBoxX + 8, returnBoxY + 26);
      ctx.font = '10px monospace';
      ctx.fillText('Resume execution', returnBoxX + 8, returnBoxY + 38);
      
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px monospace';
      ctx.fillText(returnValid ? '✓ Configured' : '✗ Missing', returnBoxX + 8, returnBoxY + 52);
      
      // Configuration checklist at bottom
      const checkY = boxY + boxHeight - 70;
      ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
      ctx.fillRect(boxX + 10, checkY, boxWidth - 20, 60);
      ctx.strokeStyle = '#374151';
      ctx.lineWidth = 1;
      ctx.strokeRect(boxX + 10, checkY, boxWidth - 20, 60);
      
      ctx.fillStyle = '#9ca3af';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('INJECTION CHECKLIST', boxX + 20, checkY + 12);
      
      const checks = [
        { label: '1. Heap Allocated', valid: heapValid && sizeValid, value: heapValid && sizeValid ? 'CONFIGURED' : 'PENDING' },
        { label: '2. Payload Written', valid: payloadValid, value: payloadValid ? 'CONFIGURED' : 'PENDING' },
        { label: '3. Detour Created', valid: detourValid, value: detourValid ? 'CONFIGURED' : 'PENDING' },
        { label: '4. Return Set', valid: returnValid, value: returnValid ? 'CONFIGURED' : 'PENDING' }
      ];
      
      let checkX = boxX + 20;
      checks.forEach((check, i) => {
        ctx.fillStyle = check.valid ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(check.valid ? '✓' : '✗', checkX, checkY + 28);
        ctx.fillStyle = '#9ca3af';
        ctx.font = '10px monospace';
        ctx.fillText(check.label, checkX + 12, checkY + 28);
        ctx.fillStyle = check.valid ? '#22c55e' : '#94a3b8';
        ctx.fillText(check.value, checkX, checkY + 40);
        checkX += 155;
      });
      
      // Trampoline allocation/opcode reference table + bottom status
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 10px monospace';
      drawWrappedCenteredText(
        ctx,
        'TRAMPOLINE TABLE: HEAP_ALLOC 0x5000 (20480) | HEAP_SIZE 64 | PAYLOAD_INJECT 0xC3 (RET) | DETOUR_JMP 0xE9 (near JMP) | RETURN_JMP 0xEB (short JMP)',
        boxX + boxWidth / 2,
        boxY + boxHeight + 20,
        760,
        12
      );
      ctx.fillStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.font = '10px monospace';
      const tramStatus = allValid
        ? 'Trampoline ready → Execution detours to heap → Payload executes → Flow resumes → Privilege escalated'
        : 'Configuration incomplete → Missing heap/payload/detour/return → Injection will fail';
      ctx.fillText(tramStatus, boxX + boxWidth / 2, boxY + boxHeight + 32);
      ctx.textAlign = 'left';
    }

    // 20. Jump Table Dispatch Visualization (Level 19)
    if (gameState.level === 19) {
      const jumpX = 120, jumpY = 30;
      
      const case0Handler = gameState.health;
      const case1Handler = gameState.ammo;
      const case2Handler = gameState.score;
      const case3Handler = gameState.sortValue1;
      
      const case0Valid = case0Handler === 0x401000;
      const case1Valid = case1Handler === 0x401100;
      const case2Valid = case2Handler === 0x401200;
      const case3Valid = case3Handler === 0x401300;
      const allValid = case0Valid && case1Valid && case2Valid && case3Valid;
      
      // Title
      ctx.fillStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allValid ? '[ JUMP TABLE RECONSTRUCTED - DISPATCH READY ]' : '[ TABLE CORRUPTED - INVALID HANDLER POINTERS ]',
        400,
        jumpY - 2
      );
      ctx.textAlign = 'left';
      
      const boxWidth = 560, boxHeight = 280;
      const boxX = jumpX, boxY = jumpY;
      
      ctx.shadowBlur = 15;
      ctx.shadowColor = allValid ? '#22c55e' : '#ef4444';
      ctx.fillStyle = allValid ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.08)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      // Header
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 20);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('SWITCH-CASE JUMP TABLE - COMPILER-GENERATED DISPATCH ARRAY', boxX + 8, boxY + 13);
      
      // Jump table visualization
      const tableStartY = boxY + 40;
      const entryHeight = 55;
      
      const drawTableEntry = (y: number, caseNum: number, floorName: string, handler: number, valid: boolean) => {
        const entryColor = valid ? '#22c55e' : '#ef4444';
        const isCrash = handler === 0xDEADBEEF;
        
        // Entry box
        ctx.fillStyle = valid ? 'rgba(34, 197, 94, 0.12)' : 'rgba(239, 68, 68, 0.12)';
        ctx.fillRect(boxX + 15, y, boxWidth - 30, entryHeight);
        ctx.strokeStyle = entryColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(boxX + 15, y, boxWidth - 30, entryHeight);
        
        // Case number
        ctx.fillStyle = entryColor;
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`CASE ${caseNum}`, boxX + 25, y + 15);
        
        // Floor name
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText(`Floor: ${floorName}`, boxX + 25, y + 30);
        
        // Handler address
        ctx.fillStyle = entryColor;
        ctx.font = 'bold 11px monospace';
        const handlerHex = `0x${handler.toString(16).toUpperCase().padStart(8, '0')}`;
        ctx.fillText(`Handler: ${handlerHex}`, boxX + 160, y + 15);
        
        // Decimal equivalent
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(`(${handler} decimal)`, boxX + 160, y + 28);
        
        // Status
        ctx.fillStyle = valid ? '#22c55e' : (isCrash ? '#dc2626' : '#ef4444');
        ctx.font = 'bold 10px monospace';
        const status = valid ? '✓ VALID' : (isCrash ? '✗ CRASH ADDR' : '✗ INVALID');
        ctx.fillText(status, boxX + 380, y + 15);
        
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        const statusDesc = valid ? 'Points to valid code' : (isCrash ? '0xDEADBEEF = crash marker' : 'Wrong handler addr');
        ctx.fillText(statusDesc, boxX + 380, y + 28);
        
        // Arrow pointing to handler region
        if (valid) {
          const arrowStartX = boxX + boxWidth - 50;
          const arrowY = y + entryHeight / 2;
          const arrowEndX = boxX + boxWidth - 20;
          
          ctx.strokeStyle = '#22c55e';
          ctx.lineWidth = 2;
          ctx.setLineDash([3, 2]);
          ctx.beginPath();
          ctx.moveTo(arrowStartX, arrowY);
          ctx.lineTo(arrowEndX, arrowY);
          ctx.stroke();
          ctx.setLineDash([]);
          
          ctx.fillStyle = '#22c55e';
          ctx.beginPath();
          ctx.moveTo(arrowEndX, arrowY);
          ctx.lineTo(arrowEndX - 5, arrowY - 3);
          ctx.lineTo(arrowEndX - 5, arrowY + 3);
          ctx.closePath();
          ctx.fill();
        }
        
        // Entry validation indicator
        ctx.fillStyle = '#64748b';
        ctx.font = '10px monospace';
        const validMsg = valid ? '✓ Entry validated' : '✗ Needs repair';
        ctx.fillText(validMsg, boxX + 25, y + 45);
      };
      
      // Four table entries
      let entryY = tableStartY;
      drawTableEntry(entryY, 0, 'Lobby', case0Handler, case0Valid);
      entryY += entryHeight + 5;
      drawTableEntry(entryY, 1, 'Parking', case1Handler, case1Valid);
      entryY += entryHeight + 5;
      drawTableEntry(entryY, 2, 'Office', case2Handler, case2Valid);
      entryY += entryHeight + 5;
      drawTableEntry(entryY, 3, 'Roof', case3Handler, case3Valid);
      
      // Disassembly excerpt: the player-facing source for the four handler
      // addresses (QA/lore F-01: previously only Debrief/validator had them).
      const disX = boxX + boxWidth + 12;
      const disW = LOGICAL_W - disX - 6;
      if (disW >= 90) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.fillRect(disX, boxY, disW, boxHeight);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1;
        ctx.strokeRect(disX, boxY, disW, boxHeight);
        ctx.fillStyle = '#7dd3fc';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('.text DISASSEMBLY', disX + 5, boxY + 13);
        const lines = [
          'jump_table:',
          '  [0] -> lobby',
          '  [1] -> parking',
          '  [2] -> office',
          '  [3] -> roof',
          '',
          'lobby_handler:',
          '  0x00401000',
          'parking_handler:',
          '  0x00401100',
          'office_handler:',
          '  0x00401200',
          'roof_handler:',
          '  0x00401300',
        ];
        ctx.font = '10px monospace';
        let dy = boxY + 27;
        lines.forEach((line) => {
          ctx.fillStyle = line.includes('0x0040') ? '#fde68a' : '#cbd5e1';
          ctx.fillText(line, disX + 5, dy);
          dy += 11;
        });
      }

      // Bottom status
      ctx.textAlign = 'center';
      ctx.fillStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.font = '10px monospace';
      const jumpStatus = allValid
        ? 'All handlers valid → Switch executes normally → Indirect jumps resolve → Elevator operational'
        : 'Table corrupted → Invalid pointers detected → Dereferencing 0xDEADBEEF causes crash → Repair required';
      ctx.fillText(jumpStatus, boxX + boxWidth / 2, boxY + boxHeight + 18);
      ctx.textAlign = 'left';
    }

    // 21. Anti-Analysis Layers Visualization (Level 20)
    if (gameState.level === 20) {
      const antiX = 100, antiY = 25;
      
      const opaqueXor = gameState.health;
      const opaqueIdentity = gameState.ammo;
      const debuggerPresent = gameState.score;
      const timingDelta = gameState.sortValue1;
      
      const xorValid = opaqueXor === 1;
      const identityValid = opaqueIdentity === 1;
      const debuggerValid = debuggerPresent === 0;
      const timingValid = timingDelta <= 1000 && timingDelta > 0;
      const allValid = xorValid && identityValid && debuggerValid && timingValid;
      
      // Title
      ctx.fillStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allValid ? '[ ANTI-ANALYSIS DEFEATED - ALL LAYERS BYPASSED ]' : '[ PROTECTION ACTIVE - ANALYSIS DETECTION ENABLED ]',
        400,
        antiY - 2
      );
      ctx.textAlign = 'left';
      
      const boxWidth = 600, boxHeight = 290;
      const boxX = antiX, boxY = antiY;
      
      ctx.shadowBlur = 15;
      ctx.shadowColor = allValid ? '#22c55e' : '#ef4444';
      ctx.fillStyle = allValid ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.08)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      // Header
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 20);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('MULTI-LAYER ANTI-ANALYSIS PROTECTION STACK', boxX + 8, boxY + 13);
      
      // Layer visualization
      const layerStartY = boxY + 35;
      const layerHeight = 60;
      
      const drawLayer = (y: number, layerNum: number, name: string, technique: string, checkValue: number | string, valid: boolean, explanation: string) => {
        const layerColor = valid ? '#22c55e' : '#ef4444';
        
        // Layer box
        ctx.fillStyle = valid ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)';
        ctx.fillRect(boxX + 20, y, boxWidth - 40, layerHeight);
        ctx.strokeStyle = layerColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(boxX + 20, y, boxWidth - 40, layerHeight);
        
        // Layer number badge
        ctx.fillStyle = layerColor;
        ctx.fillRect(boxX + 20, y, 50, 20);
        ctx.fillStyle = '#000';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(`LAYER ${layerNum}`, boxX + 25, y + 13);
        
        // Layer name
        ctx.fillStyle = layerColor;
        ctx.font = 'bold 11px monospace';
        ctx.fillText(name, boxX + 80, y + 13);
        
        // Technique
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText(technique, boxX + 30, y + 32);
        
        // Current value
        ctx.fillStyle = layerColor;
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`Value: ${checkValue}`, boxX + 350, y + 13);
        
        // Status
        ctx.fillStyle = valid ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        const status = valid ? '✓ BYPASSED' : '✗ ACTIVE';
        ctx.fillText(status, boxX + 480, y + 13);
        
        // Explanation
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(explanation, boxX + 30, y + 46);
        
        // Status indicator bar
        if (valid) {
          ctx.fillStyle = '#22c55e';
          ctx.fillRect(boxX + 30, y + 52, boxWidth - 60, 3);
        } else {
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(boxX + 30, y + 52, boxWidth - 60, 3);
        }
      };
      
      // Four layers
      let layerY = layerStartY;
      drawLayer(
        layerY,
        1,
        'OPAQUE_XOR',
        'if (EAX ^ EAX != 0) fail();  // Always false - mathematical impossibility',
        opaqueXor,
        xorValid,
        'XOR identity: X ^ X = 0 always. Condition never true. Junk logic for CFG obfuscation.'
      );
      
      layerY += layerHeight + 5;
      drawLayer(
        layerY,
        2,
        'OPAQUE_IDENTITY',
        'if ((X * 2) / 2 != X) fail();  // Always false - identity property',
        opaqueIdentity,
        identityValid,
        'Multiply-divide identity: (X*2)/2 = X always. Another fake check confusing symbolic execution.'
      );
      
      layerY += layerHeight + 5;
      drawLayer(
        layerY,
        3,
        'DEBUGGER_CHECK',
        'IsDebuggerPresent() - Checks PEB.BeingDebugged flag',
        debuggerPresent === 0 ? '0 (Not detected)' : '1 (DETECTED)',
        debuggerValid,
        'Anti-debug: Reads PEB offset 0x2. Returns 1 if debugger attached. Spoof to 0.'
      );
      
      layerY += layerHeight + 5;
      drawLayer(
        layerY,
        4,
        'TIMING_CHECK',
        `RDTSC delta threshold check (must be <= 1000 cycles, > 0)`,
        `${timingDelta} cycles`,
        timingValid,
        'Anti-trace: RDTSC measures CPU cycles. Single-stepping adds delay. Detects debugger slowdown.'
      );
      
      // Bottom analysis hint
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('TIP: Open ExploitWorkshop > Debugger to analyze assembly and identify opaque predicates', boxX + boxWidth / 2, boxY + boxHeight + 12);
      
      ctx.fillStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.font = '10px monospace';
      const antiStatus = allValid
        ? 'All checks neutralized → Opaque predicates bypassed → Anti-debug defeated → Timing spoofed → Access granted'
        : 'Protection layers active → Analysis detected → Debugger presence flagged → Timing threshold exceeded → Access denied';
      ctx.fillText(antiStatus, boxX + boxWidth / 2, boxY + boxHeight + 24);
      ctx.textAlign = 'left';
    }

    // 22. XOR Key Reconstruction Visualization (Level 21)
    if (gameState.level === 21) {
      const xorX = 90, xorY = 30;
      
      const byte0 = gameState.health;
      const byte1 = gameState.ammo;
      const byte2 = gameState.score;
      const byte3 = gameState.sortValue1;
      
      const byte0Valid = byte0 === 0x52;
      const byte1Valid = byte1 === 0x4B;
      const byte2Valid = byte2 === 0x7E;
      const byte3Valid = byte3 === 0xAC;
      const allValid = byte0Valid && byte1Valid && byte2Valid && byte3Valid;
      
      // Title
      ctx.fillStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allValid ? '[ XOR KEY RECONSTRUCTED - ENCRYPTION BROKEN ]' : '[ KEY INCOMPLETE - C2 CHANNEL ENCRYPTED ]',
        400,
        xorY - 2
      );
      ctx.textAlign = 'left';
      
      const boxWidth = 620, boxHeight = 265;
      const boxX = xorX, boxY = xorY;
      
      ctx.shadowBlur = 15;
      ctx.shadowColor = allValid ? '#22c55e' : '#ef4444';
      ctx.fillStyle = allValid ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.08)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      // Header
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 20);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('XOR CONSTRAINT SOLVER - MULTI-BYTE KEY RECONSTRUCTION', boxX + 8, boxY + 13);
      
      // Key reconstruction visualization
      const constraintStartY = boxY + 35;
      const constraintHeight = 52;
      
      const drawConstraint = (y: number, byteNum: number, constraint: string, keyByte: number, valid: boolean, reminder: string) => {
        const constraintColor = valid ? '#22c55e' : '#ef4444';
        
        // Constraint box
        ctx.fillStyle = valid ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)';
        ctx.fillRect(boxX + 15, y, boxWidth - 30, constraintHeight);
        ctx.strokeStyle = constraintColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(boxX + 15, y, boxWidth - 30, constraintHeight);
        
        // Byte number badge
        ctx.fillStyle = constraintColor;
        ctx.fillRect(boxX + 15, y, 55, 18);
        ctx.fillStyle = '#000';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`BYTE ${byteNum}`, boxX + 22, y + 12);
        
        // Constraint equation
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText(`Constraint: ${constraint}`, boxX + 80, y + 12);
        
        // Current key byte
        ctx.fillStyle = constraintColor;
        ctx.font = 'bold 11px monospace';
        const keyHex = `0x${keyByte.toString(16).toUpperCase().padStart(2, '0')}`;
        ctx.fillText(`Key: ${keyHex}`, boxX + 25, y + 32);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(`(${keyByte} decimal)`, boxX + 25, y + 43);
        
        // Technique reminder (never the computed answer)
        ctx.fillStyle = '#9ca3af';
        ctx.font = '10px monospace';
        ctx.fillText(reminder, boxX + 260, y + 12);
        
        // Validation check
        ctx.fillStyle = constraintColor;
        ctx.font = 'bold 10px monospace';
        const verification = valid ? '✓ SOLVED' : '✗ PENDING';
        ctx.fillText(verification, boxX + 500, y + 12);
        
        // Status bar
        if (valid) {
          ctx.fillStyle = '#22c55e';
          ctx.font = '10px monospace';
          ctx.fillText('Constraint satisfied', boxX + 25, y + 43);
        } else {
          ctx.fillStyle = '#ef4444';
          ctx.font = '10px monospace';
          ctx.fillText('Calculate using XOR reversibility', boxX + 95, y + 32);
        }
        
        // Progress indicator
        ctx.fillStyle = valid ? '#22c55e' : '#374151';
        ctx.fillRect(boxX + 25, y + 47, boxWidth - 60, 2);
      };
      
      // Four XOR constraints
      let constraintY = constraintStartY;
      drawConstraint(
        constraintY,
        0,
        'KEY_BYTE_0 ^ 0x41 = 0x13',
        byte0,
        byte0Valid,
        'Use A ^ B = C  ⇒  C ^ B = A'
      );
      
      constraintY += constraintHeight + 4;
      drawConstraint(
        constraintY,
        1,
        'KEY_BYTE_1 ^ 0x2F = 0x64',
        byte1,
        byte1Valid,
        'Use A ^ B = C  ⇒  C ^ B = A'
      );
      
      constraintY += constraintHeight + 4;
      drawConstraint(
        constraintY,
        2,
        'KEY_BYTE_2 ^ 0x19 = 0x67',
        byte2,
        byte2Valid,
        'Use A ^ B = C  ⇒  C ^ B = A'
      );
      
      constraintY += constraintHeight + 4;
      drawConstraint(
        constraintY,
        3,
        'KEY_BYTE_3 ^ 0xDA = 0x76',
        byte3,
        byte3Valid,
        'Use A ^ B = C  ⇒  C ^ B = A'
      );
      
      // Final key display
      const keyDisplayY = boxY + boxHeight - 22;
      ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
      ctx.fillRect(boxX + 15, keyDisplayY, boxWidth - 30, 18);
      ctx.strokeStyle = allValid ? '#22c55e' : '#374151';
      ctx.lineWidth = 1;
      ctx.strokeRect(boxX + 15, keyDisplayY, boxWidth - 30, 18);
      
      ctx.fillStyle = '#9ca3af';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('RECONSTRUCTED KEY:', boxX + 25, keyDisplayY + 11);
      
      const finalKeyHex = `${byte0.toString(16).toUpperCase().padStart(2, '0')} ${byte1.toString(16).toUpperCase().padStart(2, '0')} ${byte2.toString(16).toUpperCase().padStart(2, '0')} ${byte3.toString(16).toUpperCase().padStart(2, '0')}`;
      ctx.fillStyle = allValid ? '#22c55e' : '#cbd5e1';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(`[ ${finalKeyHex} ]`, boxX + 180, keyDisplayY + 11);
      
      if (allValid) {
        ctx.fillStyle = '#22c55e';
        ctx.font = '10px monospace';
        ctx.fillText('✓ All constraints satisfied', boxX + 420, keyDisplayY + 11);
      }
      
      // Bottom status
      ctx.textAlign = 'center';
      ctx.fillStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.font = '10px monospace';
      const xorStatus = allValid
        ? 'Key reconstruction complete → All XOR constraints solved → C2 traffic decryptable → Known-plaintext attack successful'
        : 'Partial key → Use XOR reversibility property (A ^ B = C → C ^ B = A) → Calculate each byte independently';
      ctx.fillText(xorStatus, boxX + boxWidth / 2, boxY + boxHeight + 18);
      ctx.textAlign = 'left';
    }

    // Level 22: License Validation - The Cerberus Protocol
    if (gameState.level === 22) {
      const valX = 90, valY = 30;
      
      const lengthValid = gameState.sortValue1 === 1;
      const prefixValid = gameState.sortValue2 === 1;
      const checksumValid = gameState.sortValue3 === 1;
      const allValid = lengthValid && prefixValid && checksumValid;
      
      // Title
      ctx.fillStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allValid ? '[ LICENSE VALIDATED - SOFTWARE ACTIVATION GRANTED ]' : '[ LICENSE INVALID - VALIDATION PIPELINE BLOCKED ]',
        400,
        valY - 2
      );
      ctx.textAlign = 'left';
      
      const boxWidth = 620, boxHeight = 195;
      const boxX = valX, boxY = valY;
      
      ctx.shadowBlur = 15;
      ctx.shadowColor = allValid ? '#22c55e' : '#ef4444';
      ctx.fillStyle = allValid ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.08)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      // Header
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 20);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('LICENSE VALIDATION PIPELINE - 3-STAGE ATOMIC VERIFICATION', boxX + 8, boxY + 13);
      
      // Three validation stages
      const stageStartY = boxY + 35;
      const stageHeight = 45;
      
      const drawStage = (y: number, stageNum: number, stageName: string, check: string, currentVal: number, valid: boolean, assembly: string) => {
        const stageColor = valid ? '#22c55e' : '#ef4444';
        
        // Stage box
        ctx.fillStyle = valid ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)';
        ctx.fillRect(boxX + 15, y, boxWidth - 30, stageHeight);
        ctx.strokeStyle = stageColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(boxX + 15, y, boxWidth - 30, stageHeight);
        
        // Stage number badge
        ctx.fillStyle = stageColor;
        ctx.fillRect(boxX + 15, y, 60, 18);
        ctx.fillStyle = '#000';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`STAGE ${stageNum}`, boxX + 22, y + 12);
        
        // Stage name
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(stageName, boxX + 85, y + 12);
        
        // Validation check description
        ctx.fillStyle = '#9ca3af';
        ctx.font = '10px monospace';
        ctx.fillText(check, boxX + 25, y + 28);
        
        // Current value
        ctx.fillStyle = stageColor;
        ctx.font = 'bold 11px monospace';
        ctx.fillText(`Flag: ${currentVal}`, boxX + 25, y + 39);
        
        // Assembly pattern
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(assembly, boxX + 280, y + 28);
        
        // Status
        ctx.fillStyle = stageColor;
        ctx.font = 'bold 10px monospace';
        const status = valid ? '✓ PASS' : '✗ FAIL';
        ctx.fillText(status, boxX + 530, y + 12);
        
        // Progress bar
        if (valid) {
          ctx.fillStyle = '#22c55e';
          ctx.fillRect(boxX + 25, y + 42, boxWidth - 60, 2);
        } else {
          ctx.fillStyle = '#ef4444';
          ctx.font = '10px monospace';
          ctx.fillText('Validator blocked → Set flag to 1', boxX + 95, y + 39);
        }
      };
      
      // Stage 1: Length Check
      let stageY = stageStartY;
      drawStage(
        stageY,
        1,
        'LENGTH_CHECK',
        'Validates key length == 16 bytes (0x10)',
        gameState.health,
        lengthValid,
        'ASM: CMP EAX, 0x10; JNE reject'
      );
      
      // Stage 2: Prefix Check
      stageY += stageHeight + 4;
      drawStage(
        stageY,
        2,
        'PREFIX_CHECK',
        'Validates key starts with "ELITE-" (0x45 0x4C 0x49 0x54 0x45 0x2D)',
        gameState.ammo,
        prefixValid,
        'ASM: CALL memcmp; TEST EAX,EAX; JNZ reject'
      );
      
      // Stage 3: Checksum Validation
      stageY += stageHeight + 4;
      drawStage(
        stageY,
        3,
        'CHECKSUM_VALIDATION',
        'Validates ASCII sum of key bytes == 1200 (integrity constant)',
        gameState.score,
        checksumValid,
        'ASM: ADD EBX,[ESI]; LOOP sum; CMP EBX,1200'
      );
      
      // Bottom status bar
      const statusY = boxY + boxHeight - 20;
      ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
      ctx.fillRect(boxX + 15, statusY, boxWidth - 30, 16);
      ctx.strokeStyle = allValid ? '#22c55e' : '#374151';
      ctx.lineWidth = 1;
      ctx.strokeRect(boxX + 15, statusY, boxWidth - 30, 16);
      
      ctx.fillStyle = '#9ca3af';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('PIPELINE STATUS:', boxX + 25, statusY + 11);
      
      ctx.fillStyle = allValid ? '#22c55e' : '#6b7280';
      ctx.font = 'bold 11px monospace';
      const pipelineStatus = allValid 
        ? 'All validators passed → License accepted → Software activation enabled'
        : `${(lengthValid ? 1 : 0) + (prefixValid ? 1 : 0) + (checksumValid ? 1 : 0)}/3 stages passed → Atomic validation required`;
      ctx.fillText(pipelineStatus, boxX + 140, statusY + 11);
      
      // Tool tip
      ctx.textAlign = 'center';
      ctx.fillStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.font = '10px monospace';
      const tipStatus = allValid
        ? 'License validation complete → Cerberus defeated → All three heads satisfied → Activation bypass successful'
        : 'Use Debugger to analyze validation assembly → Use Memory Scanner to set all flags to 1 → Bypass all stages atomically';
      drawWrappedCenteredText(ctx, tipStatus, boxX + boxWidth / 2, boxY + boxHeight + 18, 760, 12);
      ctx.textAlign = 'left';
    }

    // Level 23: Serial Key Algorithm - The Keygen Challenge
    if (gameState.level === 23) {
      const keyX = 90, keyY = 30;
      
      const input = gameState.serialInput || "";
      const pos0Valid = gameState.sortValue1 === 1;
      const pos1Valid = gameState.sortValue2 === 1;
      const pos2Valid = gameState.sortValue3 === 1;
      const pos3Valid = gameState.esp === 1;
      const allValid = pos0Valid && pos1Valid && pos2Valid && pos3Valid;
      
      // Title
      ctx.fillStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allValid ? '[ SERIAL KEY VALIDATED - SOFTWARE ACTIVATION GRANTED ]' : '[ INVALID KEY - CONSTRAINT VALIDATION FAILED ]',
        400,
        keyY - 2
      );
      ctx.textAlign = 'left';
      
      const boxWidth = 620, boxHeight = 235;
      const boxX = keyX, boxY = keyY;
      
      ctx.shadowBlur = 15;
      ctx.shadowColor = allValid ? '#22c55e' : '#ef4444';
      ctx.fillStyle = allValid ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.08)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      // Header
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 20);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('CD-KEY VALIDATOR - 4-POSITION CONSTRAINT SATISFACTION', boxX + 8, boxY + 13);
      
      // Current serial key display
      const keyDisplayY = boxY + 35;
      ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
      ctx.fillRect(boxX + 15, keyDisplayY, boxWidth - 30, 28);
      ctx.strokeStyle = allValid ? '#22c55e' : '#6b7280';
      ctx.lineWidth = 1;
      ctx.strokeRect(boxX + 15, keyDisplayY, boxWidth - 30, 28);
      
      ctx.fillStyle = '#9ca3af';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('CURRENT KEY:', boxX + 25, keyDisplayY + 12);
      
      const displayKey = input.padEnd(4, '_');
      ctx.fillStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 14px monospace';
      ctx.fillText(`[ ${displayKey.split('').join(' ')} ]`, boxX + 180, keyDisplayY + 16);
      
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '10px monospace';
      ctx.fillText(`Length: ${input.length}/4`, boxX + 420, keyDisplayY + 12);
      if (input.length > 0) {
        const bytes = input.split('').map(c => `0x${c.charCodeAt(0).toString(16).toUpperCase()}`).join(' ');
        ctx.fillText(`Bytes: ${bytes}`, boxX + 420, keyDisplayY + 22);
      }
      
      // Four position validators
      const posStartY = keyDisplayY + 40;
      const posHeight = 36;
      
      const drawPosition = (y: number, posNum: number, constraint: string, currentChar: string, ascii: number, valid: boolean, assembly: string) => {
        const posColor = valid ? '#22c55e' : '#ef4444';
        
        // Position box
        ctx.fillStyle = valid ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)';
        ctx.fillRect(boxX + 15, y, boxWidth - 30, posHeight);
        ctx.strokeStyle = posColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(boxX + 15, y, boxWidth - 30, posHeight);
        
        // Position badge
        ctx.fillStyle = posColor;
        ctx.fillRect(boxX + 15, y, 50, 16);
        ctx.fillStyle = '#000';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`POS ${posNum}`, boxX + 22, y + 11);
        
        // Constraint description
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText(constraint, boxX + 75, y + 11);
        
        // Current character
        ctx.fillStyle = posColor;
        ctx.font = 'bold 11px monospace';
        const charDisplay = currentChar || '?';
        ctx.fillText(`Char: '${charDisplay}'`, boxX + 25, y + 27);
        
        // ASCII value
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        if (ascii > 0) {
          ctx.fillText(`ASCII: ${ascii} (0x${ascii.toString(16).toUpperCase()})`, boxX + 105, y + 27);
        }
        
        // Assembly pattern
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText(assembly, boxX + 280, y + 11);
        
        // Status
        ctx.fillStyle = posColor;
        ctx.font = 'bold 10px monospace';
        const status = valid ? '✓ VALID' : '✗ FAIL';
        ctx.fillText(status, boxX + 540, y + 11);
        
        // Progress bar
        if (valid) {
          ctx.fillStyle = '#22c55e';
          ctx.fillRect(boxX + 25, y + 32, boxWidth - 60, 2);
        }
      };
      
      // Position 0: Uppercase letter
      let posY = posStartY;
      const c0 = input.length > 0 ? input[0] : '';
      const a0 = input.length > 0 ? input.charCodeAt(0) : 0;
      drawPosition(
        posY,
        0,
        'TYPE: Uppercase Letter (A-Z, ASCII 65-90)',
        c0,
        a0,
        pos0Valid,
        'ASM: CMP AL,65; JL fail; CMP AL,90; JG fail'
      );
      
      // Position 1: Digit
      posY += posHeight + 3;
      const c1 = input.length > 1 ? input[1] : '';
      const a1 = input.length > 1 ? input.charCodeAt(1) : 0;
      drawPosition(
        posY,
        1,
        'TYPE: Numeric Digit (0-9, ASCII 48-57)',
        c1,
        a1,
        pos1Valid,
        'ASM: CMP AL,48; JL fail; CMP AL,57; JG fail'
      );
      
      // Position 2: Symbol
      posY += posHeight + 3;
      const c2 = input.length > 2 ? input[2] : '';
      const a2 = input.length > 2 ? input.charCodeAt(2) : 0;
      drawPosition(
        posY,
        2,
        'TYPE: Symbol (!-/, ASCII 33-47)',
        c2,
        a2,
        pos2Valid,
        'ASM: CMP AL,33; JL fail; CMP AL,47; JG fail'
      );
      
      // Position 3: Checksum
      posY += posHeight + 3;
      const c3 = input.length > 3 ? input[3] : '';
      const a3 = input.length > 3 ? input.charCodeAt(3) : 0;
      let checksumDesc = 'CHECKSUM: ((pos0+pos1+pos2) % 26) + 65';
      if (input.length >= 3) {
        const expected = ((a0 + a1 + a2) % 26) + 65;
        checksumDesc += ` = ${String.fromCharCode(expected)} (${expected})`;
      }
      drawPosition(
        posY,
        3,
        checksumDesc,
        c3,
        a3,
        pos3Valid,
        'ASM: ADD AL,[pos0]; ADD AL,[pos1]; ADD AL,[pos2]; MOD 26; ADD 65'
      );
      
      // Tool tip
      ctx.textAlign = 'center';
      ctx.fillStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.font = '10px monospace';
      const tipStatus = allValid
        ? 'CD-KEY validation complete → All constraints satisfied → Keygen algorithm reversed → Software activation granted'
        : 'Use Debugger (ExploitWorkshop) to analyze validation assembly → Use System Monitor > C_Solver for constraint status → Forge the four position verdicts';
      drawWrappedCenteredText(ctx, tipStatus, boxX + boxWidth / 2, boxY + boxHeight + 18, 760, 12);
      ctx.textAlign = 'left';
    }

    if (gameState.level === 24) {
      const crcX = 90, crcY = 30;
      
      const codeValid = gameState.sortValue1 === 1;
      const dataValid = gameState.sortValue2 === 1;
      const stackValid = gameState.sortValue3 === 1;
      const importValid = gameState.esp === 1;
      const noViolation = gameState.score === 0;
      const healthMod = gameState.health > 100;
      const allValid = codeValid && dataValid && stackValid && importValid && noViolation && healthMod;
      
      ctx.fillStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allValid ? '[ INTEGRITY VALIDATION BYPASSED - ANTI-CHEAT DEFEATED ]' : '[ CRC32 INTEGRITY CHECK ACTIVE - MEMORY MONITORED ]',
        400,
        crcY - 2
      );
      ctx.textAlign = 'left';
      
      const boxWidth = 620, boxHeight = 240;
      const boxX = crcX, boxY = crcY;
      
      ctx.shadowBlur = 15;
      ctx.shadowColor = allValid ? '#22c55e' : '#ef4444';
      ctx.fillStyle = allValid ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.08)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 20);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('ANTI-CHEAT KERNEL DRIVER - CRC32 INTEGRITY VALIDATION SYSTEM', boxX + 8, boxY + 13);
      
      const regionHeight = 40;
      let regionY = boxY + 30;
      
      const drawRegion = (y: number, name: string, desc: string, crcTarget: string, valid: boolean, icon: string) => {
        const color = valid ? '#22c55e' : '#ef4444';
        
        ctx.fillStyle = valid ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)';
        ctx.fillRect(boxX + 15, y, boxWidth - 30, regionHeight);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.strokeRect(boxX + 15, y, boxWidth - 30, regionHeight);
        
        ctx.fillStyle = color;
        ctx.fillRect(boxX + 15, y, 60, 16);
        ctx.fillStyle = '#000';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(icon + ' ' + name, boxX + 20, y + 11);
        
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText(desc, boxX + 85, y + 11);
        
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText('Expected CRC32: ' + crcTarget, boxX + 25, y + 25);
        
        ctx.fillStyle = color;
        ctx.font = 'bold 10px monospace';
        ctx.fillText(valid ? '✓ PASS' : '✗ FAIL', boxX + 540, y + 11);
        
        if (valid) {
          ctx.fillStyle = '#22c55e';
          ctx.fillRect(boxX + 25, y + 35, boxWidth - 80, 2);
        }
      };
      
      drawRegion(regionY, '.text', 'Executable code section (0x00400000-0x00450000)', '0xABCD1234', codeValid, '📜');
      regionY += regionHeight + 5;
      
      drawRegion(regionY, '.data', 'Global variables / BSS section (0x00410000-0x00415000)', '0x12345678', dataValid, '🗃️');
      regionY += regionHeight + 5;
      
      drawRegion(regionY, 'STACK', 'Stack frame integrity / Canary validation (ESP region)', '0x9ABCDEF0', stackValid, '📚');
      regionY += regionHeight + 5;
      
      drawRegion(regionY, 'IAT', 'Import Address Table (0x00412000) - API pointers', '0xDEADBEEF', importValid, '🔗');
      regionY += regionHeight + 10;
      
      ctx.fillStyle = noViolation ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('INTEGRITY_VIOLATION: ' + (noViolation ? '0 (NONE)' : '999 (DETECTED)'), boxX + 25, regionY);
      
      ctx.fillStyle = healthMod ? '#22c55e' : '#cbd5e1';
      ctx.fillText('HEALTH_VAL: ' + gameState.health + (healthMod ? ' (MODIFIED ✓)' : ' (unchanged)'), boxX + 280, regionY);
      
      ctx.textAlign = 'center';
      ctx.fillStyle = allValid ? '#22c55e' : '#ef4444';
      ctx.font = '10px monospace';
      const tip = allValid
        ? 'CRC32 bypass complete → All memory regions validated → Health modification undetected → Anti-cheat defeated'
        : 'Bypass CRC checks: Set all 4 region flags to 1 (CODE/DATA/STACK/IAT) → Ensure INTEGRITY_VIOLATION=0 → Then modify HEALTH>100';
      drawWrappedCenteredText(ctx, tip, boxX + boxWidth / 2, boxY + boxHeight + 15, 760, 12);
      ctx.textAlign = 'left';
    }

    if (gameState.level === 25) {
      const bofX = 50, bofY = 30;
      
      const canaryIntact = gameState.sortValue1 === 1;
      const retCorrupted = gameState.sortValue2 === 1;
      const overflowOffset = gameState.sortValue3 || 0;
      const eipRaw = gameState.esp || '00401020';
      const eipValue = typeof eipRaw === 'string' ? parseInt(eipRaw.replace(/^0x/i, ''), 16) : Number(eipRaw);
      const eipControlled = [0x41414141, 0x42424242, 0x43434343, 0x44444144].includes(eipValue);
      const bufferSize = gameState.health || 16;
      const crashed = gameState.score || 0;
      const allSuccess = !canaryIntact && retCorrupted && overflowOffset >= 24 && eipControlled;
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allSuccess ? '[ BUFFER OVERFLOW EXPLOITED - EIP CONTROL ACHIEVED ]' : '[ VULNERABLE FUNCTION: ProcessInput() - STACK BUFFER OVERFLOW ]',
        400,
        bofY - 2
      );
      ctx.textAlign = 'left';
      
      const boxWidth = 720, boxHeight = 280;
      const boxX = bofX, boxY = bofY;
      
      ctx.shadowBlur = 15;
      ctx.shadowColor = allSuccess ? '#22c55e' : '#ef4444';
      ctx.fillStyle = allSuccess ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.08)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 20);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('STACK BUFFER OVERFLOW EXPLOITATION - ProcessInput() @ 0x00401000', boxX + 8, boxY + 13);
      
      // Stack visualization (vertical)
      const stackX = boxX + 20;
      const stackY = boxY + 40;
      const stackWidth = 200;
      const cellHeight = 28;
      
      const drawStackCell = (y: number, label: string, desc: string, size: number, corrupted: boolean, highlight: boolean) => {
        const color = corrupted ? '#ef4444' : (highlight ? '#22c55e' : '#6b7280');
        
        ctx.fillStyle = corrupted ? 'rgba(239, 68, 68, 0.15)' : (highlight ? 'rgba(34, 197, 94, 0.1)' : 'rgba(107, 116, 128, 0.05)');
        ctx.fillRect(stackX, y, stackWidth, cellHeight);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.strokeRect(stackX, y, stackWidth, cellHeight);
        
        ctx.fillStyle = color;
        ctx.font = 'bold 10px monospace';
        ctx.fillText(label, stackX + 8, y + 12);
        
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText(desc, stackX + 8, y + 23);
        
        ctx.fillStyle = color;
        ctx.font = '10px monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`[${size}B]`, stackX + stackWidth - 8, y + 12);
        ctx.textAlign = 'left';
      };
      
      let cellY = stackY;
      
      // High address (top of visual)
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px monospace';
      ctx.fillText('← High Address', stackX + stackWidth + 10, cellY + 10);
      
      drawStackCell(cellY, 'RETURN ADDR (EIP)', `Target @ offset +24 | Value: 0x${eipValue.toString(16).toUpperCase().padStart(8, '0')}`, 4, retCorrupted, eipControlled);
      cellY += cellHeight + 2;
      
      drawStackCell(cellY, 'SAVED EBP', `Saved Base Pointer @ offset +20`, 4, overflowOffset >= 20, false);
      cellY += cellHeight + 2;
      
      drawStackCell(cellY, 'STACK CANARY', `Guard: 0xDEADBEEF @ offset +16 | Status: ${canaryIntact ? 'INTACT ✓' : 'CORRUPTED ✗'}`, 4, !canaryIntact, false);
      cellY += cellHeight + 2;
      
      const bufferCorrupted = overflowOffset > 0;
      drawStackCell(cellY, `BUFFER[${bufferSize}]`, `Local buffer @ offset +0 | Overflow: ${overflowOffset} bytes written`, bufferSize, bufferCorrupted, bufferCorrupted);
      cellY += cellHeight + 2;
      
      drawStackCell(cellY, 'LOCAL VARS', 'Function local variables', 8, false, false);
      
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px monospace';
      ctx.fillText('← Low Address', stackX + stackWidth + 10, cellY + cellHeight);
      
      // Overflow visualization (horizontal arrow)
      const arrowX = stackX + stackWidth + 70;
      const arrowY = stackY + (cellHeight + 2) * 3 + cellHeight / 2;
      
      if (overflowOffset > 0) {
        const arrowLength = Math.min(overflowOffset * 8, 280);
        ctx.strokeStyle = overflowOffset >= 24 ? '#22c55e' : '#ef4444';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(arrowX, arrowY);
        ctx.lineTo(arrowX + arrowLength, arrowY);
        ctx.stroke();
        
        // Arrow head
        ctx.beginPath();
        ctx.moveTo(arrowX + arrowLength, arrowY);
        ctx.lineTo(arrowX + arrowLength - 8, arrowY - 5);
        ctx.lineTo(arrowX + arrowLength - 8, arrowY + 5);
        ctx.closePath();
        ctx.fill();
        
        ctx.fillStyle = overflowOffset >= 24 ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`OVERFLOW → ${overflowOffset} bytes`, arrowX + 10, arrowY - 8);
      }
      
      // Exploit info panel
      const infoX = stackX + stackWidth + 75;
      const infoY = stackY;
      
      ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
      ctx.fillRect(infoX, infoY, 280, 210);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#6b7280';
      ctx.lineWidth = 1;
      ctx.strokeRect(infoX, infoY, 280, 210);
      
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('EXPLOITATION STATUS', infoX + 10, infoY + 15);
      
      const drawStatus = (y: number, label: string, status: boolean, value: string) => {
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(label, infoX + 10, y);
        
        ctx.fillStyle = status ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(status ? '✓' : '✗', infoX + 200, y);
        
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText(value, infoX + 215, y);
      };
      
      drawStatus(infoY + 35, 'Buffer Size:', true, `${bufferSize}B`);
      drawStatus(infoY + 50, 'Overflow Offset:', overflowOffset >= 24, `${overflowOffset}B`);
      drawStatus(infoY + 65, 'Canary Corrupted:', !canaryIntact, canaryIntact ? 'Intact' : 'Bypass');
      drawStatus(infoY + 80, 'EBP Overwritten:', overflowOffset >= 20, overflowOffset >= 20 ? 'Yes' : 'No');
      drawStatus(infoY + 95, 'RET Hijacked:', retCorrupted, retCorrupted ? 'Yes' : 'No');
      drawStatus(infoY + 110, 'EIP Control:', eipControlled, `0x${eipValue.toString(16).toUpperCase()}`);
      drawStatus(infoY + 125, 'Total Crashes:', crashed > 0, `${crashed}`);
      
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('EXPLOIT OFFSET CALCULATION:', infoX + 10, infoY + 150);
      
      ctx.font = '10px monospace';
      let offsetY = infoY + 163;
      ctx.fillText('Buffer[16] @ +0', infoX + 15, offsetY);
      offsetY += 12;
      ctx.fillText('+ Canary[4] @ +16', infoX + 15, offsetY);
      offsetY += 12;
      ctx.fillText('+ EBP[4] @ +20', infoX + 15, offsetY);
      offsetY += 12;
      ctx.fillStyle = '#22c55e';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('= RET[4] @ +24 ← TARGET', infoX + 15, offsetY);
      
      // Bottom tip
      ctx.textAlign = 'center';
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = '10px monospace';
      const bofTip = allSuccess
        ? 'Exploitation complete → EIP hijacked to a controlled marker → Control flow redirected → Process owned'
        : 'Use Fuzzing Chaos Engine to find crash offset → Place it beyond the saved return slot → Point EIP at a controlled marker → Bypass canary';
      ctx.fillText(bofTip, boxX + boxWidth / 2, boxY + boxHeight + 15);
      ctx.textAlign = 'left';
    }

    if (gameState.level === 26) {
      const rdtscX = 60, rdtscY = 30;
      
      const tscStart = gameState.health || 1234567890;
      const cpuCycles = gameState.sortValue1 || 150000;
      const threshold = gameState.sortValue2 ?? 1000;
      const debugDetected = gameState.debugDetected === true;
      const adminAccess = gameState.isAdmin === true;
      const timingValid = cpuCycles > 0 && cpuCycles < 1000 && cpuCycles < threshold;
      const allSuccess = timingValid && !debugDetected && adminAccess;
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allSuccess ? '[ RDTSC TIMING VALIDATION BYPASSED - ADMIN ACCESS GRANTED ]' : '[ RDTSC ANTI-DEBUG ACTIVE - TIMING ANOMALY DETECTED ]',
        400,
        rdtscY - 2
      );
      ctx.textAlign = 'left';
      
      const boxWidth = 710, boxHeight = 270;
      const boxX = rdtscX, boxY = rdtscY;
      
      ctx.shadowBlur = 15;
      ctx.shadowColor = allSuccess ? '#22c55e' : '#ef4444';
      ctx.fillStyle = allSuccess ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.08)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 20);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('RDTSC TIMING VALIDATION - x86 INSTRUCTION 0x0F31', boxX + 8, boxY + 13);
      
      // CPU cycle visualization (horizontal timeline)
      const timelineX = boxX + 25;
      const timelineY = boxY + 50;
      const timelineWidth = 500;
      
      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('CPU CYCLE TIMELINE', timelineX, timelineY - 10);
      
      // Timeline track
      ctx.strokeStyle = '#374151';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(timelineX, timelineY);
      ctx.lineTo(timelineX + timelineWidth, timelineY);
      ctx.stroke();
      
      // TSC_START marker
      ctx.fillStyle = '#3b82f6';
      ctx.beginPath();
      ctx.arc(timelineX, timelineY, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '10px monospace';
      ctx.fillText('RDTSC', timelineX - 12, timelineY - 12);
      ctx.fillText('(START)', timelineX - 14, timelineY - 3);
      
      // Critical code execution (middle section)
      const codeWidth = 120;
      const codeX = timelineX + 100;
      ctx.fillStyle = 'rgba(59, 130, 246, 0.2)';
      ctx.fillRect(codeX, timelineY - 15, codeWidth, 30);
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 1;
      ctx.strokeRect(codeX, timelineY - 15, codeWidth, 30);
      ctx.fillStyle = '#60a5fa';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('CRITICAL CODE', codeX + 10, timelineY - 3);
      ctx.fillText('(Auth Routine)', codeX + 10, timelineY + 7);
      
      // TSC_END marker + delta calculation
      const normalEndX = timelineX + 250;
      const debuggerEndX = timelineX + Math.min(480, (cpuCycles / 1000) * 5 + 250);
      const actualEndX = debugDetected ? debuggerEndX : normalEndX;
      
      if (cpuCycles >= threshold) {
        // Draw debugger pause zone
        ctx.fillStyle = 'rgba(239, 68, 68, 0.15)';
        ctx.fillRect(normalEndX, timelineY - 20, debuggerEndX - normalEndX, 40);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(normalEndX, timelineY - 20, debuggerEndX - normalEndX, 40);
        ctx.setLineDash([]);
        
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('DEBUGGER PAUSE', normalEndX + 20, timelineY - 8);
        ctx.fillText(`+${(cpuCycles - threshold).toLocaleString()} cycles`, normalEndX + 20, timelineY + 2);
      }
      
      ctx.fillStyle = timingValid ? '#22c55e' : '#ef4444';
      ctx.beginPath();
      ctx.arc(actualEndX, timelineY, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '10px monospace';
      ctx.fillText('RDTSC', actualEndX - 12, timelineY + 20);
      ctx.fillText('(END)', actualEndX - 10, timelineY + 28);
      
      // Delta arrow
      ctx.strokeStyle = timingValid ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(timelineX + 10, timelineY + 45);
      ctx.lineTo(actualEndX - 10, timelineY + 45);
      ctx.stroke();
      
      // Arrow heads
      ctx.beginPath();
      ctx.moveTo(timelineX + 10, timelineY + 45);
      ctx.lineTo(timelineX + 18, timelineY + 42);
      ctx.lineTo(timelineX + 18, timelineY + 48);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(actualEndX - 10, timelineY + 45);
      ctx.lineTo(actualEndX - 18, timelineY + 42);
      ctx.lineTo(actualEndX - 18, timelineY + 48);
      ctx.closePath();
      ctx.fill();
      
      ctx.fillStyle = timingValid ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`Δ = ${cpuCycles.toLocaleString()} cycles`, (timelineX + actualEndX) / 2, timelineY + 42);
      ctx.textAlign = 'left';
      
      // Assembly code panel
      const asmX = boxX + 550;
      const asmY = boxY + 35;
      
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(asmX, asmY, 140, 150);
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      ctx.strokeRect(asmX, asmY, 140, 150);
      
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('x86 ASSEMBLY', asmX + 8, asmY + 12);
      
      const asmLines = [
        { addr: '0x401000', op: '0F 31', asm: 'rdtsc', comment: '; Read TSC' },
        { addr: '0x401002', op: '89 45 F8', asm: 'mov [ebp-8],eax', comment: '; Store start' },
        { addr: '0x401005', op: 'E8 20 00', asm: 'call AuthFunc', comment: '; Critical' },
        { addr: '0x40100A', op: '0F 31', asm: 'rdtsc', comment: '; Read TSC' },
        { addr: '0x40100C', op: '2B 45 F8', asm: 'sub eax,[ebp-8]', comment: '; Delta' },
        { addr: '0x40100F', op: '3D E8 03', asm: 'cmp eax,3E8h', comment: '; Check' },
        { addr: '0x401014', op: '7F 0A', asm: 'jg debug_trap', comment: '; Jump if >' }
      ];
      
      let asmLineY = asmY + 25;
      ctx.font = '10px monospace';
      asmLines.forEach((line, i) => {
        const isRdtsc = line.op === '0F 31';
        const isCmp = line.op === '3D E8 03';
        
        ctx.fillStyle = '#475569';
        ctx.fillText(line.addr, asmX + 5, asmLineY);
        
        ctx.fillStyle = isRdtsc ? '#3b82f6' : (isCmp ? '#ef4444' : '#64748b');
        ctx.fillText(line.op, asmX + 50, asmLineY);
        
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(line.asm, asmX + 5, asmLineY + 8);
        
        ctx.fillStyle = '#52525b';
        ctx.font = '10px monospace';
        ctx.fillText(line.comment, asmX + 70, asmLineY + 8);
        ctx.font = '10px monospace';
        
        asmLineY += 17;
      });
      
      // Validation status panel
      const statusX = boxX + 25;
      const statusY = boxY + 130;
      
      ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
      ctx.fillRect(statusX, statusY, 510, 125);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#6b7280';
      ctx.lineWidth = 1;
      ctx.strokeRect(statusX, statusY, 510, 125);
      
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('TIMING VALIDATION STATUS', statusX + 10, statusY + 15);
      
      const drawValidation = (y: number, label: string, value: string, status: boolean, critical?: boolean) => {
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(label, statusX + 15, y);
        
        ctx.fillStyle = critical ? (status ? '#ef4444' : '#22c55e') : (status ? '#22c55e' : '#ef4444');
        ctx.font = 'bold 10px monospace';
        ctx.fillText(status ? '✓' : '✗', statusX + 180, y);
        
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText(value, statusX + 200, y);
      };
      
      drawValidation(statusY + 35, 'TSC_START (Initial):', tscStart.toLocaleString(), tscStart >= 0);
      drawValidation(statusY + 52, 'CPU_CYCLES (Delta):', `${cpuCycles.toLocaleString()} / ${threshold}`, cpuCycles < threshold);
      drawValidation(statusY + 69, 'THRESHOLD_VALUE:', `${threshold} cycles`, threshold === 1000);
      drawValidation(statusY + 86, 'DEBUG_DETECTED:', debugDetected ? 'TRUE (FAIL)' : 'FALSE (PASS)', !debugDetected);
      drawValidation(statusY + 103, 'ADMIN_ACCESS:', adminAccess ? 'GRANTED ✓' : 'DENIED ✗', adminAccess);
      
      // Timing analysis
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('TIMING ANALYSIS:', statusX + 270, statusY + 35);
      
      ctx.font = '10px monospace';
      let analysisY = statusY + 50;
      
      if (cpuCycles < 500) {
        ctx.fillStyle = '#22c55e';
        ctx.fillText('• Normal execution (<500 cycles)', statusX + 275, analysisY);
        analysisY += 12;
        ctx.fillText('• No debugger detected', statusX + 275, analysisY);
      } else if (cpuCycles < threshold) {
        ctx.fillStyle = '#eab308';
        ctx.fillText('• Slightly elevated timing', statusX + 275, analysisY);
        analysisY += 12;
        ctx.fillText('• Within acceptable threshold', statusX + 275, analysisY);
      } else if (cpuCycles < 10000) {
        ctx.fillStyle = '#ef4444';
        ctx.fillText('• Moderate timing anomaly', statusX + 275, analysisY);
        analysisY += 12;
        ctx.fillText('• Debugger likely present', statusX + 275, analysisY);
      } else {
        ctx.fillStyle = '#dc2626';
        ctx.fillText('• CRITICAL: Massive delay detected', statusX + 275, analysisY);
        analysisY += 12;
        ctx.fillText(`• ${Math.floor(cpuCycles / threshold)}x over threshold`, statusX + 275, analysisY);
        analysisY += 12;
        ctx.fillText('• Debugger breakpoint confirmed', statusX + 275, analysisY);
      }
      
      // Bottom tip
      ctx.textAlign = 'center';
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = '10px monospace';
      const rdtscTip = allSuccess
        ? 'Timing validation bypassed → CPU_CYCLES under threshold → Debug flags cleared → Admin access granted'
        : 'RDTSC detects debugger via timing → Set CPU_CYCLES<1000 → THRESHOLD=1000 → DEBUG_DETECTED=0 → ADMIN_ACCESS=1';
      ctx.fillText(rdtscTip, boxX + boxWidth / 2, boxY + boxHeight + 15);
      ctx.textAlign = 'left';
    }

    if (gameState.level === 27) {
      const defX = 50, defY = 30;
      const {
        balance,
        watchdog,
        antiDebug,
        obfuscation,
        heartbeat,
        balanceOk,
        watchdogOff,
        antiDebugOff,
        obfuscationOff,
        heartbeatOk,
        allSuccess,
      } = level27CanvasState(gameState);
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allSuccess ? '[ FORTRESS BREACHED - ALL DEFENSE LAYERS COMPROMISED ]' : '[ MULTI-LAYER DEFENSE ACTIVE - FORTRESS PROTOCOL ENGAGED ]',
        400,
        defY - 2
      );
      ctx.textAlign = 'left';
      
      const boxWidth = 710, boxHeight = 285;
      const boxX = defX, boxY = defY;
      
      ctx.shadowBlur = 15;
      ctx.shadowColor = allSuccess ? '#22c55e' : '#ef4444';
      ctx.fillStyle = allSuccess ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.08)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 20);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('DEFENSE-IN-DEPTH ARCHITECTURE - FORTRESS PROTOCOL v3.2', boxX + 8, boxY + 13);
      
      // Defense layers visualization (concentric rings)
      const centerX = boxX + 180;
      const centerY = boxY + 155;
      
      ctx.font = 'bold 10px monospace';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText('LAYERED DEFENSE MODEL', centerX - 70, boxY + 40);
      
      // Layer 4 - Outermost (Heartbeat)
      const layer4Radius = 110;
      ctx.strokeStyle = heartbeatOk ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(centerX, centerY, layer4Radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      
      ctx.fillStyle = heartbeatOk ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('LAYER 4: HEARTBEAT', centerX, centerY - layer4Radius - 8);
      ctx.font = '10px monospace';
      ctx.fillText(`AUTH: ${heartbeat === 1 ? 'VALID' : 'INVALID'}`, centerX, centerY - layer4Radius + 4);
      ctx.textAlign = 'left';
      
      // Layer 3 (Obfuscation)
      const layer3Radius = 80;
      ctx.strokeStyle = obfuscationOff ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(centerX, centerY, layer3Radius, 0, Math.PI * 2);
      ctx.stroke();
      
      ctx.fillStyle = obfuscationOff ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('LAYER 3: VM OBFUSCATION', centerX, centerY - layer3Radius - 8);
      ctx.font = '10px monospace';
      ctx.fillText(`LEVEL: ${obfuscation}`, centerX, centerY - layer3Radius + 4);
      ctx.textAlign = 'left';
      
      // Layer 2 (Anti-Debug)
      const layer2Radius = 50;
      ctx.strokeStyle = antiDebugOff ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(centerX, centerY, layer2Radius, 0, Math.PI * 2);
      ctx.stroke();
      
      ctx.fillStyle = antiDebugOff ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('LAYER 2: ANTI-DEBUG', centerX, centerY - layer2Radius - 8);
      ctx.font = '10px monospace';
      ctx.fillText(antiDebug ? 'ACTIVE' : 'BYPASS', centerX, centerY - layer2Radius + 4);
      ctx.textAlign = 'left';
      
      // Layer 1 - Core (Integrity Watchdog)
      const layer1Radius = 20;
      ctx.strokeStyle = watchdogOff ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(centerX, centerY, layer1Radius, 0, Math.PI * 2);
      ctx.stroke();
      
      ctx.fillStyle = watchdogOff ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)';
      ctx.beginPath();
      ctx.arc(centerX, centerY, layer1Radius, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = watchdogOff ? '#22c55e' : '#fff';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('CORE', centerX, centerY - 3);
      ctx.font = '10px monospace';
      ctx.fillText('WATCHDOG', centerX, centerY + 5);
      ctx.textAlign = 'left';
      
      // Breach indicator arrows
      if (allSuccess) {
        const drawBreachArrow = (angle: number) => {
          const startR = layer4Radius + 15;
          const endR = 5;
          const startX = centerX + Math.cos(angle) * startR;
          const startY = centerY + Math.sin(angle) * startR;
          const endX = centerX + Math.cos(angle) * endR;
          const endY = centerY + Math.sin(angle) * endR;
          
          ctx.strokeStyle = '#22c55e';
          ctx.lineWidth = 2;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.lineTo(endX, endY);
          ctx.stroke();
          ctx.setLineDash([]);
          
          ctx.fillStyle = '#22c55e';
          ctx.beginPath();
          ctx.moveTo(endX, endY);
          ctx.lineTo(endX - Math.cos(angle + 0.3) * 6, endY - Math.sin(angle + 0.3) * 6);
          ctx.lineTo(endX - Math.cos(angle - 0.3) * 6, endY - Math.sin(angle - 0.3) * 6);
          ctx.closePath();
          ctx.fill();
        };
        
        drawBreachArrow(0);
        drawBreachArrow(Math.PI / 2);
        drawBreachArrow(Math.PI);
        drawBreachArrow(Math.PI * 1.5);
      }
      
      // Status panel (right side)
      const statusX = boxX + 400;
      const statusY = boxY + 45;
      
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(statusX, statusY, 290, 225);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#6b7280';
      ctx.lineWidth = 1;
      ctx.strokeRect(statusX, statusY, 290, 225);
      
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('PROTECTION STATUS', statusX + 10, statusY + 15);
      
      const drawLayerStatus = (y: number, layer: string, name: string, status: boolean, value: string) => {
        ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
        ctx.fillRect(statusX + 10, y, 270, 28);
        ctx.strokeStyle = status ? '#22c55e' : '#ef4444';
        ctx.lineWidth = 1;
        ctx.strokeRect(statusX + 10, y, 270, 28);
        
        ctx.fillStyle = status ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(layer, statusX + 15, y + 10);
        
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText(name, statusX + 15, y + 20);
        
        ctx.fillStyle = status ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'right';
        ctx.fillText(status ? '✓ BREACHED' : '✗ ACTIVE', statusX + 270, y + 10);
        ctx.textAlign = 'left';
        
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.textAlign = 'right';
        ctx.fillText(value, statusX + 270, y + 20);
        ctx.textAlign = 'left';
      };
      
      drawLayerStatus(statusY + 30, 'L1 WATCHDOG', 'CRC32 Integrity Scanner', watchdogOff, `State: ${watchdog === 0 ? 'DISABLED' : 'SCANNING'}`);
      drawLayerStatus(statusY + 62, 'L2 ANTI-DEBUG', 'PEB + RDTSC Detection', antiDebugOff, antiDebug ? 'Debugger: YES' : 'Debugger: NO');
      drawLayerStatus(statusY + 94, 'L3 VM PROTECT', 'Code Virtualization', obfuscationOff, `Obfuscation: ${obfuscation === 0 ? 'OFF' : 'LVL' + obfuscation}`);
      drawLayerStatus(statusY + 126, 'L4 DRM AUTH', 'Online Heartbeat', heartbeatOk, `Token: ${heartbeat === 1 ? 'VALID' : 'EXPIRED'}`);
      drawLayerStatus(statusY + 158, 'PAYLOAD', 'Balance Modification', balanceOk, `Value: ${balance.toLocaleString()}`);
      
      // Attack sequence guide
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('BREACH SEQUENCE:', statusX + 10, statusY + 200);
      
      ctx.font = '10px monospace';
      ctx.fillStyle = watchdogOff ? '#22c55e' : '#94a3b8';
      ctx.fillText('1. Disable Watchdog (0)', statusX + 15, statusY + 212);
      
      ctx.fillStyle = antiDebugOff ? '#22c55e' : '#94a3b8';
      ctx.fillText('2. Bypass Anti-Debug (false)', statusX + 140, statusY + 212);
      
      ctx.fillStyle = obfuscationOff ? '#22c55e' : '#94a3b8';
      ctx.fillText('3. Break Obfuscation (0)', statusX + 15, statusY + 222);
      
      ctx.fillStyle = heartbeatOk ? '#22c55e' : '#94a3b8';
      ctx.fillText('4. Forge Heartbeat (1)', statusX + 140, statusY + 222);
      
      ctx.fillStyle = balanceOk ? '#22c55e' : '#94a3b8';
      ctx.fillText('5. Modify Balance (>9000)', statusX + 15, statusY + 232);
      
      // Bottom tip
      ctx.textAlign = 'center';
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = '10px monospace';
      const defTip = allSuccess
        ? 'All defense layers penetrated → Watchdog disabled → Anti-debug bypassed → VM deobfuscated → Authentication forged → Fortress compromised'
        : 'Coordinated attack required → Disable WATCHDOG(0) → Bypass ANTI_DEBUG(false) → Break OBFUSCATION(0) → Forge HEARTBEAT(1) → Modify BALANCE>9000';
      ctx.fillText(defTip, boxX + boxWidth / 2, boxY + boxHeight + 15);
      ctx.textAlign = 'left';
    }

    if (gameState.level === 28) {
      const aslrX = 50, aslrY = 30;
      
      const moduleBase = parseInt(gameState.pointerChainBase || '0', 16);
      const staticOffset = gameState.sortValue1 || 0;
      const targetAddr = gameState.health || 0;
      const aslrBypassed = gameState.isAdmin === true;
      
      const baseLeaked = moduleBase > 0 && moduleBase !== 0x123456;
      const offsetSet = staticOffset > 0 && staticOffset < 0x10000;
      const targetComputed = targetAddr > 0x400000 && targetAddr < 0x800000;
      const allSuccess = baseLeaked && offsetSet && targetComputed && aslrBypassed;
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allSuccess ? '[ ASLR BYPASSED - BASE ADDRESS LEAKED - TARGET COMPUTED ]' : '[ ASLR PROTECTION ACTIVE - ADDRESS RANDOMIZATION ENABLED ]',
        400,
        aslrY - 2
      );
      ctx.textAlign = 'left';
      
      const boxWidth = 710, boxHeight = 280;
      const boxX = aslrX, boxY = aslrY;
      
      ctx.shadowBlur = 15;
      ctx.shadowColor = allSuccess ? '#22c55e' : '#ef4444';
      ctx.fillStyle = allSuccess ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.08)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 20);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('ADDRESS SPACE LAYOUT RANDOMIZATION - BASE+OFFSET COMPUTATION', boxX + 8, boxY + 13);
      
      // Memory map visualization
      const mapX = boxX + 25;
      const mapY = boxY + 45;
      const mapWidth = 420;
      const mapHeight = 180;
      
      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('VIRTUAL ADDRESS SPACE (RANDOMIZED)', mapX, mapY - 10);
      
      // Address range bars
      const drawAddressRange = (y: number, label: string, startAddr: number, color: string, highlight: boolean) => {
        const barHeight = 28;
        
        ctx.fillStyle = highlight ? `${color}40` : 'rgba(30, 41, 59, 0.5)';
        ctx.fillRect(mapX, y, mapWidth, barHeight);
        ctx.strokeStyle = highlight ? color : '#334155';
        ctx.lineWidth = highlight ? 2 : 1;
        ctx.strokeRect(mapX, y, mapWidth, barHeight);
        
        ctx.fillStyle = highlight ? color : '#64748b';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(label, mapX + 8, y + 12);
        ctx.font = '10px monospace';
        ctx.fillText(`0x${startAddr.toString(16).toUpperCase().padStart(8, '0')}`, mapX + 8, y + 22);
      };
      
      // Stack
      drawAddressRange(mapY, 'STACK', 0x7FFF0000, '#94a3b8', false);
      
      // Heap
      drawAddressRange(mapY + 35, 'HEAP', 0x01000000, '#94a3b8', false);
      
      // Module (executable) - highlighted if base leaked
      const displayBase = baseLeaked ? moduleBase : 0x400000;
      drawAddressRange(mapY + 70, 'MODULE.EXE (RANDOMIZED)', displayBase, '#3b82f6', baseLeaked);
      
      // Target function inside module
      if (baseLeaked && offsetSet) {
        const targetY = mapY + 70 + 8;
        const targetRelX = mapX + 50 + (staticOffset / 0x10000) * (mapWidth - 100);
        
        ctx.fillStyle = targetComputed ? '#22c55e' : '#eab308';
        ctx.fillRect(targetRelX - 2, targetY, 4, 12);
        
        ctx.strokeStyle = targetComputed ? '#22c55e' : '#eab308';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.moveTo(targetRelX, targetY + 12);
        ctx.lineTo(targetRelX, targetY + 45);
        ctx.stroke();
        ctx.setLineDash([]);
        
        ctx.fillStyle = targetComputed ? '#22c55e' : '#eab308';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`TARGET`, targetRelX - 12, targetY + 50);
        ctx.fillText(`+0x${staticOffset.toString(16).toUpperCase()}`, targetRelX - 15, targetY + 58);
      }
      
      // Libraries
      drawAddressRange(mapY + 105, 'KERNEL32.DLL', 0x76000000, '#94a3b8', false);
      drawAddressRange(mapY + 140, 'NTDLL.DLL', 0x77000000, '#94a3b8', false);
      
      // Address calculation panel
      const calcX = boxX + 470;
      const calcY = boxY + 40;
      
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(calcX, calcY, 220, 190);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#374151';
      ctx.lineWidth = 1;
      ctx.strokeRect(calcX, calcY, 220, 190);
      
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('BASE+OFFSET CALCULATION', calcX + 10, calcY + 15);
      
      const drawCalcStep = (y: number, label: string, value: string, status: boolean) => {
        ctx.fillStyle = '#475569';
        ctx.font = '10px monospace';
        ctx.fillText(label, calcX + 12, y);
        
        ctx.fillStyle = status ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(status ? '✓' : '✗', calcX + 12, y + 12);
        
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText(value, calcX + 28, y + 12);
      };
      
      drawCalcStep(
        calcY + 35,
        'STEP 1: Leak MODULE_BASE',
        baseLeaked ? `0x${moduleBase.toString(16).toUpperCase()}` : '0x123456 (default)',
        baseLeaked
      );
      
      drawCalcStep(
        calcY + 62,
        'STEP 2: Set STATIC_OFFSET',
        offsetSet ? `+0x${staticOffset.toString(16).toUpperCase()}` : '0x0 (not set)',
        offsetSet
      );
      
      drawCalcStep(
        calcY + 89,
        'STEP 3: Compute TARGET_ADDRESS',
        targetComputed ? `0x${targetAddr.toString(16).toUpperCase()}` : '0x0 (not computed)',
        targetComputed
      );
      
      drawCalcStep(
        calcY + 116,
        'STEP 4: Bypass ASLR',
        aslrBypassed ? 'TRUE (BYPASSED)' : 'FALSE (BLOCKED)',
        aslrBypassed
      );
      
      // Formula display
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(calcX + 10, calcY + 145, 200, 35);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#475569';
      ctx.lineWidth = 1;
      ctx.strokeRect(calcX + 10, calcY + 145, 200, 35);
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('TARGET = BASE + OFFSET', calcX + 20, calcY + 158);
      
      if (baseLeaked && offsetSet) {
        const formulaBase = `0x${moduleBase.toString(16).toUpperCase()}`;
        const formulaOffset = `0x${staticOffset.toString(16).toUpperCase()}`;
        const formulaResult = targetComputed ? `0x${targetAddr.toString(16).toUpperCase()}` : '0x0';
        
        ctx.fillStyle = '#60a5fa';
        ctx.font = '10px monospace';
        ctx.fillText(`${formulaBase} + ${formulaOffset} = ${formulaResult}`, calcX + 15, calcY + 170);
      } else {
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText('Leak base and set offset first', calcX + 25, calcY + 170);
      }
      
      // Status panel
      const statusX = boxX + 25;
      const statusY = boxY + 235;
      
      ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
      ctx.fillRect(statusX, statusY, 665, 30);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#6b7280';
      ctx.lineWidth = 1;
      ctx.strokeRect(statusX, statusY, 665, 30);
      
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('ASLR STATUS:', statusX + 10, statusY + 12);
      
      ctx.fillStyle = baseLeaked ? '#22c55e' : '#ef4444';
      ctx.fillText(`MODULE_BASE: ${baseLeaked ? '✓ LEAKED' : '✗ DEFAULT'}`, statusX + 90, statusY + 12);
      
      ctx.fillStyle = offsetSet ? '#22c55e' : '#ef4444';
      ctx.fillText(`OFFSET: ${offsetSet ? '✓ SET' : '✗ ZERO'}`, statusX + 240, statusY + 12);
      
      ctx.fillStyle = targetComputed ? '#22c55e' : '#ef4444';
      ctx.fillText(`TARGET: ${targetComputed ? '✓ COMPUTED' : '✗ INVALID'}`, statusX + 360, statusY + 12);
      
      ctx.fillStyle = aslrBypassed ? '#22c55e' : '#ef4444';
      ctx.fillText(`BYPASS: ${aslrBypassed ? '✓ SUCCESS' : '✗ BLOCKED'}`, statusX + 510, statusY + 12);
      
      ctx.fillStyle = '#6b7280';
      ctx.font = '10px monospace';
      const statusMsg = allSuccess
        ? 'ASLR defeated via information leak → Base-relative addressing established → Exploit can proceed'
        : `Next: ${!baseLeaked ? 'Leak MODULE_BASE' : !offsetSet ? 'Choose a positive STATIC_OFFSET' : !targetComputed ? 'Wait for TARGET computation' : 'Mark ASLR bypassed'}`;
      ctx.fillText(statusMsg, statusX + 10, statusY + 24);
      
      // Bottom tip
      ctx.textAlign = 'center';
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = '10px monospace';
      const aslrTip = allSuccess
        ? 'ASLR bypassed → MODULE_BASE leaked → STATIC_OFFSET calculated → TARGET_ADDRESS resolved → Position-independent exploitation achieved'
        : 'ASLR randomizes the module base each run → Leak MODULE_BASE → Choose a positive offset inside the image → Let TARGET_ADDRESS derive → Mark the bypass';
      drawWrappedCenteredText(ctx, aslrTip, boxX + boxWidth / 2, boxY + boxHeight + 20, 760, 12);
      ctx.textAlign = 'left';
    }

    if (gameState.level === 29) {
      const autoX = 50, autoY = 30;
      
      const scanPattern = gameState.sortValue1 || 0;
      const matchCount = gameState.sortValue2 || 0;
      const patchSequence = gameState.sortValue3 || 0;
      const watchdogBypassed = gameState.debugDetected === false;
      const automationComplete = gameState.isAdmin === true;
      
      const patternValid = scanPattern === 0xDEADBEEF;
      const matchesOk = matchCount >= 5;
      const patchesOk = patchSequence >= 10;
      const allSuccess = patternValid && matchesOk && patchesOk && watchdogBypassed && automationComplete;
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allSuccess ? '[ AUTOMATION PIPELINE COMPLETE - SCRIPT EXECUTION SUCCESSFUL ]' : '[ MANUAL EXPLOITATION MODE - SCRIPTED AUTOMATION REQUIRED ]',
        400,
        autoY - 2
      );
      ctx.textAlign = 'left';
      
      const boxWidth = 710, boxHeight = 285;
      const boxX = autoX, boxY = autoY;
      
      ctx.shadowBlur = 15;
      ctx.shadowColor = allSuccess ? '#22c55e' : '#ef4444';
      ctx.fillStyle = allSuccess ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.08)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 20);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('AUTOMATED EXPLOITATION PIPELINE - SCRIPTED MEMORY MANIPULATION', boxX + 8, boxY + 13);
      
      // Script execution flow visualization
      const flowX = boxX + 25;
      const flowY = boxY + 45;
      
      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('SCRIPT EXECUTION FLOW', flowX, flowY - 10);
      
      // Stage boxes
      const stageWidth = 120;
      const stageHeight = 60;
      const stageGap = 15;
      
      const drawStage = (x: number, y: number, num: number, title: string, desc: string, status: boolean, value: string) => {
        ctx.fillStyle = status ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.08)';
        ctx.fillRect(x, y, stageWidth, stageHeight);
        ctx.strokeStyle = status ? '#22c55e' : '#ef4444';
        ctx.lineWidth = status ? 2 : 1;
        ctx.strokeRect(x, y, stageWidth, stageHeight);
        
        ctx.fillStyle = status ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`STAGE ${num}`, x + 6, y + 12);
        ctx.fillText(status ? '✓' : '✗', x + stageWidth - 15, y + 12);
        
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(title, x + 6, y + 24);
        
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(desc, x + 6, y + 36);
        
        ctx.fillStyle = status ? '#22c55e' : '#94a3b8';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(value, x + 6, y + 50);
      };
      
      // Stage 1: Pattern Scan
      drawStage(
        flowX, flowY,
        1, 'PATTERN SCAN',
        'AOB: 0xDEADBEEF',
        patternValid,
        patternValid ? 'PATTERN FOUND' : `SCANNING: 0x${scanPattern.toString(16).toUpperCase()}`
      );
      
      // Arrow
      if (patternValid) {
        ctx.strokeStyle = '#22c55e';
        ctx.fillStyle = '#22c55e';
      } else {
        ctx.strokeStyle = '#374151';
        ctx.fillStyle = '#374151';
      }
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(flowX + stageWidth, flowY + stageHeight / 2);
      ctx.lineTo(flowX + stageWidth + stageGap, flowY + stageHeight / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(flowX + stageWidth + stageGap, flowY + stageHeight / 2);
      ctx.lineTo(flowX + stageWidth + stageGap - 5, flowY + stageHeight / 2 - 3);
      ctx.lineTo(flowX + stageWidth + stageGap - 5, flowY + stageHeight / 2 + 3);
      ctx.closePath();
      ctx.fill();
      
      // Stage 2: Match Validation
      drawStage(
        flowX + stageWidth + stageGap, flowY,
        2, 'MATCH VALIDATION',
        'Require: ≥5 matches',
        matchesOk,
        `MATCHES: ${matchCount}/5`
      );
      
      // Arrow
      if (matchesOk) {
        ctx.strokeStyle = '#22c55e';
        ctx.fillStyle = '#22c55e';
      } else {
        ctx.strokeStyle = '#374151';
        ctx.fillStyle = '#374151';
      }
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(flowX + (stageWidth + stageGap) * 2, flowY + stageHeight / 2);
      ctx.lineTo(flowX + (stageWidth + stageGap) * 2 + stageGap, flowY + stageHeight / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(flowX + (stageWidth + stageGap) * 2 + stageGap, flowY + stageHeight / 2);
      ctx.lineTo(flowX + (stageWidth + stageGap) * 2 + stageGap - 5, flowY + stageHeight / 2 - 3);
      ctx.lineTo(flowX + (stageWidth + stageGap) * 2 + stageGap - 5, flowY + stageHeight / 2 + 3);
      ctx.closePath();
      ctx.fill();
      
      // Stage 3: Batch Patching
      drawStage(
        flowX + (stageWidth + stageGap) * 2, flowY,
        3, 'BATCH PATCHING',
        'Apply: ≥10 patches',
        patchesOk,
        `PATCHES: ${patchSequence}/10`
      );
      
      // Second row
      const row2Y = flowY + stageHeight + 20;
      
      // Stage 4: Watchdog Bypass
      drawStage(
        flowX + 60, row2Y,
        4, 'WATCHDOG BYPASS',
        'Disable auto-restore',
        watchdogBypassed,
        watchdogBypassed ? 'WATCHDOG OFF' : 'WATCHDOG ACTIVE'
      );
      
      // Arrow down from stage 3
      if (patchesOk) {
        ctx.strokeStyle = '#22c55e';
        ctx.fillStyle = '#22c55e';
      } else {
        ctx.strokeStyle = '#374151';
        ctx.fillStyle = '#374151';
      }
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(flowX + (stageWidth + stageGap) * 2 + stageWidth / 2, flowY + stageHeight);
      ctx.lineTo(flowX + (stageWidth + stageGap) * 2 + stageWidth / 2, row2Y - 10);
      ctx.lineTo(flowX + 60 + stageWidth / 2, row2Y - 10);
      ctx.lineTo(flowX + 60 + stageWidth / 2, row2Y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(flowX + 60 + stageWidth / 2, row2Y);
      ctx.lineTo(flowX + 60 + stageWidth / 2 - 3, row2Y - 5);
      ctx.lineTo(flowX + 60 + stageWidth / 2 + 3, row2Y - 5);
      ctx.closePath();
      ctx.fill();
      
      // Arrow
      if (watchdogBypassed) {
        ctx.strokeStyle = '#22c55e';
        ctx.fillStyle = '#22c55e';
      } else {
        ctx.strokeStyle = '#374151';
        ctx.fillStyle = '#374151';
      }
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(flowX + 60 + stageWidth, row2Y + stageHeight / 2);
      ctx.lineTo(flowX + 60 + stageWidth + stageGap, row2Y + stageHeight / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(flowX + 60 + stageWidth + stageGap, row2Y + stageHeight / 2);
      ctx.lineTo(flowX + 60 + stageWidth + stageGap - 5, row2Y + stageHeight / 2 - 3);
      ctx.lineTo(flowX + 60 + stageWidth + stageGap - 5, row2Y + stageHeight / 2 + 3);
      ctx.closePath();
      ctx.fill();
      
      // Stage 5: Automation Complete
      drawStage(
        flowX + 60 + stageWidth + stageGap, row2Y,
        5, 'AUTOMATION DONE',
        'Script finished',
        automationComplete,
        automationComplete ? 'EXECUTION OK' : 'WAITING...'
      );
      
      // Script code panel
      const codeX = boxX + 470;
      const codeY = boxY + 40;
      
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(codeX, codeY, 220, 195);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#374151';
      ctx.lineWidth = 1;
      ctx.strokeRect(codeX, codeY, 220, 195);
      
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('LUA SCRIPT EXAMPLE', codeX + 10, codeY + 15);
      
      const scriptLines = [
        '-- Stage 1: Pattern scan',
        'pattern = DEBUG_SIGNATURE',
        'matches = AOBScan(pattern)',
        '',
        '-- Stage 2: Validate',
        'if #matches >= MIN_MATCHES then',
        '  -- Stage 3: Patch',
        '  for i=1,MIN_PATCHES do',
        '    addr = matches[i]',
        '    write(addr, 0x90)',
        '  end',
        '',
        '  -- Stage 4: Bypass',
        '  disableWatchdog()',
        '',
        '  -- Stage 5: Done',
        '  return true',
        'end'
      ];
      
      let codeLineY = codeY + 28;
      scriptLines.forEach((line) => {
        const isComment = line.startsWith('--');
        const isKeyword = line.includes('if ') || line.includes('for ') || line.includes('return');
        const isStage = line.includes('Stage');
        
        if (isComment && isStage) {
          ctx.fillStyle = '#3b82f6';
          ctx.font = 'bold 10px monospace';
        } else if (isComment) {
          ctx.fillStyle = '#6b7280';
          ctx.font = '10px monospace';
        } else if (isKeyword) {
          ctx.fillStyle = '#c084fc';
          ctx.font = 'bold 10px monospace';
        } else {
          ctx.fillStyle = '#94a3b8';
          ctx.font = '10px monospace';
        }
        
        ctx.fillText(line, codeX + 8, codeLineY);
        codeLineY += 10;
      });
      
      // Status panel
      const statusX = boxX + 25;
      const statusY = boxY + 245;
      
      ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
      ctx.fillRect(statusX, statusY, 665, 30);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#6b7280';
      ctx.lineWidth = 1;
      ctx.strokeRect(statusX, statusY, 665, 30);
      
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('AUTOMATION STATUS:', statusX + 10, statusY + 12);
      
      ctx.fillStyle = patternValid ? '#22c55e' : '#ef4444';
      ctx.fillText(`PATTERN: ${patternValid ? '✓ OK' : '✗ INVALID'}`, statusX + 110, statusY + 12);
      
      ctx.fillStyle = matchesOk ? '#22c55e' : '#ef4444';
      ctx.fillText(`MATCHES: ${matchesOk ? '✓ OK' : '✗ LOW'}`, statusX + 220, statusY + 12);
      
      ctx.fillStyle = patchesOk ? '#22c55e' : '#ef4444';
      ctx.fillText(`PATCHES: ${patchesOk ? '✓ OK' : '✗ LOW'}`, statusX + 330, statusY + 12);
      
      ctx.fillStyle = watchdogBypassed ? '#22c55e' : '#ef4444';
      ctx.fillText(`WATCHDOG: ${watchdogBypassed ? '✓ OFF' : '✗ ACTIVE'}`, statusX + 440, statusY + 12);
      
      ctx.fillStyle = automationComplete ? '#22c55e' : '#ef4444';
      ctx.fillText(`AUTO: ${automationComplete ? '✓ DONE' : '✗ WAIT'}`, statusX + 560, statusY + 12);
      
      ctx.fillStyle = '#6b7280';
      ctx.font = '10px monospace';
      const statusMsg = allSuccess
        ? 'Cheat Engine automation complete → Pattern scanned → Matches validated → Patches applied → Watchdog bypassed → Script finished'
        : `Next: ${!patternValid ? 'Set the scan signature' : !matchesOk ? 'Raise the match count' : !patchesOk ? 'Apply more patches' : !watchdogBypassed ? 'Clear the watchdog flag' : 'Complete the automation flag'}`;
      ctx.fillText(statusMsg, statusX + 10, statusY + 24);
      
      // Bottom tip
      ctx.textAlign = 'center';
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = '10px monospace';
      const autoTip = allSuccess
        ? 'Scripted automation successful → Cheat Engine Lua/Frida/GDB Python → Manual exploitation obsolete → The script is the exploit'
        : 'Manual hacking inefficient → Automate via scripting → Set the scan signature → meet the match and patch thresholds → clear the watchdog flag → complete automation';
      drawWrappedCenteredText(ctx, autoTip, boxX + boxWidth / 2, boxY + boxHeight + 20, 760, 12);
      ctx.textAlign = 'left';
    }

    if (gameState.level === 30) {
      const bossX = 45, bossY = 25;
      
      const moduleBase = parseInt(gameState.pointerChainBase || '0', 16);
      const cpuCycles = gameState.sortValue1 || 150000;
      const watchdog = gameState.sortValue2 ?? 1;
      const scriptIter = gameState.sortValue3 || 0;
      const payload = gameState.health || 100;
      const debugDetected = gameState.debugDetected === true;
      const adminAccess = gameState.isAdmin === true;
      
      const aslrOk = moduleBase > 0 && moduleBase !== 0x123456;
      const rdtscOk = cpuCycles < 1000;
      const watchdogOk = watchdog === 0;
      const scriptOk = scriptIter >= 5;
      const payloadOk = payload > 9000;
      const debugOk = !debugDetected;
      const adminOk = adminAccess;
      const allSuccess = aslrOk && rdtscOk && watchdogOk && scriptOk && payloadOk && debugOk && adminOk;
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allSuccess ? '[ ◈ THE ARCHITECT DEFEATED - ALL SEVEN DEFENSES BREACHED ◈ ]' : '[ ◈ THE ARCHITECT - MULTI-VECTOR DEFENSE FORTRESS ACTIVE ◈ ]',
        400,
        bossY - 3
      );
      ctx.textAlign = 'left';
      
      const boxWidth = 720, boxHeight = 290;
      const boxX = bossX, boxY = bossY;
      
      ctx.shadowBlur = 20;
      ctx.shadowColor = allSuccess ? '#22c55e' : '#ef4444';
      ctx.fillStyle = allSuccess ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 3;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 22);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('◈ BOSS FIGHT: THE ARCHITECT - SEVEN DEFENSES ◈', boxX + 160, boxY + 15);
      
      // Defense grid (7 defense systems)
      const gridX = boxX + 20;
      const gridY = boxY + 40;
      const defWidth = 100;
      const defHeight = 55;
      const defGapX = 5;
      const defGapY = 8;
      
      const drawDefense = (x: number, y: number, num: number, name: string, status: boolean, detail: string) => {
        ctx.fillStyle = status ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.15)';
        ctx.fillRect(x, y, defWidth, defHeight);
        ctx.strokeStyle = status ? '#22c55e' : '#ef4444';
        ctx.lineWidth = status ? 2 : 1;
        ctx.strokeRect(x, y, defWidth, defHeight);
        
        ctx.fillStyle = status ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`DEF ${num}`, x + 4, y + 10);
        ctx.font = 'bold 10px monospace';
        ctx.fillText(status ? '✓' : '✗', x + defWidth - 12, y + 10);
        
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(name, x + 4, y + 22);
        
        ctx.fillStyle = '#6b7280';
        ctx.font = '10px monospace';
        const words = detail.split(' ');
        let line1 = '', line2 = '';
        words.forEach((w, i) => {
          if (i < 2) line1 += w + ' ';
          else line2 += w + ' ';
        });
        ctx.fillText(line1.trim(), x + 4, y + 33);
        ctx.fillText(line2.trim(), x + 4, y + 42);
        
        ctx.fillStyle = status ? '#22c55e' : '#94a3b8';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(status ? 'BREACHED' : 'ACTIVE', x + 4, y + 52);
      };
      
      // Row 1
      drawDefense(gridX, gridY, 1, 'ASLR', aslrOk, 'Address Space Randomization');
      drawDefense(gridX + defWidth + defGapX, gridY, 2, 'RDTSC', rdtscOk, 'Timing Detection');
      drawDefense(gridX + (defWidth + defGapX) * 2, gridY, 3, 'WATCHDOG', watchdogOk, 'Integrity Monitor');
      drawDefense(gridX + (defWidth + defGapX) * 3, gridY, 4, 'SCRIPT', scriptOk, 'Automation Check');
      
      // Row 2
      const row2Y = gridY + defHeight + defGapY;
      drawDefense(gridX + 50, row2Y, 5, 'PAYLOAD', payloadOk, 'Value Protection');
      drawDefense(gridX + 50 + defWidth + defGapX, row2Y, 6, 'ANTI-DEBUG', debugOk, 'Debug Detection');
      drawDefense(gridX + 50 + (defWidth + defGapX) * 2, row2Y, 7, 'PRIVILEGE', adminOk, 'Access Control');
      
      // Attack sequence panel
      const seqX = boxX + 440;
      const seqY = boxY + 38;
      
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(seqX, seqY, 260, 175);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#374151';
      ctx.lineWidth = 1;
      ctx.strokeRect(seqX, seqY, 260, 175);
      
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('COORDINATED ATTACK SEQUENCE', seqX + 10, seqY + 14);
      
      const attacks = [
        { num: 1, text: 'Leak MODULE_BASE', val: aslrOk ? `0x${moduleBase.toString(16).toUpperCase()}` : '0x123456', ok: aslrOk },
        { num: 2, text: 'Set CPU_CYCLES<1000', val: `${cpuCycles}`, ok: rdtscOk },
        { num: 3, text: 'Disable WATCHDOG', val: `${watchdog}`, ok: watchdogOk },
        { num: 4, text: 'Run SCRIPT≥5 iter', val: `${scriptIter}`, ok: scriptOk },
        { num: 5, text: 'Deliver PAYLOAD>9000', val: `${payload}`, ok: payloadOk },
        { num: 6, text: 'Clear DEBUG flag', val: debugOk ? 'false' : 'true', ok: debugOk },
        { num: 7, text: 'Escalate ADMIN', val: adminOk ? 'true' : 'false', ok: adminOk }
      ];
      
      let atkY = seqY + 28;
      attacks.forEach((atk) => {
        ctx.fillStyle = atk.ok ? '#22c55e' : (atkY <= seqY + 28 + 20 * (attacks.findIndex(a => !a.ok)) ? '#ef4444' : '#475569');
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`[${atk.num}]`, seqX + 8, atkY);
        ctx.fillText(atk.ok ? '✓' : '✗', seqX + 25, atkY);
        
        ctx.fillStyle = atk.ok ? '#94a3b8' : '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(atk.text, seqX + 38, atkY);
        
        ctx.fillStyle = atk.ok ? '#22c55e' : '#94a3b8';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(atk.val, seqX + 160, atkY);
        
        atkY += 20;
      });
      
      // Progress bar
      const progressX = seqX + 8;
      const progressY = seqY + 160;
      const progressWidth = 244;
      const progressHeight = 8;
      
      const completedCount = [aslrOk, rdtscOk, watchdogOk, scriptOk, payloadOk, debugOk, adminOk].filter(Boolean).length;
      const progressPercent = completedCount / 7;
      
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(progressX, progressY, progressWidth, progressHeight);
      ctx.strokeStyle = '#374151';
      ctx.lineWidth = 1;
      ctx.strokeRect(progressX, progressY, progressWidth, progressHeight);
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#3b82f6';
      ctx.fillRect(progressX, progressY, progressWidth * progressPercent, progressHeight);
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(`${completedCount}/7 DEFENSES BREACHED`, progressX + 70, progressY + 6);
      
      // Status banner
      const bannerX = boxX + 20;
      const bannerY = boxY + 220;
      
      ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
      ctx.fillRect(bannerX, bannerY, 680, 55);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#6b7280';
      ctx.lineWidth = 1;
      ctx.strokeRect(bannerX, bannerY, 680, 55);
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('◈ DEFENSE STATUS ◈', bannerX + 10, bannerY + 15);
      
      const statusLine1 = `ASLR: ${aslrOk ? '✓ LEAKED' : '✗ ACTIVE'}  |  RDTSC: ${rdtscOk ? '✓ DEFEATED' : '✗ DETECTING'}  |  WATCHDOG: ${watchdogOk ? '✓ DISABLED' : '✗ MONITORING'}  |  SCRIPT: ${scriptOk ? '✓ EXECUTED' : '✗ BLOCKED'}`;
      const statusLine2 = `PAYLOAD: ${payloadOk ? '✓ DELIVERED' : '✗ PROTECTED'}  |  DEBUG: ${debugOk ? '✓ CLEARED' : '✗ DETECTED'}  |  ADMIN: ${adminOk ? '✓ ESCALATED' : '✗ DENIED'}`;
      
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '10px monospace';
      ctx.fillText(statusLine1, bannerX + 10, bannerY + 30);
      ctx.fillText(statusLine2, bannerX + 10, bannerY + 42);
      
      if (allSuccess) {
        ctx.fillStyle = '#22c55e';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('◈ ALL DEFENSES BREACHED - THE ARCHITECT DEFEATED - LEVELS 31-45 UNLOCKED ◈', bannerX + 60, bannerY + 53);
      } else {
        ctx.fillStyle = '#ef4444';
        ctx.font = '10px monospace';
        const nextDefense = !aslrOk ? 'MODULE_BASE' :
                           !rdtscOk ? 'CPU_CYCLES' :
                           !watchdogOk ? 'INTEGRITY_WATCHDOG' :
                           !scriptOk ? 'SCRIPT_ITERATIONS' :
                           !payloadOk ? 'PAYLOAD_VALUE' :
                           !debugOk ? 'DEBUG_DETECTED' : 'ADMIN_ACCESS';
        ctx.fillText(`◈ NEXT TARGET: ${nextDefense}`, bannerX + 10, bannerY + 53);
      }
      
      // Bottom tip
      ctx.textAlign = 'center';
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = '10px monospace';
      const bossTip = allSuccess
        ? '◈ BOSS DEFEATED: ASLR leaked → RDTSC bypassed → Watchdog killed → Scripts executed → Payload delivered → Debug cleared → Privileges escalated → THE SOURCE AWAITS ◈'
        : '◈ COORDINATED ATTACK REQUIRED: Leak ASLR base → Defeat RDTSC timing → Disable watchdog → Execute automation → Deliver payload → Clear debug → Escalate privilege ◈';
      drawWrappedCenteredText(ctx, bossTip, boxX + boxWidth / 2, boxY + boxHeight + 20, 760, 12);
      ctx.textAlign = 'left';
    }

    if (gameState.level === 31) {
      const stackX = 45, stackY = 25;
      
      const bufferSize = gameState.sortValue1 || 0;
      const overflowLen = gameState.sortValue2 || 0;
      const canaryVal = gameState.sortValue3 || 0;
      const ebpVal = gameState.health || 0xBFFFDC00;
      const retAddr = gameState.pointerChainBase || '00400500';
      const canaryIntact = gameState.debugDetected === false;
      const exploitSuccess = gameState.isAdmin === true;
      
      const bufferOk = bufferSize === 16;
      const overflowOk = overflowLen === 28;
      const canaryOk = canaryVal === 0xDEADBEEF;
      const ebpOk = ebpVal === 0xBFFFDC00;
      const retOk = retAddr === '08049666';
      const allSuccess = bufferOk && overflowOk && canaryOk && ebpOk && retOk && canaryIntact && exploitSuccess;
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#3b82f6';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allSuccess ? '[ STACK CANARY BYPASSED - PRECISION OVERFLOW SUCCESSFUL ]' : '[ STACK CANARY PROTECTION ACTIVE - PRECISION REQUIRED ]',
        400,
        stackY - 3
      );
      ctx.textAlign = 'left';
      
      const boxWidth = 720, boxHeight = 290;
      const boxX = stackX, boxY = stackY;
      
      ctx.fillStyle = allSuccess ? 'rgba(34, 197, 94, 0.1)' : 'rgba(59, 130, 246, 0.1)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#3b82f6';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 22);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#3b82f6';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('STACK MEMORY LAYOUT - GCC STACK-SMASHING PROTECTOR (SSP)', boxX + 130, boxY + 15);
      
      const stackMapX = boxX + 20;
      const stackMapY = boxY + 40;
      const slotWidth = 180;
      const slotHeight = 40;
      const slotGap = 4;
      
      const drawStackSlot = (x: number, y: number, label: string, offset: string, value: string, size: string, status: boolean, isCritical: boolean) => {
        ctx.fillStyle = isCritical 
          ? (status ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)')
          : (status ? 'rgba(34, 197, 94, 0.15)' : 'rgba(59, 130, 246, 0.1)');
        ctx.fillRect(x, y, slotWidth, slotHeight);
        ctx.strokeStyle = isCritical
          ? (status ? '#22c55e' : '#ef4444')
          : (status ? '#22c55e' : '#3b82f6');
        ctx.lineWidth = isCritical ? 2 : 1;
        ctx.strokeRect(x, y, slotWidth, slotHeight);
        
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(label, x + 6, y + 11);
        
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(`Offset: ${offset} | Size: ${size}`, x + 6, y + 21);
        
        ctx.fillStyle = status ? '#22c55e' : '#94a3b8';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`Value: ${value}`, x + 6, y + 32);
        
        ctx.fillStyle = status ? '#22c55e' : (isCritical ? '#ef4444' : '#cbd5e1');
        ctx.font = 'bold 10px monospace';
        ctx.fillText(status ? '✓ VALID' : '✗ INVALID', x + slotWidth - 45, y + 11);
      };
      
      drawStackSlot(stackMapX, stackMapY, 'RETURN_ADDR (EIP Target)', '+24 (0x18)', retOk ? `0x${retAddr.toUpperCase()}` : `0x${retAddr}`, '4 bytes', retOk, true);
      drawStackSlot(stackMapX, stackMapY + slotHeight + slotGap, 'SAVED_EBP (Frame Ptr)', '+20 (0x14)', ebpOk ? `0x${ebpVal.toString(16).toUpperCase()}` : `0x${ebpVal.toString(16)}`, '4 bytes', ebpOk, true);
      drawStackSlot(stackMapX, stackMapY + (slotHeight + slotGap) * 2, 'STACK_CANARY (Sentinel)', '+16 (0x10)', canaryOk ? `0x${canaryVal.toString(16).toUpperCase()}` : `0x${canaryVal.toString(16)}`, '4 bytes', canaryOk, true);
      drawStackSlot(stackMapX, stackMapY + (slotHeight + slotGap) * 3, 'BUFFER[16] (Overflow Src)', '+0 (0x0)', `${bufferSize} bytes alloc`, `${bufferSize} bytes`, bufferOk, false);
      
      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('⬆ HIGH ADDR', stackMapX + slotWidth + 10, stackMapY + 15);
      ctx.fillText('⬇ LOW ADDR', stackMapX + slotWidth + 10, stackMapY + (slotHeight + slotGap) * 3 + 25);
      ctx.fillText('(STACK GROWS ⬇)', stackMapX + slotWidth + 10, stackMapY + (slotHeight + slotGap) * 3 + 35);
      
      const calcX = stackMapX + 220;
      const calcY = stackMapY;
      
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(calcX, calcY, 260, 180);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#374151';
      ctx.lineWidth = 1;
      ctx.strokeRect(calcX, calcY, 260, 180);
      
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('OVERFLOW CALCULATION PANEL', calcX + 35, calcY + 14);
      
      const stages = [
        { num: 1, text: `BUFFER_SIZE (${bufferSize})`, ok: bufferOk },
        { num: 2, text: `OVERFLOW_LENGTH (${overflowLen})`, ok: overflowOk },
        { num: 3, text: `CANARY_VALUE (0x${canaryVal.toString(16).toUpperCase()})`, ok: canaryOk },
        { num: 4, text: `SAVED_EBP (0x${ebpVal.toString(16).toUpperCase()})`, ok: ebpOk },
        { num: 5, text: `RETURN_ADDR (0x${retAddr})`, ok: retOk },
        { num: 6, text: `CANARY_CORRUPTED (${canaryIntact ? 'false' : 'true'})`, ok: canaryIntact },
        { num: 7, text: `EXPLOIT_SUCCESS (${exploitSuccess ? 'true' : 'false'})`, ok: exploitSuccess }
      ];
      
      let calcStageY = calcY + 28;
      stages.forEach((stage) => {
        ctx.fillStyle = stage.ok ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`[${stage.num}]`, calcX + 8, calcStageY);
        ctx.fillText(stage.ok ? '✓' : '✗', calcX + 25, calcStageY);
        
        ctx.fillStyle = stage.ok ? '#94a3b8' : '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(stage.text, calcX + 38, calcStageY);
        
        calcStageY += 20;
      });
      
      const formulaY = calcY + 168;
      ctx.fillStyle = allSuccess ? '#22c55e' : '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('Payload: [16 BUFFER] + [4 CANARY] + [4 EBP] + [4 RET] = 28', calcX + 8, formulaY);
      
      const canaryStatusX = stackMapX;
      const canaryStatusY = stackMapY + (slotHeight + slotGap) * 4 + 15;
      
      ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
      ctx.fillRect(canaryStatusX, canaryStatusY, 680, 50);
      ctx.strokeStyle = allSuccess ? '#22c55e' : (canaryIntact ? '#3b82f6' : '#ef4444');
      ctx.lineWidth = 1;
      ctx.strokeRect(canaryStatusX, canaryStatusY, 680, 50);
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('CANARY INTEGRITY STATUS', canaryStatusX + 10, canaryStatusY + 15);
      
      const statusLine = `Buffer: ${bufferOk ? '✓ 16 bytes' : '✗ Invalid'}  |  Overflow: ${overflowOk ? '✓ 28 total' : '✗ Invalid'}  |  Canary: ${canaryOk ? '✓ PRESERVED' : '✗ CORRUPTED'}  |  EBP: ${ebpOk ? '✓ PRESERVED' : '✗ CORRUPTED'}  |  RET: ${retOk ? '✓ HIJACKED' : '✗ Invalid'}`;
      
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '10px monospace';
      ctx.fillText(statusLine, canaryStatusX + 10, canaryStatusY + 30);
      
      if (allSuccess) {
        ctx.fillStyle = '#22c55e';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('STACK CANARY BYPASSED - EIP REDIRECTED TO win() - EXPLOITATION COMPLETE', canaryStatusX + 85, canaryStatusY + 43);
      } else if (!canaryIntact) {
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('⚠ __stack_chk_fail() TRIGGERED - CANARY CORRUPTION DETECTED - PROCESS TERMINATED', canaryStatusX + 60, canaryStatusY + 43);
      } else {
        ctx.fillStyle = '#3b82f6';
        ctx.font = '10px monospace';
        const nextTarget = !bufferOk ? 'Set BUFFER_SIZE from the layout' :
                          !overflowOk ? 'Set OVERFLOW_LENGTH to the return address' :
                          !canaryOk ? 'Preserve the leaked CANARY_VALUE' :
                          !ebpOk ? 'Preserve SAVED_EBP from the layout' :
                          !retOk ? 'Overwrite RETURN_ADDR with the win address' : 'Verify the canary remains intact';
        ctx.fillText(`NEXT STAGE: ${nextTarget}`, canaryStatusX + 10, canaryStatusY + 43);
      }
      
      ctx.textAlign = 'center';
      ctx.fillStyle = allSuccess ? '#22c55e' : '#3b82f6';
      ctx.font = '10px monospace';
      const stackTip = allSuccess
        ? 'PRECISION OVERFLOW: Buffer allocated → Overflow calculated → Canary preserved → EBP preserved → Return hijacked → Stack integrity maintained → EIP redirected to win() → ACT III BEGINS'
        : 'PRECISION REQUIRED: Count buffer + canary + saved EBP + return slot → Preserve the canary and saved EBP → Overwrite only RETURN_ADDR → Bypass __stack_chk_fail()';
      drawWrappedCenteredText(ctx, stackTip, boxX + boxWidth / 2, boxY + boxHeight + 20, 760, 12);
      ctx.textAlign = 'left';
    }

    // LEVEL 32: EIP HIJACKING - RETURN ADDRESS OVERWRITE VISUALIZATION
    if (gameState.level === 32) {
      const stackX = 45, stackY = 25;
      
      const bufferSize = gameState.sortValue1 || 0;
      const payloadLen = gameState.sortValue2 || 0;
      const ebpVal = gameState.health || 0xBFFFE000;
      const retAddr = gameState.eip || '00400500';
      const overflowValid = gameState.debugDetected === false;
      const exploitSuccess = gameState.isAdmin === true;
      
      const bufferOk = bufferSize === 72;
      const payloadOk = payloadLen === 76;
      const retOk = retAddr.toLowerCase() === '080491a2' || retAddr.toLowerCase() === '80491a2';
      const allSuccess = bufferOk && payloadOk && retOk && overflowValid && exploitSuccess;
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#f59e0b';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allSuccess ? '[ EIP HIJACKED - RETURN ADDRESS OVERWRITTEN - EXECUTION REDIRECTED ]' : '[ RETURN ADDRESS PROTECTION ACTIVE - CALCULATE OFFSET ]',
        400,
        stackY - 3
      );
      ctx.textAlign = 'left';
      
      const boxWidth = 720, boxHeight = 270;
      const boxX = stackX, boxY = stackY;
      
      ctx.fillStyle = allSuccess ? 'rgba(34, 197, 94, 0.1)' : 'rgba(245, 158, 11, 0.1)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#f59e0b';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 22);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#f59e0b';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('STACK FRAME LAYOUT - x86 FUNCTION CALL CONVENTION', boxX + 170, boxY + 15);
      
      const stackMapX = boxX + 20;
      const stackMapY = boxY + 40;
      const slotWidth = 180;
      const slotHeight = 40;
      const slotGap = 4;
      
      const drawStackSlot = (x: number, y: number, label: string, offset: string, value: string, size: string, status: boolean, isCritical: boolean) => {
        ctx.fillStyle = isCritical 
          ? (status ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)')
          : (status ? 'rgba(34, 197, 94, 0.15)' : 'rgba(245, 158, 11, 0.1)');
        ctx.fillRect(x, y, slotWidth, slotHeight);
        ctx.strokeStyle = isCritical
          ? (status ? '#22c55e' : '#ef4444')
          : (status ? '#22c55e' : '#f59e0b');
        ctx.lineWidth = isCritical ? 2 : 1;
        ctx.strokeRect(x, y, slotWidth, slotHeight);
        
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(label, x + 6, y + 11);
        
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(`Offset: ${offset} | Size: ${size}`, x + 6, y + 21);
        
        ctx.fillStyle = status ? '#22c55e' : '#94a3b8';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`Value: ${value}`, x + 6, y + 32);
        
        ctx.fillStyle = status ? '#22c55e' : (isCritical ? '#ef4444' : '#cbd5e1');
        ctx.font = 'bold 10px monospace';
        ctx.fillText(status ? '✓ VALID' : '✗ INVALID', x + slotWidth - 45, y + 11);
      };
      
      drawStackSlot(stackMapX, stackMapY, 'SAVED_RET_ADDR (EIP)', '+76 (0x4C)', retOk ? `0x${retAddr.toUpperCase()}` : `0x${retAddr}`, '4 bytes', retOk, true);
      drawStackSlot(stackMapX, stackMapY + slotHeight + slotGap, 'SAVED_EBP (Frame Ptr)', '+72 (0x48)', `0x${ebpVal.toString(16).toUpperCase()}`, '4 bytes', true, false);
      drawStackSlot(stackMapX, stackMapY + (slotHeight + slotGap) * 2, 'LOCAL_BUFFER[72] (Vuln)', '+0 to +71 (0x0-0x47)', `${bufferSize} bytes alloc`, `${bufferSize} bytes`, bufferOk, false);
      
      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('⬆ HIGH ADDR', stackMapX + slotWidth + 10, stackMapY + 15);
      ctx.fillText('⬇ LOW ADDR', stackMapX + slotWidth + 10, stackMapY + (slotHeight + slotGap) * 2 + 25);
      ctx.fillText('(STACK GROWS ⬇)', stackMapX + slotWidth + 10, stackMapY + (slotHeight + slotGap) * 2 + 35);
      
      const calcX = stackMapX + 220;
      const calcY = stackMapY;
      
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(calcX, calcY, 260, 160);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#374151';
      ctx.lineWidth = 1;
      ctx.strokeRect(calcX, calcY, 260, 160);
      
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('OFFSET CALCULATION PANEL', calcX + 45, calcY + 14);
      
      const stages = [
        { num: 1, text: `BUFFER_SIZE (${bufferSize})`, ok: bufferOk },
        { num: 2, text: `PAYLOAD_LENGTH (${payloadLen})`, ok: payloadOk },
        { num: 3, text: `RETURN_ADDR (0x${retAddr})`, ok: retOk },
        { num: 4, text: `OVERFLOW_VALID (${overflowValid ? 'pass' : 'fail'})`, ok: overflowValid },
        { num: 5, text: `EXPLOIT_SUCCESS (${exploitSuccess ? 'true' : 'false'})`, ok: exploitSuccess }
      ];
      
      let calcStageY = calcY + 28;
      stages.forEach((stage) => {
        ctx.fillStyle = stage.ok ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`[${stage.num}]`, calcX + 8, calcStageY);
        ctx.fillText(stage.ok ? '✓' : '✗', calcX + 25, calcStageY);
        
        ctx.fillStyle = stage.ok ? '#94a3b8' : '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(stage.text, calcX + 38, calcStageY);
        
        calcStageY += 20;
      });
      
      const formulaY = calcY + 148;
      ctx.fillStyle = allSuccess ? '#22c55e' : '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('Payload: [72 BUFFER] + [4 EBP] = 76 bytes → RET at +76', calcX + 8, formulaY);
      
      const eipStatusX = stackMapX;
      const eipStatusY = stackMapY + (slotHeight + slotGap) * 3 + 15;
      
      ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
      ctx.fillRect(eipStatusX, eipStatusY, 680, 50);
      ctx.strokeStyle = allSuccess ? '#22c55e' : (overflowValid ? '#f59e0b' : '#ef4444');
      ctx.lineWidth = 1;
      ctx.strokeRect(eipStatusX, eipStatusY, 680, 50);
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('EIP CONTROL STATUS', eipStatusX + 10, eipStatusY + 15);
      
      const statusLine = `Buffer: ${bufferOk ? '✓ 72 bytes' : '✗ Invalid'}  |  Payload: ${payloadOk ? '✓ 76 total' : '✗ Invalid'}  |  RET Address: ${retOk ? '✓ OVERWRITTEN' : '✗ Default'}  |  Overflow: ${overflowValid ? '✓ VALID' : '✗ Invalid'}`;
      
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '10px monospace';
      ctx.fillText(statusLine, eipStatusX + 10, eipStatusY + 30);
      
      if (allSuccess) {
        ctx.fillStyle = '#22c55e';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('RETURN ADDRESS HIJACKED - CPU WILL POP 0x080491A2 INTO EIP - EXECUTION REDIRECTED TO win()', eipStatusX + 50, eipStatusY + 43);
      } else {
        ctx.fillStyle = '#f59e0b';
        ctx.font = '10px monospace';
        const nextTarget = !bufferOk ? 'Set BUFFER_SIZE from the frame layout' :
                          !payloadOk ? 'Set PAYLOAD_LENGTH to reach the return slot' :
                          !retOk ? 'Overwrite RETURN_ADDR with the win address' :
                          'Verify OVERFLOW_VALID and EXPLOIT_SUCCESS';
        ctx.fillText(`NEXT STAGE: ${nextTarget}`, eipStatusX + 10, eipStatusY + 43);
      }
      
      ctx.textAlign = 'center';
      ctx.fillStyle = allSuccess ? '#22c55e' : '#f59e0b';
      ctx.font = '10px monospace';
      const stackTip = allSuccess
        ? 'EIP HIJACKING: Buffer allocated (72) → Payload crafted (76 = 72 buffer + 4 EBP) → RET overwritten (0x080491A2) → CPU executes RET → Pops attacker address into EIP → Execution jumps to win() → ACT III CONTINUES'
        : 'CALCULATE OFFSET: Read the buffer size and return-slot offset from the frame layout → Overflow far enough to reach the saved return address → Write the win address there';
      drawWrappedCenteredText(ctx, stackTip, boxX + boxWidth / 2, boxY + boxHeight + 20, 760, 12);
      ctx.textAlign = 'left';
    }

    // LEVEL 33: SHELLCODE INJECTION - EXECUTABLE STACK VISUALIZATION
    if (gameState.level === 33) {
      try {
      const stackX = 45, stackY = 25;
      
      const bufferSize = gameState.sortValue1 || 0;
      const shellcodeLen = gameState.sortValue2 || 0;
      const bufferBase = String(gameState.baseAddress || '00000000');
      const shellcodePayload = String(gameState.payload || '');
      const retAddr = String(gameState.eip || '00000000');
      const nxDisabled = gameState.debugDetected === false;
      const exploitSuccess = gameState.isAdmin === true;
      
      const bufferOk = bufferSize === 128;
      const lengthOk = shellcodeLen === 9;
      const payloadOk = shellcodePayload.includes('SHELLCODE');
      const retOk = retAddr.toLowerCase() === bufferBase.toLowerCase() && bufferBase !== '00000000';
      const allSuccess = bufferOk && lengthOk && payloadOk && retOk && nxDisabled && exploitSuccess;
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#eab308';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allSuccess ? '[ SHELLCODE EXECUTING - ARBITRARY CODE EXECUTION ACHIEVED ]' : '[ NX DISABLED - STACK IS EXECUTABLE - INJECT SHELLCODE ]',
        400,
        stackY - 3
      );
      ctx.textAlign = 'left';
      
      const boxWidth = 720, boxHeight = 280;
      const boxX = stackX, boxY = stackY;
      
      ctx.fillStyle = allSuccess ? 'rgba(34, 197, 94, 0.1)' : 'rgba(234, 179, 8, 0.1)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#eab308';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 22);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#eab308';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('SHELLCODE INJECTION - DEP/NX DISABLED - EXECUTABLE STACK (RWX)', boxX + 130, boxY + 15);
      
      const stackMapX = boxX + 20;
      const stackMapY = boxY + 40;
      const slotWidth = 200;
      const slotHeight = 45;
      const slotGap = 4;
      
      const drawMemorySlot = (x: number, y: number, label: string, offset: string, value: string, size: string, status: boolean, isCritical: boolean, isExecutable: boolean = false) => {
        ctx.fillStyle = isCritical 
          ? (status ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)')
          : isExecutable
            ? 'rgba(234, 179, 8, 0.2)'
            : (status ? 'rgba(34, 197, 94, 0.15)' : 'rgba(234, 179, 8, 0.1)');
        ctx.fillRect(x, y, slotWidth, slotHeight);
        ctx.strokeStyle = isCritical
          ? (status ? '#22c55e' : '#ef4444')
          : isExecutable
            ? '#eab308'
            : (status ? '#22c55e' : '#eab308');
        ctx.lineWidth = isCritical || isExecutable ? 2 : 1;
        ctx.strokeRect(x, y, slotWidth, slotHeight);
        
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(label, x + 6, y + 11);
        
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(`${offset} | Size: ${size}`, x + 6, y + 21);
        
        ctx.fillStyle = status ? '#22c55e' : '#94a3b8';
        ctx.font = 'bold 10px monospace';
        const safeValue = String(value || '');
        const displayValue = safeValue.length > 28 ? safeValue.substring(0, 28) + '...' : safeValue;
        ctx.fillText(`${displayValue}`, x + 6, y + 33);
        
        ctx.fillStyle = status ? '#22c55e' : (isCritical ? '#ef4444' : '#cbd5e1');
        ctx.font = 'bold 10px monospace';
        ctx.fillText(status ? '✓ VALID' : '✗ INVALID', x + slotWidth - 45, y + 11);
        
        if (isExecutable) {
          ctx.fillStyle = '#eab308';
          ctx.font = 'bold 10px monospace';
          ctx.fillText('EXEC', x + slotWidth - 30, y + 40);
        }
      };
      
      drawMemorySlot(stackMapX, stackMapY, 'SAVED_RET_ADDR (EIP Target)', 'Offset +76 (0x4C)', retOk ? `0x${String(retAddr || '00000000').toUpperCase()}` : `0x${retAddr || '00000000'}`, '4 bytes', retOk, true);
      drawMemorySlot(stackMapX, stackMapY + slotHeight + slotGap, 'SHELLCODE_BUFFER (RWX)', `Base: 0x${String(bufferBase || '00000000').toUpperCase()}`, payloadOk ? `"${shellcodePayload}"` : '(empty)', `${bufferSize} bytes`, bufferOk && payloadOk, false, true);
      drawMemorySlot(stackMapX, stackMapY + (slotHeight + slotGap) * 2, 'BUFFER_ALLOCATION', 'Stack frame start', `${bufferSize} bytes`, `${bufferSize}B`, bufferOk, false);
      
      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('⬆ HIGH ADDR', stackMapX + slotWidth + 10, stackMapY + 15);
      ctx.fillText('⬇ LOW ADDR', stackMapX + slotWidth + 10, stackMapY + (slotHeight + slotGap) * 2 + 30);
      ctx.fillText('(STACK GROWS ⬇)', stackMapX + slotWidth + 10, stackMapY + (slotHeight + slotGap) * 2 + 40);
      
      const calcX = stackMapX + 250;
      const calcY = stackMapY;
      
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(calcX, calcY, 240, 175);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#374151';
      ctx.lineWidth = 1;
      ctx.strokeRect(calcX, calcY, 240, 175);
      
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('SHELLCODE EXECUTION PANEL', calcX + 30, calcY + 14);
      
      const safeBufferBase = String(bufferBase || '00000000');
      const stages = [
        { num: 1, text: `BUFFER_SIZE (${bufferSize})`, ok: bufferOk },
        { num: 2, text: `SHELLCODE_LENGTH (${shellcodeLen})`, ok: lengthOk },
        { num: 3, text: `PAYLOAD (${payloadOk ? 'present' : 'missing'})`, ok: payloadOk },
        { num: 4, text: `BUFFER_BASE (0x${safeBufferBase.toUpperCase().substring(0,8)})`, ok: bufferBase !== '00000000' },
        { num: 5, text: `RETURN_ADDR (${retOk ? 'match' : 'mismatch'})`, ok: retOk },
        { num: 6, text: `NX_ENFORCED (${nxDisabled ? 'false' : 'true'})`, ok: nxDisabled },
        { num: 7, text: `EXPLOIT_SUCCESS (${exploitSuccess ? 'true' : 'false'})`, ok: exploitSuccess }
      ];
      
      let calcStageY = calcY + 28;
      stages.forEach((stage) => {
        ctx.fillStyle = stage.ok ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`[${stage.num}]`, calcX + 8, calcStageY);
        ctx.fillText(stage.ok ? '✓' : '✗', calcX + 25, calcStageY);
        
        ctx.fillStyle = stage.ok ? '#94a3b8' : '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(stage.text, calcX + 38, calcStageY);
        
        calcStageY += 20;
      });
      
      const formulaY = calcY + 165;
      ctx.fillStyle = allSuccess ? '#22c55e' : '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('Execute: RET pops BUFFER_BASE → JMP shellcode', calcX + 8, formulaY);
      
      const execStatusX = stackMapX;
      const execStatusY = stackMapY + (slotHeight + slotGap) * 3 + 15;
      
      ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
      ctx.fillRect(execStatusX, execStatusY, 680, 52);
      ctx.strokeStyle = allSuccess ? '#22c55e' : (nxDisabled ? '#eab308' : '#ef4444');
      ctx.lineWidth = 1;
      ctx.strokeRect(execStatusX, execStatusY, 680, 52);
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('EXECUTION STATUS - NX/DEP PROTECTION', execStatusX + 10, execStatusY + 15);
      
      const statusLine = `Buffer: ${bufferOk ? '✓ 128 bytes RWX' : '✗ Invalid'}  |  Payload: ${payloadOk ? '✓ SHELLCODE injected' : '✗ Missing'}  |  Length: ${lengthOk ? '✓ 9 bytes' : '✗ Invalid'}  |  RET→BASE: ${retOk ? '✓ REDIRECTED' : '✗ Not set'}`;
      
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '10px monospace';
      ctx.fillText(statusLine, execStatusX + 10, execStatusY + 30);
      
      if (allSuccess) {
        ctx.fillStyle = '#22c55e';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('SHELLCODE EXECUTING - CPU FETCHING OPCODES FROM STACK - ARBITRARY CODE EXECUTION - SYSTEM COMPROMISED', execStatusX + 30, execStatusY + 44);
      } else if (nxDisabled) {
        ctx.fillStyle = '#eab308';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('⚠ NX DISABLED - Stack is EXECUTABLE - Ready for shellcode injection - Set BUFFER_BASE as RET target', execStatusX + 40, execStatusY + 44);
      } else {
        ctx.fillStyle = '#ef4444';
        ctx.font = '10px monospace';
        const nextTarget = !bufferOk ? 'Set BUFFER_SIZE from the layout' :
                          !lengthOk ? 'Set SHELLCODE_LENGTH from the payload' :
                          !payloadOk ? 'Write the shellcode marker into the payload field' :
                          !retOk ? 'Point RETURN_ADDR at BUFFER_BASE' : 'Verify stages';
        ctx.fillText(`NEXT STAGE: ${nextTarget}`, execStatusX + 10, execStatusY + 44);
      }
      
      ctx.textAlign = 'center';
      ctx.fillStyle = allSuccess ? '#22c55e' : '#eab308';
      ctx.font = '10px monospace';
      const stackTip = allSuccess
        ? 'SHELLCODE INJECTION: Buffer allocated RWX (128 bytes) → Payload injected ("SHELLCODE") → RET overwritten (BUFFER_BASE) → CPU returns → Fetches from stack → Executes your opcodes → Shell spawned / System owned'
        : 'NX DISABLED = Stack Executable: Allocate an RWX buffer → Inject the shellcode marker into the payload → Read BUFFER_BASE from Memory Scanner → Point RETURN_ADDR at BUFFER_BASE → Function returns → CPU executes your code';
      drawWrappedCenteredText(ctx, stackTip, boxX + boxWidth / 2, boxY + boxHeight + 20, 760, 12);
      ctx.textAlign = 'left';
      } catch (error) {
        console.error('[GameCanvas] Level 33 render error:', error);
        ctx.fillStyle = '#ef4444';
        ctx.font = '12px monospace';
        ctx.fillText('RENDER ERROR - Check console (F12)', 100, 100);
      }
    }

    // Level 34: Ret2Libc Visualization
    if (gameState.level === 34) {
      try {
      const libcX = 45, libcY = 25;
      
      const libcBase = parseInt((gameState.libcBase || 'B7E00000').replace('0x', ''), 16);
      const systemAddr = gameState.sortValue1 || 0;
      const binshAddr = gameState.sortValue2 || 0;
      const retAddr = parseInt((gameState.eip || '00000000').replace('0x', ''), 16);
      const ropChain = gameState.activeROPChain || [];
      const nxEnabled = gameState.debugDetected === true;
      const exploitSuccess = gameState.isAdmin === true;
      
      const expectedSystem = libcBase + 0x40190;
      const expectedBinsh = libcBase + 0x160A24;
      
      const systemOk = systemAddr === expectedSystem;
      const binshOk = binshAddr === expectedBinsh;
      const retOk = retAddr === expectedSystem;
      const chainOk = ropChain.length >= 2 && 
                     ropChain.some(a => a.toLowerCase().includes(expectedSystem.toString(16))) &&
                     ropChain.some(a => a.toLowerCase().includes(expectedBinsh.toString(16)));
      const allSuccess = systemOk && binshOk && retOk && chainOk && nxEnabled && exploitSuccess;
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#3b82f6';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allSuccess ? '[ RET2LIBC SUCCESSFUL - SYSTEM() EXECUTED - SHELL SPAWNED ]' : '[ NX ENABLED - LIBC FUNCTIONS MAPPED - BUILD RET2LIBC CHAIN ]',
        400,
        libcY - 3
      );
      ctx.textAlign = 'left';
      
      const boxWidth = 720, boxHeight = 280;
      const boxX = libcX, boxY = libcY;
      
      ctx.fillStyle = allSuccess ? 'rgba(34, 197, 94, 0.1)' : 'rgba(59, 130, 246, 0.1)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#3b82f6';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 22);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#3b82f6';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('RET2LIBC - RETURN-TO-LIBC ATTACK - NX BYPASS VIA EXISTING LIBRARY CODE', boxX + 110, boxY + 15);
      
      const libcMapX = boxX + 20;
      const libcMapY = boxY + 40;
      const funcWidth = 220;
      const funcHeight = 50;
      const funcGap = 4;
      
      const drawLibcFunction = (x: number, y: number, label: string, offset: string, addr: string, purpose: string, status: boolean, isTarget: boolean) => {
        ctx.fillStyle = isTarget 
          ? (status ? 'rgba(34, 197, 94, 0.2)' : 'rgba(59, 130, 246, 0.2)')
          : 'rgba(100, 116, 139, 0.1)';
        ctx.fillRect(x, y, funcWidth, funcHeight);
        ctx.strokeStyle = isTarget
          ? (status ? '#22c55e' : '#3b82f6')
          : '#64748b';
        ctx.lineWidth = isTarget ? 2 : 1;
        ctx.strokeRect(x, y, funcWidth, funcHeight);
        
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(label, x + 6, y + 11);
        
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(`Offset: ${offset} | Addr: 0x${addr}`, x + 6, y + 23);
        
        ctx.fillStyle = status ? '#22c55e' : '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText(purpose, x + 6, y + 35);
        
        if (isTarget) {
          ctx.fillStyle = status ? '#22c55e' : '#3b82f6';
          ctx.font = 'bold 10px monospace';
          ctx.fillText(status ? '✓ LOADED' : '◆ TARGET', x + funcWidth - 52, y + 11);
        }
      };
      
      drawLibcFunction(libcMapX, libcMapY, 'system() - Execute Command', '+0x40190', expectedSystem.toString(16).toUpperCase(), 'Spawns shell with arg: char* cmd', systemOk, true);
      drawLibcFunction(libcMapX, libcMapY + funcHeight + funcGap, 'execve() - Spawn Process', '+0x160A24', expectedBinsh.toString(16).toUpperCase(), `String: "/bin/sh" (shell path)`, binshOk, true);
      drawLibcFunction(libcMapX, libcMapY + (funcHeight + funcGap) * 2, 'exit() - Graceful Exit', '+0x2F7E0', (libcBase + 0x2F7E0).toString(16).toUpperCase(), 'Clean process termination (fake RET)', false, false);
      
      const chainX = libcMapX + funcWidth + 20;
      const chainY = libcMapY;
      
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(chainX, chainY, 240, 160);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#374151';
      ctx.lineWidth = 1;
      ctx.strokeRect(chainX, chainY, 240, 160);
      
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('RET2LIBC CHAIN BUILDER', chainX + 35, chainY + 14);
      
      const stages = [
        { num: 1, text: `LIBC_BASE = 0x${libcBase.toString(16).toUpperCase()}`, ok: libcBase === 0xB7E00000 },
        { num: 2, text: `SYSTEM() = BASE + 0x40190`, val: systemAddr, ok: systemOk },
        { num: 3, text: `BINSH = BASE + 0x160A24`, val: binshAddr, ok: binshOk },
        { num: 4, text: `ROP_CHAIN[${ropChain.length}] built`, ok: chainOk },
        { num: 5, text: `RET → 0x${retAddr.toString(16).toUpperCase()}`, ok: retOk },
        { num: 6, text: `NX=${nxEnabled ? 'ON' : 'OFF'} EXPLOIT=${exploitSuccess ? 'OK' : 'FAIL'}`, ok: exploitSuccess }
      ];
      
      let chainStageY = chainY + 30;
      stages.forEach((stage) => {
        ctx.fillStyle = stage.ok ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`[${stage.num}]`, chainX + 8, chainStageY);
        ctx.fillText(stage.ok ? '✓' : '✗', chainX + 25, chainStageY);
        
        ctx.fillStyle = stage.ok ? '#94a3b8' : '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(stage.text, chainX + 38, chainStageY);
        
        chainStageY += 20;
      });
      
      const stackX = boxX + 20;
      const stackY = libcMapY + (funcHeight + funcGap) * 3 + 15;
      
      ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
      ctx.fillRect(stackX, stackY, 680, 56);
      ctx.strokeStyle = allSuccess ? '#22c55e' : (chainOk ? '#3b82f6' : '#6b7280');
      ctx.lineWidth = 1;
      ctx.strokeRect(stackX, stackY, 680, 56);
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('STACK FRAME AFTER OVERFLOW - RET2LIBC EXECUTION FLOW', stackX + 10, stackY + 15);
      
      const stackLayout = `[BUFFER_JUNK (overflow)] → [RET=0x${retAddr.toString(16).toUpperCase()} →system()] → [FAKE_RET=0xAAAAAAAA] → [ARG1=0x${binshAddr.toString(16).toUpperCase()} →"/bin/sh"]`;
      
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '10px monospace';
      ctx.fillText(stackLayout, stackX + 10, stackY + 30);
      
      if (allSuccess) {
        ctx.fillStyle = '#22c55e';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('CPU: RET pops system() addr → Jumps to libc → system() reads arg "/bin/sh" from stack → execve() spawns shell → ROOT ACCESS', stackX + 15, stackY + 46);
      } else if (chainOk) {
        ctx.fillStyle = '#3b82f6';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('Chain valid - Set RETURN_ADDR to system() address to trigger ret2libc execution', stackX + 60, stackY + 46);
      } else {
        ctx.fillStyle = '#6b7280';
        ctx.font = '10px monospace';
        const nextTarget = !systemOk ? 'Compute SYSTEM_ADDR from LIBC_BASE and its libc offset' :
                          !binshOk ? 'Compute BINSH_ADDR from LIBC_BASE and its libc offset' :
                          !chainOk ? 'Build ROP_CHAIN with both addresses (hex strings)' :
                          !retOk ? 'Point RETURN_ADDR at system()' : 'Verify all stages';
        ctx.fillText(`NEXT: ${nextTarget}`, stackX + 10, stackY + 46);
      }
      
      ctx.textAlign = 'center';
      ctx.fillStyle = allSuccess ? '#22c55e' : '#3b82f6';
      ctx.font = '10px monospace';
      const libcTip = allSuccess
        ? 'RET2LIBC: NX enabled (stack non-executable) → Cannot inject shellcode → Use existing libc functions → Overflow writes system() addr to saved RET → CPU returns → Executes system("/bin/sh") → Shell spawned without custom code'
        : 'NX BYPASS: Read LIBC_BASE from scanner → Derive system() and /bin/sh from the known libc offsets → Build a ROP chain → Redirect RET → Chain existing code instead of injecting new opcodes';
      drawWrappedCenteredText(ctx, libcTip, boxX + boxWidth / 2, boxY + boxHeight + 20, 760, 12);
      ctx.textAlign = 'left';
      } catch (error) {
        console.error('[GameCanvas] Level 34 render error:', error);
        ctx.fillStyle = '#ef4444';
        ctx.font = '12px monospace';
        ctx.fillText('RENDER ERROR - Check console (F12)', 100, 100);
      }
    }

    if (gameState.level === 35) {
      try {
      const leakX = 45, leakY = 25;
      
      const leakedAddr = parseInt((gameState.baseAddress || 'B7E49020').replace('0x', ''), 16);
      const printfOffset = gameState.sortValue1 || 0;
      const libcBase = parseInt((gameState.libcBase || '00000000').replace('0x', ''), 16);
      const systemAddr = gameState.sortValue2 || 0;
      const binshAddr = parseInt((gameState.eip || '00000000').replace('0x', ''), 16);
      const aslrEnabled = gameState.debugDetected === true;
      const leakSuccess = gameState.isAdmin === true;
      
      const expectedPrintfOffset = 0x49020;
      const expectedLibcBase = 0xB7E00000;
      const expectedSystemAddr = expectedLibcBase + 0x40190;
      const expectedBinshAddr = expectedLibcBase + 0x160A24;
      
      const leakedOk = leakedAddr === 0xB7E49020;
      const printfOffsetOk = printfOffset === expectedPrintfOffset;
      const libcBaseOk = libcBase === expectedLibcBase;
      const systemOk = systemAddr === expectedSystemAddr;
      const binshOk = binshAddr === expectedBinshAddr;
      const allSuccess = leakedOk && printfOffsetOk && libcBaseOk && systemOk && binshOk && aslrEnabled && leakSuccess;
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#f59e0b';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allSuccess ? '[ ASLR BYPASSED - INFO LEAK SUCCESSFUL - LIBC BASE CALCULATED ]' : '[ ASLR ENABLED - FORMAT STRING LEAK DETECTED - CALCULATE BASE ADDRESS ]',
        400,
        leakY - 3
      );
      ctx.textAlign = 'left';
      
      const boxWidth = 720, boxHeight = 280;
      const boxX = leakX, boxY = leakY;
      
      ctx.fillStyle = allSuccess ? 'rgba(34, 197, 94, 0.1)' : 'rgba(245, 158, 11, 0.1)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#f59e0b';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 22);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#f59e0b';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('ASLR BYPASS - FORMAT STRING INFO LEAK - ADDRESS CALCULATION', boxX + 140, boxY + 15);
      
      const formatX = boxX + 20;
      const formatY = boxY + 40;
      
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(formatX, formatY, 320, 140);
      ctx.strokeStyle = leakedOk ? '#22c55e' : '#f59e0b';
      ctx.lineWidth = 1;
      ctx.strokeRect(formatX, formatY, 320, 140);
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#f59e0b';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('FORMAT STRING VULNERABILITY - MEMORY LEAK', formatX + 25, formatY + 14);
      
      ctx.fillStyle = '#ef4444';
      ctx.font = '10px monospace';
      ctx.fillText('VULNERABLE CODE:', formatX + 10, formatY + 32);
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('void log_msg(char* input) {', formatX + 10, formatY + 44);
      ctx.fillText('    printf(input);  // NO FORMAT SPECIFIER!', formatX + 10, formatY + 56);
      ctx.fillText('}', formatX + 10, formatY + 68);
      
      ctx.fillStyle = '#3b82f6';
      ctx.font = '10px monospace';
      ctx.fillText('EXPLOIT PAYLOAD:', formatX + 10, formatY + 86);
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('"%p.%p.%p.%p.%p.%p" → Leak stack pointers', formatX + 10, formatY + 98);
      
      ctx.fillStyle = leakedOk ? '#22c55e' : '#f59e0b';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('LEAKED OUTPUT:', formatX + 10, formatY + 116);
      ctx.fillStyle = '#fff';
      ctx.fillText(`0xbffff7a8.0x08048520.0x${leakedAddr.toString(16).toUpperCase()}.0xbffff7c4`, formatX + 10, formatY + 128);
      
      const calcX = formatX + 330;
      const calcY = formatY;
      
      ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
      ctx.fillRect(calcX, calcY, 340, 220);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#6b7280';
      ctx.lineWidth = 1;
      ctx.strokeRect(calcX, calcY, 340, 220);
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('ADDRESS CALCULATION ENGINE', calcX + 70, calcY + 14);
      
      const stages = [
        { num: 1, text: `LEAKED_ADDR = 0x${leakedAddr.toString(16).toUpperCase()}`, ok: leakedOk },
        { num: 2, text: `PRINTF_OFFSET = 0x${printfOffset.toString(16).toUpperCase()} (${printfOffset})`, ok: printfOffsetOk },
        { num: 3, text: `LIBC_BASE = LEAKED - OFFSET`, calc: `0x${leakedAddr.toString(16).toUpperCase()} - 0x${printfOffset.toString(16).toUpperCase()} = 0x${libcBase.toString(16).toUpperCase()}`, ok: libcBaseOk },
        { num: 4, text: `SYSTEM() = BASE + 0x40190`, calc: `0x${libcBase.toString(16).toUpperCase()} + 0x40190 = ${systemAddr}`, ok: systemOk },
        { num: 5, text: `/bin/sh = BASE + 0x160A24`, calc: `0x${libcBase.toString(16).toUpperCase()} + 0x160A24 = 0x${binshAddr.toString(16).toUpperCase()}`, ok: binshOk },
        { num: 6, text: `ASLR=${aslrEnabled ? 'ON' : 'OFF'} SUCCESS=${leakSuccess ? 'YES' : 'NO'}`, ok: leakSuccess }
      ];
      
      let stageY = calcY + 35;
      stages.forEach((stage) => {
        ctx.fillStyle = stage.ok ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`[${stage.num}]`, calcX + 8, stageY);
        ctx.fillText(stage.ok ? '✓' : '✗', calcX + 25, stageY);
        
        ctx.fillStyle = stage.ok ? '#94a3b8' : '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(stage.text, calcX + 38, stageY);
        
        if (stage.calc) {
          ctx.fillStyle = '#3b82f6';
          ctx.font = '10px monospace';
          ctx.fillText(stage.calc, calcX + 45, stageY + 10);
          stageY += 20;
        } else {
          stageY += 32;
        }
      });
      
      const memMapX = boxX + 20;
      const memMapY = formatY + 150;
      
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(memMapX, memMapY, 680, 56);
      ctx.strokeStyle = allSuccess ? '#22c55e' : (libcBaseOk ? '#f59e0b' : '#6b7280');
      ctx.lineWidth = 1;
      ctx.strokeRect(memMapX, memMapY, 680, 56);
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#f59e0b';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('LIBC.SO MEMORY MAP - ASLR RANDOMIZED (RELATIVE OFFSETS CONSTANT)', memMapX + 10, memMapY + 15);
      
      const memLayout = `[BASE=0x${libcBase.toString(16).toUpperCase()}] → [printf@+0x49020] → [system@+0x40190] → [/bin/sh@+0x160A24] → [Randomized per-process]`;
      
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px monospace';
      ctx.fillText(memLayout, memMapX + 10, memMapY + 30);
      
      if (allSuccess) {
        ctx.fillStyle = '#22c55e';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('LEAK SUCCESS: Base calculated → system() and /bin/sh located → Ready for ret2libc chain (Level 34)', memMapX + 15, memMapY + 46);
      } else if (libcBaseOk) {
        ctx.fillStyle = '#f59e0b';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('Base calculated - Continue: Calculate system() and /bin/sh addresses using known offsets', memMapX + 40, memMapY + 46);
      } else {
        ctx.fillStyle = '#6b7280';
        ctx.font = '10px monospace';
        const nextTarget = !printfOffsetOk ? 'Set PRINTF_OFFSET from the known libc offset' :
                          !libcBaseOk ? 'Subtract PRINTF_OFFSET from LEAKED_ADDR to recover LIBC_BASE' :
                          !systemOk ? 'Compute SYSTEM_ADDR from LIBC_BASE plus its libc offset' :
                          !binshOk ? 'Compute BINSH_ADDR from LIBC_BASE plus its libc offset' : 'Verify all stages';
        ctx.fillText(`NEXT: ${nextTarget}`, memMapX + 10, memMapY + 46);
      }
      
      ctx.textAlign = 'center';
      ctx.fillStyle = allSuccess ? '#22c55e' : '#f59e0b';
      ctx.font = '10px monospace';
      const leakTip = allSuccess
        ? 'ASLR BYPASS: Format string leak → Read printf address → Subtract known offset → Calculate libc base → Derive all function addresses → Exploit succeeds despite randomization'
        : 'INFO LEAK: ASLR randomizes addresses but not offsets → Leak one address → Subtract the known offset to recover the base → Derive the other addresses from base plus offsets';
      drawWrappedCenteredText(ctx, leakTip, boxX + boxWidth / 2, boxY + boxHeight + 20, 760, 12);
      ctx.textAlign = 'left';
      } catch (error) {
        console.error('[GameCanvas] Level 35 render error:', error);
        ctx.fillStyle = '#ef4444';
        ctx.font = '12px monospace';
        ctx.fillText('RENDER ERROR - Check console (F12)', 100, 100);
      }
    }

    if (gameState.level === 36) {
      try {
      const canaryX = 45, canaryY = 25;
      
      const canaryValue = gameState.sortValue1 || 0;
      const savedCanary = gameState.sortValue2 || 0;
      const canaryOffset = gameState.sortValue3 || 0;
      const payload = gameState.payload || '';
      const retAddr = parseInt((gameState.eip || '00000000').replace('0x', ''), 16);
      const canaryBypass = gameState.debugDetected === true;
      const bypassSuccess = gameState.isAdmin === true;
      
      const expectedCanary = 0xDEADBEEF;
      const expectedOffset = 64;
      
      const canaryRead = canaryValue === expectedCanary;
      const canaryPreserved = savedCanary === expectedCanary;
      const offsetCorrect = canaryOffset === expectedOffset;
      const payloadSufficient = payload.length >= 64;
      const retAddrSet = retAddr !== 0;
      const allSuccess = canaryRead && canaryPreserved && offsetCorrect && payloadSufficient && retAddrSet && canaryBypass && bypassSuccess;
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allSuccess ? '[ CANARY BYPASS SUCCESSFUL - OVERFLOW CRAFTED - CONTROL FLOW HIJACKED ]' : '[ STACK CANARY ACTIVE - CRAFT OVERFLOW WITH PRESERVED CANARY ]',
        400,
        canaryY - 3
      );
      ctx.textAlign = 'left';
      
      const boxWidth = 720, boxHeight = 280;
      const boxX = canaryX, boxY = canaryY;
      
      ctx.fillStyle = allSuccess ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 22);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('STACK CANARY BYPASS - STACKGUARD DEFENSE - INFO LEAK + OVERFLOW', boxX + 130, boxY + 15);
      
      const stackX = boxX + 20;
      const stackY = boxY + 40;
      const stackWidth = 320;
      const stackHeight = 200;
      
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(stackX, stackY, stackWidth, stackHeight);
      ctx.strokeStyle = canaryPreserved ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 1;
      ctx.strokeRect(stackX, stackY, stackWidth, stackHeight);
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('STACK FRAME LAYOUT - POST-OVERFLOW', stackX + 45, stackY + 14);
      
      const cellHeight = 36;
      let cellY = stackY + 28;
      
      const drawStackCell = (label: string, content: string, address: string, status: boolean, isCanary: boolean) => {
        ctx.fillStyle = isCanary 
          ? (status ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)')
          : 'rgba(100, 116, 139, 0.1)';
        ctx.fillRect(stackX + 10, cellY, stackWidth - 20, cellHeight);
        ctx.strokeStyle = isCanary
          ? (status ? '#22c55e' : '#ef4444')
          : '#64748b';
        ctx.lineWidth = isCanary ? 2 : 1;
        ctx.strokeRect(stackX + 10, cellY, stackWidth - 20, cellHeight);
        
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(label, stackX + 16, cellY + 11);
        
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(`Addr: ${address}`, stackX + 16, cellY + 21);
        
        ctx.fillStyle = status ? '#22c55e' : (isCanary ? '#ef4444' : '#94a3b8');
        ctx.font = 'bold 10px monospace';
        ctx.fillText(content, stackX + 16, cellY + 31);
        
        if (isCanary) {
          ctx.fillStyle = status ? '#22c55e' : '#ef4444';
          ctx.font = 'bold 10px monospace';
          ctx.fillText(status ? '✓ PRESERVED' : '✗ DETECT', stackX + stackWidth - 80, cellY + 11);
        }
        
        cellY += cellHeight + 4;
      };
      
      drawStackCell('BUFFER (64 bytes)', payload.length > 0 ? `"${payload.substring(0, 20)}${payload.length > 20 ? '...' : ''}" (${payload.length} bytes)` : 'Empty (0 bytes)', 'EBP-68', payloadSufficient, false);
      drawStackCell('CANARY (4 bytes)', `0x${savedCanary.toString(16).toUpperCase().padStart(8, '0')} (${savedCanary})`, 'EBP-4', canaryPreserved, true);
      drawStackCell('SAVED_EBP (4 bytes)', retAddrSet ? 'Overwritten (BBBB)' : 'Intact', 'EBP+0', retAddrSet, false);
      drawStackCell('SAVED_RET (4 bytes)', `0x${retAddr.toString(16).toUpperCase().padStart(8, '0')}`, 'EBP+4', retAddrSet, false);
      
      const statusX = stackX + stackWidth + 20;
      const statusY = stackY;
      
      ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
      ctx.fillRect(statusX, statusY, 340, 220);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#6b7280';
      ctx.lineWidth = 1;
      ctx.strokeRect(statusX, statusY, 340, 220);
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('CANARY BYPASS PROGRESS', statusX + 85, statusY + 14);
      
      const stages = [
        { num: 1, text: `READ CANARY = 0x${canaryValue.toString(16).toUpperCase().padStart(8, '0')}`, ok: canaryRead },
        { num: 2, text: `PRESERVE CANARY = ${savedCanary}`, ok: canaryPreserved },
        { num: 3, text: `SET OFFSET = ${canaryOffset} (expect 64)`, ok: offsetCorrect },
        { num: 4, text: `CRAFT OVERFLOW = ${payload.length} bytes`, ok: payloadSufficient },
        { num: 5, text: `SET RET_ADDR = 0x${retAddr.toString(16).toUpperCase()}`, ok: retAddrSet },
        { num: 6, text: `CANARY_BYPASS = ${canaryBypass ? 'ON' : 'OFF'}`, ok: canaryBypass },
        { num: 7, text: `EXPLOIT_SUCCESS = ${bypassSuccess ? 'YES' : 'NO'}`, ok: bypassSuccess }
      ];
      
      let stageY = statusY + 35;
      stages.forEach((stage) => {
        ctx.fillStyle = stage.ok ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`[${stage.num}]`, statusX + 8, stageY);
        ctx.fillText(stage.ok ? '✓' : '✗', statusX + 25, stageY);
        
        ctx.fillStyle = stage.ok ? '#94a3b8' : '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(stage.text, statusX + 38, stageY);
        
        stageY += 26;
      });
      
      const infoX = boxX + 20;
      const infoY = stackY + stackHeight + 10;
      
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(infoX, infoY, 680, 36);
      ctx.strokeStyle = allSuccess ? '#22c55e' : (canaryPreserved ? '#f59e0b' : '#6b7280');
      ctx.lineWidth = 1;
      ctx.fillRect(infoX, infoY, 680, 36);
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('EXPLOIT TECHNIQUE - FORMAT STRING LEAK + OVERFLOW', infoX + 10, infoY + 12);
      
      if (allSuccess) {
        ctx.fillStyle = '#22c55e';
        ctx.font = '10px monospace';
        ctx.fillText('SUCCESS: Canary leaked → Preserved in overflow → RET overwritten → Execution redirected → __stack_chk_fail bypassed', infoX + 10, infoY + 26);
      } else if (canaryPreserved && payloadSufficient) {
        ctx.fillStyle = '#f59e0b';
        ctx.font = '10px monospace';
        ctx.fillText('PROGRESS: Canary preserved, overflow crafted → Set RETURN_ADDR to complete bypass', infoX + 10, infoY + 26);
      } else {
        ctx.fillStyle = '#6b7280';
        ctx.font = '10px monospace';
        const nextStep = !canaryRead ? 'Read the leaked CANARY_VALUE' :
                        !canaryPreserved ? 'Write SAVED_CANARY back unchanged' :
                        !offsetCorrect ? 'Set CANARY_OFFSET from the stack layout' :
                        !payloadSufficient ? 'Craft an OVERFLOW payload long enough' :
                        !retAddrSet ? 'Set RETURN_ADDR to a non-zero hex address' : 'Verify all stages';
        ctx.fillText(`NEXT: ${nextStep}`, infoX + 10, infoY + 26);
      }
      
      ctx.textAlign = 'center';
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = '10px monospace';
      const canaryTip = allSuccess
        ? 'CANARY BYPASS: Info leak reveals canary value → Overflow payload preserves canary at byte 64 → Overwrites RET at byte 72 → Execution hijacked without detection → StackGuard defeated'
        : 'STACKGUARD DEFENSE: Random canary placed between buffer and control data → Checked on function return → Corruption triggers abort → Bypass requires info leak (format string, memory disclosure) to read and preserve canary';
      drawWrappedCenteredText(ctx, canaryTip, boxX + boxWidth / 2, infoY + 60, 760, 12);
      ctx.textAlign = 'left';
      } catch (error) {
        console.error('[GameCanvas] Level 36 render error:', error);
        ctx.fillStyle = '#ef4444';
        ctx.font = '12px monospace';
        ctx.fillText('RENDER ERROR - Check console (F12)', 100, 100);
      }
    }

    if (gameState.level === 37) {
      try {
      const ropX = 45, ropY = 25;
      
      const gadget1 = parseInt((gameState.baseAddress || '00000000').replace('0x', ''), 16);
      const gadget2 = parseInt((gameState.libcBase || '00000000').replace('0x', ''), 16);
      const gadget3 = parseInt((gameState.eip || '00000000').replace('0x', ''), 16);
      const eaxValue = gameState.sortValue1 || 0;
      const chainLength = gameState.sortValue2 || 0;
      const ropChain = gameState.activeROPChain || [];
      const ropSuccess = gameState.isAdmin === true;
      
      const expectedGadget1 = 0x080483aa;
      const expectedGadget2 = 0x080483b1;
      const expectedGadget3 = 0x08048410;
      const expectedEaxValue = 0xDEADBEEF;
      
      const gadget1Valid = gadget1 === expectedGadget1;
      const gadget2Valid = gadget2 === expectedGadget2;
      const gadget3Valid = gadget3 === expectedGadget3;
      const eaxValueValid = eaxValue === expectedEaxValue;
      const chainLengthValid = chainLength >= 3 && ropChain.length >= 3;
      // The exact ordered sequence, matching the level objective (production-
      // gaps item 12): the canvas validation must not accept what the level
      // rejects.
      const chainStructureValid = ropChainInOrder(ropChain);
      const allSuccess = gadget1Valid && gadget2Valid && gadget3Valid && eaxValueValid && chainLengthValid && chainStructureValid && ropSuccess;
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#3b82f6';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allSuccess ? '[ ROP CHAIN EXECUTED - CONTROL FLOW HIJACKED - GADGET SEQUENCE COMPLETE ]' : '[ ROP CHAIN CONSTRUCTION - BUILD GADGET SEQUENCE - DEFEAT NX+ASLR ]',
        400,
        ropY - 3
      );
      ctx.textAlign = 'left';
      
      const boxWidth = 720, boxHeight = 280;
      const boxX = ropX, boxY = ropY;
      
      ctx.fillStyle = allSuccess ? 'rgba(34, 197, 94, 0.1)' : 'rgba(59, 130, 246, 0.1)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#3b82f6';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 22);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#3b82f6';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('ROP CHAIN - RETURN-ORIENTED PROGRAMMING - TURING-COMPLETE EXPLOITATION', boxX + 110, boxY + 15);
      
      const gadgetX = boxX + 20;
      const gadgetY = boxY + 40;
      const gadgetWidth = 320;
      const gadgetHeight = 220;
      
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(gadgetX, gadgetY, gadgetWidth, gadgetHeight);
      ctx.strokeStyle = chainStructureValid ? '#22c55e' : '#3b82f6';
      ctx.lineWidth = 1;
      ctx.strokeRect(gadgetX, gadgetY, gadgetWidth, gadgetHeight);
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#3b82f6';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('GADGET DATABASE - INSTRUCTION SEQUENCES', gadgetX + 30, gadgetY + 14);
      
      const gadgets = [
        { addr: '0x080483aa', instr: 'pop eax; ret', desc: 'Load immediate → EAX', valid: gadget1Valid, bytes: '58 c3' },
        { addr: '0x080483b1', instr: 'pop ebx; ret', desc: 'Load immediate → EBX', valid: gadget2Valid, bytes: '5b c3' },
        { addr: '0x08048410', instr: 'mov [ebx], eax; ret', desc: 'Write EAX → [EBX]', valid: gadget3Valid, bytes: '89 03 c3' }
      ];
      
      let gadgetRowY = gadgetY + 35;
      gadgets.forEach((g, idx) => {
        ctx.fillStyle = g.valid ? 'rgba(34, 197, 94, 0.2)' : 'rgba(100, 116, 139, 0.1)';
        ctx.fillRect(gadgetX + 10, gadgetRowY, gadgetWidth - 20, 52);
        ctx.strokeStyle = g.valid ? '#22c55e' : '#64748b';
        ctx.lineWidth = g.valid ? 2 : 1;
        ctx.strokeRect(gadgetX + 10, gadgetRowY, gadgetWidth - 20, 52);
        
        ctx.fillStyle = g.valid ? '#22c55e' : '#94a3b8';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`GADGET ${idx + 1}:`, gadgetX + 16, gadgetRowY + 11);
        
        if (g.valid) {
          ctx.fillText('✓ SELECTED', gadgetX + gadgetWidth - 75, gadgetRowY + 11);
        }
        
        ctx.fillStyle = '#3b82f6';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`Address: ${g.addr}`, gadgetX + 16, gadgetRowY + 23);
        
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText(`Instruction: ${g.instr}`, gadgetX + 16, gadgetRowY + 33);
        ctx.fillText(`Operation: ${g.desc}`, gadgetX + 16, gadgetRowY + 43);
        
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText(`Bytes: ${g.bytes}`, gadgetX + 190, gadgetRowY + 23);
        
        gadgetRowY += 60;
      });
      
      const stackX = gadgetX + gadgetWidth + 20;
      const stackY = gadgetY;
      const stackWidth = 340;
      
      ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
      ctx.fillRect(stackX, stackY, stackWidth, 220);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#6b7280';
      ctx.lineWidth = 1;
      ctx.strokeRect(stackX, stackY, stackWidth, 220);
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#3b82f6';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('ROP CHAIN EXECUTION - STACK LAYOUT', stackX + 50, stackY + 14);
      
      let stackRowY = stackY + 35;
      
      const drawStackEntry = (label: string, value: string, color: string, highlight: boolean) => {
        ctx.fillStyle = highlight ? `${color}33` : 'rgba(100, 116, 139, 0.1)';
        ctx.fillRect(stackX + 10, stackRowY, stackWidth - 20, 22);
        ctx.strokeStyle = highlight ? color : '#64748b';
        ctx.lineWidth = highlight ? 2 : 1;
        ctx.strokeRect(stackX + 10, stackRowY, stackWidth - 20, 22);
        
        ctx.fillStyle = highlight ? color : '#94a3b8';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(label, stackX + 16, stackRowY + 9);
        
        ctx.fillStyle = highlight ? '#fff' : '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(value, stackX + 16, stackRowY + 18);
        
        stackRowY += 26;
      };
      
      drawStackEntry('OVERFLOW JUNK', '[AAAA...×64 bytes buffer overflow]', '#ef4444', false);
      drawStackEntry('→ GADGET 1 ADDR', gadget1Valid ? '0x080483aa (pop eax; ret)' : 'Not set', '#22c55e', gadget1Valid);
      drawStackEntry('→ EAX DATA', eaxValueValid ? `0xDEADBEEF (${eaxValue})` : 'Not set', '#22c55e', eaxValueValid);
      drawStackEntry('→ GADGET 2 ADDR', gadget2Valid ? '0x080483b1 (pop ebx; ret)' : 'Not set', '#22c55e', gadget2Valid);
      drawStackEntry('→ EBX DATA', '[target_address for write operation]', '#6b7280', false);
      drawStackEntry('→ GADGET 3 ADDR', gadget3Valid ? '0x08048410 (mov [ebx], eax; ret)' : 'Not set', '#22c55e', gadget3Valid);
      drawStackEntry('CHAIN ORDER (MODELED)', 'G1 load → G2 dest → G3 store (not simulated)', '#3b82f6', chainStructureValid);
      
      const progressX = boxX + 20;
      const progressY = gadgetY + gadgetHeight + 10;
      
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(progressX, progressY, 680, 36);
      ctx.strokeStyle = allSuccess ? '#22c55e' : (chainStructureValid ? '#f59e0b' : '#6b7280');
      ctx.lineWidth = 1;
      ctx.strokeRect(progressX, progressY, 680, 36);
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#3b82f6';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('ROP CHAIN STATUS', progressX + 10, progressY + 12);
      
      const status = `[1]G1:${gadget1Valid?'✓':'✗'} [2]G2:${gadget2Valid?'✓':'✗'} [3]G3:${gadget3Valid?'✓':'✗'} [4]EAX:${eaxValueValid?'✓':'✗'} [5]LEN:${chainLengthValid?'✓':'✗'} [6]CHAIN:${chainStructureValid?'✓':'✗'} [7]SUCCESS:${ropSuccess?'✓':'✗'}`;
      ctx.fillStyle = allSuccess ? '#22c55e' : '#94a3b8';
      ctx.font = '10px monospace';
      ctx.fillText(status, progressX + 10, progressY + 26);
      
      ctx.textAlign = 'center';
      ctx.fillStyle = allSuccess ? '#22c55e' : '#3b82f6';
      ctx.font = '10px monospace';
      const ropTip = allSuccess
        ? 'ROP LAYOUT COMPLETE: Gadget roles selected and ordered → Chain addresses match the load/destination/store sequence → Operands and the memory write are not simulated'
        : 'ROP TECHNIQUE: Select a gadget for each role (load value, load destination, store) → Arrange them in order in the ROP builder → The simulator checks gadget addresses and order only';
      drawWrappedCenteredText(ctx, ropTip, boxX + boxWidth / 2, progressY + 60, 760, 12);
      ctx.textAlign = 'left';
      } catch (error) {
        console.error('[GameCanvas] Level 37 render error:', error);
        ctx.fillStyle = '#ef4444';
        ctx.font = '12px monospace';
        ctx.fillText('RENDER ERROR - Check console (F12)', 100, 100);
      }
    }

    if (gameState.level === 38) {
      try {
      const uafX = 45, uafY = 25;
      
      const freedObj = parseInt((gameState.baseAddress || 'B7F00000').replace('0x', ''), 16);
      const newObj = parseInt((gameState.libcBase || '00000000').replace('0x', ''), 16);
      const vtablePtr = parseInt((gameState.eip || '00000000').replace('0x', ''), 16);
      const objectSize = gameState.sortValue1 || 0;
      const reuseCount = gameState.sortValue2 || 0;
      const fakeVtable = gameState.payload || '';
      const heapObjs = gameState.heap || [];
      const uafSuccess = gameState.isAdmin === true;
      
      const expectedFreedObj = 0xB7F00000;
      const expectedVtable = 0xDEADBEEF;
      const expectedSize = 64;
      
      const freedObjValid = freedObj === expectedFreedObj;
      const newObjValid = newObj === expectedFreedObj;
      const addressMatch = freedObjValid && newObjValid;
      const vtableHijacked = vtablePtr === expectedVtable;
      const sizeValid = objectSize === expectedSize;
      const reuseValid = reuseCount >= 1;
      const fakeVtableValid = fakeVtable.toLowerCase().includes('deadbeef');
      const heapValid = heapObjs.some(h => h.id === 'fake_vtable' && h.active === true && h.size === 64);
      const allSuccess = addressMatch && vtableHijacked && sizeValid && reuseValid && fakeVtableValid && heapValid && uafSuccess;
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#a855f7';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        allSuccess ? '[ UAF EXPLOIT COMPLETE - VTABLE HIJACKED - CODE EXECUTION ACHIEVED ]' : '[ USE-AFTER-FREE - HEAP REUSE - VTABLE HIJACKING ]',
        400,
        uafY - 3
      );
      ctx.textAlign = 'left';
      
      const boxWidth = 720, boxHeight = 280;
      const boxX = uafX, boxY = uafY;
      
      ctx.fillStyle = allSuccess ? 'rgba(34, 197, 94, 0.1)' : 'rgba(168, 85, 247, 0.1)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#a855f7';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 22);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#a855f7';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('USE-AFTER-FREE - HEAP REUSE - VTABLE HIJACKING - TEMPORAL MEMORY CORRUPTION', boxX + 90, boxY + 15);
      
      const timelineX = boxX + 20;
      const timelineY = boxY + 40;
      const timelineWidth = 680;
      const timelineHeight = 80;
      
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(timelineX, timelineY, timelineWidth, timelineHeight);
      ctx.strokeStyle = addressMatch ? '#22c55e' : '#a855f7';
      ctx.lineWidth = 1;
      ctx.strokeRect(timelineX, timelineY, timelineWidth, timelineHeight);
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#a855f7';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('HEAP MEMORY TIMELINE - OBJECT LIFECYCLE', timelineX + 200, timelineY + 14);
      
      const stageWidth = 210;
      let stageX = timelineX + 15;
      const stageY = timelineY + 30;
      
      const drawTimelineStage = (title: string, content: string[], status: boolean, color: string) => {
        ctx.fillStyle = status ? `${color}33` : 'rgba(100, 116, 139, 0.1)';
        ctx.fillRect(stageX, stageY, stageWidth, 42);
        ctx.strokeStyle = status ? color : '#64748b';
        ctx.lineWidth = status ? 2 : 1;
        ctx.strokeRect(stageX, stageY, stageWidth, 42);
        
        ctx.fillStyle = status ? color : '#94a3b8';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(title, stageX + 6, stageY + 10);
        
        ctx.fillStyle = status ? '#fff' : '#cbd5e1';
        ctx.font = '10px monospace';
        content.forEach((line, idx) => {
          ctx.fillText(line, stageX + 6, stageY + 22 + (idx * 8));
        });
        
        stageX += stageWidth + 10;
      };
      
      drawTimelineStage('1. ALLOCATION', [`new Player()`, `Addr: 0x${freedObj.toString(16).toUpperCase()}`, `Size: ${objectSize} bytes`, `vtable → 0x08048000`], freedObjValid, '#3b82f6');
      drawTimelineStage('2. FREE', [`delete ptr`, `Memory released`, `Dangling ptr: 0x${freedObj.toString(16).toUpperCase()}`, `Heap: Available`], freedObjValid, '#f59e0b');
      drawTimelineStage('3. REUSE', [`new FakeObject()`, `Addr: 0x${newObj.toString(16).toUpperCase()}`, `${addressMatch ? 'SAME ADDRESS!' : 'Different addr'}`, `vtable → 0x${vtablePtr.toString(16).toUpperCase()}`], addressMatch && vtableHijacked, allSuccess ? '#22c55e' : '#ef4444');
      
      const vtableX = boxX + 20;
      const vtableY = timelineY + timelineHeight + 15;
      const vtableWidth = 320;
      const vtableHeight = 120;
      
      ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
      ctx.fillRect(vtableX, vtableY, vtableWidth, vtableHeight);
      ctx.strokeStyle = vtableHijacked ? '#22c55e' : '#6b7280';
      ctx.lineWidth = 1;
      ctx.strokeRect(vtableX, vtableY, vtableWidth, vtableHeight);
      
      ctx.fillStyle = vtableHijacked ? '#22c55e' : '#a855f7';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('VTABLE STRUCTURE - FUNCTION DISPATCH', vtableX + 30, vtableY + 14);
      
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px monospace';
      ctx.fillText(`Object @ 0x${newObj.toString(16).toUpperCase().padStart(8, '0')}:`, vtableX + 10, vtableY + 30);
      ctx.fillText(`  [+0x00] vtable_ptr → 0x${vtablePtr.toString(16).toUpperCase().padStart(8, '0')}`, vtableX + 10, vtableY + 42);
      ctx.fillText(`  [+0x04] data...`, vtableX + 10, vtableY + 54);
      
      ctx.fillStyle = vtableHijacked ? '#22c55e' : '#94a3b8';
      ctx.font = '10px monospace';
      ctx.fillText(`Vtable @ 0x${vtablePtr.toString(16).toUpperCase().padStart(8, '0')}:`, vtableX + 10, vtableY + 72);
      ctx.fillText(`  [+0x00] render() → ${vtableHijacked ? 'SHELLCODE!' : 'Normal func'}`, vtableX + 10, vtableY + 84);
      ctx.fillText(`  [+0x04] update() → ${vtableHijacked ? 'SHELLCODE!' : 'Normal func'}`, vtableX + 10, vtableY + 96);
      ctx.fillText(`  [+0x08] destroy() → ${vtableHijacked ? 'SHELLCODE!' : 'Normal func'}`, vtableX + 10, vtableY + 108);
      
      const statusX = vtableX + vtableWidth + 20;
      const statusY = vtableY;
      const statusWidth = 340;
      
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(statusX, statusY, statusWidth, vtableHeight);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#6b7280';
      ctx.lineWidth = 1;
      ctx.strokeRect(statusX, statusY, statusWidth, vtableHeight);
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#a855f7';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('UAF EXPLOITATION PROGRESS', statusX + 80, statusY + 14);
      
      const stages = [
        { num: 1, text: `FREED_OBJ = 0x${freedObj.toString(16).toUpperCase()}`, ok: freedObjValid },
        { num: 2, text: `NEW_OBJ = 0x${newObj.toString(16).toUpperCase()} ${addressMatch?'✓MATCH':'✗'}`, ok: newObjValid },
        { num: 3, text: `VTABLE_PTR = 0x${vtablePtr.toString(16).toUpperCase()}`, ok: vtableHijacked },
        { num: 4, text: `OBJECT_SIZE = ${objectSize} bytes`, ok: sizeValid },
        { num: 5, text: `REUSE_COUNT = ${reuseCount}`, ok: reuseValid },
        { num: 6, text: `FAKE_VTABLE = ${fakeVtable.length > 0 ? fakeVtable.substring(0, 12)+'...' : 'empty'}`, ok: fakeVtableValid },
        { num: 7, text: `HEAP: ${heapValid ? 'fake_vtable allocated' : 'waiting...'}`, ok: heapValid }
      ];
      
      let stageRowY = statusY + 30;
      stages.forEach((stage) => {
        ctx.fillStyle = stage.ok ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`[${stage.num}]`, statusX + 8, stageRowY);
        ctx.fillText(stage.ok ? '✓' : '✗', statusX + 22, stageRowY);
        
        ctx.fillStyle = stage.ok ? '#94a3b8' : '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(stage.text, statusX + 32, stageRowY);
        
        stageRowY += 12;
      });
      
      const infoX = boxX + 20;
      const infoY = vtableY + vtableHeight + 10;
      
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(infoX, infoY, 680, 24);
      ctx.strokeStyle = allSuccess ? '#22c55e' : (heapValid ? '#f59e0b' : '#6b7280');
      ctx.lineWidth = 1;
      ctx.strokeRect(infoX, infoY, 680, 24);
      
      ctx.fillStyle = allSuccess ? '#22c55e' : '#a855f7';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('HEAP FENG SHUI - MEMORY REUSE TECHNIQUE', infoX + 10, infoY + 11);
      
      if (allSuccess) {
        ctx.fillStyle = '#22c55e';
        ctx.font = '10px monospace';
        ctx.fillText('SUCCESS: Freed object reused → Fake vtable allocated → Old pointer calls method → CPU jumps to hijacked vtable → Code execution!', infoX + 10, infoY + 20);
      } else {
        ctx.fillStyle = '#6b7280';
        ctx.font = '10px monospace';
        const nextStep = !freedObjValid ? 'Read FREED_OBJ from the heap layout' :
                        !newObjValid ? 'Reuse the freed object address for NEW_OBJ' :
                        !vtableHijacked ? 'Set VTABLE_PTR to the forged table' :
                        !sizeValid ? 'Match OBJECT_SIZE to the freed allocation' :
                        !reuseValid ? 'Record REUSE_COUNT' :
                        !fakeVtableValid ? 'Craft FAKE_VTABLE payload with the hijack marker' :
                        !heapValid ? 'Allocate heap object "fake_vtable" (SystemMonitor > Heap View)' : 'Complete!';
        ctx.fillText(`NEXT: ${nextStep}`, infoX + 10, infoY + 20);
      }
      
      ctx.textAlign = 'center';
      ctx.fillStyle = allSuccess ? '#22c55e' : '#a855f7';
      ctx.font = '10px monospace';
      const uafTip = allSuccess
        ? 'UAF COMPLETE: Temporal memory corruption → Dangling pointer + Heap reuse → Type confusion → Vtable hijacked → Arbitrary code execution → Modern browsers still vulnerable to UAF'
        : 'UAF TECHNIQUE: Free object (dangling ptr) → Allocate at same address (heap feng shui) → Old pointer accesses new object (type confusion) → Fake vtable hijack → Code execution';
      drawWrappedCenteredText(ctx, uafTip, boxX + boxWidth / 2, infoY + 48, 760, 12);
      ctx.textAlign = 'left';
      } catch (error) {
        console.error('[GameCanvas] Level 38 render error:', error);
        ctx.fillStyle = '#ef4444';
        ctx.font = '12px monospace';
        ctx.fillText('RENDER ERROR - Check console (F12)', 100, 100);
      }
    }

    if (gameState.level === 39) {
      const heapX = 45, heapY = 25;
      const chunkA = parseInt((gameState.baseAddress || '08100000').replace('0x', ''), 16);
      const freedA1 = parseInt((gameState.libcBase || '00000000').replace('0x', ''), 16);
      const freedA2 = parseInt((gameState.eip || '00000000').replace('0x', ''), 16);
      const fastbinSize = gameState.sortValue1 || 0;
      const freeCount = gameState.sortValue2 || 0;
      const freePattern = gameState.payload || '';
      const heapObjs = gameState.heap || [];
      const doubleFreeSuccess = gameState.isAdmin === true;
      const expectedChunk = 0x08100000;
      const chunkAValid = chunkA === expectedChunk;
      const freedA1Valid = freedA1 === expectedChunk;
      const freedA2Valid = freedA2 === expectedChunk;
      const addressMatch = chunkAValid && freedA1Valid && freedA2Valid;
      const sizeValid = fastbinSize === 64;
      const countValid = freeCount >= 2;
      const patternValid = freePattern.toLowerCase().includes('a->b->a');
      const heapValid = heapObjs.some(h => h.id === 'fastbin_poison' && h.active === true && h.size === 64);
      const allSuccess = addressMatch && sizeValid && countValid && patternValid && heapValid && doubleFreeSuccess;
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ec4899';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(allSuccess ? '[ DOUBLE FREE COMPLETE - FASTBIN POISONED - OVERLAPPING ALLOCATIONS ]' : '[ DOUBLE FREE - FASTBIN CORRUPTION - HEAP EXPLOITATION ]', 400, heapY - 3);
      ctx.textAlign = 'left';
      const boxWidth = 720, boxHeight = 270;
      const boxX = heapX, boxY = heapY;
      ctx.fillStyle = allSuccess ? 'rgba(34, 197, 94, 0.1)' : 'rgba(236, 72, 153, 0.1)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#ec4899';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 22);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ec4899';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('DOUBLE FREE EXPLOITATION - FASTBIN METADATA CORRUPTION', boxX + 150, boxY + 15);
      const freeListX = boxX + 20, freeListY = boxY + 40;
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(freeListX, freeListY, 680, 110);
      ctx.strokeStyle = addressMatch ? '#22c55e' : '#ec4899';
      ctx.lineWidth = 1;
      ctx.strokeRect(freeListX, freeListY, 680, 110);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ec4899';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('FASTBIN FREELIST CORRUPTION SEQUENCE', freeListX + 200, freeListY + 14);
      const seqWidth = 210;
      let seqX = freeListX + 15;
      const seqY = freeListY + 30;
      const drawFreeSeq = (title: string, content: string[], status: boolean, color: string) => {
        ctx.fillStyle = status ? `${color}33` : 'rgba(100, 116, 139, 0.1)';
        ctx.fillRect(seqX, seqY, seqWidth, 68);
        ctx.strokeStyle = status ? color : '#64748b';
        ctx.lineWidth = status ? 2 : 1;
        ctx.strokeRect(seqX, seqY, seqWidth, 68);
        ctx.fillStyle = status ? color : '#94a3b8';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(title, seqX + 6, seqY + 10);
        ctx.fillStyle = status ? '#fff' : '#cbd5e1';
        ctx.font = '10px monospace';
        content.forEach((line, idx) => { ctx.fillText(line, seqX + 6, seqY + 22 + (idx * 9)); });
        seqX += seqWidth + 10;
      };
      drawFreeSeq('1. FIRST FREE', [`free(A) @ 0x${chunkA.toString(16).toUpperCase()}`, `Freelist: HEAD→A→NULL`, `FD pointer: A→NULL`, `Size: ${fastbinSize} bytes`], freedA1Valid, '#3b82f6');
      drawFreeSeq('2. INTERLEAVE', [`free(B) @ different addr`, `Freelist: HEAD→B→A→NULL`, `Bypass double-free check`, `FD pointer: B→A`], freedA1Valid, '#f59e0b');
      drawFreeSeq('3. DOUBLE FREE', [`free(A) @ 0x${chunkA.toString(16).toUpperCase()}`, `Circular: HEAD→A→B→A...`, `${addressMatch ? 'MATCH!' : 'Mismatch'}`, `Freelist corrupted!`], addressMatch && patternValid, allSuccess ? '#22c55e' : '#ef4444');
      const statusX = freeListX, statusY = freeListY + 120;
      ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
      ctx.fillRect(statusX, statusY, 680, 100);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#6b7280';
      ctx.lineWidth = 1;
      ctx.strokeRect(statusX, statusY, 680, 100);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ec4899';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('EXPLOITATION PROGRESS - FASTBIN POISONING', statusX + 180, statusY + 14);
      const stages = [
        { num: 1, text: `CHUNK_A = 0x${chunkA.toString(16).toUpperCase()}`, ok: chunkAValid },
        { num: 2, text: `FREED_A_1 = 0x${freedA1.toString(16).toUpperCase()}`, ok: freedA1Valid },
        { num: 3, text: `FREED_A_2 = 0x${freedA2.toString(16).toUpperCase()} ${addressMatch?'✓':'✗'}`, ok: freedA2Valid },
        { num: 4, text: `FASTBIN_SIZE = ${fastbinSize} bytes`, ok: sizeValid },
        { num: 5, text: `FREE_COUNT = ${freeCount}+`, ok: countValid },
        { num: 6, text: `PATTERN = ${freePattern.length > 0 ? freePattern : 'empty'}`, ok: patternValid },
        { num: 7, text: `HEAP: ${heapValid ? 'fastbin_poison allocated' : 'waiting...'}`, ok: heapValid }
      ];
      let stageRowY = statusY + 30;
      stages.forEach((stage) => {
        ctx.fillStyle = stage.ok ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`[${stage.num}]`, statusX + 10, stageRowY);
        ctx.fillText(stage.ok ? '✓' : '✗', statusX + 26, stageRowY);
        ctx.fillStyle = stage.ok ? '#94a3b8' : '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(stage.text, statusX + 38, stageRowY);
        stageRowY += 10;
      });
      ctx.textAlign = 'center';
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ec4899';
      ctx.font = '10px monospace';
      const tip39 = allSuccess ? 'FASTBIN POISONING: Circular freelist created → malloc()×3 returns A,B,A (overlap) → Modify A corrupts future allocations → Arbitrary address allocation primitive'        : 'TECHNIQUE: free(A) → free(B) → free(A) → Circular freelist → Next mallocs return overlapping chunks → Heap metadata control';
      drawWrappedCenteredText(ctx, tip39, boxX + boxWidth / 2, boxY + boxHeight + 24, 760, 12);
      ctx.textAlign = 'left';
    }

    if (gameState.level === 40) {
      const overflowX = 45, overflowY = 25;
      const calcSize = gameState.sortValue1 || 0;
      const allocSize = gameState.sortValue2 || 0;
      const elementCount = parseInt((gameState.baseAddress || '00000000').replace('0x', ''), 16);
      const elementSize = parseInt((gameState.libcBase || '00000000').replace('0x', ''), 16);
      const multResult = parseInt((gameState.eip || '00000000').replace('0x', ''), 16);
      const overflowData = gameState.payload || '';
      const stackData = gameState.stack || [];
      const overflowSuccess = gameState.isAdmin === true;
      const calcValid = calcSize > 4000000000;
      const allocValid = allocSize < 1000 && allocSize > 0;
      const payloadValid = overflowData.toLowerCase().includes('overflow');
      const stackValid = stackData.includes('OVERFLOW');
      const allSuccess = calcValid && allocValid && payloadValid && stackValid && overflowSuccess;
      ctx.fillStyle = allSuccess ? '#22c55e' : '#f59e0b';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(allSuccess ? '[ INTEGER OVERFLOW COMPLETE - ARITHMETIC WRAPAROUND - SIZE CHECK BYPASSED ]' : '[ INTEGER OVERFLOW - 32-BIT WRAPAROUND - SECURITY BYPASS ]', 400, overflowY - 3);
      ctx.textAlign = 'left';
      const boxWidth = 720, boxHeight = 270;
      const boxX = overflowX, boxY = overflowY;
      ctx.fillStyle = allSuccess ? 'rgba(34, 197, 94, 0.1)' : 'rgba(245, 158, 11, 0.1)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#f59e0b';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 22);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#f59e0b';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('INTEGER OVERFLOW - ARITHMETIC WRAPAROUND - 32-BIT BOUNDARY', boxX + 150, boxY + 15);
      const mathX = boxX + 20, mathY = boxY + 40;
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(mathX, mathY, 480, 180);
      ctx.strokeStyle = calcValid ? '#22c55e' : '#f59e0b';
      ctx.lineWidth = 1;
      ctx.strokeRect(mathX, mathY, 480, 180);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#f59e0b';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('OVERFLOW MATHEMATICS - MODULO 2^32 WRAPAROUND', mathX + 80, mathY + 14);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('CALCULATION:', mathX + 10, mathY + 35);
      ctx.font = '10px monospace';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(`size product = CALC_SIZE (32-bit unsigned)`, mathX + 10, mathY + 50);
      ctx.fillText(`CALC_SIZE = ${calcSize} (0x${(calcSize >>> 0).toString(16).toUpperCase()})`, mathX + 10, mathY + 65);
      const wrapped = calcSize % 4294967296;
      ctx.fillText(`display-only count × size = 0x${((elementCount * elementSize) >>> 0).toString(16).toUpperCase()}`, mathX + 10, mathY + 80);
      ctx.fillStyle = calcValid ? '#22c55e' : '#f59e0b';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(`WRAPAROUND: ${calcSize} % 2^32 = ${wrapped}`, mathX + 10, mathY + 100);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '10px monospace';
      ctx.fillText(`Result: ${wrapped} bytes (${wrapped < 1000 ? 'BYPASSES CHECK' : 'too large'})`, mathX + 10, mathY + 115);
      ctx.fillText(`Allocated: ${allocSize} bytes`, mathX + 10, mathY + 130);
      ctx.fillText(`Actual copy: ${calcSize} bytes → HEAP OVERFLOW!`, mathX + 10, mathY + 145);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(allSuccess ? '✓ SIZE CHECK BYPASSED - OVERFLOW TRIGGERED' : '✗ Overflow conditions not met', mathX + 10, mathY + 165);
      const statusX = mathX + 500, statusY = mathY;
      ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
      ctx.fillRect(statusX, statusY, 200, 180);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#6b7280';
      ctx.lineWidth = 1;
      ctx.strokeRect(statusX, statusY, 200, 180);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#f59e0b';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('STATUS', statusX + 70, statusY + 14);
      const stages40 = [
        { text: `CALC_SIZE`, val: `${calcSize}`, ok: calcValid },
        { text: `ALLOC_SIZE`, val: `${allocSize}`, ok: allocValid },
        { text: `ELEMENT_COUNT`, val: `0x${elementCount.toString(16)}`, ok: true },
        { text: `ELEMENT_SIZE`, val: `0x${elementSize.toString(16)}`, ok: true },
        { text: `MULT_RESULT`, val: `0x${multResult.toString(16)}`, ok: true },
        { text: `PAYLOAD`, val: payloadValid ? 'OVERFLOW' : 'empty', ok: payloadValid },
        { text: `STACK`, val: stackValid ? 'OVERFLOW' : 'empty', ok: stackValid }
      ];
      let sy = statusY + 30;
      stages40.forEach((s) => {
        ctx.fillStyle = s.ok ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(s.ok ? '✓' : '✗', statusX + 8, sy);
        ctx.fillStyle = s.ok ? '#94a3b8' : '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(`${s.text}: ${s.val}`, statusX + 18, sy);
        sy += 20;
      });
      ctx.textAlign = 'center';
      ctx.fillStyle = allSuccess ? '#22c55e' : '#f59e0b';
      ctx.font = '10px monospace';
      const tip40 = allSuccess ? 'OVERFLOW EXPLOIT: Large 32-bit product → wraparound → Small allocation → oversized copy → Heap corruption → Arbitrary write primitive'        : 'TECHNIQUE: 32-bit size product overflows → Wraps to small value → Bypasses size checks → Oversized copy into small buffer → Heap overflow';
      drawWrappedCenteredText(ctx, tip40, boxX + boxWidth / 2, boxY + boxHeight - 10, 760, 12);
      ctx.textAlign = 'left';
    }

    if (gameState.level === 41) {
      const fmtX = 45, fmtY = 25;
      const targetAddr = parseInt((gameState.baseAddress || '00000000').replace('0x', ''), 16);
      const writeValue = gameState.sortValue1 || 0;
      const stackOffset = gameState.sortValue2 || 0;
      const printfAddr = parseInt((gameState.libcBase || 'B7E49020').replace('0x', ''), 16);
      const gotEntry = parseInt((gameState.eip || '08049000').replace('0x', ''), 16);
      const formatStr = gameState.payload || '';
      const heapObjs = gameState.heap || [];
      const writeSuccess = gameState.isAdmin === true;
      const expectedTarget = 0x08049A10;
      const targetValid = targetAddr === expectedTarget;
      const writeValid = writeValue >= 100 && writeValue <= 65535;
      const offsetValid = stackOffset >= 4 && stackOffset <= 12;
      const formatValid = formatStr.toLowerCase().includes('%n');
      const heapValid = heapObjs.some(h => h.id === 'format_write' && h.active === true);
      const allSuccess = targetValid && writeValid && offsetValid && formatValid && heapValid && writeSuccess;
      ctx.fillStyle = allSuccess ? '#22c55e' : '#8b5cf6';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(allSuccess ? '[ FORMAT STRING COMPLETE - ARBITRARY WRITE - ADMIN FLAG OVERWRITTEN ]' : '[ FORMAT STRING VULNERABILITY - PRINTF EXPLOITATION ]', 400, fmtY - 3);
      ctx.textAlign = 'left';
      const boxWidth = 720, boxHeight = 270;
      const boxX = fmtX, boxY = fmtY;
      ctx.fillStyle = allSuccess ? 'rgba(34, 197, 94, 0.1)' : 'rgba(139, 92, 246, 0.1)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#8b5cf6';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 22);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#8b5cf6';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('FORMAT STRING ARBITRARY WRITE - %n SPECIFIER EXPLOITATION', boxX + 140, boxY + 15);
      const stackX = boxX + 20, stackY = boxY + 40;
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(stackX, stackY, 450, 180);
      ctx.strokeStyle = targetValid ? '#22c55e' : '#8b5cf6';
      ctx.lineWidth = 1;
      ctx.strokeRect(stackX, stackY, 450, 180);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#8b5cf6';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('STACK LAYOUT - PRINTF FORMAT STRING ATTACK', stackX + 80, stackY + 14);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px monospace';
      ctx.fillText('printf(user_input) - NO FORMAT STRING!', stackX + 10, stackY + 35);
      ctx.fillText(`Stack offset ${stackOffset}: TARGET_ADDR (0x${targetAddr.toString(16).toUpperCase()})`, stackX + 10, stackY + 50);
      ctx.fillText(`Format string: "${formatStr.length > 40 ? formatStr.substring(0, 40)+'...' : formatStr}"`, stackX + 10, stackY + 65);
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('FORMAT SPECIFIERS:', stackX + 10, stackY + 85);
      ctx.fillText('%x - Read 4 bytes from stack (leak memory)', stackX + 10, stackY + 100);
      ctx.fillText('%p - Read pointer from stack (ASLR bypass)', stackX + 10, stackY + 112);
      ctx.fillText('%n - Write bytes-printed-so-far to address', stackX + 10, stackY + 124);
      ctx.fillText('%Nx - Padding (prints N chars, controls write value)', stackX + 10, stackY + 136);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#8b5cf6';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(`EXPLOIT: %${writeValue}x%${stackOffset}$n → Writes ${writeValue} to 0x${targetAddr.toString(16).toUpperCase()}`, stackX + 10, stackY + 155);
      ctx.fillStyle = formatValid ? '#22c55e' : '#ef4444';
      ctx.fillText(formatValid ? '✓ FORMAT STRING CONTAINS %n - WRITE PRIMITIVE ACTIVE' : '✗ Missing %n specifier', stackX + 10, stackY + 170);
      const statusX = stackX + 470, statusY = stackY;
      ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
      ctx.fillRect(statusX, statusY, 230, 180);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#6b7280';
      ctx.lineWidth = 1;
      ctx.strokeRect(statusX, statusY, 230, 180);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#8b5cf6';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('WRITE STATUS', statusX + 70, statusY + 14);
      const stages41 = [
        { text: `TARGET`, val: `0x${targetAddr.toString(16).toUpperCase()}`, ok: targetValid },
        { text: `WRITE_VALUE`, val: `${writeValue}`, ok: writeValid },
        { text: `STACK_OFFSET`, val: `${stackOffset}`, ok: offsetValid },
        { text: `PRINTF`, val: `0x${printfAddr.toString(16).toUpperCase().substring(0,6)}`, ok: true },
        { text: `ADMIN_FLAG_SLOT`, val: `0x${gotEntry.toString(16).toUpperCase().substring(0,6)}`, ok: true },
        { text: `FORMAT_STR`, val: formatValid ? 'Valid' : 'Invalid', ok: formatValid },
        { text: `HEAP`, val: heapValid ? 'Allocated' : 'Waiting', ok: heapValid }
      ];
      let sy41 = statusY + 30;
      stages41.forEach((s) => {
        ctx.fillStyle = s.ok ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(s.ok ? '✓' : '✗', statusX + 8, sy41);
        ctx.fillStyle = s.ok ? '#94a3b8' : '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(`${s.text}: ${s.val}`, statusX + 18, sy41);
        sy41 += 24;
      });
      ctx.textAlign = 'center';
      ctx.fillStyle = allSuccess ? '#22c55e' : '#8b5cf6';
      ctx.font = '10px monospace';
      const tip41 = allSuccess ? 'FORMAT STRING EXPLOIT: printf(user_input) → %n writes to memory → Admin flag overwritten → WRITE_SUCCESS derived'        : 'TECHNIQUE: Craft format string with target address + padding + %n → Control bytes printed → Write arbitrary value to the admin flag';
      drawWrappedCenteredText(ctx, tip41, boxX + boxWidth / 2, boxY + boxHeight - 10, 760, 12);
      ctx.textAlign = 'left';
    }

    if (gameState.level === 42) {
      const pivotX = 45, pivotY = 25;
      const oldEsp = parseInt((gameState.baseAddress || 'BFFF0000').replace('0x', ''), 16);
      const newEsp = parseInt((gameState.libcBase || '00000000').replace('0x', ''), 16);
      const pivotGadget = parseInt((gameState.eip || '00000000').replace('0x', ''), 16);
      const heapAddr = gameState.sortValue1 || 0;
      const ropLength = gameState.sortValue2 || 0;
      const ropChain = gameState.activeROPChain || [];
      const pivotSuccess = gameState.isAdmin === true;
      const expectedGadget = 0x08048350;
      const oldEspValid = (oldEsp & 0xFFFF0000) === 0xBFFF0000;
      const newEspValid = (newEsp & 0xFFF00000) === 0x00500000;
      const gadgetValid = pivotGadget === expectedGadget;
      const heapValid = heapAddr >= 0x00500000 && heapAddr <= 0x00600000;
      const ropLenValid = ropLength >= 10;
      const chainValid = ropChain.length >= 6;
      const allSuccess = oldEspValid && newEspValid && gadgetValid && heapValid && ropLenValid && chainValid && pivotSuccess;
      ctx.fillStyle = allSuccess ? '#22c55e' : '#06b6d4';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(allSuccess ? '[ STACK PIVOT COMPLETE - PIVOT LAYOUT VALID - CHAIN LENGTH RECORDED ]' : '[ STACK PIVOTING - ESP MANIPULATION - CHAIN LENGTH CHECK ]', 400, pivotY - 3);
      ctx.textAlign = 'left';
      const boxWidth = 720, boxHeight = 270;
      const boxX = pivotX, boxY = pivotY;
      ctx.fillStyle = allSuccess ? 'rgba(34, 197, 94, 0.1)' : 'rgba(6, 182, 212, 0.1)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#06b6d4';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 22);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#06b6d4';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('STACK PIVOTING - ESP REDIRECTION - HEAP ROP CHAIN LENGTH CHECK', boxX + 140, boxY + 15);
      const memX = boxX + 20, memY = boxY + 40;
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(memX, memY, 480, 180);
      ctx.strokeStyle = newEspValid ? '#22c55e' : '#06b6d4';
      ctx.lineWidth = 1;
      ctx.strokeRect(memX, memY, 480, 180);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#06b6d4';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('MEMORY LAYOUT - STACK POINTER MANIPULATION', memX + 100, memY + 14);
      const drawMemRegion = (label: string, addr: string, y: number, active: boolean) => {
        ctx.fillStyle = active ? 'rgba(34, 197, 94, 0.2)' : 'rgba(100, 116, 139, 0.1)';
        ctx.fillRect(memX + 10, y, 460, 30);
        ctx.strokeStyle = active ? '#22c55e' : '#64748b';
        ctx.lineWidth = 1;
        ctx.strokeRect(memX + 10, y, 460, 30);
        ctx.fillStyle = active ? '#22c55e' : '#94a3b8';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(label, memX + 15, y + 12);
        ctx.fillStyle = active ? '#fff' : '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(addr, memX + 15, y + 24);
      };
      drawMemRegion('OLD STACK (Small buffer)', `ESP: 0x${oldEsp.toString(16).toUpperCase()} → Insufficient space for ROP chain`, memY + 35, oldEspValid && !allSuccess);
      drawMemRegion('PIVOT GADGET', `XCHG EAX,ESP; RET @ 0x${pivotGadget.toString(16).toUpperCase()} → Swap registers`, memY + 70, gadgetValid);
      drawMemRegion('NEW HEAP LOCATION', `ESP: 0x${newEsp.toString(16).toUpperCase()} → Large ROP chain (${ropChain.length} gadgets)`, memY + 105, newEspValid && allSuccess);
      drawMemRegion('ROP CHAIN (LENGTH ONLY)', `Chain length: ${ropLength} gadgets → Contents and execution are not simulated`, memY + 140, chainValid && allSuccess);
      const statusX = memX + 500, statusY = memY;
      ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
      ctx.fillRect(statusX, statusY, 200, 180);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#6b7280';
      ctx.lineWidth = 1;
      ctx.strokeRect(statusX, statusY, 200, 180);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#06b6d4';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('PIVOT STATUS', statusX + 55, statusY + 14);
      const stages42 = [
        { text: `OLD_ESP`, val: `0x${oldEsp.toString(16).toUpperCase().substring(0,8)}`, ok: oldEspValid },
        { text: `NEW_ESP`, val: `0x${newEsp.toString(16).toUpperCase().substring(0,8)}`, ok: newEspValid },
        { text: `GADGET`, val: `0x${pivotGadget.toString(16).toUpperCase()}`, ok: gadgetValid },
        { text: `HEAP_ADDR`, val: `${heapAddr}`, ok: heapValid },
        { text: `ROP_LEN`, val: `${ropLength}`, ok: ropLenValid },
        { text: `CHAIN`, val: `${ropChain.length} gadgets`, ok: chainValid },
        { text: `PIVOT`, val: pivotSuccess ? 'SUCCESS' : 'PENDING', ok: pivotSuccess }
      ];
      let sy42 = statusY + 30;
      stages42.forEach((s) => {
        ctx.fillStyle = s.ok ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(s.ok ? '✓' : '✗', statusX + 8, sy42);
        ctx.fillStyle = s.ok ? '#94a3b8' : '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(`${s.text}: ${s.val}`, statusX + 18, sy42);
        sy42 += 24;
      });
      ctx.textAlign = 'center';
      ctx.fillStyle = allSuccess ? '#22c55e' : '#06b6d4';
      ctx.font = '10px monospace';
      const tip42 = allSuccess ? 'PIVOT COMPLETE: Small buffer overflow → Overwrite RET with gadget → XCHG EAX,ESP → ESP=heap → Chain length recorded (execution not simulated)'        : 'TECHNIQUE: Find pivot gadget (XCHG/MOV/ADD ESP) → Overflow buffer → Redirect ESP to controlled heap → Record a chain of sufficient length (contents not simulated)';
      drawWrappedCenteredText(ctx, tip42, boxX + boxWidth / 2, boxY + boxHeight - 10, 760, 12);
      ctx.textAlign = 'left';
    }

    if (gameState.level === 43) {
      const relroX = 45, relroY = 25;
      const mallocHook = parseInt((gameState.baseAddress || '00000000').replace('0x', ''), 16);
      const freeHook = parseInt((gameState.libcBase || '00000000').replace('0x', ''), 16);
      const hookValue = parseInt((gameState.eip || '00000000').replace('0x', ''), 16);
      const hookCount = gameState.sortValue1 || 0;
      const overwriteSize = gameState.sortValue2 || 0;
      const relroLevel = gameState.payload || '';
      const heapObjs = gameState.heap || [];
      const hookSuccess = gameState.isAdmin === true;
      const expectedMalloc = 0xB7E5C768;
      const expectedFree = 0xB7E5C770;
      const expectedValue = 0xDEADBEEF;
      const mallocValid = mallocHook === expectedMalloc;
      const freeValid = freeHook === expectedFree;
      const valueValid = hookValue === expectedValue;
      const relroValid = relroLevel.toLowerCase().includes('full');
      const countValid = hookCount >= 2;
      const sizeValid = overwriteSize === 8;
      const heapValid = heapObjs.some(h => h.id === 'hooked_malloc' && h.active === true);
      const allSuccess = mallocValid && freeValid && valueValid && relroValid && countValid && sizeValid && heapValid && hookSuccess;
      ctx.fillStyle = allSuccess ? '#22c55e' : '#f97316';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(allSuccess ? '[ RELRO BYPASS COMPLETE - MALLOC HOOK OVERWRITTEN - CODE EXECUTION ]' : '[ FULL RELRO - HOOK OVERWRITE - GOT PROTECTION BYPASS ]', 400, relroY - 3);
      ctx.textAlign = 'left';
      const boxWidth = 720, boxHeight = 270;
      const boxX = relroX, boxY = relroY;
      ctx.fillStyle = allSuccess ? 'rgba(34, 197, 94, 0.1)' : 'rgba(249, 115, 22, 0.1)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#f97316';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 22);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#f97316';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('RELRO BYPASS - MALLOC HOOK OVERWRITE - ONE_GADGET TECHNIQUE', boxX + 140, boxY + 15);
      const gotX = boxX + 20, gotY = boxY + 40;
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(gotX, gotY, 480, 180);
      ctx.strokeStyle = mallocValid && freeValid ? '#22c55e' : '#f97316';
      ctx.lineWidth = 1;
      ctx.strokeRect(gotX, gotY, 480, 180);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#f97316';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('MEMORY PROTECTION - RELRO VS HOOKS', gotX + 120, gotY + 14);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px monospace';
      ctx.fillText('RELRO (Relocation Read-Only):', gotX + 10, gotY + 35);
      ctx.fillText('  - GOT (Global Offset Table) mapped read-only', gotX + 10, gotY + 48);
      ctx.fillText('  - Traditional GOT overwrite blocked', gotX + 10, gotY + 60);
      ctx.fillText(`  - Protection level: ${relroLevel.toUpperCase() || 'UNKNOWN'}`, gotX + 10, gotY + 72);
      ctx.fillStyle = relroValid ? '#f97316' : '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('BYPASS: glibc malloc hooks remain writable!', gotX + 10, gotY + 90);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '10px monospace';
      ctx.fillText(`__malloc_hook @ 0x${mallocHook.toString(16).toUpperCase()}`, gotX + 10, gotY + 105);
      ctx.fillText(`__free_hook   @ 0x${freeHook.toString(16).toUpperCase()}`, gotX + 10, gotY + 117);
      ctx.fillText(`Hook value:     0x${hookValue.toString(16).toUpperCase()} (one_gadget/system)`, gotX + 10, gotY + 129);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('EXPLOITATION: Heap overflow → Overwrite hook → malloc() called → Jumps to one_gadget → Shell!', gotX + 10, gotY + 150);
      ctx.fillStyle = valueValid ? '#22c55e' : '#ef4444';
      ctx.fillText(valueValid ? '✓ HOOK OVERWRITTEN - NEXT MALLOC TRIGGERS SHELLCODE' : '✗ Hook not overwritten', gotX + 10, gotY + 165);
      const statusX = gotX + 500, statusY = gotY;
      ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
      ctx.fillRect(statusX, statusY, 200, 180);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#6b7280';
      ctx.lineWidth = 1;
      ctx.strokeRect(statusX, statusY, 200, 180);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#f97316';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('HOOK STATUS', statusX + 60, statusY + 14);
      const stages43 = [
        { text: `MALLOC_HOOK`, val: `0x${mallocHook.toString(16).toUpperCase().substring(0,8)}`, ok: mallocValid },
        { text: `FREE_HOOK`, val: `0x${freeHook.toString(16).toUpperCase().substring(0,8)}`, ok: freeValid },
        { text: `HOOK_VALUE`, val: `0x${hookValue.toString(16).toUpperCase()}`, ok: valueValid },
        { text: `RELRO`, val: relroLevel || 'NONE', ok: relroValid },
        { text: `HOOK_COUNT`, val: `${hookCount}`, ok: countValid },
        { text: `SIZE`, val: `${overwriteSize} bytes`, ok: sizeValid },
        { text: `HEAP`, val: heapValid ? 'Hooked' : 'Waiting', ok: heapValid }
      ];
      let sy43 = statusY + 30;
      stages43.forEach((s) => {
        ctx.fillStyle = s.ok ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(s.ok ? '✓' : '✗', statusX + 8, sy43);
        ctx.fillStyle = s.ok ? '#94a3b8' : '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(`${s.text}: ${s.val}`, statusX + 18, sy43);
        sy43 += 24;
      });
      ctx.textAlign = 'center';
      ctx.fillStyle = allSuccess ? '#22c55e' : '#f97316';
      ctx.font = '10px monospace';
      const tip43 = allSuccess ? 'RELRO BYPASS (MODELED): GOT locked → hook slots selected → hook values written → hooked allocation labeled → HOOK_SUCCESS derived (execution not simulated)'        : 'TECHNIQUE: FULL RELRO protects the GOT → locate the writable libc hook slots → record both addresses, the hijack value, the label and the hooked allocation';
      drawWrappedCenteredText(ctx, tip43, boxX + boxWidth / 2, boxY + boxHeight - 10, 760, 12);
      ctx.textAlign = 'left';
    }

    if (gameState.level === 44) {
      const kernelX = 45, kernelY = 25;
      const {
        credStruct,
        uid,
        gid,
        caps,
        ringLevel,
        rootPayload,
        kernelMode,
        rootSuccess,
        credValid,
        uidRoot,
        gidRoot,
        capsAll,
        ring0,
        payloadValid,
        allSuccess,
      } = level44CanvasState(gameState);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(allSuccess ? '[ RING 0 ACHIEVED - KERNEL MODE - ROOT CREDENTIALS - SYSTEM COMPROMISED ]' : '[ KERNEL EXPLOITATION - PRIVILEGE ESCALATION - RING 0 ACCESS ]', 400, kernelY - 3);
      ctx.textAlign = 'left';
      const boxWidth = 720, boxHeight = 270;
      const boxX = kernelX, boxY = kernelY;
      ctx.fillStyle = allSuccess ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 22);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('KERNEL EXPLOITATION - RING 0 PRIVILEGE ESCALATION - CRED STRUCTURE MANIPULATION', boxX + 90, boxY + 15);
      const ringX = boxX + 20, ringY = boxY + 40;
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(ringX, ringY, 480, 180);
      ctx.strokeStyle = ring0 ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 1;
      ctx.strokeRect(ringX, ringY, 480, 180);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('CPU PROTECTION RINGS - PRIVILEGE LEVELS', ringX + 110, ringY + 14);
      const drawRing = (level: number, label: string, desc: string, y: number, active: boolean) => {
        ctx.fillStyle = active ? 'rgba(239, 68, 68, 0.3)' : 'rgba(100, 116, 139, 0.1)';
        ctx.fillRect(ringX + 10, y, 460, 22);
        ctx.strokeStyle = active ? '#ef4444' : '#64748b';
        ctx.lineWidth = active ? 2 : 1;
        ctx.strokeRect(ringX + 10, y, 460, 22);
        ctx.fillStyle = active ? '#ef4444' : '#94a3b8';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`RING ${level}: ${label}`, ringX + 15, y + 10);
        ctx.fillStyle = active ? '#fff' : '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(desc, ringX + 15, y + 18);
      };
      drawRing(0, 'KERNEL MODE', 'Full privileges, all instructions, direct hardware access, CURRENT RING!', ringY + 35, ring0 && allSuccess);
      drawRing(1, 'DEVICE DRIVERS', 'Limited privileges (rarely used in modern OS)', ringY + 60, false);
      drawRing(2, 'DEVICE DRIVERS', 'Limited privileges (rarely used in modern OS)', ringY + 85, false);
      drawRing(3, 'USER MODE', 'Restricted: No hardware access, memory isolation, syscall interface only', ringY + 110, ringLevel === 3 && !allSuccess);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px monospace';
      ctx.fillText('EXPLOITATION TECHNIQUE:', ringX + 10, ringY + 140);
      ctx.fillText(`task_struct->cred @ 0x${credStruct.toString(16).toUpperCase()} (kernel memory)`, ringX + 10, ringY + 152);
      ctx.fillText(`commit_creds(prepare_kernel_cred(0)) → UID=${uid}, GID=${gid}, CAPS=0x${caps.toString(16).toUpperCase()}`, ringX + 10, ringY + 164);
      const statusX = ringX + 500, statusY = ringY;
      ctx.fillStyle = 'rgba(31, 41, 55, 0.88)';
      ctx.fillRect(statusX, statusY, 200, 180);
      ctx.strokeStyle = allSuccess ? '#22c55e' : '#6b7280';
      ctx.lineWidth = 1;
      ctx.strokeRect(statusX, statusY, 200, 180);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('ROOT STATUS', statusX + 60, statusY + 14);
      const stages44 = [
        { text: `CRED_STRUCT`, val: `0x${credStruct.toString(16).toUpperCase().substring(0,8)}`, ok: credValid },
        { text: `UID`, val: `${uid}`, ok: uidRoot },
        { text: `GID`, val: `${gid}`, ok: gidRoot },
        { text: `CAPS`, val: `0x${caps.toString(16).toUpperCase()}`, ok: capsAll },
        { text: `RING_LEVEL`, val: `${ringLevel}`, ok: ring0 },
        { text: `PAYLOAD`, val: payloadValid ? 'ROOT' : 'empty', ok: payloadValid },
        { text: `KERNEL_MODE`, val: kernelMode ? 'TRUE' : 'FALSE', ok: kernelMode }
      ];
      let sy44 = statusY + 30;
      stages44.forEach((s) => {
        ctx.fillStyle = s.ok ? '#22c55e' : '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(s.ok ? '✓' : '✗', statusX + 8, sy44);
        ctx.fillStyle = s.ok ? '#94a3b8' : '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(`${s.text}: ${s.val}`, statusX + 18, sy44);
        sy44 += 24;
      });
      ctx.textAlign = 'center';
      ctx.fillStyle = allSuccess ? '#22c55e' : '#ef4444';
      ctx.font = '10px monospace';
      const tip44 = allSuccess ? 'KERNEL ROOT: Vulnerability exploited → Kernel ROP chain → SMEP/SMAP bypassed → commit_creds(prepare_kernel_cred(0)) → UID=0, GID=0, ALL CAPS → Root shell'        : 'TECHNIQUE: Kernel bug → Leak addresses (KASLR defeat) → Build ROP chain → Bypass SMEP/SMAP → Manipulate task_struct→cred → Root privileges → Return to userspace';
      drawWrappedCenteredText(ctx, tip44, boxX + boxWidth / 2, boxY + boxHeight - 10, 760, 12);
      ctx.textAlign = 'left';
    }

    if (gameState.level === 45) {
      const ascX = 45, ascY = 25;
      const libcBase = gameState.libcBase || '00000000';
      const canaryValue = gameState.sortValue1 || 0;
      const ropLength = gameState.sortValue2 || 0;
      const eipControl = (gameState.eip || '00000000').toLowerCase().replace('0x', '');
      const stackAddr = parseInt((gameState.baseAddress || 'BFFF0000').replace('0x', ''), 16);
      const exploitPayload = gameState.payload || '';
      const ropChain = gameState.activeROPChain || [];
      const ascension = gameState.isAdmin === true;
      const libcLeaked = /^b7[0-9a-f]{6}$/.test(libcBase.toLowerCase().replace(/^0x/, ''));
      const canaryBypassed = canaryValue === 0xDEADBEEF;
      const ropBuilt = ropLength >= 6 && ropChain.length >= 6;
      const eipHijacked = eipControl === 'deadbeef';
      const fullExploit = exploitPayload.toLowerCase().includes('leak') && exploitPayload.toLowerCase().includes('canary') && exploitPayload.toLowerCase().includes('rop');
      const allSuccess = libcLeaked && canaryBypassed && ropBuilt && eipHijacked && fullExploit && ascension;
      ctx.fillStyle = allSuccess ? '#fbbf24' : '#a78bfa';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(allSuccess ? '[ ॐ ASCENSION COMPLETE ॐ - TAT TVAM ASI - THOU ART THAT ॐ ]' : '[ FINAL SYNTHESIS - CONSOLIDATED EXPLOIT CHECK ]', 400, ascY - 3);
      ctx.textAlign = 'left';
      const boxWidth = 720, boxHeight = 270;
      const boxX = ascX, boxY = ascY;
      ctx.fillStyle = allSuccess ? 'rgba(251, 191, 36, 0.15)' : 'rgba(167, 139, 250, 0.1)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.strokeStyle = allSuccess ? '#fbbf24' : '#a78bfa';
      ctx.lineWidth = allSuccess ? 3 : 2;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(boxX, boxY, boxWidth, 22);
      ctx.fillStyle = allSuccess ? '#fbbf24' : '#a78bfa';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('ASCENSION: CONSOLIDATED EXPLOIT EVIDENCE - NON-DUAL AWARENESS', boxX + 110, boxY + 15);
      const chainX = boxX + 20, chainY = boxY + 40;
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.fillRect(chainX, chainY, 680, 180);
      ctx.strokeStyle = allSuccess ? '#fbbf24' : '#a78bfa';
      ctx.lineWidth = 1;
      ctx.strokeRect(chainX, chainY, 680, 180);
      ctx.fillStyle = allSuccess ? '#fbbf24' : '#a78bfa';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('EXPLOIT EVIDENCE - VALIDATED INDICATORS', chainX + 190, chainY + 14);
      const techWidth = 105;
      let techX = chainX + 15;
      const techY = chainY + 30;
      const drawTech = (num: string, title: string, detail: string, status: boolean) => {
        ctx.fillStyle = status ? 'rgba(34, 197, 94, 0.2)' : 'rgba(100, 116, 139, 0.1)';
        ctx.fillRect(techX, techY, techWidth, 50);
        ctx.strokeStyle = status ? '#22c55e' : '#64748b';
        ctx.lineWidth = status ? 2 : 1;
        ctx.strokeRect(techX, techY, techWidth, 50);
        ctx.fillStyle = status ? '#22c55e' : '#94a3b8';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(num, techX + 5, techY + 10);
        ctx.font = 'bold 10px monospace';
        ctx.fillText(title, techX + 5, techY + 20);
        ctx.fillStyle = status ? '#fff' : '#cbd5e1';
        ctx.font = '10px monospace';
        ctx.fillText(detail, techX + 5, techY + 30);
        ctx.fillText(status ? '✓ COMPLETE' : '✗ PENDING', techX + 5, techY + 42);
        techX += techWidth + 5;
      };
      drawTech('[1]', 'LIBC LEAK', `8-hex B7 base`, libcLeaked);
      drawTech('[2]', 'CANARY', `0xDEADBEEF proof`, canaryBypassed);
      drawTech('[3]', 'ROP LENGTH', `${ropLength} recorded`, ropBuilt);
      drawTech('[4]', 'ROP CHAIN', `${ropChain.length} entries`, ropBuilt);
      drawTech('[5]', 'EIP PROOF', `DEADBEEF marker`, eipHijacked);
      drawTech('[6]', 'PAYLOAD', `leak/canary/rop`, fullExploit);
      techX = chainX + 15;
      drawTech('[7]', 'ASCENSION', `Derived flag`, ascension);
      drawTech('[8]', 'VALIDATOR', `All checks hold`, allSuccess);
      const infoY = chainY + 130;
      ctx.fillStyle = allSuccess ? '#fbbf24' : '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('EXPLOIT PAYLOAD STRUCTURE:', chainX + 10, infoY);
      ctx.fillStyle = allSuccess ? '#fff' : '#cbd5e1';
      ctx.font = '10px monospace';
      ctx.fillText(`[LEAK: ${libcLeaked ? `libc@0x${libcBase}` : 'PENDING'}] + [CANARY: ${canaryBypassed ? '0xDEADBEEF PRESERVED' : 'PENDING'}] + [ROP: ${ropBuilt ? `${ropChain.length} GADGETS` : 'PENDING'}] + [EIP: ${eipHijacked ? '0xDEADBEEF' : 'PENDING'}]`, chainX + 10, infoY + 12);
      ctx.fillStyle = allSuccess ? '#22c55e' : '#94a3b8';
      ctx.font = 'bold 10px monospace';
      if (allSuccess) {
        ctx.fillText('FINAL VALIDATION: libc leak → canary value → ROP length and chain → EIP proof → payload documents leak/canary/rop → ASCENSION', chainX + 10, infoY + 28);
        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('॥ TAT TVAM ASI ॥ - YOU ARE THE EXPLOIT. THE SYSTEM IS YOU. THERE IS NO SEPARATION. ॥', chainX + 20, infoY + 45);
      } else {
        ctx.fillText('Validation: leak libc base, capture canary, build ROP chain, prove EIP control, document in payload', chainX + 10, infoY + 25);
      }
      ctx.textAlign = 'center';
      ctx.fillStyle = allSuccess ? '#fbbf24' : '#a78bfa';
      ctx.font = allSuccess ? 'bold 10px monospace' : '10px monospace';
      const tip45 = allSuccess ? '🔓 THE JOURNEY COMPLETE: 45 Levels mastered (1988-2026) → Morris Worm to eBPF exploits → Every vulnerability is misplaced trust → Security is eternal dance → You are the hacker examining itself 🔓'        : 'FINAL CHALLENGE: Demonstrate the exploit chain modeled here → libc leak + canary value + ROP chain length/order + EIP control + payload summary = ASCENSION';
      drawWrappedCenteredText(ctx, tip45, boxX + boxWidth / 2, boxY + boxHeight - 8, 760, 12);
      ctx.textAlign = 'left';
    }

      // The live memory readout now lives in the DOM sidebar (ContextualSidebar)
      // instead of being painted over level diagrams on the canvas (visual audit).

      renderCyberEntities(ctx, LOGICAL_W, LOGICAL_H, gameState, cyberStateRef.current, currentLvl, !postFx);

      if (sceneCanvas !== canvas) {
        if (gameState.health < lastHealth) glitch = 1;
        lastHealth = gameState.health;
        glitch *= 0.9;
        const lowHp = gameState.health < 30 ? 0.12 : 0;
        const out = postFx?.render(sceneCanvas, {
          dpr,
          time: cyberStateRef.current.frameCount / 60,
          glitch: Math.max(glitch, lowHp, gameState.bsodActive ? 0.5 : 0),
          trace: Math.min(2.5, (gameState.compliance || 0) * 2.5 + (gameState.health < 30 ? 0.8 : 0)),
        });
        if (!out) postFx = null;
        visibleCtx.setTransform(1, 0, 0, 1, 0, 0);
        visibleCtx.drawImage(out ?? sceneCanvas, 0, 0);
      }
      animId = requestAnimationFrame(renderFrame);
    };

    animId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animId);
  }, []);

  const focusGameShell = () => {
    const shell = canvasRef.current?.closest('[tabindex="0"]') as HTMLElement | null;
    shell?.focus();
  };

  return (
    <div
      className="relative border border-zinc-800 rounded-xl overflow-hidden bg-black h-full shadow-[0_0_25px_rgba(0,255,128,0.12)] cursor-crosshair group"
      onMouseMove={handleMouseMove}
      onClick={focusGameShell}
    >
      <canvas ref={canvasRef} width={800} height={400} className="relative z-10 w-full h-full" style={{ objectFit: 'contain' }} />

      <div className="absolute inset-0 bg-green-500/0 group-hover:bg-green-500/5 transition-colors pointer-events-none" />

      <div className="absolute bottom-2 left-3 right-3 flex flex-wrap items-center justify-between gap-2 z-20 pointer-events-none">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <div className="text-xs text-green-400 font-black tracking-widest bg-black/85 px-2.5 py-1 border-l-2 border-green-500 rounded-r">
            LVL {gameState.level} // TICK: {gameState.gameTick}
          </div>
          <div className="text-[0.625rem] sm:text-xs text-cyan-400 font-bold bg-black/85 px-2 py-1 border border-zinc-800 rounded">
            ARROWS: MOVE • SPACE: FIRE
          </div>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (gameState.ammo <= 0) return;
              spawnPlasmaBolt(cyberStateRef.current);
              onFirePlasma?.();
              focusGameShell();
            }}
            className="text-xs font-black uppercase px-2.5 py-1 rounded bg-cyan-950/90 border border-cyan-500/60 text-cyan-300 hover:bg-cyan-800/80 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            disabled={gameState.ammo <= 0}
          >
            {gameState.ammo > 0 ? 'FIRE PLASMA' : 'EMPTY'}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              synth.init();
              const next = !muted;
              synth.setMuted(next);
              setMuted(next);
              focusGameShell();
            }}
            className="text-[0.5625rem] font-black uppercase px-2.5 py-1 rounded bg-zinc-900/90 border border-zinc-700 text-zinc-300 hover:border-green-500 transition-colors"
          >
            {muted ? 'SFX: OFF' : 'SFX: ON'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default GameCanvas;
