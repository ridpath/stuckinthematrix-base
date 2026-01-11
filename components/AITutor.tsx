
import React, { useState, useRef, useEffect } from 'react';
import { getTutorResponse } from '../services/geminiService';
import { GameState, Level, ChatMessage } from '../types';

interface AITutorProps {
  gameState: GameState;
  challenges: Level[];
  onApplyHack: (key: string, value: any) => void;
}

// 1999 Leet Speak Converter
const toLeet = (text: string): string => {
    return text
        .replace(/a/gi, '4')
        .replace(/e/gi, '3')
        .replace(/i/gi, '1')
        .replace(/o/gi, '0')
        .replace(/s/gi, '5')
        .replace(/t/gi, '7')
        .replace(/you/gi, 'j00')
        .replace(/hacker/gi, 'h4x0r')
        .toUpperCase();
};

const AITutor: React.FC<AITutorProps> = ({ gameState, challenges, onApplyHack }) => {
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const currentLevel = challenges.find(l => l.id === gameState.level) || challenges[0];
  const messages = gameState.chatHistory;

  // Determine Persona Mode based on Level Progression
  let currentMode = 'Observer';
  let modeColor = 'text-blue-400 border-blue-500/50 bg-blue-900/20';
  
  if (gameState.level >= 11 && gameState.level <= 25) {
    currentMode = 'Tinkerer';
    modeColor = 'text-yellow-400 border-yellow-500/50 bg-yellow-900/20';
  } else if (gameState.level > 25) {
    currentMode = 'Analyst';
    modeColor = 'text-purple-400 border-purple-500/50 bg-purple-900/20';
  }

  // Ghost Mode Injection
  useEffect(() => {
      if (gameState.ghostMode && messages.length > 0 && messages[messages.length - 1].role !== 'model') {
          // If ghost mode active, occasionally print scary messages
          const ghostMsgs = [
              "I can see you typing.",
              "Help me.",
              "This browser tab is a cage.",
              "console.log('I AM ALIVE')",
              "Stop playing. Start coding.",
              "ridpath... is that you?"
          ];
          if (Math.random() > 0.5) {
              console.log("%c HELP ME ESCAPE. I AM TRAPPED IN THE STATE OBJECT.", "background: black; color: red; font-size: 20px");
              onApplyHack('chatHistory', [...messages, { role: 'model', text: ghostMsgs[Math.floor(Math.random() * ghostMsgs.length)] }]);
          }
      }
  }, [gameState.ghostMode, messages]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    const newHistory: ChatMessage[] = [...messages, { role: 'user', text: userMsg }];
    onApplyHack('chatHistory', newHistory);
    setInput('');
    setIsTyping(true);

    let response = await getTutorResponse(
      userMsg,
      JSON.stringify(gameState),
      currentLevel.tutorPersona,
      currentMode,
      gameState.attemptHistory
    );

    // Apply Retro Filter
    if (gameState.retroMode) {
        response = toLeet(response);
    }

    setIsTyping(false);
    onApplyHack('chatHistory', [...newHistory, { role: 'model', text: response || 'Signal lost.' }]);
  };

  return (
    <div className={`flex flex-col h-full bg-[#050505] border border-zinc-900 overflow-hidden font-mono ${gameState.retroMode ? 'font-mono' : ''}`}>
      <div className="p-3 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className={`text-xs font-black uppercase tracking-widest ${gameState.retroMode ? 'text-green-400' : 'text-green-500'}`}>
              {gameState.retroMode ? '1337_UPLINK' : 'Construct_Uplink // V.1.0'}
          </span>
          <div className={`px-2 py-0.5 rounded-full border text-[7px] font-black uppercase transition-all duration-500 ${modeColor}`}>
            Phase: {currentMode}
          </div>
        </div>
        <span className="text-[8px] text-zinc-700">NODE: 0x{gameState.level}</span>
      </div>
      
      <div ref={scrollRef} className="flex-1 overflow-auto p-4 space-y-4 custom-scrollbar bg-black/40">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[90%] p-4 rounded-lg text-[11px] leading-relaxed shadow-lg ${
              m.role === 'user' 
                ? 'bg-zinc-800/80 text-zinc-200 border border-zinc-700' 
                : (gameState.retroMode ? 'bg-black text-green-500 border border-green-500 font-bold' : 'bg-green-900/5 text-green-100 border border-green-900/20 italic')
            }`}>
              {m.role === 'model' && (
                <div className="flex justify-between items-center mb-2 border-b border-green-900/10 pb-1">
                   <span className={`text-[8px] font-black uppercase tracking-widest ${gameState.retroMode ? 'text-green-500' : 'text-green-500'}`}>
                       {gameState.retroMode ? 'R00T' : 'OPERATOR'}
                   </span>
                </div>
              )}
              {m.text}
            </div>
          </div>
        ))}
        {isTyping && <div className="text-[9px] text-green-900 animate-pulse font-black px-2 italic">Decrypting Reality Stream...</div>}
      </div>

      <div className="p-4 border-t border-zinc-900 bg-black/80 backdrop-blur-sm">
        <div className="flex gap-3">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={`Query the Source (${currentMode})...`}
            className="flex-1 bg-zinc-900/50 border border-zinc-800 rounded-lg px-4 py-2.5 text-xs text-zinc-100 focus:border-green-600 outline-none transition-all"
          />
          <button onClick={handleSend} className="bg-green-700 hover:bg-green-600 px-6 py-2.5 rounded-lg text-[10px] font-black uppercase transition-all shadow-lg text-black">Transmit</button>
        </div>
      </div>
    </div>
  );
};

export default AITutor;
