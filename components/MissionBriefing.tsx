import React, { useEffect, useRef, useState } from 'react';
import { Level } from '../types';
import type { MissionCardViewModel, ToolId } from '../src/services/missionCard';
import { LEVEL_PEDAGOGY } from '../src/data/levelPedagogy';
import { LEVEL_READING, type LevelArticleRef } from '../src/data/levelReading';
import { synth } from '../utils/audioSynth';

interface MissionBriefingProps {
  level: Level;
  card: MissionCardViewModel;
  onAccept: () => void;
  /** Opens one indexed Phrack article in the Archive above the briefing. */
  onOpenArticle?: (articleId: string) => void;
}

const TOOL_LABELS: Record<ToolId, string> = {
  scanner: 'MEMORY SCANNER',
  hex: 'HEX EDITOR',
  monitor: 'SYSTEM MONITOR',
  asm: 'EXPLOIT WORKSHOP',
  scripting: 'SCRIPT TERMINAL',
  fuzzer: 'FUZZER',
  tutor: 'AI TUTOR',
};

const toolLabel = (tool: ToolId) => TOOL_LABELS[tool] ?? tool.toUpperCase();

const MissionBriefing: React.FC<MissionBriefingProps> = ({ level, card, onAccept, onOpenArticle }) => {
  const [visible, setVisible] = useState(false);
  const [decryptedText, setDecryptedText] = useState('');
  const [isDecrypting, setIsDecrypting] = useState(true);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const acceptRef = useRef<HTMLButtonElement | null>(null);

  // The briefing is the first decision of every level. Focus it on entry and
  // keep Tab inside it; otherwise the header controls underneath become
  // invisible stops before INITIATE HACK.
  useEffect(() => {
    acceptRef.current?.focus();
  }, []);

  const trapFocus = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab') return;
    const root = dialogRef.current;
    if (!root) return;
    const focusables: HTMLElement[] = [];
    root
      .querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
      .forEach((element) => {
        if (element.getClientRects().length > 0) focusables.push(element);
      });
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (!active || !root.contains(active)) {
      event.preventDefault();
      first.focus();
      return;
    }
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  useEffect(() => {
    setVisible(true);
    setIsDecrypting(true);
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let iterations = 0;
    const targetText = level.description;

    const interval = setInterval(() => {
      if (Math.random() > 0.78) synth.playTyping();

      setDecryptedText(
        targetText
          .split('')
          .map((letter, index) => {
            if (index < iterations || letter === ' ') return letter;
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join('')
      );

      if (iterations >= targetText.length) {
        clearInterval(interval);
        setDecryptedText(targetText);
        setIsDecrypting(false);
      }
      iterations += 1.5;
    }, 12);

    return () => clearInterval(interval);
  }, [level, card.levelId]);

  const skipDecrypt = () => {
    setDecryptedText(level.description);
    setIsDecrypting(false);
  };

  return (
    <div
      className={`fixed inset-0 z-[90] flex items-center justify-center bg-black/85 backdrop-blur-md transition-opacity duration-300 p-4 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      onKeyDown={trapFocus}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mission-briefing-title"
        className="w-[min(94vw,82rem)] max-h-[94vh] overflow-y-auto custom-scrollbar bg-[#06090e] border border-cyan-500/40 rounded-xl shadow-[0_0_90px_rgba(6,182,212,0.22)] relative flex flex-col"
      >
        {/* Top Bar */}
        <div className="h-11 bg-zinc-950 border-b border-cyan-900/50 flex items-center justify-between px-5">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse" />
            <span className="text-sm font-black tracking-[0.2em] text-cyan-400 uppercase">
              SIGNAL_INTERCEPT // NODE_{level.id.toString().padStart(2, '0')}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {isDecrypting && (
              <button
                type="button"
                onClick={skipDecrypt}
                className="text-sm font-bold text-amber-400 hover:text-amber-300 uppercase"
              >
                [SKIP DECRYPT]
              </button>
            )}
            <span className="text-sm text-emerald-500 font-mono font-bold">
              {isDecrypting ? 'DECRYPTING...' : 'LINK_CLEAR'}
            </span>
          </div>
        </div>

        <div className="p-8 md:p-10 relative grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-10">
          {/* Left Column: Node Stats + Tool Contract + Memory Targets */}
          <div className="md:col-span-1 md:border-r border-zinc-800/80 md:pr-6 flex flex-col gap-6">
            <div>
              <div className="text-sm text-zinc-500 uppercase font-bold mb-1">Target Node</div>
              <div className="text-6xl font-black text-white">
                #{level.id.toString().padStart(2, '0')}
              </div>
            </div>

            <div>
              <div className="text-sm text-zinc-500 uppercase font-bold mb-1">Phase</div>
              <div
                data-testid="mission-phase"
                className="text-xl font-black tracking-widest text-cyan-300 border border-cyan-800/60 rounded bg-cyan-950/25 px-2.5 py-1.5"
              >
                {card.phase}
              </div>
            </div>

            <div>
              <div className="text-sm text-zinc-500 uppercase font-bold mb-1.5">Technique</div>
              <div className="text-base font-mono text-green-300 border border-green-800/60 rounded p-2.5 bg-green-950/25 leading-relaxed">
                {level.requiredSkill}
              </div>
            </div>

            <div>
              <div className="text-sm text-zinc-500 uppercase font-bold mb-1.5">Intended Tool</div>
              <div
                data-testid="mission-intended-tool"
                className="text-base font-mono font-black text-cyan-300 border border-cyan-700/70 rounded p-2.5 bg-cyan-950/30 leading-relaxed"
              >
                {toolLabel(card.intendedTool)}
              </div>
            </div>

            <div>
              <div className="text-sm text-zinc-500 uppercase font-bold mb-1.5">Also</div>
              <div className="flex flex-wrap gap-1.5">
                {card.alternateTools.length === 0 ? (
                  <span className="text-sm font-mono text-zinc-500 border border-zinc-800 rounded px-2 py-1">
                    NONE
                  </span>
                ) : (
                  card.alternateTools.map((tool) => (
                    <span
                      key={tool}
                      className="text-sm font-mono text-zinc-300 border border-zinc-700 rounded px-2 py-1 bg-zinc-900"
                    >
                      {toolLabel(tool)}
                    </span>
                  ))
                )}
              </div>
            </div>

            {card.symbols.length > 0 && (
              <div>
                <div className="text-sm text-zinc-500 uppercase font-bold mb-1.5">
                  Known Symbols ({card.symbols.length})
                </div>
                <div className="flex flex-col gap-1.5 max-h-64 overflow-y-auto custom-scrollbar pr-1" data-testid="mission-symbols">
                  {card.symbols.map((symbol) => (
                    <div
                      key={symbol.key + symbol.offset}
                      data-symbol-key={symbol.key}
                      className="text-sm px-2 py-1.5 rounded bg-zinc-900 border border-zinc-800 text-cyan-300 flex justify-between gap-3"
                    >
                      <span className="min-w-0 break-words">{symbol.label}</span>
                      <span className="text-zinc-500 ml-1 shrink-0">{symbol.type}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Briefing */}
          <div className="md:col-span-3 flex flex-col justify-between space-y-6">
            <div>
              <h1 id="mission-briefing-title" className="text-4xl md:text-5xl font-black text-white uppercase tracking-tight mb-5 glitch-text">
                {level.title}
              </h1>

              <div
                onClick={skipDecrypt}
                className="bg-black/60 border-l-2 border-cyan-500 rounded-r p-5 max-h-64 overflow-y-auto custom-scrollbar cursor-pointer"
                title="Click to reveal full transmission"
              >
                <h3 className="text-sm text-cyan-400 font-bold uppercase tracking-widest mb-3">
                  Mission Briefing
                </h3>
                <p className="text-lg md:text-xl text-zinc-100 font-mono leading-relaxed break-words">
                  {decryptedText}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="border-t border-zinc-800/80 pt-4">
                <div className="text-sm text-zinc-500 uppercase font-bold">Objective Flow</div>
                <div className="text-base text-amber-400 font-bold mt-1 leading-relaxed">
                  {card.objectiveLine}
                </div>
                <div className="text-sm text-zinc-300 font-mono mt-1.5 leading-relaxed">
                  {card.exitRule}
                </div>
              </div>

              {card.specialRule && (
                <div
                  data-testid="mission-special-rule"
                  className="border border-amber-700/60 bg-amber-950/20 rounded p-3"
                >
                  <div className="text-sm text-amber-400 uppercase font-black mb-1">Special Rule</div>
                  <div className="text-sm text-amber-100 font-mono leading-relaxed break-words">
                    {card.specialRule}
                  </div>
                </div>
              )}

              <div className="border border-zinc-800 bg-zinc-950/60 rounded p-3">
                <div className="text-sm text-zinc-500 uppercase font-black mb-1">Advisory // Hint</div>
                <div className="text-sm text-zinc-300 font-mono leading-relaxed break-words">
                  {card.hint}
                </div>
              </div>

              {LEVEL_PEDAGOGY[level.id]?.brief.context && (
                <details
                  data-testid="mission-history-why"
                  className="border border-zinc-800 bg-zinc-950/40 rounded p-3 text-sm font-mono"
                >
                  <summary className="text-zinc-400 uppercase font-black cursor-pointer select-none">
                    History &amp; Why (optional)
                  </summary>
                  <p className="mt-2 text-zinc-300 leading-relaxed break-words">
                    {LEVEL_PEDAGOGY[level.id].brief.context}
                  </p>
                  {LEVEL_READING[level.id]?.history.length > 0 && (
                    <div
                      data-testid="mission-history-reading"
                      className="mt-3 border-t border-zinc-800 pt-2 space-y-1.5"
                    >
                      <div className="text-xs uppercase font-black tracking-widest text-green-500">
                        Related reading in the Archive
                      </div>
                      {LEVEL_READING[level.id].history.map((ref: LevelArticleRef) => (
                        <button
                          key={ref.articleId}
                          type="button"
                          data-testid="mission-history-article"
                          data-article-id={ref.articleId}
                          disabled={!onOpenArticle}
                          onClick={() => onOpenArticle?.(ref.articleId)}
                          className="block w-full text-left text-xs font-mono text-cyan-300 hover:text-green-300 border border-zinc-800 rounded px-2 py-1 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Phrack #{ref.issue} · {ref.title}
                          <span className="text-zinc-500"> — {ref.author}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </details>
              )}
            </div>

            {/* Sticky so INITIATE HACK is always on screen even when the
                briefing is taller than the viewport (liveplay layout note). */}
            <div className="sticky bottom-0 z-10 bg-[#06090e]/95 flex flex-wrap justify-end items-end gap-4 border-t border-zinc-800/80 pt-4 pb-1">
              <button
                ref={acceptRef}
                onClick={() => {
                  synth.init();
                  synth.playUnlock();
                  setVisible(false);
                  setTimeout(onAccept, 200);
                }}
                className="px-10 py-4 bg-gradient-to-r from-green-500 to-cyan-400 text-black font-black uppercase tracking-[0.2em] rounded hover:brightness-110 transition-all text-base shadow-[0_0_25px_rgba(34,197,94,0.4)]"
              >
                INITIATE HACK
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MissionBriefing;
