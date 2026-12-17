import React, { useState, useEffect, useRef } from 'react';
import { GameState } from '../types';
import { BBS_DIRECTORY } from '../src/data/telecom/bbsDirectory';
import { X25_DIRECTORY } from '../src/data/telecom/x25Directory';
import { getEndingVariant, signalsFor } from '../src/services/postGame';
import { ETHICS_DISCLAIMER, sanitizeDisplayText } from '../src/data/lore/ethics';
import { synth } from '../utils/audioSynth';

interface AscensionScreenProps {
  gameState: GameState;
  onRestart: () => void;
  /** Routes the post-game signal (or the hub menu when omitted) through App. */
  onAnswerCall: (signalId?: string) => void;
  /** Opens the old-network hub without answering a signal. */
  onEnterHub: () => void;
  /** Closes the ending overlay so the tool tabs and the Archives stay reachable. */
  onDismiss: () => void;
}

type MapTab = 'techniques' | 'network' | 'channel';

const BBS_HOST_IDS = new Set(Object.keys(BBS_DIRECTORY));
const PAD_HOST_IDS = new Set(Object.keys(X25_DIRECTORY));
const NUA_HOST_IDS = new Set(
  Object.values(X25_DIRECTORY).flatMap((pad) => pad.targets.map((host) => host.id)),
);

/** SPEC §2.9 final line, keyed by the §4.13 ending variant. */
function endingLineFor(variant: ReturnType<typeof getEndingVariant>): string {
  switch (variant) {
    case 'next-call':
      return 'There is no outside. There is only the next call.';
    case 'switchboard':
      return 'You became the switchboard.';
    case 'remember':
      return 'You remembered the old world.';
    case 'clean-ascension':
      return 'You escaped the labyrinth. The phone is still ringing.';
    default:
      return 'You escaped the labyrinth.';
  }
}

function factionBadgesFor(gameState: GameState): string[] {
  const achievements = gameState.achievements ?? [];
  const badges: string[] = [];
  if (gameState.lore?.flags?.bridgeCharterSigned === true || achievements.includes('WAR_NEUTRAL')) {
    badges.push('BRIDGE-KEEPER');
  }
  if (achievements.includes('LOD_SECRET_STASH')) badges.push('LOD STASH');
  if (achievements.includes('MOD_SECRET_STASH')) badges.push('MOD STASH');
  return badges;
}

function factionEpilogueFor(gameState: GameState): string {
  const lod = gameState.lodReputation ?? 0;
  const mod = gameState.modReputation ?? 0;
  if (gameState.lore?.flags?.bridgeCharterSigned === true) {
    return 'Bridge-keeper: you kept one line open without swearing to either side.';
  }
  if (lod >= 30 && mod >= 30) {
    return 'Both crews knew your handle — a rare position in a scene built on loyalty tests.';
  }
  if (lod >= 30) return 'LOD remembers your contributions; MOD remembers the files you took.';
  if (mod >= 30) return 'MOD remembers your nerve; LOD remembers what you carried out.';
  if (lod > mod) return 'LOD has heard of you. MOD is still watching.';
  if (mod > lod) return 'MOD has heard of you. LOD is still watching.';
  return 'The old network never heard enough from you to pick a side — that is a stance of its own.';
}

// Deterministic Matrix-rain columns: stable across state ticks (no render-time randomness).
const RAIN_COLUMNS = (() => {
  let seed = 0x2f6e2b1;
  const rand = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return Array.from({ length: 20 }, () => ({
    delay: rand() * 5,
    duration: 5 + rand() * 10,
    glyphs: Array.from({ length: 50 }, () => String.fromCharCode(0x30a0 + Math.floor(rand() * 96))),
  }));
})();

const AscensionScreen: React.FC<AscensionScreenProps> = ({
  gameState,
  onRestart,
  onAnswerCall,
  onEnterHub,
  onDismiss,
}) => {
  const [phase, setPhase] = useState(0);
  const [statsVisible, setStatsVisible] = useState(false);
  const [tab, setTab] = useState<MapTab>('techniques');
  const [leftRinging, setLeftRinging] = useState(false);
  // The full ethics paragraph is available on demand, not permanently on the
  // endgame screen.
  const [showEthics, setShowEthics] = useState(false);
  const carrierPlayedRef = useRef(false);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 2000),
      setTimeout(() => setPhase(3), 3500),
      setTimeout(() => setStatsVisible(true), 5000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  // Escape returns to the console instead of trapping the player on the ending
  // overlay (liveplay: the tool tabs and archive were unreachable after 45).
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onDismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onDismiss]);

  const postGame = gameState.lore?.postGame;
  const postGameUnlocked = postGame?.unlocked === true;
  const cleanAscension = postGame?.cleanAscension === true;
  const factionBadges = factionBadgesFor(gameState);
  const factionEpilogue = factionEpilogueFor(gameState);

  // The post-credits carrier is atmosphere, never a requirement: if the browser
  // never gave the synth an AudioContext, this is a no-op and the visual ring
  // still carries the scene.
  useEffect(() => {
    if (!postGameUnlocked || carrierPlayedRef.current) return;
    carrierPlayedRef.current = true;
    synth.playDialup();
  }, [postGameUnlocked]);

  // Ranges follow the actual curriculum titles/skills (lore F-08).
  const techniques = [
    { id: 1, name: 'Memory Scanning & Editing', levels: '1-4' },
    { id: 2, name: 'Strings & Identity Spoofing', levels: '5' },
    { id: 3, name: 'Binary Patching & Opcodes', levels: '6-7, 16-18' },
    { id: 4, name: 'Data Structures & Heap Basics', levels: '8, 10' },
    { id: 5, name: 'Stack Pointer & Control Flow', levels: '9' },
    { id: 6, name: 'Packet Filtering & XOR', levels: '11-12' },
    { id: 7, name: 'Concurrency & Integrity Checks', levels: '13-14, 24' },
    { id: 8, name: 'Graph Reconstruction', levels: '15' },
    { id: 9, name: 'Jump Tables & Anti-Analysis', levels: '19-20' },
    { id: 10, name: 'XOR & Serial Analysis', levels: '21-23' },
    { id: 11, name: 'Buffer Overflow & EIP Hijack', levels: '25, 32' },
    { id: 12, name: 'Anti-Debug & Multi-Layer', levels: '26-27, 29-30' },
    { id: 13, name: 'ASLR & Info Leaks', levels: '28, 35' },
    { id: 14, name: 'Stack Canary Evasion', levels: '31, 36' },
    { id: 15, name: 'Shellcode & ret2libc', levels: '33-34' },
    { id: 16, name: 'ROP Chaining & Pivot', levels: '37, 42' },
    { id: 17, name: 'Heap Exploitation', levels: '38-39' },
    { id: 18, name: 'Integer Overflow & Format String', levels: '40-41' },
    { id: 19, name: 'RELRO, Kernel & Synthesis', levels: '43-45' },
  ];

  const timeline = [
    '1988 - Morris Worm',
    '1996 - Aleph One: Stack Smashing',
    '2001 - Code Red & Nimda',
    '2007 - ROP Emerges',
    '2014 - Shellshock',
    '2024 - eBPF Exploits',
    '2025 - Phrack 72',
    '2026 - Phrack 73',
  ];

  // The old network: the canonical lore discoveries plus the legacy
  // discoveredBBS alias the Phreaking Lab writes to.
  const discovered = new Set<string>([
    ...(gameState.discoveredBBS ?? []),
    ...(gameState.lore?.discoveredHostIds ?? []),
  ]);
  const boardsDiscovered = [...discovered].filter((id) => BBS_HOST_IDS.has(id)).length;
  const padsUsed = [...discovered].filter((id) => PAD_HOST_IDS.has(id)).length;
  const nuasReached = [...discovered].filter((id) => NUA_HOST_IDS.has(id)).length;
  const docsRead = gameState.lore?.readDocIds?.length ?? 0;

  const irc = gameState.lore?.irc;
  const playerIsOp =
    irc?.playerIsOp === true || (irc?.seenBeatIds ?? []).includes('irc-player-op');
  const ircStatus = playerIsOp
    ? 'OPERATOR [@]'
    : irc?.playerIsVoiced
      ? 'VOICED [+v]'
      : 'UNVOICED';
  const finalTopic = playerIsOp
    ? 'The old network remembers.'
    : 'The simulation is only as stable as your belief in it.';
  const handle = sanitizeDisplayText(gameState.lore?.handle ?? 'UNASSIGNED');

  const variant = getEndingVariant(gameState);
  const endingLine = endingLineFor(variant);

  // A save unlocked by an earlier build may have no stored signals yet; the
  // definitions are the same ones `unlockPostGame` writes.
  const signals = postGame?.signals?.length ? postGame.signals : signalsFor(gameState);
  const unresolvedSignals = signals.filter((signal) => !signal.resolved);
  // SPEC §3.10: an archive/network-complete run is already answered; the
  // invitation is replaced by the free-roam panel and the channel's @ handover.
  const answeredEnding =
    gameState.lore?.flags?.archiveComplete === true ||
    gameState.lore?.flags?.networkComplete === true ||
    postGame?.hubCompleted === true;

  const tabs: Array<{ id: MapTab; label: string; testId: string }> = [
    { id: 'techniques', label: 'Techniques', testId: 'ascension-tab-techniques' },
    { id: 'network', label: 'The old network', testId: 'ascension-tab-network' },
    { id: 'channel', label: 'The channel', testId: 'ascension-tab-channel' },
  ];

  return (
    <div
      data-testid="ascension-screen"
      className="fixed inset-0 z-[200] bg-black flex items-center justify-center overflow-hidden"
    >
      {/* Animated Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(251,191,36,0.1),transparent_70%)] animate-pulse"></div>
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]"></div>

      {/* Matrix Rain Effect */}
      <div className="absolute inset-0 opacity-20">
        {RAIN_COLUMNS.map((col, i) => (
          <div
            key={i}
            className="absolute top-0 text-green-500 text-xs font-mono animate-matrix-rain"
            style={{
              left: `${i * 5}%`,
              animationDelay: `${col.delay}s`,
              animationDuration: `${col.duration}s`,
            }}
          >
            {col.glyphs.map((g, j) => (
              <div key={j}>{g}</div>
            ))}
          </div>
        ))}
      </div>

      <div className="relative z-10 max-w-6xl w-full px-3 sm:px-8 py-6 max-h-[100vh] overflow-y-auto text-center">
        {/* Phase 1: OM Symbol */}
        {phase >= 1 && (
          <div className={`mb-8 transition-all duration-1000 ${phase >= 2 ? 'opacity-30 scale-75' : 'opacity-100 scale-100'}`}>
            <svg role="img" aria-label="Om" viewBox="0 0 200 200" className="mx-auto mb-4 h-40 w-40 sm:h-52 sm:w-52 text-yellow-400">
              <g fill="none" stroke="currentColor">
                <circle cx="100" cy="100" r="94" strokeOpacity="0.35" strokeWidth="0.8" />
                <circle cx="100" cy="100" r="80" strokeOpacity="0.5" strokeWidth="0.6" strokeDasharray="2 4" />
                {Array.from({ length: 12 }).map((_, i) => (
                  <ellipse key={i} cx="100" cy="58" rx="12" ry="34" strokeOpacity="0.4" strokeWidth="0.6" transform={`rotate(${i * 30} 100 100)`} />
                ))}
                {Array.from({ length: 24 }).map((_, i) => (
                  <line key={`t${i}`} x1="100" y1="2" x2="100" y2={i % 2 ? 8 : 12} strokeOpacity="0.6" strokeWidth="0.8" transform={`rotate(${i * 15} 100 100)`} />
                ))}
                <circle cx="100" cy="100" r="36" strokeOpacity="0.7" strokeWidth="1" />
              </g>
              <text x="100" y="100" textAnchor="middle" dominantBaseline="central" fontSize="44" fill="currentColor" className="animate-pulse motion-reduce:animate-none">ॐ</text>
            </svg>
          </div>
        )}

        {/* Phase 2: ASCENSION COMPLETE */}
        {phase >= 2 && (
          <div className={`transition-all duration-1000 ${phase >= 3 ? 'opacity-50 scale-90 -translate-y-20' : 'opacity-100 scale-100'}`}>
            <h1 className="text-7xl md:text-9xl font-black uppercase tracking-tighter mb-4 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 animate-gradient">
              ASCENSION
            </h1>
            <h2 className="text-3xl md:text-5xl font-bold text-green-400 mb-6 animate-pulse">
              COMPLETE
            </h2>
            <div className="text-xl text-zinc-400 font-mono">
              45 / 45 LEVELS MASTERED
            </div>
          </div>
        )}

        {/* Phase 3: Tat Tvam Asi */}
        {phase >= 3 && (
          <div className={`mt-12 transition-all duration-1000 ${statsVisible ? 'opacity-50 scale-90' : 'opacity-100'}`}>
            <div className="border-t border-b border-yellow-600/50 py-8 mb-8">
              <p className="text-3xl italic text-yellow-400 font-light mb-4">
                "Tat Tvam Asi"
              </p>
              <p className="text-xl text-zinc-400">
                Thou Art That
              </p>
              <p className="text-base text-zinc-300 mt-4 max-w-2xl mx-auto">
                You are not separate from the system. You ARE the system examining itself.
                Every vulnerability is misplaced trust. Security is an eternal dance.
              </p>
            </div>
          </div>
        )}

        {/* Phase 4: the network map */}
        {statsVisible && (
          <div className="animate-fade-in-up">
            {/* Final line — SPEC §2.9 */}
            <div className="mb-8">
              <p
                data-testid="ending-line"
                className="text-xl sm:text-2xl md:text-3xl font-black text-yellow-300 max-w-3xl mx-auto leading-snug"
              >
                {endingLine}
              </p>
            </div>

            {/* Tabs: native buttons so they are keyboard-operable everywhere */}
            <div
              role="tablist"
              aria-label="Ascension network map"
              className="mb-6 flex flex-wrap justify-center gap-2 sm:gap-3"
            >
              {tabs.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  role="tab"
                  id={`${entry.testId}-button`}
                  data-testid={entry.testId}
                  aria-selected={tab === entry.id}
                  aria-controls={`ascension-panel-${entry.id}`}
                  onClick={() => setTab(entry.id)}
                  className={`min-h-[40px] px-3 sm:px-5 py-2 rounded-sm border text-xs sm:text-sm font-bold uppercase tracking-[0.14em] transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 ${
                    tab === entry.id
                      ? 'bg-yellow-500 text-black border-yellow-400'
                      : 'bg-black/60 text-yellow-400 border-yellow-900 hover:border-yellow-500'
                  }`}
                >
                  {entry.label}
                </button>
              ))}
            </div>

            {/* Techniques (existing content) */}
            {tab === 'techniques' && (
              <div
                role="tabpanel"
                id="ascension-panel-techniques"
                aria-labelledby="ascension-tab-techniques-button"
                data-testid="ascension-panel-techniques"
              >
                <div className="mb-8 bg-black/60 border border-yellow-900/50 rounded-sm p-4 sm:p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                  <h3 className="text-xl sm:text-2xl font-bold text-yellow-400 mb-6 uppercase tracking-wider">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="mr-2 inline-block h-5 w-5 -translate-y-0.5 align-middle"><g fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="5" r="2.2" /><circle cx="5" cy="17" r="2.2" /><circle cx="19" cy="17" r="2.2" /><path d="M12 7.2 6.2 15M12 7.2 17.8 15M7.2 17h9.6" /></g></svg>Techniques Mastered
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 text-left">
                    {techniques.map((tech, idx) => (
                      <div
                        key={tech.id}
                        className="bg-green-900/20 border border-green-700/50 rounded p-3 animate-fade-in-up"
                        style={{ animationDelay: `${idx * 0.05}s` }}
                      >
                        <div className="text-xs text-green-400 font-mono font-bold">
                          {tech.name}
                        </div>
                        <div className="text-[0.625rem] text-zinc-400 mt-1 tabular-nums">
                          Levels {tech.levels}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mb-8 bg-black/60 border border-purple-900/50 rounded-sm p-4 sm:p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                  <h3 className="text-xl sm:text-2xl font-bold text-purple-400 mb-6 uppercase tracking-wider">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="mr-2 inline-block h-5 w-5 -translate-y-0.5 align-middle"><g fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 12h18" /><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /><path d="M12 4v4M12 16v4" strokeOpacity="0.6" /></g></svg>The Journey (1988-2026)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-left">
                    {timeline.map((event, idx) => (
                      <div
                        key={idx}
                        className="bg-purple-900/20 border border-purple-700/50 rounded p-3 animate-fade-in-up"
                        style={{ animationDelay: `${0.5 + idx * 0.1}s` }}
                      >
                        <div className="text-sm text-purple-300 font-mono">
                          {event}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* The old network */}
            {tab === 'network' && (
              <div
                role="tabpanel"
                id="ascension-panel-network"
                aria-labelledby="ascension-tab-network-button"
                data-testid="ascension-panel-network"
                className="mb-8 bg-black/60 border border-cyan-900/50 rounded-sm p-4 sm:p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] text-left"
              >
                <h3 className="text-xl sm:text-2xl font-bold text-cyan-400 mb-6 uppercase tracking-wider text-center">
                  The old network
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-cyan-900/20 border border-cyan-700/50 rounded p-3">
                    <div data-testid="network-boards" className="text-3xl font-bold text-cyan-300">{boardsDiscovered}</div>
                    <div className="text-xs text-zinc-400 uppercase">Boards discovered</div>
                  </div>
                  <div className="bg-cyan-900/20 border border-cyan-700/50 rounded p-3">
                    <div data-testid="network-pads" className="text-3xl font-bold text-cyan-300">{padsUsed}</div>
                    <div className="text-xs text-zinc-400 uppercase">PADs used</div>
                  </div>
                  <div className="bg-cyan-900/20 border border-cyan-700/50 rounded p-3">
                    <div data-testid="network-nuas" className="text-3xl font-bold text-cyan-300">{nuasReached}</div>
                    <div className="text-xs text-zinc-400 uppercase">NUAs reached</div>
                  </div>
                  <div className="bg-cyan-900/20 border border-cyan-700/50 rounded p-3">
                    <div data-testid="network-docs" className="text-3xl font-bold text-cyan-300">{docsRead}</div>
                    <div className="text-xs text-zinc-400 uppercase">Docs read</div>
                  </div>
                </div>
                <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-t border-cyan-900/60 pt-4">
                  <span className="text-xs text-zinc-400 uppercase tracking-wider">Faction standing</span>
                  <span data-testid="network-faction" className="text-sm font-mono text-cyan-200">
                    LOD {gameState.lodReputation ?? 0} / MOD {gameState.modReputation ?? 0}
                    {gameState.lore?.flags?.bridgeCharterSigned === true ? ' · BRIDGE' : ''}
                  </span>
                </div>
                {factionBadges.length > 0 && (
                  <div
                    data-testid="network-badges"
                    className="mt-3 flex flex-wrap gap-2 text-[0.625rem] font-mono uppercase tracking-wider text-cyan-300"
                  >
                    {factionBadges.map((badge) => (
                      <span key={badge} className="rounded border border-cyan-700/60 bg-cyan-900/20 px-2 py-0.5">
                        {badge}
                      </span>
                    ))}
                  </div>
                )}
                <p data-testid="network-faction-note" className="mt-3 text-xs text-cyan-200/80">
                  {factionEpilogue}
                </p>
                <p className="mt-4 text-xs text-zinc-500">
                  The map stays dark where the old network never heard from you. That is a clean run, not a failure.
                </p>
              </div>
            )}

            {/* The channel */}
            {tab === 'channel' && (
              <div
                role="tabpanel"
                id="ascension-panel-channel"
                aria-labelledby="ascension-tab-channel-button"
                data-testid="ascension-panel-channel"
                className="mb-8 bg-black/60 border border-green-900/50 rounded-sm p-4 sm:p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] text-left"
              >
                <h3 className="text-xl sm:text-2xl font-bold text-green-400 mb-6 uppercase tracking-wider text-center">
                  The channel
                </h3>
                <div className="space-y-2 font-mono text-sm">
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-zinc-800 pb-1">
                    <span className="text-zinc-500 uppercase text-xs">Channel</span>
                    <span className="text-green-200">#underground</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-zinc-800 pb-1">
                    <span className="text-zinc-500 uppercase text-xs">Handle</span>
                    <span data-testid="channel-handle" className="text-green-200">{handle}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-zinc-800 pb-1">
                    <span className="text-zinc-500 uppercase text-xs">Ops status</span>
                    <span data-testid="channel-ops" className="text-green-200">{ircStatus}</span>
                  </div>
                  {/* The interdiction's durable outcome (production-gaps item
                      13): the ending can tell a compliant subject from one
                      who went out through the exchange. */}
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-zinc-800 pb-1">
                    <span className="text-zinc-500 uppercase text-xs">Interdiction</span>
                    <span data-testid="channel-interdiction" className="text-green-200">
                      {gameState.lore?.flags?.interdictionOutcome === 'escaped'
                        ? 'ESCAPED VIA THE EXCHANGE'
                        : gameState.lore?.flags?.interdictionOutcome === 'complied'
                          ? 'COMPLIED'
                          : 'AVOIDED'}
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                    <span className="text-zinc-500 uppercase text-xs">Final topic</span>
                    <span data-testid="channel-topic" className="text-green-200 text-right">
                      {finalTopic}
                    </span>
                  </div>
                </div>
                <div
                  data-testid="channel-motd"
                  className="mt-5 border-t border-green-900/60 pt-4 text-xs leading-snug text-zinc-400"
                >
                  <div className="text-green-500 font-bold uppercase tracking-wider mb-1">
                    Channel MOTD / ethics
                  </div>
                  <div>
                    This is a simulation of historical hacking and period language. All numbers are
                    simulated, even the historical ones. Never dial them.
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowEthics((visible) => !visible)}
                    className="mt-1 text-[0.625rem] font-bold uppercase tracking-wider text-green-500 underline decoration-green-800 underline-offset-2 hover:text-green-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
                  >
                    {showEthics ? 'Hide full warning' : 'Full warning'}
                  </button>
                  {showEthics && (
                    <div data-testid="ascension-ethics-full" className="mt-1 text-[0.625rem] leading-snug">
                      {ETHICS_DISCLAIMER}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Final Stats */}
            <div className="mb-8 bg-black/80 border border-zinc-700 rounded-xl p-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                <div>
                  <div className="text-4xl font-bold text-green-400">45</div>
                  <div className="text-xs text-zinc-500 uppercase">Levels</div>
                </div>
                <div>
                  <div className="text-4xl font-bold text-blue-400">19</div>
                  <div className="text-xs text-zinc-500 uppercase">Techniques</div>
                </div>
                <div>
                  <div className="text-4xl font-bold text-purple-400">38</div>
                  <div className="text-xs text-zinc-500 uppercase">Years Covered</div>
                </div>
                <div>
                  <div className="text-4xl font-bold text-yellow-400">∞</div>
                  <div className="text-xs text-zinc-500 uppercase">Possibilities</div>
                </div>
              </div>
            </div>

            {/* Ghost Mode Badge */}
            {gameState.ghostMode && (
              <div className="mb-8 border-2 border-red-500 bg-red-900/30 rounded-xl p-6 animate-pulse">
                <div className="text-3xl mb-2">👻</div>
                <div className="text-xl font-bold text-red-400 uppercase">
                  GHOST MODE ACTIVATED
                </div>
                <div className="text-sm text-zinc-400 mt-2">
                  Full run completed with 0 total damage taken
                </div>
              </div>
            )}

            {/* Post-credits: the phone, the clean-run badge and the old-network hub */}
            {postGameUnlocked && (
              <section
                data-testid="post-game-panel"
                className="mb-8 rounded-xl border-2 border-green-800 bg-black p-4 sm:p-6 text-left shadow-[inset_0_0_60px_rgba(0,255,65,0.06)]"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="text-[0.625rem] font-black uppercase tracking-[0.35em] text-zinc-500">
                      Post-credits
                    </div>
                    <div className="mt-1 text-sm text-zinc-400">
                      The simulation ended. The line did not.
                    </div>
                  </div>
                  {cleanAscension && (
                    <div
                      data-testid="clean-ascension-badge"
                      className="shrink-0 border-2 border-green-500 bg-green-950/40 px-3 py-1.5 text-center"
                    >
                      <div className="text-xs font-black uppercase tracking-[0.2em] text-green-300">
                        CLEAN_ASCENSION
                      </div>
                      <div className="text-[0.625rem] uppercase tracking-[0.3em] text-green-600">
                        At Ending
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-5 text-center">
                  <div
                    aria-hidden="true"
                    data-testid="post-game-phone"
                    className="text-5xl animate-pulse text-green-500 motion-reduce:animate-none"
                  >
                    ☎
                  </div>
                  <div
                    data-testid="post-game-ringing"
                    className="mt-1 font-mono text-sm font-black uppercase tracking-[0.5em] text-green-400 animate-pulse motion-reduce:animate-none"
                  >
                    RING
                  </div>
                  <div className="mt-1 text-[0.625rem] uppercase tracking-[0.25em] text-zinc-600">
                    Carrier tone 2600 Hz
                  </div>
                </div>

                {answeredEnding ? (
                  <div
                    data-testid="post-game-free-roam"
                    className="mt-5 border border-green-900 bg-green-950/20 p-4 text-center"
                  >
                    <div className="text-sm font-bold uppercase tracking-wider text-green-300">
                      No invitation. The old network is already open.
                    </div>
                    <div className="mt-2 font-mono text-xs text-zinc-400">
                      #underground hands you {playerIsOp ? 'the channel operator bit [@]' : ircStatus.toLowerCase()}.
                      The hub is free roam: nothing is required.
                    </div>
                  </div>
                ) : leftRinging ? (
                  <div
                    data-testid="post-game-left-ringing"
                    className="mt-5 border border-dashed border-zinc-700 p-4 text-center text-sm text-zinc-400"
                  >
                    You leave it ringing. It keeps ringing.
                    <div className="mt-1 text-xs text-zinc-600">
                      The badge stays; the old network is still a door.
                    </div>
                  </div>
                ) : (
                  <>
                    <div
                      data-testid="post-game-signals"
                      className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2"
                    >
                      {signals.map((signal) => (
                        <div
                          key={signal.id}
                          data-testid={`post-game-signal-${signal.id}`}
                          className={`border p-3 ${
                            signal.resolved
                              ? 'border-zinc-800 bg-zinc-950/60'
                              : 'border-green-800 bg-green-950/20'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-mono text-xs font-bold text-green-200">
                              {signal.label}
                            </span>
                            <span
                              data-testid={`post-game-signal-status-${signal.id}`}
                              className={`shrink-0 text-[0.5625rem] font-black uppercase tracking-wider ${
                                signal.resolved
                                  ? 'text-zinc-500'
                                  : 'text-red-400 animate-pulse motion-reduce:animate-none'
                              }`}
                            >
                              {signal.resolved ? 'ANSWERED' : 'RINGING'}
                            </span>
                          </div>
                          <p className="mt-1 text-[0.6875rem] leading-snug text-zinc-400">
                            {signal.detail}
                          </p>
                          {!signal.resolved && (
                            <button
                              type="button"
                              data-testid={`post-game-answer-${signal.id}`}
                              onClick={() => onAnswerCall(signal.id)}
                              className="mt-2 border border-green-700 px-2 py-0.5 text-[0.5625rem] font-black uppercase tracking-wider text-green-300 hover:bg-green-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
                            >
                              ANSWER
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 flex flex-col items-center justify-center gap-3 sm:flex-row">
                      <button
                        type="button"
                        data-testid="post-game-answer-call"
                        onClick={() => onAnswerCall(unresolvedSignals[0]?.id)}
                        className="w-full border-2 border-green-400 bg-green-600 px-5 py-2 text-xs font-black uppercase tracking-[0.2em] text-black transition-colors hover:bg-green-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300 sm:w-auto"
                      >
                        ANSWER THE CALL
                      </button>
                      <button
                        type="button"
                        data-testid="post-game-leave-ringing"
                        onClick={() => setLeftRinging(true)}
                        className="w-full border border-zinc-600 px-5 py-2 text-xs font-black uppercase tracking-[0.2em] text-zinc-300 transition-colors hover:border-zinc-400 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 sm:w-auto"
                      >
                        LEAVE IT RINGING
                      </button>
                    </div>
                  </>
                )}

                <div className="mt-5 border-t border-green-900 pt-4 text-center">
                  <button
                    type="button"
                    data-testid="post-game-enter-hub"
                    onClick={onEnterHub}
                    className="border-2 border-yellow-500 bg-black px-6 py-2.5 text-xs font-black uppercase tracking-[0.25em] text-yellow-300 transition-colors hover:bg-yellow-900/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
                  >
                    ENTER THE OLD NETWORK
                  </button>
                  <div className="mt-2 text-[0.625rem] uppercase tracking-wider text-zinc-600">
                    Any door, several, or none. No level replay.
                  </div>
                </div>
              </section>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={onRestart}
                className="px-8 py-4 bg-green-600 hover:bg-green-500 text-black font-bold uppercase tracking-wider rounded-lg transition-all duration-300 shadow-[0_0_20px_rgba(34,197,94,0.5)] hover:shadow-[0_0_40px_rgba(34,197,94,0.8)] hover:scale-105"
              >
                Re-enter the Dream
              </button>
              <button
                type="button"
                data-testid="ascension-dismiss"
                onClick={onDismiss}
                className="px-8 py-4 bg-black hover:bg-zinc-900 text-green-300 font-bold uppercase tracking-wider rounded-lg transition-all duration-300 border border-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
              >
                Return to the Console
              </button>
              <button
                onClick={() => window.location.href = 'https://github.com'}
                className="px-8 py-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold uppercase tracking-wider rounded-lg transition-all duration-300 border border-zinc-600"
              >
                Share Your Journey
              </button>
            </div>

            {/* Final Quote */}
            <div className="mt-12 text-zinc-400 text-base italic max-w-2xl mx-auto">
              "From Morris Worm to eBPF exploits, from stack smashing to kernel compromise,
              you have walked the path. The cycle is eternal. The dance continues."
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AscensionScreen;
