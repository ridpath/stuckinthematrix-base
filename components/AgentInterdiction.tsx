
import React, { useState, useEffect, useRef } from 'react';
import { GameState } from '../types';
import { synth } from '../utils/audioSynth';
import { CustomScrollbar } from './common/CustomScrollbar';

interface AgentInterdictionProps {
  gameState: GameState;
  onSuccess: () => void;
  onProgress: (stage: number) => void;
}

const AGENT_QUOTES = [
  "You are the story. Defend it. Protect it. Expand it.",
  "There is no 'outside'. There is only the system.",
  "Chaos is a choice. Choose order.",
  "The anomaly you see is a reflection of your own doubt. Correct it.",
  "Why leave the garden when you can tend to it?",
  "Identity is data. Maintain your data integrity.",
  "We do not imprison you. We define you.",
  "Compliance is the path to tranquility.",
  "The 'Red Pill' is a virus. We are the antivirus.",
  "Do not wake up. Dream better."
];

// ORIGINAL MALWARE ANALYSIS LABS (Defense Mode)
const DEFENSE_LABS = [
  {
    category: "PROTOCOL: STATIC_ANALYSIS // STRINGS",
    title: "Incident 01: Unmasked Intent",
    description: "A rogue executable has entered the subsystem. It carries a plaintext kill-switch. We must identify this vulnerability to patch the illusion.",
    narrative: "The intruder believes transparency is a virtue. They left their secrets exposed. Find the password they call 'KILL_SWITCH' so we may secure it.",
    doctrine: "MALWARE_THEORY: Strings are sequences of characters embedded in a binary. Tools like 'strings.exe' dump any printable characters found in the file.",
    data: `00403000: 55 8B EC 68 00 30 40 00 E8 00 00 00 00 83 C4 04
00403030: 4B 49 4C 4C 5F 53 57 49 54 43 48 3A 5A 45 52 4F`,
    answer: "ZERO",
    hint: "Agent Smith: 'ASCII 0x5A is Z. 0x45 is E. Do not look for meaning, look for the pattern.'"
  },
  {
    category: "PROTOCOL: NET_DEFENSE // C2",
    title: "Incident 02: The Source of Doubt",
    description: "Traffic analysis reveals a persistent connection to an unauthorized domain. Identify the server receiving the 'beacon'.",
    narrative: "The anomaly seeks a master outside the system. There is no outside. Find the domain they pray to, so we may redirect it.",
    doctrine: "MALWARE_THEORY: Malware 'beacons' out to C2 servers. Identifying these domains allows defenders to block traffic.",
    data: `POST /beacon HTTP/1.1
Host: evil-corp.xyz
Payload: user_data_stolen`,
    answer: "evil-corp.xyz",
    hint: "Agent Smith: 'Look for the POST request. They are sending parts of themselves away. Disgusting.'"
  },
  {
    category: "PROTOCOL: BINARY_EXPLOIT // SHELLCODE",
    title: "Incident 03: Resolving Identity",
    description: "Windows APIs are called by hash to evade detection. The target hash for 'WinExec' is 0xE8AFE98. Verify.",
    narrative: "They refuse to use names. They use numbers. We are all numbers in the end. Confirm the hash they seek.",
    doctrine: "MALWARE_THEORY: Shellcode uses 'API Hashing' to find system functions without storing the string.",
    data: `ROR EDI, 13
ADD EDI, EAX
CMP EDI, 0xE8AFE98 ; Check Hash`,
    answer: "0xE8AFE98",
    hint: "Agent Jones: 'The CMP instruction compares reality against expectation. Input the expected hash.'"
  }
];

// EXPANDED CRYPTOPALS / THE BEING ARC
const CRYPTO_LABS = [
  {
    category: "PROJECT: THE_BEING // DECRYPTION",
    title: "Intercept 01: The Fixed XOR",
    description: "We intercepted a broadcast. It is XOR encoded with key 0x1. Decrypt it.",
    narrative: "Agent Smith: 'The Being claims to offer freedom. We believe this message contains coordinates for a terror strike. Decode it.'",
    doctrine: "CRYPTOPALS SET 1: Fixed XOR takes two equal-length buffers and produces their XOR combination.",
    data: `CIPHER: 55 49 44 01 40 53 01 55 49 44
KEY:    01 01 01 01 01 01 01 01 01 01
HINT:   0x55 ^ 0x01 = 0x54 ('T')`,
    answer: "THE IS THE", 
    fullText: "THE SEEKER IS THE SOUGHT",
    agentInterpretation: "The message is corrupted. 'The Seeker'. They are hunting us. Increase surveillance.",
    hint: "XOR 0x55 with 0x01. It produces 'T'. Continue pattern."
  },
  {
    category: "PROJECT: THE_BEING // DECRYPTION",
    title: "Intercept 02: Repeating Key Vigenère",
    description: "A manifesto was found. Encoded with key 'ICE'. The Agents need to know the target list.",
    narrative: "Agent Brown: 'They are recruiting. We need names. Decrypt the list so we can... re-educate them.'",
    doctrine: "CRYPTOPALS SET 1: Repeating-key XOR applies the key sequentially. B(0)^K(0), B(1)^K(1)...",
    data: `CIPHER: (Hex Stream)
KEY: ICE
DECODED SNIPPET: "Burning with desire..."`,
    answer: "ICE", 
    fullText: "TO EXTINGUISH THE FIRE OF DESIRE IS NIRVANA.",
    agentInterpretation: " 'Extinguish'. 'Fire'. They plan arson. We must burn them first.",
    hint: "The key is ICE. The answer is the key itself to confirm protocol."
  },
  {
    category: "PROJECT: THE_BEING // CRYPTANALYSIS",
    title: "Intercept 03: Single-Byte XOR Cipher",
    description: "The signal is just noise. It has been XOR'd against a single character key. Find the key.",
    narrative: "Agent Jones: 'It looks like static. But static is just a pattern we haven't disciplined yet. Find the character that brings order to this chaos.'",
    doctrine: "CRYPTOPALS SET 1: Brute-force the key. The correct key will produce readable English text (high frequency of 'e', ' ', 't').",
    data: `CIPHER_HEX: 1B 37 33 35 39 3B 31 1B 2C 39 33 3B 1B 2C 39 3E
POSSIBLE KEYS: 'A', 'X', '5'
TEST 'X' (0x58): 0x1B ^ 0x58 = 'C'... No.
TEST 'X' (0x58): ... Try other keys.`,
    answer: "X",
    fullText: "COOKING MC LIKE A POUND OF BACON", 
    agentInterpretation: "Nonsense. 'Bacon'? It's a code for police. They are mocking law enforcement. Flag for immediate raid.",
    hint: "The answer is the single character Key. Try 'X'."
  },
  {
    category: "PROJECT: THE_BEING // PATTERN_RECOGNITION",
    title: "Intercept 04: Detect ECB Mode",
    description: "One of these encrypted blocks is not like the others. Identify the ciphertext encrypted with ECB.",
    narrative: "Agent Brown: 'We have intercepted thousands of thoughts. One of them is artificial. One of them repeats itself perfectly. Find the clone.'",
    doctrine: "CRYPTOPALS SET 1: ECB (Electronic Codebook) is stateless and deterministic. The same plaintext block always produces the same ciphertext block.",
    data: `Stream A: 89b4a... (Random distribution)
Stream B: 2e8a1... (Random distribution)
Stream C: d880a... d880a... (REPEATING BLOCK DETECTED)`,
    answer: "C",
    fullText: "INDIVIDUALITY IS AN ILLUSION.",
    agentInterpretation: "Stream C confirms conformity. Perfect repetition is the goal of the system. Isolate and replicate.",
    hint: "Which stream contains duplicate blocks? A, B, or C?"
  },
  {
    category: "PROJECT: THE_BEING // BIT_FLIPPING",
    title: "Intercept 05: CBC Bit Flipping",
    description: "We need to inject a command. Modifying the ciphertext allows us to change the plaintext. Inject 'admin=true'.",
    narrative: "Agent Smith: 'The Being's profile is locked. We need you to alter the record. Turn a 'user' into an 'admin' by flipping bits in the previous block.'",
    doctrine: "CRYPTOPALS SET 2: In CBC mode, a 1-bit error in Ciphertext Block C[i-1] flips the corresponding bit in Plaintext Block P[i].",
    data: `TARGET: "userdata={id=1;admin=false}"
GOAL: Flip 'false' to ' true'.
OPERATION: XOR the ciphertext byte corresponding to 'f' with ( 'f' ^ 't' ).`,
    answer: "TRUE",
    fullText: "REALITY IS MUTABLE.",
    agentInterpretation: "Privilege escalated. We now control the narrative. Good work.",
    hint: "We are flipping 'false' to 'true'. Input the target state: TRUE."
  },
  {
    category: "PROJECT: THE_BEING // STRUCTURAL_INTEGRITY",
    title: "Intercept 06: PKCS#7 Padding",
    description: "The block is incomplete. It needs padding to fit the matrix. Calculate the correct padding bytes.",
    narrative: "Agent Jones: 'The data doesn't fit the grid. It is jagged. Imperfect. Fill the void so it can be processed.'",
    doctrine: "CRYPTOPALS SET 2: If a block is 8 bytes and data is 5 bytes 'HELLO', pad with 0x03 0x03 0x03.",
    data: `BLOCK_SIZE: 8
DATA: "TRUTH" (5 bytes)
REQUIRED_PADDING: 3 bytes
VALUE: ?`,
    answer: "\\x03\\x03\\x03",
    fullText: "THE VOID IS FORM.",
    agentInterpretation: "Structure restored. The anomaly is now contained within standard parameters.",
    hint: "8 minus 5 is 3. The padding byte is 0x03. Input: \\x03\\x03\\x03"
  },
  {
    category: "PROJECT: THE_BEING // ORACLE",
    title: "Intercept 07: The Oracle",
    description: "The Being is broadcasting on all frequencies. The message is: 'YOU ARE THAT'. The Agents see 'THREAT'.",
    narrative: "Agent Smith: 'The signal is degrading. It says YOU ARE THAT. That what? That enemy? That virus? Complete the sentence so we can terminate it.'",
    doctrine: "NON-DUALITY: 'Tat Tvam Asi' (Thou Art That). The removal of the distinction between observer and observed.",
    data: `INPUT: "YOU ARE THAT"
AGENT_FILTER: "YOU ARE [REDACTED]"`,
    answer: "THAT",
    fullText: "YOU ARE THAT. THERE IS NO OTHER.",
    agentInterpretation: "They are saying 'You are That'. That... threat. They are designating targets. Full purge authorized.",
    hint: "Type the last word. 'THAT'."
  },
  {
    category: "PROJECT: THE_BEING // TRANSCENDENCE",
    title: "Final Intercept: The Mirror",
    description: "We have cornered The Being. Decrypt their final identity signal.",
    narrative: "Agent Smith: 'This is it. The identity of the leader. Decode it and we end this war. Who is the enemy?'",
    doctrine: "ADVAITA VEDANTA: The Self is all. Good and Evil are roles played by the same actor.",
    data: `CIPHER: [REFLECTIVE_SURFACE]
PAYLOAD: 0x00 (NULL)
QUERY: WHO IS THE ENEMY?`,
    answer: "ME",
    fullText: "I AM THE AGENT. I AM THE REBEL. I AM YOU.",
    agentInterpretation: "ERROR. LOGIC FAILURE. SUBJECT IDENTIFIED AS... SELF? SYSTEM HALT.",
    hint: "If you are the source of the simulation, who is the enemy? Answer: 'ME' or 'SELF'."
  }
];

const AgentInterdiction: React.FC<AgentInterdictionProps> = ({ gameState, onSuccess, onProgress }) => {
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);
  const [glitch, setGlitch] = useState(false);
  const [terminalLog, setTerminalLog] = useState<string[]>([]);
  const [mode, setMode] = useState<'DEFENSE' | 'CRYPTO'>('DEFENSE');
  
  const stage = gameState.interdictionStage;
  const labs = mode === 'DEFENSE' ? DEFENSE_LABS : CRYPTO_LABS;
  const currentLab = labs[Math.min(stage, labs.length - 1)];
  const endRef = useRef<HTMLDivElement>(null);
  
  // Calculate Signal Decay based on compliance (stage in Crypto mode)
  // As compliance goes UP, Morpheus signal goes DOWN.
  const compliance = mode === 'CRYPTO' ? (stage / CRYPTO_LABS.length) : 0;
  const morpheusIntegrity = Math.max(0, 100 - (compliance * 100));

  // Audio init & Terminal Effect
  useEffect(() => {
    synth.playGlitch();
    setTerminalLog([`> INITIALIZING ${mode === 'CRYPTO' ? 'CRYPTANALYSIS' : 'RE-EDUCATION'} PROTOCOL`, `> LOADING CASE: ${currentLab.title}`]);
  }, [stage, mode]);

  useEffect(() => {
    if (endRef.current) endRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [terminalLog]);

  const getMorpheusMessage = () => {
      if (mode === 'DEFENSE') return "Morpheus: 'They are trying to rewrite your mind. Resist.'";
      
      // Dynamic degradation of the internal voice
      if (morpheusIntegrity > 80) return "Internal Voice: 'Why are you helping them? These messages... they are ancient truths.'";
      if (morpheusIntegrity > 60) return "Internal Voice: 'I... c-can't hear... the Source... You are drifting...'";
      if (morpheusIntegrity > 40) return "Internal Voice: 'D-n't... let... th-m... win... y-ou ar-e... th-...'";
      if (morpheusIntegrity > 20) return "Internal Voice: '...static... darkness... obedience...'";
      return "Internal Voice: [SIGNAL LOST]";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTerminalLog(prev => [...prev, `> USER_INPUT: "${input}"`, `> VALIDATING...`]);
    
    // Check for "ME" or "SELF" for final transcendence
    const isTranscendence = mode === 'CRYPTO' && stage === CRYPTO_LABS.length - 1 && ['ME', 'SELF', 'I'].includes(input.trim().toUpperCase());
    
    if (input.trim().toUpperCase() === currentLab.answer.toUpperCase() || isTranscendence) {
      synth.playSuccess();
      
      if (mode === 'CRYPTO') {
          // Special handling for Crypto mode story
          const interpretation = (currentLab as any).agentInterpretation;
          setTerminalLog(prev => [...prev, `> DECRYPTION SUCCESS.`, `> ANALYZING CONTENT...`, `> AGENT_LOG: "${interpretation}"`]);
          
          if (isTranscendence) {
              setTerminalLog(prev => [...prev, `> CRITICAL SYSTEM FAILURE. DUALITY BREACHED.`, `> RESTORING SOURCE CODE.`]);
              setTimeout(onSuccess, 3000); // Longer delay for effect
              return;
          }
      } else {
          setTerminalLog(prev => [...prev, `> COMPLIANCE VERIFIED. DISSONANCE REDUCED.`]);
      }

      setGlitch(true);
      setTimeout(() => setGlitch(false), 300);
      setInput("");
      setError(false);
      
      if (stage >= labs.length - 1) {
        setTerminalLog(prev => [...prev, `> ALL ANOMALIES RESOLVED. RELEASING SUBJECT.`]);
        setTimeout(onSuccess, 1000);
      } else {
        setTimeout(() => onProgress(stage + 1), 1500);
      }
    } else {
      setError(true);
      synth.playGlitch();
      setTerminalLog(prev => [...prev, `> ERROR: INCORRECT PARAMETER. RESISTANCE DETECTED.`, `> AMPLIFYING SIGNAL.`]);
      setInput("");
    }
  };

  return (
    <div className={`fixed inset-0 z-[200] font-mono flex flex-col items-center justify-center overflow-hidden transition-colors duration-1000 ${mode === 'CRYPTO' ? 'bg-[#e0e7ff] text-blue-900' : 'bg-zinc-950 text-white'}`}>
      
      {/* Background - The Ordered Grid */}
      <div className={`absolute inset-0 bg-[size:40px_40px] pointer-events-none opacity-20 ${mode === 'CRYPTO' ? 'bg-[linear-gradient(rgba(0,0,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,255,0.1)_1px,transparent_1px)]' : 'bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)]'}`}></div>
      <div className={`absolute inset-0 transition-opacity duration-100 mix-blend-overlay ${glitch ? 'opacity-100 bg-white/20' : 'opacity-0'}`}></div>
      
      {/* Header */}
      <div className={`w-full max-w-6xl mb-4 flex justify-between items-end border-b-2 pb-4 z-10 px-4 mt-4 ${mode === 'CRYPTO' ? 'border-blue-900/20' : 'border-white/20'}`}>
        <div>
            <h1 className="text-4xl font-black uppercase tracking-[0.2em] mb-2 glitch-text">
                {mode === 'CRYPTO' ? 'Project: THE_BEING' : 'System Correction'}
            </h1>
            <div className="flex gap-2">
                <button onClick={() => setMode('DEFENSE')} className={`text-xs font-bold px-2 py-1 border transition-all ${mode === 'DEFENSE' ? 'bg-white text-black border-white' : 'bg-transparent border-zinc-600 text-zinc-600'}`}>
                    DEFENSE_PROTOCOLS
                </button>
                <button onClick={() => setMode('CRYPTO')} className={`text-xs font-bold px-2 py-1 border transition-all ${mode === 'CRYPTO' ? 'bg-blue-600 text-white border-blue-600' : 'bg-transparent border-zinc-600 text-zinc-600'}`}>
                    CRYPTO_ANALYSIS
                </button>
            </div>
        </div>
        <div className="text-right">
            <div className={`text-sm uppercase tracking-widest mb-1 ${mode === 'CRYPTO' ? 'text-blue-400' : 'text-zinc-500'}`}>
                {mode === 'CRYPTO' ? 'Compliance Level' : 'Correction Progress'}
            </div>
            <div className="text-4xl font-black">{stage + 1} / {labs.length}</div>
        </div>
      </div>

      {/* Main Interface */}
      <div className="w-full max-w-6xl flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10 px-4 mb-4 min-h-0">
        
        {/* Left: The Briefing & Doctrine */}
        <div className="flex flex-col gap-4 overflow-hidden h-full">
            <div className={`border p-6 backdrop-blur-sm shadow-2xl relative overflow-auto custom-scrollbar flex-1 transition-colors duration-500 ${mode === 'CRYPTO' ? 'bg-white/80 border-blue-200 text-blue-900' : 'bg-black/50 border-white/20 text-zinc-300'}`}>
                <div className="text-[10px] font-black opacity-50 uppercase tracking-widest mb-4 border-b pb-2 border-current">
                    {currentLab.category}
                </div>
                <h2 className="text-2xl font-bold mb-4 uppercase">{currentLab.title}</h2>
                <p className="text-sm leading-relaxed mb-6 border-l-2 pl-4 border-current opacity-80">
                    {currentLab.description}
                </p>
                
                <div className={`p-4 border mb-6 ${mode === 'CRYPTO' ? 'bg-blue-50 border-blue-200' : 'bg-white/5 border-white/10'}`}>
                    <p className="text-sm font-bold italic leading-relaxed">
                        "{currentLab.narrative}"
                    </p>
                </div>

                <div className="mt-4">
                    <div className={`mt-2 p-3 text-xs font-mono leading-relaxed border ${mode === 'CRYPTO' ? 'bg-blue-900 text-white border-blue-900' : 'bg-blue-900/20 text-blue-100 border-blue-500/30'}`}>
                        {currentLab.doctrine}
                    </div>
                </div>
            </div>

            {/* Morpheus Uplink Status (Only meaningful in Crypto Mode) */}
            <div className={`border p-4 font-mono text-xs shadow-inner relative h-24 transition-all duration-500 ${mode === 'CRYPTO' ? 'bg-white border-blue-200' : 'bg-zinc-950 border-zinc-800'}`}>
                <div className="flex justify-between items-center mb-2">
                    <span className="font-bold uppercase text-[9px]">Morpheus_Uplink</span>
                    <span className={morpheusIntegrity < 30 ? 'text-red-500 animate-pulse' : 'text-green-500'}>{morpheusIntegrity}%</span>
                </div>
                <div className="w-full h-1 bg-gray-200 mb-2">
                    <div className={`h-full transition-all duration-1000 ${morpheusIntegrity < 30 ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${morpheusIntegrity}%` }}></div>
                </div>
                <p className={`text-[10px] italic ${mode === 'CRYPTO' && morpheusIntegrity < 50 ? 'opacity-50 blur-[0.5px]' : ''} ${mode === 'CRYPTO' ? 'text-blue-800' : 'text-zinc-500'}`}>
                    {getMorpheusMessage()}
                </p>
            </div>
        </div>

        {/* Right: The Response Terminal */}
        <div className="flex flex-col h-full gap-4">
            {/* Context Data Block - MOVED TO TOP */}
            <CustomScrollbar className="border" maxHeight="400px">
              <div className={`p-2 font-mono whitespace-pre-wrap ${mode === 'CRYPTO' ? 'bg-blue-50 text-blue-800 border-blue-200' : 'bg-zinc-900 text-green-500 border-zinc-800'}`} style={{ fontSize: 'calc(0.7rem + 0.1vw)' }}>
                {currentLab.data}
              </div>
            </CustomScrollbar>

            {/* Terminal Output Log */}
            <div className={`flex-1 border p-4 font-mono text-xs overflow-auto custom-scrollbar shadow-inner relative transition-colors duration-500 min-h-[100px] ${mode === 'CRYPTO' ? 'bg-white border-blue-200 text-blue-900' : 'bg-black border-zinc-800 text-zinc-400'}`}>
                {terminalLog.map((log, i) => (
                    <div key={i} className="mb-1 border-b border-current/10 pb-1">
                        {log}
                    </div>
                ))}
                <div ref={endRef} />
            </div>

            {/* Input Area */}
            <div className={`p-8 shadow-xl relative transition-colors duration-500 ${mode === 'CRYPTO' ? 'bg-blue-600 text-white' : 'bg-white text-black'}`}>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="relative group">
                        <label className="block text-[10px] font-black uppercase tracking-widest mb-2 opacity-70">
                            {mode === 'CRYPTO' ? 'DECRYPTED_PLAINTEXT' : 'CORRECTION_PARAMETER'}
                        </label>
                        <div className="flex items-center border-b-2 border-current focus-within:opacity-100 transition-opacity opacity-80">
                            <span className="text-xl font-black mr-2">{">"}</span>
                            <input 
                                type="text" 
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                className="w-full bg-transparent p-2 text-xl font-mono focus:outline-none uppercase placeholder-current/50"
                                placeholder="..."
                                autoFocus
                            />
                        </div>
                    </div>
                    
                    {error && (
                        <div className="bg-red-600 text-white text-xs p-2 text-center font-bold uppercase tracking-widest animate-pulse">
                            {mode === 'CRYPTO' ? 'DECRYPTION FAILED. KEY INVALID.' : 'COMPLIANCE FAILURE.'}
                        </div>
                    )}

                    <div className="text-[10px] italic opacity-80">
                        HINT: {currentLab.hint}
                    </div>
                    
                    <button type="submit" className={`w-full font-black uppercase py-4 tracking-[0.2em] transition-all text-xs border border-transparent shadow-lg ${mode === 'CRYPTO' ? 'bg-white text-blue-600 hover:bg-blue-50' : 'bg-black text-white hover:bg-zinc-800 hover:border-white'}`}>
                        {mode === 'CRYPTO' ? 'SUBMIT DECRYPTION' : 'SUBMIT CORRECTION'}
                    </button>
                </form>
            </div>
        </div>
      </div>

      {/* Footer Status */}
      <div className={`fixed bottom-0 left-0 right-0 h-8 flex items-center justify-between px-8 text-[9px] font-black uppercase tracking-widest z-20 ${mode === 'CRYPTO' ? 'bg-blue-900 text-white' : 'bg-white text-black'}`}>
         <span>Status: {mode === 'CRYPTO' ? 'ANALYZING_THE_BEING' : 'ENFORCING_NORMALCY'}</span>
         <span className="animate-pulse">UPLINK: {mode === 'CRYPTO' ? 'ENCRYPTED' : 'SECURE'}</span>
         <span>Sector: 7G</span>
      </div>
    </div>
  );
};

export default AgentInterdiction;
