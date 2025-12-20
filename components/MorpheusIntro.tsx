
import React, { useState, useEffect } from 'react';
import { getMorpheusIntro } from '../services/geminiService';

interface MorpheusIntroProps {
  onStart: () => void;
}

const MorpheusIntro: React.FC<MorpheusIntroProps> = ({ onStart }) => {
  const [text, setText] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [displayedText, setDisplayedText] = useState('');
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const fetchIntro = async () => {
      const intro = await getMorpheusIntro();
      setText(intro || '');
      setLoading(false);
    };
    fetchIntro();
  }, []);

  useEffect(() => {
    if (!loading && text && index < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText(prev => prev + text[index]);
        setIndex(prev => prev + 1);
      }, 20);
      return () => clearTimeout(timeout);
    }
  }, [loading, text, index]);

  return (
    <div className="fixed inset-0 z-[100] bg-black flex items-center justify-center p-8 font-mono overflow-hidden">
      {/* Background Matrix Rain Effect Simulation */}
      <div className="absolute inset-0 opacity-10 pointer-events-none overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <div 
            key={i} 
            className="absolute text-green-500 text-[10px] animate-pulse"
            style={{ 
              left: `${i * 5}%`, 
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`
            }}
          >
            {Math.random().toString(36).substring(2, 15)}
          </div>
        ))}
      </div>

      <div className="max-w-2xl w-full bg-black border border-green-900/50 p-8 shadow-[0_0_50px_rgba(34,197,94,0.1)] relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-green-500 to-transparent"></div>
        
        <header className="mb-8 border-b border-zinc-900 pb-4 flex justify-between items-center">
          <h1 className="text-green-500 font-black tracking-[0.3em] uppercase text-sm glitch-text">Incoming_Transmission</h1>
          <span className="text-[10px] text-green-900">SOURCE: [THE_CONSTRUCT]</span>
        </header>

        <div className="min-h-[300px] mb-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-green-800">
              <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-[10px] animate-pulse">ESTABLISHING_NEURAL_LINK...</span>
            </div>
          ) : (
            <div className="text-green-400 text-sm leading-relaxed whitespace-pre-wrap italic">
              {displayedText}
              <span className="inline-block w-2 h-4 bg-green-500 ml-1 animate-pulse"></span>
            </div>
          )}
        </div>

        <div className="flex justify-center gap-4">
          {!loading && index >= text.length && (
            <button 
              onClick={onStart}
              className="px-12 py-3 bg-green-900/20 border border-green-500 text-green-500 font-black uppercase text-xs hover:bg-green-500 hover:text-black transition-all shadow-[0_0_20px_rgba(34,197,94,0.2)] active:scale-95"
            >
              Take the Red Pill
            </button>
          )}
        </div>
      </div>

      {/* Construct Visuals */}
      <div className="fixed bottom-8 left-8 text-[8px] text-zinc-800 uppercase tracking-widest pointer-events-none">
        Projection_ID: 0x992-M
      </div>
      <div className="fixed top-8 right-8 text-[8px] text-zinc-800 uppercase tracking-widest pointer-events-none">
        Neural_Latency: 0.02ms
      </div>
    </div>
  );
};

export default MorpheusIntro;
