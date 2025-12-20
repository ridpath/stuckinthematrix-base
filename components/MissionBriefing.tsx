
import React, { useEffect, useState } from 'react';
import { Level } from '../types';
import { synth } from '../utils/audioSynth';

interface MissionBriefingProps {
  level: Level;
  onAccept: () => void;
}

const MissionBriefing: React.FC<MissionBriefingProps> = ({ level, onAccept }) => {
  const [visible, setVisible] = useState(false);
  const [decryptedText, setDecryptedText] = useState("");
  const [isDecrypting, setIsDecrypting] = useState(true);

  useEffect(() => {
    setVisible(true);
    let chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+";
    let iterations = 0;
    const targetText = level.description;
    
    const interval = setInterval(() => {
      // Audio Feedback
      if (Math.random() > 0.7) synth.playTyping();

      setDecryptedText(prev => {
        return targetText.split("").map((letter, index) => {
          if (index < iterations) return letter;
          return chars[Math.floor(Math.random() * chars.length)];
        }).join("");
      });
      
      if (iterations >= targetText.length) {
         clearInterval(interval);
         setIsDecrypting(false);
      }
      iterations += 1/2; // Speed of decryption
    }, 10);
    
    return () => clearInterval(interval);
  }, [level]);

  return (
    <div className={`fixed inset-0 z-[90] flex items-center justify-center bg-black/90 backdrop-blur-md transition-opacity duration-500 ${visible ? 'opacity-100' : 'opacity-0'}`}>
      <div className="w-[700px] bg-black border border-green-800 shadow-[0_0_100px_rgba(20,83,45,0.3)] relative overflow-hidden flex flex-col">
        
        {/* Top Bar */}
        <div className="h-8 bg-zinc-900 border-b border-green-900/50 flex items-center justify-between px-4">
           <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-[10px] font-black tracking-[0.2em] text-green-500 uppercase">SIGNAL_INTERCEPT // SAT_UPLINK_04</span>
           </div>
           <span className="text-[10px] text-zinc-600 font-mono">ENCRYPTION: BROKEN</span>
        </div>

        <div className="p-8 relative grid grid-cols-4 gap-8">
           {/* Left Column: Stats */}
           <div className="col-span-1 border-r border-zinc-900 pr-4 flex flex-col gap-6">
              <div>
                 <div className="text-[8px] text-zinc-600 uppercase font-bold mb-1">Target Node</div>
                 <div className="text-2xl font-black text-white">{level.id.toString().padStart(2, '0')}</div>
              </div>
              <div>
                 <div className="text-[8px] text-zinc-600 uppercase font-bold mb-1">Difficulty</div>
                 <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                       <div key={i} className={`h-1 w-full ${i < Math.ceil(level.id / 9) ? 'bg-red-500' : 'bg-zinc-800'}`}></div>
                    ))}
                 </div>
              </div>
              <div className="mt-auto">
                 <div className="text-[8px] text-zinc-600 uppercase font-bold mb-2">Required Tech</div>
                 <div className="text-[9px] font-mono text-green-400 border border-green-900/50 p-2 bg-green-900/10">
                    {level.requiredSkill}
                 </div>
              </div>
           </div>

           {/* Right Column: Briefing */}
           <div className="col-span-3 space-y-6">
              <h1 className="text-3xl font-black text-white uppercase tracking-tighter mb-2 glitch-text">{level.title}</h1>
              
              <div className="bg-zinc-900/20 border-l-2 border-green-600 p-4 min-h-[100px]">
                 <h3 className="text-[10px] text-green-500 font-bold uppercase tracking-widest mb-2">Decrypted Transmission</h3>
                 <p className="text-sm text-zinc-300 font-mono leading-relaxed break-words">
                    {decryptedText}
                 </p>
              </div>

              <div className="flex justify-between items-end border-t border-zinc-900 pt-6">
                  <div>
                      <div className="text-[9px] text-zinc-500 uppercase font-bold">Reward Vector</div>
                      <div className="text-xs text-yellow-500 font-bold mt-1">FLAG_CAPTURE + ROOT_ACCESS</div>
                  </div>
                  
                  <button 
                    onClick={() => { setVisible(false); setTimeout(onAccept, 300); }}
                    disabled={isDecrypting}
                    className="px-8 py-3 bg-green-600 text-black font-black uppercase tracking-[0.2em] hover:bg-white transition-all text-xs disabled:opacity-50 disabled:cursor-wait"
                  >
                    {isDecrypting ? 'DECRYPTING...' : 'INITIATE HACK'}
                  </button>
              </div>
           </div>
        </div>

        {/* Decorative Grid Background */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.05]" style={{backgroundImage: 'linear-gradient(#0f0 1px, transparent 1px), linear-gradient(90deg, #0f0 1px, transparent 1px)', backgroundSize: '20px 20px'}}></div>
      </div>
    </div>
  );
};

export default MissionBriefing;
