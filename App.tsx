
import React, { useState, useEffect, useRef } from 'react';
import GameCanvas from './components/GameCanvas';
import MemoryScanner from './components/MemoryScanner';
import HexEditor from './components/HexEditor';
import SystemMonitor from './components/SystemMonitor';
import AITutor from './components/AITutor';
import ScriptTerminal from './components/ScriptTerminal';
import MorpheusIntro from './components/MorpheusIntro';
import ExploitWorkshop from './components/ExploitWorkshop';
import MissionBriefing from './components/MissionBriefing';
import ContextualSidebar from './components/ContextualSidebar'; 
import SubliminalText from './components/SubliminalText';
import ArchiveWindow from './components/ArchiveWindow'; 
import AgentInterdiction from './components/AgentInterdiction'; 
import PhreakingLab from './components/PhreakingLab';
import Fuzzer from './components/Fuzzer';
import IRCClient from './components/IRCClient';
import BSODScreen from './components/BSODScreen';
import AscensionScreen from './components/AscensionScreen';
import { ThemeSelector } from './components/ThemeSelector';
import { GameState } from './types';
import { CURRICULUM } from './levels';
import { SIDE_QUESTS } from './sideQuests';
import { CODEX_ENTRIES } from './constants';
import { synth } from './utils/audioSynth';
import { FeedbackSystem } from './utils/feedbackSystem';
import { DraggableWindow } from './components/common/DraggableWindow';
import { Taskbar } from './components/common/Taskbar';
import { useWindowManager } from './src/hooks/useWindowManager';
import { usePersistence } from './src/contexts/PersistenceContext';


// Alert Component for Immersion
const TraceWarning = ({ level }: { level: number }) => {
  if (level < 20) return null; // No warning for low trace
  const opacity = Math.min(0.8, level / 100);
  
  return (
    <div className="pointer-events-none fixed inset-0 z-[60] flex flex-col justify-between" style={{ opacity }}>
       {/* Top Warning Bar */}
       <div className="h-2 w-full bg-red-600 shadow-[0_0_20px_#dc2626] animate-pulse"></div>
       
       <div className="absolute top-10 right-10 text-red-500 font-black tracking-widest text-4xl opacity-20 rotate-12 uppercase border-4 border-red-500 p-4">
          Trace Detected
       </div>

       {/* Vignette */}
       <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_60%,rgba(220,38,38,0.3)_100%)]"></div>

       {/* Bottom Warning Bar */}
       <div className="h-2 w-full bg-red-600 shadow-[0_0_20px_#dc2626] animate-pulse"></div>
    </div>
  );
};

// Interactive BSOD Component
const BSOD = ({ onRestart }: { onRestart: () => void }) => {
    const [input, setInput] = useState("");
    
    useEffect(() => {
        const handleType = (e: KeyboardEvent) => {
            if (e.key === "Enter" && input.toLowerCase() === "reboot") {
                onRestart();
            } else if (e.key.length === 1) {
                setInput(prev => prev + e.key);
            } else if (e.key === "Backspace") {
                setInput(prev => prev.slice(0, -1));
            }
        };
        window.addEventListener('keydown', handleType);
        return () => window.removeEventListener('keydown', handleType);
    }, [input, onRestart]);

    return (
        <div className="fixed inset-0 z-[500] bg-[#0000AA] text-white font-mono p-16 flex flex-col items-center justify-center cursor-none">
            <div className="max-w-2xl space-y-4">
                <div className="bg-white text-[#0000AA] inline-block px-2 font-bold mb-4">Windows</div>
                <p>A fatal exception 0E has occurred at 0028:C0011E36 in VXD VMM(01) + 00010E36. The current application will be terminated.</p>
                <ul className="list-disc pl-5 space-y-1">
                    <li>Press any key to terminate the current application.</li>
                    <li>Press CTRL+ALT+DEL again to restart your computer. You will lose any unsaved information in all applications.</li>
                </ul>
                <p className="mt-8 text-center animate-pulse">
                    Type 'reboot' to restart system: {input}_
                </p>
            </div>
        </div>
    );
};

// Toast Notification
interface Toast {
    id: number;
    text: string;
    type: 'success' | 'info' | 'warn' | 'codex';
}

const App: React.FC = () => {
  const windowManager = useWindowManager();
  const persistence = usePersistence();
  const [showIntro, setShowIntro] = useState(true);
  const [showBriefing, setShowBriefing] = useState(false);
  const [isBreaching, setIsBreaching] = useState(false);
  const [isAscended, setIsAscended] = useState(false);
  const prevHealthRef = useRef(100);
  const [shake, setShake] = useState(false);
  const [isStateLoaded, setIsStateLoaded] = useState(false);
  
  // Timer for Interdiction Trigger
  const traceTimerRef = useRef(0);
  // Cheat Code Buffer
  const keyBuffer = useRef<string[]>([]);
  
  // Notification System
  const [notifications, setNotifications] = useState<Toast[]>([]);
  const notifIdRef = useRef(0);

  const getInitialGameState = (): GameState => ({
    level: 1,
    playerX: 50,
    playerY: 200,
    health: 100,
    ammo: 50,
    score: 0,
    isAdmin: false,
    isNopEnabled: false,
    inventory: ['Empty'],
    sortValue1: 0,
    sortValue2: 0,
    sortValue3: 0,
    enemies: [],
    platforms: CURRICULUM[0].platforms || [],
    hazards: CURRICULUM[0].hazards || [],
    packets: [],
    heap: [],
    stack: ['0x400', '0x200'],
    maxStackSize: 10,
    isGameOver: false,
    baseAddress: (0x400000 + Math.floor(Math.random() * 0xFFFFF)).toString(16).toUpperCase(),
    chatHistory: [{ role: 'model', text: 'Wake up... The Matrix has you.', mode: 'Observer' }],
    gameTick: 0,
    activeTool: 'scanner',
    monitorTab: 'overview',
    asmFunctions: [],
    doorLocked: true,
    mutexLocked: true,
    title: "Stuck in the Matrix",
    githubUrl: "https://github.com/ridpath/stuckinthematrix-base",
    multiStageStatus: [false, false, false],
    eip: '0x00401000',
    esp: '0xBFFFDC00',
    payload: '',
    activeROPChain: [],
    gadgetDatabase: [],
    pointerChainBase: '00401000',
    luaScript: '-- System Auto-Scan\nfunction main()\n  print("Initializing search...")\nend',
    scriptRunning: false,
    integrityCheckTimer: 0,
    debugDetected: false,
    espEnabled: false,
    showHitboxes: false,
    unlockedCodex: [], 
    // Side Quest Init
    sideQuestIndex: 0,
    isArchiveOpen: false,
    archiveMemory: SIDE_QUESTS[0].initialState,
    // Agent Interdiction State
    agentInterdictionActive: false,
    interdictionStage: 0,
    compliance: 0,
    agentInterdictionCompleted: false, 
    // Phreaking
    phreakingActive: false,
    phreakingStage: 0,
    dialBuffer: "",
    watchdogHeat: 0,
    phreakingUnlocks: {
      rcmacScriptUnlocked: false,
      frameTechIDs: false,
      sacramentoBridgeDialed: false,
      capnCrunchUnlocked: false,
      zeroDay2112: false,
      matrixHardlineUsed: false
    },
    lena151ChallengesCompleted: 0,
    // Easter Eggs
    basementOpen: false,
    retroMode: false,
    bsodActive: false,
    ghostMode: false,
    damageTakenTotal: 0,
    activeTheme: 'matrix',
    unlockedThemes: ['matrix', 'midnight'],
    mentorChannelUnlocked: false,
    sacBridgeUnlocked: false,
    // Fuzzer State
    fuzzer: {
        isRunning: false,
        casesTested: 0,
        crashesFound: 0,
        coverage: 0,
        mutationRate: 0.1,
        strategy: 'bitflip',
        log: ['[FUZZ] Chaos Engine Initialized...']
    },
    // Learning Validation State
    attemptHistory: {
        scannedAddresses: [],
        modifiedKeys: [],
        incorrectAttempts: 0,
        hintsUsed: 0
    },
    levelStartTime: Date.now(),
    levelSolveTime: 0,
    perfectRun: true
  });

  const [gameState, setGameState] = useState<GameState>(getInitialGameState);

  const currentLevel = CURRICULUM.find(l => l.id === gameState.level) || CURRICULUM[0];

  const getSuggestedTool = (lvlId: number) => {
      if (lvlId <= 3) return 'scanner';
      if (lvlId <= 7) return 'hex';
      if (lvlId <= 8) return 'scanner'; 
      if (lvlId <= 15) return 'monitor'; 
      if (lvlId <= 20) return 'asm'; 
      if (lvlId <= 25) return 'monitor'; 
      if (lvlId <= 28) return 'scripting'; 
      if (lvlId >= 31) return 'asm'; 
      return 'scanner';
  };

  const suggestedTool = getSuggestedTool(gameState.level);

  const clarity = Math.min(1, (gameState.level - 1) / 44);
  const scanOpacity = Math.max(0, 0.4 - (clarity * 0.4));

  const addNotification = (text: string, type: 'success' | 'info' | 'warn' | 'codex' = 'info') => {
      const id = notifIdRef.current++;
      setNotifications(prev => [...prev.slice(-4), { id, text, type }]);
      setTimeout(() => {
          setNotifications(prev => prev.filter(n => n.id !== id));
      }, 5000);
  };

  useEffect(() => {
    const loadState = async () => {
      if (!persistence.isInitialized) return;
      
      try {
        const savedState = await persistence.loadGameState();
        if (savedState) {
          setGameState(savedState);
          addNotification('GAME STATE RESTORED', 'info');
        }
        setIsStateLoaded(true);
      } catch (e) {
        console.error('Failed to load game state:', e);
        setIsStateLoaded(true);
      }
    };

    loadState();
  }, [persistence.isInitialized]);

  useEffect(() => {
    if (!isStateLoaded || !persistence.isInitialized) return;

    const saveState = async () => {
      try {
        await persistence.saveGameState(gameState);
      } catch (e) {
        console.error('Failed to save game state:', e);
      }
    };

    const debounceTimeout = setTimeout(saveState, 1000);
    return () => clearTimeout(debounceTimeout);
  }, [gameState, isStateLoaded, persistence]);

  useEffect(() => {
    if (!persistence.isInitialized || !windowManager.isLoaded) return;

    const autoSaveCallback = async () => {
      try {
        await persistence.createAutoSave(gameState, windowManager.windows);
        console.log('[AUTO-SAVE] State saved at', new Date().toLocaleTimeString());
      } catch (e) {
        console.error('[AUTO-SAVE] Failed:', e);
      }
    };

    persistence.registerAutoSaveCallback(autoSaveCallback);
    persistence.startAutoSave(30000);

    return () => {
      persistence.unregisterAutoSaveCallback(autoSaveCallback);
      persistence.stopAutoSave();
    };
  }, [persistence, gameState, windowManager, persistence.isInitialized, windowManager.isLoaded]);

  // --- TEST HOOKS FOR PLAYWRIGHT E2E TESTING ---
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).testGameState = gameState;
      (window as any).testSetGameState = (updates: Partial<GameState>) => {
        // Update React state
        setGameState(prev => {
          const newState = { ...prev, ...updates };
          // IMMEDIATELY update window.testGameState for synchronous test reads
          (window as any).testGameState = newState;
          // Also update objective status immediately
          const levelIndex = Math.min(Math.max(newState.level - 1, 0), CURRICULUM.length - 1);
          const levelData = CURRICULUM[levelIndex];
          (window as any).testObjectiveComplete = levelData.objective(newState);
          return newState;
        });
      };
      (window as any).testObjectiveComplete = currentLevel.objective(gameState);
      (window as any).testCurrentLevel = currentLevel;
      (window as any).testSetLevel = (level: number) => {
        setGameState(prev => {
          const newState = { ...prev, level };
          // IMMEDIATELY update window.testGameState
          (window as any).testGameState = newState;
          // Update level data immediately
          const levelIndex = Math.min(Math.max(level - 1, 0), CURRICULUM.length - 1);
          const levelData = CURRICULUM[levelIndex];
          (window as any).testCurrentLevel = levelData;
          (window as any).testObjectiveComplete = levelData.objective(newState);
          return newState;
        });
      };
    }
  }, [gameState, currentLevel]);

  // --- CHECK CODEX UNLOCKS ---
  useEffect(() => {
      // Check if current level or state unlocks a codex entry
      CODEX_ENTRIES.forEach(entry => {
          if (gameState.level >= entry.requiredLevel && !gameState.unlockedCodex.includes(entry.id)) {
              setGameState(prev => ({
                  ...prev,
                  unlockedCodex: [...prev.unlockedCodex, entry.id]
              }));
              addNotification(`NEW KNOWLEDGE ASSIMILATED: ${entry.title}`, 'codex');
              synth.playSuccess();
          }
      });
  }, [gameState.level, gameState.unlockedCodex]);
  
  // --- CHECK THEME UNLOCKS ---
  useEffect(() => {
      const unlockedThemes = gameState.unlockedThemes || ['matrix', 'midnight'];
      let newThemes = [...unlockedThemes];
      
      // Unlock Phosphor Green at level 11 (Batch 2 complete)
      if (gameState.level >= 11 && !unlockedThemes.includes('phosphor')) {
          newThemes.push('phosphor');
          addNotification('NEW THEME UNLOCKED: Phosphor Green', 'success');
          synth.playSuccess();
      }
      
      // Unlock Kernel Gold at level 37 (Batch 5 start)
      if (gameState.level >= 37 && !unlockedThemes.includes('kernel_gold')) {
          newThemes.push('kernel_gold');
          addNotification('NEW THEME UNLOCKED: Kernel Gold', 'success');
          synth.playSuccess();
      }
      
      if (newThemes.length !== unlockedThemes.length) {
          setGameState(prev => ({ ...prev, unlockedThemes: newThemes }));
      }
  }, [gameState.level]);
  
  // --- APPLY ACTIVE THEME CSS ---
  useEffect(() => {
      const theme = gameState.activeTheme || 'matrix';
      const themeColors: Record<string, { primary: string; bg: string; accent: string; text: string }> = {
          matrix: { primary: '#00ff00', bg: '#0a0a0a', accent: '#00aa00', text: '#00ff00' },
          midnight: { primary: '#60a5fa', bg: '#0c1323', accent: '#3b82f6', text: '#93c5fd' },
          phosphor: { primary: '#33ff33', bg: '#001100', accent: '#22aa22', text: '#33ff33' },
          kernel_gold: { primary: '#fbbf24', bg: '#1a0f00', accent: '#f59e0b', text: '#fcd34d' }
      };
      
      const colors = themeColors[theme];
      if (colors) {
          document.documentElement.style.setProperty('--theme-primary', colors.primary);
          document.documentElement.style.setProperty('--theme-bg', colors.bg);
          document.documentElement.style.setProperty('--theme-accent', colors.accent);
          document.documentElement.style.setProperty('--theme-text', colors.text);
          document.body.style.backgroundColor = colors.bg;
      }
  }, [gameState.activeTheme]);

  // --- GLOBAL KEY LISTENER FOR CHEAT CODES ---
  useEffect(() => {
      const handleGlobalKeys = (e: KeyboardEvent) => {
          // Window shortcuts (Alt + Number)
          if (e.altKey && !e.ctrlKey && !e.shiftKey) {
              const windowShortcuts: Record<string, 'memoryScanner' | 'hexEditor' | 'systemMonitor' | 'exploitWorkshop' | 'fuzzer' | 'ircClient' | 'phreakingLab' | 'aiTutor' | 'archive' | 'scriptTerminal'> = {
                  '1': 'memoryScanner',
                  '2': 'hexEditor',
                  '3': 'systemMonitor',
                  '4': 'exploitWorkshop',
                  '5': 'fuzzer',
                  '6': 'ircClient',
                  '7': 'phreakingLab',
                  '8': 'aiTutor',
                  '9': 'archive',
                  '0': 'scriptTerminal',
              };
              const windowId = windowShortcuts[e.key];
              if (windowId) {
                  e.preventDefault();
                  windowManager.toggleWindow(windowId);
                  return;
              }
          }

          // KONAMI CODE: Up Up Down Down Left Right Left Right B A
          keyBuffer.current = [...keyBuffer.current, e.key].slice(-10);
          const seq = keyBuffer.current.join(',').toLowerCase();
          const konami = "arrowup,arrowup,arrowdown,arrowdown,arrowleft,arrowright,arrowleft,arrowright,b,a";
          
          if (seq === konami) {
              setGameState(prev => ({ ...prev, retroMode: !prev.retroMode }));
              synth.setRetroMode(!gameState.retroMode); // Toggle synth
              synth.playSuccess();
              addNotification("1999 MODE ACTIVATED", 'codex');
              keyBuffer.current = [];
          }

          // Basement Code: 31337
          const simpleSeq = keyBuffer.current.join('');
          if (simpleSeq.includes("31337")) {
              setGameState(prev => ({ ...prev, basementOpen: true }));
              keyBuffer.current = [];
              synth.playSuccess();
              addNotification("ACCESS GRANTED: THE BASEMENT", 'success');
          }
      };
      window.addEventListener('keydown', handleGlobalKeys);
      return () => window.removeEventListener('keydown', handleGlobalKeys);
  }, [gameState.retroMode, windowManager]);

  // --- TRACE TIMER LOGIC ---
  useEffect(() => {
    // If Archive is OPEN and Interdiction NOT active/completed, start tracing
    let interval: ReturnType<typeof setInterval>;
    if (gameState.isArchiveOpen && !gameState.agentInterdictionActive && !gameState.agentInterdictionCompleted) {
       interval = setInterval(() => {
          traceTimerRef.current += 1;
       }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameState.isArchiveOpen, gameState.agentInterdictionActive, gameState.agentInterdictionCompleted]);

  // Separate Effect for 1-second ticks for trace
  useEffect(() => {
      const timer = setInterval(() => {
          if (gameState.isArchiveOpen && !gameState.agentInterdictionActive && !gameState.agentInterdictionCompleted) {
              traceTimerRef.current += 1;
              // Trigger at 60 seconds of dwell time
              if (traceTimerRef.current > 60) {
                  setGameState(prev => ({ ...prev, agentInterdictionActive: true, isArchiveOpen: false }));
                  traceTimerRef.current = 0;
                  synth.playGlitch(); // Jumpscare audio
              }
          } else {
              // Cool down trace if not in archive
              if (traceTimerRef.current > 0) traceTimerRef.current -= 0.5;
          }
      }, 1000);
      return () => clearInterval(timer);
  }, [gameState.isArchiveOpen, gameState.agentInterdictionActive, gameState.agentInterdictionCompleted]);

  // Contextual Hint System - Progressive hints based on time stuck
  useEffect(() => {
      if (showIntro || showBriefing || isBreaching || isAscended || gameState.agentInterdictionActive || gameState.isGameOver) return;
      
      const hintTimer = setInterval(() => {
          const timeStuck = Date.now() - gameState.levelStartTime;
          const hint = FeedbackSystem.getProgressiveHint(gameState.level, timeStuck, gameState);
          
          if (hint) {
              addNotification(`HINT: ${hint}`, 'info');
              setGameState(prev => ({
                  ...prev,
                  attemptHistory: {
                      ...prev.attemptHistory,
                      hintsUsed: prev.attemptHistory.hintsUsed + 1
                  },
                  perfectRun: false
              }));
          }
      }, 60000); // Check every minute
      
      return () => clearInterval(hintTimer);
  }, [gameState.level, gameState.levelStartTime, showIntro, showBriefing, isBreaching, isAscended, gameState.agentInterdictionActive, gameState.isGameOver]);


  useEffect(() => {
    // Audio: Update background hum based on clarity (Level)
    synth.updateHum(clarity);

    if (gameState.health < prevHealthRef.current) {
        setShake(true);
        synth.playGlitch(); // Audio Feedback
        setTimeout(() => setShake(false), 500);
        // Track damage for Ghost Mode
        setGameState(prev => ({ ...prev, damageTakenTotal: prev.damageTakenTotal + (prevHealthRef.current - gameState.health) }));
    }
    prevHealthRef.current = gameState.health;
  }, [gameState.health, clarity]);

  useEffect(() => {
     if (!showIntro) setShowBriefing(true);
  }, [showIntro, gameState.level]);

  useEffect(() => {
    if (showIntro || showBriefing || isBreaching || isAscended || gameState.agentInterdictionActive || gameState.isGameOver || gameState.bsodActive) return;

    const timer = window.setInterval(() => {
      setGameState(prev => {
        if (prev.isGameOver) return prev;
        
        let update: Partial<GameState> = { gameTick: prev.gameTick + 1 };
        
        // Game Over Check
        if (prev.health <= 0) {
            synth.playGlitch();
            return { ...prev, health: 0, isGameOver: true };
        }

        if (currentLevel.update) {
          const levelUpdate = currentLevel.update(prev);
          update = { ...update, ...levelUpdate };
        }

        const onPlatform = prev.platforms.find(p => 
          prev.playerX > p.x && prev.playerX < p.x + p.width && 
          prev.playerY + 18 > p.y && prev.playerY + 18 < p.y + p.height
        );
        
        // --- LEVEL 8 CONVEYOR LOGIC UPDATE ---
        if (onPlatform?.type === 'conveyor') {
           update.playerX = prev.playerX - prev.score; 
        }

        prev.hazards.forEach(h => {
          if (prev.playerX < h.x + h.width && prev.playerX + 18 > h.x && prev.playerY < h.y + h.height && prev.playerY + 18 > h.y) {
            // Damage calculation
            if (h.type !== 'firewall' && prev.gameTick % 20 === 0) {
                update.health = Math.max(0, prev.health - h.damage);
            }
          }
        });

        const objectiveMet = currentLevel.objective(prev);
        if (objectiveMet) {
          console.log('[OBJECTIVE] ✓ Met for level', prev.level, '| playerX:', prev.playerX, '| Need X > 700');
        } else if (prev.level === 45 && prev.gameTick % 60 === 0) {
          console.log('[OBJECTIVE DEBUG] Level 45 checks:', {
            libcBase: prev.libcBase,
            sortValue1: prev.sortValue1,
            sortValue2: prev.sortValue2,
            eip: prev.eip,
            payload: prev.payload,
            activeROPChain: prev.activeROPChain?.length || 0,
            isAdmin: prev.isAdmin
          });
        }
        
        if (objectiveMet && prev.playerX > 700) {
           console.log('[LEVEL COMPLETE] Triggering breach sequence for level', prev.level);
           // GHOST MODE CHECK: Level 45 done with 0 damage
           if (prev.level === 45) {
             if (prev.damageTakenTotal === 0) {
                 // Activate Ghost Mode instead of Ascension immediately
                 update.ghostMode = true; 
                 addNotification("GHOST IN THE MACHINE DETECTED", 'codex');
             }
             setIsAscended(true);
             return { ...prev, ...update };
           }
           setIsBreaching(true);
           return prev;
        }
        return { ...prev, ...update };
      });
    }, 40);
    return () => clearInterval(timer);
  }, [gameState.level, currentLevel, showIntro, showBriefing, isBreaching, isAscended, gameState.agentInterdictionActive, gameState.isGameOver, gameState.bsodActive]);

  // Cheat code tracker
  const [cheatBuffer, setCheatBuffer] = useState('');

  useEffect(() => {
    const handleLevelJump = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'L') {
        e.preventDefault();
        const levelInput = prompt('Jump to level (1-45):');
        if (levelInput) {
          const targetLevel = parseInt(levelInput, 10);
          if (targetLevel >= 1 && targetLevel <= 45) {
            const targetLvl = CURRICULUM.find(l => l.id === targetLevel);
            if (targetLvl) {
              setShowIntro(false);
              setShowBriefing(false);
              setIsBreaching(false);
              const newBase = (0x400000 + Math.floor(Math.random() * 0xFFFFF)).toString(16).toLowerCase();
              setGameState(prev => ({
                ...prev,
                level: targetLevel,
                sortValue1: 0,
                sortValue2: 0,
                sortValue3: 0,
                doorLocked: true,
                mutexLocked: true,
                isAdmin: false,
                score: 0,
                ...targetLvl.initialState,
                health: targetLvl.initialState?.health ?? 100,
                playerX: 50,
                playerY: 200,
                baseAddress: targetLvl.initialState?.baseAddress ?? newBase,
                platforms: targetLvl.platforms || [],
                hazards: targetLvl.hazards || [],
                attemptHistory: {
                  scannedAddresses: [],
                  modifiedKeys: [],
                  incorrectAttempts: 0,
                  hintsUsed: 0
                },
                levelStartTime: Date.now(),
                levelSolveTime: 0,
                perfectRun: true,
                isGameOver: false,
                bsodActive: false,
                agentInterdictionActive: false
              }));
              console.log(`[LEVEL JUMP] Jumped to level ${targetLevel}: ${targetLvl.title}`);
            }
          }
        }
      }
    };
    window.addEventListener('keydown', handleLevelJump);
    return () => window.removeEventListener('keydown', handleLevelJump);
  }, []);

  // Ascension cheat code: Type "ascension" anywhere (global listener)
  useEffect(() => {
    const handleGlobalCheat = (e: KeyboardEvent) => {
      if (e.key.length === 1 && /[a-z]/i.test(e.key)) {
        setCheatBuffer(prev => {
          const newBuffer = (prev + e.key.toLowerCase()).slice(-9);
          console.log('[CHEAT] Buffer:', newBuffer);
          if (newBuffer === 'ascension') {
            console.log('[CHEAT] ✓✓✓ ASCENSION TRIGGERED! ✓✓✓');
            setShowIntro(false);
            setShowBriefing(false);
            setIsBreaching(false);
            setIsAscended(true);
            synth.playSuccess();
            return '';
          }
          return newBuffer;
        });
      }
    };
    window.addEventListener('keydown', handleGlobalCheat);
    console.log('[CHEAT] Ascension listener registered');
    return () => window.removeEventListener('keydown', handleGlobalCheat);
  }, []);

  useEffect(() => {
    if (isBreaching) {
       synth.playSuccess(); // Audio Feedback on Level Complete
       const t = setTimeout(() => {
          setGameState(prev => {
            const nextLvlId = prev.level + 1;
            const nextLvl = CURRICULUM.find(l => l.id === nextLvlId);
            console.log('[LEVEL ADVANCE] Current level:', prev.level, '→ Next level:', nextLvlId);
            console.log('[LEVEL ADVANCE] Found next level:', nextLvl?.id, nextLvl?.title);
            if (!nextLvl) {
              console.error('[LEVEL ADVANCE] No level found with id:', nextLvlId);
              return { ...prev, isGameOver: true };
            }
            
            const newBase = (0x400000 + Math.floor(Math.random() * 0xFFFFF)).toString(16).toLowerCase();
            return {
              ...prev,
              level: nextLvlId,
              // Reset level-specific variables that might persist
              sortValue1: 0,
              sortValue2: 0,
              sortValue3: 0,
              doorLocked: true,
              mutexLocked: true,
              isAdmin: false,
              score: 0, // Reset XOR_KEY and other score-based challenges
              // Apply new level's initial state
              ...nextLvl.initialState,
              health: nextLvl.initialState?.health ?? 100,
              playerX: 50,
              playerY: 200,
              baseAddress: nextLvl.initialState?.baseAddress ?? newBase,
              platforms: nextLvl.platforms || [],
              hazards: nextLvl.hazards || [],
              // Reset learning validation for new level
              attemptHistory: {
                  scannedAddresses: [],
                  modifiedKeys: [],
                  incorrectAttempts: 0,
                  hintsUsed: 0
              },
              levelStartTime: Date.now(),
              levelSolveTime: 0,
              perfectRun: true
            };
          });
          setIsBreaching(false);
          setShowBriefing(true); 
       }, 2000); 
       return () => clearTimeout(t);
    }
  }, [isBreaching]);

  useEffect(() => {
    if (gameState.agentInterdictionActive && gameState.interdictionStage > 0) {
      const CRYPTO_LABS_COUNT = 8;
      const newCompliance = gameState.interdictionStage / CRYPTO_LABS_COUNT;
      if (Math.abs(gameState.compliance - newCompliance) > 0.01) {
        setGameState(prev => ({ ...prev, compliance: newCompliance }));
      }
    }
  }, [gameState.interdictionStage, gameState.agentInterdictionActive]);

  const handleHack = (key: string, value: any) => {
      setGameState(prev => {
          const oldValue = prev[key as keyof GameState];
          
          // Track attempt
          const updatedAttempts = {
              ...prev.attemptHistory,
              modifiedKeys: [...prev.attemptHistory.modifiedKeys, key]
          };
          
          // Validate modification for main game keys (not meta keys like fuzzer, chatHistory, etc.)
          const gameplayKeys = ['health', 'playerX', 'playerY', 'ammo', 'score', 'isAdmin', 'isNopEnabled', 
                                'inventory', 'doorLocked', 'mutexLocked', 'heap', 'stack', 'esp', 'eip',
                                'baseAddress', 'multiStageStatus', 'scriptRunning', 'payload', 'activeROPChain',
                                'luaScript', 'xorKey', 'canaryValue', 'libcBase', 'kernelMode', 'relroLevel',
                                'integrityCheckTimer', 'debugDetected', 'jumpTableCorrupted', 'serialInput'];
          
          // Also validate archive memory modifications
          if (key === 'archiveMemory') {
              // Skip validation for archive memory (side quests have separate validation)
              synth.playScan(1200);
              let valDisplay = "[ARCHIVE_DATA]";
              addNotification(`ARCHIVE PATCH: ${valDisplay}`, 'success');
              return { ...prev, [key]: value, attemptHistory: updatedAttempts };
          }
          
          if (gameplayKeys.includes(key)) {
              const validationResult = FeedbackSystem.validateModification(key, oldValue, value, prev.level, prev);
              
              // REALISM: Always apply the modification (like real memory hacking)
              // Validation only determines feedback and whether objective is met
              const newState = { ...prev, [key]: value };
              const levelCompleted = currentLevel.objective(newState);
              
              if (validationResult.success) {
                  synth.playSuccess();
                  addNotification(validationResult.feedback, 'success');
                  
                  const solveTime = levelCompleted ? Date.now() - prev.levelStartTime : 0;
                  
                  return { 
                      ...newState, 
                      attemptHistory: updatedAttempts,
                      levelSolveTime: levelCompleted ? solveTime : prev.levelSolveTime,
                      perfectRun: prev.perfectRun && validationResult.correctApproach === true
                  };
              } else {
                  // Still apply the modification, but give different feedback
                  synth.playScan(800);
                  
                  // Only show warning if it's clearly wrong approach, otherwise just neutral feedback
                  const feedbackType = validationResult.feedback.includes('INVALID') ? 'warn' : 'info';
                  if (feedbackType === 'warn') {
                      addNotification(validationResult.feedback, 'warn');
                  }
                  
                  const failedAttempts = {
                      ...updatedAttempts,
                      incorrectAttempts: updatedAttempts.incorrectAttempts + 1
                  };
                  
                  return { ...newState, attemptHistory: failedAttempts, perfectRun: false };
              }
          }
          
          // For non-gameplay keys (UI state, tools, etc.), apply without validation
          synth.playScan(1200);
          let valDisplay = value.toString();
          if (typeof value === 'object') valDisplay = "[DATA_STRUCT]";
          if (valDisplay.length > 20) valDisplay = valDisplay.substring(0, 20) + "...";
          if (key !== 'fuzzer' && key !== 'bsodActive' && key !== 'chatHistory') {
              addNotification(`PATCH APPLIED: ${key.toUpperCase()} -> ${valDisplay}`, 'info');
          }
          return { ...prev, [key]: value };
      });
  };

  const handleAdvanceArchive = () => {
    setGameState(prev => {
       const nextIndex = (prev.sideQuestIndex + 1) % SIDE_QUESTS.length;
       addNotification(`LOADING ARCHIVE ID: ${nextIndex}`, 'info');
       return {
          ...prev,
          sideQuestIndex: nextIndex,
          archiveMemory: SIDE_QUESTS[nextIndex].initialState
       }
    });
  };

  const handleScan = (addresses: string[]) => {
      setGameState(prev => ({
          ...prev,
          attemptHistory: {
              ...prev.attemptHistory,
              scannedAddresses: [...new Set([...prev.attemptHistory.scannedAddresses, ...addresses])]
          }
      }));
  };

  const handleRestartLevel = () => {
      setGameState(prev => ({
          ...prev,
          ...currentLevel.initialState,
          health: (currentLevel.initialState?.health !== undefined && currentLevel.initialState.health > 0) ? currentLevel.initialState.health : 100,
          playerX: 50,
          playerY: 200,
          isGameOver: false,
          bsodActive: false,
          levelStartTime: Date.now()
      }));
      synth.init();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (showIntro || showBriefing || isBreaching || isAscended || gameState.agentInterdictionActive || gameState.isGameOver || gameState.bsodActive) return;
    
    // Init audio on first interaction if not already started
    if (!synth.ctx) synth.init();

    const step = 20;
    setGameState(prev => {
      let { playerX, playerY, ammo } = prev;
      let nextX = playerX;
      let nextY = playerY;

      if (e.key === 'ArrowUp') nextY -= step;
      if (e.key === 'ArrowDown') nextY += step;
      if (e.key === 'ArrowLeft') nextX -= step;
      if (e.key === 'ArrowRight') nextX += step;
      
      const hitWall = prev.hazards.find(h => 
          h.type === 'firewall' &&
          (prev.level === 4 ? !prev.isAdmin : prev.level === 7 ? prev.doorLocked : true) &&
          nextX < h.x + h.width && nextX + 18 > h.x &&
          nextY < h.y + h.height && nextY + 18 > h.y
      );

      if (!hitWall) {
          playerX = Math.max(0, Math.min(800, nextX)); // Clamp X to canvas bounds
          playerY = Math.max(0, Math.min(400, nextY)); // Clamp Y to canvas bounds
      } else {
          synth.playGlitch(); 
      }

      if (e.key === ' ' && prev.level === 3) ammo = Math.max(0, ammo - 1);

      return { ...prev, playerX, playerY, ammo };
    });
  };

  const currentFlag = `FLAG{LVL${gameState.level}_${currentLevel.title.replace(/\s+/g, '_').toUpperCase()}_${gameState.baseAddress}}`;

  const agentFilterStyle: React.CSSProperties = {
      '--scan-opacity': scanOpacity,
      filter: gameState.compliance > 0 
        ? `grayscale(${gameState.compliance * 100}%) brightness(${100 + gameState.compliance * 20}%) hue-rotate(180deg)` 
        : 'none',
      transition: 'filter 1s ease-in-out'
  } as React.CSSProperties;

  return (
    <div 
      className={`h-screen w-screen flex flex-col bg-[#050505] text-zinc-300 overflow-hidden font-mono focus:outline-none crt ${shake ? 'shake' : ''} ${gameState.retroMode ? 'retro-mode' : ''}`} 
      onKeyDown={handleKeyDown} 
      tabIndex={0}
      style={agentFilterStyle}
      onClick={() => synth.init()} 
    >
      <TraceWarning level={traceTimerRef.current * 1.6} />
      
      {/* GLOBAL NOTIFICATIONS */}
      <div className="fixed bottom-12 right-4 z-[90] flex flex-col gap-2 pointer-events-none">
          {notifications.map(n => (
              <div key={n.id} className={`bg-black/80 border-l-4 px-4 py-2 shadow-lg backdrop-blur text-[10px] font-bold uppercase tracking-widest animate-fade-in-up ${n.type === 'success' ? 'border-green-500 text-green-400' : (n.type === 'codex' ? 'border-purple-500 text-purple-400' : 'border-blue-500 text-blue-400')}`}>
                  {n.type === 'success' ? '>> ' : (n.type === 'codex' ? 'Ω ' : '> ')} {n.text}
              </div>
          ))}
      </div>

      {/* IRC CLIENT */}
      <IRCClient gameState={gameState} />

      {/* BSOD PRANK (Infinite Loop / Heap Overflow) */}
      {gameState.bsodActive && <BSODScreen onReboot={handleRestartLevel} />}

      {/* GAME OVER (Death) */}
      {gameState.isGameOver && !gameState.bsodActive && <BSODScreen onReboot={handleRestartLevel} />}

      {showIntro && !isAscended && <MorpheusIntro onStart={() => {
          synth.init();
          synth.playSuccess();
          setShowIntro(false);
      }} />}
      
      {showBriefing && !showIntro && !isBreaching && !isAscended && !gameState.agentInterdictionActive && !gameState.isGameOver && !gameState.bsodActive && (
        <MissionBriefing level={currentLevel} onAccept={() => {
            synth.playScan(600);
            setShowBriefing(false);
            handleHack('activeTool', suggestedTool);
        }} />
      )}
      
      {/* AGENT INTERDICTION OVERLAY (Priority High) */}
      {gameState.agentInterdictionActive && !gameState.phreakingActive && (
          <div className="relative z-[200]">
             <AgentInterdiction 
                gameState={gameState}
                onProgress={(stage) => handleHack('interdictionStage', stage)}
                onSuccess={() => {
                    setGameState(prev => ({ 
                        ...prev, 
                        agentInterdictionActive: false, 
                        interdictionStage: 0,
                        isArchiveOpen: false, 
                        compliance: 0,
                        agentInterdictionCompleted: true
                    }));
                    synth.playSuccess();
                    addNotification("INTERDICTION NEUTRALIZED - PERMANENT EXEMPTION GRANTED", 'success');
                }}
             />
             <div className="fixed bottom-10 right-10 z-[210]">
                 <button 
                    onClick={() => handleHack('phreakingActive', true)}
                    className="bg-amber-700/80 border-4 border-amber-500 w-16 h-24 flex items-center justify-center animate-pulse shadow-[0_0_30px_#f59e0b] hover:scale-110 transition-transform"
                    title="EMERGENCY ANALOG LINE"
                 >
                     <div className="text-2xl">☎️</div>
                 </button>
             </div>
          </div>
      )}

      {/* PHREAKING LAB OVERLAY */}
      {gameState.phreakingActive && (
          <PhreakingLab 
             onClose={() => handleHack('phreakingActive', false)}
             onSuccess={() => {
                 setGameState(prev => ({ 
                     ...prev, 
                     phreakingActive: false, 
                     agentInterdictionActive: false, // Bypass success
                     interdictionStage: 0,
                     isArchiveOpen: false
                 }));
                 synth.playSuccess();
                 addNotification("ANALOG BYPASS SUCCESSFUL", 'success');
             }}
             gameState={gameState}
             onApplyHack={handleHack}
          />
      )}

      {/* SIDE QUEST WINDOW (THE ARCHIVES) */}
      {gameState.isArchiveOpen && !gameState.agentInterdictionActive && !gameState.phreakingActive && (
         <ArchiveWindow 
            gameState={gameState} 
            onClose={() => handleHack('isArchiveOpen', false)} 
            onAdvance={handleAdvanceArchive}
         />
      )}
      
      {/* SECRET BASEMENT */}
      {gameState.basementOpen && (
          <div className="fixed inset-0 z-[300] bg-[#1a1a1a] flex flex-col items-center justify-center font-mono text-zinc-400 p-8">
              <div className="max-w-4xl w-full border border-zinc-700 bg-black p-8 shadow-2xl relative overflow-hidden">
                  <button onClick={() => handleHack('basementOpen', false)} className="absolute top-4 right-4 text-zinc-600 hover:text-white">X</button>
                  <pre className="text-[10px] leading-[10px] font-bold text-green-700 mb-8 whitespace-pre">
{`
   __   __     ______     ______   __  __     ______    
  /\\ "-.\\ \\   /\\  ___\\   /\\__  _\\ /\\ \\/\\ \\   /\\  ___\\   
  \\ \\ \\-.  \\  \\ \\  __\\   \\/_/\\ \\/ \\ \\ \\_\\ \\  \\ \\___  \\  
   \\ \\_\\\\"\\_\\  \\ \\_____\\    \\ \\_\\  \\ \\_____\\  \\/\\_____\\ 
    \\/_/ \\/_/   \\/_____/     \\/_/   \\/_____/   \\/_____/ 
`}
                  </pre>
                  <h2 className="text-2xl text-white font-bold mb-4">THE BASEMENT</h2>
                  <p className="mb-4">You found the safehouse. Only the old guard knows this frequency.</p>
                  <div className="grid grid-cols-2 gap-8 text-xs">
                      <div className="border border-zinc-800 p-4">
                          <h3 className="text-green-500 font-bold mb-2">CREDITS</h3>
                          <ul className="space-y-1">
                              <li>CODE: RIDPATH</li>
                              <li>LORE: THE MENTOR</li>
                              <li>AUDIO: MA BELL</li>
                              <li>VISUALS: CULT OF THE DEAD COW</li>
                          </ul>
                      </div>
                      <div className="border border-zinc-800 p-4">
                          <h3 className="text-green-500 font-bold mb-2">SUPPLIES</h3>
                          <button onClick={() => { handleHack('health', 9999); synth.playSuccess(); }} className="block w-full text-left hover:bg-zinc-900 px-2 py-1 text-yellow-500">
                             &gt; Refill Health (Pizza)
                          </button>
                          <button onClick={() => { handleHack('ammo', 9999); synth.playSuccess(); }} className="block w-full text-left hover:bg-zinc-900 px-2 py-1 text-yellow-500">
                             &gt; Refill Ammo (Jolt Cola)
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {isBreaching && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-black">
           {/* Glitch transition background */}
           <div className="absolute inset-0 bg-gradient-to-b from-cyan-950 via-black to-magenta-950 animate-pulse opacity-50"></div>
           
           {/* Animated scanlines */}
           <div className="absolute inset-0 bg-[linear-gradient(0deg,transparent_48%,rgba(0,255,255,0.1)_50%,transparent_52%)] bg-[length:100%_4px] animate-scan pointer-events-none"></div>
           
           {/* Chromatic aberration effect */}
           <div className="relative z-10">
             <div className="text-5xl font-black text-cyan-500 italic tracking-[0.2em] mb-8 absolute blur-sm" style={{transform: 'translate(-2px, 0)'}}>BREACH_SUCCESS</div>
             <div className="text-5xl font-black text-magenta-500 italic tracking-[0.2em] mb-8 absolute blur-sm" style={{transform: 'translate(2px, 0)'}}>BREACH_SUCCESS</div>
             <div className="text-5xl font-black text-white italic glitch-text tracking-[0.2em] mb-8 relative">BREACH_SUCCESS</div>
           </div>
           
           <div className="bg-gradient-to-r from-cyan-900/20 via-green-900/20 to-magenta-900/20 border-2 border-cyan-500 px-8 py-4 rounded relative overflow-hidden z-10 shadow-[0_0_50px_rgba(0,255,255,0.5)]">
               <div className="absolute top-0 left-0 w-full h-full bg-cyan-500/10 animate-scan"></div>
               <div className="text-[10px] text-cyan-400 font-bold uppercase mb-2 text-center tracking-widest">Capture The Flag</div>
               <div className="text-xl font-mono text-white tracking-widest">{currentFlag}</div>
           </div>
           
           {/* Matrix code rain effect */}
           <div className="text-[10px] text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 via-green-500 to-magenta-500 uppercase mt-8 font-black tracking-widest animate-pulse">
             Establishing Link to Node {gameState.level + 1}...
           </div>
           
           {/* Particle burst effect */}
           <div className="absolute inset-0 pointer-events-none">
             {[...Array(20)].map((_, i) => (
               <div
                 key={i}
                 className="absolute w-1 h-1 rounded-full animate-ping"
                 style={{
                   left: `${50 + Math.cos(i * 0.314) * 40}%`,
                   top: `${50 + Math.sin(i * 0.314) * 40}%`,
                   backgroundColor: i % 3 === 0 ? '#00ffff' : i % 3 === 1 ? '#ff00ff' : '#ffff00',
                   animationDelay: `${i * 0.1}s`,
                   animationDuration: '2s'
                 }}
               />
             ))}
           </div>
        </div>
      )}

      {isAscended && (
        <AscensionScreen 
          gameState={gameState} 
          onRestart={() => window.location.reload()} 
        />
      )}

      {/* Theme Selector */}
      <ThemeSelector 
        gameState={gameState} 
        onThemeChange={(theme) => setGameState(prev => ({ ...prev, activeTheme: theme }))} 
      />

      <header className="h-14 border-b border-zinc-900 bg-[#080808] px-8 flex items-center justify-between z-10 relative">
        <div className="flex items-center gap-4">
           <div className="text-green-500 font-black tracking-widest uppercase italic glitch-text text-lg">{gameState.title}</div>
           <button 
             onClick={() => handleHack('espEnabled', !gameState.espEnabled)}
             className={`text-[8px] font-bold px-2 py-0.5 rounded border transition-all uppercase ${gameState.espEnabled ? 'bg-yellow-900/40 text-yellow-500 border-yellow-600' : 'border-zinc-800 text-zinc-700 hover:border-zinc-600'}`}
           >
             {gameState.espEnabled ? 'ESP: ON' : 'ESP: OFF'}
           </button>
           
           <button 
             onClick={() => handleHack('isArchiveOpen', !gameState.isArchiveOpen)}
             className={`text-[8px] font-bold px-2 py-0.5 rounded border transition-all uppercase ml-2 ${gameState.isArchiveOpen ? 'bg-blue-900/40 text-blue-400 border-blue-600 shadow-[0_0_10px_#3b82f6]' : 'border-zinc-800 text-zinc-700 hover:border-zinc-600'}`}
           >
             {gameState.isArchiveOpen ? 'ARCHIVES: OPEN' : 'ARCHIVES: CLOSED'}
           </button>
        </div>
        <div className="flex gap-1">
          {['scanner', 'hex', 'monitor', 'asm', 'scripting', 'tutor', 'fuzzer'].map(tool => (
            <button key={tool} onClick={() => handleHack('activeTool', tool)}
              className={`text-[9px] uppercase font-black px-4 py-1.5 border transition-all relative overflow-hidden group 
                ${gameState.activeTool === tool ? 'bg-green-600 text-black border-green-400 shadow-[0_0_15px_rgba(0,255,0,0.4)]' : 'border-zinc-800 text-zinc-600 hover:text-green-400 hover:border-zinc-700'}
                ${suggestedTool === tool && gameState.activeTool !== tool ? 'animate-pulse border-green-800 text-green-700' : ''}
              `}>
              {suggestedTool === tool && <div className="absolute top-0 right-0 w-1.5 h-1.5 bg-green-500 rounded-full shadow-[0_0_5px_#22c55e]"></div>}
              {tool === 'asm' ? 'DEBUG/ASM' : tool}
              {tool === 'fuzzer' ? 'CHAOS_ENGINE' : ''}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 flex p-4 gap-4 overflow-hidden relative z-0">
        
        <ContextualSidebar gameState={gameState} currentLevel={currentLevel} />

        <section className="flex-1 flex flex-col gap-4 min-w-0">
          <div className="h-[500px] shrink-0 border border-zinc-900 rounded-xl overflow-hidden shadow-2xl relative">
             <div className="absolute top-2 left-2 z-20 flex flex-col gap-1">
                 <div className="bg-black/80 backdrop-blur px-2 py-1 rounded border border-zinc-800 text-[9px] font-mono">
                    <span className="text-red-400 font-bold">HP:</span> <span className="text-white">{gameState.health}</span>
                 </div>
                 <div className="bg-black/80 backdrop-blur px-2 py-1 rounded border border-zinc-800 text-[9px] font-mono">
                    <span className="text-yellow-400 font-bold">AMMO:</span> <span className="text-white">{gameState.ammo}</span>
                 </div>
                 <div className="bg-black/80 backdrop-blur px-2 py-1 rounded border border-zinc-800 text-[9px] font-mono">
                    <span className="text-cyan-400 font-bold">X:</span> <span className="text-white">{Math.floor(gameState.playerX)}</span>
                 </div>
             </div>
             <div className="absolute top-2 right-2 z-20 flex gap-2">
                 <div className="bg-black/60 backdrop-blur px-2 py-1 rounded border border-zinc-800 text-[8px] text-zinc-400">
                    CAM_01 [LIVE]
                 </div>
             </div>
             <GameCanvas gameState={gameState} onTick={() => {}} />
          </div>
          <div className="flex-1 min-h-0 bg-[#080808] border border-zinc-900 rounded-xl overflow-hidden relative shadow-2xl flex flex-col">
            {gameState.activeTool === 'scanner' && <MemoryScanner gameState={gameState} onApplyHack={handleHack} onScan={handleScan} />}
            {gameState.activeTool === 'hex' && <HexEditor gameState={gameState} onApplyHack={handleHack} />}
            {gameState.activeTool === 'monitor' && <SystemMonitor gameState={gameState} onUpdateTab={(t) => handleHack('monitorTab', t)} />}
            {gameState.activeTool === 'tutor' && <AITutor gameState={gameState} challenges={CURRICULUM} onApplyHack={handleHack} />}
            {gameState.activeTool === 'scripting' && <ScriptTerminal gameState={gameState} onApplyHack={handleHack} />}
            {gameState.activeTool === 'asm' && <ExploitWorkshop gameState={gameState} onApplyHack={handleHack} />}
            {gameState.activeTool === 'fuzzer' && <Fuzzer gameState={gameState} onApplyHack={handleHack} />}
          </div>
        </section>
      </main>

      {/* DRAGGABLE WINDOWS */}
      <DraggableWindow id="memoryScanner" minWidth={600} minHeight={400}>
        <MemoryScanner gameState={gameState} onApplyHack={handleHack} onScan={handleScan} />
      </DraggableWindow>

      <DraggableWindow id="hexEditor" minWidth={700} minHeight={500}>
        <HexEditor gameState={gameState} onApplyHack={handleHack} />
      </DraggableWindow>

      <DraggableWindow id="systemMonitor" minWidth={600} minHeight={400}>
        <SystemMonitor gameState={gameState} onUpdateTab={(t) => handleHack('monitorTab', t)} />
      </DraggableWindow>

      <DraggableWindow id="exploitWorkshop" minWidth={700} minHeight={600}>
        <ExploitWorkshop gameState={gameState} onApplyHack={handleHack} />
      </DraggableWindow>

      <DraggableWindow id="fuzzer" minWidth={600} minHeight={500}>
        <Fuzzer gameState={gameState} onApplyHack={handleHack} />
      </DraggableWindow>

      <DraggableWindow id="ircClient" minWidth={700} minHeight={500}>
        <div className="h-full overflow-hidden">
          <IRCClient gameState={gameState} />
        </div>
      </DraggableWindow>

      <DraggableWindow id="aiTutor" minWidth={600} minHeight={400}>
        <AITutor gameState={gameState} challenges={CURRICULUM} onApplyHack={handleHack} />
      </DraggableWindow>

      <DraggableWindow id="scriptTerminal" minWidth={600} minHeight={400}>
        <ScriptTerminal gameState={gameState} onApplyHack={handleHack} />
      </DraggableWindow>

      {/* TASKBAR */}
      <Taskbar />

      {/* FOOTER */}
      <footer className="h-8 bg-[#050505] border-t border-zinc-900 px-4 flex items-center justify-between text-[10px] font-bold text-zinc-400 uppercase z-10 relative">
         <div className="flex gap-6">
             <span className="hover:text-zinc-200 transition-colors cursor-help">
                <SubliminalText text="MEM_USAGE: 45%" altText="EGO_ATTACHMENT: 99%" />
             </span>
             <span className="hover:text-zinc-200 transition-colors cursor-help">
                <SubliminalText text="CPU_LOAD: 12%" altText="THOUGHT_NOISE: 12%" />
             </span>
             <span className="text-zinc-500">SESSION_ID: {gameState.baseAddress.substring(0,6)}</span>
             {gameState.level === 45 && (
               <button 
                 onClick={() => setIsAscended(true)} 
                 className="text-[8px] bg-purple-900/40 border border-purple-600 px-2 py-0.5 hover:bg-purple-800/60"
               >
                 DEBUG_ASCEND
               </button>
             )}
         </div>
         <div className="flex items-center gap-2">
             <span className="w-1.5 h-1.5 bg-green-700 rounded-full animate-pulse"></span>
             <span className="text-green-700 tracking-wider">
                <SubliminalText text="SECURE_CONNECTION" altText="REALITY_TUNNEL_ACTIVE" />
             </span>
         </div>
      </footer>
    </div>
  );
};

export default App;
