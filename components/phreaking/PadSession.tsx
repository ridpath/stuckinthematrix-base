import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { GameState } from '../../types';
import type { X25File, X25Host, X25Pad } from '../../src/types/telecom';
import { articleForId, x25PhrackFiles } from '../../src/data/archive/phrackIndex';
import { attentionTier, hostResponse } from '../../src/telecom/gov/attention';
import { executePadCommand, type PadSessionState } from '../../src/telecom/pad/commands';
import { parsePadCommand } from '../../src/telecom/pad/parser';
import { hostBanner, resolveNua } from '../../src/telecom/pad/network';
import {
  INVALID_COMMAND,
  LEGACY_NUA_NOT_REACHABLE,
  REMOTE_HOST_REFUSED,
} from '../../src/telecom/pad/errors';
import { cleanArchiveText, cleanArchiveTextRange } from '../../utils/archiveText';
import { applyLoreEvent } from '../../src/services/loreReducer';
import { loreEventBus, type LoreEvent } from '../../src/services/loreEventBus';

/**
 * The X.25 PAD call flow: carrier -> simplified handshake -> PAD prompt ->
 * `call <nua>` -> host banner -> `files`/`read <n>` -> `clr`/hangup.
 *
 * The component owns the terminal transcript, the executor's session snapshot
 * and host-file access. It owns no phone or audio state: the parent lab dials
 * the PAD, plays the modem handshake and drops the line on hangup. Session
 * transitions emit lore events through the pure reducer; attention is only
 * changed by `gov:probe` inside that reducer, never by the UI directly.
 */

export interface PadSessionProps {
  pad: X25Pad;
  gameState: GameState;
  onApplyHack: (keyOrUpdates: string | Partial<GameState>, value?: unknown) => void;
  /** Parent transition: close the session and return the line to dial tone. */
  onHangup: (reason?: string) => void;
}

type PadPhase = 'double_enter' | 'terminal_identifier' | 'terminal_type' | 'command';

const TRANSCRIPT_LIMIT = 500;
const SESSION_TIMEOUT_MS = 900_000;
const PAD_FILE_PAGE_SIZE = 12;
const PAD_READ_PAGE_SIZE = 40;

function tutorialLines(prompt: string): string[] {
  return [
    '',
    '═══════════════════════════════════════════════════════',
    '[ANALYST] First X.25 packet-switching network discovered!',
    '',
    "[NISARGDAEMON] 'You've found the real backbone of the network.'",
    "[NISARGDAEMON] 'PADs connect to NUAs - Network User Addresses.'",
    "[NISARGDAEMON] 'NASA, banks, research labs... all accessible.'",
    '',
    `[TIP] Use 'help' at the ${prompt} prompt to list NUAs`,
    '[TIP] Connect with: call <NUA> (or the legacy c <NUA>)',
    '[TIP] X.25 sessions freeze your watchdog heat',
    '[NOTE] Handshake sequences here are simplified period-style stand-ins; real carrier prompts varied.',
    '',
    '[REFERENCE] See Lena151 Tutorial 21: Packet Switching',
    '═══════════════════════════════════════════════════════',
    '',
  ];
}

function initialPhase(pad: X25Pad): PadPhase {
  if (pad.handshake === 'double_enter') return 'double_enter';
  if (pad.handshake === 'terminal_identifier') return 'terminal_identifier';
  if (pad.handshake === 'terminal_type') return 'terminal_type';
  return 'command';
}

function initialTranscript(pad: X25Pad): string[] {
  const lines = ['[CARRIER DETECTED]', '[CONNECTION ESTABLISHED]', ''];

  if (pad.handshake === 'double_enter') {
    lines.push('[Press ENTER twice for @ prompt]');
  } else if (pad.handshake === 'terminal_identifier') {
    lines.push('terminal identifier?');
  } else if (pad.handshake === 'terminal_type') {
    lines.push('TERMINAL>', 'ENTER TERMINAL TYPE:');
  }

  return lines;
}

function makePadState(pad: X25Pad): PadSessionState {
  return {
    network: pad.network,
    profile: 1,
    params: {},
    connectedNua: null,
    occupancy: 0,
    commandMode: true,
  };
}

/** Stable intel id for a government host disclosure; deduped by the reducer. */
function disclosureId(host: X25Host, fileName: string): string {
  const stem = fileName.replace(/\.[^.]+$/, '');
  return `X25_${host.id.toUpperCase()}_${stem.replace(/[^A-Za-z0-9]+/g, '_')}`;
}

const PadSession: React.FC<PadSessionProps> = ({
  pad,
  gameState,
  onApplyHack,
  onHangup,
}) => {
  const [phase, setPhase] = useState<PadPhase>(() => initialPhase(pad));
  const [transcript, setTranscript] = useState<string[]>(() => initialTranscript(pad));
  const [input, setInput] = useState('');
  const [padState, setPadState] = useState<PadSessionState>(() => makePadState(pad));
  const [connectedHost, setConnectedHost] = useState<X25Host | null>(null);

  const padStateRef = useRef(padState);
  padStateRef.current = padState;
  const connectedHostRef = useRef<X25Host | null>(null);
  const enterCountRef = useRef(0);
  const startedRef = useRef(false);
  const mountedRef = useRef(true);
  const rawDocCacheRef = useRef<Map<string, string>>(new Map());
  const hostFilesCacheRef = useRef<Map<string, X25File[]>>(new Map());
  const transcriptRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Live pointers so handlers always compose against the newest save, even
  // while the parent is re-rendering around us.
  const stateRef = useRef(gameState);
  useEffect(() => {
    stateRef.current = gameState;
  }, [gameState]);
  const onApplyHackRef = useRef(onApplyHack);
  onApplyHackRef.current = onApplyHack;
  const onHangupRef = useRef(onHangup);
  onHangupRef.current = onHangup;

  const commandPrompt = pad.promptChar.trim() === '' ? '@' : pad.promptChar;

  const levelText = useCallback(
    (text: string) => text.replace(/\{\{LEVEL\}\}/g, String(stateRef.current.level || 1)),
    [],
  );

  const append = useCallback((lines: string | string[]) => {
    const batch = Array.isArray(lines) ? lines : [lines];
    setTranscript((previous) => [...previous, ...batch].slice(-TRANSCRIPT_LIMIT));
  }, []);

  // Keep the newest output in view as files/read output arrives (QA N-11).
  useEffect(() => {
    const node = transcriptRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [transcript]);

  /** Original intel files first (stable indices), then the host's Phrack mirror. */
  const filesForHost = useCallback((host: X25Host): X25File[] => {
    const cached = hostFilesCacheRef.current.get(host.id);
    if (cached) return cached;
    const files = [...host.files, ...x25PhrackFiles(host.id)];
    hostFilesCacheRef.current.set(host.id, files);
    return files;
  }, []);

  /**
   * Runs the pure reducer locally for the UI's attention/host decisions, then
   * emits the event on the app-wide bus. App owns the committed transition and
   * applies it functionally, so a same-tick patch cannot be reverted and two
   * lore events cannot overwrite each other.
   */
  const emitLore = useCallback((event: LoreEvent): GameState => {
    const next = applyLoreEvent(stateRef.current, event);
    stateRef.current = next;
    loreEventBus.emit(event);
    return next;
  }, []);

  const commitPadState = useCallback((next: PadSessionState) => {
    padStateRef.current = next;
    setPadState(next);
  }, []);

  // First call: announce the PAD once, unlock the X.25 flag and show the
  // tutorial only on first discovery. The ref guard survives StrictMode's
  // double effect pass.
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const firstDiscovery = !(stateRef.current.discoveredBBS || []).includes(pad.number);
    const after = emitLore({
      type: 'x25:pad-connected',
      padNumber: pad.number,
      network: pad.network,
    });

    if (firstDiscovery) {
      onApplyHackRef.current('phreakingUnlocks', {
        ...(after.phreakingUnlocks || {}),
        x25Discovered: true,
      });
      append(tutorialLines(commandPrompt));
    }
  }, [append, emitLore, pad.network, pad.number]);

  // Old inline session parity: an abandoned PAD call times out after 15 min.
  // The reason travels to the parent so the lab log keeps the timeout context.
  useEffect(() => {
    const timer = setTimeout(() => {
      append('');
      append('[SESSION TIMEOUT - 15 MINUTES]');
      append('[DISCONNECTED]');
      onHangupRef.current('>> [SESSION TIMEOUT - 15 MINUTES]');
    }, SESSION_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [append]);

  const hostContext = { hosts: pad.targets, rng: () => Math.random() };

  const appendHostFiles = (host: X25Host, pageArg = 1) => {
    const files = filesForHost(host);
    const pageCount = Math.max(1, Math.ceil(files.length / PAD_FILE_PAGE_SIZE));
    const page = Math.min(Math.max(1, Math.floor(pageArg) || 1), pageCount);
    append('');
    append(`FILE DIRECTORY (${files.length} files · page ${page}/${pageCount})`);
    files
      .slice((page - 1) * PAD_FILE_PAGE_SIZE, page * PAD_FILE_PAGE_SIZE)
      .forEach((file, offset) => {
        const index = (page - 1) * PAD_FILE_PAGE_SIZE + offset + 1;
        const name = levelText(file.name).padEnd(22);
        const restricted = file.restricted ? '  [RESTRICTED]' : '';
        const desc = file.articleId ? `  ${levelText(file.desc ?? 'PHRACK ARCHIVE').slice(0, 72)}` : '';
        append(`[${index}] ${name}${file.size.padStart(6)}  ${file.date}${restricted}${desc}`);
      });
    append('TYPE: READ <N> [PAGE] · FILES <PAGE> · SEARCH <TERM>');
    if (page < pageCount) append(`PAGE ${page} OF ${pageCount} · TYPE FILES ${page + 1} FOR MORE`);
    append('');
  };

  const searchHostFiles = (host: X25Host, raw: string) => {
    const query = raw.trim().replace(/^(?:search|find)\s*/i, '').trim().toLowerCase();
    append('');
    if (!query) {
      append('USAGE: SEARCH <TERM>');
      return;
    }
    const tokens = query.split(/\s+/).filter(Boolean);
    const files = filesForHost(host);
    const matches: number[] = [];
    files.forEach((file, index) => {
      const article = articleForId(file.articleId);
      const haystack = [
        file.name,
        file.desc ?? '',
        file.content.slice(0, 8).join(' '),
        article?.title ?? '',
        article?.author ?? '',
        article?.tags.join(' ') ?? '',
      ]
        .join(' ')
        .toLowerCase();
      if (tokens.every((token) => haystack.includes(token))) matches.push(index);
    });
    append(`SEARCH "${query}" — ${matches.length} MATCH${matches.length === 1 ? '' : 'ES'}`);
    matches.slice(0, 15).forEach((index) => {
      const file = files[index];
      const label = levelText(file.desc ?? '').slice(0, 68);
      append(`[${index + 1}] ${levelText(file.name).padEnd(22)} ${file.size.padStart(6)}  ${file.date}  ${label}`);
    });
    if (matches.length > 15) append(`[${matches.length - 15} MORE — NARROW THE SEARCH]`);
    if (matches.length > 0) append('TYPE: READ <N> [PAGE]');
    append('');
  };

  const readArticleFile = async (
    host: X25Host,
    file: X25File,
    fileNumber: number,
    pageArg?: number,
  ) => {
    if (
      !file.contentPath ||
      typeof file.lineStart !== 'number' ||
      typeof file.lineEnd !== 'number'
    ) {
      append(`[FILE ERROR] ${levelText(file.name)} has no indexed line range.`);
      return;
    }
    const article = articleForId(file.articleId);
    append('');
    append(
      `=== ${levelText(file.name)}${article ? ` · PHRACK #${article.issue} · ${levelText(article.title)}` : ''} ===`,
    );
    let raw = rawDocCacheRef.current.get(file.contentPath);
    if (raw === undefined) {
      append('[RETRIEVING FILE...]');
      try {
        const response = await fetch(`/docs/${file.contentPath}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        raw = await response.text();
        rawDocCacheRef.current.set(file.contentPath, raw);
      } catch (error: unknown) {
        if (!mountedRef.current) return;
        append(`[FILE ERROR] ${error instanceof Error ? error.message : 'unknown error'}`);
        return;
      }
    }
    if (!mountedRef.current) return;
    const totalLines = file.lineEnd - file.lineStart + 1;
    const totalPages = Math.max(1, Math.ceil(totalLines / PAD_READ_PAGE_SIZE));
    const page = Math.min(Math.max(1, Math.floor(pageArg ?? 1)), totalPages);
    const start = file.lineStart + (page - 1) * PAD_READ_PAGE_SIZE;
    const end = Math.min(file.lineEnd, start + PAD_READ_PAGE_SIZE - 1);
    const lines = cleanArchiveTextRange(raw, start, end, { maxCols: 120 }).map(levelText);
    append(lines);
    append('');
    append(
      page < totalPages
        ? `PAGE ${page}/${totalPages} · TYPE READ ${fileNumber} ${page + 1} FOR NEXT PAGE`
        : `PAGE ${page}/${totalPages} · END OF ARTICLE`,
    );
    append('');

    emitLore({
      type: 'x25:host-file-read',
      hostId: host.id,
      fileName: file.name,
      docId: file.docId,
      collection: file.collection,
      issue: file.issue,
      articleId: file.articleId,
    });
  };

  const readHostFile = (host: X25Host, raw: string) => {
    const match = /^(?:read|cat|type)\s+(\d+)(?:\s+(\d+))?$/i.exec(raw.trim());
    if (!match) {
      append(INVALID_COMMAND);
      return;
    }

    const index = Number(match[1]);
    const pageArg = match[2] ? Number(match[2]) : undefined;
    const file = filesForHost(host)[index - 1];
    if (!file) {
      append('NO SUCH FILE');
      return;
    }

    if (file.contentPath) {
      void readArticleFile(host, file, index, pageArg);
      return;
    }

    append('');
    append(`=== ${levelText(file.name)} ===`);
    const lines = cleanArchiveText(file.content.join('\n'), { maxLines: 200 }).map(levelText);
    append(lines);
    append('');

    emitLore({ type: 'x25:host-file-read', hostId: host.id, fileName: file.name });

    // A restricted file on a government host is a disclosure. The reducer owns
    // intel dedupe, the counter and attention; the UI only emits the
    // transition. Repeat reads keep costing attention (lore F-05); only the
    // first read adds the intel id.
    if (host.kind === 'government' && file.restricted) {
      const intelId = disclosureId(host, file.name);
      const already = (stateRef.current.intel || []).includes(intelId);
      // The internal id is a save key, not terminal output.
      append(
        already
          ? `[GOV DISCLOSURE] ${file.name} repeat access logged — attention rising`
          : `[GOV DISCLOSURE] ${file.name} added to intel`,
      );
      emitLore({ type: 'gov:disclosure', hostId: host.id, intelId });
    }
  };

  const connectHost = (host: X25Host, tier: ReturnType<typeof attentionTier>, response: ReturnType<typeof hostResponse>) => {
    connectedHostRef.current = host;
    setConnectedHost(host);
    commitPadState({ ...padStateRef.current, connectedNua: host.nua });

    // Keep the whole connection report in one transcript entry: the host
    // banner, the identity line and the freeze notice share the screen.
    const lines: string[] = [];
    lines.push(`HOST: ${host.entity.toUpperCase()}`);
    lines.push(...hostBanner(host, tier));
    lines.push('');

    emitLore({
      type: 'x25:nua-connected',
      padNumber: pad.number,
      nua: host.nua,
      hostId: host.id,
    });

    // An X.25 session masks the caller's location at its current heat level.
    const current = stateRef.current;
    if (!current.x25HeatFrozen) {
      const heat = current.watchdogHeat || 0;
      const frozen = { ...current, x25HeatFrozen: true, x25FrozenHeatLevel: heat };
      stateRef.current = frozen;
      onApplyHackRef.current({ x25HeatFrozen: true, x25FrozenHeatLevel: heat });
      lines.push(`[WATCHDOG HEAT FROZEN at ${heat}%]`);
      lines.push('[X.25 SESSION MASKS YOUR LOCATION]');
      lines.push('');
    }

    if (host.achievement) {
      const latest = stateRef.current;
      const achievements = latest.achievements || [];
      if (!achievements.includes(host.achievement)) {
        stateRef.current = {
          ...latest,
          achievements: [...achievements, host.achievement],
        };
        onApplyHackRef.current({ achievements: [...achievements, host.achievement] });
        lines.push(`[ACHIEVEMENT] ${host.achievement}`);
      }
    }

    // `suspicious` is the host noticing the caller; a government host also
    // notices every successful contact. The reducer adds the attention delta
    // through gov:probe. The UI never writes attention itself. This gives the
    // ladder a non-circular low-tier source (lore F-05).
    if (response === 'suspicious') {
      lines.push('[GOV] HOST PROBE LOGGED - ATTENTION RISING');
      lines.push('');
      emitLore({ type: 'gov:probe', hostId: host.id, severity: 'soft' });
    } else if (host.kind === 'government' && response === 'normal') {
      lines.push('[GOV] CONTACT LOGGED - ATTENTION RISING');
      lines.push('');
      emitLore({ type: 'gov:probe', hostId: host.id, severity: 'soft' });
    }

    append(lines.join('\n'));
  };

  const handleCall = (nua: string) => {
    const state = padStateRef.current;
    if (state.connectedNua !== null) {
      const result = executePadCommand({ kind: 'call', nua }, state, hostContext);
      append(result.lines);
      return;
    }

    const tier = attentionTier(stateRef.current.attention ?? 0);
    const exact = pad.targets.find(
      (host) => host.nua.toLowerCase() === nua.toLowerCase(),
    );
    const exactResponse = exact ? hostResponse(exact, tier, stateRef.current) : null;

    // Exact burned hosts trap before occupancy: the network is already
    // watching this caller, so the line never reaches the ordinary draw.
    if (exact && exactResponse === 'trap') {
      append(hostBanner(exact, tier));
      append('');
      append('[GOV] TRAP LINE - THE NETWORK KNOWS YOU');
      append('');
      emitLore({ type: 'gov:probe', hostId: exact.id, severity: 'hard' });
      return;
    }

    const resolution = resolveNua(nua, pad.targets, {
      refuse: exactResponse === 'refuse',
      rng: () => Math.random(),
    });

    if (resolution.reason === 'incomplete') {
      append(resolution.lines);
      // Legacy PAD script compatibility: older callers expect the network
      // failure wording alongside the pinned ADDRESS INCOMPLETE literal.
      append(LEGACY_NUA_NOT_REACHABLE);
      return;
    }

    if (resolution.reason === 'congested' || !resolution.host) {
      append(resolution.lines);
      return;
    }

    if (resolution.reason === 'refused') {
      // A refusal is final: do not follow it with a welcome/login banner
      // (QA N-11).
      append(resolution.lines);
      append('');
      return;
    }

    // A truncated (prefix) call still reaches a host. Its response decides
    // admission: a hunted/burned government host refuses or traps the cluster
    // instead of letting the caller through on a partial address.
    const response = hostResponse(resolution.host, tier, stateRef.current);
    if (response === 'trap') {
      append(hostBanner(resolution.host, tier));
      append('');
      append('[GOV] TRAP LINE - THE NETWORK KNOWS YOU');
      append('');
      emitLore({ type: 'gov:probe', hostId: resolution.host.id, severity: 'hard' });
      return;
    }
    if (response === 'refuse') {
      append(REMOTE_HOST_REFUSED);
      append('');
      return;
    }

    append(resolution.lines);
    connectHost(resolution.host, tier, response);
  };

  const handlePadCommand = (raw: string) => {
    const word = raw.split(/\s+/, 1)[0].toLowerCase();
    const host = connectedHostRef.current;

    if (host && (word === 'files' || word === 'ls' || word === 'dir')) {
      const pageMatch = /^(?:files|ls|dir)(?:\s+(\d+))?\s*$/i.exec(raw.trim());
      appendHostFiles(host, pageMatch?.[1] ? Number(pageMatch[1]) : 1);
      return;
    }
    if (host && (word === 'search' || word === 'find')) {
      searchHostFiles(host, raw);
      return;
    }
    if (host && (word === 'read' || word === 'cat' || word === 'type')) {
      readHostFile(host, raw);
      return;
    }
    if (word === 'disconnect' || word === 'disc') {
      append('');
      append('[DISCONNECTED]');
      onHangupRef.current();
      return;
    }

    // `c <nua>` is the command the original lab and the Lena151 material use;
    // the pinned parser accepts `call <nua>`, so the UI translates the alias.
    const normalized = raw.replace(/^c\s+/i, 'call ');
    const command = parsePadCommand(normalized);

    if (command.kind === 'call') {
      handleCall(command.nua);
      return;
    }

    const result = executePadCommand(command, padStateRef.current, hostContext);
    append(result.lines);

    if (command.kind === 'help') {
      append('');
      append('AVAILABLE NUAs:');
      pad.targets.forEach((target) => {
        append(`  ${target.nua.padEnd(10)} - ${target.entity}`);
      });
      append('');
    }

    if (result.disconnected) {
      connectedHostRef.current = null;
      setConnectedHost(null);
    }
    commitPadState(result.state);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const raw = input.trim();
    setInput('');

    if (phase === 'double_enter') {
      if (raw !== '') {
        enterCountRef.current = 0;
        append(`[IGNORED] ${raw}`);
        return;
      }
      enterCountRef.current += 1;
      if (enterCountRef.current >= 2) {
        enterCountRef.current = 0;
        append('');
        append(`${commandPrompt} `);
        setPhase('command');
      }
      return;
    }

    if (phase === 'terminal_identifier') {
      if (raw === '') return;
      append(raw);
      if (raw.toLowerCase() === 'a') {
        append('please log in:');
        append('');
        append(`${commandPrompt} `);
        setPhase('command');
      } else {
        append('invalid');
        append('terminal identifier?');
      }
      return;
    }

    if (phase === 'terminal_type') {
      if (raw === '') return;
      append(raw);
      append('');
      append(`${commandPrompt} `);
      setPhase('command');
      return;
    }

    if (raw === '') return;
    append(`${commandPrompt} ${raw}`);
    handlePadCommand(raw);
  };

  const placeholder = (() => {
    if (phase === 'double_enter') return 'Press ENTER twice...';
    if (phase === 'terminal_identifier') return "Terminal ID (try 'a')...";
    if (phase === 'terminal_type') return 'Terminal type (e.g., VT100)...';
    return "c <NUA> / call <nua> · stat · files [page] · search <term> · read <n> [page] · clr · help";
  })();

  const promptLabel = (() => {
    if (phase === 'double_enter') return '[ENTER]';
    if (phase === 'terminal_identifier') return 'TERMINAL ID:';
    if (phase === 'terminal_type') return 'TERMINAL TYPE:';
    return commandPrompt;
  })();

  return (
    <section
      className="bell-pad-screen flex min-h-0 w-full max-w-full flex-1 flex-col overflow-hidden p-2 font-mono text-xs"
      style={{ color: '#67e8f9', backgroundColor: '#020617' }}
      aria-label="X.25 PAD session"
    >
      <div className="bell-pad-header flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-cyan-900 pb-1">
        <span className="font-bold uppercase tracking-widest"><span className="bell-status-led bell-led-pulse" aria-hidden="true" />{pad.name}</span>
        <span className="bell-pad-statusline text-[0.6875rem] tabular-nums">
          {pad.number} · {connectedHost ? 'HOST CONNECTED' : 'COMMAND MODE'}
        </span>
      </div>

      <div className="bell-session-crt min-h-[120px] flex-1 flex flex-col">
        <div className="bell-session-scanlines" aria-hidden="true" />
        <div className="bell-session-vignette" aria-hidden="true" />
        <div
          ref={transcriptRef}
          data-testid="pad-transcript"
          className="custom-scrollbar bell-session-scroll min-h-0 flex-1 overflow-y-auto overflow-x-hidden whitespace-pre-wrap break-words py-1 text-[0.6875rem] leading-snug"
          style={{ textShadow: '0 0 3px rgba(34, 211, 238, 0.45)' }}
        >
          {transcript.map((line, index) => (
            <div
              key={index}
              className="bell-session-line whitespace-pre-wrap break-words"
              style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
            >
              {line}
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={submit} className="bell-terminal-prompt-row shrink-0 border-t border-cyan-900 pt-1">
        <div className="rounded border border-cyan-800 bg-cyan-950/20 p-2">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-[0.625rem]">
            <span className="font-bold tracking-wider opacity-90">{promptLabel}</span>
            <button
              type="button"
              onClick={() => {
                append('');
                append('[DISCONNECTED]');
                onHangupRef.current();
              }}
              className="rounded border border-red-800 px-2 py-0.5 text-red-400 hover:text-red-300"
            >
              DISCONNECT
            </button>
          </div>
          <input
            data-testid="pad-input"
            aria-label="PAD command input"
            autoFocus
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={placeholder}
            autoComplete="off"
            spellCheck={false}
            className="bell-terminal-prompt w-full max-w-full rounded border border-cyan-900 bg-black px-2 py-1 font-mono text-xs text-cyan-300 outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-1 focus-visible:ring-offset-black"
          />
          <button
            type="submit"
            className="mt-1 w-full rounded bg-cyan-900 px-2 py-1 font-bold text-cyan-200 hover:bg-cyan-800"
          >
            SEND
          </button>
        </div>
      </form>
    </section>
  );
};

export default PadSession;
