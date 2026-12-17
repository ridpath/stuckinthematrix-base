import React, { useState, useRef } from 'react';
import { GameState } from '../types';
import { CURRICULUM } from '../levels';
import { synth } from '../utils/audioSynth';

interface ScriptTerminalProps {
  gameState: GameState;
  onApplyHack: (key: string, value: any) => void;
}

const TEMPLATES: Record<string, string> = {
  'AOB Scan': `-- Pattern scan for target value\naobscan("0xDEADBEEF")\nprint("Scan complete")`,
  'Watchdog Lock': `-- Counteract anti-cheat reset\nfreeze("health", 1000)\nprint("Watchdog bypassed")`,
  'Write Field': `-- Direct memory write\nwrite("isAdmin", true)\nwrite("score", 0)\nprint("Fields patched")`,
  'NOP Patch': `-- NOP out the security check\nnop()\nprint("Jump patched: NOP NOP")`,
  'Hack The Planet': `-- Classic 1995 greeting\nprint("HACK THE PLANET")`,
};

// Core process fields, used when a level does not declare them itself.
const CORE_KEYS: Array<{ key: string; label: string; type: string }> = [
  { key: 'health', label: 'PLAYER_HEALTH', type: 'int' },
  { key: 'ammo', label: 'PLAYER_AMMO', type: 'int' },
  { key: 'playerX', label: 'PLAYER_X_COORD', type: 'int' },
  { key: 'isAdmin', label: 'IS_ADMIN', type: 'bool' },
  { key: 'doorLocked', label: 'DOOR_LOCKED', type: 'bool' },
  { key: 'isNopEnabled', label: 'NOP_PATCH_ACTIVE', type: 'bool' },
];

interface ScriptField { key: string; label: string; type: string; offset: number }

// Every field this process exposes: the level's declared symbols plus the core
// globals, parked after the highest declared offset so they cannot collide.
function buildFieldList(gameState: GameState): ScriptField[] {
  const level = CURRICULUM.find(l => l.id === gameState.level);
  const declared = ((level?.memoryLayout || []) as unknown as ScriptField[]).map(m => ({ ...m }));
  const known = new Set(declared.map(m => m.key));
  const highest = declared.reduce((acc, m) => Math.max(acc, m.offset + 4), 0);
  let cursor = Math.ceil(Math.max(0x80, highest) / 0x10) * 0x10;
  const extras: ScriptField[] = [];
  CORE_KEYS.forEach(g => {
    if (known.has(g.key)) return;
    extras.push({ ...g, offset: cursor });
    cursor += 0x10;
  });
  return [...declared, ...extras];
}

const fieldAddress = (gameState: GameState, offset: number) =>
  ((parseInt(gameState.baseAddress, 16) || 0) + offset) >>> 0;

// Safe command parser - no eval, no arbitrary JS execution
// Parses: write(key, val), set(key, val), freeze(key, val), nop(), scan(val), aobscan(pat), print(msg)
function parseAndRun(
  code: string,
  gameState: GameState,
  onApplyHack: (key: string, value: any) => void,
  log: (msg: string, type?: 'info' | 'success' | 'warn' | 'error') => void
) {
  const lines = code.split('\n');
  let executedCount = 0;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('--')) continue;

    // print("message")
    const printMatch = line.match(/^print\s*\(\s*["'](.*)["']\s*\)$/);
    if (printMatch) {
      log(`> ${printMatch[1]}`, 'info');
      executedCount++;
      continue;
    }

    // nop()
    if (/^nop\s*\(\s*\)/.test(line)) {
      onApplyHack('isNopEnabled', !gameState.isNopEnabled);
      log(`> NOP patch ${gameState.isNopEnabled ? 'removed' : 'applied'} at 0x0040100E`, 'success');
      executedCount++;
      continue;
    }

    // scan(value) - searches this process for fields holding that value
    const scanMatch = line.match(/^scan\s*\(\s*(.+?)\s*\)$/);
    if (scanMatch) {
      const val = parseValue(scanMatch[1]);
      if (val === null) {
        log(`> scan: invalid argument: ${scanMatch[1]}`, 'warn');
        continue;
      }
      const fields = buildFieldList(gameState);
      const hits = fields.filter(f => {
        const current = (gameState as any)[f.key];
        return typeof current === 'number' && current === val;
      });
      if (typeof val === 'number') onApplyHack('sortValue1', val);
      if (hits.length === 0) {
        log(`> scan(${JSON.stringify(val)}): no field in this process holds that value`, 'warn');
      } else {
        hits.forEach(h => {
          log(
            `> scan: ${h.label} [${h.type}] = ${(gameState as any)[h.key]} @ 0x${fieldAddress(gameState, h.offset).toString(16).toUpperCase().padStart(8, '0')}`,
            'success'
          );
        });
        log(`> scan: ${hits.length} match(es)`, 'success');
      }
      executedCount++;
      continue;
    }

    // aobscan("pattern") - searches this process for matching field bytes
    const aobMatch = line.match(/^aobscan\s*\(\s*["']?(.+?)["']?\s*\)$/);
    if (aobMatch) {
      const raw = aobMatch[1].replace(/^0x/i, '').replace(/[\s,]/g, '');
      if (!/^[0-9a-fA-F]+$/.test(raw) || raw.length % 2 !== 0) {
        log(`> aobscan: not a byte pattern: ${aobMatch[1]}`, 'warn');
        continue;
      }
      const bytes: number[] = [];
      for (let i = 0; i < raw.length; i += 2) bytes.push(parseInt(raw.substr(i, 2), 16));

      const fields = buildFieldList(gameState);
      const hits = fields.filter(f => {
        const current = (gameState as any)[f.key];
        if (typeof current === 'boolean') return bytes.length >= 1 && bytes[0] === (current ? 1 : 0);
        if (typeof current !== 'number') return false;
        const n = current >>> 0;
        const le = [n & 0xff, (n >> 8) & 0xff, (n >> 16) & 0xff, (n >>> 24) & 0xff];
        return bytes.every((b, i) => le[i] === b);
      });

      // The scanned pattern itself is what several levels track.
      onApplyHack('sortValue1', parseInt(raw.slice(0, 8), 16) || 0);

      if (hits.length === 0) {
        log(`> aobscan(${raw.toUpperCase()}): no match in this process`, 'warn');
      } else {
        hits.forEach(h => {
          log(
            `> aobscan: ${h.label} [${h.type}] @ 0x${fieldAddress(gameState, h.offset).toString(16).toUpperCase().padStart(8, '0')}`,
            'success'
          );
        });
        log(`> aobscan: ${hits.length} match(es) for ${raw.toUpperCase()}`, 'success');
      }
      executedCount++;
      continue;
    }

    // write("key", value) | set("key", value) | freeze("key", value)
    const writeMatch = line.match(/^(?:write|set|freeze|freezeValue)\s*\(\s*["'](\w+)["']\s*,\s*(.+?)\s*\)$/);
    if (writeMatch) {
      const key = writeMatch[1];
      const rawVal = writeMatch[2].trim();
      const val = parseValue(rawVal);
      const cmd = line.startsWith('freeze') ? 'freeze' : 'write';

      if (val === null) {
        log(`> ${cmd}: cannot parse value: ${rawVal}`, 'warn');
        continue;
      }

      // Safety: only allow keys that exist in GameState and are not restricted
      const forbidden = ['isGameOver', 'bsodActive', 'ghostMode', 'agentInterdictionActive', 'chatHistory', 'asmFunctions'];
      if (forbidden.includes(key)) {
        log(`> ${cmd}: key "${key}" is protected`, 'warn');
        continue;
      }

      if (!(key in gameState)) {
        log(`> ${cmd}: unknown field "${key}"`, 'warn');
        continue;
      }

      onApplyHack(key, val);
      log(`> ${cmd}("${key}", ${JSON.stringify(val)}) applied`, 'success');
      executedCount++;
      continue;
    }

    // Unknown command - log it
    if (line.length > 0) {
      log(`> Unknown command: ${line.substring(0, 60)}`, 'warn');
    }
  }

  return executedCount;
}

// Parse a string token into a JS value
function parseValue(raw: string): any {
  const s = raw.trim();
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (s === 'nil' || s === 'null') return null;
  if (/^["'](.*)["']$/.test(s)) return s.slice(1, -1);
  if (/^0x[0-9a-fA-F]+$/.test(s)) return parseInt(s.slice(2), 16);
  if (/^-?\d+(\.\d+)?$/.test(s)) return parseFloat(s);
  if (/^{.*}$/.test(s)) {
    try { return JSON.parse(s.replace(/'/g, '"')); } catch { return null; }
  }
  return null;
}

const ScriptTerminal: React.FC<ScriptTerminalProps> = ({ gameState, onApplyHack }) => {
  const [code, setCode] = useState(gameState.luaScript);
  const [logs, setLogs] = useState<Array<{ text: string; type: 'info' | 'success' | 'warn' | 'error' | 'sys' }>>([
    { text: '[SYS] Matrix Script Engine v2.0 initialized...', type: 'sys' },
    { text: '[SYS] Supported: write(), set(), freeze(), nop(), scan(), aobscan(), print()', type: 'sys' },
  ]);
  const logsEndRef = useRef<HTMLDivElement>(null);

  const updateCode = (next: string) => {
    setCode(next);
    onApplyHack('luaScript', next);
  };

  const addLog = (text: string, type: 'info' | 'success' | 'warn' | 'error' = 'info') => {
    setLogs(prev => [...prev.slice(-99), { text: `[${new Date().toLocaleTimeString()}] ${text}`, type }]);
  };

  const renderHighlightedCode = (input: string) =>
    input.split('\n').map((line, i) => (
      <div key={i} className="leading-relaxed whitespace-pre">
        <span aria-hidden="true" className="text-[var(--cx-text-muted)] select-none w-8 inline-block text-right mr-4 border-r border-[var(--cx-hairline)] pr-2 tabular-nums">
          {i + 1}
        </span>
        {line.split(/(\s+)/).map((token, j) => {
          if (['local', 'function', 'end', 'if', 'then', 'else', 'return', 'while', 'do', 'print', 'write', 'set', 'freeze', 'nop', 'scan', 'aobscan'].includes(token))
            return <span key={j} className="text-purple-400 font-bold">{token}</span>;
          if (token.match(/".*"|'.*'/))
            return <span key={j} className="text-green-400">{token}</span>;
          if (token.match(/^0x[0-9a-fA-F]+$/))
            return <span key={j} className="text-cyan-400">{token}</span>;
          if (token.match(/^\d+(\.\d+)?$/))
            return <span key={j} className="text-blue-400">{token}</span>;
          if (token.match(/--.*/) || token.startsWith('--'))
            return <span key={j} className="text-zinc-500 italic">{token}</span>;
          if (['true', 'false', 'nil'].includes(token))
            return <span key={j} className="text-orange-400">{token}</span>;
          return <span key={j} className="text-zinc-300">{token}</span>;
        })}
      </div>
    ));

  const runScript = () => {
    synth.init();
    const cleanCode = code.trim().toLowerCase();

    // BSOD traps preserved
    if (cleanCode.includes('while true do') && !cleanCode.includes('break')) {
      onApplyHack('bsodActive', true);
      return;
    }
    if (cleanCode.includes('malloc') && cleanCode.includes('1000000000')) {
      onApplyHack('bsodActive', true);
      return;
    }

    // Easter eggs. Match whole words only and never when the script is an
    // actual command: the old substring check let `adm` match inside
    // `isAdmin`, so `write('isAdmin', true)` printed "[ADM] Packet engine
    // loaded." and silently performed no writes (liveplay F9).
    const easterEggs: [string, string][] = [
      ['w00w00', '[w00w00] Security research collective online.'],
      ['adm', '[ADM] Packet engine loaded.'],
      ['cdc', '[cDc] Cult of the Dead Cow archive referenced.'],
      ['l0pht', '[L0pht] Heavy Industries. Making the theoretical practical.'],
      ['joshua', '[WOPR] GREETINGS PROFESSOR FALKEN.'],
      ['global thermonuclear war', '[WOPR] A STRANGE GAME. THE ONLY WINNING MOVE IS NOT TO PLAY.'],
      ['hack the planet', '[ZERO_COOL] HACK THE PLANET!!'],
    ];
    const hasCommand = /(^|[^a-z0-9_])(write|set|scan|freeze|nop|aobscan|print)\s*\(/.test(cleanCode);
    const hasWholeWord = (needle: string) => {
      const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`(^|[^a-z0-9_])${escaped}([^a-z0-9_]|$)`).test(cleanCode);
    };
    if (!hasCommand) {
      for (const [kw, msg] of easterEggs) {
        if (hasWholeWord(kw)) {
          synth.playSuccess();
          setLogs(prev => [...prev, { text: msg, type: 'success' }]);
          return;
        }
      }
    }

    synth.playScan(850);
    setLogs(prev => [...prev, { text: `[${new Date().toLocaleTimeString()}] > Compiling script...`, type: 'info' }]);
    onApplyHack('luaScript', code);
    onApplyHack('scriptRunning', true);

    setTimeout(() => {
      setLogs(prev => [...prev, { text: `[${new Date().toLocaleTimeString()}] > Attaching to process memory...`, type: 'info' }]);
    }, 200);

    setTimeout(() => {
      const executed = parseAndRun(code, gameState, onApplyHack, (msg, type = 'info') => {
        setLogs(prev => [...prev, { text: `[${new Date().toLocaleTimeString()}] ${msg}`, type }]);
      });

      if (executed === 0) {
        setLogs(prev => [...prev, { text: `[${new Date().toLocaleTimeString()}] > No executable commands found.`, type: 'warn' }]);
      } else {
        synth.playSuccess();
        setLogs(prev => [...prev, { text: `[${new Date().toLocaleTimeString()}] > ${executed} command(s) executed.`, type: 'success' }]);
      }

      onApplyHack('scriptRunning', false);
    }, 600);
  };

  const stopScript = () => {
    onApplyHack('scriptRunning', false);
    setLogs(prev => [...prev, { text: `[${new Date().toLocaleTimeString()}] > Process detached. Script halted.`, type: 'warn' }]);
  };

  const clearLogs = () => {
    setLogs([{ text: '[SYS] Log cleared.', type: 'sys' }]);
  };

  // A starting script written for the node the player is actually on.
  const levelInfo = CURRICULUM.find(l => l.id === gameState.level);
  const levelSymbol = levelInfo?.memoryLayout?.[0];
  const levelSnippet = levelSymbol
    ? [
        `-- Node #${String(gameState.level).padStart(2, '0')}: ${levelInfo?.title ?? ''}`,
        `-- ${levelSymbol.label} [${levelSymbol.type}] at base+0x${levelSymbol.offset.toString(16).toUpperCase()}`,
        `scan(${typeof (gameState as any)[levelSymbol.key] === 'number' ? (gameState as any)[levelSymbol.key] : 0})`,
        `write("${levelSymbol.key}", ${levelSymbol.type === 'bool' ? 'true' : String((gameState as any)[levelSymbol.key] ?? 0)})`,
        `print("patched ${levelSymbol.label}")`,
      ].join('\n')
    : [`-- Node #${String(gameState.level).padStart(2, '0')} exposes no symbols`, 'print("nothing to scan")'].join('\n');

  const logTypeStyle: Record<string, string> = {
    sys:     'text-blue-400 border-blue-500',
    info:    'text-zinc-400 border-zinc-700',
    success: 'text-green-400 border-green-500',
    warn:    'text-yellow-400 border-yellow-600',
    error:   'text-red-400 border-red-500',
  };

  return (
    <div className="flex h-full font-mono text-sm bg-[var(--cx-void)]">
      <div className="flex-1 flex flex-col border-r border-[var(--cx-hairline)] relative">
        <div className="p-2 bg-[var(--cx-chassis)] border-b border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi)] flex justify-between items-center gap-2 flex-wrap">
          <span className="text-blue-400 font-bold uppercase tracking-widest flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${gameState.scriptRunning ? 'bg-green-500 shadow-[0_0_6px_#22c55e] bell-led-pulse' : 'bg-blue-500'}`} />
            matrix_script_editor.lua
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              key="this-level"
              type="button"
              onClick={() => updateCode(levelSnippet)}
              className="px-2 py-0.5 text-xs rounded border border-green-700 bg-green-950/50 text-green-300 hover:border-green-500 hover:text-green-200"
            >
              This Level
            </button>
            {Object.entries(TEMPLATES).map(([name, tpl]) => (
              <button
                key={name}
                type="button"
                onClick={() => updateCode(tpl)}
                className="px-2 py-0.5 text-xs rounded border border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-blue-500 hover:text-blue-300"
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 relative overflow-hidden bg-[#0B0E0D]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-12 z-0 bg-[var(--cx-well)] border-r border-[var(--cx-hairline)]" />
          <textarea
            data-testid="script-terminal-input"
            value={code}
            onChange={e => updateCode(e.target.value)}
            className="absolute inset-0 w-full h-full bg-transparent text-transparent caret-white p-4 font-mono text-sm leading-relaxed resize-none whitespace-pre overflow-auto focus:outline-none focus-visible:shadow-[inset_0_0_0_1px_var(--cx-primary-dim)] z-10 pl-16"
            spellCheck={false}
          />
          <div className="absolute inset-0 w-full h-full p-4 pointer-events-none z-0 overflow-auto">
            {renderHighlightedCode(code)}
          </div>
        </div>

        <div className="p-2 flex gap-2 bg-[var(--cx-chassis)] border-t border-[var(--cx-hairline)]">
          <button
            data-testid="script-terminal-deploy"
            onClick={runScript}
            disabled={gameState.scriptRunning}
            className="px-6 py-1.5 border border-green-500 font-bold uppercase transition-all flex items-center gap-2 bg-green-600 text-black shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_1px_0_rgba(0,0,0,0.6)] hover:bg-green-500 active:translate-y-px disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>▶</span> Deploy
          </button>
          <button
            onClick={stopScript}
            className="px-6 py-1.5 border border-red-800/70 text-red-400 font-bold uppercase hover:bg-red-900/20 transition-all"
          >
            ■ Halt
          </button>
        </div>
      </div>

      <div className="w-[min(28rem,42%)] min-w-[16rem] bg-[var(--cx-panel)] flex flex-col shadow-inner">
        <div className="p-2 bg-[var(--cx-chassis)] border-b border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi)] text-zinc-400 uppercase font-bold tracking-wider flex justify-between items-center">
          <span>Output_Terminal</span>
          <button
            onClick={clearLogs}
            className="text-xs px-1.5 py-0.5 border border-zinc-700 rounded hover:border-zinc-500 text-zinc-400 hover:text-zinc-200"
          >
            CLR
          </button>
        </div>
        <div className="bell-session-crt flex-1 min-h-0 flex flex-col bg-[#060908] shadow-[inset_0_0_0_1px_var(--cx-hairline),inset_0_0_24px_rgba(0,0,0,0.8)]">
        <span aria-hidden="true" className="bell-session-scanlines" />
        <div className="flex-1 p-3 overflow-auto custom-scrollbar space-y-1 font-mono">
          {logs.map((log, i) => (
            <div
              key={i}
              className={`text-xs border-l-2 pl-2 ${logTypeStyle[log.type] || logTypeStyle.info}`}
            >
              {log.text}
            </div>
          ))}
          <div ref={logsEndRef} />
          {gameState.scriptRunning && (
            <div className="flex items-center gap-2 text-green-400 animate-pulse mt-4 pt-2 border-t border-zinc-900">
              <div className="w-2 h-2 bg-green-400 rounded-full" />
              <span className="text-xs font-black tracking-widest">EXECUTING_MAIN_LOOP</span>
              <span aria-hidden="true" className="bell-session-cursor" />
            </div>
          )}
        </div>
        </div>

        {/* Quick reference */}
        <div className="border-t border-[var(--cx-hairline)] p-2 bg-[var(--cx-panel)] text-xs text-[var(--cx-text-muted)] space-y-0.5">
          <div className="text-zinc-400 font-bold tracking-[0.18em] mb-1">COMMANDS:</div>
          <div>write(<span className="text-green-500">"key"</span>, <span className="text-blue-400">value</span>)</div>
          <div>freeze(<span className="text-green-500">"key"</span>, <span className="text-blue-400">value</span>)</div>
          <div>nop() <span className="text-[var(--cx-text-muted)]">-- toggle NOP patch</span></div>
          <div>scan(<span className="text-blue-400">value</span>) <span className="text-[var(--cx-text-muted)]">-- scan for value</span></div>
          <div>aobscan(<span className="text-green-500">"pattern"</span>)</div>
          <div>print(<span className="text-green-500">"msg"</span>)</div>
          <div className="pt-1 mt-1 border-t border-[var(--cx-hairline)] text-zinc-400 leading-snug">
            Advanced: write() patches any non-protected field by name, including playerX. The
            level validators still judge the resulting state, so scripts are a real route.
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScriptTerminal;