import React, { useState, useRef, useEffect, useMemo } from 'react';
import { getTutorResponse } from '../services/geminiService';
import { nisargDaemonLevelReply } from '../src/data/nisargDaemonReplies';
import {
  findTutorLineId,
  pickTutorReply,
  routeTutorMessage,
  type TutorRoute,
} from '../src/data/tutor/tutorRouter';
import { LEVEL_PEDAGOGY, levelHintStep } from '../src/data/levelPedagogy';
import { LEVEL_READING, type LevelArticleRef } from '../src/data/levelReading';
import { GameState, Level, ChatMessage } from '../types';

interface AITutorProps {
  gameState: GameState;
  challenges: Level[];
  onApplyHack: (key: string, value: any) => void;
  /** Opens one indexed Phrack article in the Archive (History/Debrief links). */
  onOpenArticle?: (articleId: string) => void;
}

type TutorTab = 'dialogue' | 'hints' | 'history' | 'debrief';

// 1999 Leet Speak Converter (multi-letter words first so they stay reachable)
const toLeet = (text: string): string => {
  return text
    .replace(/hacker/gi, 'h4x0r')
    .replace(/you/gi, 'j00')
    .replace(/a/gi, '4')
    .replace(/e/gi, '3')
    .replace(/i/gi, '1')
    .replace(/o/gi, '0')
    .replace(/s/gi, '5')
    .replace(/t/gi, '7')
    .toUpperCase();
};

// Old chat history cap so long 500+ conversations do not grow the save forever.
const CHAT_HISTORY_LIMIT = 200;

// Retro leet should never corrupt boundary, identity or honesty lines.
const RETRO_EXEMPT_INTENTS = new Set<string>(['SLUR_BOUNDARY', 'boundary', 'identity', 'meta']);

const QUICK_PROMPTS: Array<{ label: string; forceHint?: boolean }> = [
  { label: 'Give me a hint' },
  { label: 'What is this level asking?' },
  { label: 'Who are you?' },
  // Preserve the old quick-prompt behavior explicitly without letting typed
  // "I am stuck" hijack ordinary conversation into the hint ladder.
  { label: 'I am stuck', forceHint: true },
  { label: 'What is ASLR?' },
];

const capChatHistory = (history: ChatMessage[]): ChatMessage[] =>
  history.length > CHAT_HISTORY_LIMIT ? history.slice(-CHAT_HISTORY_LIMIT) : history;

const AITutor: React.FC<AITutorProps> = ({ gameState, challenges, onApplyHack, onOpenArticle }) => {
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [tab, setTab] = useState<TutorTab>('dialogue');
  const [codexLevelId, setCodexLevelId] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recentReplyIdsRef = useRef<string[]>([]);
  const replyTurnRef = useRef(0);

  const currentLevel = challenges.find(l => l.id === gameState.level) || challenges[0];
  const pedagogy = LEVEL_PEDAGOGY[currentLevel.id];
  const reading = LEVEL_READING[currentLevel.id];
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

  const hintsUsedRaw = Number(gameState.attemptHistory?.hintsUsed) || 0;
  const hintStep = Math.max(0, Math.min(3, hintsUsedRaw));
  // Debrief unlocks only when the level is actually completed at the exit
  // portal (recorded in completedLevelIds), not merely when the objective is
  // satisfied mid-level (QA N-06).
  const completedIds = useMemo(() => {
    const ids = new Set<number>(gameState.completedLevelIds ?? []);
    return Array.from(ids).sort((a, b) => a - b);
  }, [gameState.completedLevelIds]);
  const currentCompleted = completedIds.includes(currentLevel.id);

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
              onApplyHack('chatHistory', capChatHistory([...messages, { role: 'model', text: ghostMsgs[Math.floor(Math.random() * ghostMsgs.length)] }]));
          }
      }
  }, [gameState.ghostMode, messages]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping, tab]);

  // Recent authored replies (most recent first) for anti-repetition. Rebuilt
  // from persisted chat history after a reload, and kept in a ref during fast
  // consecutive sends. No extra GameState fields are introduced.
  const collectRecentReplyIds = (history: ChatMessage[]): string[] => {
    const fromHistory = history
      .slice(-120)
      .filter((m) => m.role === 'model')
      .map((m) => findTutorLineId(m.text))
      .filter((id): id is string => Boolean(id))
      .reverse();
    const merged: string[] = [];
    const seen = new Set<string>();
    for (const id of [...recentReplyIdsRef.current, ...fromHistory]) {
      if (seen.has(id)) continue;
      seen.add(id);
      merged.push(id);
      if (merged.length >= 100) break;
    }
    return merged;
  };

  const rememberReplyId = (id: string | undefined) => {
    if (!id) return;
    recentReplyIdsRef.current = [id, ...recentReplyIdsRef.current.filter((entry) => entry !== id)].slice(0, 100);
  };

  const nextHintPayload = (): { reply: string; nextHintsUsed: number } => {
    const step = Math.max(0, Math.min(2, hintStep));
    if (hintStep >= 3) {
      return {
        reply: `You have every nudge I will give on this node. The rest is yours to observe. ${
          currentCompleted
            ? 'Open DEBRIEF when you want to compare your path with the reasoning.'
            : 'Once you finish the node, DEBRIEF will show the working.'
        }`,
        nextHintsUsed: hintStep,
      };
    }
    const hint = levelHintStep(currentLevel.id, step);
    const framing = nisargDaemonLevelReply(
      {
        id: currentLevel.id,
        title: currentLevel.title,
        hint: currentLevel.hint,
        requiredSkill: currentLevel.requiredSkill,
      },
      currentLevel.id * 13 + step,
      0,
    );
    return {
      reply: `${framing}\n\nNUDGE ${step + 1} OF 3\n${hint}`,
      nextHintsUsed: step + 1,
    };
  };

  const applyHintStep = (nextHintsUsed: number) => {
    if (nextHintsUsed === hintStep) return;
    onApplyHack('attemptHistory', {
      ...gameState.attemptHistory,
      hintsUsed: nextHintsUsed,
    });
  };

  const requestHintFromPanel = () => {
    if (isTyping) return;
    const { reply, nextHintsUsed } = nextHintPayload();
    const text = gameState.retroMode ? toLeet(reply) : reply;
    applyHintStep(nextHintsUsed);
    onApplyHack('chatHistory', capChatHistory([...messages, { role: 'model', text }]));
  };

  const sendMessage = async (raw?: string, options: { forceHint?: boolean } = {}) => {
    const userMsg = (raw ?? input).trim();
    if (!userMsg || isTyping) return;
    const newHistory = capChatHistory([...messages, { role: 'user', text: userMsg }]);
    onApplyHack('chatHistory', newHistory);
    setInput('');
    setIsTyping(true);

    const route: TutorRoute = options.forceHint
      ? {
          intent: 'HINT',
          scope: 'hint',
          local: true,
          countedAsHint: true,
          category: 'Hint',
          poolId: 'hint:ladder',
          reason: 'direct hint quick-prompt',
        }
      : routeTutorMessage(userMsg);

    let response = '';
    let nextHintsUsed = hintStep;
    let lineId: string | undefined;
    const recentReplyIds = collectRecentReplyIds(messages);

    if (route.countedAsHint || route.scope === 'hint') {
      // Per-level NisargDaemon hint ladder. It never hands over a hidden winning value:
      // each rung turns the player back toward observation and technique.
      const payload = nextHintPayload();
      response = payload.reply;
      nextHintsUsed = payload.nextHintsUsed;
    } else if (route.modelEligible && !route.local) {
      // Optional model path, only for unmatched substantive questions. The general
      // scope sends no current-level goal, state or hint text.
      try {
        response = await getTutorResponse(
          userMsg,
          JSON.stringify(gameState),
          '',
          currentMode,
          gameState.attemptHistory,
          { scope: 'general' },
        );
      } catch {
        response = '';
      }
      if (!response || !response.trim()) {
        const picked = pickTutorReply('general:fallback', {
          message: userMsg,
          turn: replyTurnRef.current,
          recentReplyIds,
        });
        response = picked.text;
        lineId = picked.id;
      } else {
        lineId = findTutorLineId(response.trim());
      }
      replyTurnRef.current += 1;
    } else {
      // Local-first: swearing/kindness, general conversation, domain concepts,
      // boundaries and level-meta never call the model.
      const picked = pickTutorReply(route.poolId || 'general:fallback', {
        message: userMsg,
        turn: replyTurnRef.current,
        recentReplyIds,
      });
      response = picked.text;
      lineId = picked.id;
      replyTurnRef.current += 1;
    }

    if (!response || !response.trim()) {
      const picked = pickTutorReply('general:fallback', {
        message: userMsg,
        turn: replyTurnRef.current,
        recentReplyIds,
      });
      response = picked.text;
      lineId = picked.id;
      replyTurnRef.current += 1;
    }

    rememberReplyId(lineId);

    // Apply Retro Filter, except on boundary, identity and honesty lines.
    if (gameState.retroMode && !RETRO_EXEMPT_INTENTS.has(String(route.intent))) {
      response = toLeet(response);
    }

    if (nextHintsUsed !== hintStep) {
      onApplyHack('attemptHistory', {
        ...gameState.attemptHistory,
        hintsUsed: nextHintsUsed,
      });
    }
    setIsTyping(false);
    onApplyHack(
      'chatHistory',
      capChatHistory([
        ...newHistory,
        { role: 'model', text: response || 'I lost the thread for a moment. Say it again.' },
      ]),
    );
  };

  const tabButton = (id: TutorTab, label: string, badge?: string) => (
    <button
      key={id}
      type="button"
      data-testid={`tutor-tab-${id}`}
      aria-pressed={tab === id}
      onClick={() => setTab(id)}
      className={`inline-flex items-center px-2 py-1 text-[0.65rem] font-black uppercase tracking-[0.14em] border shadow-[inset_0_1px_0_var(--cx-bevel-hi)] transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-[var(--cx-primary)] ${
        tab === id
          ? 'bg-[var(--cx-panel)] text-[var(--cx-text)] border-[var(--cx-primary)]'
          : 'bg-[var(--cx-well)] text-[var(--cx-text-muted)] border-[var(--cx-hairline)] hover:text-[var(--cx-text)] hover:border-[var(--cx-primary-dim)]'
      }`}
    >
      {label}
      {badge ? <span className="ml-1.5 px-1 py-px border border-[var(--cx-hairline)] bg-[var(--cx-void)] text-[var(--cx-primary)] tabular-nums leading-none">{badge}</span> : null}
    </button>
  );

  const debriefTargetId = codexLevelId ?? currentLevel.id;
  const debriefTargetLevel = challenges.find(l => l.id === debriefTargetId);
  const debriefTargetPedagogy = LEVEL_PEDAGOGY[debriefTargetId];
  const debriefReading = LEVEL_READING[debriefTargetId];
  const debriefTargetCompleted = completedIds.includes(debriefTargetId);
  const showCurrentDebrief = debriefTargetId === currentLevel.id && currentCompleted;

  const renderDebrief = () => {
    if (!showCurrentDebrief && !debriefTargetCompleted) {
      return (
        <div data-testid="tutor-debrief-locked" className="p-5 space-y-3 text-xs font-mono text-zinc-400">
          <div className="text-amber-400 font-black uppercase tracking-widest">
            Debrief locked: Node {String(currentLevel.id).padStart(2, '0')}
          </div>
          <p>
            Exact values, working and alternate solutions are shown only after you have completed this challenge.
            Finish the objective first; then this panel opens.
          </p>
          <p className="text-zinc-400">
            Stuck? Use HINTS for a progressive nudge or HISTORY &amp; WHY for the concept behind the node.
          </p>
          {completedIds.length > 0 && (
            <div className="pt-2 border-t border-zinc-800 space-y-2">
              <div className="text-green-500 uppercase font-black text-[0.6rem] tracking-widest">
                Completed nodes in the Codex
              </div>
              <select
                data-testid="tutor-debrief-selector"
                value={codexLevelId ?? completedIds[completedIds.length - 1]}
                onChange={(e) => setCodexLevelId(Number(e.target.value))}
                className="bg-zinc-900 border border-zinc-700 text-green-300 text-xs px-2 py-1 font-mono"
              >
                {completedIds.map((id) => (
                  <option key={id} value={id}>
                    Node {String(id).padStart(2, '0')}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      );
    }
    if (!debriefTargetPedagogy) {
      return <div className="p-4 text-xs text-zinc-400">No debrief is available for this node.</div>;
    }
    const debrief = debriefTargetPedagogy.debrief;
    return (
      <div data-testid="tutor-debrief" className="p-4 space-y-4 text-green-100 font-mono text-xs leading-relaxed">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-green-900/50 pb-2">
          <div className="text-green-400 font-black uppercase tracking-widest">
            Debrief // Node {String(debriefTargetId).padStart(2, '0')}
          </div>
          {completedIds.length > 1 && (
            <select
              data-testid="tutor-debrief-selector"
              value={debriefTargetId}
              onChange={(e) => setCodexLevelId(Number(e.target.value))}
              className="bg-zinc-900 border border-zinc-700 text-green-300 text-[0.6rem] px-1.5 py-0.5 font-mono"
            >
              {completedIds.map((id) => (
                <option key={id} value={id}>
                  Node {String(id).padStart(2, '0')}
                </option>
              ))}
            </select>
          )}
        </div>
        <div>
          <div className="text-[0.65rem] uppercase tracking-widest text-green-500 mb-1">Why it works</div>
          <p>{debrief.why}</p>
        </div>
        <div data-testid="tutor-debrief-working">
          <div className="text-[0.65rem] uppercase tracking-widest text-green-500 mb-1">Working values</div>
          <div className="space-y-1.5">
            {debrief.working.map((item, index) => (
              <div key={index} className="border border-green-900/40 bg-black/40 rounded px-2.5 py-1.5">
                <div className="flex flex-wrap gap-x-2">
                  <span className="text-cyan-300 font-bold">{item.label}</span>
                  <span className="text-amber-200">{item.value}</span>
                </div>
                {item.note && <div className="text-zinc-400 text-[0.68rem] mt-0.5">{item.note}</div>}
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="text-[0.65rem] uppercase tracking-widest text-green-500 mb-1">Invariant</div>
          <p>{debrief.invariant}</p>
        </div>
        {debrief.alternates.length > 0 && (
          <div data-testid="tutor-debrief-alternates">
            <div className="text-[0.65rem] uppercase tracking-widest text-green-500 mb-1">
              Alternate valid paths
            </div>
            <ul className="list-disc pl-5 space-y-1">
              {debrief.alternates.map((line, index) => (
                <li key={index}>{line}</li>
              ))}
            </ul>
          </div>
        )}
        {debriefReading?.debrief.length > 0 && (
          <div
            data-testid="tutor-debrief-reading"
            className="border-t border-green-900/40 pt-3 space-y-1.5"
          >
            <div className="text-[0.65rem] uppercase tracking-widest text-green-500 mb-1">
              Related reading in the Archive
            </div>
            <div className="flex flex-col gap-1.5">
              {debriefReading.debrief.map((ref: LevelArticleRef) => (
                <button
                  key={ref.articleId}
                  type="button"
                  data-testid="tutor-debrief-article"
                  data-article-id={ref.articleId}
                  disabled={!onOpenArticle}
                  onClick={() => onOpenArticle?.(ref.articleId)}
                  className="w-full text-left border border-green-900/50 bg-black/40 rounded px-2.5 py-1.5 hover:border-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="text-cyan-300 font-bold">Phrack #{ref.issue}</span>
                  <span> · {ref.title}</span>
                  <span className="text-zinc-400"> — {ref.author}</span>
                  <span className="block text-[0.6rem] text-green-500 mt-0.5">
                    Open article in Archive →
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
        {debriefTargetLevel?.tutorPersona && (
          <details
            data-testid="tutor-debrief-history"
            className="border border-green-900/40 rounded p-2 text-[0.68rem] text-zinc-300"
          >
            <summary className="text-green-500 uppercase font-black tracking-widest cursor-pointer select-none text-[0.65rem]">
              Long history &amp; source notes (optional)
            </summary>
            <p className="mt-2 whitespace-pre-wrap leading-relaxed text-zinc-400">
              {debriefTargetLevel.tutorPersona}
            </p>
          </details>
        )}
      </div>
    );
  };

  return (
    <div className={`flex flex-col h-full bg-[var(--cx-void)] border border-[var(--cx-hairline)] overflow-hidden font-mono ${gameState.retroMode ? 'font-mono' : ''}`}>
      <div className="p-3 bg-[var(--cx-chassis)] border-b border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi)] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className={`text-xs font-black uppercase tracking-widest ${gameState.retroMode ? 'text-green-400' : 'text-green-500'}`}>
              {gameState.retroMode ? '1337_UPLINK' : 'Construct_Uplink // V.1.0'}
          </span>
          <div className={`px-2 py-0.5 rounded-full border text-xs font-black uppercase transition-all duration-500 ${modeColor}`}>
            Phase: {currentMode}
          </div>
        </div>
        <span className="px-1.5 py-0.5 border border-[var(--cx-hairline)] bg-[var(--cx-well)] text-[11px] font-bold tracking-[0.12em] tabular-nums text-[var(--cx-text)]">NODE: 0x{gameState.level}</span>
      </div>

      <div className="flex flex-wrap gap-1.5 px-3 py-2 bg-[var(--cx-well)] border-b border-[var(--cx-hairline)]" data-testid="tutor-tabs">
        {tabButton('dialogue', 'Dialogue')}
        {tabButton('hints', 'Hints', `${Math.min(3, hintStep)}/3`)}
        {tabButton('history', 'History / Why')}
        {tabButton('debrief', 'Debrief', currentCompleted ? 'OPEN' : 'LOCKED')}
      </div>

      {tab === 'dialogue' && (
        <>
          <div ref={scrollRef} className="flex-1 overflow-auto p-4 space-y-4 custom-scrollbar bg-black/40" data-testid="tutor-dialogue">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div data-testid={m.role === 'user' ? 'tutor-message-user' : 'tutor-message-model'} className={`max-w-[90%] text-xs leading-relaxed ${
                  m.role === 'user'
                    ? 'px-3 py-2.5 rounded-sm bg-[var(--cx-panel)] text-zinc-100 border border-[var(--cx-hairline)] border-r-2 border-r-[var(--cx-secondary)] shadow-[inset_0_1px_0_var(--cx-bevel-hi)]'
                    : (gameState.retroMode ? 'px-3 py-2.5 bg-black text-green-400 border border-green-500 font-bold' : 'px-3 py-2.5 bg-[var(--cx-well)] text-green-100 border-l-2 border-[var(--cx-primary)] shadow-[inset_0_1px_3px_rgba(0,0,0,0.6)]')
                }`}>
                  {m.role === 'model' && (
                    <div className="flex justify-between items-center mb-2 border-b border-[var(--cx-hairline)] pb-1">
                       <span className={`text-[11px] font-black uppercase tracking-[0.2em] ${gameState.retroMode ? 'text-green-400' : 'text-[var(--cx-primary)]'}`}>
                           {gameState.retroMode ? 'N15AR6D4EM0N' : 'NISARGDAEMON'}
                       </span>
                    </div>
                  )}
                  <span data-testid="tutor-message-text">{m.text}</span>
                </div>
              </div>
            ))}
            {isTyping && <div className="text-xs text-green-500 motion-safe:animate-pulse font-black px-2 italic">Decrypting Reality Stream...</div>}
          </div>

          <div className="p-4 border-t border-[var(--cx-hairline)] bg-[var(--cx-chassis)] shadow-[inset_0_1px_0_var(--cx-bevel-hi)]">
            <div
              data-testid="tutor-dialogue-helper"
              className="mb-2 text-[0.65rem] leading-snug text-[var(--cx-text-muted)]"
            >
              Ask almost anything - not every reply is a nudge.
            </div>
            <div className="mb-3 flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt.label}
                  type="button"
                  onClick={() => sendMessage(prompt.label, { forceHint: prompt.forceHint })}
                  disabled={isTyping}
                  className="text-[0.65rem] font-bold uppercase tracking-wider px-2 py-1 border border-green-900 text-green-500 hover:border-green-500 hover:text-green-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  {prompt.label}
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                aria-label="Message NisargDaemon"
                data-testid="tutor-dialogue-input"
                placeholder={`Query the Source (${currentMode})...`}
                className="flex-1 bg-[var(--cx-well)] border border-[var(--cx-hairline)] rounded-sm px-4 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-400 shadow-[inset_0_1px_3px_rgba(0,0,0,0.6)] focus:border-[var(--cx-primary)] outline-none transition-colors"
              />
              <button onClick={() => sendMessage()} aria-label="Transmit message" data-testid="tutor-dialogue-send" className="bg-green-600 hover:bg-green-500 active:translate-y-px px-6 py-2.5 rounded-sm border border-green-400/60 text-xs font-black uppercase tracking-[0.14em] transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_1px_0_rgba(0,0,0,0.6)] text-black focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[var(--cx-primary)]">Transmit</button>
            </div>
          </div>
        </>
      )}

      {tab === 'hints' && (
        <div className="flex-1 overflow-auto p-4 space-y-3 custom-scrollbar bg-black/40" data-testid="tutor-hint-ladder">
          <div className="text-xs text-green-500 uppercase font-black tracking-widest">
            NisargDaemon // Progressive nudges
          </div>
          <p className="text-[0.68rem] text-zinc-400 leading-relaxed">
            Three rungs, each one a question about what you are looking at. They never state hidden answers — values a level
            explicitly discloses in its briefing or canvas are fair game, but the reasoning is yours. Ask for the next nudge only after you have tried the last one.
          </p>
          <p data-testid="tutor-hints-note" className="text-[0.65rem] text-zinc-500 leading-relaxed">
            Dialogue chatter is not counted; this tab and explicit hint requests are.
          </p>
          {[0, 1, 2].map((step) => {
            const revealed = step < hintStep;
            const current = step === hintStep && hintStep < 3;
            return (
              <div
                key={step}
                data-testid={`tutor-hint-${step}`}
                className={`border rounded p-3 text-xs leading-relaxed ${
                  revealed
                    ? 'border-green-800 bg-green-950/20 text-green-100'
                    : current
                    ? 'border-amber-700/60 bg-amber-950/10 text-amber-200/80'
                    : 'border-zinc-800 bg-black/40 text-[var(--cx-text-muted)]'
                }`}
              >
                <div className="text-[0.6rem] font-black uppercase tracking-widest mb-1">
                  Nudge {step + 1} of 3 {revealed ? '// revealed' : current ? '// available' : '// locked'}
                </div>
                <div>
                  {revealed
                    ? levelHintStep(currentLevel.id, step)
                    : current
                    ? 'Ask NisargDaemon for this nudge when you are ready.'
                    : 'Reveals after the previous nudge.'}
                </div>
              </div>
            );
          })}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              data-testid="tutor-hint-request"
              onClick={requestHintFromPanel}
              disabled={isTyping || hintStep >= 3}
              className="px-3 py-1.5 text-[0.65rem] font-black uppercase tracking-wider border border-green-700 text-green-300 hover:bg-green-900/40 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {hintStep >= 3 ? 'All nudges revealed' : `Ask for nudge ${hintStep + 1}`}
            </button>
            <button
              type="button"
              onClick={() => setTab('history')}
              className="px-3 py-1.5 text-[0.65rem] font-black uppercase tracking-wider border border-zinc-700 text-zinc-300 hover:border-green-700"
            >
              History &amp; Why
            </button>
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="flex-1 overflow-auto p-4 space-y-4 custom-scrollbar bg-black/40 text-xs font-mono leading-relaxed" data-testid="tutor-history-panel">
          <div>
            <div className="text-green-500 uppercase font-black tracking-widest text-[0.65rem] mb-1">
              History &amp; Why // Node {String(currentLevel.id).padStart(2, '0')}
            </div>
            <div className="text-green-200 font-bold text-sm mb-2">{currentLevel.title}</div>
            <p className="text-green-100">{pedagogy?.brief.context || 'No background note for this node.'}</p>
          </div>
          {reading?.history.length > 0 && (
            <div
              data-testid="tutor-history-reading"
              className="border-t border-green-900/40 pt-3 space-y-1.5"
            >
              <div className="text-green-500 uppercase font-black tracking-widest text-[0.65rem]">
                Related reading in the Archive
              </div>
              <div className="flex flex-col gap-1.5">
                {reading.history.map((ref: LevelArticleRef) => (
                  <button
                    key={ref.articleId}
                    type="button"
                    data-testid="tutor-history-article"
                    data-article-id={ref.articleId}
                    disabled={!onOpenArticle}
                    onClick={() => onOpenArticle?.(ref.articleId)}
                    className="w-full text-left border border-green-900/50 bg-black/40 rounded px-2.5 py-1.5 text-[0.68rem] hover:border-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="text-cyan-300 font-bold">Phrack #{ref.issue}</span>
                    <span> · {ref.title}</span>
                    <span className="text-zinc-400"> — {ref.author}</span>
                    <span className="block text-[0.6rem] text-green-500 mt-0.5">
                      Open article in Archive →
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="border-t border-green-900/40 pt-3 space-y-1.5 text-zinc-300">
            <div className="text-green-500 uppercase font-black tracking-widest text-[0.65rem]">
              Objective
            </div>
            <p>{pedagogy?.brief.description || currentLevel.description}</p>
            <div className="text-green-500 uppercase font-black tracking-widest text-[0.65rem] pt-2">
              Technique
            </div>
            <p>{currentLevel.requiredSkill}</p>
            <div className="text-green-500 uppercase font-black tracking-widest text-[0.65rem] pt-2">
              Symbols
            </div>
            <div className="flex flex-wrap gap-1.5">
              {currentLevel.memoryLayout.map((s) => (
                <span key={s.key} className="px-1.5 py-0.5 border border-zinc-700 rounded text-[0.65rem] text-cyan-300">
                  {s.label} ({s.key}, {s.type})
                </span>
              ))}
            </div>
          </div>
          <p className="text-zinc-400 text-[0.65rem]">
            The long chapter histories stay out of the briefing card. This optional panel keeps the concept short; the full histories live in the post-completion Debrief / Codex.
          </p>
        </div>
      )}

      {tab === 'debrief' && (
        <div className="flex-1 overflow-auto custom-scrollbar bg-black/40">
          {renderDebrief()}
        </div>
      )}
    </div>
  );
};

export default AITutor;
