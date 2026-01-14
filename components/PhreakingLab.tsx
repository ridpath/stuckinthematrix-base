
import React, { useState, useEffect, useRef } from 'react';
import { synth } from '../utils/audioSynth';

interface PhreakingLabProps {
  onSuccess: () => void;
  onClose: () => void;
  onApplyHack: (key: string, value: any) => void;
  gameState: any;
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

// JUKEBOX EASTER EGGS - Famous Phone Numbers  
const JUKEBOX_EGGS: Record<string, { track: string, buff: string, duration: number, title: string }> = {
    "8675309": { track: "/audio/jenny.mp3", buff: "SOC_ENG_UNLOCKED", duration: 300, title: "Jenny (867-5309)" },
    "6345789": { track: "/audio/pickett.mp3", buff: "INVULNERABILITY", duration: 300, title: "634-5789" },
    "7779311": { track: "/audio/purple.mp3", buff: "PTR_HIGHLIGHT", duration: 120, title: "777-9311" },
    "2813308004": { track: "/audio/mike_jones.mp3", buff: "HEAT_RESET", duration: 0, title: "281-330-8004" },
    "18002665232": { track: "/audio/hotline.mp3", buff: "TRACE_IMMUNITY", duration: 180, title: "Hotline Bling" }
};

// HISTORICAL BRIDGES - Conference loops and numbers
const HISTORICAL_BRIDGES: Record<string, { location: string, title: string, effect: string }> = {
    "9166899123": { location: "Sacramento", title: "916 Bridge", effect: "SIGNAL_DIVERT_3MIN" },
    "2136214321": { location: "Los Angeles", title: "LA Loop", effect: "HEAT_MASK_3MIN" },
    "6046862111": { location: "Vancouver", title: "Vancouver Bridge", effect: "INTL_ESCAPE" },
    "6020924952": { location: "Phoenix", title: "WarGames IMSAI", effect: "HEAT_REDUCE_50" }
};

// HVT GOVERNMENT DIRECTORY - High-Value Target Numbers
const HVT_DIRECTORY: Record<string, { agency: string, title: string, heat: number, audio?: string, action: string }> = {
    "2024561414": { agency: "White House", title: "POTUS Switchboard", heat: 15, audio: "/audio/operator.wav", action: "CONGESTION" },
    "7194742111": { agency: "NORAD", title: "Cheyenne Mountain", heat: 20, audio: "/audio/norad_handshake.mp3", action: "ENCRYPTED" },
    "6326681": { agency: "NORAD (Legacy)", title: "Red Phone 1955", heat: 10, audio: "/audio/redphone_static.mp3", action: "GHOST" },
    "3016886311": { agency: "NSA", title: "Fort Meade", heat: 30, audio: "/audio/nsa_intercept.mp3", action: "INTERCEPT" },
    "2023243000": { agency: "FBI", title: "J. Edgar Hoover Bldg", heat: 25, audio: "/audio/semiangryoperator.wav", action: "SUSPICION" },
    "8004249090": { agency: "Secret Service", title: "Historical Trace Line", heat: 100, audio: "/audio/fbiopenup.mp3", action: "INSTANT_RAID" }
};

// BBS DIRECTORY - Historical Bulletin Board Systems (1980-1990)
type BBSEntry = {
    name: string;
    software: string;
    era: '1980-1983' | '1984-1986' | '1987-1990';
    baudRate: 300 | 1200 | 2400 | 9600;
    lore: string;
    reward?: string;
    files: string[];
    requirement?: string;
    isTrap?: boolean;
    trapEffect?: string;
    discoverable?: boolean;
};

const BBS_DIRECTORY: Record<string, BBSEntry> = {
    "5169386722": {
        name: "Plovernet",
        software: "RBBS-PC",
        era: "1980-1983",
        baudRate: 300,
        lore: "The 'Grandfather' of hacker boards. Ward Christensen's creation.",
        reward: "MANUAL_OF_PHREAKING",
        files: ["phreaking_manual.txt", "mf_frequencies.doc", "blue_box_theory.pdf"],
        discoverable: true
    },
    "9148331171": {
        name: "Sherwood Forest",
        software: "Custom",
        era: "1980-1983",
        baudRate: 300,
        lore: "Iconic NY phreaking repository. Home of the original phone phreaks.",
        reward: "BLUE_BOX_SCHEMATIC",
        files: ["blue_box_schematic.pdf", "cap_n_crunch.txt", "2600hz_theory.doc"],
        requirement: "MANUAL_OF_PHREAKING",
        discoverable: true
    },
    "4154943716": {
        name: "8BBS",
        software: "8-Bit BBS",
        era: "1980-1983",
        baudRate: 300,
        lore: "The haunt of early Apple II hackers. Woz was here.",
        reward: "WOZNIAK_DISCIPLE",
        files: ["disk_utility_v1.dsk", "apple_dos_3.3_crack.txt", "woz_notes.txt"],
        discoverable: true
    },
    "2013341507": {
        name: "The Stronghold",
        software: "PCBoard",
        era: "1984-1986",
        baudRate: 1200,
        lore: "Home of the Legion of Doom (LOD). Elite access only.",
        reward: "LOD_MEMBERSHIP",
        files: ["lod_manifest.txt", "erik_bloodaxe_notes.txt", "lex_luthor_tools.zip"],
        requirement: "archiveTutorial39Completed",
        discoverable: false
    },
    "3144320756": {
        name: "The Metal Shop",
        software: "WWIV",
        era: "1984-1986",
        baudRate: 2400,
        lore: "Technical hub for hardware hacking and kernel exploitation.",
        reward: "LEVEL_44_OFFSET",
        files: ["kernel_exploit_level44.txt", "memory_offset_0xDEADBEEF.doc", "hardware_mods.pdf"],
        discoverable: true
    },
    "4147894210": {
        name: "Exec-PC",
        software: "PCBoard",
        era: "1987-1990",
        baudRate: 9600,
        lore: "The 'Giant' of the 80s. 300 phone lines, 100GB storage.",
        reward: "MEM_SCANNER_V2",
        files: ["mem_scanner_v2.exe", "multi_address_patcher.c", "exec_pc_utils.zip"],
        discoverable: true
    },
    "4153326106": {
        name: "The Well",
        software: "Custom/UNIX",
        era: "1987-1990",
        baudRate: 2400,
        lore: "Heart of early hacker culture. Whole Earth 'Lectronic Link.",
        reward: "COMMUNITY_MASK",
        files: ["whole_earth_codex.txt", "hacker_manifesto.txt", "community_guidelines.doc"],
        discoverable: true
    },
    "7183618664": {
        name: "The Pits",
        software: "Wildcat!",
        era: "1984-1986",
        baudRate: 1200,
        lore: "Legendary Pirate/Hacking board. Warez central.",
        reward: "ELITE_WAREZ_TRADER",
        files: ["level_29_lua_template.lua", "crack_tools_v3.zip", "pirate_manifest.txt"],
        discoverable: true
    },
    "3104740421": {
        name: "Shadowland",
        software: "WWIV",
        era: "1987-1990",
        baudRate: 2400,
        lore: "References Neuromancer & MOD. Cyberpunk aesthetic.",
        reward: "LEVEL_39_ENCRYPTION_KEY",
        files: ["encryption_key_level39.txt", "neuromancer_references.doc", "mod_intel.txt"],
        discoverable: true
    },
    "2026539911": {
        name: "FBI Sting",
        software: "Renegade",
        era: "1987-1990",
        baudRate: 2400,
        lore: "Operation Sun Devil honeypot. DO NOT ENTER.",
        isTrap: true,
        trapEffect: "IMMEDIATE_ANI_LOG",
        files: ["legitimate_hacking_tools.zip", "definitely_not_a_trap.txt"],
        discoverable: true
    },
    "7145228800": {
        name: "The Outer Limits",
        software: "PCBoard",
        era: "1984-1986",
        baudRate: 1200,
        lore: "Historically raided board. Under surveillance.",
        isTrap: true,
        trapEffect: "RECOGNITION_ERROR",
        files: ["exploit_collection.zip", "phreaker_database.txt"],
        discoverable: true
    }
};

// GOD NUMBERS - Special phreaking sequences (Blue Box MF)
type GodNumber = {
    sequence: string;      // MF sequence like "KP011390669825T"
    title: string;
    requirement?: string;  // e.g., "heat=0"
    effect: string;
    reward: string;
};

const PhreakingLab: React.FC<PhreakingLabProps> = ({ onSuccess, onClose, onApplyHack, gameState }) => {
  const [activeBox, setActiveBox] = useState<BoxType>('beige'); // Start with basic handset
  const [connState, setConnState] = useState<ConnectionState>('idle');
  const [log, setLog] = useState<string[]>(["[SYSTEM] PhreakOS v2.0 Loaded...", "[SYSTEM] Select a tool to begin."]);
  const [dialBuffer, setDialBuffer] = useState(gameState.dialBuffer || "");
  const [coinBalance, setCoinBalance] = useState(0.00);
  const [lineVoltage, setLineVoltage] = useState(48);
  const [socialEngInput, setSocialEngInput] = useState("");
  const [visualMode, setVisualMode] = useState<'fft' | 'xy'>('fft');
  const [lissajousPoints, setLissajousPoints] = useState<{x: number, y: number}[]>([]);
  
  // Challenges state
  const [challenges, setChallenges] = useState({
      ani: false, // Automatic Number Identification (Who Am I?)
      operator: false, // Fool the operator
      longDistance: false // Blue box routing
  });

  // Jukebox Easter Egg State
  const [activeBuff, setActiveBuff] = useState<{ name: string, title: string, expiresAt: number } | null>(null);
  const [isPlayingSong, setIsPlayingSong] = useState(false);
  
  // God Number tracking
  const [tone2600HoldTime, setTone2600HoldTime] = useState(0);
  const [mfSequenceBuffer, setMfSequenceBuffer] = useState("");

  // BBS Session State
  type BBSSessionState = 'idle' | 'connecting' | 'handshake' | 'connected' | 'menu' | 'file_area' | 'message_base' | 'user_list' | 'downloading' | 'disconnected';
  const [bbsSessionState, setBbsSessionState] = useState<BBSSessionState>('idle');
  const [currentBBS, setCurrentBBS] = useState<BBSEntry | null>(null);
  const [currentBBSNumber, setCurrentBBSNumber] = useState<string>("");
  const [bbsMenuSelection, setBbsMenuSelection] = useState<number>(0);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloadingFile, setDownloadingFile] = useState<string>("");
  const [discoveredBBS, setDiscoveredBBS] = useState<string[]>([]);
  const [sysopChallengeActive, setSysopChallengeActive] = useState(false);
  const [sysopInput, setSysopInput] = useState("");
  const [sysopTimer, setSysopTimer] = useState(10);

  const ctxRef = useRef<AudioContext | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null); // For operator/system voice clips
  const tone2600TimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const frequencyDataRef = useRef<Uint8Array | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const crossTalkIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hvtHangupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const interceptionBeepRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const dial911CountRef = useRef<number>(0);
  const highRiskStartTimeRef = useRef<number>(0);
  
  const [frequencyBars, setFrequencyBars] = useState<number[]>(new Array(20).fill(0));



  useEffect(() => {
    ctxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    if (ctxRef.current) {
      analyserRef.current = ctxRef.current.createAnalyser();
      analyserRef.current.fftSize = 64;
      frequencyDataRef.current = new Uint8Array(analyserRef.current.frequencyBinCount);
      
      gainNodeRef.current = ctxRef.current.createGain();
      gainNodeRef.current.gain.value = 0.1;
      gainNodeRef.current.connect(analyserRef.current);
      analyserRef.current.connect(ctxRef.current.destination);
    }
    
    return () => { 
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      ctxRef.current?.close(); 
    };
  }, []);
  
  useEffect(() => {
    const updateVisualization = () => {
      if (analyserRef.current && frequencyDataRef.current) {
        analyserRef.current.getByteFrequencyData(frequencyDataRef.current);
        
        if (visualMode === 'fft') {
          const bars: number[] = [];
          const dataPoints = frequencyDataRef.current.length;
          const barsCount = 20;
          const step = Math.floor(dataPoints / barsCount);
          
          for (let i = 0; i < barsCount; i++) {
            const start = i * step;
            const end = start + step;
            let sum = 0;
            for (let j = start; j < end && j < dataPoints; j++) {
              sum += frequencyDataRef.current[j];
            }
            const avg = sum / step;
            bars.push(Math.min(100, (avg / 255) * 100));
          }
          
          setFrequencyBars(bars);
        } else if (visualMode === 'xy') {
          const points: {x: number, y: number}[] = [];
          const step = 4;
          
          for (let i = 0; i < frequencyDataRef.current.length - 1; i += step) {
            const x = (frequencyDataRef.current[i] / 255) * 2 - 1;
            const y = (frequencyDataRef.current[i + 1] / 255) * 2 - 1;
            points.push({x, y});
          }
          
          setLissajousPoints(points.slice(-30));
        }
      }
      animationFrameRef.current = requestAnimationFrame(updateVisualization);
    };
    
    updateVisualization();
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [visualMode]);

  const addLog = (msg: string) => {
      setLog(prev => [...prev.slice(-12), msg]);
  };
  
  useEffect(() => {
    onApplyHack('dialBuffer', dialBuffer);
  }, [dialBuffer, onApplyHack]);

  const playTone = (freqs: [number, number], duration: number = 0.2, type: 'sine' | 'triangle' = 'sine', tolerance: number = 5) => {
      if (!ctxRef.current || !gainNodeRef.current) return;
      const osc1 = ctxRef.current.createOscillator();
      const osc2 = ctxRef.current.createOscillator();
      
      const drift1 = (Math.random() - 0.5) * 2 * tolerance;
      const drift2 = (Math.random() - 0.5) * 2 * tolerance;
      
      osc1.type = type;
      osc2.type = type;
      osc1.frequency.value = freqs[0] + drift1;
      
      if (freqs[1] > 0) {
          osc2.frequency.value = freqs[1] + drift2;
          osc2.connect(gainNodeRef.current);
          osc2.start();
          osc2.stop(ctxRef.current.currentTime + duration);
      }

      osc1.connect(gainNodeRef.current);
      
      osc1.start();
      osc1.stop(ctxRef.current.currentTime + duration);
  };
  
  // ACTS Red Box High-Fidelity Tone Generator
  const playACTSTones = (pulseCount: number) => {
      if (!ctxRef.current) {
          if (typeof AudioContext !== 'undefined') {
              ctxRef.current = new AudioContext();
          } else {
              console.error('[ACTS] AudioContext not available');
              return;
          }
      }
      
      const now = ctxRef.current.currentTime;
      const pulseLen = 0.066; // 66ms per ACTS specification
      
      // Generate precision-scheduled dual-tone bursts
      for (let i = 0; i < pulseCount; i++) {
          const startTime = now + (i * pulseLen * 2); // 66ms on, 66ms off
          const stopTime = startTime + pulseLen;
          
          // Dual oscillators for 1700Hz and 2200Hz (ACTS standard)
          [1700, 2200].forEach(freq => {
              const osc = ctxRef.current!.createOscillator();
              const gain = ctxRef.current!.createGain();
              
              osc.type = 'sine';
              osc.frequency.setValueAtTime(freq, startTime);
              
              // Envelope to prevent clicking (5ms attack/release)
              gain.gain.setValueAtTime(0, startTime);
              gain.gain.linearRampToValueAtTime(0.1, startTime + 0.005);
              gain.gain.linearRampToValueAtTime(0.1, stopTime - 0.005);
              gain.gain.linearRampToValueAtTime(0, stopTime);
              
              osc.connect(gain);
              gain.connect(ctxRef.current!.destination);
              
              osc.start(startTime);
              osc.stop(stopTime);
          });
      }
  };
  
  // High-pass filter for 1970s telephone effect
  const applyTelephoneFilter = (audio: HTMLAudioElement) => {
      if (!ctxRef.current) return;
      
      try {
          const source = ctxRef.current.createMediaElementSource(audio);
          const highpass = ctxRef.current.createBiquadFilter();
          highpass.type = 'highpass';
          highpass.frequency.value = 300; // Cut below 300Hz for tinny phone effect
          
          source.connect(highpass);
          highpass.connect(ctxRef.current.destination);
      } catch (e) {
          // Already connected, ignore
      }
  };
  
  // Play voice clip with telephone filter and auto-cleanup
  const playVoiceClip = (audioFile: string, onEnded?: () => void) => {
      // Stop any existing voice clips
      if (voiceAudioRef.current) {
          voiceAudioRef.current.pause();
          voiceAudioRef.current = null;
      }
      
      const audio = new Audio(audioFile);
      audio.volume = 0.4;
      voiceAudioRef.current = audio;
      
      applyTelephoneFilter(audio);
      
      audio.onended = () => {
          voiceAudioRef.current = null;
          if (onEnded) onEnded();
      };
      
      audio.play().catch(err => {
          console.error(`[AUDIO] Failed to play ${audioFile}:`, err);
      });
  };
  
  // Trigger network error audio with state changes
  const triggerNetworkError = (errorType: string) => {
      switch(errorType) {
          case 'CONGESTION':
              playVoiceClip('/audio/weresorryallcircuits.mp3', () => {
                  setConnState('dial_tone');
              });
              addLog(">> EXCHANGE CONGESTION: TRUNK_BUSY");
              break;
              
          case 'RAID':
              // FBI RAID - Mute everything, screen shake, force close
              if (audioRef.current) {
                  audioRef.current.pause();
                  audioRef.current = null;
              }
              stopCrossTalk();
              playVoiceClip('/audio/fbiopenup.mp3', () => {
                  onApplyHack('agentInterdictionActive', true);
                  onApplyHack('phreakingActive', false);
              });
              addLog(">> [!!!] FBI RAID DETECTED [!!!]");
              addLog(">> DISCONNECTING IMMEDIATELY...");
              // Screen shake
              document.body.classList.add('shake');
              setTimeout(() => document.body.classList.remove('shake'), 500);
              break;
              
          case 'INVALID_DIAL':
              playVoiceClip('/audio/busysound.mp3', () => {
                  setConnState('dial_tone');
              });
              addLog(">> [ERR] LINE_BUSY_NO_ROUTE");
              setDialBuffer("");
              break;
              
          case 'SUSPICION':
              playVoiceClip('/audio/semiangryoperator.wav');
              addLog(">> [WARN] OPERATOR_SUSPICION_HIGH");
              const newHeat = Math.min(100, (gameState.watchdogHeat || 0) + 15);
              onApplyHack('watchdogHeat', newHeat);
              break;
              
          case 'ENCRYPTED':
              playVoiceClip('/audio/norad_handshake.mp3');
              addLog(">> [WARN] ENCRYPTED_TANDEM_DETECTED");
              addLog(">> Military-grade encryption active. Connection terminated.");
              setTimeout(() => setConnState('dial_tone'), 3000);
              break;
              
          case 'GHOST':
              playVoiceClip('/audio/redphone_static.mp3');
              addLog(">> [ANOMALY] TEMPORAL ECHO DETECTED");
              addLog(">> Line disconnected since 1955...");
              break;
              
          case 'INTERCEPT':
              playVoiceClip('/audio/nsa_intercept.mp3');
              addLog(">> [!!!] SIGNAL INTERCEPTED [!!!]");
              addLog(">> NSA Fort Meade monitoring active");
              // Start interception beep every 5 seconds
              if (interceptionBeepRef.current) clearInterval(interceptionBeepRef.current);
              interceptionBeepRef.current = setInterval(() => {
                  playTone([2600, 0], 0.1); // Digital beep
              }, 5000);
              // Screen shake
              document.body.classList.add('shake');
              setTimeout(() => document.body.classList.remove('shake'), 300);
              // Triple heat accumulation speed
              const nsaHeatIncrease = (gameState.watchdogHeat || 0) + 30;
              onApplyHack('watchdogHeat', Math.min(100, nsaHeatIncrease));
              break;
              
          case 'INSTANT_RAID':
              // Secret Service - immediate capture
              triggerNetworkError('RAID');
              break;
      }
  };
  
  // Stop all voice/system audio on hang-up
  const cleanupAudio = () => {
      if (voiceAudioRef.current) {
          voiceAudioRef.current.pause();
          voiceAudioRef.current = null;
      }
      if (interceptionBeepRef.current) {
          clearInterval(interceptionBeepRef.current);
          interceptionBeepRef.current = null;
      }
      if (hvtHangupTimerRef.current) {
          clearTimeout(hvtHangupTimerRef.current);
          hvtHangupTimerRef.current = null;
      }
  };
  
  // Check if dialed number uses high-risk Washington DC area codes
  const isHighRiskAreaCode = (dialBuffer: string): boolean => {
      const areaCode = dialBuffer.substring(0, 3);
      return ['202', '301', '703'].includes(areaCode);
  };
  
  // Apply heat with area code multiplier if in high-risk zone
  const applyHeatIncrease = (baseHeat: number): number => {
      const multiplier = highRiskStartTimeRef.current > 0 ? 2 : 1;
      return baseHeat * multiplier;
  };
  
  const startCrossTalk = () => {
      if (crossTalkIntervalRef.current) return;
      
      crossTalkIntervalRef.current = setInterval(() => {
          if (!ctxRef.current || !gainNodeRef.current) return;
          
          if (Math.random() > 0.6) {
              const crossTalkGain = ctxRef.current.createGain();
              crossTalkGain.gain.value = 0.02;
              crossTalkGain.connect(gainNodeRef.current);
              
              const noise = ctxRef.current.createBufferSource();
              const bufferSize = ctxRef.current.sampleRate * 0.1;
              const buffer = ctxRef.current.createBuffer(1, bufferSize, ctxRef.current.sampleRate);
              const data = buffer.getChannelData(0);
              for (let i = 0; i < bufferSize; i++) {
                  data[i] = Math.random() * 2 - 1;
              }
              noise.buffer = buffer;
              noise.connect(crossTalkGain);
              noise.start();
              noise.stop(ctxRef.current.currentTime + 0.1);
          }
          
          if (Math.random() > 0.8) {
              const freq = [300, 600, 900, 1200, 1800][Math.floor(Math.random() * 5)];
              playTone([freq, 0], 0.05, 'sine', 10);
          }
      }, 800);
  };
  
  const stopCrossTalk = () => {
      if (crossTalkIntervalRef.current) {
          clearInterval(crossTalkIntervalRef.current);
          crossTalkIntervalRef.current = null;
      }
  };

  const playSongClip = (track: string, title: string, buff: string, duration: number) => {
      if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current = null;
      }

      console.log('[JUKEBOX] Attempting to play:', track);
      const audio = new Audio(track);
      audio.volume = 0.3;
      audioRef.current = audio;
      
      setIsPlayingSong(true);
      addLog(`>> SIGINT DETECTED: Playing ${title}`);
      
      console.log('[JUKEBOX] Audio element created, calling play()...');
      audio.play().then(() => {
          console.log('[JUKEBOX] Playback started successfully!');
          addLog(`>> BUFF ACTIVATED: ${buff}`);
          
          if (duration > 0) {
              const expiresAt = Date.now() + (duration * 1000);
              const buffData = { name: buff, title, expiresAt };
              setActiveBuff(buffData);
              onApplyHack('activeBuff', buffData);
              
              setTimeout(() => {
                  setActiveBuff(null);
                  onApplyHack('activeBuff', undefined);
                  addLog(`>> BUFF EXPIRED: ${buff}`);
              }, duration * 1000);
          } else {
              // Instant buff (HEAT_RESET)
              const buffData = { name: buff, title, expiresAt: Date.now() + 5000 };
              setActiveBuff(buffData);
              onApplyHack('activeBuff', buffData);
              
              // Apply instant buff effects
              if (buff === 'HEAT_RESET') {
                  onApplyHack('compliance', 0);
                  onApplyHack('agentInterdictionActive', false);
                  addLog(`>> HEAT RESET: Compliance zeroed.`);
              }
              
              setTimeout(() => {
                  setActiveBuff(null);
                  onApplyHack('activeBuff', undefined);
              }, 5000);
          }
      }).catch(err => {
          addLog(`>> ERROR: Audio file not found (${track})`);
          console.error('Audio playback failed:', err);
      });

      audio.onended = () => {
          setIsPlayingSong(false);
          addLog(`>> Song ended. ${buff} still active.`);
      };
  };

  // --- ACTIONS ---

  const handleHookSwitch = () => {
      if (connState === 'idle') {
          setConnState('dial_tone');
          setLineVoltage(10);
          addLog(">> Off-Hook. Line Voltage: 10V (Active)");
          playTone([350, 440], 1.5); 
      } else {
          stopCrossTalk();
          cleanupAudio();
          setConnState('idle');
          setDialBuffer("");
          setCoinBalance(0);
          setLineVoltage(48);
          highRiskStartTimeRef.current = 0;
          dial911CountRef.current = 0;
          addLog(">> On-Hook. Line Voltage: 48V (Idle)");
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
              setMfSequenceBuffer("");
              addLog(">> 2600Hz Chirp sent. Trunk Seized.");
              addLog(">> Waiting for KP + Routing + ST...");
              
              // Start 2600Hz hold timer for Cap'n Crunch achievement
              if (tone2600TimerRef.current) clearInterval(tone2600TimerRef.current);
              setTone2600HoldTime(0);
              tone2600TimerRef.current = setInterval(() => {
                  setTone2600HoldTime(prev => {
                      const newTime = prev + 0.1;
                      if (newTime >= 7.0 && newTime < 7.1) {
                          addLog(">> CAP'N CRUNCH UNLOCK: Perfect 7-second tone!");
                          onApplyHack('heatReductionMultiplier', 0.8);
                          onApplyHack('phreakingUnlocks', { capnCrunchUnlocked: true, zeroDay2112: false, matrixHardlineUsed: false });
                          if (tone2600TimerRef.current) clearInterval(tone2600TimerRef.current);
                      }
                      return newTime;
                  });
              }, 100);
              return;
          }

          if (connState === 'trunk_seized') {
              const mf = MF_FREQS[key];
              if (mf) {
                  playTone(mf, 0.15);
                  // Stop 2600Hz hold timer on any key
                  if (tone2600TimerRef.current) {
                      clearInterval(tone2600TimerRef.current);
                      tone2600TimerRef.current = null;
                  }
                  
                  if (key === 'KP') {
                      setDialBuffer("");
                      setMfSequenceBuffer("KP");
                      addLog(">> Key Pulse (KP). Routing Logic Reset.");
                  } else if (key === 'ST') {
                      const fullSeq = mfSequenceBuffer + dialBuffer + "ST";
                      addLog(`>> Start (ST). Routing to: ${dialBuffer}`);
                      
                      // GOD NUMBER: Wozniak Vatican (KP+011+39+06+6982+ST)
                      if (dialBuffer === '01139066982') {
                          setConnState('connected');
                          addLog(">> VATICAN OPERATOR: 'Pronto?'");
                          addLog(">> [THE WOZ]: 'Hello, this is Henry Kissinger calling...'");
                          addLog(">> GOD NUMBER UNLOCKED: HEAT ZEROED");
                          onApplyHack('watchdogHeat', 0);
                          onApplyHack('compliance', 0);
                          
                          // Play Wozniak Vatican audio clip
                          const vaticanAudio = new Audio('/audio/vatican.mp3');
                          vaticanAudio.volume = 0.3;
                          vaticanAudio.play().catch(err => {
                              console.log('[VATICAN] Audio file not found:', err);
                          });
                      }
                      // GOD NUMBER: Project 2112 Loop-Around (KP+2112+ST)
                      else if (dialBuffer === '2112') {
                          // REQUIREMENT: Only accessible when watchdogHeat is exactly 0
                          if ((gameState.watchdogHeat || 0) === 0) {
                              setConnState('connected');
                              addLog(">> LOOP-AROUND: 2112 BRIDGE CONNECTED");
                              addLog(">> [Overfien]: '...yeah that Level 40 exploit is wild.'");
                              addLog(">> [Vulgar]: 'Did you see the offset? 0xDEADBEEF+0x1337'");
                              addLog(">> ZERO-DAY INJECTED: Check Live_Monitor.sys notes");
                              onApplyHack('phreakingUnlocks', { capnCrunchUnlocked: false, zeroDay2112: true, matrixHardlineUsed: false });
                              
                              // Play Project 2112 Loop-Around audio clip
                              const loopAudio = new Audio('/audio/2112.mp3');
                              loopAudio.volume = 0.3;
                              loopAudio.play().catch(err => {
                                  console.log('[2112] Audio file not found:', err);
                              });
                          } else {
                              addLog(">> ACCESS DENIED: HEAT SIGNATURE DETECTED");
                              addLog(">> PROJECT 2112 REQUIRES 0% HEAT");
                              setConnState('dial_tone');
                          }
                      }
                      // GOD NUMBER: Matrix Hardline Escape (KP+313+ST)
                      else if (dialBuffer === '313') {
                          setConnState('connected');
                          addLog(">> HARDLINE ESTABLISHED: DETROIT JUNCTION");
                          addLog(">> TRACE DETECTED... CUT THE LINE NOW!");
                          addLog(">> INSTANT ESCAPE: Agent Interdiction Disabled");
                          onApplyHack('agentInterdictionActive', false);
                          onApplyHack('watchdogHeat', 0);
                          onApplyHack('phreakingUnlocks', { capnCrunchUnlocked: false, zeroDay2112: false, matrixHardlineUsed: true });
                          
                          // Play Matrix Hardline audio clip
                          const hardlineAudio = new Audio('/audio/hardline.mp3');
                          hardlineAudio.volume = 0.35;
                          hardlineAudio.play().catch(err => {
                              console.log('[HARDLINE] Audio file not found:', err);
                          });
                      }
                      // INWARD OPERATOR (061) - Barrier Bypass (KP+061+[LevelID]+ST)
                      else if (dialBuffer.startsWith('061')) {
                          const levelID = dialBuffer.substring(3);
                          const currentLevelID = String(gameState.level).padStart(2, '0');
                          if (levelID === currentLevelID || levelID === String(gameState.level)) {
                              setConnState('connected');
                              addLog(">> INWARD OPERATOR: ROUTING OVERRIDE");
                              addLog(`>> LEVEL ${gameState.level} BARRIERS: DISABLED`);
                              addLog(">> PHYSICAL BYPASS ACTIVATED");
                              // Disable all firewalls/barriers in current level
                              onApplyHack('doorLocked', false);
                              onApplyHack('mutexLocked', false);
                              // Remove firewall hazards temporarily
                              const filteredHazards = gameState.hazards.filter((h: any) => h.type !== 'firewall');
                              onApplyHack('hazards', filteredHazards);
                          } else {
                              addLog(`>> INWARD OPERATOR: WRONG LEVEL ID`);
                              addLog(`>> EXPECTED: ${currentLevelID}, GOT: ${levelID}`);
                              setConnState('dial_tone');
                          }
                      }
                      // Standard: Long Distance Success
                      else if (dialBuffer === '5550199') {
                          setChallenges(p => ({...p, longDistance: true}));
                          setConnState('connected');
                          addLog(">> TOLL BYPASS SUCCESSFUL. CONNECTED TO LONDON MAIN.");
                      } else {
                          addLog(">> Routing failed. Invalid Number.");
                          setConnState('dial_tone');
                      }
                      setDialBuffer("");
                      setMfSequenceBuffer("");
                  } else {
                      setDialBuffer(prev => prev + key);
                      setMfSequenceBuffer(prev => prev + key);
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
              
              // ANI Check logic (958) - Reads back Archive Side Quest ID
              const newBuf = dialBuffer + key;
              if (newBuf.endsWith('958')) {
                  setTimeout(() => {
                      const archiveID = gameState.sideQuestIndex || 0;
                      addLog(`>> ANI SYSTEM: ARCHIVE_ID_${String(archiveID).padStart(3, '0')}`);
                      addLog(`>> INTERNAL ROUTING: SQ-${archiveID}`);
                      addLog(">> CROSS-TOOL VERIFICATION: ACTIVE");
                      setChallenges(p => ({...p, ani: true}));
                      setConnState('ani_readback');
                  }, 1000);
              }
              
              // 911 PANIC LOGIC - ALERT RED
              if (newBuf.endsWith('911')) {
                  dial911CountRef.current += 1;
                  
                  setTimeout(() => {
                      setConnState('connected');
                      addLog(">> !!!! EMERGENCY SERVICES DIALED !!!!");
                      addLog(`>> 911 CALL COUNT: ${dial911CountRef.current}`);
                      
                      if (dial911CountRef.current >= 3) {
                          addLog(">> [!!!] MULTIPLE 911 CALLS DETECTED [!!!]");
                          addLog(">> SWAT TEAM DISPATCHED TO YOUR LOCATION");
                          triggerNetworkError('RAID');
                      } else {
                          addLog(">> ALERT RED: MAXIMUM HEAT SIGNATURE");
                          addLog(">> ALL TRACE SYSTEMS ACTIVATED");
                          synth.playGlitch();
                          onApplyHack('watchdogHeat', 100);
                          onApplyHack('compliance', 1.0);
                          // Trigger screen shake in parent App
                          const shakeEvent = new CustomEvent('phreak-shake', { detail: { duration: 3000 } });
                          window.dispatchEvent(shakeEvent);
                      }
                  }, 500);
              }
              
              // MILLIWATT CALIBRATION (201-204-4444)
              if (newBuf.endsWith('2012044444')) {
                  setTimeout(() => {
                      setConnState('connected');
                      addLog(">> MILLIWATT TEST LINE CONNECTED");
                      addLog(">> 1004Hz CALIBRATION TONE PLAYING...");
                      addLog(">> GLOBAL UI RECALIBRATION INITIATED");
                      playTone([1004, 0], 3.0);
                      const calibrateEvent = new CustomEvent('ui-recalibrate', { detail: { highContrast: true } });
                      window.dispatchEvent(calibrateEvent);
                  }, 1000);
              }
              
              // STEP-BY-STEP TEST (953-XXXX)
              if (newBuf.match(/953\d{4}/)) {
                  setTimeout(() => {
                      setConnState('connected');
                      addLog(">> STEP-BY-STEP TEST LINE ACTIVE");
                      addLog(">> Simulating relay collision path...");
                      
                      const relaySequence = ['SW-1', 'SW-2', 'SW-3', 'TRUNK-A', 'TRUNK-B', 'TERM'];
                      let step = 0;
                      const relayInterval = setInterval(() => {
                          if (step >= relaySequence.length) {
                              clearInterval(relayInterval);
                              addLog(">> TEST COMPLETE: All relays operational");
                              playTone([400, 0], 0.1);
                              return;
                          }
                          
                          addLog(`>> RELAY CLICK: ${relaySequence[step]} [${step + 1}/${relaySequence.length}]`);
                          playTone([600, 800], 0.05);
                          step++;
                      }, 400);
                  }, 500);
              }
              
              // Operator logic (0)
              if (newBuf === '0') {
                  setTimeout(() => {
                      setConnState('operator');
                      addLog(">> OPERATOR: 'Please deposit $0.25 for this call.'");
                      addLog(">> [TIP: Try social engineering or deposit coins]");
                      
                      // Play operator voice clip
                      playVoiceClip('/audio/operator.wav');
                  }, 1500);
              }

              // JUKEBOX EASTER EGGS - Check for famous phone numbers
              const jukeboxMatch = Object.entries(JUKEBOX_EGGS).find(([number]) => newBuf.endsWith(number));
              if (jukeboxMatch) {
                  const [number, egg] = jukeboxMatch;
                  setLineVoltage(90);
                  setConnState('ringing');
                  addLog(">> RINGING... (90V)");
                  setTimeout(() => {
                      setLineVoltage(10);
                      setConnState('connected');
                      addLog(`>> JUKEBOX SIGINT: ${egg.title}`);
                      playSongClip(egg.track, egg.title, egg.buff, egg.duration);
                  }, 1000);
              }
              
              // HISTORICAL BRIDGES - Conference loops
              const bridgeMatch = Object.entries(HISTORICAL_BRIDGES).find(([number]) => newBuf.endsWith(number));
              if (bridgeMatch) {
                  const [number, bridge] = bridgeMatch;
                  setLineVoltage(90);
                  setConnState('ringing');
                  addLog(">> RINGING... (90V)");
                  setTimeout(() => {
                      setLineVoltage(10);
                      setConnState('party_line');
                      startCrossTalk();
                      addLog(`>> ${bridge.title} [${bridge.location}] CONNECTED`);
                      addLog(`>> [Crosstalk]: ...VAX/VMS backdoor...`);
                      addLog(`>> [Crosstalk]: ...selling blue boxes for $150...`);
                      
                      if (bridge.effect === 'HEAT_REDUCE_50') {
                          addLog(">> WarGames WOPR: 'SHALL WE PLAY A GAME?'");
                          addLog(">> HEAT REDUCED BY 50%");
                          onApplyHack('watchdogHeat', 0);
                          
                          // Play WarGames WOPR audio clip
                          const woprAudio = new Audio('/audio/wopr.mp3');
                          woprAudio.volume = 0.35;
                          woprAudio.play().catch(err => {
                              console.log('[WOPR] Audio file not found:', err);
                          });
                      } else if (bridge.effect === 'HEAT_MASK_3MIN') {
                          addLog(">> LA LOOP: Signal masked for 3 minutes");
                          const buffData = { name: 'HEAT_MASK', title: 'LA Loop', expiresAt: Date.now() + 180000 };
                          onApplyHack('activeBuff', buffData);
                      } else if (bridge.effect === 'SIGNAL_DIVERT_3MIN') {
                          addLog(">> 916 BRIDGE: Signal diverted");
                          const buffData = { name: 'SIGNAL_DIVERT', title: 'Sacramento Bridge', expiresAt: Date.now() + 180000 };
                          onApplyHack('activeBuff', buffData);
                          // Trigger IRC hint from The_Mentor
                          onApplyHack('phreakingUnlocks', { ...(gameState.phreakingUnlocks || {}), sacramentoBridgeDialed: true });
                      }
                  }, 1000);
              }

              // Easter Egg: Party Line (555-2600)
              if (newBuf.endsWith('5552600')) {
                  setTimeout(() => {
                      setConnState('party_line');
                      startCrossTalk();
                      addLog(">> SWITCHING TO PARTY LINE CONFERENCE...");
                      const noiseInterval = setInterval(() => {
                          const speakers = ["Joybubbles", "Cap'n Crunch", "The Woz", "Mitnick"];
                          const msgs = ["Did you try the 2600Hz tone?", "I blue boxed my way here.", "The system is the solution.", "Free Kevin!"];
                          const rSpeaker = speakers[Math.floor(Math.random() * speakers.length)];
                          const rMsg = msgs[Math.floor(Math.random() * msgs.length)];
                          addLog(`[${rSpeaker}]: ${rMsg}`);
                      }, 2000);
                      
                      setTimeout(() => clearInterval(noiseInterval), 20000);
                  }, 1500);
              }
              
              // HIGH-VALUE TARGET DIRECTORY - Government/Military Numbers
              const hvtMatch = HVT_DIRECTORY[newBuf];
              if (hvtMatch && newBuf.length >= 7) {
                  setLineVoltage(90);
                  setConnState('ringing');
                  addLog(">> RINGING... (90V)");
                  
                  setTimeout(() => {
                      setLineVoltage(10);
                      setConnState('connected');
                      const heatIncrease = applyHeatIncrease(hvtMatch.heat);
                      addLog(`>> [HVT] ${hvtMatch.agency}: ${hvtMatch.title}`);
                      addLog(`>> [!!!] WATCHDOG HEAT +${heatIncrease}% [!!!]`);
                      if (highRiskStartTimeRef.current > 0) {
                          addLog(`>> [!!!] HIGH-RISK AREA CODE: 2x HEAT MULTIPLIER [!!!]`);
                      }
                      
                      // Increase watchdog heat with area code multiplier
                      const newHeat = Math.min(100, (gameState.watchdogHeat || 0) + heatIncrease);
                      onApplyHack('watchdogHeat', newHeat);
                      
                      // Trigger appropriate network error based on action type
                      if (hvtMatch.action === 'INSTANT_RAID') {
                          triggerNetworkError('INSTANT_RAID');
                      } else {
                          // Play HVT audio if available
                          if (hvtMatch.audio) {
                              playVoiceClip(hvtMatch.audio);
                          }
                          
                          // Start 10-second hang-up timer for non-instant-raid HVTs
                          if (hvtHangupTimerRef.current) clearTimeout(hvtHangupTimerRef.current);
                          hvtHangupTimerRef.current = setTimeout(() => {
                              addLog(">> [!!!] HVT CONNECTION TOO LONG [!!!]");
                              addLog(">> TACTICAL RESPONSE INBOUND...");
                              triggerNetworkError('RAID');
                          }, 10000);
                          
                          // Trigger specific action after audio
                          setTimeout(() => {
                              if (hvtMatch.action !== 'INSTANT_RAID') {
                                  triggerNetworkError(hvtMatch.action);
                              }
                          }, 2000);
                      }
                  }, 1500);
              }
              
              // HIGH-RISK AREA CODE DETECTION (202/301/703 - DC Metro)
              if (isHighRiskAreaCode(newBuf) && newBuf.length >= 3) {
                  if (highRiskStartTimeRef.current === 0) {
                      highRiskStartTimeRef.current = Date.now();
                      addLog(">> [WARN] High-risk area code detected: DC Metro");
                      addLog(">> [WARN] 2x heat accumulation active");
                  }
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
      
      // Play ACTS-compliant tones (1700+2200Hz, 66ms pulses)
      playACTSTones(pulses);
      
      // RCMAC BYPASS: If script unlocked, tones are for aesthetic only
      if (gameState.phreakingUnlocks?.rcmacScriptUnlocked) {
          addLog(`>> ACTS Tones: ${pulses} pulse${pulses > 1 ? 's' : ''} (1700+2200Hz)`);
          addLog(">> [RCMAC BYPASS] Coin requirement disabled.");
          
          if (!challenges.operator) {
              setTimeout(() => {
                  setChallenges(p => ({...p, operator: true}));
                  addLog(">> OPERATOR: 'Line is clear.' [CLICK] Connected.");
                  playVoiceClip('/audio/RCMAC.wav', () => {
                      setConnState('connected');
                  });
              }, 800);
          }
          return;
      }

      // Standard coin deposit logic (when RCMAC not active)
      setCoinBalance(prev => {
          const newState = prev + val;
          addLog(`>> ACTS Tones: ${pulses} pulse${pulses > 1 ? 's' : ''} detected by operator.`);
          addLog(`>> Deposited $${val.toFixed(2)}. Total: $${newState.toFixed(2)}`);
          
          if (newState >= 0.25 && !challenges.operator) {
              setTimeout(() => {
                  setChallenges(p => ({...p, operator: true}));
                  addLog(">> OPERATOR: 'Thank you.' [CLICK] Connected.");
                  setConnState('connected');
              }, 1500);
          } else if (newState < 0.25) {
              setTimeout(() => {
                  addLog(`>> OPERATOR: 'Please deposit ${(0.25 - newState).toFixed(2)} more.'`);
              }, 800);
          }
          return newState;
      });
  };

  const handleSocialEngineering = () => {
      if (connState !== 'operator') return;
      
      const input = socialEngInput.toLowerCase();
      
      // RCMAC "Payphone-to-Residence" Script
      // Unlock: 25 Lena151 challenges + Frame Technician IDs
      if (input.includes('miller') && input.includes('frame') && input.includes('cosmos')) {
          if ((gameState.lena151ChallengesCompleted || 0) >= 25 && gameState.phreakingUnlocks?.frameTechIDs) {
              addLog(`>> YOU: "This is Miller from the Frame. COSMOS showing conflict on coin-supervisor bit."`);
              addLog(">> OPERATOR: 'Copy that, Miller. What's the request?'");
              addLog(`>> YOU: "Toggle CoS from 'Public Coin' to '1FR' for loop-back test."`);
              addLog(">> OPERATOR: 'Understood. Switching to Single-party Residence now.'");
              addLog(">> [RCMAC SCRIPT SUCCESS] PAYPHONE → RESIDENCE CONVERSION");
              addLog(">> COIN REQUIREMENT DISABLED PERMANENTLY");
              addLog(">> PHREAKING LAB ACCESS UNLOCKED IN MAIN UI");
              
              onApplyHack('phreakingUnlocks', { 
                  ...(gameState.phreakingUnlocks || {}), 
                  rcmacScriptUnlocked: true 
              });
              setChallenges(p => ({...p, operator: true}));
              setConnState('connected');
              setSocialEngInput("");
              synth.playSuccess();
              return;
          } else {
              addLog(`>> YOU: "${socialEngInput}"`);
              addLog(">> OPERATOR: 'I don't have any work orders from the Frame. Who is this?'");
              addLog(">> [LOCKED] Need: 25 Lena151 Challenges + Frame Technician IDs");
              setSocialEngInput("");
              return;
          }
      }
      
      // TSPS "Verification" Hack Script
      // Unlock: 5 Lena151 challenges + Blue Box active
      if (input.includes('operator') && input.includes('verify') && input.includes('bypass')) {
          if ((gameState.lena151ChallengesCompleted || 0) >= 5 && activeBox === 'blue') {
              addLog(`>> YOU: "Operator 42 in New York. Person-to-person collect call. Verify line is clear?"`);
              addLog(">> OPERATOR: 'One moment... I see an active trace on that trunk.'");
              addLog(`>> YOU: "I'm on a secure tandem. Route through."`);
              addLog(">> OPERATOR: 'Understood. Clearing trace flags now.'");
              addLog(">> [TSPS SCRIPT SUCCESS] HEAT IMMUNITY ACTIVATED");
              addLog(">> WATCHDOG MASKING: 15 MINUTES");
              
              const buffData = { 
                  name: 'TSPS_IMMUNITY', 
                  title: 'TSPS Verification', 
                  expiresAt: Date.now() + 900000 // 15 minutes
              };
              onApplyHack('activeBuff', buffData);
              onApplyHack('watchdogHeat', 0);
              onApplyHack('phreakingUnlocks', { 
                  ...(gameState.phreakingUnlocks || {}), 
                  tspsScriptUnlocked: true 
              });
              setChallenges(p => ({...p, operator: true}));
              setConnState('connected');
              setSocialEngInput("");
              synth.playSuccess();
              return;
          } else {
              addLog(`>> YOU: "${socialEngInput}"`);
              addLog(">> OPERATOR: 'I can't verify that trunk. Are you authorized?'");
              addLog(">> [LOCKED] Need: 5 Lena151 Challenges + Blue Box Active");
              setSocialEngInput("");
              return;
          }
      }
      
      // Standard social engineering keywords
      const successKeywords = ['emergency', 'urgent', 'hospital', 'police', 'fire', 'supervisor', 'manager', 'priority', 'security'];
      const hasKeyword = successKeywords.some(kw => input.includes(kw));
      
      if (hasKeyword) {
          addLog(`>> YOU: "${socialEngInput}"`);
          addLog(">> OPERATOR: 'Oh! Right away, connecting you now.'");
          setChallenges(p => ({...p, operator: true}));
          setConnState('connected');
          setSocialEngInput("");
      } else if (input.length > 0) {
          addLog(`>> YOU: "${socialEngInput}"`);
          addLog(">> OPERATOR: 'I'm sorry, you still need to pay.'");
          setSocialEngInput("");
      }
  };
  
  // Check overall victory
  useEffect(() => {
      if (challenges.ani && challenges.longDistance && challenges.operator) {
          setTimeout(onSuccess, 2000);
      }
  }, [challenges, onSuccess]);

  return (
    <div className="fixed inset-0 bg-black/90 flex items-center justify-center font-mono text-zinc-300" style={{ zIndex: 50 }}>
        <div className="w-[900px] h-[600px] bg-[#1a1a1a] border-4 border-zinc-700 rounded-lg shadow-2xl flex relative overflow-hidden">
            
            {/* LEFT: THE TERMINAL */}
            <div className="w-1/2 bg-black border-r border-zinc-700 p-4 flex flex-col font-mono text-xs relative">
                {/* CRT Scanline Overlay */}
                <div className="absolute inset-0 pointer-events-none z-10" style={{
                    background: 'repeating-linear-gradient(0deg, transparent 0px, transparent 1px, rgba(0,0,0,0.3) 2px, rgba(0,0,0,0.3) 3px)',
                    opacity: 0.15
                }} />
                
                {/* CRT Phosphor Glow Effect */}
                <div className="text-green-500 font-bold mb-4 border-b border-zinc-800 pb-2 flex justify-between relative z-20" style={{
                    textShadow: '0 0 5px rgba(34, 197, 94, 0.8), 0 0 10px rgba(34, 197, 94, 0.4)'
                }}>
                    <span>PHREAK_OS_TERMINAL</span>
                    <span>{connState.toUpperCase()}</span>
                </div>
                <div className="flex-1 overflow-y-auto space-y-1 mb-4 custom-scrollbar text-[10px] text-green-400 relative z-20" style={{
                    textShadow: '0 0 3px rgba(34, 197, 94, 0.6)'
                }}>
                    {log.map((l, i) => <div key={i}>{l}</div>)}
                </div>
                
                {/* Visualizer for Line Status */}
                <div className="h-24 bg-zinc-900 border border-zinc-700 p-2 relative">
                    <div className="absolute top-2 left-2 text-[9px] flex items-center gap-2">
                        <span className={`font-bold ${lineVoltage === 48 ? 'text-cyan-400' : lineVoltage === 10 ? 'text-yellow-400' : 'text-red-400'}`}>
                            {lineVoltage}V
                        </span>
                        <span className="text-zinc-500 text-[8px]">
                            {lineVoltage === 48 ? 'IDLE' : lineVoltage === 10 ? 'ACTIVE' : 'RINGING'}
                        </span>
                    </div>
                    <div className="absolute top-2 right-2 flex gap-2 items-center">
                        <button 
                            onClick={() => setVisualMode(visualMode === 'fft' ? 'xy' : 'fft')}
                            className="text-[8px] text-zinc-500 hover:text-green-400 transition-colors"
                        >
                            {visualMode === 'fft' ? 'FFT' : 'XY'}
                        </button>
                    </div>
                    <div className="mt-4 h-10 relative">
                        {visualMode === 'fft' ? (
                            <div className="flex gap-1 items-end h-full">
                                {frequencyBars.map((height, i) => (
                                    <div 
                                        key={i} 
                                        className={`w-2 transition-all duration-75 ${height > 50 ? 'bg-green-400' : height > 20 ? 'bg-green-600' : 'bg-green-900'}`} 
                                        style={{height: `${height}%`}}
                                    ></div>
                                ))}
                            </div>
                        ) : (
                            <svg className="w-full h-full" viewBox="-1.2 -1.2 2.4 2.4">
                                <circle cx="0" cy="0" r="1" fill="none" stroke="#1a3a1a" strokeWidth="0.02" />
                                <line x1="-1" y1="0" x2="1" y2="0" stroke="#1a3a1a" strokeWidth="0.01" />
                                <line x1="0" y1="-1" x2="0" y2="1" stroke="#1a3a1a" strokeWidth="0.01" />
                                {lissajousPoints.map((pt, i) => (
                                    <circle 
                                        key={i} 
                                        cx={pt.x} 
                                        cy={pt.y} 
                                        r="0.04" 
                                        fill="#22c55e" 
                                        opacity={0.3 + (i / lissajousPoints.length) * 0.7}
                                    />
                                ))}
                                {lissajousPoints.length > 1 && (
                                    <polyline
                                        points={lissajousPoints.map(pt => `${pt.x},${pt.y}`).join(' ')}
                                        fill="none"
                                        stroke="#22c55e"
                                        strokeWidth="0.02"
                                        opacity="0.6"
                                    />
                                )}
                            </svg>
                        )}
                    </div>
                    <div className="mt-2 text-[10px] text-zinc-400 flex justify-between items-center">
                        <span>BUFFER: {dialBuffer}</span>
                        <div className="flex items-center gap-2">
                            <span className="text-[8px] text-zinc-500">CREDIT</span>
                            <div className="bg-black px-2 py-0.5 rounded border border-red-900 font-mono text-red-500 text-[11px] font-bold tracking-wider" style={{
                                textShadow: '0 0 5px rgba(239, 68, 68, 0.8), 0 0 2px rgba(239, 68, 68, 1)',
                                fontFamily: 'monospace'
                            }}>
                                ${coinBalance.toFixed(2)}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Social Engineering Input */}
                {connState === 'operator' && (
                    <div className="mt-4 border border-yellow-800 bg-yellow-950/20 p-2 rounded">
                        <div className="text-[9px] text-yellow-500 font-bold mb-1">SOCIAL ENGINEERING</div>
                        <input 
                            type="text" 
                            value={socialEngInput}
                            onChange={(e) => setSocialEngInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSocialEngineering()}
                            placeholder="What do you say to the operator?"
                            className="w-full bg-black border border-yellow-900 text-yellow-400 px-2 py-1 text-[10px] rounded outline-none focus:border-yellow-600"
                        />
                        <button 
                            onClick={handleSocialEngineering}
                            className="mt-1 w-full bg-yellow-900 hover:bg-yellow-800 text-yellow-200 text-[9px] py-1 rounded font-bold"
                        >
                            SPEAK
                        </button>
                    </div>
                )}
                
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
                        <div className="w-48 bg-[#f5f5dc] border-4 border-[#e0e0b0] rounded-xl p-4 shadow-xl relative">
                            <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-4 h-12 bg-black rounded-t-full"></div>
                            <div className="grid grid-cols-3 gap-2 mb-4">
                                {['1','2','3','4','5','6','7','8','9','*','0','#'].map(k => (
                                    <button 
                                        key={k} 
                                        onMouseDown={() => handleKeypad(k)} 
                                        className="w-10 h-10 bg-zinc-800 rounded-full text-white font-bold shadow-[0_4px_0_#3f3f46,0_6px_8px_rgba(0,0,0,0.3)]"
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ 
                                            scale: 0.95, 
                                            y: 4,
                                            boxShadow: '0 0 0 #3f3f46, 0 2px 4px rgba(0,0,0,0.3)',
                                            transition: { duration: 0.1 }
                                        }}
                                        transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                                    >
                                        {k}
                                    </button>
                                ))}
                            </div>
                            <button 
                                onClick={handleHookSwitch} 
                                className={`w-full py-2 rounded font-bold text-xs ${connState === 'idle' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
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
                                    <button 
                                        key={k} 
                                        onMouseDown={() => handleKeypad(k)} 
                                        className={`w-10 h-8 rounded text-xs font-bold shadow-[0_3px_0_rgba(0,0,0,0.3)] ${['A','B','C','D'].includes(k) ? 'bg-red-800 text-white' : 'bg-black text-zinc-300'}`}
                                        whileHover={{ scale: 1.05, y: -1 }}
                                        whileTap={{ 
                                            scale: 0.95, 
                                            y: 3,
                                            boxShadow: '0 0 0 rgba(0,0,0,0.3)',
                                            transition: { duration: 0.05 }
                                        }}
                                        transition={{ type: 'spring', stiffness: 700, damping: 25 }}
                                    >
                                        {k}
                                    </button>
                                ))}
                            </div>
                            <button 
                                onClick={handleHookSwitch} 
                                className={`w-full py-2 rounded font-bold text-xs ${connState === 'idle' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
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
                                    <button 
                                        key={k} 
                                        onMouseDown={() => handleKeypad(k)} 
                                        className="w-12 h-12 bg-white rounded-full text-blue-900 font-black shadow-[0_4px_0_#ccc,0_6px_10px_rgba(0,0,0,0.2)]"
                                        whileHover={{ scale: 1.1, rotate: [0, -2, 2, 0] }}
                                        whileTap={{ 
                                            scale: 0.9, 
                                            y: 4,
                                            boxShadow: '0 0 0 #ccc, 0 2px 4px rgba(0,0,0,0.2)',
                                            transition: { duration: 0.1 }
                                        }}
                                        transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                                    >
                                        {k}
                                    </button>
                                ))}
                            </div>
                            <button 
                                onMouseDown={() => handleKeypad('2600')} 
                                className="w-full bg-red-600 text-white font-bold py-3 rounded shadow-[0_4px_0_#990000] mb-2 text-xs"
                                whileHover={{ scale: 1.02, boxShadow: '0 6px 0 #990000, 0 8px 15px rgba(153,0,0,0.3)' }}
                                whileTap={{ 
                                    scale: 0.98, 
                                    y: 4,
                                    boxShadow: '0 0 0 #990000, 0 2px 5px rgba(153,0,0,0.3)',
                                    transition: { duration: 0.1 }
                                }}
                            >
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
                                <button 
                                    onClick={() => handleRedBoxCoin('nickel')} 
                                    className="w-12 h-12 rounded-full bg-zinc-400 border-2 border-zinc-500 text-[10px] font-bold shadow-[0_4px_8px_rgba(0,0,0,0.3),inset_0_2px_4px_rgba(255,255,255,0.3)] flex items-center justify-center"
                                    whileHover={{ scale: 1.1, rotate: [0, 5, -5, 0] }}
                                    whileTap={{ scale: 0.85, y: 2 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 10 }}
                                >
                                    5¢
                                </button>
                                <button 
                                    onClick={() => handleRedBoxCoin('dime')} 
                                    className="w-10 h-10 rounded-full bg-zinc-400 border-2 border-zinc-500 text-[10px] font-bold shadow-[0_4px_8px_rgba(0,0,0,0.3),inset_0_2px_4px_rgba(255,255,255,0.3)] flex items-center justify-center mt-1"
                                    whileHover={{ scale: 1.1, rotate: [0, 5, -5, 0] }}
                                    whileTap={{ scale: 0.85, y: 2 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 10 }}
                                >
                                    10¢
                                </button>
                                <button 
                                    onClick={() => handleRedBoxCoin('quarter')} 
                                    className="w-14 h-14 rounded-full bg-zinc-400 border-2 border-zinc-500 text-[10px] font-bold shadow-[0_4px_8px_rgba(0,0,0,0.3),inset_0_2px_4px_rgba(255,255,255,0.3)] flex items-center justify-center -mt-1"
                                    whileHover={{ scale: 1.1, rotate: [0, 5, -5, 0] }}
                                    whileTap={{ scale: 0.85, y: 2 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 10 }}
                                >
                                    25¢
                                </button>
                            </div>
                            <div className="text-[9px] text-center text-red-200 mt-2">
                                Simulates 1700Hz + 2200Hz ACTS tones.
                            </div>
                        </div>
                    )}

                </div>
            </div>

            {/* SIGINT STREAMING HUD OVERLAY */}
            {activeBuff && (
                <div className="absolute bottom-4 left-4 bg-purple-900/90 border-2 border-purple-500 px-4 py-2 rounded shadow-[0_0_20px_#a855f7] animate-pulse">
                    <div className="flex items-center gap-3">
                        <div className="w-3 h-3 bg-purple-400 rounded-full animate-ping"></div>
                        <div>
                            <div className="text-[10px] font-bold text-purple-200 uppercase tracking-wider">SIGINT_STREAMING</div>
                            <div className="text-xs text-white font-black">{activeBuff.title}</div>
                            <div className="text-[9px] text-purple-300">BUFF: {activeBuff.name}</div>
                            {activeBuff.expiresAt > Date.now() && (
                                <div className="text-[8px] text-purple-400">
                                    Expires: {Math.ceil((activeBuff.expiresAt - Date.now()) / 1000)}s
                                </div>
                            )}
                        </div>
                        {isPlayingSong && (
                            <div className="ml-2 flex gap-1">
                                {[...Array(3)].map((_, i) => (
                                    <div key={i} className="w-1 h-4 bg-purple-400 animate-pulse" style={{ animationDelay: `${i * 0.1}s` }}></div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    </div>
  );
};

export default PhreakingLab;
