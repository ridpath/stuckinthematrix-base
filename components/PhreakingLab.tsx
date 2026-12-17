import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { synth } from '../utils/audioSynth';
import type { GameState } from '../types';
import type { AttentionTier, BbsBoard, X25Pad } from '../src/types/telecom';
import { BBS_DIRECTORY } from '../src/data/telecom/bbsDirectory';
import { X25_DIRECTORY, X25_WARDIALER_TARGETS } from '../src/data/telecom/x25Directory';
import { ARCHIVE_MANIFEST } from '../src/data/archive/manifest';
import { AUDIO_MANIFEST } from '../src/data/audio/manifest';
import { getCrossReferences, getCrossReferencesForHost, type RecordedCrossReference as CrossReference } from '../src/data/lore/crossReferences';
import { ETHICS_DISCLAIMER } from '../src/data/lore/ethics';
import { intelFileFor } from '../src/data/lore/intelFiles';
import { attentionTier } from '../src/telecom/gov/attention';
import { honeypotRaid } from '../src/telecom/phreak/trapDecision';
import { canonicalNanpDigits, dialDigits, dialedAreaCode, resolveDialEntry } from '../src/telecom/phreak/dialPlan';
import {
  formatOpDivertNumber,
  isOpDivertRelayNumber,
  isOpDivertTollFreeNumber,
  normalizeOpDivertCallback,
  opDivertDefaultCallback,
  opDivertNpaForTarget,
  opDivertRelayNumber,
} from '../src/telecom/phreak/opDivert';
import { detectOperatorIntent } from '../src/telecom/phreak/operatorIntent';
import { loreEventBus } from '../src/services/loreEventBus';
import { bbsRequirementError } from '../src/telecom/bbs/requirements';
import { useLineAudio } from '../src/hooks/useLineAudio';
import { LineVoltageGauge } from './phreaking/bellInstruments';

const BbsSession = lazy(() => import('./phreaking/BbsSession'));
const PadSession = lazy(() => import('./phreaking/PadSession'));
const LineAnalyzer = lazy(() => import('./phreaking/LineAnalyzer'));

/* Phosphor-persistence scope: canvas XY/FFT trace mirroring existing telemetry state.
   Falls back to the static HTML/SVG trace without canvas or under reduced motion. */
const SCOPE_BEAM = '#86F5A0';
const PhosphorScope: React.FC<{
  mode: 'fft' | 'xy';
  bars: number[];
  points: { x: number; y: number }[];
  /** Large, soft storage-scope trace for the background session visualizer. */
  ambient?: boolean;
}> = ({ mode, bars, points, ambient = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastModeRef = useRef<string>('');
  const [canvasOk, setCanvasOk] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setCanvasOk(false);
      return;
    }
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w === 0 || h === 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      lastModeRef.current = '';
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const reduced = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const fresh = reduced || lastModeRef.current !== mode;
    lastModeRef.current = mode;
    // Phosphor persistence: fade the previous frame instead of clearing it.
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = fresh ? 'rgb(10,13,12)' : 'rgba(10,13,12,0.22)';
    ctx.fillRect(0, 0, w, h);

    // Calibrated graticule ticks
    ctx.strokeStyle = 'rgba(42,53,48,0.95)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (mode === 'fft') {
      for (let i = 0; i <= 10; i++) {
        const x = Math.round((i / 10) * (w - 1)) + 0.5;
        ctx.moveTo(x, h - (i % 5 === 0 ? 6 : 3));
        ctx.lineTo(x, h);
      }
      ctx.moveTo(0, Math.round(h / 2) + 0.5);
      ctx.lineTo(w, Math.round(h / 2) + 0.5);
    } else {
      const cx = Math.round(w / 2) + 0.5;
      const cy = Math.round(h / 2) + 0.5;
      ctx.moveTo(0, cy);
      ctx.lineTo(w, cy);
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, h);
      for (let i = -10; i <= 10; i++) {
        const tx = cx + i * (h / 5);
        ctx.moveTo(tx, cy - 2);
        ctx.lineTo(tx, cy + 3);
      }
    }
    ctx.stroke();

    // Electron beam
    ctx.strokeStyle = SCOPE_BEAM;
    ctx.fillStyle = SCOPE_BEAM;
    ctx.shadowColor = SCOPE_BEAM;
    ctx.shadowBlur = reduced ? 0 : ambient ? 14 : 4;
    ctx.lineWidth = ambient ? 2.5 : 1.25;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (mode === 'fft') {
      const n = Math.max(1, bars.length);
      const step = w / n;
      ctx.globalAlpha = ambient ? 0.5 : 0.35;
      bars.forEach((v, i) => {
        const bh = Math.max(1, (Math.min(100, v) / 100) * (h - 2));
        ctx.fillRect(i * step + 1, h - bh, Math.max(1, step - 2), bh);
      });
      ctx.globalAlpha = 1;
      ctx.beginPath();
      bars.forEach((v, i) => {
        const x = i * step + step / 2;
        const y = h - 1 - (Math.min(100, v) / 100) * (h - 3);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    } else {
      const cx = w / 2;
      const cy = h / 2;
      const sc = h / 2.4;
      if (points.length > 1) {
        ctx.beginPath();
        points.forEach((pt, i) => {
          const x = cx + pt.x * sc;
          const y = cy + pt.y * sc;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
      } else {
        // Static trace: idle dot at centre
        ctx.beginPath();
        ctx.arc(cx, cy, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.shadowBlur = 0;
  }, [mode, bars, points, ambient]);

  if (!canvasOk) {
    return mode === 'fft' ? (
      <div className="flex gap-1 items-end h-full">
        {bars.map((height, i) => (
          <div
            key={i}
            className={`flex-1 ${height > 55 ? 'bg-[#D3553D]' : height > 25 ? 'bg-[#F2B455]' : 'bg-[#86F5A0]/70'}`}
            style={{ height: `${Math.max(6, height)}%` }}
          />
        ))}
      </div>
    ) : (
      <svg className="w-full h-full" viewBox="-1.2 -1.2 2.4 2.4" aria-hidden="true">
        <circle cx="0" cy="0" r="1" fill="none" stroke="#2A3530" strokeWidth="0.03" />
        <line x1="-1" y1="0" x2="1" y2="0" stroke="#2A3530" strokeWidth="0.02" />
        <line x1="0" y1="-1" x2="0" y2="1" stroke="#2A3530" strokeWidth="0.02" />
        {points.length > 1 && (
          <polyline points={points.map((pt) => `${pt.x},${pt.y}`).join(' ')} fill="none" stroke="#86F5A0" strokeWidth="0.025" opacity="0.7" />
        )}
      </svg>
    );
  }
  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
};

const LabPanelFallback: React.FC<{ label: string }> = ({ label }) => (
  <div
    role="status"
    aria-live="polite"
    className="flex min-h-[6rem] w-full items-center justify-center border border-[#2A3530] bg-[#0A0D0C] px-2 py-3 font-mono text-[0.625rem] font-bold uppercase tracking-widest text-[#86F5A0]"
  >
    Loading {label}...
  </div>
);

const ARCHIVE_TITLES = new Map(ARCHIVE_MANIFEST.map((doc) => [doc.id, doc.title]));

const X25_HOST_LABELS = new Map(
  Object.values(X25_DIRECTORY).flatMap((pad) => pad.targets.map((host) => [host.id, host.entity] as const)),
);

const CROSS_LINK_BADGE: Record<'linked' | 'unavailable' | 'fictional', string> = {
  linked: 'border-[#86F5A0]/50 bg-[#0A0D0C] text-[#86F5A0]',
  unavailable: 'border-[#2A3530] bg-[#111714] text-[#E8DFCC]/60',
  fictional: 'border-[#F2B455]/60 bg-[#0A0D0C] text-[#F2B455]',
};

const CROSS_LINK_LABEL: Record<'linked' | 'unavailable' | 'fictional', string> = {
  linked: 'LINKED',
  unavailable: 'UNAVAILABLE',
  fictional: 'FICTIONAL',
};

interface PhreakingLabProps {
  onSuccess: () => void;
  onClose: () => void;
  onApplyHack: (keyOrUpdates: string | Partial<GameState>, value?: any) => void;
  gameState: GameState;
}

type BoxType = 'blue' | 'red' | 'silver' | 'beige';
type ConnectionState = 'idle' | 'dial_tone' | 'trunk_ready' | 'dialing' | 'ringing' | 'connected' | 'operator' | 'ani_readback' | 'party_line';
type OpDivertStage = 'destination' | 'callback';
interface OpDivertTarget {
  key: string;
  kind: 'BBS' | 'bridge' | 'HVT' | 'jukebox';
  label: string;
  npa: string;
}

function extractPhoneCandidates(raw: string): string[] {
  const pattern = /(?:\+?1[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}\b|\b\d{3}[\s.-]\d{4}\b|\b\d{7}\b/g;
  return raw.match(pattern) ?? [];
}

const MF_FREQS: Record<string, [number, number]> = {
  '1': [700, 900], '2': [700, 1100], '3': [900, 1100],
  '4': [700, 1300], '5': [900, 1300], '6': [1100, 1300],
  '7': [700, 1500], '8': [900, 1500], '9': [1100, 1500],
  '0': [1300, 1500],
  'KP': [1100, 1700], 'ST': [1500, 1700],
  '2600': [2600, 0]
};

const DTMF_FREQS: Record<string, [number, number]> = {
  '1': [697, 1209], '2': [697, 1336], '3': [697, 1477], 'A': [697, 1633],
  '4': [770, 1209], '5': [770, 1336], '6': [770, 1477], 'B': [770, 1633],
  '7': [852, 1209], '8': [852, 1336], '9': [852, 1477], 'C': [852, 1633],
  '*': [941, 1209], '0': [941, 1336], '#': [941, 1477], 'D': [941, 1633]
};

const RED_BOX_FREQS = {
  'nickel': 1, 'dime': 2, 'quarter': 5
};

const JUKEBOX_EGGS: Record<string, { track: string, buff: string, duration: number, title: string }> = {
  "8675309": { track: "/audio/jenny.mp3", buff: "JENNY_LINE", duration: 300, title: "Jenny (867-5309) - audio clip" },
  "6345789": { track: "/audio/pickett.mp3", buff: "PICKETT_LINE", duration: 300, title: "634-5789 - audio clip" },
  "7779311": { track: "/audio/purple.mp3", buff: "PURPLE_LINE", duration: 120, title: "777-9311 - audio clip" },
  "2815550144": { track: "/audio/heat_reset.mp3", buff: "TRACE_RESET", duration: 0, title: "281-555-0144 (fictional; multi-era 1996+ area code) - compliance reset" },
  "18002665232": { track: "/audio/trace_immunity.mp3", buff: "HOTLINE_AUDIO", duration: 180, title: "Hotline - audio clip" }
};

const BRIDGE_CONFERENCE_AUDIO_ID = 'doorbell-conference-0132y-01-atlanta-ais-1978';
const BRIDGE_CONFERENCE_LINE = 'Doorbell tape 0132Y_01 — Atlanta AIS / Palmetto busy-signal conference (source 2:31 to end)';

const HISTORICAL_BRIDGES: Record<string, { location: string, title: string, effect: string }> = {
  "9166899123": { location: "Sacramento", title: "916 Bridge — archived relay tape (Doorbell / Atlanta AIS)", effect: "BRIDGE_TAPE_HOLD" },
  "2136214321": { location: "Los Angeles", title: "LA Loop (simulated bridge)", effect: "HEAT_MASK_3MIN" },
  "6046862111": { location: "Vancouver", title: "Vancouver Bridge (simulated)", effect: "INTL_ESCAPE" },
  "6025550148": { location: "Phoenix (fictional line)", title: "WarGames IMSAI (fictional)", effect: "HEAT_REDUCE_50" }
};

const EMERGENCY_SERVICES: Record<string, { service: string, audio?: string, heat: number }> = {
  "911": { service: "Emergency Dispatcher", audio: "/audio/911_emergency.mp3", heat: 25 },
  "0": { service: "Operator", audio: "/audio/operator.mp3", heat: 0 }
};

const HVT_DIRECTORY: Record<string, { agency: string, title: string, heat: number, audio?: string, action: string }> = {
  "2024561414": { agency: "White House (public switchboard)", title: "Main switchboard — reaction fictional", heat: 15, audio: "/audio/operator.mp3", action: "SWITCHBOARD" },
  "7194742111": { agency: "NORAD (seasonal public line)", title: "Santa-tracking line — not command; reaction fictional", heat: 20, action: "ENCRYPTED" },
  "6326681": { agency: "1955 Sears/CONAD Santa legend", title: "ME 2-6681 'Red Phone' misprint story — fictionalized", heat: 10, action: "GHOST" },
  "3016886311": { agency: "NSA (public contact)", title: "Public line — reaction fictional", heat: 30, action: "INTERCEPT" },
  "2023243000": { agency: "FBI (public HQ line)", title: "HQ public listing — reaction fictional", heat: 25, action: "SUSPICION" },
  "8004249090": { agency: "White House Press Office (historical)", title: "Actualities line 1989-91 — raid reaction fictional", heat: 100, action: "INSTANT_RAID" }
};

const discoverableAreaCodes = (): string[] => {
  const areas = new Set<string>();
  Object.keys(BBS_DIRECTORY).forEach(num => {
    if (BBS_DIRECTORY[num].discoverable) areas.add(num.slice(0, 3));
  });
  Object.keys(X25_WARDIALER_TARGETS).forEach(prefix => areas.add(prefix.slice(0, 3)));
  return Array.from(areas).sort();
};

const WARDIALER_FILLER_EXCHANGES = ['223', '247', '302', '318', '355', '401', '427', '462', '519', '548', '601', '647', '705', '769', '812', '867'];

const ATTENTION_COPY: Record<AttentionTier, string> = {
  low: 'No one is watching this line.',
  elevated: 'Government systems are flagging your calls as suspicious.',
  hunted: 'Government systems refuse your calls; academic hosts are wary.',
  burned: 'Government systems now trap connections. The network knows you.',
};

const ATTENTION_COLOR: Record<AttentionTier, string> = {
  low: 'text-[#86F5A0]',
  elevated: 'text-[#F2B455]',
  hunted: 'text-[#F2B455]',
  burned: 'text-[#F08672]',
};

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#86F5A0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0D0C]';

const PhreakingLab: React.FC<PhreakingLabProps> = ({ onSuccess, onClose, onApplyHack, gameState }) => {
  const [activeBox, setActiveBox] = useState<BoxType>('beige');
  const [showFullEthics, setShowFullEthics] = useState(false);
  const [connState, setConnState] = useState<ConnectionState>('idle');
  const [log, setLog] = useState<string[]>(["[SYSTEM] PhreakOS v2.0 Loaded...", "[SYSTEM] Select a tool to begin."]);
  const [dialBuffer, setDialBuffer] = useState(gameState.dialBuffer || "");
  const [coinBalance, setCoinBalance] = useState(0.00);
  const [lineVoltage, setLineVoltage] = useState(48);
  const [socialEngInput, setSocialEngInput] = useState("");
  const [opDivertStage, setOpDivertStage] = useState<OpDivertStage | null>(null);
  const [opDivertInput, setOpDivertInput] = useState("");
  const [opDivertTarget, setOpDivertTarget] = useState<OpDivertTarget | null>(null);
  const [visualMode, setVisualMode] = useState<'fft' | 'xy'>('fft');
  const [showDirectory, setShowDirectory] = useState(false);
  const [lissajousPoints, setLissajousPoints] = useState<{x: number, y: number}[]>([]);
  const [analyzerOpen, setAnalyzerOpen] = useState(false);
  const [wardialerOpen, setWardialerOpen] = useState(false);

  const labRef = useRef<HTMLDivElement | null>(null);
  const logRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    labRef.current?.focus({ preventScroll: true });
  }, []);

  const { holdLine, hangUp: hangUpHeldLine, currentId: heldLineId } = useLineAudio();
  const heldLineIdRef = useRef<string | null>(heldLineId);
  heldLineIdRef.current = heldLineId;
  const hangUpHeldLineRef = useRef(hangUpHeldLine);
  hangUpHeldLineRef.current = hangUpHeldLine;
  const stopBridgeConference = () => {
    if (heldLineIdRef.current === BRIDGE_CONFERENCE_AUDIO_ID) {
      hangUpHeldLineRef.current();
    }
  };
  useEffect(() => () => {
    if (heldLineIdRef.current === BRIDGE_CONFERENCE_AUDIO_ID) {
      hangUpHeldLineRef.current();
    }
  }, []);

  const [challenges, setChallenges] = useState({
    ani: false,
    operator: false,
    longDistance: false
  });
  const [burnedNoticeDismissed, setBurnedNoticeDismissed] = useState(false);

  const [activeBuff, setActiveBuff] = useState<{ name: string, title: string, expiresAt: number } | null>(null);
  const [isPlayingSong, setIsPlayingSong] = useState(false);

  const [blueBoxStage, setBlueBoxStage] = useState<'idle' | 'trunk' | 'kp' | 'digits'>('idle');
  const [mfSequenceBuffer, setMfSequenceBuffer] = useState("");

  const [currentBBS, setCurrentBBS] = useState<BbsBoard | null>(null);
  const [currentBBSNumber, setCurrentBBSNumber] = useState<string>("");
  const [bbsReady, setBbsReady] = useState(false);
  const [monitoredLineSession, setMonitoredLineSession] = useState(false);
  const connStateRef = useRef(connState);
  connStateRef.current = connState;
  const trapEscapedRef = useRef(false);
  const [bbsLine, setBbsLine] = useState<string | null>(null);
  const [discoveredBBS, setDiscoveredBBS] = useState<string[]>([]);
  const [paymentDeposited, setPaymentDeposited] = useState(false);
  const [pendingDialNumber, setPendingDialNumber] = useState<string>("");
  const [pendingCents, setPendingCents] = useState(0);
  const pendingCentsRef = useRef(0);

  const [wardialerActive, setWardialerActive] = useState(false);
  const [wardialerPrefix, setWardialerPrefix] = useState("");
  const [wardialerProgress, setWardialerProgress] = useState(0);
  const [wardialerCurrent, setWardialerCurrent] = useState("");
  const [wardialerFound, setWardialerFound] = useState<string[]>([]);
  const wardialerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [currentPAD, setCurrentPAD] = useState<X25Pad | null>(null);
  const [discoveredNUAs, setDiscoveredNUAs] = useState<string[]>([]);

  useEffect(() => {
    if (!gameState.discoveredBBS?.length) return;
    const x25 = gameState.discoveredBBS.filter(n => X25_DIRECTORY[n]);
    const bbs = gameState.discoveredBBS.filter(n => !X25_DIRECTORY[n]);
    if (bbs.length) setDiscoveredBBS(prev => [...new Set([...prev, ...bbs])]);
    if (x25.length) setDiscoveredNUAs(prev => [...new Set([...prev, ...x25])]);
  }, [gameState.discoveredBBS]);

  const ctxRef = useRef<AudioContext | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const arcadeAudioRef = useRef<HTMLAudioElement | null>(null);
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const modemAudioRef = useRef<HTMLAudioElement | null>(null);
  const MODEM_VOLUME = 0.35;
  const MODEM_DUCKED_VOLUME = 0.05;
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
      if (wardialerIntervalRef.current) clearInterval(wardialerIntervalRef.current);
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dialBuffer]);

  const requiresPayment = (number: string): boolean => {
    const canonical = canonicalNanpDigits(number);
    if (canonical === '911' || canonical === '0') return false;
    if (canonical.startsWith('800')) return false;
    if (discoveredBBS.includes(number)) return false;
    if (number.length < 7) return false;
    return true;
  };

  const playRedBoxTones = (pulseCount: number, duration: number, gap: number) => {
    if (!ctxRef.current) {
      if (typeof AudioContext !== 'undefined') {
        ctxRef.current = new AudioContext();
      } else {
        console.error('[RED BOX] AudioContext not available');
        return;
      }
    }

    const now = ctxRef.current.currentTime;

    for (let i = 0; i < pulseCount; i++) {
      const startTime = now + (i * (duration + gap));
      const stopTime = startTime + duration;

      [1700, 2200].forEach(freq => {
        const osc = ctxRef.current!.createOscillator();
        const gain = ctxRef.current!.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.1, startTime + 0.005);
        gain.gain.setValueAtTime(0.1, stopTime - 0.005);
        gain.gain.linearRampToValueAtTime(0, stopTime);

        osc.connect(gain);
        gain.connect(ctxRef.current!.destination);

        osc.start(startTime);
        osc.stop(stopTime);
      });
    }
  };

  const resetPendingCents = () => {
    pendingCentsRef.current = 0;
    setPendingCents(0);
  };

  const completePayphonePayment = () => {
    addLog(">> [RED BOX] Payment accepted");
    resetPendingCents();
    setPaymentDeposited(true);

    if (pendingDialNumber) {
      const numberToProcess = pendingDialNumber;
      setPendingDialNumber("");

      setTimeout(() => {
        processDialedNumber(numberToProcess);
      }, 100);
    }
  };

  const playRedBoxQuarter = () => {
    if (!ctxRef.current && typeof AudioContext !== 'undefined') {
      ctxRef.current = new AudioContext();
    }
    if (!ctxRef.current) return;

    addLog(">> [RED BOX] Depositing 25¢...");
    playRedBoxTones(5, 0.033, 0.033);

    setTimeout(() => {
      completePayphonePayment();
    }, 350);
  };

  const runHoneypotTrap = (bbs: BbsBoard, number: string) => {
    trapEscapedRef.current = false;
    setLineVoltage(90);
    setConnState('ringing');
    addLog(">> RINGING... (90V)");
    setTimeout(() => {
      setLineVoltage(10);
      setBbsReady(false);
      setCurrentBBS(bbs);
      setCurrentBBSNumber(number);
      addLog(">> [MODEM] CARRIER DETECTED...");
      playModemHandshake(bbs.baudRate, () => {
        addLog(`>> [MODEM] CONNECT ${bbs.baudRate}`);
        setConnState('connected');
        addLog(">> ");
        setTimeout(() => {
          addLog(">> !!!! CONNECTION TERMINATED !!!!!");
          addLog(">> ");
          playVoiceClip('/audio/semiangryoperator.wav');
          addLog(">> OPERATOR: 'We've logged your ANI, kid. Don't move.'");
          addLog(">> ");
          addLog(">> [!!!] WATCHDOG HEAT +50% [!!!]");
          const newHeat = Math.min(100, (gameState.watchdogHeat || 0) + 50);
          onApplyHack('watchdogHeat', newHeat);
          addLog(">> [HINT] Blue Box 2600 Hz break = emergency escape (game mechanic)");
          setTimeout(() => {
            if (honeypotRaid(trapEscapedRef.current, connStateRef.current)) {
              triggerNetworkError('RAID');
            } else {
              addLog(">> 2600 Hz break cut the trace (game mechanic). The exchange lost you.");
            }
          }, 5000);
        }, 2000);
      });
    }, 1500);
  };

  const runMonitoredTrap = (bbs: BbsBoard, number: string) => {
    setMonitoredLineSession(true);
    setLineVoltage(90);
    setConnState('ringing');
    addLog(">> RINGING... (90V)");
    addLog(">> [WARN] Signal anomaly detected...");
    setTimeout(() => {
      setLineVoltage(10);
      setBbsReady(false);
      setCurrentBBS(bbs);
      setCurrentBBSNumber(number);
      addLog(">> [MODEM] CARRIER DETECTED...");
      playModemHandshake(bbs.baudRate, () => {
        addLog(`>> [MODEM] CONNECT ${bbs.baudRate}`);
        setConnState('connected');
        addLog(`>> [!!!] WATCHDOG HEAT +15% (Monitored Line) [!!!]`);
        const newHeat = Math.min(100, (gameState.watchdogHeat || 0) + 15);
        onApplyHack('watchdogHeat', newHeat);
        setBbsReady(true);
      });
    }, 1500);
  };

  const completeHistoricalBridge = (bridge: { location: string; title: string; effect: string }) => {
    setLineVoltage(10);
    setConnState('party_line');
    addLog(`>> ${bridge.title} [${bridge.location}] CONNECTED`);

    if (bridge.effect === 'BRIDGE_TAPE_HOLD') {
      stopCrossTalk();
      holdLine(BRIDGE_CONFERENCE_AUDIO_ID, 'conference');
      addLog(`>> [LINE] ${BRIDGE_CONFERENCE_LINE}`);
      addLog(">> [LINE] Conference held from 2:31 through the end of the tape; hang up to drop the line.");
      addLog(">> [SIM] Archived relay recording — not the off-the-record parley. The bridge BBS is 916-555-0142.");
      addLog(">> [IRC] Relay transcript archived: /join #sacramento_bridge");
      const buffData = { name: 'BRIDGE_HOLD', title: '916 Bridge — archived Doorbell tape held', expiresAt: Date.now() + 180000 };
      onApplyHack('activeBuff', buffData);
      onApplyHack('phreakingUnlocks', { ...(gameState.phreakingUnlocks || {}), sacramentoBridgeDialed: true });
      onApplyHack('sacBridgeUnlocked', true);
      return;
    }

    startCrossTalk();
    addLog(`>> [Crosstalk]: ...VAX/VMS backdoor...`);
    addLog(`>> [Crosstalk]: ...selling blue boxes for $150...`);

    if (bridge.effect === 'HEAT_REDUCE_50') {
      addLog(">> WarGames WOPR: 'SHALL WE PLAY A GAME?'");
      addLog(">> WATCHDOG HEAT CLEARED");
      onApplyHack('watchdogHeat', 0);
      playVoiceClip('/audio/wopr.mp3');
    } else if (bridge.effect === 'HEAT_MASK_3MIN') {
      addLog(">> LA LOOP: Crosstalk loop streaming for 3 minutes (audio only)");
      const buffData = { name: 'LOOP_STREAM', title: 'LA Loop - audio only', expiresAt: Date.now() + 180000 };
      onApplyHack('activeBuff', buffData);
    } else if (bridge.effect === 'INTL_ESCAPE') {
      addLog(">> [SIM] VANCOUVER BRIDGE: international escape route engaged.");
      onApplyHack('agentInterdictionActive', false);
      addLog(">> [SIM] Interdiction trace dropped (bridge escape mechanic).");
    }
  };

  const processDialedNumber = (number: string, options?: { origin?: 'payphone' | 'bluebox' | 'opdivert' }) => {
    if (options?.origin === 'bluebox') {
      addLog(">> [TRUNK] Routing number: " + number);
    } else if (options?.origin === 'opdivert') {
      addLog(">> [SIM] Relay places the local call — no caller charge.");
      addLog(">> Dialing: " + number);
    } else {
      addLog(">> [PAYPHONE] Payment accepted - connecting...");
      addLog(">> Dialing: " + number);
    }

    const resolvedBbs = resolveDialEntry(BBS_DIRECTORY, number);
    const honeypotNumber = resolvedBbs?.key;
    const honeypotBoard = resolvedBbs?.value;
    if (honeypotBoard?.isTrap && honeypotBoard.trapEffect === 'IMMEDIATE_ANI_LOG') {
      runHoneypotTrap(honeypotBoard, honeypotNumber ?? number);
      return true;
    }
    if (honeypotBoard?.isTrap && honeypotBoard.trapEffect === 'RECOGNITION_ERROR') {
      runMonitoredTrap(honeypotBoard, honeypotNumber ?? number);
      return true;
    }

    const jukeboxEntry = resolveDialEntry(JUKEBOX_EGGS, number);
    const jukeboxMatch = jukeboxEntry
      ? [jukeboxEntry.key, jukeboxEntry.value] as const
      : Object.entries(JUKEBOX_EGGS).find(([num]) => dialDigits(number).endsWith(num));
    if (jukeboxMatch) {
      const [_, egg] = jukeboxMatch;
      setLineVoltage(90);
      setConnState('ringing');
      addLog(">> RINGING... (90V)");
      setTimeout(() => {
        setLineVoltage(10);
        setConnState('connected');
        addLog(`>> JUKEBOX SIGINT: ${egg.title}`);
        playSongClip(egg.track, egg.title, egg.buff, egg.duration);
      }, 1000);
      return true;
    }

    const bridgeEntry = resolveDialEntry(HISTORICAL_BRIDGES, number);
    const bridgeMatch = bridgeEntry
      ? [bridgeEntry.key, bridgeEntry.value] as const
      : Object.entries(HISTORICAL_BRIDGES).find(([num]) => dialDigits(number).endsWith(num));
    if (bridgeMatch) {
      const [_, bridge] = bridgeMatch;
      setLineVoltage(90);
      setConnState('ringing');
      addLog(">> RINGING... (90V)");
      setTimeout(() => {
        completeHistoricalBridge(bridge);
      }, 1000);
      return true;
    }

    const emergencyMatch = EMERGENCY_SERVICES[number];
    if (emergencyMatch) {
      setLineVoltage(90);
      setConnState('ringing');
      addLog(">> RINGING... (90V)");

      setTimeout(() => {
        setLineVoltage(10);
        setConnState('connected');
        addLog(`>> [${emergencyMatch.service.toUpperCase()}] CONNECTED`);
        addLog(">> ");

        if (number === '911') {
          playVoiceClip(emergencyMatch.audio || '/audio/operator.mp3');
          addLog(">> DISPATCHER: 'Nine-one-one, what's your emergency?'");
          addLog(">> ");
          addLog(">> [!!!] WARNING: Prank 911 calls are traceable [!!!]");
          const heatIncrease = emergencyMatch.heat;
          const newHeat = Math.min(100, (gameState.watchdogHeat || 0) + heatIncrease);
          onApplyHack('watchdogHeat', newHeat);
          addLog(`>> [!!!] WATCHDOG HEAT +${heatIncrease}% [!!!]`);
          addLog(">> ");
          addLog(">> [NOTE] ANI is recorded at call setup; hanging up does not erase the call record.");

          setTimeout(() => {
            if (connState === 'connected') {
              addLog(">> ");
              addLog(">> [!!!] [SIM] CALL-RECORD TRACE COMPLETE [!!!]");
              addLog(">> [SIM] DISPATCHER: 'Location relayed from ALI record. Officers dispatched.'");
              triggerNetworkError('RAID');
            }
          }, 8000);
        } else if (number === '0') {
          playVoiceClip(emergencyMatch.audio || '/audio/operator.mp3');
          addLog(">> OPERATOR: 'How may I help you?'");
          addLog(">> ");
          addLog(">> [INFO] Operator services are free of charge");
          addLog(">> [INFO] For long distance: blue box 2600 Hz break, then KP + 10-digit address + ST (simulated).");

          setTimeout(() => {
            setConnState('dial_tone');
            playTone([350, 440], 0.5);
          }, 5000);
        }
      }, 1500);
      return true;
    }

    const hvtEntry = resolveDialEntry(HVT_DIRECTORY, number);
    const hvtMatch = hvtEntry
      ? [hvtEntry.key, hvtEntry.value] as const
      : Object.entries(HVT_DIRECTORY).find(([num]) => dialDigits(number).endsWith(num));
    if (hvtMatch) {
      const [, hvt] = hvtMatch;
      setLineVoltage(90);
      setConnState('ringing');
      addLog(">> RINGING... (90V)");
      setTimeout(() => {
        setLineVoltage(10);
        setConnState('connected');
        const heatIncrease = applyHeatIncrease(hvt.heat);
        addLog(`>> [HVT] ${hvt.agency}: ${hvt.title}`);
        addLog(`>> [!!!] WATCHDOG HEAT +${heatIncrease}% [!!!]`);
        if (highRiskStartTimeRef.current > 0) {
          addLog(">> [!!!] HIGH-RISK AREA CODE: 2x HEAT MULTIPLIER [!!!]");
        }
        const newHeat = Math.min(100, (gameState.watchdogHeat || 0) + heatIncrease);
        onApplyHack('watchdogHeat', newHeat);
        if (hvt.action === 'INSTANT_RAID') {
          triggerNetworkError('INSTANT_RAID');
        } else {
          let actionDone = false;
          const runHvtAction = () => {
            if (actionDone) return;
            actionDone = true;
            if (hvtHangupTimerRef.current) {
              clearTimeout(hvtHangupTimerRef.current);
              hvtHangupTimerRef.current = null;
            }
            triggerNetworkError(hvt.action);
          };
          if (hvt.audio) {
            playVoiceClip(hvt.audio, runHvtAction);
            hvtHangupTimerRef.current = setTimeout(runHvtAction, 5000);
          } else {
            hvtHangupTimerRef.current = setTimeout(runHvtAction, 800);
          }
        }
      }, 1500);
      return true;
    }

    const x25Entry = resolveDialEntry(X25_DIRECTORY, number);
    const x25Match = x25Entry && x25Entry.key.length >= 10 ? x25Entry.value : undefined;
    if (x25Match) {
      startPadSession(x25Match);
      return true;
    }

    if (resolvedBbs) {
      const bbsNumber = resolvedBbs.key;
      const bbs = resolvedBbs.value;
      if (!discoveredBBS.includes(bbsNumber) && bbs.discoverable) {
        setDiscoveredBBS(prev => [...prev, bbsNumber]);
        onApplyHack('discoveredBBS', [...discoveredBBS, bbsNumber]);
      }
      const denial = bbsRequirementError(bbs, gameState);
      if (denial) {
        setLineVoltage(90);
        setConnState('ringing');
        addLog(">> RINGING... (90V)");
        setTimeout(() => {
          denial.forEach((line) => addLog(line));
          setConnState('dial_tone');
          playTone([350, 440], 0.5);
        }, 900);
        return true;
      }
      setMonitoredLineSession(false);
      setLineVoltage(90);
      setConnState('ringing');
      setBbsLine(null);
      addLog(">> RINGING... (90V)");
      setTimeout(() => {
        setLineVoltage(10);
        setConnState('connected');
        setCurrentBBS(bbs);
        setCurrentBBSNumber(bbsNumber);
        setBbsReady(false);

        setTimeout(() => {
          addLog(">> ");
          addLog(">> [CARRIER DETECTED]");
          addLog(`>> Negotiating protocols... ${bbs.baudRate}/N/8/1`);

          playModemHandshake(bbs.baudRate, () => {
            addLog(">> [CONNECTION ESTABLISHED]");
            setBbsReady(true);

            if (bbs.connectAudio) {
              const line = AUDIO_MANIFEST.find(
                (entry) => entry.path === bbs.connectAudio,
              );
              if (line) {
                addLog(`>> [LINE] ${line.transcript}`);
                setBbsLine(line.transcript);
              }
              playVoiceClip(bbs.connectAudio);
            }

            const heatIncrease = 5;
            const newHeat = Math.min(100, (gameState.watchdogHeat || 0) + heatIncrease);
            onApplyHack('watchdogHeat', newHeat);
          });
        }, 500);
      }, 1500);
      return true;
    }

    if (options?.origin === 'bluebox') return false;
    addLog(">> Number not recognized: " + number);
    addLog(">> [RECORDING]: 'The number you have dialed is not in service.'");
    setTimeout(() => {
      setConnState('dial_tone');
    }, 2000);
    return false;
  };

  const playTone = (freqs: [number, number], duration: number = 0.2, type: 'sine' | 'triangle' = 'sine', tolerance: number = 5) => {
    if (!ctxRef.current || !gainNodeRef.current) return;
    if (ctxRef.current.state === 'suspended') ctxRef.current.resume().catch(() => {});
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

  const applyTelephoneFilter = (audio: HTMLAudioElement) => {
    if (!ctxRef.current) return;

    try {
      const source = ctxRef.current.createMediaElementSource(audio);
      const highpass = ctxRef.current.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = 300;

      source.connect(highpass);
      highpass.connect(ctxRef.current.destination);
    } catch (e) {}
  };

  const duckModemForVoice = (ducked: boolean) => {
    const modem = modemAudioRef.current;
    if (modem && !modem.paused) {
      modem.volume = ducked ? MODEM_DUCKED_VOLUME : MODEM_VOLUME;
    }
  };

  const playVoiceClip = (audioFile: string, onEnded?: () => void) => {
    if (voiceAudioRef.current) {
      voiceAudioRef.current.pause();
      voiceAudioRef.current = null;
    }
    duckModemForVoice(true);

    const audio = new Audio(audioFile);
    audio.volume = 0.4;
    voiceAudioRef.current = audio;

    applyTelephoneFilter(audio);

    audio.onended = () => {
      voiceAudioRef.current = null;
      duckModemForVoice(false);
      if (onEnded) onEnded();
    };

    audio.play().catch(err => {
      console.error(`[AUDIO] Failed to play ${audioFile}:`, err);
      duckModemForVoice(false);
    });
  };

  const playArcadeClip = (track: string, volume: number) => {
    if (arcadeAudioRef.current) {
      arcadeAudioRef.current.pause();
      arcadeAudioRef.current = null;
    }
    const audio = new Audio(track);
    audio.volume = volume;
    arcadeAudioRef.current = audio;
    audio.onended = () => {
      if (arcadeAudioRef.current === audio) arcadeAudioRef.current = null;
    };
    audio.play().catch(err => {
      console.log(`[AUDIO] Audio file not found: ${track}`, err);
      if (arcadeAudioRef.current === audio) arcadeAudioRef.current = null;
    });
  };

  const playModemHandshake = (baudRate: 300 | 1200 | 2400 | 9600, onComplete: () => void) => {
    let audioFile = '/audio/modem_2400.mp3';
    if (baudRate === 300) audioFile = '/audio/modem_300.mp3';

    if (modemAudioRef.current) {
      modemAudioRef.current.pause();
      modemAudioRef.current = null;
    }

    const modemAudio = new Audio(audioFile);
    modemAudio.volume = MODEM_VOLUME;
    modemAudioRef.current = modemAudio;

    let completed = false;
    const complete = () => {
      if (!completed) {
        completed = true;
        onComplete();
      }
    };

    modemAudio.play().catch(err => {
      console.log('[MODEM] Audio file not found:', err);
      if (modemAudioRef.current === modemAudio) modemAudioRef.current = null;
      complete();
    });

    modemAudio.onended = () => {
      if (modemAudioRef.current === modemAudio) modemAudioRef.current = null;
      complete();
    };

    setTimeout(() => {
      complete();
    }, baudRate === 300 ? 6000 : 3000);
  };

  const startPadSession = (pad: X25Pad) => {
    setLineVoltage(90);
    setConnState('ringing');
    addLog(">> RINGING... (90V)");

    setTimeout(() => {
      setLineVoltage(10);
      setConnState('connected');
      setCurrentPAD(pad);
      addLog(">> [CARRIER DETECTED]");
      playModemHandshake(2400, () => {});
    }, 1500);
  };

  const closePadSession = (reason: string = ">> [DISCONNECTED]") => {
    addLog(reason);
    setCurrentPAD(null);
    setConnState('dial_tone');
    setDialBuffer("");
    playTone([350, 440], 0.5);

    if (gameState.x25HeatFrozen) {
      onApplyHack('x25HeatFrozen', false);
      addLog(`>> [WATCHDOG HEAT RESTORED to ${gameState.x25FrozenHeatLevel || 0}%]`);
    }
  };

  const startWardialer = (areaCode: string) => {
    if (wardialerIntervalRef.current) {
      clearInterval(wardialerIntervalRef.current);
      wardialerIntervalRef.current = null;
    }

    if (areaCode.length !== 3) {
      addLog(">> ERROR: Enter 3-digit area code (e.g., 516, 212, 415)");
      return;
    }

    const matchingBBSNumbers = Object.keys(BBS_DIRECTORY).filter(num =>
      num.startsWith(areaCode) && BBS_DIRECTORY[num].discoverable
    );

    const matchingX25Prefixes = Object.keys(X25_WARDIALER_TARGETS).filter(prefix =>
      prefix.startsWith(areaCode)
    );

    if (matchingBBSNumbers.length === 0 && matchingX25Prefixes.length === 0) {
      addLog(">> ");
      addLog(`>> WARDIALER: No discoverable systems in area code ${areaCode}`);
      addLog(`>> Try: ${discoverableAreaCodes().join(', ')}`);
      addLog(">> ");
      return;
    }

    const totalSystems = matchingBBSNumbers.length + matchingX25Prefixes.length;

    const exchanges: string[] = [];
    const targetExchanges = new Set<string>();
    matchingBBSNumbers.forEach(num => targetExchanges.add(num.slice(3, 6)));
    matchingX25Prefixes.forEach(prefix => targetExchanges.add(prefix.slice(3, 6)));
    targetExchanges.forEach(ex => exchanges.push(ex));
    WARDIALER_FILLER_EXCHANGES.forEach(filler => {
      if (exchanges.length < 6 && !exchanges.includes(filler)) exchanges.push(filler);
    });
    exchanges.sort();

    const numbersPerExchange = 10000;
    const numbersPerTick = 50;
    const scanSpeed = 20;
    const totalNumbers = exchanges.length * numbersPerExchange;
    const heatStep = 8;

    const foundNumbers: string[] = [];
    const pendingSystems = new Set<string>([...matchingBBSNumbers, ...matchingX25Prefixes]);

    setWardialerActive(true);
    setWardialerPrefix(areaCode);
    setWardialerProgress(0);
    setWardialerFound([]);
    addLog(">> ");
    addLog(">> WARDIALER ACTIVATED");
    addLog(`>> Scanning area code: ${areaCode}`);
    addLog(`>> Exchanges in sweep: ${exchanges.join(' ')}`);
    addLog(`>> Estimated systems: ${totalSystems}`);
    addLog(">> [WARN] High-speed scanning will increase heat");
    addLog(">> ");

    let scanned = 0;
    let lastHeatExchange = 0;
    let heat = gameState.watchdogHeat || 0;

    const registerHit = (number: string) => {
      foundNumbers.push(number);
      setWardialerFound(prev => prev.includes(number) ? prev : [...prev, number]);
    };

    wardialerIntervalRef.current = setInterval(() => {
      const batchEnd = Math.min(totalNumbers, scanned + numbersPerTick);
      let lastDialled = "";

      for (let i = scanned; i < batchEnd; i++) {
        const exchange = exchanges[Math.floor(i / numbersPerExchange)];
        const suffix = String(i % numbersPerExchange).padStart(4, '0');
        const testNumber = `${areaCode}${exchange}${suffix}`;
        lastDialled = testNumber;

        if (pendingSystems.has(testNumber)) {
          const bbsEntry = BBS_DIRECTORY[testNumber];
          if (bbsEntry) {
            pendingSystems.delete(testNumber);
            registerHit(testNumber);
            addLog(`>> [HIT] ${areaCode}-${exchange}-${suffix} - CARRIER DETECTED`);
            addLog(`>>       ${bbsEntry.name} (${bbsEntry.baudRate} baud)`);
            addLog(`>>       ${bbsEntry.location} | ${bbsEntry.sysop}`);
            setDiscoveredBBS(prev => prev.includes(testNumber) ? prev : [...prev, testNumber]);
          }
        }

        for (const prefix of matchingX25Prefixes) {
          if (!pendingSystems.has(prefix) || !testNumber.startsWith(prefix)) continue;
          const x25Target = X25_WARDIALER_TARGETS[prefix];
          if (Math.random() >= x25Target.hitRate) continue;
          pendingSystems.delete(prefix);
          registerHit(testNumber);
          addLog(`>> [HIT] ${areaCode}-${exchange}-${suffix} - ${x25Target.type.toUpperCase()} CARRIER DETECTED`);
          addLog(`>>       ${x25Target.entity}`);
          addLog(`>>       Response: "${x25Target.response.split(/\r?\n/)[0].substring(0, 40)}..."`);
          if (x25Target.achievement) {
            onApplyHack('achievements', [...(gameState.achievements || []), x25Target.achievement]);
          }
        }
      }

      scanned = batchEnd;
      setWardialerCurrent(`${lastDialled.slice(0, 3)}-${lastDialled.slice(3, 6)}-${lastDialled.slice(6)}`);
      setWardialerProgress(Math.floor((scanned / totalNumbers) * 100));
      playTone(DTMF_FREQS[lastDialled[lastDialled.length - 1]] || DTMF_FREQS['0'], 0.04);

      const exchangesDone = Math.floor(scanned / numbersPerExchange);
      if (exchangesDone > lastHeatExchange) {
        lastHeatExchange = exchangesDone;
        heat = Math.min(100, heat + heatStep);
        onApplyHack('watchdogHeat', heat);
        addLog(`>> [${scanned.toLocaleString()}/${totalNumbers.toLocaleString()}] +${heatStep}% HEAT`);
      }

      if (scanned >= totalNumbers) {
        if (wardialerIntervalRef.current) clearInterval(wardialerIntervalRef.current);
        wardialerIntervalRef.current = null;
        setWardialerActive(false);
        setWardialerProgress(100);
        addLog(">> ");
        addLog(">> WARDIALER COMPLETE");
        addLog(`>> Total scanned: ${scanned.toLocaleString()}`);
        addLog(`>> Systems found: ${foundNumbers.length}/${totalSystems}`);
        if (foundNumbers.length > 0) {
          addLog(">> ");
          addLog(">> DISCOVERED SYSTEMS:");
          foundNumbers.forEach(num => {
            if (BBS_DIRECTORY[num]) {
              addLog(`>>   ${num} - BBS: ${BBS_DIRECTORY[num].name}`);
            } else {
              const prefix = Object.keys(X25_WARDIALER_TARGETS).find(p => num.startsWith(p));
              if (prefix) {
                const x25 = X25_WARDIALER_TARGETS[prefix];
                addLog(`>>   ${num} - ${x25.type.toUpperCase()}: ${x25.entity}`);
              }
            }
          });
        } else {
          addLog(">> No carriers answered in this sweep.");
        }
        addLog(">> ");
      }
    }, scanSpeed);
  };

  const stopWardialer = () => {
    if (wardialerIntervalRef.current) {
      clearInterval(wardialerIntervalRef.current);
      wardialerIntervalRef.current = null;
    }
    setWardialerActive(false);
    addLog(">> WARDIALER STOPPED");
  };

  const triggerNetworkError = (errorType: string) => {
    switch (errorType) {
      case 'CONGESTION':
        playVoiceClip('/audio/weresorryallcircuits.mp3', () => {
          setConnState('dial_tone');
        });
        addLog(">> EXCHANGE CONGESTION: TRUNK_BUSY");
        break;

      case 'SWITCHBOARD':
        addLog(">> [SWITCHBOARD] OPERATOR QUEUE FULL - TRUNK_BUSY");
        addLog(">> CONNECTION TERMINATED");
        setTimeout(() => setConnState('dial_tone'), 1500);
        break;

      case 'RAID':
        // Shared simulated-raid response. fbiopenup.mp3 is the generic raid
        // sting and is reused for the historical White House Press Office
        // actualities-line easter egg; it is not a claim that line is FBI.
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current = null;
        }
        if (arcadeAudioRef.current) {
          arcadeAudioRef.current.pause();
          arcadeAudioRef.current = null;
        }
        stopCrossTalk();
        playVoiceClip('/audio/fbiopenup.mp3', () => {
          onApplyHack('agentInterdictionActive', true);
          onApplyHack('phreakingActive', false);
        });
        addLog(">> [!!!] SIMULATED RAID RESPONSE (fiction) [!!!]");
        addLog(">> DISCONNECTING IMMEDIATELY...");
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
        if (interceptionBeepRef.current) clearInterval(interceptionBeepRef.current);
        interceptionBeepRef.current = setInterval(() => {
          playTone([2600, 0], 0.1);
        }, 5000);
        document.body.classList.add('shake');
        setTimeout(() => document.body.classList.remove('shake'), 300);
        break;

      case 'INSTANT_RAID':
        triggerNetworkError('RAID');
        break;
    }
  };

  const cleanupAudio = () => {
    stopBridgeConference();
    if (voiceAudioRef.current) {
      voiceAudioRef.current.pause();
      voiceAudioRef.current = null;
    }
    if (arcadeAudioRef.current) {
      arcadeAudioRef.current.pause();
      arcadeAudioRef.current = null;
    }
    if (modemAudioRef.current) {
      modemAudioRef.current.pause();
      modemAudioRef.current = null;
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

  const isHighRiskAreaCode = (dialBuffer: string): boolean => {
    const areaCode = dialedAreaCode(dialBuffer);
    return ['202', '301', '703'].includes(areaCode);
  };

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

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const closeLab = () => {
    stopCrossTalk();
    cleanupAudio();
    onCloseRef.current();
  };

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      stopCrossTalk();
      cleanupAudio();
      onCloseRef.current();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const playSongClip = (track: string, title: string, buff: string, duration: number) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    const audio = new Audio(track);
    audio.volume = 0.3;
    audioRef.current = audio;

    setIsPlayingSong(true);
    addLog(`>> SIGINT DETECTED: Playing ${title}`);

    audio.play().then(() => {
      addLog(`>> SIGINT STREAM ACTIVE: ${buff}`);

      if (duration > 0) {
        const expiresAt = Date.now() + (duration * 1000);
        const buffData = { name: buff, title, expiresAt };
        setActiveBuff(buffData);
        onApplyHack('activeBuff', buffData);

        setTimeout(() => {
          setActiveBuff(null);
          onApplyHack('activeBuff', undefined);
          addLog(`>> SIGINT STREAM ENDED: ${buff}`);
        }, duration * 1000);
      } else {
        const buffData = { name: buff, title, expiresAt: Date.now() + 5000 };
        setActiveBuff(buffData);
        onApplyHack('activeBuff', buffData);

        if (buff === 'TRACE_RESET') {
          onApplyHack('compliance', 0);
          onApplyHack('agentInterdictionActive', false);
          addLog(`>> COMPLIANCE RESET: Interdiction compliance zeroed.`);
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

  const closeBbsSession = () => {
    cleanupAudio();
    if (currentBBS) addLog(">> [CARRIER LOST] - Line disconnected");
    setCurrentBBS(null);
    setCurrentBBSNumber("");
    setBbsReady(false);
    setBbsLine(null);
    setMonitoredLineSession(false);
    setConnState('dial_tone');
    setDialBuffer("");
    setPaymentDeposited(false);
    resetPendingCents();
  };

  const submitLoadedDialBuffer = (number: string) => {
    const trimmed = number.trim();
    const digits = dialDigits(trimmed);
    if (!trimmed || !digits) return;
    const matchedEntry =
      resolveDialEntry(JUKEBOX_EGGS, digits) ||
      resolveDialEntry(HISTORICAL_BRIDGES, digits) ||
      resolveDialEntry(HVT_DIRECTORY, digits) ||
      resolveDialEntry(X25_DIRECTORY, digits) ||
      resolveDialEntry(BBS_DIRECTORY, digits);
    const canonicalDigits = canonicalNanpDigits(digits);
    const matchedNumber =
      matchedEntry?.key ||
      (EMERGENCY_SERVICES[canonicalDigits] ? canonicalDigits : undefined);

    if (matchedNumber && requiresPayment(matchedNumber) && !paymentDeposited) {
      if (!pendingDialNumber) {
        setPendingDialNumber(matchedNumber);
        resetPendingCents();
        addLog(">> ");
        addLog(">> [PAYPHONE] Please deposit 25¢ for this call");
        addLog(">> [HINT] Open the RED BOX and press 25¢ (or drop nickels/dimes to reach 25¢)");
        addLog(">> ");
      }
      return;
    }
    if (paymentDeposited) {
      setPaymentDeposited(false);
      resetPendingCents();
    }
    processDialedNumber(matchedNumber || digits);
  };

  const resetOpDivert = () => {
    setOpDivertStage(null);
    setOpDivertInput("");
    setOpDivertTarget(null);
  };

  const resolveOpDivertTarget = (raw: string): OpDivertTarget | null => {
    const bbs = resolveDialEntry(BBS_DIRECTORY, raw);
    if (bbs) return { key: bbs.key, kind: 'BBS', label: bbs.value.name, npa: opDivertNpaForTarget(bbs.key) };
    const bridge = resolveDialEntry(HISTORICAL_BRIDGES, raw);
    if (bridge) return { key: bridge.key, kind: 'bridge', label: `${bridge.value.location} — ${bridge.value.title}`, npa: opDivertNpaForTarget(bridge.key) };
    const hvt = resolveDialEntry(HVT_DIRECTORY, raw);
    if (hvt) return { key: hvt.key, kind: 'HVT', label: `${hvt.value.agency} — ${hvt.value.title}`, npa: opDivertNpaForTarget(hvt.key) };
    const jukebox = resolveDialEntry(JUKEBOX_EGGS, raw);
    if (jukebox) return { key: jukebox.key, kind: 'jukebox', label: jukebox.value.title, npa: opDivertNpaForTarget(jukebox.key) };
    return null;
  };

  const extractOpDivertTargetFromText = (raw: string): OpDivertTarget | null => {
    const direct = resolveOpDivertTarget(raw);
    if (direct) return direct;
    for (const candidate of extractPhoneCandidates(raw)) {
      const target = resolveOpDivertTarget(candidate);
      if (target) return target;
    }
    return null;
  };

  const extractOpDivertCallbackFromText = (raw: string, npa: string): string | null => {
    const direct = normalizeOpDivertCallback(raw, npa);
    if (direct) return direct;
    for (const candidate of extractPhoneCandidates(raw)) {
      const normalized = normalizeOpDivertCallback(candidate, npa);
      if (normalized) return normalized;
    }
    return null;
  };

  const beginOpDivertRelay = (target: OpDivertTarget) => {
    const relay = opDivertRelayNumber(target.npa);
    setOpDivertTarget(target);
    setOpDivertInput(opDivertDefaultCallback(target.npa));
    setOpDivertStage('callback');
    addLog(`>> OPERATOR: "Hold on — I'll try the relay in ${target.npa}."`);
    addLog(`>> [SIM] Operator dials the ${target.npa} relay: ${formatOpDivertNumber(relay)}`);
    addLog(">> RELAY: \"Relay. What number are you calling from?\"");
    addLog(`>> [SIM] Enter a local 555-01XX callback in ${target.npa} (the default is filled in).`);
  };

  const rejectTollFreeOpDivert = () => {
    addLog(`>> OPERATOR: "800 numbers are already toll-free. There's no local relay for those — dial that one directly."`);
    addLog(">> [OP-DIVERT] Toll-free 800 lines are not eligible for op-divert; choose a BBS, bridge, HVT or jukebox number.");
  };

  const containsTollFreeOpDivertNumber = (raw: string): boolean =>
    isOpDivertTollFreeNumber(raw) || extractPhoneCandidates(raw).some(candidate => isOpDivertTollFreeNumber(candidate));

  const startOpDivert = (typedInput?: string) => {
    if (connState !== 'operator') return;
    setSocialEngInput("");
    setOpDivertTarget(null);
    setOpDivertInput("");
    const raw = (typedInput ?? "").trim();
    if (raw) {
      addLog(`>> YOU: "${raw}"`);
      if (containsTollFreeOpDivertNumber(raw)) {
        rejectTollFreeOpDivert();
        setOpDivertStage('destination');
        addLog(">> [SIM] Enter a listed non-toll-free number: BBS, bridge, HVT or jukebox. Relay/callback are reserved 555-01XX fiction.");
        return;
      }
      const target = extractOpDivertTargetFromText(raw);
      if (target) {
        addLog(`>> [OP-DIVERT] Destination resolves to ${target.kind}: ${target.label} (${formatOpDivertNumber(target.key)}).`);
        beginOpDivertRelay(target);
        return;
      }
      addLog(">> OPERATOR: 'Are you having trouble dialing a number? What number are you trying to reach?'");
    } else {
      addLog(">> [OP-DIVERT] Operator: 'Are you having trouble dialing a number? What number are you trying to reach?'");
    }
    setOpDivertStage('destination');
    addLog(">> [SIM] Enter a listed number: BBS, bridge, HVT or jukebox. Relay/callback are reserved 555-01XX fiction; 800 lines are already toll-free.");
  };

  const cancelOpDivert = () => {
    resetOpDivert();
    addLog(">> [OP-DIVERT] Cancelled. Operator is still on the line.");
  };

  const handleOpDivertSubmit = () => {
    if (connState !== 'operator' || !opDivertStage) return;
    const raw = opDivertInput.trim();
    if (!raw) return;

    if (opDivertStage === 'destination') {
      if (containsTollFreeOpDivertNumber(raw)) {
        addLog(`>> YOU: "${raw}"`);
        rejectTollFreeOpDivert();
        return;
      }
      const target = extractOpDivertTargetFromText(raw);
      if (!target) {
        addLog(">> OPERATOR: \"I don't show that as a listed local number. What number are you trying to reach?\"");
        addLog(">> [OP-DIVERT] Unknown or arbitrary destinations are refused; use a BBS, bridge, HVT or jukebox number.");
        return;
      }
      addLog(`>> YOU: "${raw}"`);
      addLog(`>> [OP-DIVERT] Destination resolves to ${target.kind}: ${target.label} (${formatOpDivertNumber(target.key)}).`);
      beginOpDivertRelay(target);
      return;
    }

    const target = opDivertTarget;
    if (!target) {
      cancelOpDivert();
      return;
    }
    if (extractOpDivertTargetFromText(raw)) {
      addLog(">> RELAY: \"That number is listed. Give me a callback number, not a listed line.\"");
      return;
    }
    const normalized = extractOpDivertCallbackFromText(raw, target.npa);
    if (!normalized) {
      const isRelayLine = isOpDivertRelayNumber(raw, target.npa)
        || extractPhoneCandidates(raw).some(candidate => isOpDivertRelayNumber(candidate, target.npa));
      if (isRelayLine) {
        addLog(">> RELAY: \"That's the relay's own line. Give me a number you're calling from.\"");
        return;
      }
      addLog(`>> RELAY: "I need a local 555-01XX number from the ${target.npa} area."`);
      return;
    }
    if (resolveOpDivertTarget(normalized)) {
      addLog(">> RELAY: \"That number is listed. Give me a callback number, not a listed line.\"");
      return;
    }

    const callbackDisplay = formatOpDivertNumber(normalized);
    const targetDisplay = formatOpDivertNumber(target.key);
    resetOpDivert();
    addLog(`>> RELAY: "Calling-from ${callbackDisplay}. Placing the ${target.npa} call."`);
    addLog(`>> [SIM] OP-DIVERT CONNECTED — relay places ${target.kind}: ${target.label} (${targetDisplay}) as a local call. Caller is not billed.`);
    setChallenges(prev => ({ ...prev, operator: true }));
    onApplyHack('phreakingUnlocks', {
      ...(gameState.phreakingUnlocks || {}),
      opDivertUsed: true,
    });
    processDialedNumber(target.key, { origin: 'opdivert' });
  };

  const handleHookSwitch = () => {
    if (connState === 'idle') {
      setConnState('dial_tone');
      setLineVoltage(10);
      addLog(">> Off-Hook. Line Voltage: 10V (Active)");
      playTone([350, 440], 1.5);
      if (dialBuffer.trim()) {
        const loaded = dialBuffer.trim();
        setTimeout(() => submitLoadedDialBuffer(loaded), 150);
      }
    } else {
      stopCrossTalk();
      cleanupAudio();

      if (currentBBS) {
        closeBbsSession();
      }

      if (currentPAD) {
        closePadSession(">> [X.25 DISCONNECTED]");
      }

      setConnState('idle');
      setDialBuffer("");
      setCoinBalance(0);
      resetOpDivert();
      resetPendingCents();
      setPaymentDeposited(false);
      setLineVoltage(48);
      highRiskStartTimeRef.current = 0;
      dial911CountRef.current = 0;
      addLog(">> On-Hook. Line Voltage: 48V (Idle)");
    }
  };

  const completeBlueBoxRoute = (unlockPatch: Record<string, boolean> = {}) => {
    const currentUnlocks = gameState.phreakingUnlocks || {};
    const firstRoute = currentUnlocks.capnCrunchUnlocked !== true;
    if (firstRoute) {
      addLog(">> CAP'N CRUNCH 2600: first blue-box route — cereal-whistle nod recorded.");
      onApplyHack('heatReductionMultiplier', 0.8);
    }
    if (firstRoute || Object.keys(unlockPatch).length > 0) {
      onApplyHack('phreakingUnlocks', {
        ...currentUnlocks,
        ...(firstRoute ? { capnCrunchUnlocked: true } : {}),
        ...unlockPatch,
      });
    }
  };

  const handleKeypad = (key: string) => {
    if (connState === 'idle') return;
    if (currentBBS && bbsReady) return;

    if (key.toUpperCase() === 'Q' && connState === 'dial_tone' && !currentBBS) {
      playRedBoxQuarter();
      return;
    }

    if (activeBox === 'blue') {
      if (key === '2600') {
        playTone([2600, 0], 0.5);
        setConnState('trunk_ready');
        setDialBuffer("");
        setMfSequenceBuffer("");
        setBlueBoxStage('trunk');
        addLog(">> 2600 Hz break sent — far end released.");
        addLog(">> [SIM] Far-end supervision wink received. Trunk ready for KP + 10-digit address + ST.");
        if (currentBBS?.isTrap && !bbsReady) {
          trapEscapedRef.current = true;
        }
        return;
      }

      if (connState !== 'trunk_ready') {
        return;
      }

      const mf = MF_FREQS[key];
      if (!mf) return;
      playTone(mf, 0.15);

      if (key === 'KP') {
        setDialBuffer("");
        setMfSequenceBuffer("KP");
        setBlueBoxStage('kp');
        addLog(">> Key Pulse (KP). Routing address reset.");
        return;
      }

      if (key === 'ST') {
        if (blueBoxStage !== 'digits' || !dialBuffer) {
          addLog(">> MF sequence error: send KP and at least one routing digit before ST.");
          return;
        }
        addLog(`>> Start (ST). Routing MF address: ${dialBuffer}`);
        const canonicalDial = canonicalNanpDigits(dialBuffer);
        if (dialBuffer.length === 11 && dialBuffer.startsWith('1')) {
          addLog(`>> [MF] Leading 1 is subscriber toll access, not MF routing; sending ${canonicalDial}.`);
        }

        if (dialBuffer === '01139066982') {
          setConnState('connected');
          addLog(">> [SIMPLIFIED IDDD ROUTE — KP2/sender-tone staging omitted]");
          addLog(">> VATICAN OPERATOR: 'Pronto?'");
          addLog(">> [THE WOZ]: 'Hello, this is Henry Kissinger calling...'");
          addLog(">> GOD NUMBER UNLOCKED: HEAT ZEROED");
          onApplyHack('watchdogHeat', 0);
          onApplyHack('compliance', 0);
          completeBlueBoxRoute();
        } else if (dialBuffer === '2112') {
          if ((gameState.watchdogHeat || 0) === 0) {
            setConnState('connected');
            addLog(">> FICTIONAL CONFERENCE 2112 CONNECTED (inspired by Vancouver's real 2111 Telex-test conference)");
            addLog(">> [Overfien]: '...yeah that Level 40 exploit is wild.'");
            addLog(">> [Vulgar]: 'Did you see the offset? 0xDEADBEEF+0x1337'");
            addLog(">> ZERO-DAY INJECTED: Check Live_Monitor.sys notes");
            completeBlueBoxRoute({ zeroDay2112: true });
            playArcadeClip('/audio/2112.mp3', 0.3);
          } else {
            addLog(">> ACCESS DENIED: HEAT SIGNATURE DETECTED");
            addLog(">> PROJECT 2112 REQUIRES 0% HEAT");
            setConnState('dial_tone');
          }
        } else if (dialBuffer === '313') {
          setConnState('connected');
          addLog(">> [FICTIONAL HARDLINE — game-only] DETROIT JUNCTION ESTABLISHED");
          addLog(">> TRACE DETECTED... CUT THE LINE NOW!");
          addLog(">> INSTANT ESCAPE: Agent Interdiction Disabled");
          onApplyHack('agentInterdictionActive', false);
          onApplyHack('watchdogHeat', 0);
          completeBlueBoxRoute({ matrixHardlineUsed: true });
          playArcadeClip('/audio/hardline.mp3', 0.35);
        } else if (dialBuffer === '121' || /^[2-9]\d{2}121$/.test(dialBuffer)) {
          const npa = dialBuffer.length === 6 ? dialBuffer.slice(0, 3) : null;
          setConnState('operator');
          addLog(`>> INWARD OPERATOR (KP ${dialBuffer} ST)${npa ? ` for NPA ${npa}` : ''} — connected.`);
          addLog(">> [SIM] Inward operator assists with calls in that area. Try a collect-call request or a line test.");
          playVoiceClip('/audio/operator.mp3');
          completeBlueBoxRoute();
        } else if (/^555\d{1,2}$/.test(dialBuffer)) {
          const rawLevelID = dialBuffer.substring(3);
          const levelID = rawLevelID.padStart(2, '0');
          const currentLevelID = String(gameState.level).padStart(2, '0');
          if (levelID === currentLevelID || rawLevelID === String(gameState.level)) {
            setConnState('connected');
            addLog(">> [SIMULATED TEST-BOARD OVERRIDE — fictional game code]");
            addLog(`>> LEVEL ${gameState.level} BARRIERS: DISABLED`);
            addLog(">> PHYSICAL BYPASS ACTIVATED (simulation only; not an inward-operator route)");
            completeBlueBoxRoute();
            onApplyHack('doorLocked', false);
            onApplyHack('mutexLocked', false);
            const filteredHazards = gameState.hazards.filter((h: any) => h.type !== 'firewall');
            onApplyHack('hazards', filteredHazards);
          } else {
            addLog(`>> SIMULATED OVERRIDE: WRONG LEVEL ID`);
            addLog(`>> EXPECTED: ${currentLevelID}, GOT: ${rawLevelID}`);
            setConnState('dial_tone');
          }
        } else if (canonicalDial === '2125550199') {
          setChallenges(p => ({...p, longDistance: true}));
          setConnState('connected');
          addLog(">> TOLL BYPASS SUCCESSFUL [SIM] — fictional domestic toll test line 212-555-0199.");
          completeBlueBoxRoute();
        } else {
          const routed = processDialedNumber(dialBuffer, { origin: 'bluebox' });
          if (routed) {
            if (canonicalDial.length === 10) {
              setChallenges(p => ({...p, longDistance: true}));
            }
            completeBlueBoxRoute();
          } else {
            addLog(">> Routing failed. Invalid Number.");
            setConnState('dial_tone');
          }
        }
        setDialBuffer("");
        setMfSequenceBuffer("");
        setBlueBoxStage('idle');
        return;
      }

      if (blueBoxStage !== 'kp' && blueBoxStage !== 'digits') {
        addLog(">> MF sequence error: digits ignored — send KP (key pulse) first.");
        return;
      }
      setDialBuffer(prev => prev + key);
      setMfSequenceBuffer(prev => prev + key);
      setBlueBoxStage('digits');
      return;
    }

    if (activeBox === 'silver' || activeBox === 'beige') {
      const dtmf = DTMF_FREQS[key];
      if (dtmf) {
        playTone(dtmf, 0.2);
        setDialBuffer(prev => prev + key);

        const newBuf = dialBuffer + key;
        const anacDigits = canonicalNanpDigits(newBuf);
        if (/^958(?:\d{4})?$/.test(anacDigits)) {
          setTimeout(() => {
            const archiveID = gameState.sideQuestIndex || 0;
            const simulatedLine = `555-01${String((archiveID % 90) + 10).padStart(2, '0')}`;
            addLog(`>> ANAC LINE-ID TEST (958 — varies by area/switch): ${simulatedLine} [simulated readback]`);
            addLog(`>> ARCHIVE TAG: SQ-${String(archiveID).padStart(3, '0')} / CROSS-TOOL VERIFICATION: ACTIVE`);
            setChallenges(p => ({...p, ani: true}));
            setConnState('ani_readback');
          }, 1000);
        }

        if (newBuf === '911') {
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
              const shakeEvent = new CustomEvent('phreak-shake', { detail: { duration: 3000 } });
              window.dispatchEvent(shakeEvent);
            }
          }, 500);
        }

        if (/^2012044444$/.test(canonicalNanpDigits(newBuf))) {
          setTimeout(() => {
            setConnState('connected');
            addLog(">> [SIMULATED LAB TEST LINE] MILLIWATT CALIBRATION CONNECTED");
            addLog(">> 1004 Hz digital milliwatt reference tone playing...");
            addLog(">> GLOBAL UI RECALIBRATION INITIATED");
            playTone([1004, 0], 3.0);
            const calibrateEvent = new CustomEvent('ui-recalibrate', { detail: { highContrast: true } });
            window.dispatchEvent(calibrateEvent);
          }, 1000);
        }

        if (/^953\d{4}$/.test(canonicalNanpDigits(newBuf))) {
          setTimeout(() => {
            setConnState('connected');
            addLog(">> [SIMULATED LAB TEST LINE] STEP-BY-STEP TEST LINE ACTIVE");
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

        if (newBuf === '0') {
          setTimeout(() => {
            setConnState('operator');
            addLog(">> OPERATOR: 'Operator. What number please?'");
            addLog(">> [SIM] The operator answers free; coin control applies only to paid calls.");
            playVoiceClip('/audio/operator.mp3');
          }, 1500);
          return;
        }

        const matchedEntry =
          resolveDialEntry(JUKEBOX_EGGS, newBuf) ||
          resolveDialEntry(HISTORICAL_BRIDGES, newBuf) ||
          resolveDialEntry(HVT_DIRECTORY, newBuf) ||
          resolveDialEntry(X25_DIRECTORY, newBuf) ||
          resolveDialEntry(BBS_DIRECTORY, newBuf);
        const matchedNumber = matchedEntry?.key;

        if (matchedNumber && requiresPayment(matchedNumber) && !paymentDeposited) {
          if (!pendingDialNumber) {
            setPendingDialNumber(matchedNumber);
            resetPendingCents();
            addLog(">> ");
            addLog(">> [PAYPHONE] Please deposit 25¢ for this call");
            addLog(">> ");
            addLog(">> [HINT] Open the RED BOX and press 25¢ (or drop nickels/dimes to reach 25¢)");
            if (discoveredBBS.includes(matchedNumber)) {
              addLog(">> [INFO] Wardialed numbers don't require payment");
            }
            addLog(">> ");
          }
          return;
        }

        if (paymentDeposited) {
          setPaymentDeposited(false);
          resetPendingCents();
          addLog(">> [PAYPHONE] Payment accepted - connecting...");
        }

        const jukeboxEntry = resolveDialEntry(JUKEBOX_EGGS, newBuf);
        const jukeboxMatch = jukeboxEntry
          ? [jukeboxEntry.key, jukeboxEntry.value] as const
          : Object.entries(JUKEBOX_EGGS).find(([number]) => newBuf.endsWith(number));
        if (jukeboxMatch) {
          const [, egg] = jukeboxMatch;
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

        const bridgeEntry = resolveDialEntry(HISTORICAL_BRIDGES, newBuf);
        const bridgeMatch = bridgeEntry
          ? [bridgeEntry.key, bridgeEntry.value] as const
          : Object.entries(HISTORICAL_BRIDGES).find(([number]) => newBuf.endsWith(number));
        if (bridgeMatch) {
          const [, bridge] = bridgeMatch;
          setLineVoltage(90);
          setConnState('ringing');
          addLog(">> RINGING... (90V)");
          setTimeout(() => {
            completeHistoricalBridge(bridge);
          }, 1000);
        }

        if (newBuf.endsWith('5550126')) {
          setTimeout(() => {
            setConnState('party_line');
            startCrossTalk();
            addLog(">> [FICTIONAL PARTY-LINE PASTICHE] SWITCHING TO CROSS-TALK...");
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

        const emergencyMatch = EMERGENCY_SERVICES[newBuf];
        if (emergencyMatch) {
          setLineVoltage(90);
          setConnState('ringing');
          addLog(">> RINGING... (90V)");

          setTimeout(() => {
            setLineVoltage(10);
            setConnState('connected');
            addLog(`>> [${emergencyMatch.service.toUpperCase()}] CONNECTED`);
            addLog(">> ");

            if (newBuf === '911') {
              playVoiceClip(emergencyMatch.audio || '/audio/operator.mp3');
              addLog(">> DISPATCHER: 'Nine-one-one, what's your emergency?'");
              addLog(">> ");
              addLog(">> [!!!] WARNING: Prank 911 calls are traceable [!!!]");
              const heatIncrease = emergencyMatch.heat;
              const newHeat = Math.min(100, (gameState.watchdogHeat || 0) + heatIncrease);
              onApplyHack('watchdogHeat', newHeat);
              addLog(`>> [!!!] WATCHDOG HEAT +${heatIncrease}% [!!!]`);
              addLog(">> ");
              addLog(">> [NOTE] ANI is recorded at call setup; hanging up does not erase the call record.");

              setTimeout(() => {
                if (connStateRef.current === 'connected') {
                  addLog(">> ");
                  addLog(">> [!!!] [SIM] CALL-RECORD TRACE COMPLETE [!!!]");
                  addLog(">> [SIM] DISPATCHER: 'Location relayed from ALI record. Officers dispatched.'");
                  triggerNetworkError('RAID');
                }
              }, 8000);
            } else if (newBuf === '0') {
              playVoiceClip(emergencyMatch.audio || '/audio/operator.mp3');
              addLog(">> OPERATOR: 'How may I help you?'");
              addLog(">> ");
              addLog(">> [INFO] Operator services are free of charge");
              addLog(">> [INFO] For long distance: blue box 2600 Hz break, then KP + 10-digit address + ST (simulated).");

              setTimeout(() => {
                setConnState('dial_tone');
                playTone([350, 440], 0.5);
              }, 5000);
            }
          }, 1500);
          return;
        }

        const hvtEntry = resolveDialEntry(HVT_DIRECTORY, newBuf);
        const hvtMatch = hvtEntry && hvtEntry.key.length >= 7 ? hvtEntry.value : undefined;
        if (hvtMatch) {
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

            const newHeat = Math.min(100, (gameState.watchdogHeat || 0) + heatIncrease);
            onApplyHack('watchdogHeat', newHeat);

            if (hvtMatch.action === 'INSTANT_RAID') {
              triggerNetworkError('INSTANT_RAID');
            } else {
              let actionDone = false;
              const runHvtAction = () => {
                if (actionDone) return;
                actionDone = true;
                if (hvtHangupTimerRef.current) {
                  clearTimeout(hvtHangupTimerRef.current);
                  hvtHangupTimerRef.current = null;
                }
                triggerNetworkError(hvtMatch.action);
              };
              if (hvtMatch.audio) {
                playVoiceClip(hvtMatch.audio, runHvtAction);
                hvtHangupTimerRef.current = setTimeout(runHvtAction, 5000);
              } else {
                hvtHangupTimerRef.current = setTimeout(runHvtAction, 800);
              }
            }
          }, 1500);
        }

        const x25Entry = resolveDialEntry(X25_DIRECTORY, newBuf);
        const x25Match = x25Entry && x25Entry.key.length >= 10 ? x25Entry.value : undefined;
        if (x25Match) {
          startPadSession(x25Match);
          return;
        }

        const sinkholeNumber = canonicalNanpDigits(newBuf);
        if (sinkholeNumber.length === 10 && sinkholeNumber.substring(3, 6) === '555' && !resolveDialEntry(BBS_DIRECTORY, newBuf)) {
          setLineVoltage(90);
          setConnState('ringing');
          addLog(">> RINGING... (90V)");

          setTimeout(() => {
            setLineVoltage(10);
            setConnState('connected');
            addLog(">> ");
            addLog(">> [555 EXCHANGE - FICTIONAL DIRECTORY ASSISTANCE]");
            addLog(">> ");
            playVoiceClip('/audio/weresorryallcircuits.mp3', () => {
              setConnState('dial_tone');
            });
            addLog(">> OPERATOR: 'We're sorry, all circuits are busy now.'");
            addLog(">> OPERATOR: 'Please try your call again later.'");
            addLog(">> ");
            addLog(">> [INFO] 555-0100 to 0199 is reserved for fictional use");
            addLog(">> [INFO] Real directory assistance is 555-1212; most 555 numbers are not dialable");
            addLog(">> ");

            const heatIncrease = 3;
            const newHeat = Math.min(100, (gameState.watchdogHeat || 0) + heatIncrease);
            onApplyHack('watchdogHeat', newHeat);
            addLog(`>> [!!!] WATCHDOG HEAT +${heatIncrease}% [!!!]`);

            setDialBuffer("");
          }, 1500);
          return;
        }

        const bbsEntry = resolveDialEntry(BBS_DIRECTORY, newBuf);
        const bbsMatch = bbsEntry && bbsEntry.key.length >= 7 ? bbsEntry.value : undefined;
        const bbsNumber = bbsEntry?.key ?? '';
        if (bbsMatch) {
          if (!discoveredBBS.includes(bbsNumber) && bbsMatch.discoverable) {
            setDiscoveredBBS(prev => [...prev, bbsNumber]);
            onApplyHack('discoveredBBS', [...discoveredBBS, bbsNumber]);
          }

          const requirementError = bbsRequirementError(bbsMatch, gameState);
          if (requirementError) {
            addLog(">> RINGING... (90V)");
            setTimeout(() => {
              requirementError.forEach((line) => addLog(line));
              setConnState('dial_tone');
              playTone([350, 440], 0.5);
            }, 1500);
            return;
          }

          if (bbsMatch.isTrap && bbsMatch.trapEffect === "IMMEDIATE_ANI_LOG") {
            runHoneypotTrap(bbsMatch, bbsNumber);
            return;
          }

          if (bbsMatch.isTrap && bbsMatch.trapEffect === "RECOGNITION_ERROR") {
            runMonitoredTrap(bbsMatch, bbsNumber);
            return;
          }

          setMonitoredLineSession(false);
          addLog(">> RINGING... (90V)");
          setTimeout(() => {
            setLineVoltage(10);
            setBbsReady(false);
            setCurrentBBS(bbsMatch);
            setCurrentBBSNumber(bbsNumber);
            addLog(">> [MODEM] CARRIER DETECTED...");

            playModemHandshake(bbsMatch.baudRate, () => {
              addLog(`>> [MODEM] CONNECT ${bbsMatch.baudRate}`);
              setConnState('connected');
              setBbsReady(true);
              if (bbsMatch.connectAudio) {
                const line = AUDIO_MANIFEST.find(
                  (entry) => entry.path === bbsMatch.connectAudio,
                );
                if (line) {
                  addLog(`>> [LINE] ${line.transcript}`);
                  setBbsLine(line.transcript);
                }
                playVoiceClip(bbsMatch.connectAudio);
              }
            });
          }, 1500);
          return;
        }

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

    if (pendingDialNumber || (connState === 'dial_tone' && !currentBBS)) {
      if (type === 'quarter') {
        playRedBoxQuarter();
        return;
      }

      const cents = type === 'nickel' ? 5 : 10;
      const deposited = Math.min(25, pendingCentsRef.current + cents);
      pendingCentsRef.current = deposited;
      setPendingCents(deposited);

      playRedBoxTones(RED_BOX_FREQS[type], 0.066, 0.066);
      addLog(`>> [PAYPHONE] ${type === 'nickel' ? '5¢' : '10¢'} deposited`);
      addLog(`>> [PAYPHONE] ${deposited}¢ of 25¢ deposited`);

      if (deposited >= 25) {
        setTimeout(() => completePayphonePayment(), 400);
      } else {
        addLog(`>> [PAYPHONE] Please deposit ${25 - deposited}¢ more for this call`);
      }
      return;
    }

    if (connState !== 'operator') {
      addLog(">> No operator requesting coins.");
      return;
    }

    const pulses = RED_BOX_FREQS[type];
    const val = type === 'quarter' ? 0.25 : (type === 'dime' ? 0.10 : 0.05);

    const pulseMs = type === 'quarter' ? 0.033 : 0.066;
    playRedBoxTones(pulses, pulseMs, pulseMs);

    if (gameState.phreakingUnlocks?.rcmacScriptUnlocked) {
      addLog(`>> ACTS coin-control signal: ${pulses} pulse${pulses > 1 ? 's' : ''} (${type}${type === 'quarter' ? ', 33 ms' : ', 66 ms'})`);
      addLog(">> [RCMAC BYPASS] Operator coin-deposit requirement bypassed for this lab.");
      setTimeout(() => {
        addLog(">> OPERATOR: 'Line is clear.' [CLICK] Connected.");
        setConnState('connected');
        playVoiceClip('/audio/RCMAC.wav');
      }, 800);
      return;
    }

    setCoinBalance(prev => {
      const newState = prev + val;
      addLog(`>> ACTS coin-control signal received: ${pulses} pulse${pulses > 1 ? 's' : ''}.`);
      addLog(`>> Deposited $${val.toFixed(2)}. Total: $${newState.toFixed(2)}`);

      if (newState >= 0.25) {
        setTimeout(() => {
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

  const completeOperatorEncounter = () => {
    setChallenges(p => ({...p, operator: true}));
    setConnState('connected');
    setSocialEngInput("");
    synth.playSuccess();
  };

  const handleOperatorRequest = (request: 'collect' | 'line-test') => {
    if (connState !== 'operator') return;
    if (request === 'collect') {
      addLog(">> YOU: \"Operator, I need to place a collect call to the test desk.\"");
      addLog(">> OPERATOR: 'Collect call — billing reversed. Connecting you.'");
      addLog(">> [SIM] COLLECT CALL CONNECTED — operator-assisted call accepted.");
      completeOperatorEncounter();
      return;
    }
    addLog(">> YOU: \"Operator, could you run a line test on this circuit?\"");
    addLog(">> OPERATOR: 'Testing... the line reads clear of trouble tickets.'");
    addLog(">> [SIM] LINE TEST COMPLETE — flavor only; no free toll call.");
    setSocialEngInput("");
  };

  const handleSocialEngineering = () => {
    if (connState !== 'operator') return;
    const typed = socialEngInput.trim();
    const input = typed.toLowerCase();
    if (!input) return;
    const intent = detectOperatorIntent(typed);

    if (intent === 'opdivert') {
      startOpDivert(typed);
      return;
    }

    if (intent === 'rcmac') {
      if ((gameState.lena151ChallengesCompleted || 0) >= 25 && gameState.phreakingUnlocks?.frameTechIDs) {
        addLog(`>> YOU: "This is Miller from the Frame. COSMOS showing conflict on coin-supervisor bit."`);
        addLog(">> OPERATOR: 'Copy that, Miller. What's the request?'");
        addLog(`>> YOU: "Toggle CoS from 'Public Coin' to '1FR' for loop-back test."`);
        addLog(">> OPERATOR: 'Understood. Switching to Single-party Residence now.'");
        addLog(">> [SIMULATED RCMAC SCRIPT SUCCESS] OPERATOR COIN-DEPOSIT BYPASS");
        addLog(">> Red-box coin control bypassed for operator coin deposits in this lab.");
        onApplyHack('phreakingUnlocks', {
          ...(gameState.phreakingUnlocks || {}),
          rcmacScriptUnlocked: true,
        });
        completeOperatorEncounter();
        return;
      }
      addLog(`>> YOU: "${socialEngInput}"`);
      addLog(">> OPERATOR: 'I don't have any work orders from the Frame. Who is this?'");
      addLog(">> [LOCKED] Need: 25 Lena151 Challenges + Frame Technician IDs");
      setSocialEngInput("");
      return;
    }

    if (intent === 'tsps') {
      if ((gameState.lena151ChallengesCompleted || 0) >= 5 && activeBox === 'blue') {
        addLog(`>> YOU: "Operator 42 in New York. Person-to-person collect call. Verify line is clear?"`);
        addLog(">> OPERATOR: 'One moment... I see an active trace on that trunk.'");
        addLog(`>> YOU: "I'm on a secure tandem. Route through."`);
        addLog(">> OPERATOR: 'Understood. Clearing trace flags now.'");
        addLog(">> [SIMULATED TSPS SCRIPT SUCCESS] WATCHDOG HEAT CLEARED ONCE");
        addLog(">> Trace flags cleared once; no ongoing immunity buff. Script is game fiction.");
        onApplyHack('watchdogHeat', 0);
        onApplyHack('phreakingUnlocks', {
          ...(gameState.phreakingUnlocks || {}),
          tspsScriptUnlocked: true,
        });
        completeOperatorEncounter();
        return;
      }
      addLog(`>> YOU: "${socialEngInput}"`);
      addLog(">> OPERATOR: 'I can't verify that trunk. Are you authorized?'");
      addLog(">> [LOCKED] Need: 5 Lena151 Challenges + Blue Box Active");
      setSocialEngInput("");
      return;
    }

    if (intent === 'collect') {
      handleOperatorRequest('collect');
      return;
    }
    if (intent === 'line-test') {
      handleOperatorRequest('line-test');
      return;
    }
    if (intent === 'emergency') {
      addLog(`>> YOU: "${socialEngInput}"`);
      addLog(">> OPERATOR: 'For an emergency, dial 911 directly — emergency calls are free.'");
      setSocialEngInput("");
      return;
    }
    if (extractOpDivertTargetFromText(typed)) {
      startOpDivert(typed);
      return;
    }
    addLog(`>> YOU: "${socialEngInput}"`);
    addLog(">> OPERATOR: 'Are you having trouble dialing a number? What number are you trying to reach?'");
    setSocialEngInput("");
  };

  const handleBoxSwitch = (box: BoxType) => {
    setActiveBox(box);
  };

  const successFiredRef = useRef(false);
  const successTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (successFiredRef.current) return;
    if (challenges.ani && challenges.longDistance && challenges.operator) {
      successFiredRef.current = true;
      successTimerRef.current = setTimeout(onSuccess, 2000);
    }
  }, [challenges, onSuccess]);
  useEffect(() => () => {
    if (successTimerRef.current) clearTimeout(successTimerRef.current);
  }, []);

  const attentionValue = Math.max(0, Math.min(100, gameState.attention ?? 0));
  const attentionLevel = attentionTier(attentionValue);

  const lastCall = gameState.lore?.lastCall;
  const activeCrossLinkHostId = currentBBS
    ? currentBBSNumber
    : currentPAD && lastCall?.number === currentPAD.number
      ? lastCall.hostId ?? null
      : null;
  const activeCrossLinks = activeCrossLinkHostId
    ? getCrossReferencesForHost(activeCrossLinkHostId)
    : [];

  const readReferences: CrossReference[] = Array.from(
    new Map<string, CrossReference>(
      (gameState.lore?.readDocIds ?? [])
        .flatMap((docId) => getCrossReferences(docId))
        .filter((link) => !!link.targetId)
        .map((link): [string, CrossReference] => [`${link.docId}:${link.targetId}`, link]),
    ).values(),
  ).slice(0, 8);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [log, connState]);

  const isSessionOpen = Boolean((currentBBS && bbsReady) || currentPAD);
  const hasVisualizerSignal =
    visualMode === 'fft'
      ? frequencyBars.some((bar) => bar > 1)
      : lissajousPoints.some((pt) => Math.abs(pt.x) < 0.985 || Math.abs(pt.y) < 0.985);
  const isLineActive = connState !== 'idle';
  const isTrunkReady = connState === 'trunk_ready' || blueBoxStage !== 'idle';

  return (
    <div
      ref={labRef}
      data-testid="phreaking-lab"
      role="dialog"
      aria-modal="true"
      aria-label="Phreaking Lab"
      tabIndex={-1}
      className="fixed inset-0 bg-[#050706]/[0.92] flex items-center justify-center font-mono text-[#E8DFCC] p-2 sm:p-4 focus:outline-none"
      style={{ zIndex: 50 }}
    >
      {/* Workbench: task-lamp pool + static grain + contact shadow (decorative) */}
      <div aria-hidden="true" className="bell-bench pointer-events-none absolute inset-0" />
      <div className="bell-console-shell w-full max-w-[940px] h-[92vh] max-h-[680px] rounded flex flex-col md:flex-row relative overflow-y-auto md:overflow-hidden custom-scrollbar">

        {/* Corner Chassis Machine Screws (Decorative) */}
        <div aria-hidden="true" className="pointer-events-none absolute top-2 left-2 z-30 bell-hardware-screw" />
        <div aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 z-30 bell-hardware-screw" />
        <div aria-hidden="true" className="pointer-events-none absolute top-2 right-2 z-30 bell-hardware-screw" />
        <div aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 z-30 bell-hardware-screw" />

        {/* LEFT: ANALOG PHOSPHOR CRT CONSOLE */}
        <div className={`w-full md:w-1/2 ${isSessionOpen ? 'lg:w-[64%]' : ''} bell-split-transition md:h-full shrink-0 bg-[#0A0D0C] border-b md:border-b-0 md:border-r-2 border-[#2A3530] p-3 md:p-3 flex flex-col font-mono text-xs relative md:overflow-y-auto custom-scrollbar`}>
          {/* Decorative CRT Overlay Layers (always below controls) */}
          <div aria-hidden="true" className="bell-crt-scanlines pointer-events-none absolute inset-0 z-0" />
          <div aria-hidden="true" className="bell-crt-vignette pointer-events-none absolute inset-0 z-0" />

          {/* CRT Status Top Bar */}
          <div className="relative z-10 mb-2 flex items-center justify-between gap-2 border-b border-[#2A3530] pb-1.5 shrink-0">
            <div className="flex items-center gap-2">
              <span
                className={`inline-block h-2 w-2 rounded-full ${
                  isLineActive ? 'bg-[#86F5A0] bell-led-pulse' : 'bg-[#2A3530]'
                }`}
                aria-hidden="true"
              />
              <span className="bell-phosphor-text text-[11px] font-black tracking-[0.2em] uppercase">
                PHREAK_OS_TERMINAL
              </span>
            </div>
            <span className="rounded border border-[#2A3530] bg-[#111714] px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#F2B455] tabular-nums">
              {connState.toUpperCase()}
            </span>
          </div>

          {/* Network Attention Meter */}
          <div className="relative z-10 mb-1.5 shrink-0 rounded border border-[#2A3530] bg-[#111714] px-2.5 py-0.5">
            <div className="flex items-center justify-between gap-2">
              <span className={`text-[11px] font-bold tracking-wider uppercase ${ATTENTION_COLOR[attentionLevel]}`}>
                ATTENTION: {attentionLevel.toUpperCase()}
              </span>
              <span className="text-[11px] font-bold text-[#E8DFCC]/70 tabular-nums">{attentionValue}/100</span>
            </div>
            <div className="bell-led-bargraph mt-1 h-1 w-full overflow-hidden bg-[#0A0D0C] border border-[#2A3530]">
              <div
                className={`bell-led-bargraph-fill h-full transition-[width] duration-150 ${
                  attentionLevel === 'burned'
                    ? 'bg-[#D3553D]'
                    : attentionLevel === 'low'
                      ? 'bg-[#86F5A0]'
                      : 'bg-[#F2B455]'
                }`}
                style={{ width: `${attentionValue}%` }}
              />
            </div>
            <div className="mt-1 text-[10px] leading-snug text-[#E8DFCC]/75">{ATTENTION_COPY[attentionLevel]}</div>
          </div>

          {/* Simulation Ethics Notice */}
          <div
            data-testid="phreaking-ethics-warning"
            className="relative z-10 mb-1.5 max-h-24 shrink-0 overflow-y-auto rounded border border-[#F2B455]/45 bg-[#111714] px-2.5 py-0.5 text-[0.625rem] leading-snug"
          >
            <div className="font-bold uppercase tracking-[0.16em] text-[#F2B455]">
              SIMULATED NETWORK
            </div>
            <div className="text-[#E8DFCC]/80">
              Stylized history: techniques simplified, in-game lines may be fictional. All numbers simulated — never dial them.
            </div>
            <button
              type="button"
              data-testid="phreak-ethics-toggle"
              onClick={() => setShowFullEthics((visible) => !visible)}
              className={`mt-1 text-[0.625rem] font-bold uppercase tracking-wider text-[#F2B455] underline decoration-[#F2B455]/40 underline-offset-2 hover:text-[#E8DFCC] ${FOCUS_RING}`}
            >
              {showFullEthics ? 'Hide full warning' : 'Full warning'}
            </button>
            {showFullEthics && (
              <div data-testid="phreak-ethics-full" className="mt-1 text-[0.625rem] leading-snug text-[#E8DFCC]/85">
                {ETHICS_DISCLAIMER}
              </div>
            )}
          </div>

          {/* Burned Attention Choice */}
          {attentionLevel === 'burned' && !burnedNoticeDismissed && (
            <div className="relative z-10 mb-2.5 rounded border-2 border-[#D3553D] bg-[#1C100E] p-2.5">
              <div className="font-bold tracking-wide text-[#F08672]">BURNED: THE NETWORK KNOWS YOU</div>
              <div className="mt-1 text-[11px] text-[#E8DFCC]/85">
                Government hosts will trap the next call. Routing through a secret NUA sheds 30 attention; hiding the board sheds 15.
              </div>
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => {
                    addLog(">> [BURNED] SECRET NUA ROUTE ARMED - ATTENTION -30");
                    loreEventBus.emit({ type: 'gov:deal', deal: 'secret-nua' });
                    setBurnedNoticeDismissed(true);
                  }}
                  className={`flex-1 rounded border border-[#D3553D] bg-[#D3553D]/20 px-2 py-1 text-xs font-bold text-[#E8DFCC] hover:bg-[#D3553D]/35 ${FOCUS_RING}`}
                >
                  USE SECRET NUA (-30 ATTENTION)
                </button>
                <button
                  onClick={() => {
                    addLog(">> [BURNED] BOARD HIDDEN - ATTENTION HAS NOWHERE TO LAND");
                    loreEventBus.emit({ type: 'gov:deal', deal: 'hide-board' });
                    setBurnedNoticeDismissed(true);
                  }}
                  className={`flex-1 rounded border border-[#2A3530] bg-[#111714] px-2 py-1 text-xs font-bold text-[#E8DFCC] hover:border-[#E8DFCC]/50 ${FOCUS_RING}`}
                >
                  HIDE THE BOARD
                </button>
              </div>
            </div>
          )}

          {currentBBS && bbsReady && bbsLine && (
            <div
              data-testid="bbs-line-transcript"
              aria-live="polite"
              className="relative z-10 mb-2 shrink-0 rounded border border-[#2A3530] bg-[#111714] px-2 py-1 text-[0.625rem] text-[#86F5A0]"
            >
              {`>> [LINE] ${bbsLine}`}
            </div>
          )}

          {/* Recessed Phosphor CRT Viewport */}
          <div className={`bell-crt-bezel bell-session-crt bell-crt-poweron relative z-10 flex-1 ${isSessionOpen ? 'min-h-[240px] md:min-h-[320px]' : 'min-h-[180px] md:min-h-[60px]'} mb-1.5 rounded p-2 flex flex-col overflow-hidden`}>
            <div className="bell-session-scanlines" aria-hidden="true" />
            <div className="bell-session-vignette" aria-hidden="true" />

            {/* Background Audio Visualizer Overlay (only while audio plays) */}
            {hasVisualizerSignal && (
            <div className="bell-session-visualizer" aria-hidden="true">
              {/* Same phosphor-persistence storage scope as the telemetry bay, at tube scale */}
              <PhosphorScope mode={visualMode} bars={frequencyBars} points={lissajousPoints} ambient />
            </div>
            )}

            <Suspense fallback={<LabPanelFallback label="session" />}>
              {currentBBS && bbsReady ? (
                <BbsSession
                  board={currentBBS}
                  boardNumber={currentBBSNumber}
                  gameState={gameState}
                  onApplyHack={onApplyHack}
                  onHangup={closeBbsSession}
                  onCarrierLost={cleanupAudio}
                  monitoredLine={monitoredLineSession}
                />
              ) : currentPAD ? (
                <PadSession
                  pad={currentPAD}
                  gameState={gameState}
                  onApplyHack={onApplyHack}
                  onHangup={closePadSession}
                />
              ) : (
                <div ref={logRef} className="bell-phosphor-text flex-1 overflow-y-auto overflow-x-hidden space-y-1 custom-scrollbar text-xs leading-relaxed">
                  {log.map((l, i) => (
                    <div key={i} className="whitespace-pre-wrap break-words">{l}</div>
                  ))}
                  <div className="pt-0.5">
                    <span className="mr-1 text-[#86F5A0]/70">&gt;</span>
                    <span className="bell-session-cursor" aria-hidden="true" />
                  </div>
                </div>
              )}
            </Suspense>
          </div>

          {/* Analog Line Telemetry & Oscilloscope Bay */}
          <div className="bell-instrument-bay relative z-10 h-[72px] shrink-0 rounded border border-[#2A3530] bg-[#111714] p-1.5 flex items-stretch gap-2">
            {/* Moving-coil line-voltage meter (decorative; value stays in the V DC readout) */}
            <LineVoltageGauge volts={lineVoltage} className="h-[58px] w-16" />
            <div className="min-w-0 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-2 tabular-nums">
                <span
                  className={`font-black ${
                    lineVoltage === 48
                      ? 'text-[#7FB2E5]'
                      : lineVoltage === 10
                        ? 'text-[#F2B455]'
                        : 'text-[#F08672]'
                  }`}
                >
                  {lineVoltage}V DC
                </span>
                <span className="text-[10px] tracking-widest uppercase text-[#E8DFCC]/60">
                  {lineVoltage === 48 ? 'ON-HOOK IDLE' : lineVoltage === 10 ? 'OFF-HOOK LOOP' : '90V RINGING'}
                </span>
              </div>
              <button
                onClick={() => setVisualMode(visualMode === 'fft' ? 'xy' : 'fft')}
                className={`rounded border border-[#2A3530] bg-[#0A0D0C] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#E8DFCC]/80 hover:border-[#86F5A0] hover:text-[#86F5A0] ${FOCUS_RING}`}
              >
                MODE: {visualMode === 'fft' ? 'FFT' : 'XY'}
              </button>
            </div>

            {/* Meter / Oscilloscope Window */}
            <div className="bell-scope-window h-6 rounded border border-[#2A3530] bg-[#0A0D0C] relative overflow-hidden">
              <PhosphorScope mode={visualMode} bars={frequencyBars} points={lissajousPoints} />
            </div>

            {/* Dial Buffer + LED Coin Credit Display */}
            <div className="flex justify-between items-center text-[11px] tabular-nums">
              <span className="text-[#E8DFCC]/80 truncate pr-2">
                <span className="text-[#E8DFCC]/65 mr-1">BUF:</span>
                {dialBuffer || '---'}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[10px] tracking-widest uppercase text-[#E8DFCC]/55">CREDIT</span>
                <div
                  data-ghost={`$${coinBalance.toFixed(2)}`.replace(/\d/g, '8')}
                  className="bell-seg-display rounded border border-[#2A3530] bg-[#0A0D0C] px-2 py-0.5 font-mono text-xs font-black tracking-wider text-[#F08672]"
                >
                  ${coinBalance.toFixed(2)}
                </div>
              </div>
            </div>
            </div>
          </div>

          {/* Operator Intercept Panel (Voice / Social Engineering) */}
          {connState === 'operator' && (
            <div className="bell-intercept-panel relative z-20 mt-1.5 rounded border-2 border-[#F2B455] bg-[#16140D] p-2 shadow-xl">
              <div className="mb-1 flex items-center justify-between border-b border-[#F2B455]/30 pb-0.5 text-[11px] font-black tracking-[0.18em] text-[#F2B455] uppercase">
                <span className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="bell-onair-lamp" />
                  OPERATOR INTERCEPT
                </span>
                <span className="text-[10px] text-[#E8DFCC]/70">VOICE TRUNK</span>
              </div>
              {opDivertStage && (
                <div data-testid="opdivert-panel" className="mb-2 space-y-2">
                  <div className="text-[0.6875rem] leading-snug text-[#E8DFCC]">
                    {opDivertStage === 'destination'
                      ? 'OP-DIVERT: Operator will dial a fictional relay in the destination area. Give a listed BBS, bridge, HVT or jukebox number (800 toll-free lines are already free and not eligible).'
                      : `RELAY: Give a local 555-01XX calling-from number in the ${opDivertTarget?.npa ?? 'destination'} area. The relay will place the listed line as a local call.`}
                  </div>
                  {opDivertTarget && (
                    <div className="text-[0.625rem] leading-snug text-[#F2B455]">
                      DESTINATION: {opDivertTarget.label} ({formatOpDivertNumber(opDivertTarget.key)}) · RELAY: {formatOpDivertNumber(opDivertRelayNumber(opDivertTarget.npa))} · {opDivertTarget.kind}
                    </div>
                  )}
                  <input
                    type="text"
                    data-testid="opdivert-input"
                    value={opDivertInput}
                    onChange={(e) => setOpDivertInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleOpDivertSubmit()}
                    placeholder={opDivertStage === 'destination'
                      ? 'Listed number: BBS / bridge / HVT / jukebox'
                      : `Calling-from number (${opDivertTarget?.npa ?? 'local'}-555-01XX)`}
                    className={`w-full rounded border border-[#F2B455]/70 bg-[#0A0D0C] px-3 py-1 text-xs text-[#F2B455] ${FOCUS_RING}`}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      data-testid="opdivert-submit"
                      onClick={handleOpDivertSubmit}
                      className={`rounded border border-[#F2B455] bg-[#F2B455] py-1 text-[0.6875rem] font-bold text-[#0A0D0C] hover:brightness-110 ${FOCUS_RING}`}
                    >
                      {opDivertStage === 'destination' ? 'ASK OPERATOR FOR RELAY' : 'GIVE CALLING-FROM NUMBER'}
                    </button>
                    <button
                      type="button"
                      data-testid="opdivert-cancel"
                      onClick={cancelOpDivert}
                      className={`rounded border border-[#2A3530] bg-[#111714] py-1 text-[0.6875rem] font-bold text-[#E8DFCC] hover:border-[#F2B455] ${FOCUS_RING}`}
                    >
                      CANCEL OP-DIVERT
                    </button>
                  </div>
                  <div className="text-[0.625rem] leading-snug text-[#E8DFCC]/70">
                    [SIM] Only relay and callback numbers are fictional. The destination must resolve in the normal directory; unknown and toll-free 800 numbers are refused.
                  </div>
                </div>
              )}
              <div className={opDivertStage ? 'hidden' : ''}>
                <input
                  type="text"
                  value={socialEngInput}
                  onChange={(e) => setSocialEngInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSocialEngineering()}
                  placeholder="What do you say to the operator?"
                  className={`w-full rounded border border-[#F2B455]/70 bg-[#0A0D0C] px-3 py-1 text-xs text-[#F2B455] ${FOCUS_RING}`}
                />
                <button
                  onClick={handleSocialEngineering}
                  className={`mt-1 w-full rounded bg-[#F2B455] py-1.5 text-xs font-bold text-[#0A0D0C] hover:brightness-110 ${FOCUS_RING}`}
                >
                  SPEAK TO OPERATOR
                </button>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleOperatorRequest('collect')}
                    className={`rounded border border-[#F2B455]/50 bg-[#111714] py-1 text-[0.6875rem] font-bold text-[#F2B455] hover:bg-[#2A3530] ${FOCUS_RING}`}
                  >
                    REQUEST COLLECT CALL
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOperatorRequest('line-test')}
                    className={`rounded border border-[#F2B455]/50 bg-[#111714] py-1 text-[0.6875rem] font-bold text-[#F2B455] hover:bg-[#2A3530] ${FOCUS_RING}`}
                  >
                    REQUEST LINE TEST
                  </button>
                </div>
                <div className="mt-1.5 text-[0.625rem] leading-snug text-[#E8DFCC]/75">
                  Scripts for the Frame work order (RCMAC) or TSPS verification must be typed above. Scripts are simulated game fiction.
                </div>
                <button
                  type="button"
                  data-testid="opdivert-start"
                  onClick={() => startOpDivert()}
                  className={`mt-1 w-full rounded border border-[#F2B455] bg-[#111714] py-1 text-[0.6875rem] font-bold text-[#F2B455] hover:bg-[#2A3530] ${FOCUS_RING}`}
                >
                  OP-DIVERT TO A LISTED NUMBER
                </button>
                <div className="mt-1 text-[0.625rem] leading-snug text-[#E8DFCC]/65">
                  Keyword capture: try &quot;collect call&quot;, &quot;line test&quot;, &quot;RCMAC / recent change&quot;, &quot;TSPS verify bypass&quot;, or &quot;op-divert to 201-957-1976&quot;.
                </div>
              </div>
            </div>
          )}

          {/* Challenge Checklist */}
          <div className="relative z-10 mt-1.5 border-t border-[#2A3530] pt-1.5 shrink-0 space-y-1 text-[11px] leading-tight">
            <div className="text-[10px] font-bold leading-tight tracking-[0.2em] text-[#E8DFCC]/65 uppercase">FIELD OBJECTIVES</div>
            <div
              className={`bell-challenge-item text-xs ${challenges.ani ? 'text-[#86F5A0] line-through' : 'text-[#E8DFCC]/80'}`}
              data-state={challenges.ani ? 'complete' : 'incomplete'}
            >
              <span className="tabular-nums text-[#E8DFCC]/65">01</span> ID THE LINE (ANAC 958 — varies by area)
            </div>
            <div
              className={`bell-challenge-item text-xs ${challenges.operator ? 'text-[#86F5A0] line-through' : 'text-[#E8DFCC]/80'}`}
              data-state={challenges.operator ? 'complete' : 'incomplete'}
            >
              <span className="tabular-nums text-[#E8DFCC]/65">02</span> WORK THE OPERATOR (SIMULATED)
            </div>
            <div
              className={`bell-challenge-item text-xs ${challenges.longDistance ? 'text-[#86F5A0] line-through' : 'text-[#E8DFCC]/80'}`}
              data-state={challenges.longDistance ? 'complete' : 'incomplete'}
            >
              <span className="tabular-nums text-[#E8DFCC]/65">03</span> ROUTE A LONG-DISTANCE LINE (BLUE BOX)
            </div>
          </div>

          {/* Cross-Links */}
          {activeCrossLinkHostId && (
            <div
              data-testid="phreaking-cross-links"
              className="relative z-10 mt-3 shrink-0 border-t border-[#2A3530] pt-2.5"
            >
              <div className="mb-1 text-[10px] font-bold tracking-[0.18em] text-[#86F5A0] uppercase">
                LINKED RECORDS
              </div>
              <div className="mb-2 text-[0.625rem] text-[#E8DFCC]/60">
                {currentBBS
                  ? `${currentBBS.name} · ${currentBBSNumber}`
                  : X25_HOST_LABELS.get(activeCrossLinkHostId) ?? activeCrossLinkHostId}
              </div>
              {activeCrossLinks.length === 0 ? (
                <div className="text-xs italic text-[#E8DFCC]/55">
                  No archive references for this host.
                </div>
              ) : (
                <div className="space-y-1.5">
                  {activeCrossLinks.slice(0, 4).map((link) => (
                    <div key={link.id} className="rounded border border-[#2A3530] bg-[#111714] px-2 py-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-[#E8DFCC]">
                          {ARCHIVE_TITLES.get(link.docId) ?? link.docId}
                        </span>
                        <span className={`shrink-0 rounded border px-1 text-[0.5625rem] font-bold ${CROSS_LINK_BADGE[link.status]}`}>
                          {CROSS_LINK_LABEL[link.status]}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[0.5625rem] text-[#E8DFCC]/60">
                        {link.label} — {link.note}
                      </div>
                      {link.status === 'fictional' && (
                        <div className="mt-0.5 text-[0.5625rem] text-[#F2B455]">
                          SIMULATED — never dial. Not a live line.
                        </div>
                      )}
                      {link.status === 'unavailable' && (
                        <div className="mt-0.5 text-[0.5625rem] text-[#E8DFCC]/55">
                          Not in this build. No carrier exists yet.
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT: BELL FIELD-SERVICE HARDWARE CHASSIS */}
        <div className={`bell-chassis-right bell-split-transition w-full md:w-1/2 ${isSessionOpen ? 'lg:w-[36%]' : ''} md:h-full md:min-h-0 flex flex-col relative p-4 sm:p-5 overflow-y-auto md:overflow-hidden custom-scrollbar`}>
          {/* Top Console Engraved Header Rail */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#2A3530] pb-2.5 shrink-0">
            <div>
              <div className="whitespace-nowrap text-[9px] font-black tracking-[0.16em] text-[#E8DFCC]/60 uppercase">
                BELL SYSTEM // FIELD TEST SET 2600-B
              </div>
              <div className="text-[11px] font-bold text-[#E8DFCC]/90">
                ANALOG TRUNK &amp; SIGNALING BENCH
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowDirectory(s => !s)}
                className={`rounded border border-[#2A3530] bg-[#0A0D0C] px-2.5 py-1 text-[11px] font-bold tracking-wider text-[#86F5A0] hover:border-[#86F5A0] ${FOCUS_RING}`}
              >
                {showDirectory ? 'HIDE LOG' : `INTEL LOG (${discoveredBBS.length + discoveredNUAs.length})`}
              </button>
              <button
                onClick={closeLab}
                aria-label="Close Phreaking Lab"
                className={`rounded border border-[#2A3530] bg-[#0A0D0C] px-2.5 py-1 text-xs font-bold text-[#E8DFCC] hover:border-[#F08672] hover:text-[#F08672] ${FOCUS_RING}`}
              >
                X
              </button>
            </div>
          </div>

          {/* Recon & Discovery Log Overlay */}
          {showDirectory && (
            <div className="absolute inset-3 top-14 z-40 bg-[#0A0D0C] border-2 border-[#86F5A0]/60 rounded p-4 text-xs text-[#E8DFCC] overflow-y-auto space-y-4 shadow-2xl custom-scrollbar">
              <div className="flex justify-between items-center border-b border-[#2A3530] pb-2">
                <span className="font-black tracking-[0.2em] text-[#86F5A0] uppercase">RECON &amp; DISCOVERY LOG</span>
                <button
                  onClick={() => setShowDirectory(false)}
                  className={`rounded border border-[#2A3530] px-2 py-0.5 text-[11px] text-[#E8DFCC] hover:border-[#86F5A0] ${FOCUS_RING}`}
                >
                  [CLOSE]
                </button>
              </div>

              <div>
                <div className="mb-1 font-bold tracking-wider text-[#F2B455] uppercase text-[11px]">HOW TO UNCOVER NUMBERS</div>
                <div className="space-y-0.5 text-xs text-[#E8DFCC]/75">
                  <div>• Solve <span className="text-[#86F5A0]">Lena151 Archives</span> to unlock telco intel, tech IDs &amp; hidden numbers.</div>
                  <div>• Use the <span className="text-[#E8DFCC] font-bold">Wardialer</span> tool to sweep area codes for modems.</div>
                  <div>• Public service codes: <span className="text-[#E8DFCC]">0</span> (Operator — free on dial-tone-first phones), <span className="text-[#E8DFCC]">958</span> (ANAC line-ID test; varies by area).</div>
                </div>
              </div>

              <div>
                <div className="mb-1 font-bold tracking-wider text-[#86F5A0] uppercase text-[11px]">
                  LENA151 PROGRESS ({gameState.lena151ChallengesCompleted || 0} / 40)
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  <div className={`p-1.5 rounded border ${gameState.phreakingUnlocks?.frameTechIDs ? 'border-[#86F5A0]/50 bg-[#111714] text-[#86F5A0]' : 'border-[#2A3530] text-[#E8DFCC]/65'}`}>
                    {gameState.phreakingUnlocks?.frameTechIDs ? '✓' : '○'} Frame Tech IDs
                  </div>
                  <div className={`p-1.5 rounded border ${gameState.phreakingUnlocks?.rcmacScriptUnlocked ? 'border-[#86F5A0]/50 bg-[#111714] text-[#86F5A0]' : 'border-[#2A3530] text-[#E8DFCC]/65'}`}>
                    {gameState.phreakingUnlocks?.rcmacScriptUnlocked ? '✓' : '○'} RCMAC Bypass
                  </div>
                  <div className={`p-1.5 rounded border ${gameState.phreakingUnlocks?.capnCrunchUnlocked ? 'border-[#86F5A0]/50 bg-[#111714] text-[#86F5A0]' : 'border-[#2A3530] text-[#E8DFCC]/65'}`}>
                    {gameState.phreakingUnlocks?.capnCrunchUnlocked ? '✓' : '○'} Cap&apos;n Crunch 2600
                  </div>
                  <div className={`p-1.5 rounded border ${gameState.phreakingUnlocks?.zeroDay2112 ? 'border-[#86F5A0]/50 bg-[#111714] text-[#86F5A0]' : 'border-[#2A3530] text-[#E8DFCC]/65'}`}>
                    {gameState.phreakingUnlocks?.zeroDay2112 ? '✓' : '○'} Conference 2112 (fictional)
                  </div>
                  <div className={`p-1.5 rounded border ${gameState.phreakingUnlocks?.tspsScriptUnlocked ? 'border-[#86F5A0]/50 bg-[#111714] text-[#86F5A0]' : 'border-[#2A3530] text-[#E8DFCC]/65'}`}>
                    {gameState.phreakingUnlocks?.tspsScriptUnlocked ? '✓' : '○'} TSPS Verify (fictional; one-time clear)
                  </div>
                  <div className={`p-1.5 rounded border ${gameState.phreakingUnlocks?.matrixHardlineUsed ? 'border-[#86F5A0]/50 bg-[#111714] text-[#86F5A0]' : 'border-[#2A3530] text-[#E8DFCC]/65'}`}>
                    {gameState.phreakingUnlocks?.matrixHardlineUsed ? '✓' : '○'} Hardline 313 (fictional)
                  </div>
                  <div className={`p-1.5 rounded border ${gameState.phreakingUnlocks?.opDivertUsed ? 'border-[#86F5A0]/50 bg-[#111714] text-[#86F5A0]' : 'border-[#2A3530] text-[#E8DFCC]/65'}`}>
                    {gameState.phreakingUnlocks?.opDivertUsed ? '✓' : '○'} Op-Divert Used
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1 font-bold tracking-wider text-[#86F5A0] uppercase text-[11px]">DISCOVERED BBS &amp; X.25 NODES</div>
                {discoveredBBS.length === 0 && discoveredNUAs.length === 0 ? (
                  <div className="rounded border border-[#2A3530] p-2 text-xs italic text-[#E8DFCC]/55">
                    No nodes logged yet. Run the Wardialer or crack Lena151 Archives to uncover numbers.
                  </div>
                ) : (
                  <div className="space-y-1">
                    {discoveredBBS.map((num) => {
                      const bbs = BBS_DIRECTORY[num];
                      return (
                        <div key={num} className="flex items-center justify-between rounded border border-[#2A3530] bg-[#111714] px-2 py-1">
                          <div>
                            <span className="font-bold text-[#86F5A0] tabular-nums">{num}</span>
                            <span className="ml-2 text-[#E8DFCC]/75">{bbs?.name || 'Unknown BBS'}</span>
                          </div>
                          <button
                            onClick={() => {
                              setDialBuffer(num);
                              setShowDirectory(false);
                              addLog(`>> Loaded discovered number: ${num}`);
                            }}
                            className={`rounded border border-[#86F5A0]/60 bg-[#0A0D0C] px-2 py-0.5 text-xs font-bold text-[#86F5A0] hover:bg-[#86F5A0]/15 ${FOCUS_RING}`}
                          >
                            LOAD
                          </button>
                        </div>
                      );
                    })}
                    {discoveredNUAs.map((num) => {
                      const pad = X25_DIRECTORY[num];
                      return (
                        <div key={num} className="flex items-center justify-between rounded border border-[#2D6DA6]/60 bg-[#111714] px-2 py-1">
                          <div>
                            <span className="font-bold text-[#F2B455] tabular-nums">{num}</span>
                            <span className="ml-2 text-[#E8DFCC]/75">{pad?.name || 'X.25 PAD'}</span>
                          </div>
                          <button
                            onClick={() => {
                              setDialBuffer(num);
                              setShowDirectory(false);
                              addLog(`>> Loaded X.25 PAD: ${num}`);
                            }}
                            className={`rounded border border-[#F2B455]/60 bg-[#0A0D0C] px-2 py-0.5 text-xs font-bold text-[#F2B455] hover:bg-[#F2B455]/15 ${FOCUS_RING}`}
                          >
                            LOAD
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div data-testid="phreaking-intel-files">
                <div className="mb-1 font-bold tracking-wider text-[#F2B455] uppercase text-[11px]">
                  INTEL FILES ({(gameState.intel || []).length})
                </div>
                {(gameState.intel || []).length === 0 ? (
                  <div className="rounded border border-[#2A3530] p-2 text-xs italic text-[#E8DFCC]/55">
                    No intel files recovered yet. Story beats, board rewards and government disclosures file themselves here.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {(gameState.intel || []).map((id) => {
                      const file = intelFileFor(id);
                      return (
                        <div key={id} className="rounded border border-[#2A3530] bg-[#111714] px-2 py-1.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-xs font-bold text-[#F2B455]">{file.title}</span>
                            <span className="text-[0.5625rem] uppercase text-[#E8DFCC]/55">{file.source}</span>
                          </div>
                          <div className="mt-1 space-y-1 text-[0.6875rem] leading-snug text-[#E8DFCC]/85">
                            {file.body.map((line, index) => (
                              <p key={index} className="whitespace-pre-wrap break-words">{line}</p>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {readReferences.length > 0 && (
                <div data-testid="phreaking-read-references">
                  <div className="mb-1 font-bold tracking-wider text-[#F2B455] uppercase text-[11px]">
                    REFERENCES IN DOCUMENTS YOU HAVE READ
                  </div>
                  <div className="mb-1 text-xs text-[#E8DFCC]/60">
                    Knowledge, not dialling instructions. Fictional and unavailable targets stay marked.
                  </div>
                  <div className="space-y-1">
                    {readReferences.map((link) => (
                      <div key={`${link.docId}:${link.targetId}`} className="rounded border border-[#2A3530] bg-[#111714] px-2 py-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs text-[#E8DFCC]">
                            {ARCHIVE_TITLES.get(link.docId) ?? link.docId}
                            <span className="text-[#E8DFCC]/65"> -&gt; </span>
                            <span className="text-[#86F5A0]">{link.label}</span>
                          </span>
                          <span className={`shrink-0 rounded border px-1 text-[0.5625rem] font-bold ${CROSS_LINK_BADGE[link.status]}`}>
                            {CROSS_LINK_LABEL[link.status]}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[0.5625rem] text-[#E8DFCC]/55">{link.note}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tool Selector Rail — Physical Hardware Switches (bell-selector-key) */}
          <div className="bell-switch-rail mb-4 flex flex-wrap justify-center gap-1.5 rounded border border-[#2A3530] bg-[#0A0D0C] p-1.5 shrink-0">
            {(['beige', 'silver', 'blue', 'red'] as BoxType[]).map(b => (
              <button
                key={b}
                onClick={() => handleBoxSwitch(b)}
                data-active={activeBox === b}
                data-box={b}
                className={`bell-selector-key whitespace-nowrap rounded border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${FOCUS_RING}`}
              >
                <span className="block">{b} Box</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                if (!wardialerOpen) setAnalyzerOpen(false);
                setWardialerOpen((open) => !open);
              }}
              aria-expanded={wardialerOpen}
              aria-controls="wardialer-panel"
              data-active={wardialerOpen}
              data-variant="wardialer"
              className={`bell-selector-key whitespace-nowrap rounded border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${FOCUS_RING}`}
            >
              <span className="block">WARDIALER</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (!analyzerOpen) setWardialerOpen(false);
                setAnalyzerOpen((open) => !open);
              }}
              aria-expanded={analyzerOpen}
              aria-controls="line-analyzer"
              data-active={analyzerOpen}
              data-variant="analyzer"
              className={`bell-selector-key whitespace-nowrap rounded border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${FOCUS_RING}`}
            >
              <span className="block">LINE ANALYZER</span>
            </button>
          </div>

          {/* Stable hardware region: auxiliary tool modules overlay it at md+
              so opening WARDIALER/LINE ANALYZER cannot shift the tool rail or box. */}
          <div className="relative flex-1 min-h-0">
          {/* PHYSICAL HARDWARE ENCLOSURE */}
          <div className="flex-1 flex items-start justify-center py-2 md:absolute md:inset-0 md:overflow-y-auto">

            {/* 1. BEIGE BOX — Western Electric Lineman Butt-Set */}
            {activeBox === 'beige' && (
              <div
                data-testid="beige-box"
                className="bell-box-beige bell-box-setdown group relative w-56 rounded-2xl border p-4 bell-panel-raised"
              >
                {/* Hardware Screws */}
                <div className="bell-hardware-screw absolute -top-1.5 -left-1.5" aria-hidden="true" />
                <div className="bell-hardware-screw absolute -top-1.5 -right-1.5" aria-hidden="true" />
                <div className="bell-hardware-screw absolute -bottom-1.5 -left-1.5" aria-hidden="true" />
                <div className="bell-hardware-screw absolute -bottom-1.5 -right-1.5" aria-hidden="true" />
                {/* Silkscreen Legend */}
                <div className="bell-box-legend">VOLUME</div>

                {/* Coiled Handset Cord & Alligator Lead Boot (SVG) */}
                <svg
                  aria-hidden="true"
                  className="bell-coiled-cord pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 h-10 w-24 origin-bottom group-hover:scale-y-110 group-hover:translate-y-[-2px]"
                  viewBox="0 0 96 40"
                >
                  <path
                    d="M48 40 C48 30, 34 28, 34 21 C34 14, 58 14, 58 20 C58 25, 36 25, 36 16 C36 9, 54 8, 48 2"
                    fill="none"
                    stroke="#7A705E"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  {/* cord sheen */}
                  <path
                    d="M48 40 C48 30, 34 28, 34 21 C34 14, 58 14, 58 20 C58 25, 36 25, 36 16 C36 9, 54 8, 48 2"
                    fill="none"
                    stroke="#CFC3AA"
                    strokeOpacity="0.45"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    transform="translate(-1 -1)"
                  />
                  {/* brushed-steel alligator clip boot cap */}
                  <defs>
                    <linearGradient id="bell-boot-steel" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#E3E7E8" />
                      <stop offset="0.45" stopColor="#9AA3AC" />
                      <stop offset="0.55" stopColor="#6A726D" />
                      <stop offset="1" stopColor="#B8BFC2" />
                    </linearGradient>
                  </defs>
                  <rect x="38" y="33" width="20" height="7" rx="2" fill="#2A3530" />
                  <rect x="38" y="33" width="20" height="4" rx="2" fill="url(#bell-boot-steel)" stroke="#2A3530" strokeWidth="0.6" />
                  <line x1="42" y1="33.8" x2="42" y2="36.4" stroke="#fff" strokeOpacity="0.35" strokeWidth="0.5" />
                  <line x1="46" y1="33.8" x2="46" y2="36.4" stroke="#fff" strokeOpacity="0.35" strokeWidth="0.5" />
                  <line x1="50" y1="33.8" x2="50" y2="36.4" stroke="#fff" strokeOpacity="0.35" strokeWidth="0.5" />
                  <line x1="54" y1="33.8" x2="54" y2="36.4" stroke="#fff" strokeOpacity="0.35" strokeWidth="0.5" />
                </svg>

                <div className="mb-3 flex items-center justify-between border-b border-[#B6AA92] pb-1.5 text-[9px] font-black tracking-[0.18em] text-[#3A352A] uppercase">
                  <span>WE-TEST // LINEMAN</span>
                  <span className="flex items-center gap-1">
                    <span className={`inline-block h-2 w-2 rounded-full border border-[#3A352A]/40 ${isLineActive ? 'bg-[#D3553D] bell-led-pulse' : 'bg-[#8F846E]'}`} />
                    {isLineActive ? 'OFF-HK' : 'IDLE'}
                  </span>
                </div>

                {/* Recessed Keypad Well */}
                <div className="mb-4 rounded-lg border border-[#A5987E] bg-[#1A201D] p-2.5 bell-panel-recessed">
                  <div className="grid grid-cols-3 gap-2">
                    {['1','2','3','4','5','6','7','8','9','*','0','#'].map(k => (
                      <button
                        key={k}
                        onClick={() => handleKeypad(k)}
                        className={`bell-keycap-ivory h-10 rounded-full text-sm font-black ${FOCUS_RING}`}
                      >
                        {k}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleHookSwitch}
                  className={`w-full rounded border py-2 text-xs font-black tracking-[0.18em] uppercase shadow-[0_3px_0_#0A0D0C] active:translate-y-[2px] active:shadow-[0_1px_0_#0A0D0C] ${FOCUS_RING} ${
                    connState === 'idle'
                      ? 'border-[#5AC674] bg-[#1F4A2C] text-[#86F5A0] hover:bg-[#275C37]'
                      : 'border-[#E8DFCC]/30 bg-[#D3553D] text-[#0A0D0C] hover:brightness-110'
                  }`}
                >
                  {connState === 'idle' ? 'DIAL' : 'HANG UP'}
                </button>
              </div>
            )}

            {/* 2. SILVER BOX — AUTOVON 16-Key Metal Chassis */}
            {activeBox === 'silver' && (
              <div className="bell-box-silver bell-box-setdown relative w-64 rounded border-2 p-4">
                {/* Hardware Screws */}
                <div className="bell-hardware-screw absolute -top-1.5 -left-1.5" aria-hidden="true" />
                <div className="bell-hardware-screw absolute -top-1.5 -right-1.5" aria-hidden="true" />
                <div className="bell-hardware-screw absolute -bottom-1.5 -left-1.5" aria-hidden="true" />
                <div className="bell-hardware-screw absolute -bottom-1.5 -right-1.5" aria-hidden="true" />
                {/* Silkscreen Legend */}
                <div className="bell-box-legend">TONE</div>

                <div className="mb-2.5 flex items-center justify-between border-b border-[#6C7570] pb-1.5">
                  <span className="bell-engraved whitespace-nowrap text-[9.5px] font-black tracking-[0.11em] text-[#111714] uppercase">
                    SILVER BOX — AUTOVON DTMF
                  </span>
                  <span className={`inline-block h-2 w-2 rounded-full border border-[#111714]/40 ${isLineActive ? 'bg-[#86F5A0] bell-led-pulse' : 'bg-[#464D49]'}`} />
                </div>

                {/* Recessed Steel Keypad Bezel */}
                <div className="mb-3 rounded border border-[#5A625E] bg-[#0A0D0C] p-2.5 shadow-[inset_0_2px_8px_rgba(0,0,0,0.85)]">
                  <div className="grid grid-cols-4 gap-2">
                    {['1','2','3','A','4','5','6','B','7','8','9','C','*','0','#','D'].map(k => (
                      <button
                        key={k}
                        onClick={() => handleKeypad(k)}
                        className={`h-9 rounded text-xs font-black ${FOCUS_RING} ${
                          ['A','B','C','D'].includes(k)
                            ? 'bell-keycap-autovon'
                            : 'bell-keycap-dark text-[#E8DFCC]'
                        }`}
                      >
                        {k}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Engraved Aluminum Legend Plate */}
                <div className="bell-engraved-plate relative mb-3 rounded border border-[#6C7570] bg-[#D7DDD9]/75 px-3 py-2 text-[0.625rem] leading-snug text-[#111714]">
                  <span className="bell-rivet left-1 top-1" aria-hidden="true" />
                  <span className="bell-rivet right-1 top-1" aria-hidden="true" />
                  <span className="bell-rivet left-1 bottom-1" aria-hidden="true" />
                  <span className="bell-rivet right-1 bottom-1" aria-hidden="true" />
                  <div className="bell-engraved font-black uppercase tracking-wider">A-D PRECEDENCE TONES (1633 Hz)</div>
                  <div className="flex justify-between"><span>A Flash Override</span><span>B Flash</span></div>
                  <div className="flex justify-between"><span>C Immediate</span><span>D Priority</span></div>
                </div>

                <button
                  onClick={handleHookSwitch}
                  className={`w-full rounded border py-2 text-xs font-black tracking-[0.18em] uppercase shadow-[0_3px_0_#0A0D0C] active:translate-y-[2px] active:shadow-[0_1px_0_#0A0D0C] ${FOCUS_RING} ${
                    connState === 'idle'
                      ? 'border-[#86F5A0]/50 bg-[#1B3A24] text-[#86F5A0] hover:bg-[#234B2F]'
                      : 'border-[#E8DFCC]/30 bg-[#D3553D] text-[#0A0D0C] hover:brightness-110'
                  }`}
                >
                  TOGGLE LINE
                </button>
              </div>
            )}

            {/* 3. BLUE BOX — Cobalt 2600 Hz MF Trunk Signaler */}
            {activeBox === 'blue' && (
              <div className="bell-box-blue bell-box-setdown relative w-64 rounded-lg p-3.5">
                {/* Hand-made unit: embossed label-maker tape (CSS content, decorative) */}
                <span aria-hidden="true" className="bell-dymo pointer-events-none absolute -top-2 left-5 z-10" data-label="2600 Hz // MF" />
                {/* Hardware Screws */}
                <div className="bell-hardware-screw absolute -top-1.5 -left-1.5" aria-hidden="true" />
                <div className="bell-hardware-screw absolute -top-1.5 -right-1.5" aria-hidden="true" />
                <div className="bell-hardware-screw absolute -bottom-1.5 -left-1.5" aria-hidden="true" />
                <div className="bell-hardware-screw absolute -bottom-1.5 -right-1.5" aria-hidden="true" />
                {/* Silkscreen Legend */}
                <div className="bell-box-legend">FREQ</div>

                {/* Acoustic Coupler Speaker Grille + 2600 Hz Carrier LED */}
                <div className="mb-2 flex items-center justify-between gap-2 rounded border border-[#143554] bg-[#143657] px-2.5 py-1">
                  <div className="bell-speaker-backing rounded-sm p-0.5" aria-hidden="true">
                    <div className="bell-speaker-grille h-3 w-20 rounded-sm opacity-80" />
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-black tracking-[0.16em] text-[#E8DFCC]">
                    <span
                      className={`inline-block h-2 w-2 rounded-full ${
                        isTrunkReady ? 'bg-[#86F5A0] bell-led-pulse' : 'bg-[#0A0D0C] border border-[#2A3530]'
                      }`}
                    />
                    2600HZ
                  </div>
                </div>

                {/* Recessed MF Key Well */}
                <div className="mb-3 rounded border border-[#143554] bg-[#0A0D0C]/35 p-2 shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)]">
                  <div className="grid grid-cols-3 gap-2">
                    {['1','2','3','4','5','6','7','8','9','KP','0','ST'].map(k => (
                      <button
                        key={k}
                        onClick={() => handleKeypad(k)}
                        className={`bell-keycap-ivory h-10 rounded-full text-xs font-black ${FOCUS_RING}`}
                      >
                        {k}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => handleKeypad('2600')}
                  className={`bell-plunger-cap w-full rounded-[999px] py-2 text-xs font-black tracking-[0.15em] text-[#0A0D0C] hover:brightness-110 mb-2 ${FOCUS_RING}`}
                >
                  2600 Hz BREAK / RESET
                </button>

                <div className="space-y-0.5 rounded border border-[#143554] bg-[#0A0D0C]/45 p-1.5 text-center text-[9.5px] leading-snug text-[#E8DFCC]/85">
                  <div className="font-bold text-[#E8DFCC]">2600 break + wink -&gt; KP -&gt; NPA-NXX-XXXX -&gt; ST</div>
                  <div className="text-[#E8DFCC]/70">Inward: KP 121 ST (or KP + NPA + 121 + ST)</div>
                  <div className="text-[#F2B455] tabular-nums">
                    Sim override: KP 555 {String(gameState.level || 1).padStart(2, '0')} ST
                  </div>
                </div>
              </div>
            )}

            {/* 4. RED BOX — ACTS Coin-Control Payphone Coupler */}
            {activeBox === 'red' && (
              <div className="bell-box-red bell-box-setdown relative w-60 rounded-lg border-2 p-4 flex flex-col gap-3">
                {/* Hardware Screws */}
                <div className="bell-hardware-screw absolute -top-1.5 -left-1.5" aria-hidden="true" />
                <div className="bell-hardware-screw absolute -top-1.5 -right-1.5" aria-hidden="true" />
                <div className="bell-hardware-screw absolute -bottom-1.5 -left-1.5" aria-hidden="true" />
                <div className="bell-hardware-screw absolute -bottom-1.5 -right-1.5" aria-hidden="true" />
                {/* Silkscreen Legend */}
                <div className="bell-box-legend">COIN</div>

                {/* Chrome Coin Slot Escutcheon + Speaker Grille */}
                <div className="flex items-center justify-between rounded border border-[#5B1D12] bg-[#111714] px-2.5 py-1.5">
                  <div className="relative flex items-center gap-1.5">
                    <span className="bell-chrome-bezel inline-block h-5 w-2.5 rounded-sm" aria-hidden="true" />
                    {/* One-shot coin drop into the slot, replayed per deposit (decorative) */}
                    {pendingCents > 0 && (
                      <span key={pendingCents} className="bell-coin-drop pointer-events-none absolute left-[-3px] top-[-10px]" aria-hidden="true" />
                    )}
                    <span className="text-[9px] font-black tracking-[0.16em] text-[#E8DFCC]/80">COIN SLOT</span>
                  </div>
                  <div className="bell-speaker-grille h-3.5 w-14 rounded-sm opacity-80" aria-hidden="true" />
                </div>

                {/* Recessed Digital Credit Readout */}
                <div className="rounded border-2 border-[#2A3530] bg-[#0A0D0C] p-2 text-center shadow-[inset_0_2px_6px_rgba(0,0,0,0.9)]">
                  <div className="text-[9px] font-bold tracking-[0.2em] text-[#E8DFCC]/55 uppercase">
                    PAYPHONE EMULATOR // ACTS
                  </div>
                  <div className="bell-vfd mt-0.5 text-sm font-black tracking-wider text-[#F2B455] tabular-nums">
                    {pendingCents > 0 ? `${pendingCents}¢ / 25¢ DEPOSITED` : 'DEPOSIT 25¢'}
                  </div>
                </div>

                {/* Brushed Nickel Coin Trigger Discs */}
                <div className="flex items-center justify-around py-1">
                  <button
                    onClick={() => handleRedBoxCoin('nickel')}
                    className={`bell-coin-disc h-12 w-12 rounded-full text-xs font-black flex items-center justify-center ${FOCUS_RING}`}
                  >
                    5¢
                  </button>
                  <button
                    onClick={() => handleRedBoxCoin('dime')}
                    className={`bell-coin-disc h-10 w-10 rounded-full text-xs font-black flex items-center justify-center ${FOCUS_RING}`}
                  >
                    10¢
                  </button>
                  <button
                    onClick={() => handleRedBoxCoin('quarter')}
                    className={`bell-coin-disc h-14 w-14 rounded-full text-xs font-black flex items-center justify-center ${FOCUS_RING}`}
                  >
                    25¢
                  </button>
                </div>

                <div className="rounded border border-[#5B1D12] bg-[#0A0D0C]/45 p-2 text-center text-[10px] leading-snug text-[#E8DFCC]/85">
                  <div>1700 + 2200 Hz ACTS pulses (quarter 33 ms; nickel/dime 66 ms).</div>
                  <div className="mt-1 text-[9px] text-[#E8DFCC]/65">
                    SIMULATION TARIFF: 25¢ flat local call models a mid-1980s single-slot ACTS coin phone.
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Auxiliary Rack Module: Wardialer */}
          {wardialerOpen && (
            <div className="custom-scrollbar md:absolute md:inset-0 md:z-30 md:overflow-y-auto md:rounded md:border md:border-[#2A3530] md:bg-[#0E1411] md:p-2">
            <div
              id="wardialer-panel"
              data-testid="wardialer-panel"
              className="bell-rack-module relative mt-3 w-full rounded border-2 border-[#2A3530] bg-[#111714] p-3 font-mono text-xs text-[#E8DFCC] shadow-xl"
            >
              <div className="mb-2 flex items-center justify-between border-b border-[#2A3530] pb-1.5">
                <div className="flex items-center gap-2">
                  <span className={`inline-block h-2 w-2 rounded-full ${wardialerActive ? 'bg-[#D3553D] bell-led-pulse' : 'bg-[#2A3530]'}`} />
                  <span className="font-black uppercase tracking-[0.18em] text-[#F08672]">WARDIALER — AUXILIARY SWEEPER</span>
                </div>
                <button
                  type="button"
                  onClick={() => setWardialerOpen(false)}
                  className={`text-[11px] uppercase text-[#E8DFCC]/70 hover:text-[#E8DFCC] ${FOCUS_RING}`}
                >
                  [CLOSE]
                </button>
              </div>
              <div className="mb-2 text-[0.625rem] leading-snug text-[#E8DFCC]/70">
                Separate tool from the Silver Box (16-key AUTOVON DTMF). Sweeps area codes for discoverable boards and X.25 modem pools.
              </div>
              <input
                type="text"
                value={wardialerPrefix}
                onChange={(e) => setWardialerPrefix(e.target.value.replace(/\D/g, '').slice(0, 3))}
                placeholder="Area Code (e.g., 516)"
                disabled={wardialerActive}
                maxLength={3}
                className={`mb-2 w-full rounded border border-[#2A3530] bg-[#0A0D0C] px-2.5 py-1.5 font-mono text-xs text-[#86F5A0] disabled:opacity-50 tabular-nums ${FOCUS_RING}`}
              />
              <div className="mb-2 text-center text-[11px] leading-snug text-[#E8DFCC]/60 tabular-nums">
                Try: {discoverableAreaCodes().join(', ')}
              </div>
              {wardialerActive ? (
                <>
                  <div className="relative mb-2 overflow-hidden rounded border border-[#2A3530] bg-[#0A0D0C] p-2">
                    <div className="bell-wardialer-sweep" aria-hidden="true" />
                    <div className="bell-vfd bell-vfd-green relative mb-1 font-mono text-xs text-[#86F5A0] tabular-nums">
                      Scanning: {wardialerCurrent}
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-sm border border-[#2A3530] bg-[#111714]">
                      <div
                        className="h-full bg-[#D3553D] transition-[width] duration-75"
                        style={{ width: `${wardialerProgress}%` }}
                      />
                    </div>
                    <div className="mt-1 text-xs text-[#E8DFCC]/75 tabular-nums">
                      {wardialerProgress}% · Found: {wardialerFound.length}
                    </div>
                  </div>
                  <button
                    onClick={stopWardialer}
                    className={`w-full rounded border border-[#E8DFCC]/30 bg-[#D3553D] py-2 text-xs font-bold text-[#0A0D0C] hover:brightness-110 ${FOCUS_RING}`}
                  >
                    STOP SCAN
                  </button>
                </>
              ) : (
                <button
                  onClick={() => startWardialer(wardialerPrefix)}
                  disabled={wardialerPrefix.length !== 3}
                  className={`w-full rounded border border-[#D3553D]/60 bg-[#D3553D]/25 py-2 text-xs font-bold text-[#E8DFCC] hover:bg-[#D3553D]/40 disabled:cursor-not-allowed disabled:opacity-45 ${FOCUS_RING}`}
                >
                  START SCAN
                </button>
              )}
            </div>
            </div>
          )}

          {/* Auxiliary Rack Module: Line Analyzer */}
          {analyzerOpen && (
            <div className="custom-scrollbar md:absolute md:inset-0 md:z-30 md:overflow-y-auto md:rounded md:border md:border-[#2A3530] md:bg-[#0E1411] md:p-2">
            <Suspense fallback={<LabPanelFallback label="line analyzer" />}>
              <LineAnalyzer
                onIdentify={(lineType, correct) =>
                  loreEventBus.emit({ type: 'phreak:line-identified', lineType, correct })
                }
                onClose={() => setAnalyzerOpen(false)}
              />
            </Suspense>
            </div>
          )}
          </div>
        </div>

        {/* SIGINT AUDIO TELEMETRY OVERLAY */}
        {activeBuff && (
          <div className="absolute bottom-2 left-2 right-2 sm:right-auto sm:left-4 sm:max-w-[22rem] z-40 rounded border-2 border-[#F2B455] bg-[#111714]/95 px-3.5 py-2 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className={`h-2.5 w-2.5 rounded-full ${isPlayingSong ? 'bg-[#86F5A0] bell-led-pulse' : 'bg-[#F2B455]'}`} />
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F2B455]">SIGINT_STREAMING</div>
                <div className="text-xs font-black text-[#E8DFCC]">{activeBuff.title}</div>
                <div className="text-[11px] text-[#86F5A0]">TAG: {activeBuff.name}</div>
                {activeBuff.expiresAt > Date.now() && (
                  <div className="text-[10px] text-[#E8DFCC]/70 tabular-nums">
                    Expires: {Math.ceil((activeBuff.expiresAt - Date.now()) / 1000)}s
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PhreakingLab;
