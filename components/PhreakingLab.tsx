
import React, { useState, useEffect, useRef } from 'react';
import { synth } from '../utils/audioSynth';

interface PhreakingLabProps {
  onSuccess: () => void;
  onClose: () => void;
}

type BoxType = 'blue' | 'red' | 'silver' | 'beige';
type ConnectionState = 'idle' | 'dial_tone' | 'trunk_seized' | 'dialing' | 'ringing' | 'connected' | 'operator' | 'ani_readback' | 'party_line';

const MF_FREQS: Record<string, [number, number]> = {
    '1': [700, 900], '2': [700, 1100], '3': [900, 1100],
    '4': [700, 1300], '5': [900, 1300], '6': [1100, 1300],
    '7': [700, 1500], '8': [900, 1500], '9': [1100, 1500],
    '0': [1300, 1500], 
    'KP': [1100, 1700], 'ST': [1500, 1700], // Key Pulse / Start
    '2600': [2600, 0] // Supervisor
};

const DTMF_FREQS: Record<string, [number, number]> = {
    '1': [697, 1209], '2': [697, 1336], '3': [697, 1477], 'A': [697, 1633],
    '4': [770, 1209], '5': [770, 1336], '6': [770, 1477], 'B': [770, 1633],
    '7': [852, 1209], '8': [852, 1336], '9': [852, 1477], 'C': [852, 1633],
    '*': [941, 1209], '0': [941, 1336], '#': [941, 1477], 'D': [941, 1633]
};

const RED_BOX_FREQS = {
    'nickel': 1, 'dime': 2, 'quarter': 5 // Pulses of 1700+2200Hz
};

const PhreakingLab: React.FC<PhreakingLabProps> = ({ onSuccess, onClose }) => {
  const [activeBox, setActiveBox] = useState<BoxType>('beige'); // Start with basic handset
  const [connState, setConnState] = useState<ConnectionState>('idle');
  const [log, setLog] = useState<string[]>(["[SYSTEM] PhreakOS v2.0 Loaded...", "[SYSTEM] Select a tool to begin."]);
  const [dialBuffer, setDialBuffer] = useState("");
  const [coinBalance, setCoinBalance] = useState(0.00);
  
  // Challenges state
  const [challenges, setChallenges] = useState({
      ani: false, // Automatic Number Identification (Who Am I?)
      operator: false, // Fool the operator
      longDistance: false, // Blue box routing
      mentorFound: false // Secret Mentor NPC
  });

  const ctxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    ctxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    return () => { ctxRef.current?.close(); };
  }, []);

  const addLog = (msg: string) => {
      setLog(prev => [...prev.slice(-12), msg]);
      
      // Play audio cue for VOICE messages
      if (msg.includes('[VOICE]')) {
          synth.playSuccess();
      } else if (msg.includes('OPERATOR:')) {
          synth.playGlitch();
      }
  };

  const playTone = (freqs: [number, number], duration: number = 0.2, type: 'sine' | 'triangle' = 'sine') => {
      if (!ctxRef.current) return;
      const osc1 = ctxRef.current.createOscillator();
      const osc2 = ctxRef.current.createOscillator();
      const gain = ctxRef.current.createGain();
      
      osc1.type = type;
      osc2.type = type;
      osc1.frequency.value = freqs[0];
      
      if (freqs[1] > 0) {
          osc2.frequency.value = freqs[1];
          osc2.connect(gain);
          osc2.start();
          osc2.stop(ctxRef.current.currentTime + duration);
      }

      osc1.connect(gain);
      gain.connect(ctxRef.current.destination);
      gain.gain.value = 0.1;
      
      osc1.start();
      osc1.stop(ctxRef.current.currentTime + duration);
  };

  // --- ACTIONS ---

  const handleHookSwitch = () => {
      if (connState === 'idle') {
          setConnState('dial_tone');
          addLog(">> Off-Hook. Dial Tone.");
          // Play continuous dial tone (350+440Hz) roughly
          playTone([350, 440], 1.5); 
      } else {
          setConnState('idle');
          setDialBuffer("");
          setCoinBalance(0);
          addLog(">> On-Hook.");
      }
  };

  const handleKeypad = (key: string) => {
      if (connState === 'idle') return;

      // Logic based on active box
      if (activeBox === 'blue') {
          if (connState !== 'trunk_seized' && key !== '2600') {
              // Standard MF tones only work after trunk seizure for routing
              // But user might be dialing normally first?
              // For simulation simplicity: Blue Box requires 2600 first
          }
          
          if (key === '2600') {
              playTone([2600, 0], 1.0);
              setConnState('trunk_seized');
              setDialBuffer("");
              addLog(">> 2600Hz Chirp sent. Trunk Seized.");
              addLog(">> Waiting for KP + Routing + ST...");
              return;
          }

          if (connState === 'trunk_seized') {
              const mf = MF_FREQS[key];
              if (mf) {
                  playTone(mf, 0.15);
                  if (key === 'KP') {
                      setDialBuffer("");
                      addLog(">> Key Pulse (KP). Routing Logic Reset.");
                  } else if (key === 'ST') {
                      addLog(`>> Start (ST). Routing to: ${dialBuffer}`);
                      // Check for Mentor sequence (916-689-9123)
                      if (dialBuffer === '9166899123') {
                          setChallenges(p => ({...p, mentorFound: true}));
                          setConnState('connected');
                          addLog(">> CONNECTION ESTABLISHED.");
                          addLog(">> [VOICE]: 'Welcome, seeker. The underground awaits.'");
                          addLog(">> [VOICE]: 'Your IRC access has been upgraded.'");
                          addLog(">> [VOICE]: 'Join #the_underground when you're ready.'");
                          addLog(">> [VOICE]: '0-day knowledge flows there. Use it wisely.'");
                          // Unlock IRC channel
                          if ((window as any).testSetGameState) {
                              (window as any).testSetGameState({ mentorChannelUnlocked: true });
                          }
                      } 
                      // Check for success condition
                      else if (dialBuffer === '5550199') { // Target Long Distance
                          setChallenges(p => ({...p, longDistance: true}));
                          setConnState('connected');
                          addLog(">> TOLL BYPASS SUCCESSFUL. CONNECTED TO LONDON MAIN.");
                      } else {
                          addLog(">> Routing failed. Invalid Number.");
                          setConnState('dial_tone');
                      }
                      setDialBuffer("");
                  } else {
                      setDialBuffer(prev => prev + key);
                  }
              }
          }
      } 
      else if (activeBox === 'silver' || activeBox === 'beige') {
          // Standard DTMF
          const dtmf = DTMF_FREQS[key];
          if (dtmf) {
              playTone(dtmf, 0.2);
              setDialBuffer(prev => prev + key);
              
              // ANI Check logic (958)
              const newBuf = dialBuffer + key;
              if (newBuf.endsWith('958')) {
                  setTimeout(() => {
                      addLog(">> ANI SYSTEM: 212-555-0133");
                      setChallenges(p => ({...p, ani: true}));
                      setConnState('ani_readback');
                  }, 1000);
              }
              
              // Operator logic (0)
              if (newBuf === '0') {
                  setTimeout(() => {
                      setConnState('operator');
                      addLog(">> OPERATOR: 'Please deposit $0.25 for this call.'");
                  }, 1500);
              }

              // Easter Egg: Mike Jones Heat Reset (281-330-8004)
              if (newBuf.endsWith('2813308004')) {
                  setTimeout(() => {
                      addLog(">> ROUTING TO HOUSTON, TX...");
                      addLog(">> [VOICE]: 'Mike Jones! Who? Mike Jones!'");
                      addLog(">> [SYSTEM]: HEAT RESET AUTHORIZED.");
                      addLog(">> [SYSTEM]: Agent trace cleared. You have 60 more seconds.");
                      // Reset the trace timer if game state is accessible
                      if ((window as any).testSetGameState) {
                          (window as any).testSetGameState({ 
                              agentInterdictionActive: false,
                              compliance: 0 
                          });
                      }
                      setConnState('connected');
                  }, 1500);
              }
              
              // Easter Egg: Sacramento Bridge IRC Unlock (916-555-0001)
              if (newBuf.endsWith('9165550001')) {
                  setTimeout(() => {
                      addLog(">> ROUTING TO SACRAMENTO, CA...");
                      addLog(">> CONNECTION ESTABLISHED: TOWER BRIDGE RELAY");
                      addLog(">> [VOICE]: 'The river flows beneath. IRC channel unlocked.'");
                      addLog(">> IRC ACCESS: #sacramento_bridge now available.");
                      if ((window as any).testSetGameState) {
                          (window as any).testSetGameState({ sacBridgeUnlocked: true });
                      }
                      setConnState('connected');
                  }, 1500);
              }
              
              // Easter Egg: Party Line (555-2600)
              if (newBuf.endsWith('5552600')) {
                  setTimeout(() => {
                      setConnState('party_line');
                      addLog(">> SWITCHING TO PARTY LINE CONFERENCE...");
                      // Simulate chat noise
                      const noiseInterval = setInterval(() => {
                          const speakers = ["Joybubbles", "Cap'n Crunch", "The Woz", "Mitnick"];
                          const msgs = ["Did you try the 2600Hz tone?", "I blue boxed my way here.", "The system is the solution.", "Free Kevin!"];
                          const rSpeaker = speakers[Math.floor(Math.random() * speakers.length)];
                          const rMsg = msgs[Math.floor(Math.random() * msgs.length)];
                          addLog(`[${rSpeaker}]: ${rMsg}`);
                      }, 2000);
                      
                      // Stop after a while or if hangup
                      setTimeout(() => clearInterval(noiseInterval), 20000);
                  }, 1500);
              }
          }
      }
  };

  const handleRedBoxCoin = (type: 'nickel' | 'dime' | 'quarter') => {
      if (activeBox !== 'red') return;
      if (connState !== 'operator') {
          addLog(">> No operator requesting coins.");
          return;
      }

      const pulses = RED_BOX_FREQS[type];
      const val = type === 'quarter' ? 0.25 : (type === 'dime' ? 0.10 : 0.05);
      
      // Simulate the chirps (1700+2200Hz)
      // Nickel: 1 chirp (66ms on)
      // Dime: 2 chirps (66ms on, 66ms off)
      // Quarter: 5 chirps (33ms on, 33ms off)
      
      let duration = type === 'quarter' ? 0.033 : 0.066;
      let count = pulses;
      
      const interval = setInterval(() => {
          if (count <= 0) {
              clearInterval(interval);
              return;
          }
          playTone([1700, 2200], duration);
          count--;
      }, duration * 2 * 1000);

      setCoinBalance(prev => {
          const newState = prev + val;
          addLog(`>> Deposited $${val.toFixed(2)}. Total: $${newState.toFixed(2)}`);
          
          if (newState >= 0.25 && !challenges.operator) {
              setTimeout(() => {
                  setChallenges(p => ({...p, operator: true}));
                  addLog(">> OPERATOR: 'Thank you.' [CLICK] Connected.");
                  setConnState('connected');
              }, 1500);
          }
          return newState;
      });
  };

  // Check overall victory
  useEffect(() => {
      if (challenges.ani && challenges.longDistance && challenges.operator) {
          setTimeout(onSuccess, 2000);
      }
  }, [challenges, onSuccess]);

  return (
    <div className="fixed inset-0 z-[250] bg-black/90 flex items-center justify-center font-mono text-zinc-300">
        <div className="w-[900px] h-[600px] bg-[#1a1a1a] border-4 border-zinc-700 rounded-lg shadow-2xl flex relative overflow-hidden">
            
            {/* LEFT: THE TERMINAL */}
            <div className="w-1/2 bg-black border-r border-zinc-700 p-4 flex flex-col font-mono text-xs">
                <div className="text-green-500 font-bold mb-4 border-b border-zinc-800 pb-2 flex justify-between">
                    <span>PHREAK_OS_TERMINAL</span>
                    <span>{connState.toUpperCase()}</span>
                </div>
                <div className="flex-1 overflow-y-auto space-y-1 mb-4 custom-scrollbar text-[10px] text-green-400">
                    {log.map((l, i) => <div key={i}>{l}</div>)}
                </div>
                
                {/* Visualizer for Line Status */}
                <div className="h-24 bg-zinc-900 border border-zinc-700 p-2 relative">
                    <div className="absolute top-2 right-2 text-[9px] text-zinc-500">LINE VOLTAGE</div>
                    <div className="mt-4 flex gap-1 items-end h-10">
                        {[...Array(20)].map((_, i) => (
                            <div key={i} className={`w-2 bg-green-900 transition-all duration-100`} style={{height: `${Math.random() * 100}%`}}></div>
                        ))}
                    </div>
                    <div className="mt-2 text-[10px] text-zinc-400 flex justify-between">
                        <span>BUFFER: {dialBuffer}</span>
                        <span>CREDIT: ${coinBalance.toFixed(2)}</span>
                    </div>
                </div>

                {/* Challenge Checklist */}
                <div className="mt-4 border-t border-zinc-800 pt-4">
                    <div className="text-[10px] font-bold text-zinc-500 mb-2 uppercase">Objectives</div>
                    <div className={`text-[10px] ${challenges.ani ? 'text-green-500 line-through' : 'text-zinc-400'}`}>[ ] ID THE LINE (ANI 958)</div>
                    <div className={`text-[10px] ${challenges.operator ? 'text-green-500 line-through' : 'text-zinc-400'}`}>[ ] SOCIAL ENGINEER OPERATOR (RED BOX)</div>
                    <div className={`text-[10px] ${challenges.longDistance ? 'text-green-500 line-through' : 'text-zinc-400'}`}>[ ] INTERNATIONAL BYPASS (BLUE BOX)</div>
                </div>
            </div>

            {/* RIGHT: THE HARDWARE */}
            <div className="w-1/2 bg-[#d4d4d4] flex flex-col relative p-6">
                <button onClick={onClose} className="absolute top-2 right-2 text-zinc-500 hover:text-red-500 font-bold text-xs">X</button>
                
                {/* Mode Switcher */}
                <div className="flex justify-center gap-2 mb-8 bg-zinc-300 p-2 rounded-full shadow-inner">
                    {(['beige', 'silver', 'blue', 'red'] as BoxType[]).map(b => (
                        <button 
                            key={b}
                            onClick={() => { setActiveBox(b); setDialBuffer(""); }}
                            className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase transition-all ${activeBox === b ? 'bg-zinc-800 text-white shadow-lg scale-105' : 'text-zinc-500 hover:text-zinc-800'}`}
                        >
                            {b} Box
                        </button>
                    ))}
                </div>

                {/* THE BOX UI */}
                <div className="flex-1 flex items-center justify-center">
                    
                    {/* BEIGE BOX (Lineman Set) */}
                    {activeBox === 'beige' && (
                        <div className="w-48 bg-[#f5f5dc] border-4 border-[#e0e0b0] rounded-xl p-4 shadow-xl relative mt-8">
                            <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-4 h-20 bg-black rounded-t-full"></div>
                            <div className="grid grid-cols-3 gap-2 mb-4">
                                {['1','2','3','4','5','6','7','8','9','*','0','#'].map(k => (
                                    <button key={k} onMouseDown={() => handleKeypad(k)} className="w-10 h-10 bg-zinc-800 rounded-full text-white font-bold shadow-md active:bg-black active:translate-y-0.5">{k}</button>
                                ))}
                            </div>
                            <button onClick={handleHookSwitch} className={`w-full py-2 rounded font-bold text-xs ${connState === 'idle' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
                                {connState === 'idle' ? 'DIAL' : 'HANG UP'}
                            </button>
                        </div>
                    )}

                    {/* SILVER BOX (DTMF + ABCD) */}
                    {activeBox === 'silver' && (
                        <div className="w-56 bg-zinc-300 border-4 border-zinc-400 rounded p-4 shadow-xl">
                            <div className="text-[10px] text-center mb-2 font-black tracking-widest text-zinc-500">SILVER TONE</div>
                            <div className="grid grid-cols-4 gap-2 mb-4">
                                {['1','2','3','A','4','5','6','B','7','8','9','C','*','0','#','D'].map(k => (
                                    <button key={k} onMouseDown={() => handleKeypad(k)} className={`w-10 h-8 rounded text-xs font-bold shadow-md active:translate-y-0.5 ${['A','B','C','D'].includes(k) ? 'bg-red-800 text-white' : 'bg-black text-zinc-300'}`}>{k}</button>
                                ))}
                            </div>
                            <button onClick={handleHookSwitch} className={`w-full py-2 rounded font-bold text-xs ${connState === 'idle' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
                                TOGGLE LINE
                            </button>
                        </div>
                    )}

                    {/* BLUE BOX (MF Tones) */}
                    {activeBox === 'blue' && (
                        <div className="w-56 bg-blue-800 border-4 border-blue-900 rounded p-4 shadow-xl relative">
                            <div className="absolute top-2 right-2 text-[8px] text-white opacity-50">2600HZ READY</div>
                            <div className="grid grid-cols-3 gap-3 mb-6">
                                {['1','2','3','4','5','6','7','8','9','KP','0','ST'].map(k => (
                                    <button key={k} onMouseDown={() => handleKeypad(k)} className="w-12 h-12 bg-white rounded-full text-blue-900 font-black shadow-[0_4px_0_#ccc] active:shadow-none active:translate-y-1">{k}</button>
                                ))}
                            </div>
                            <button onMouseDown={() => handleKeypad('2600')} className="w-full bg-red-600 text-white font-bold py-3 rounded shadow-[0_4px_0_#990000] active:shadow-none active:translate-y-1 mb-2 text-xs">
                                SEIZE TRUNK (2600Hz)
                            </button>
                            <div className="text-[8px] text-center text-blue-200">Sequence: 2600 -&gt; KP -&gt; Num -&gt; ST</div>
                        </div>
                    )}

                    {/* RED BOX (Coins) */}
                    {activeBox === 'red' && (
                        <div className="w-48 bg-red-800 border-4 border-red-900 rounded p-4 shadow-xl flex flex-col gap-4">
                            <div className="bg-black p-2 text-red-500 font-mono text-center border-2 border-red-950 text-xs">
                                PAYPHONE EMULATOR
                            </div>
                            <div className="flex justify-between">
                                <button onClick={() => handleRedBoxCoin('nickel')} className="w-12 h-12 rounded-full bg-zinc-400 border-2 border-zinc-500 text-[10px] font-bold shadow-lg active:scale-95 flex items-center justify-center">5¢</button>
                                <button onClick={() => handleRedBoxCoin('dime')} className="w-10 h-10 rounded-full bg-zinc-400 border-2 border-zinc-500 text-[10px] font-bold shadow-lg active:scale-95 flex items-center justify-center mt-1">10¢</button>
                                <button onClick={() => handleRedBoxCoin('quarter')} className="w-14 h-14 rounded-full bg-zinc-400 border-2 border-zinc-500 text-[10px] font-bold shadow-lg active:scale-95 flex items-center justify-center -mt-1">25¢</button>
                            </div>
                            <div className="text-[9px] text-center text-red-200 mt-2">
                                Simulates 1700Hz + 2200Hz ACTS tones.
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    </div>
  );
};

export default PhreakingLab;
