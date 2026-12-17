import React, { useEffect, useRef, useState } from 'react';

import {
  AUDIO_MANIFEST,
  type LineType,
} from '../../src/data/audio/manifest';
import {
  PRANK_LINES,
  PRANK_START_ID,
  type PrankChoice,
} from '../../src/data/audio/prankLines';
import { PHONE_LINES, type PhoneLine } from '../../src/data/telecom/phoneDirectory';
import { useLineAudio } from '../../src/hooks/useLineAudio';
import {
  identifyLineType,
  reproduceToneSequence,
} from '../../src/telecom/audio/earTraining';

const ENTRY_BY_ID = new Map(AUDIO_MANIFEST.map((entry) => [entry.id, entry]));
const PHONE_LINE_BY_AUDIO_ID = new Map(
  PHONE_LINES.map((line) => [line.audioId, line]),
);

const LINE_TYPE_LABEL: Record<LineType, string> = {
  crossbar: 'XBAR',
  step: 'STEP',
  ess: 'ESS',
  digital: 'DIGITAL',
  operator: 'OPERATOR',
  ani: 'ANI',
  ringback: 'RINGBACK',
  'trunk-congestion': 'TRUNK CONGESTION',
  'blue-box': 'BLUE BOX',
  'red-box': 'RED BOX',
  conference: 'CONFERENCE',
  'time-weather': 'TIME / WEATHER',
  prank: 'PRANK',
};

const PRANK_LINE_LABEL: Record<string, string> = {
  'doorbell-prank-z-joke-line-p3': 'Z JOKE LINE',
  'doorbell-prank-dom-tuffy-1': 'DOM TUFFY 1',
};

const CROSSBAR_LINE =
  PHONE_LINES.find((line) => line.lineType === 'crossbar') ??
  PHONE_LINES.find((line) => line.lineType === 'step');
const DEFAULT_LINE_ID = CROSSBAR_LINE?.audioId ?? PHONE_LINES[0]?.audioId ?? '';

const TRAINING_TARGET_ID = 'doorbell-step-indio-1974';
const TRAINING_TARGET_TYPE = ENTRY_BY_ID.get(TRAINING_TARGET_ID)?.lineType ?? null;
const TRAINING_ANSWERS: { label: string; type: LineType }[] = [
  { label: 'XBAR', type: 'crossbar' },
  { label: 'STEP', type: 'step' },
  { label: 'ESS', type: 'ess' },
  { label: 'DIGITAL', type: 'digital' },
];

const TONE_SEQUENCE = ['2600', 'KP', '2', '1', '2', '1', '2', '1', 'ST'];

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#86F5A0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0D0C]';
const CONTROL = `rounded border px-2.5 py-1.5 text-[11px] font-bold tracking-wide transition-colors ${FOCUS_RING}`;

function lineOptionLabel(line: PhoneLine): string {
  const year = /\((\d{4})\)/.exec(line.label)?.[1];
  const part = /part (\d)/i.exec(line.label)?.[1];
  return [
    line.number,
    LINE_TYPE_LABEL[line.lineType],
    year,
    part ? `part ${part}` : null,
  ]
    .filter((value): value is string => Boolean(value))
    .join(' · ');
}

const PHONE_AUDIO_IDS = new Set(PHONE_LINES.map((line) => line.audioId));

const LINE_SOURCES: Array<{ id: string; label: string }> = [
  ...PHONE_LINES.map((line) => ({ id: line.audioId, label: lineOptionLabel(line) })),
  ...AUDIO_MANIFEST.filter((entry) => !PHONE_AUDIO_IDS.has(entry.id)).map((entry) => ({
    id: entry.id,
    label: `${PRANK_LINE_LABEL[entry.id] ?? entry.id} · ${LINE_TYPE_LABEL[entry.lineType]}`,
  })),
];

export interface LineAnalyzerProps {
  onIdentify?: (lineType: LineType, correct: boolean) => void;
  onClose?: () => void;
}

const LineAnalyzer: React.FC<LineAnalyzerProps> = ({ onIdentify, onClose }) => {
  const { holdLine, playClip, hangUp, isHolding, currentId, lineType } = useLineAudio();

  const [selectedId, setSelectedId] = useState<string>(() =>
    currentId && PHONE_LINE_BY_AUDIO_ID.has(currentId) ? currentId : DEFAULT_LINE_ID,
  );
  const [showTranscript, setShowTranscript] = useState(false);
  const [trainingResult, setTrainingResult] = useState<boolean | null>(null);
  const [toneInput, setToneInput] = useState('');
  const [toneResult, setToneResult] = useState<boolean | null>(null);
  const [prankNodeId, setPrankNodeId] = useState<string | null>(null);
  const [prankLog, setPrankLog] = useState<string[]>([]);

  const firstPrankChoiceRef = useRef<HTMLButtonElement>(null);
  const startPrankButtonRef = useRef<HTMLButtonElement>(null);
  const prankWasActiveRef = useRef(false);

  useEffect(() => {
    if (prankNodeId) {
      prankWasActiveRef.current = true;
      firstPrankChoiceRef.current?.focus();
      return;
    }

    if (prankWasActiveRef.current) {
      prankWasActiveRef.current = false;
      startPrankButtonRef.current?.focus();
    }
  }, [prankNodeId]);

  const displayedId = isHolding && currentId ? currentId : selectedId;
  const displayedEntry = ENTRY_BY_ID.get(displayedId);
  const displayedPhoneLine = PHONE_LINE_BY_AUDIO_ID.get(displayedId);
  const displayedType: LineType | null =
    (isHolding ? lineType : displayedEntry?.lineType) ?? null;
  const displayedLabel =
    displayedPhoneLine?.number ??
    PRANK_LINE_LABEL[displayedId] ??
    displayedId;
  const typeLabel = displayedType ? LINE_TYPE_LABEL[displayedType] : null;
  const trainingTypeLabel = TRAINING_TARGET_TYPE
    ? LINE_TYPE_LABEL[TRAINING_TARGET_TYPE]
    : 'UNKNOWN';
  const transcript = displayedEntry?.transcript;

  const currentPrankNode = prankNodeId ? PRANK_LINES[prankNodeId] : undefined;

  const handleHangUp = () => {
    hangUp();
    setPrankNodeId(null);
  };

  const startPrank = () => {
    hangUp();
    setPrankLog([]);
    setPrankNodeId(PRANK_START_ID);
  };

  const choosePrankChoice = (choice: PrankChoice) => {
    setPrankLog((previous) => [...previous, choice.response]);

    if (choice.audioId) {
      playClip(choice.audioId);
    } else {
      hangUp();
    }

    if (choice.next && PRANK_LINES[choice.next]) {
      setPrankNodeId(choice.next);
      return;
    }

    hangUp();
    setPrankNodeId(null);
  };

  const answerTraining = (answer: LineType) => {
    const correct = identifyLineType(TRAINING_TARGET_ID, answer);
    setTrainingResult(correct);
    onIdentify?.(ENTRY_BY_ID.get(TRAINING_TARGET_ID)?.lineType ?? answer, correct);
  };

  const checkToneSequence = () => {
    const tokens = toneInput.trim().split(/\s+/).filter(Boolean);
    setToneResult(reproduceToneSequence(TONE_SEQUENCE, tokens));
  };

  return (
    <section
      id="line-analyzer"
      data-testid="line-analyzer"
      aria-label="Line analyzer"
      className="custom-scrollbar relative mt-3 max-h-[65vh] w-full min-w-0 max-w-full shrink-0 overflow-y-auto overflow-x-hidden rounded border-2 border-[#2A3530] bg-[#111714] p-3 text-xs text-[#E8DFCC] shadow-xl bell-panel-recessed bell-rack-module sm:p-4 tabular-nums"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2A3530] pb-2 shadow-[0_1px_0_rgba(232,223,204,0.07)]">
        <div className="flex items-center gap-2">
          <span
            className={`inline-block h-2 w-2 rounded-full ${isHolding ? 'bg-[#86F5A0] bell-led-pulse' : 'bg-[#2A3530]'}`}
            aria-hidden="true"
          />
          <h3 className="text-[11px] font-black tracking-[0.22em] text-[#86F5A0] uppercase">
            LINE ANALYZER
          </h3>
          {/* Carrier activity meter (decorative; driven by hold state) */}
          <span className="ml-1 hidden items-center gap-1.5 sm:inline-flex" aria-hidden="true">
            <svg width="12" height="12" viewBox="0 0 12 12" className={isHolding ? 'text-[#86F5A0]' : 'text-[#5A625E]'}>
              <circle cx="2.5" cy="9.5" r="1.4" fill="currentColor" />
              <path d="M2.5 5.5a4 4 0 0 1 4 4M2.5 2a7.5 7.5 0 0 1 7.5 7.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
            <span className="flex h-3 items-end gap-[2px]">
              {[4, 6, 8, 10, 12, 10, 8, 6].map((h, i) => (
                <span
                  key={i}
                  data-on={isHolding ? 'true' : 'false'}
                  className={`bell-carrier-seg ${isHolding ? 'bell-led-pulse' : ''}`}
                  style={{ height: h, animationDelay: isHolding ? `${i * 90}ms` : undefined }}
                />
              ))}
            </span>
          </span>
        </div>
        {onClose ? (
          <button
            onClick={onClose}
            className={`text-[10px] font-bold uppercase tracking-wider text-[#E8DFCC]/55 hover:text-[#F08672] ${FOCUS_RING}`}
          >
            EXIT ANALYZER
          </button>
        ) : null}
      </div>

      <div className="mt-2.5">
        <label
          htmlFor="analyzer-line-select"
          className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#E8DFCC]/60"
        >
          Line source
        </label>
        <select
          id="analyzer-line-select"
          value={selectedId}
          onChange={(event) => setSelectedId(event.target.value)}
          className={`mt-1 w-full min-w-0 rounded border border-[#2A3530] bg-[#0A0D0C] px-2 py-1.5 text-[11px] text-[#86F5A0] ${FOCUS_RING}`}
        >
          {LINE_SOURCES.map((source) => (
            <option key={source.id} value={source.id} title={source.label}>
              {source.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2">
        <div className="min-w-0 rounded border border-[#2A3530] bg-[#0A0D0C] px-2.5 py-1.5">
          <div className="text-[10px] uppercase tracking-wider text-[#E8DFCC]/55">Line</div>
          <div
            className="truncate font-bold text-[#86F5A0]"
            title={displayedEntry?.id ?? displayedId}
          >
            {displayedLabel || '—'}
          </div>
        </div>
        <div className="min-w-0 rounded border border-[#2A3530] bg-[#0A0D0C] px-2.5 py-1.5">
          <div className="text-[10px] uppercase tracking-wider text-[#E8DFCC]/55">Type</div>
          <div className="truncate font-bold text-[#F2B455]" title={displayedType ?? 'unknown'}>
            {typeLabel ?? '—'}
          </div>
        </div>
      </div>

      <p
        role="status"
        className={`mt-2 rounded border px-2.5 py-1 font-bold ${
          isHolding
            ? 'border-[#86F5A0]/50 bg-[#0A0D0C] text-[#86F5A0]'
            : 'border-[#2A3530] bg-[#0A0D0C] text-[#E8DFCC]/60'
        }`}
      >
        {isHolding
          ? `LINE HELD — ${displayedLabel || 'unknown line'}${typeLabel ? ` [${typeLabel}]` : ''}`
          : `LINE IDLE — ${displayedLabel || 'select a line'}`}
      </p>

      <div className="mt-2 flex flex-wrap gap-2">
        {isHolding ? (
          <button
            type="button"
            onClick={handleHangUp}
            className={`${CONTROL} border-[#D3553D] bg-[#D3553D]/25 text-[#E8DFCC] hover:bg-[#D3553D]/40`}
          >
            HANG UP
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              const entry = ENTRY_BY_ID.get(selectedId);
              if (entry && entry.loopable === false) {
                playClip(selectedId);
              } else {
                holdLine(selectedId);
              }
            }}
            disabled={!selectedId}
            className={`${CONTROL} border-[#86F5A0]/60 bg-[#0A0D0C] text-[#86F5A0] hover:bg-[#86F5A0]/15 disabled:cursor-not-allowed disabled:opacity-50`}
          >
            HOLD LINE
          </button>
        )}
        <button
          type="button"
          onClick={() => setShowTranscript((open) => !open)}
          aria-expanded={showTranscript}
          aria-controls="line-transcript"
          className={`${CONTROL} border-[#2A3530] bg-[#0A0D0C] text-[#E8DFCC] hover:border-[#E8DFCC]/60`}
        >
          {showTranscript ? 'HIDE TRANSCRIPT' : 'TRANSCRIPT'}
        </button>
      </div>

      {showTranscript && (
        <div
          id="line-transcript"
          data-testid="line-transcript"
          className="mt-2 rounded border border-[#2A3530] bg-[#0A0D0C] p-2.5"
        >
          <div className="text-[10px] uppercase tracking-wider text-[#E8DFCC]/55">
            Manifest recording text
          </div>
          <p className="mt-1 whitespace-pre-wrap break-words leading-snug text-[#E8DFCC]/90">
            {transcript ?? 'No transcript is recorded for this line.'}
          </p>
        </div>
      )}

      <section aria-labelledby="ear-training-heading" className="mt-3 border-t border-[#2A3530] pt-3">
        <h4
          id="ear-training-heading"
          className="text-[11px] font-bold tracking-[0.16em] text-[#86F5A0] uppercase"
        >
          EAR TRAINING
        </h4>
        <p className="mt-1 text-[#E8DFCC]/75">
          The reference reel is an unidentified switch office. Which line type are
          you hearing?
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => holdLine(TRAINING_TARGET_ID)}
            className={`${CONTROL} border-[#2A3530] bg-[#0A0D0C] text-[#E8DFCC] hover:border-[#86F5A0]`}
          >
            PLAY REFERENCE
          </button>
          {TRAINING_ANSWERS.map((answer) => (
            <button
              key={answer.type}
              type="button"
              onClick={() => answerTraining(answer.type)}
              className={`${CONTROL} border-[#2D6DA6] bg-[#2D6DA6]/20 text-[#E8DFCC] hover:bg-[#2D6DA6]/40`}
            >
              {answer.label}
            </button>
          ))}
        </div>
        {trainingResult !== null && (
          <p
            role="status"
            className={`mt-2 font-bold ${trainingResult ? 'text-[#86F5A0]' : 'text-[#F08672]'}`}
          >
            {trainingResult
              ? `CORRECT — the reference reel is ${trainingTypeLabel}.`
              : 'INCORRECT — listen again.'}
          </p>
        )}
      </section>

      <section aria-labelledby="tone-gate-heading" className="mt-3 border-t border-[#2A3530] pt-3">
        <h4
          id="tone-gate-heading"
          className="text-[11px] font-bold tracking-[0.16em] text-[#F2B455] uppercase"
        >
          TONE GATE
        </h4>
        <p className="mt-1 text-[#E8DFCC]/75">
          Reproduce the blue-box routing sequence: 2600 Hz break, KP, each digit of 212 + inward code 121, ST.
        </p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            checkToneSequence();
          }}
          className="mt-2 flex flex-col gap-2 sm:flex-row"
        >
          <label htmlFor="tone-sequence" className="sr-only">
            Tone sequence
          </label>
          <input
            id="tone-sequence"
            value={toneInput}
            onChange={(event) => setToneInput(event.target.value)}
            placeholder="2600 KP 2 1 2 1 2 1 ST"
            autoComplete="off"
            spellCheck={false}
            className={`min-w-0 flex-1 rounded border border-[#2A3530] bg-[#0A0D0C] px-2 py-1.5 font-mono text-[11px] text-[#86F5A0] placeholder:text-[#E8DFCC]/65 ${FOCUS_RING}`}
          />
          <button
            type="submit"
            className={`${CONTROL} border-[#F2B455]/70 bg-[#F2B455]/15 text-[#F2B455] hover:bg-[#F2B455]/30`}
          >
            CHECK SEQUENCE
          </button>
        </form>
        {toneResult !== null && (
          <p
            role="status"
            className={`mt-2 font-bold ${toneResult ? 'text-[#86F5A0]' : 'text-[#F08672]'}`}
          >
            {toneResult ? 'SEQUENCE ACCEPTED' : 'SEQUENCE REJECTED'}
          </p>
        )}
      </section>

      <section aria-labelledby="prank-heading" className="mt-3 border-t border-[#2A3530] pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4
            id="prank-heading"
            className="text-[11px] font-bold tracking-[0.16em] text-[#F2B455] uppercase"
          >
            PRANK LINE
          </h4>
          {currentPrankNode && (
            <button
              type="button"
              onClick={handleHangUp}
              className={`${CONTROL} border-[#D3553D] bg-[#D3553D]/25 text-[#E8DFCC] hover:bg-[#D3553D]/40`}
            >
              END PRANK CALL
            </button>
          )}
        </div>

        {currentPrankNode ? (
          <>
            <p className="mt-1 text-[#E8DFCC]">{currentPrankNode.prompt}</p>
            <div className="mt-2 grid gap-2">
              {currentPrankNode.choices.map((choice, index) => (
                <button
                  key={choice.label}
                  ref={index === 0 ? firstPrankChoiceRef : undefined}
                  type="button"
                  onClick={() => choosePrankChoice(choice)}
                  className={`${CONTROL} w-full border-[#F2B455]/45 bg-[#0A0D0C] text-left text-[#E8DFCC] hover:border-[#F2B455]`}
                >
                  {choice.label}
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
            <p className="min-w-0 flex-1 text-[#E8DFCC]/75">
              Two vendored prank recordings. Pick up the line and choose your way
              through the call.
            </p>
            <button
              ref={startPrankButtonRef}
              type="button"
              onClick={startPrank}
              className={`${CONTROL} border-[#F2B455]/70 bg-[#F2B455]/15 text-[#F2B455] hover:bg-[#F2B455]/30`}
            >
              START PRANK CALL
            </button>
          </div>
        )}

        {prankLog.length > 0 && (
          <div
            data-testid="prank-log"
            aria-live="polite"
            className="mt-2 max-h-32 space-y-1 overflow-y-auto rounded border border-[#2A3530] bg-[#0A0D0C] p-2 text-[#E8DFCC]/90"
          >
            {prankLog.map((line, index) => (
              <p key={index} className="border-l-2 border-[#F2B455] pl-2 leading-snug">
                {line}
              </p>
            ))}
          </div>
        )}
      </section>
    </section>
  );
};

export default LineAnalyzer;