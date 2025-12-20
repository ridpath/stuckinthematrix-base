
import React, { useRef, useState, useEffect } from 'react';
import { GameState, SideQuest } from '../types';
import { SIDE_QUESTS } from '../sideQuests';

interface ArchiveWindowProps {
  gameState: GameState;
  onClose: () => void;
  onAdvance: () => void;
}

const ADS = [
  "WIN A FREE IPOD NOW!",
  "CONGRATULATIONS VISITOR 999,999",
  "MAKE MONEY FAST $$$",
  "PUNCH THE MONKEY TO WIN",
  "YOUR COMPUTER MAY BE INFECTED",
  "CLICK HERE FOR SMILEYS",
  "TOOLBAR INSTALLER FREE"
];

const CLIPPY_QUOTES = [
  "It looks like you're trying to crack software. Would you like help failing?",
  "I noticed you haven't bought a license yet.",
  "That memory address looks dangerous.",
  "Are you sure you want to modify that?",
  "I can't let you do that, Dave.",
  "Searching for 'Skill'...",
  "Error: User competence not found.",
  "Why are you still here?",
  "Pathetic attempt at a jump instruction.",
  "Did you try turning it off and on again?"
];

const ArchiveWindow: React.FC<ArchiveWindowProps> = ({ gameState, onClose, onAdvance }) => {
  const currentQuest = SIDE_QUESTS[gameState.sideQuestIndex] || SIDE_QUESTS[0];
  const TargetComponent = currentQuest.component;
  const isComplete = currentQuest.objective(gameState);
  
  // Draggable Logic
  const [pos, setPos] = useState({ x: 100, y: 100 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  // Immersion State
  const [adIndex, setAdIndex] = useState(0);
  const [clippyMsg, setClippyMsg] = useState(CLIPPY_QUOTES[0]);
  const [showClippy, setShowClippy] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
        setAdIndex(Math.floor(Math.random() * ADS.length));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
     // Randomly show clippy
     const interval = setInterval(() => {
        if (Math.random() > 0.7) {
            setClippyMsg(CLIPPY_QUOTES[Math.floor(Math.random() * CLIPPY_QUOTES.length)]);
            setShowClippy(true);
        } else {
            setShowClippy(false);
        }
     }, 8000);
     return () => clearInterval(interval);
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        setPos({ x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y });
      }
    };
    const handleMouseUp = () => setIsDragging(false);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  return (
    <div 
      className="fixed z-50 w-96 shadow-[10px_10px_0px_rgba(0,0,0,0.5)] border-2 border-zinc-400 bg-[#ECE9D8] font-sans flex flex-col select-none"
      style={{ left: pos.x, top: pos.y }}
    >
      {/* Title Bar */}
      <div 
        className="bg-gradient-to-r from-blue-800 to-blue-600 text-white px-2 py-1 flex justify-between items-center cursor-move select-none"
        onMouseDown={handleMouseDown}
      >
        <div className="flex items-center gap-2 text-xs font-bold">
           <img src="https://win98icons.alexmeub.com/icons/png/computer_explorer-4.png" className="w-4 h-4" alt="icon" />
           {currentQuest.filename}
        </div>
        <div className="flex gap-1">
           <button onClick={onClose} className="bg-[#ECE9D8] text-black w-4 h-4 flex items-center justify-center text-[10px] font-bold border border-white shadow shadow-black leading-none pb-1 hover:bg-red-500 hover:text-white">x</button>
        </div>
      </div>

      {/* Menu Bar */}
      <div className="bg-[#ECE9D8] px-2 py-0.5 text-[10px] flex gap-3 border-b border-zinc-400 text-black">
         <span className="underline cursor-pointer hover:bg-blue-800 hover:text-white px-1">F</span>ile
         <span className="underline cursor-pointer hover:bg-blue-800 hover:text-white px-1">E</span>dit
         <span className="underline cursor-pointer hover:bg-blue-800 hover:text-white px-1">D</span>ebug
         <span className="underline cursor-pointer hover:bg-blue-800 hover:text-white px-1">H</span>elp
      </div>

      {/* Main Content Area (The Target App) */}
      <div className="h-64 relative bg-white border-2 border-inset border-zinc-300 m-1 overflow-hidden">
         <TargetComponent state={gameState.archiveMemory} />
         
         {/* Success Overlay */}
         {isComplete && (
            <div className="absolute inset-0 bg-green-500/20 flex flex-col items-center justify-center backdrop-blur-sm z-50 animate-fade-in">
               <div className="bg-black border-2 border-green-500 p-4 shadow-2xl text-center">
                  <div className="text-green-500 font-black uppercase text-xs mb-2 tracking-widest">CRACK SUCCESSFUL</div>
                  <button 
                    onClick={onAdvance}
                    className="bg-green-600 text-black px-4 py-1 text-[10px] font-bold uppercase hover:bg-white"
                  >
                    Load Next Binary
                  </button>
               </div>
            </div>
         )}
      </div>

      {/* Fake Adware Banner */}
      <div className="h-8 bg-black m-1 mb-0 border border-zinc-500 flex items-center justify-center overflow-hidden cursor-pointer hover:opacity-80">
         <div className="text-[10px] font-black tracking-widest text-yellow-400 animate-pulse whitespace-nowrap">
             {ADS[adIndex]}
         </div>
      </div>

      {/* Status Bar */}
      <div className="bg-[#ECE9D8] border-t border-zinc-400 px-2 py-0.5 text-[9px] text-zinc-600 flex justify-between">
         <span>Mem: 0x900000+</span>
         <span>Quest: {gameState.sideQuestIndex + 1} / {SIDE_QUESTS.length}</span>
      </div>

      {/* "Paperclip" Assistant */}
      {showClippy && (
         <div className="absolute -right-24 bottom-10 w-24 animate-bounce-in">
            <div className="bg-[#FFFFE1] border border-black rounded p-2 text-[9px] mb-2 shadow-lg text-black relative">
               {clippyMsg}
               <div className="absolute -bottom-1 left-4 w-2 h-2 bg-[#FFFFE1] border-b border-r border-black rotate-45"></div>
            </div>
            <div className="w-8 h-8 mx-auto text-4xl">📎</div>
         </div>
      )}
    </div>
  );
};

export default ArchiveWindow;
