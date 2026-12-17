import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { GameState } from '../types';
import { levelAmbientIrcHint } from '../src/data/levelPedagogy';
import IrcFurtherReading from './IrcFurtherReading';
import {
  IRC_CONTENT_WARNING,
  IRC_DISCLAIMER,
} from '../src/data/irc/chatterExpansion';
import { IrcEngine } from '../src/services/irc/ircEngine';
import { getLinkDrop, type IrcLinkDrop } from '../src/data/irc/linkDrops';
import { dropMarker } from '../src/services/irc/ircInteractivity';
import {
  IRC_CHANNEL_BUFFER,
  IRC_PLAYER_ID,
  channelModeSet,
  lineIsHiddenByFilter,
  type IrcLine,
  type IrcPersonState,
  type IrcState,
} from '../src/services/irc/ircServer';

interface IRCClientProps {
  gameState: GameState;
  onApplyGameState?: (updater: (prev: GameState) => GameState) => void;
  /** Opens one recovered document in the local Archive reader (never unlocks). */
  onOpenDoc?: (docId: string) => void;
}

const IRC_MIN_W = 208;
const IRC_MAX_W = 720;
const IRC_MIN_H = 128;
const IRC_DEFAULT_W = 340;
const IRC_DEFAULT_H = 300;

function formatClock(ts: number): string {
  try {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '00:00';
  }
}

function nickColor(person: IrcPersonState | undefined, isPlayer: boolean, myColor: string): string {
  if (isPlayer) return myColor;
  if (!person) return 'text-cyan-600';
  if (person.nick === 'Overfien' || person.nick === 'Vulgar') return 'text-yellow-400';
  if (person.groups.includes('legends')) return 'text-purple-400';
  if (person.groups.includes('researchers')) return 'text-blue-400';
  if (person.groups.includes('tutors')) return 'text-emerald-400';
  if (person.groups.includes('phreaks')) return 'text-orange-400';
  if (person.groups.includes('party')) return 'text-pink-400';
  if (person.groups.includes('scene')) return 'text-green-500';
  if (person.groups.includes('security')) return 'text-cyan-400';
  if (person.groups.includes('system')) return 'text-yellow-500';
  if (person.activity === 'lurker') return 'text-zinc-400';
  return 'text-cyan-600';
}

const IRC_COLORS: Record<string, string> = {
  green: 'text-emerald-300',
  cyan: 'text-cyan-300',
  blue: 'text-blue-300',
  sky: 'text-sky-300',
  magenta: 'text-fuchsia-300',
  pink: 'text-pink-300',
  yellow: 'text-yellow-300',
  orange: 'text-orange-300',
  red: 'text-red-300',
  white: 'text-white',
};

const IRCClient: React.FC<IRCClientProps> = ({ gameState, onApplyGameState, onOpenDoc }) => {
  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;
  const onApplyRef = useRef(onApplyGameState);
  onApplyRef.current = onApplyGameState;

  const engineRef = useRef<IrcEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new IrcEngine({
      getGameState: () => gameStateRef.current,
      onApplyGameState: (updater) => onApplyRef.current?.(updater),
      onFilterChange: (filtered) => {
        onApplyRef.current?.((prev) => ({
          ...prev,
          lore: {
            ...prev.lore,
            irc: { ...prev.lore.irc, filtered },
          },
        }));
      },
      ambientHint: (bot) => levelAmbientIrcHint(gameStateRef.current.level, bot),
    });
  }
  const engine = engineRef.current;

  const state: IrcState = useSyncExternalStore(engine.subscribe, engine.getSnapshot, engine.getSnapshot);

  // Sync timeline, handle and filter changes whenever GameState changes.
  useEffect(() => {
    engine.syncGameState(gameState);
  }, [engine, gameState]);

  const [_min, _setMin] = useState<boolean>(
    () => typeof window !== 'undefined' && window.innerWidth < 900,
  );
  const [_warningOpen, _setWarningOpen] = useState<boolean>(() => {
    try {
      return typeof window === 'undefined' || window.localStorage.getItem('bitchx-content-warning-v1') !== '1';
    } catch {
      return true;
    }
  });
  const [_input, _setInput] = useState<string>('');
  const [_myColor] = useState<string>('text-emerald-300');
  const _inputRef = useRef<HTMLInputElement>(null);
  const _logRef = useRef<HTMLDivElement>(null);
  const [_pinned, _setPinned] = useState<boolean>(true);
  const [_unreadBelow, _setUnreadBelow] = useState<number>(0);
  const _lastLineCountRef = useRef<number>(0);
  const _lastBufferRef = useRef<string>(state.activeBuffer);
  const _scrollPosRef = useRef<number>(0);
  const _restoreScrollRef = useRef<boolean>(false);

  const overlayHidden = gameState.agentInterdictionActive || gameState.isGameOver || gameState.phreakingActive;

  useEffect(() => {
    engine.setVisible(!overlayHidden && !_min);
  }, [engine, overlayHidden, _min]);

  useEffect(() => () => {
    engineRef.current?.setVisible(false);
  }, []);

  // Resize / drag window state (preserved from the original BitchX frame).
  const [_sz, _setSz] = useState<{ w: number; h: number }>(() => {
    try {
      const _raw = typeof window !== 'undefined' ? window.localStorage.getItem('bitchx-win-size-v2') : null;
      if (_raw) {
        const _p = JSON.parse(_raw);
        if (typeof _p?.w === 'number' && typeof _p?.h === 'number') {
          const _maxW = Math.min(IRC_MAX_W, Math.max(IRC_MIN_W, window.innerWidth - 176));
          const _cw = Math.min(_maxW, Math.max(IRC_MIN_W, _p.w));
          const _ch = Math.min(Math.max(IRC_MIN_H, window.innerHeight - 190), Math.max(IRC_MIN_H, _p.h));
          return { w: _cw, h: _ch };
        }
      }
    } catch {
      /* no saved size */
    }
    return {
      w: Math.min(
        IRC_MAX_W,
        Math.max(IRC_MIN_W, Math.min(IRC_DEFAULT_W, (typeof window !== 'undefined' ? window.innerWidth : 800) - 176)),
      ),
      h: IRC_DEFAULT_H,
    };
  });
  const [_dragging, _setDragging] = useState<boolean>(false);
  const _maxW = () => Math.min(IRC_MAX_W, Math.max(IRC_MIN_W, (typeof window !== 'undefined' ? window.innerWidth : 800) - 176));
  const _clampW = (_w: number) => Math.min(_maxW(), Math.max(IRC_MIN_W, _w));
  const _clampH = (_h: number) =>
    Math.min(Math.max(IRC_MIN_H, (typeof window !== 'undefined' ? window.innerHeight : 800) - 190), Math.max(IRC_MIN_H, _h));
  const _dragRef = useRef<{ mode: string; x: number; y: number; w: number; h: number } | null>(null);
  const _endDragRef = useRef<(() => void) | null>(null);
  const _userSizedRef = useRef(false);

  const _startResize = (_mode: 'w' | 'h' | 'wh') => (_e: React.PointerEvent) => {
    _e.preventDefault();
    _e.stopPropagation();
    _userSizedRef.current = true;
    _dragRef.current = { mode: _mode, x: _e.clientX, y: _e.clientY, w: _sz.w, h: _sz.h };
    _setDragging(true);
    const onMove = (ev: PointerEvent) => {
      const d = _dragRef.current;
      if (!d) return;
      _setSz({
        w: _clampW(d.mode === 'h' ? d.w : d.w + (ev.clientX - d.x)),
        h: _clampH(d.mode === 'w' ? d.h : d.h + (d.y - ev.clientY)),
      });
    };
    const onUp = () => _endDragRef.current?.();
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    _endDragRef.current = () => {
      _dragRef.current = null;
      _setDragging(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  };

  useEffect(() => {
    try {
      window.localStorage.setItem('bitchx-win-size-v2', JSON.stringify(_sz));
    } catch {
      /* storage blocked */
    }
  }, [_sz]);

  useEffect(() => {
    const onResize = () => {
      _setSz((s) => ({ w: _clampW(s.w), h: _clampH(s.h) }));
      if (window.innerWidth < 900 && !_userSizedRef.current) _setMin(true);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  useEffect(() => () => _endDragRef.current?.(), []);

  const [_pos, _setPos] = useState<{ x: number; y: number } | null>(null);
  const _dragTitleRef = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const _startTitleDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).tagName === 'BUTTON') return;
    e.preventDefault();
    const rect = (e.currentTarget.closest('[data-irc-window]') as HTMLElement)?.getBoundingClientRect();
    _dragTitleRef.current = {
      x: e.clientX,
      y: e.clientY,
      px: rect?.left ?? 16,
      py: rect?.top ?? (window.innerHeight - 300),
    };
    const onMove = (ev: PointerEvent) => {
      if (!_dragTitleRef.current) return;
      _userSizedRef.current = true;
      _setPos({
        x: _dragTitleRef.current.px + (ev.clientX - _dragTitleRef.current.x),
        y: _dragTitleRef.current.py + (ev.clientY - _dragTitleRef.current.y),
      });
    };
    const onUp = () => {
      _dragTitleRef.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const activeBuffer = state.buffers[state.activeBuffer] ?? [];
  const visibleLines = useMemo(
    () => activeBuffer.filter((line) => !lineIsHiddenByFilter(line, state.filter)),
    [activeBuffer, state.filter],
  );

  // Auto-scroll only while pinned to the bottom; otherwise track unread lines.
  // Minimizing unmounts the log, so remember the scroll offset and restore it
  // when the window comes back instead of opening at the top.
  useEffect(() => {
    if (_min) {
      _restoreScrollRef.current = true;
      return;
    }
    const log = _logRef.current;
    if (!log) return;
    const count = visibleLines.length;
    if (_restoreScrollRef.current) {
      _restoreScrollRef.current = false;
      _lastBufferRef.current = state.activeBuffer;
      _lastLineCountRef.current = count;
      if (_pinned) {
        log.scrollTop = log.scrollHeight;
        _setUnreadBelow(0);
      } else {
        const max = Math.max(0, log.scrollHeight - log.clientHeight);
        log.scrollTop = Math.min(_scrollPosRef.current, max);
      }
      _scrollPosRef.current = log.scrollTop;
      return;
    }
    if (_lastBufferRef.current !== state.activeBuffer) {
      _lastBufferRef.current = state.activeBuffer;
      _lastLineCountRef.current = count;
      _setPinned(true);
      _setUnreadBelow(0);
      log.scrollTop = log.scrollHeight;
      _scrollPosRef.current = log.scrollTop;
      return;
    }
    if (count < _lastLineCountRef.current) {
      _lastLineCountRef.current = count;
    }
    if (_pinned) {
      log.scrollTop = log.scrollHeight;
      _scrollPosRef.current = log.scrollTop;
      _setUnreadBelow(0);
    } else if (count > _lastLineCountRef.current) {
      _setUnreadBelow((n) => n + (count - _lastLineCountRef.current));
    }
    _lastLineCountRef.current = count;
  }, [_pinned, _min, state.activeBuffer, visibleLines.length]);

  const handleScroll = () => {
    const log = _logRef.current;
    if (!log) return;
    _scrollPosRef.current = log.scrollTop;
    const atBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 24;
    _setPinned(atBottom);
    if (atBottom) _setUnreadBelow(0);
  };

  const handleInputSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' || !_input.trim()) return;
    const text = _input;
    _setInput('');
    engine.handleInput(text);
    // Keep focus inside the `/further` modal instead of pulling it back to the
    // channel input; closing the shelf restores input focus below.
    if (engine.getSnapshot().furtherOpen !== true) {
      window.requestAnimationFrame(() => _inputRef.current?.focus());
    }
  };

  const furtherOpen = state.furtherOpen === true;
  const focusChannelInput = useCallback(() => {
    // Defer past React's unmount commit so browser focus reset cannot clobber it.
    window.setTimeout(() => {
      if (engine.getSnapshot().furtherOpen !== true) _inputRef.current?.focus();
    }, 0);
  }, [engine]);
  const closeFurtherReading = useCallback(() => {
    engine.setFurtherReadingOpen(false);
    focusChannelInput();
  }, [engine, focusChannelInput]);
  const _wasFurtherOpenRef = useRef(false);
  useEffect(() => {
    // Closing the overlay (Escape, close button, backdrop, or engine helper)
    // returns focus to the channel input when the window is expanded.
    if (_wasFurtherOpenRef.current && !furtherOpen) {
      focusChannelInput();
    }
    _wasFurtherOpenRef.current = furtherOpen;
  }, [furtherOpen, focusChannelInput]);

  const activeQueryPerson = state.queryTarget ? state.people[state.queryTarget] : null;
  const channelModes = state.channels[IRC_CHANNEL_BUFFER]?.modes ?? '+nt';
  const modeSet = channelModeSet(channelModes);
  const channelMember = state.channels[IRC_CHANNEL_BUFFER]?.members[IRC_PLAYER_ID];
  const bufferLabel = activeQueryPerson ? `@${activeQueryPerson.nick}` : '#underground';

  // Only curated drops from linkDrops.ts ever become interactive controls.
  // Plain text, URLs in wire copy and unknown ids stay inert and escaped.
  const openCuratedDrop = (drop: IrcLinkDrop) => {
    if (drop.kind === 'archive' && drop.docId) {
      if (onOpenDoc) {
        onOpenDoc(drop.docId);
      } else {
        engine.appendSystemNotice('Archive window is unavailable in this session.');
      }
      return;
    }
    if (drop.kind === 'bait') {
      engine.appendSystemNotice('dead host in this simulation; nothing was fetched or dialled');
    }
  };

  const renderDropControl = (drop: IrcLinkDrop) => (
    <button
      type="button"
      data-irc-drop={drop.id}
      data-irc-drop-kind={drop.kind}
      onClick={() => openCuratedDrop(drop)}
      title={drop.note ?? drop.label}
      aria-label={
        drop.kind === 'archive'
          ? `Open ${drop.label} in the local Archive`
          : `${drop.label} — dead host, nothing is fetched or dialled`
      }
      className="underline text-cyan-300 hover:text-white cursor-pointer p-0 bg-transparent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyan-300 focus-visible:ring-offset-1 focus-visible:ring-offset-black"
      style={drop.kind === 'bait' ? { wordBreak: 'break-all', textAlign: 'left' } : undefined}
    >
      {drop.label}
    </button>
  );

  const renderWithDrop = (text: string, drop: IrcLinkDrop) => {
    const marker = dropMarker(drop);
    const idx = text.indexOf(marker);
    if (idx >= 0) {
      return (
        <>
          {text.slice(0, idx)}
          {renderDropControl(drop)}
          {text.slice(idx + marker.length)}
        </>
      );
    }
    return (
      <>
        {text} {renderDropControl(drop)}
      </>
    );
  };

  const renderLine = (line: IrcLine) => {
    const time = formatClock(line.ts);
    const base = 'break-words leading-tight mb-1 flex gap-1';
    if (
      line.kind === 'server' ||
      line.kind === 'wire' ||
      line.kind === 'numeric' ||
      line.kind === 'join' ||
      line.kind === 'part' ||
      line.kind === 'quit' ||
      line.kind === 'kick' ||
      line.kind === 'nick' ||
      line.kind === 'mode' ||
      line.kind === 'topic' ||
      line.kind === 'notice'
    ) {
      const drop = line.dropId ? getLinkDrop(line.dropId) : undefined;
      const interactive = drop && (drop.kind === 'bait' || (drop.kind === 'archive' && drop.docId)) ? drop : undefined;
      return (
        <div
          key={line.id}
          data-irc-line=""
          data-irc-line-kind={line.kind}
          className="text-green-500 font-bold italic mb-1 whitespace-pre-wrap"
        >
          {interactive ? renderWithDrop(line.text, interactive) : line.text}
        </div>
      );
    }
    if (line.kind === 'dm-out' || line.kind === 'dm-in') {
      return (
        <div key={line.id} data-irc-line="" className={`${base} text-cyan-200`}>
          <span className="text-zinc-400 tabular-nums shrink-0">[{time}]</span>
          <span className="break-words">{line.text}</span>
        </div>
      );
    }
    if (line.kind === 'action') {
      const person = line.fromId ? state.people[line.fromId] : undefined;
      const color = nickColor(person, line.isPlayer === true, _myColor);
      return (
        <div key={line.id} data-irc-line="" className={`${base} text-zinc-200`}>
          <span className="text-zinc-400 tabular-nums shrink-0">[{time}]</span>
          <span className="text-zinc-400 shrink-0">*</span>
          <span className={`${color} font-bold shrink-0`}>{line.from}</span>
          <span>{line.text}</span>
        </div>
      );
    }
    const person = line.fromId ? state.people[line.fromId] : undefined;
    const color = nickColor(person, line.isPlayer === true, _myColor);
    const member = line.fromId ? state.channels[IRC_CHANNEL_BUFFER]?.members[line.fromId] : undefined;
    const prefix = line.kind === 'say' || line.kind === 'hint' ? (member?.op ? '@' : member?.voice ? '+' : '') : '';
    return (
      <div key={line.id} data-irc-line="" className={base}>
        <span className="text-zinc-400 tabular-nums shrink-0">[{time}]</span>
        <span className={`${color} font-bold shrink-0`}>
          {prefix}&lt;{line.from ?? 'System'}&gt;
        </span>
        <span className={line.kind === 'hint' ? 'text-yellow-200' : line.isPlayer ? 'text-white' : 'text-zinc-300'}>
          {line.text}
        </span>
      </div>
    );
  };

  if (overlayHidden) return null;

  return (
    <>
    <div
      data-irc-window=""
      data-irc-minimized={_min ? 'true' : 'false'}
      data-irc-size={`${_sz.w}x${_sz.h}`}
      data-irc-buffer={state.activeBuffer}
      className={`fixed bg-black border border-zinc-600 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.8),0_12px_28px_rgba(0,0,0,0.7)] z-40 font-mono flex flex-col opacity-90 hover:opacity-100 transition-opacity ${_dragging ? 'opacity-100 select-none' : ''}`}
      style={{
        bottom: _pos ? undefined : '3rem',
        left: _pos ? undefined : '1rem',
        top: _pos ? _pos.y : undefined,
        right: _pos ? undefined : undefined,
        ...(_pos ? { left: _pos.x } : {}),
        width: _min ? 'fit-content' : _sz.w,
        maxWidth: 'calc(100vw - 2rem)',
        height: _min ? undefined : _sz.h,
      }}
    >
      {!_min && (
        <div
          onPointerDown={_startResize('h')}
          title="Drag to change height"
          className="absolute -top-1 left-2 right-2 h-2 z-10 cursor-ns-resize bg-transparent"
        />
      )}
      {!_min && (
        <div
          onPointerDown={_startResize('w')}
          title="Drag to change width"
          className="absolute top-2 -right-1 bottom-2 w-2 z-10 cursor-ew-resize bg-transparent"
        />
      )}
      {!_min && (
        <div
          onPointerDown={_startResize('wh')}
          title="Drag to change size"
          className={`absolute -right-1 -top-1 h-4 w-4 z-20 cursor-nwse-resize border-t border-r ${
            _dragging ? 'border-cyan-300 bg-cyan-400/60' : 'border-zinc-500 hover:border-cyan-400 hover:bg-cyan-400/30'
          }`}
        />
      )}
      <div
        className="bg-blue-900 text-white p-1 font-bold tracking-wide flex justify-between px-2 items-center cursor-move border-b border-blue-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
        onPointerDown={_startTitleDrag}
        onDoubleClick={() => _setMin((m) => !m)}
        title="Drag to move · Double-click to minimize"
      >
        <span className="truncate">BitchX - #underground</span>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[0.5rem]">Modes: {channelModes}</span>
          {!_min && (
            <button
              onClick={() => _setSz({ w: IRC_DEFAULT_W, h: IRC_DEFAULT_H })}
              title="Reset size"
              className="text-[0.5625rem] px-1 leading-none text-white hover:bg-blue-700 border border-blue-600 focus-visible:outline focus-visible:outline-1 focus-visible:outline-cyan-300"
            >
              [□]
            </button>
          )}
          <button
            onClick={() => _setMin((m) => !m)}
            title={_min ? 'Restore' : 'Minimize'}
            className="text-[0.5625rem] px-1 leading-none text-white hover:bg-blue-700 border border-blue-600 focus-visible:outline focus-visible:outline-1 focus-visible:outline-cyan-300"
          >
            {_min ? '[+]' : '[-]'}
          </button>
        </div>
      </div>
      {!_min && _warningOpen && (
        <div
          data-testid="irc-content-warning"
          className="border-b border-yellow-700 bg-yellow-950/80 p-1 text-yellow-200 leading-tight"
          style={{ fontSize: `${Math.max(9, Math.min(16, Math.floor(_sz.h / 26)))}px` }}
        >
          <div className="font-bold">CONTENT WARNING</div>
          <div>{IRC_CONTENT_WARNING}</div>
          <div className="mt-1 text-yellow-300">{IRC_DISCLAIMER}</div>
          <button
            onClick={() => {
              _setWarningOpen(false);
              try {
                window.localStorage.setItem('bitchx-content-warning-v1', '1');
              } catch {
                /* storage blocked */
              }
            }}
            className="mt-1 border border-yellow-500 px-1 text-yellow-100 hover:bg-yellow-800"
          >
            Dismiss warning — show the channel
          </button>
        </div>
      )}
      {!_min && (
        <div
          ref={_logRef}
          data-irc-log=""
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto p-2 space-y-0.5 custom-scrollbar text-zinc-300"
          style={{ fontSize: `${Math.max(9, Math.min(16, Math.floor(_sz.h / 24)))}px` }}
        >
          {visibleLines.map(renderLine)}
        </div>
      )}
      {!_min && !_pinned && _unreadBelow > 0 && (
        <button
          type="button"
          onClick={() => {
            const log = _logRef.current;
            if (log) log.scrollTop = log.scrollHeight;
            _setPinned(true);
            _setUnreadBelow(0);
          }}
          className="border-t border-cyan-900 bg-cyan-950/60 px-2 py-0.5 text-[0.5625rem] text-cyan-300 hover:bg-cyan-900/60"
        >
          {_unreadBelow} new line{_unreadBelow === 1 ? '' : 's'} ↓
        </button>
      )}
      {!_min && (
        <div
          className="bg-[#04060a] border-t border-zinc-600 p-1 flex gap-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
          style={{ fontSize: `${Math.max(9, Math.min(16, Math.floor(_sz.h / 24)))}px` }}
        >
          <span className="text-cyan-400 font-bold shrink-0">
            [{gameState.baseAddress.substring(0, 4)}@matrix] {bufferLabel}
          </span>
          <input
            ref={_inputRef}
            type="text"
            className="bg-transparent border-none outline-none flex-1 min-w-0 text-white"
            placeholder="Type message or @mention bot for help..."
            value={_input}
            onChange={(e) => _setInput(e.target.value)}
            onKeyDown={handleInputSubmit}
            autoComplete="off"
            spellCheck={false}
          />
          <button
            data-testid="irc-filter-toggle"
            onClick={() => engine.toggleFilter()}
            title={state.filter ? 'Show period-authentic explicit chatter' : 'Hide explicit chatter'}
            className="text-[0.5625rem] px-1 leading-none text-white hover:bg-blue-700 border border-blue-600 shrink-0 focus-visible:outline focus-visible:outline-1 focus-visible:outline-cyan-300"
          >
            {state.filter ? '[filter: on]' : '[filter: off]'}
          </button>
        </div>
      )}
      {_min && (
        <div className="bg-[#04060a] border-t border-zinc-700 px-2 py-0.5 text-[0.5rem] text-zinc-400 tabular-nums truncate">
          {activeBuffer.length} lines buffered — press [+] to restore
        </div>
      )}
      {!_min && state.connection === 'offline' && (
        <div className="border-t border-red-900 bg-red-950/50 px-2 py-0.5 text-[0.5625rem] text-red-300">
          Disconnected — type /reconnect to return.
        </div>
      )}
      {!_min && modeSet.m && (
        <div className="border-t border-yellow-900 bg-yellow-950/40 px-2 py-0.5 text-[0.5625rem] text-yellow-300">
          +m: only voiced and operator members may speak.
        </div>
      )}
    </div>
    {furtherOpen && <IrcFurtherReading onClose={closeFurtherReading} />}
    </>
  );
};

export default IRCClient;
