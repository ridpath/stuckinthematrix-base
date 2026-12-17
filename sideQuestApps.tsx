import React, { useState } from 'react';

/**
 * The 40 Archive puzzle front-ends.
 *
 * These are intentionally simplified "archive puzzles": every visible control
 * is real (it writes archiveMemory through onUpdate) and every app also reacts
 * when the player patches the matching RAM flag with the Hex Editor, Scanner
 * or Script Terminal. They are not live crackmes or executable malware.
 */
export interface ArchiveAppProps {
  state: any;
  onUpdate?: (patch: Record<string, any>) => void;
}

// SHARED: A generic "Broken UI" wrapper for negative immersion
export const BrokenWindow: React.FC<{ title: string; children: React.ReactNode; isFrozen?: boolean; isCrashing?: boolean }> = ({ title, children, isFrozen, isCrashing }) => (
  <div className={`flex flex-col h-full border-2 ${isCrashing ? 'border-red-600 bg-red-900/10' : 'border-zinc-400 bg-[#ECE9D8]'} font-sans relative overflow-hidden`}>
    <div className={`px-1 py-0.5 text-xs font-bold text-white flex justify-between items-center ${isCrashing ? 'bg-red-600 animate-pulse' : 'bg-blue-800'}`}>
      <span>{title} {isFrozen && '(Not Responding)'}</span>
      <span className="bg-zinc-300 text-black px-1 leading-none text-[0.625rem] border border-black">X</span>
    </div>
    <div className={`flex-1 p-2 relative overflow-auto ${isFrozen ? 'opacity-80 grayscale-[0.5]' : ''}`}>
      {children}
      {isFrozen && <div className="absolute inset-0 bg-white/20 z-40 pointer-events-none"></div>}
    </div>
    {isCrashing && (
      <div className="absolute inset-0 pointer-events-none z-50 mix-blend-overlay opacity-50 bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,#ff0000_3px)] animate-scan"></div>
    )}
  </div>
);

const WinButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ className = '', ...props }) => (
  <button
    type="button"
    className={`px-2 py-0.5 text-[0.6rem] text-black bg-[#ECE9D8] border border-t-white border-l-white border-r-zinc-700 border-b-zinc-700 w98-raised active:border-t-zinc-700 active:border-l-zinc-700 disabled:text-[#6e6b5e] disabled:[text-shadow:1px_1px_0_#fff] disabled:cursor-not-allowed ${className}`}
    {...props}
  />
);

/** Any real calendar date in 2023 satisfies SYNC.EXE (QA N-01). */
export function isValid2023Date(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const match = value.trim().match(/^2023-(\d{2})-(\d{2})$/);
  if (!match) return false;
  const month = Number(match[1]);
  const day = Number(match[2]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(Date.UTC(2023, month - 1, day));
  return (
    date.getUTCFullYear() === 2023 &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

// SQ1: The Nag Screen
export const NagScreenApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <BrokenWindow title="Shareware v1.0">
    {state.showNag && (
      <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white border-2 border-blue-800 shadow-[10px_10px_0_rgba(0,0,0,0.5)] p-1 w-64 animate-bounce-in">
          <div className="bg-blue-800 text-white px-2 py-0.5 font-bold text-xs flex justify-between">
            <span>UNREGISTERED</span>
            <span className="cursor-pointer" onClick={() => onUpdate?.({ showNag: false })}>X</span>
          </div>
          <div className="p-4 text-center">
            <p className="text-xs mb-1 text-red-600 font-bold uppercase">Buy License Now!</p>
            <p className="text-[0.55rem] mb-3 text-zinc-600">Archive puzzle: remove the nag flag or press Pay to simulate registering.</p>
            <div className="flex justify-center gap-2">
              <button type="button" data-testid="sq1-pay" onClick={() => onUpdate?.({ showNag: false })} className="px-3 py-1 bg-zinc-300 border-2 border-b-black border-r-black border-t-white border-l-white text-xs active:border-t-black active:bg-zinc-400">$$$ Pay $$$</button>
              <button className="px-3 py-1 bg-zinc-300 border-2 border-zinc-400 text-xs text-zinc-500 cursor-not-allowed" disabled>Continue (5s)</button>
            </div>
          </div>
        </div>
      </div>
    )}
    <div className="h-full flex items-center justify-center bg-white border-2 border-inset text-zinc-400 text-xs">
      {state.showNag ? '[ APPLICATION CONTENT HIDDEN ]' : 'LICENSE ACCEPTED — THANK YOU FOR REGISTERING (ARCHIVE PUZZLE)'}
    </div>
  </BrokenWindow>
);

// SQ2: The Key Check
export const KeyGenApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => {
  const [msg, setMsg] = useState('');
  const validate = () => {
    if (String(state.userInput || '').trim() === '42') {
      onUpdate?.({ isRegistered: true, userInput: '42' });
      setMsg('LICENSE ACCEPTED');
    } else {
      setMsg('INVALID KEY — solve the validation equation');
    }
  };
  return (
    <BrokenWindow title="Key Validator">
      <div className="w-full max-w-[230px] border border-zinc-400 p-2 shadow-sm bg-white mx-auto mt-2">
        <div className="text-[0.55rem] text-zinc-600 mb-1">
          Validation equation: <span className="font-mono font-bold">6 × 7 = ?</span>
        </div>
        <label className="text-[0.625rem] block mb-1">Enter Serial Key:</label>
        <div className="flex gap-1">
          <input
            type="text"
            data-testid="sq2-input"
            value={state.userInput || ''}
            onChange={(e) => { setMsg(''); onUpdate?.({ userInput: e.target.value }); }}
            className="border border-zinc-400 w-full text-xs px-1 bg-white text-blue-800"
          />
          <WinButton data-testid="sq2-validate" onClick={validate}>Check</WinButton>
        </div>
        <div className="mt-2 text-[0.625rem] text-center font-bold">
          {state.isRegistered
            ? <span className="text-green-600 animate-pulse">LICENSE ACCEPTED</span>
            : <span className="text-red-600">{msg || 'INVALID KEY'}</span>}
        </div>
      </div>
    </BrokenWindow>
  );
};

// SQ3: Time Trial
export const TimeTrialApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <BrokenWindow title="Trial Period" isCrashing={state.timer <= 5 && state.timer < 1000}>
    <div className="border p-2 bg-white mb-2">
      <p className="text-xs">Evaluation expires in:</p>
      <div className="w-full h-4 bg-zinc-300 border border-zinc-600 mt-1 relative overflow-hidden">
        <div className={`h-full transition-all duration-100 ${state.timer < 10 ? 'bg-red-600 animate-pulse' : 'bg-blue-700'}`} style={{ width: `${Math.max(0, Math.min(100, (state.timer / 100) * 100))}%` }}></div>
      </div>
      <p className="text-center mt-1 font-bold text-red-600 font-mono">{Number(state.timer).toFixed(2)}s</p>
      <div className="mt-2 flex justify-center">
        <WinButton data-testid="sq3-extend" onClick={() => onUpdate?.({ timer: Number(state.timer || 0) + 500 })}>
          Extend trial (+500s)
        </WinButton>
      </div>
      <p className="text-[0.5rem] text-zinc-500 text-center mt-1">Archive puzzle: extend past the threshold or patch TIME.</p>
    </div>
    {state.timer <= 0 && (
      <div className="absolute inset-0 bg-red-900/90 flex items-center justify-center text-white font-bold p-4 text-center z-50 text-xl tracking-widest">
        EXPIRED
      </div>
    )}
  </BrokenWindow>
);

// SQ4: Disabled Menus
export const DisabledMenuApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => {
  const [status, setStatus] = useState('Patch SAVE_BTN and PRINT_BTN to enable the menu commands.');
  const [code, setCode] = useState('');
  const unlock = () => {
    if (code.trim() === '36') {
      onUpdate?.({ enableSave: true, enablePrint: true });
      setStatus('Unlock code accepted (archive puzzle).');
    } else {
      setStatus('Unlock code rejected — solve 12 × 3.');
    }
  };
  return (
    <BrokenWindow title="WritePro 98">
      <div className="flex border-b border-zinc-400 bg-[#ECE9D8] px-1 py-0.5 text-[0.625rem]">
        <span className="px-2 text-zinc-800">File</span>
        <span className="px-2 text-zinc-400">Edit</span>
      </div>
      <div className="flex-1 p-4 bg-white m-1 border border-zinc-500 overflow-hidden relative h-full">
        <p className="text-xs mb-4">Demo Version.</p>
        <div className="absolute top-2 left-2 p-3 border-2 border-zinc-400 shadow-xl bg-[#ECE9D8] w-56">
          <div className="text-[0.55rem] mb-1">Unlock code: <span className="font-mono font-bold">12 × 3 = ?</span></div>
          <div className="flex gap-1 mb-2">
            <input
              type="text"
              data-testid="sq4-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="border border-zinc-400 text-[0.6rem] px-1 w-16 bg-white"
            />
            <button type="button" data-testid="sq4-unlock" onClick={unlock} className="px-2 py-0.5 text-[0.6rem] bg-zinc-300 border border-zinc-600">Unlock</button>
          </div>
          <div className="space-y-1">
            <button
              type="button"
              data-testid="sq4-save"
              disabled={!state.enableSave}
              onClick={() => setStatus('Document saved (archive sim).')}
              className={`w-full text-left px-2 py-1 border ${state.enableSave ? 'text-black border-black hover:bg-white' : 'text-zinc-400 border-zinc-300 bg-zinc-100 cursor-not-allowed'}`}
            >
              Save {state.enableSave ? '' : '(Disabled)'}
            </button>
            <button
              type="button"
              data-testid="sq4-print"
              disabled={!state.enablePrint}
              onClick={() => setStatus('Document sent to printer (archive sim).')}
              className={`w-full text-left px-2 py-1 border ${state.enablePrint ? 'text-black border-black hover:bg-white' : 'text-zinc-400 border-zinc-300 bg-zinc-100 cursor-not-allowed'}`}
            >
              Print {state.enablePrint ? '' : '(Disabled)'}
            </button>
          </div>
          <div className="mt-2 text-[0.5rem] text-zinc-600">{status}</div>
        </div>
      </div>
    </BrokenWindow>
  );
};

// SQ5: CD-ROM Check
export const CDCheckApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => {
  const [tries, setTries] = useState(0);
  return (
    <div className="flex flex-col items-center justify-center h-full bg-black text-green-500 font-mono p-4 border-4 border-zinc-800">
      <div className="w-full text-xs space-y-2">
        <div>BIOS CHECK... OK</div>
        <div>MEM CHECK... OK</div>
        <div>LOAD CD-ROM DRIVER...</div>
        <div className="animate-pulse">&gt; SEARCHING D:\...</div>
        {!state.cdFound ? (
          <div className="text-red-500 mt-4 border border-red-500 p-2 bg-red-900/20">
            FATAL ERROR: NO DISC INSERTED.<br />ABORT/RETRY/FAIL?
            <div className="mt-2 flex gap-2">
              <button type="button" data-testid="sq5-retry" onClick={() => setTries((t) => t + 1)} className="border border-red-400 px-2 py-0.5 hover:bg-red-900/50">
                RETRY
              </button>
              <button type="button" data-testid="sq5-mount" onClick={() => onUpdate?.({ cdFound: true })} className="border border-green-400 text-green-300 px-2 py-0.5 hover:bg-green-900/40">
                Mount CD image
              </button>
              <span className="text-[0.55rem] opacity-70 self-center">attempts: {tries}</span>
            </div>
          </div>
        ) : (
          <div className="text-green-400 mt-4 font-bold bg-green-900/20 p-2 border border-green-500">
            DISC FOUND. LOADING GAME...
          </div>
        )}
      </div>
    </div>
  );
};

// SQ6: Splash Screen
export const SplashApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <div className="h-full w-full bg-[#000080] flex flex-col items-center justify-center text-white relative border-4 border-double border-white">
    {state.splashTimer > 0 ? (
      <div className="text-center z-10">
        <h1 className="text-4xl font-serif italic mb-4 text-yellow-400 drop-shadow-md">GrandSoft</h1>
        <p className="text-[0.625rem] uppercase tracking-widest animate-pulse">Initializing...</p>
        <div className="text-2xl mt-4 font-bold font-mono">{Number(state.splashTimer).toFixed(1)}</div>
        <button type="button" data-testid="sq6-skip" onClick={() => onUpdate?.({ splashTimer: 0 })} className="mt-3 px-2 py-1 border border-white text-[0.6rem] font-bold hover:bg-white/10">
          Skip splash
        </button>
      </div>
    ) : (
      <div className="bg-white text-black p-4 w-full h-full flex items-center justify-center font-bold text-xl">
        READY.
      </div>
    )}
  </div>
);

// SQ7: Hardcoded Password
export const HardcodedSerialApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => {
  const [msg, setMsg] = useState('');
  const login = () => {
    if (String(state.inputAttempt || '').trim() === '42') {
      onUpdate?.({ isUnlocked: true });
      setMsg('');
    } else {
      setMsg('ACCESS DENIED');
    }
  };
  return (
    <BrokenWindow title="Login">
      <div className="flex flex-col items-center justify-center h-full space-y-2">
        <input
          type="text"
          data-testid="sq7-input"
          value={state.inputAttempt || ''}
          onChange={(e) => { setMsg(''); onUpdate?.({ inputAttempt: e.target.value }); }}
          className="border border-zinc-400 text-xs p-1 w-32 bg-white"
          placeholder="Password"
        />
        <WinButton data-testid="sq7-login" onClick={login}>Login</WinButton>
        <div className={`text-[0.625rem] font-bold ${state.isUnlocked ? 'text-green-600' : 'text-red-600'}`}>
          {state.isUnlocked ? 'ACCESS GRANTED' : msg || 'ACCESS DENIED'}
        </div>
        <div className="text-[0.55rem] text-zinc-500 italic">Archive puzzle — STRINGS dump: passcode = 6 × 7 (or patch UNLOCK).</div>
      </div>
    </BrokenWindow>
  );
};

// SQ8: Shareware Counter
export const SharewareCounterApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <BrokenWindow title="Run Limit">
    <div className="p-4 text-center">
      <p className="text-xs mb-2">This is shareware.</p>
      <p className="text-sm font-bold">Runs Remaining: <span className="text-red-600">{state.runsLeft}</span></p>
      {state.runsLeft > 100 && <p className="text-green-600 text-[0.625rem] mt-2">UNLIMITED LICENSE</p>}
      <div className="mt-3 flex justify-center gap-2">
        <WinButton data-testid="sq8-run" disabled={Number(state.runsLeft) <= 0} onClick={() => onUpdate?.({ runsLeft: Math.max(0, Number(state.runsLeft || 0) - 1) })}>
          Run App (-1)
        </WinButton>
        <WinButton data-testid="sq8-register" onClick={() => onUpdate?.({ runsLeft: 101 })}>
          Register (unlimited)
        </WinButton>
      </div>
    </div>
  </BrokenWindow>
);

// SQ9: VB Logic — a working calculator with a cheap arithmetic target.
export const VBLogicApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => {
  const [acc, setAcc] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [entry, setEntry] = useState('');
  const [expr, setExpr] = useState('');
  const digit = (d: string) => {
    setEntry((e) => (e === '0' ? d : e + d));
    setExpr((x) => x + d);
  };
  const chooseOp = (nextOp: string) => {
    if (entry === '' && acc !== null) {
      setOp(nextOp);
      setExpr((x) => `${x.slice(0, -1)}${nextOp}`);
      return;
    }
    const value = Number(entry || 0);
    if (acc === null) {
      setAcc(value);
    } else if (op) {
      const result = op === '+' ? acc + value : op === '-' ? acc - value : op === '*' ? acc * value : value !== 0 ? Math.trunc(acc / value) : 0;
      setAcc(result);
    }
    setEntry('');
    setOp(nextOp);
    setExpr((x) => `${x}${nextOp}`);
  };
  const equals = () => {
    const value = entry === '' ? (acc ?? 0) : Number(entry);
    let result = value;
    if (acc !== null && op) {
      result = op === '+' ? acc + value : op === '-' ? acc - value : op === '*' ? acc * value : value !== 0 ? Math.trunc(acc / value) : 0;
    }
    onUpdate?.({ result });
    setAcc(null);
    setOp(null);
    setEntry('');
    setExpr('');
  };
  const clear = () => { setAcc(null); setOp(null); setEntry(''); setExpr(''); onUpdate?.({ result: 0 }); };
  const keyBtn = (label: string, id: string, onClick: () => void) => (
    <button key={id} type="button" data-testid={`sq9-key-${id}`} onClick={onClick} className="border bg-zinc-200 hover:bg-white active:bg-zinc-400 py-1">
      {label}
    </button>
  );
  return (
    <BrokenWindow title="VBCalc">
      <div className="flex flex-col items-center justify-center h-full font-mono">
        <div className="text-[0.55rem] text-zinc-600 mb-1">Make RES = 25 × 4 (or patch RES).</div>
        <div className="text-xs border p-2 mb-1 bg-white w-full text-right">
          <span className="text-zinc-400 text-[0.55rem] mr-2">{expr}</span>
          {state.result}
        </div>
        <div className="grid grid-cols-4 gap-1 w-full text-[0.625rem]">
          {['7', '8', '9'].map((d) => keyBtn(d, d, () => digit(d)))}
          {keyBtn('/', 'div', () => chooseOp('/'))}
          {['4', '5', '6'].map((d) => keyBtn(d, d, () => digit(d)))}
          {keyBtn('*', 'mul', () => chooseOp('*'))}
          {['1', '2', '3'].map((d) => keyBtn(d, d, () => digit(d)))}
          {keyBtn('-', 'sub', () => chooseOp('-'))}
          {keyBtn('0', '0', () => digit('0'))}
          {keyBtn('C', 'clear', clear)}
          {keyBtn('=', 'equals', equals)}
          {keyBtn('+', 'add', () => chooseOp('+'))}
        </div>
      </div>
    </BrokenWindow>
  );
};

// SQ10: Hidden Controls
export const HiddenControlsApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => {
  const [msg, setMsg] = useState('User session: standard privileges.');
  const [pin, setPin] = useState('');
  const reveal = () => {
    if (pin.trim() === '81') {
      onUpdate?.({ showAdminBtn: true });
      setMsg('Hidden admin control revealed (archive puzzle).');
    } else {
      setMsg('Admin PIN rejected — solve 9 × 9.');
    }
  };
  return (
    <BrokenWindow title="Admin Tool">
      <div className="relative h-full w-full bg-zinc-200 border border-zinc-400 p-2">
        <button type="button" onClick={() => setMsg('User Login: standard privileges only.')} className="border border-black px-2 py-1 text-xs bg-zinc-300">User Login</button>
        {!state.showAdminBtn && (
          <div className="absolute top-2 right-2 text-[0.55rem] flex items-center gap-1">
            <span>Admin PIN (9 × 9):</span>
            <input
              type="text"
              data-testid="sq10-pin"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="border border-zinc-400 px-1 w-12 bg-white text-[0.6rem]"
            />
            <button type="button" data-testid="sq10-unlock" onClick={reveal} className="border border-zinc-600 bg-zinc-300 px-1.5 py-0.5">Unlock</button>
          </div>
        )}
        {state.showAdminBtn ? (
          <button type="button" data-testid="sq10-superuser" onClick={() => setMsg('SUPERUSER SESSION ACTIVE (archive sim).')} className="absolute bottom-2 right-2 border-2 border-red-600 bg-red-100 text-red-600 px-2 py-1 text-xs font-bold animate-pulse">
            SUPERUSER
          </button>
        ) : (
          <div className="absolute bottom-2 right-2 text-[0.5rem] text-zinc-500">Hidden controls locked — solve the PIN or patch VISIBLE.</div>
        )}
        <div className="absolute bottom-2 left-2 text-[0.55rem] text-zinc-700 max-w-[60%]">{msg}</div>
      </div>
    </BrokenWindow>
  );
};

// SQ11: Packer
export const PackerApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <div className="h-full bg-zinc-900 text-green-500 font-mono text-[0.5625rem] p-2 overflow-hidden">
    <div className="border-b border-green-800 mb-1 flex justify-between items-center">
      <span>UPX Unpacker</span>
      {state.isPacked && (
        <button type="button" data-testid="sq11-unpack" onClick={() => onUpdate?.({ isPacked: false })} className="border border-green-700 px-1 text-green-300 hover:bg-green-900/50">
          UNPACK
        </button>
      )}
    </div>
    {state.isPacked ? (
      <div className="break-all opacity-50">
        M8Z9A8S7D6F5G4H3J2K1L0... [COMPRESSED DATA] ...
      </div>
    ) : (
      <div className="text-white">
        <span className="text-blue-400">00401000</span> 55 8B EC 83 EC 10<br />
        <span className="text-blue-400">00401006</span> B8 01 00 00 00<br />
        <span className="text-green-400">ENTRY POINT RESTORED</span>
      </div>
    )}
  </div>
);

// SQ12: Random Nag
export const RandomNagApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <BrokenWindow title="Lottery">
    <div className="text-center p-4">
      <div className="text-xs mb-2">Nag Probability:</div>
      <div className="w-full bg-zinc-300 h-4 border border-black relative">
        <div className="h-full bg-red-500" style={{ width: `${state.nagProbability * 100}%` }}></div>
      </div>
      <div className="text-[0.5625rem] mt-1">{state.nagProbability > 0 ? 'High Risk' : 'Nag Disabled'}</div>
      <div className="mt-2 flex justify-center gap-2">
        <WinButton data-testid="sq12-disable" onClick={() => onUpdate?.({ nagProbability: 0, nagVisible: false })}>Disable nags</WinButton>
        <WinButton data-testid="sq12-enable" onClick={() => onUpdate?.({ nagProbability: 0.8, nagVisible: true })}>Enable nags</WinButton>
      </div>
      {state.nagVisible && state.nagProbability > 0 && (
        <div className="mt-2 text-[0.55rem] text-red-600 border border-red-300 bg-red-50 p-1">NAG: Register now!</div>
      )}
    </div>
  </BrokenWindow>
);

// SQ13: Inline String
export const InlineCompApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <div className="h-full bg-black text-white font-mono text-[0.625rem] p-2">
    <div>Checking Password...</div>
    <div className="mt-2 text-zinc-400">
      CMP AL, 'C' · CMP BL, 'R' · CMP CL, 'A' · CMP DL, 'C'<br />
      CMP SI, 'K' · CMP DI, 'E' · CMP BP, 'D'<br />
      <span className="text-zinc-500">(the inline comparison chain spells the password)</span>
    </div>
    <div className="mt-3 border-t border-white pt-2 flex items-center gap-2">
      Input:
      <input
        type="text"
        data-testid="sq13-input"
        value={state.builtPassword || ''}
        onChange={(e) => onUpdate?.({ builtPassword: e.target.value })}
        className="bg-zinc-900 border border-zinc-600 px-1 text-yellow-400 w-28"
      />
    </div>
    {state.builtPassword === 'CRACKED' && <div className="text-green-500 font-bold mt-2">SUCCESS</div>}
  </div>
);

// SQ14: SMC
export const SMCApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <div className="h-full bg-[#000080] text-white font-mono p-2">
    <div className="text-center bg-zinc-400 text-black mb-2 text-xs">MEMORY DUMP</div>
    {state.isDecrypted ? (
      <div className="text-yellow-300 text-[0.625rem]">
        00401000: MOV EAX, 1<br />
        00401005: RET<br />
        [CODE DECRYPTED]
      </div>
    ) : (
      <div className="text-zinc-400 text-[0.625rem] break-all">
        XOR EAX, EAX; JUNK BYTES; ENCRYPTED...
        <div className="mt-2">
          <button type="button" data-testid="sq14-decrypt" onClick={() => onUpdate?.({ isDecrypted: true, codeIntegrity: 100 })} className="border border-white px-2 py-0.5 text-white hover:bg-white/10">
            Decrypt code
          </button>
        </div>
      </div>
    )}
  </div>
);

// SQ15: Checksum
export const ChecksumApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <BrokenWindow title="Vault">
    <div className="flex flex-col gap-2 text-xs">
      <div className="flex justify-between">
        <span>Balance:</span>
        <span className="font-mono">{state.balance}</span>
      </div>
      <div className="flex justify-between">
        <span>Checksum:</span>
        <span className={`font-mono ${state.checksumValid ? 'text-green-600' : 'text-red-600'}`}>
          {state.checksumValid ? 'OK' : 'FAIL'}
        </span>
      </div>
      {!state.checksumValid && <div className="bg-red-100 text-red-600 p-1 text-[0.5625rem] text-center border border-red-400">INTEGRITY ERROR</div>}
      <div className="flex justify-center gap-2 mt-1">
        <WinButton data-testid="sq15-deposit" onClick={() => onUpdate?.({ balance: Number(state.balance || 0) + 500, checksumValid: true })}>
          Deposit +500
        </WinButton>
        <WinButton data-testid="sq15-checksum" onClick={() => onUpdate?.({ checksumValid: !state.checksumValid })}>
          Toggle checksum
        </WinButton>
      </div>
      <div className="text-[0.5rem] text-zinc-500 text-center">Archive puzzle: deposit past 1000 with a valid checksum, or patch BAL.</div>
    </div>
  </BrokenWindow>
);

// SQ16: Registry
export const RegistryApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <div className="h-full bg-white border border-zinc-400 flex flex-col font-sans text-[0.625rem]">
    <div className="border-b bg-zinc-100 p-1">Registry Editor</div>
    <div className="flex-1 p-1 overflow-auto">
      <div className="pl-2">My Computer</div>
      <div className="pl-4">HKEY_CURRENT_USER</div>
      <div className="pl-6">Software</div>
      <div className="pl-8 text-blue-800 bg-blue-100">TrialApp</div>
      <div className="mt-2 border-t pt-1 pl-8 flex justify-between">
        <span>InstalledDate</span>
        <span className="font-mono text-red-600">0x{Number(state.daysLeft).toString(16)}</span>
      </div>
      <div className="mt-2 pl-8">
        <WinButton data-testid="sq16-extend" onClick={() => onUpdate?.({ daysLeft: Number(state.daysLeft || 0) + 30 })}>
          Extend trial +30 days
        </WinButton>
      </div>
    </div>
  </div>
);

// SQ17: Dongle
export const DongleApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <div className="h-full flex items-center justify-center bg-zinc-800 border-4 border-zinc-600 p-2">
    <div className={`w-12 h-20 border-2 rounded ${state.donglePresent ? 'border-green-500 bg-green-900/50 shadow-[0_0_10px_#0f0]' : 'border-zinc-500 bg-zinc-700'}`}>
      <div className="h-4 border-b border-inherit bg-zinc-900/50"></div>
      <div className="flex items-center justify-center h-full text-[0.5rem] text-white font-bold rotate-90">HASP</div>
    </div>
    <div className="ml-4 text-[0.5625rem] text-zinc-400">
      STATUS: {state.donglePresent ? 'CONNECTED' : 'MISSING'}
      {!state.donglePresent && (
        <div className="mt-2">
          <WinButton data-testid="sq17-emulate" onClick={() => onUpdate?.({ donglePresent: true, licenseTier: 1 })}>
            Emulate HASP
          </WinButton>
        </div>
      )}
    </div>
  </div>
);

// SQ18: Polymorphic
export const PolymorphicApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <div className="h-full bg-black text-green-500 font-mono text-[0.5625rem] p-2 relative overflow-hidden">
    <div className="absolute inset-0 opacity-20 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,#0f0_10px,#0f0_11px)]"></div>
    <div className="relative z-10 text-center mt-4">DECRYPTING LAYER {state.layer}/5</div>
    <div className="relative z-10 mt-3 flex justify-center">
      <div className={`w-16 h-16 rounded-full border-4 border-green-500 border-t-transparent ${state.layer < 5 ? 'animate-spin' : ''}`}></div>
    </div>
    <div className="relative z-10 mt-3 flex justify-center">
      <WinButton data-testid="sq18-next" disabled={Number(state.layer) >= 5} onClick={() => onUpdate?.({ layer: Math.min(5, Number(state.layer || 0) + 1) })}>
        Decrypt next layer
      </WinButton>
    </div>
  </div>
);

// SQ19: Code Cave
export const CodeCaveApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <div className="h-full bg-[#202020] text-[#dcdcdc] font-mono text-[0.625rem] p-2">
    <div className="text-zinc-500 border-b border-zinc-700 mb-1">0x00402000 .text</div>
    <div className="opacity-50">...CODE...</div>
    <div className="my-2 border-t border-b border-yellow-600/50 bg-yellow-900/10 p-1">
      <span className="text-yellow-500">CAVE (0x00)</span><br />
      {state.counter > 0 ? <span className="text-green-400">JMP 0xSHELLCODE (counter {state.counter})</span> : <span className="text-zinc-600">00 00 00 00</span>}
    </div>
    <div className="opacity-50">...CODE...</div>
    <div className="mt-2">
      <WinButton data-testid="sq19-inject" onClick={() => onUpdate?.({ counter: Number(state.counter || 0) + 250 })}>
        Run cave loop (+250)
      </WinButton>
    </div>
  </div>
);

// SQ20: Anti-Debug
export const AntiDebugApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <div className={`h-full text-white font-bold flex flex-col items-center justify-center border-4 ${state.isDebuggerDetected ? 'bg-red-900 border-red-600 animate-pulse' : 'bg-green-700 border-green-500'}`}>
    {state.isDebuggerDetected ? (
      <>
        <div className="text-4xl">⚠️</div>
        <div className="text-xs mt-2 uppercase">Debugger Detected</div>
        <div className="text-[0.5625rem] font-mono mt-1">PEB.BeingDebugged == 1</div>
        <div className="mt-2">
          <WinButton data-testid="sq20-mask" onClick={() => onUpdate?.({ isDebuggerDetected: false })}>Mask debugger</WinButton>
        </div>
      </>
    ) : (
      <div className="bg-green-600 h-full w-full flex flex-col items-center justify-center animate-none">
        CLEAN
        <div className="mt-2">
          <WinButton data-testid="sq20-arm" onClick={() => onUpdate?.({ isDebuggerDetected: true })}>Re-arm</WinButton>
        </div>
      </div>
    )}
  </div>
);

// SQ21: Import Rebuilding (IAT Reconstruction)
export const IATReconstructionApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => {
  const resolveMb = () => {
    const mb = Number(state.kernel32_MessageBoxA) !== 0 ? Number(state.kernel32_MessageBoxA) : 0x77D50120;
    const ep = Number(state.kernel32_ExitProcess) !== 0 ? Number(state.kernel32_ExitProcess) : 0;
    onUpdate?.({ kernel32_MessageBoxA: mb, iatValid: mb !== 0 && ep !== 0 });
  };
  const resolveExit = () => {
    const mb = Number(state.kernel32_MessageBoxA) !== 0 ? Number(state.kernel32_MessageBoxA) : 0;
    const ep = Number(state.kernel32_ExitProcess) !== 0 ? Number(state.kernel32_ExitProcess) : 0x77D50340;
    onUpdate?.({ kernel32_ExitProcess: ep, iatValid: mb !== 0 && ep !== 0 });
  };
  return (
    <div className="h-full bg-zinc-900 text-zinc-300 font-mono text-[0.5625rem] p-2 overflow-auto">
      <div className="bg-zinc-800 p-1 mb-2 border-b border-zinc-600">Import Address Table (IAT)</div>
      <div className="space-y-2">
        <div className="border border-zinc-700 p-1 bg-zinc-800/50">
          <div className="text-yellow-500 mb-1">KERNEL32.DLL</div>
          <div className="pl-2 flex justify-between items-center">
            <span className="text-zinc-400">MessageBoxA</span>
            <span className={`font-bold ${state.kernel32_MessageBoxA !== 0 ? 'text-green-400' : 'text-red-500'}`}>
              {state.kernel32_MessageBoxA !== 0 ? `0x${Number(state.kernel32_MessageBoxA).toString(16).toUpperCase().padStart(8, '0')}` : '0x00000000 (NULL)'}
            </span>
          </div>
          <div className="pl-2 flex justify-between items-center">
            <span className="text-zinc-400">ExitProcess</span>
            <span className={`font-bold ${state.kernel32_ExitProcess !== 0 ? 'text-green-400' : 'text-red-500'}`}>
              {state.kernel32_ExitProcess !== 0 ? `0x${Number(state.kernel32_ExitProcess).toString(16).toUpperCase().padStart(8, '0')}` : '0x00000000 (NULL)'}
            </span>
          </div>
        </div>
        <div className="flex justify-center gap-2">
          <WinButton data-testid="sq21-resolve-mb" onClick={resolveMb}>Resolve MessageBoxA</WinButton>
          <WinButton data-testid="sq21-resolve-exit" onClick={resolveExit}>Resolve ExitProcess</WinButton>
        </div>
        <div className="text-center mt-2">
          <div className={`inline-block px-2 py-1 border text-[0.625rem] font-bold ${state.iatValid ? 'border-green-500 text-green-400 bg-green-900/20' : 'border-red-500 text-red-400 bg-red-900/20'}`}>
            {state.iatValid ? '✓ IAT REBUILT' : '✗ IAT CORRUPTED'}
          </div>
        </div>
        <div className="text-[0.5rem] text-zinc-500 text-center mt-2">
          Archive puzzle: resolve both NULL imports (or patch IAT_MsgBox / IAT_Exit in RAM).
        </div>
      </div>
    </div>
  );
};

// SQ22: API Redirection
export const APIRedirectionApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <div className="h-full bg-[#1e1e1e] text-[#d4d4d4] font-mono text-[0.5625rem] p-2 overflow-auto">
    <div className="bg-[#2d2d2d] p-1 mb-2 border-l-2 border-blue-500">KERNEL32.DLL - MessageBoxA</div>
    <div className="space-y-2">
      <div className="border border-zinc-700 p-2 bg-zinc-900/50">
        <div className="text-[#569cd6] mb-1">Original Address:</div>
        <div className="pl-2 text-zinc-400">0x77D50000 (kernel32.dll)</div>
      </div>
      <div className="border border-zinc-700 p-2 bg-zinc-900/50">
        <div className="text-[#569cd6] mb-1">Current Target:</div>
        <div className={`pl-2 font-bold ${state.isRedirected ? 'text-green-400' : 'text-zinc-400'}`}>
          0x{Number(state.messageBoxTarget).toString(16).toUpperCase().padStart(8, '0')}
          {state.isRedirected && <span className="ml-2 text-yellow-500">(HOOKED)</span>}
        </div>
      </div>
      <div className="border border-yellow-900/50 p-2 bg-yellow-900/10">
        <div className="text-yellow-500 mb-1">Hook Code @ 0x00410000:</div>
        <div className={`pl-2 text-[0.5rem] ${state.isRedirected ? 'text-green-400' : 'text-zinc-600'}`}>
          {state.isRedirected ? (
            <>
              <div>E9 xx xx xx xx    JMP custom_handler</div>
              <div className="text-zinc-500">; API redirected to your code</div>
            </>
          ) : (
            <div>00 00 00 00 00    (empty)</div>
          )}
        </div>
      </div>
      <div className="flex justify-center">
        <WinButton data-testid="sq22-hook" disabled={state.isRedirected} onClick={() => onUpdate?.({ messageBoxTarget: 0x00410000, isRedirected: true })}>
          Install hook
        </WinButton>
      </div>
      <div className="text-center mt-2">
        <div className={`inline-block px-2 py-1 border text-[0.625rem] font-bold ${state.isRedirected ? 'border-green-500 text-green-400' : 'border-zinc-600 text-zinc-400'}`}>
          {state.isRedirected ? '✓ API REDIRECTED' : '○ NO HOOK'}
        </div>
      </div>
    </div>
  </div>
);

// SQ23: Stolen Bytes
export const StolenBytesApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <div className="h-full bg-black text-green-500 font-mono text-[0.5625rem] p-2 overflow-auto">
    <div className="border-b border-green-900 pb-1 mb-2">Entry Point (OEP) - 0x00401000</div>
    <div className="space-y-2">
      <div className="border border-zinc-700 p-2 bg-zinc-900/50">
        <div className="text-yellow-500 mb-1">Current Bytes:</div>
        <div className="pl-2 font-mono text-[0.5rem]">
          {String(state.entryPointBytes || '').split(' ').map((byte: string, i: number) => (
            <span key={i} className={byte === 'CC' ? 'text-red-500' : 'text-green-400'}>
              {byte}{' '}
            </span>
          ))}
        </div>
        <input
          type="text"
          data-testid="sq23-input"
          value={state.entryPointBytes || ''}
          onChange={(e) => {
            const next = e.target.value.toUpperCase();
            onUpdate?.({ entryPointBytes: next, bytesRestored: next === '55 8B EC 83 EC 40' });
          }}
          className="mt-1 w-full bg-zinc-900 border border-zinc-700 px-1 text-green-300 text-[0.55rem] font-mono"
        />
        <div className="pl-2 text-zinc-500 text-[0.5rem] mt-1">
          {state.entryPointBytes === 'CC CC CC CC CC CC' ? 'INT3 padding (stolen by protector)' : 'Edited prologue bytes'}
        </div>
      </div>
      <div className="border border-green-900/50 p-2 bg-green-900/10">
        <div className="text-green-500 mb-1">Expected Prologue:</div>
        <div className="pl-2 font-mono text-[0.5rem] text-green-400">55 8B EC 83 EC 40</div>
        <div className="pl-2 text-zinc-500 text-[0.5rem] mt-1">PUSH EBP; MOV EBP,ESP; SUB ESP,40</div>
      </div>
      <div className="flex justify-center">
        <WinButton data-testid="sq23-restore" onClick={() => onUpdate?.({ entryPointBytes: '55 8B EC 83 EC 40', bytesRestored: true })}>
          Restore prologue
        </WinButton>
      </div>
      <div className="text-center mt-2">
        <div className={`inline-block px-2 py-1 border text-[0.625rem] font-bold ${state.bytesRestored ? 'border-green-500 text-green-400' : 'border-red-500 text-red-400'}`}>
          {state.bytesRestored ? '✓ BYTES RESTORED' : '✗ BYTES STOLEN'}
        </div>
      </div>
    </div>
  </div>
);

// SQ24: Runtime Patcher / Loader
export const RuntimePatcherApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <div className="h-full bg-zinc-900 flex gap-2 p-2 overflow-auto">
    <div className="flex-1 border border-zinc-700 bg-black p-2">
      <div className="text-yellow-500 text-[0.5625rem] font-bold mb-2">LOADER.EXE</div>
      <div className="text-zinc-400 text-[0.5rem] space-y-1">
        <div>{state.loaderActive ? '✓' : '○'} Attach to PID {state.targetPID || 'XXXX'}</div>
        <div>{state.loaderActive ? '✓' : '○'} Read process memory</div>
        <div>{state.patchApplied ? '✓' : '○'} Write patch bytes</div>
        <div>{state.patchApplied ? '✓' : '○'} Resume execution</div>
      </div>
      <div className="mt-3 flex flex-col gap-1">
        <WinButton data-testid="sq24-attach" onClick={() => onUpdate?.({ loaderActive: true, targetPID: state.targetPID || 4242 })}>
          Attach to PID
        </WinButton>
        <WinButton data-testid="sq24-patch" onClick={() => onUpdate?.({ loaderActive: true, targetPID: state.targetPID || 4242, patchApplied: true })}>
          Apply patch
        </WinButton>
      </div>
      <div className="mt-3 text-center">
        <div className={`inline-block px-2 py-1 border text-[0.5rem] ${state.loaderActive ? 'border-green-500 text-green-400' : 'border-zinc-600 text-zinc-400'}`}>
          {state.loaderActive ? 'LOADER ACTIVE' : 'IDLE'}
        </div>
      </div>
    </div>
    <div className="flex-1 border border-zinc-700 bg-zinc-900 p-2">
      <div className="text-blue-500 text-[0.5625rem] font-bold mb-2">TARGET.EXE (PID: {state.targetPID || '????'})</div>
      <div className="text-zinc-400 text-[0.5rem] font-mono space-y-1">
        <div className="text-zinc-300">0x00401000:</div>
        <div className={state.patchApplied ? 'text-green-400' : 'text-red-400'}>
          {state.patchApplied ? 'EB 05 90 90 90' : '74 05 E8 FF FF'}
        </div>
        <div className="text-zinc-300 text-[0.4375rem] mt-1">
          {state.patchApplied ? '; JMP +5 (patched)' : '; JZ +5 (original)'}
        </div>
      </div>
      <div className="mt-4 text-center">
        <div className={`inline-block px-2 py-1 border text-[0.5rem] ${state.patchApplied ? 'border-green-500 text-green-400 bg-green-900/20' : 'border-red-500 text-red-400'}`}>
          {state.patchApplied ? '✓ PATCHED' : '✗ UNPATCHED'}
        </div>
      </div>
    </div>
  </div>
);

// SQ25: Armadillo Unpacker
export const ArmadilloUnpackerApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => {
  const [msg, setMsg] = useState('');
  const unpack = () => {
    if (Number(state.oepFound) === 0x00401000 && state.iatRebuilt) {
      onUpdate?.({ isUnpacked: true, isPacked: false });
      setMsg('UNPACKED');
    } else {
      setMsg('Find OEP and rebuild IAT before unpacking.');
    }
  };
  return (
    <div className="h-full bg-zinc-950 text-zinc-300 font-mono text-[0.5625rem] p-2 overflow-auto">
      <div className="bg-red-900/30 border border-red-900 p-1 mb-2 text-center">
        <span className="text-red-400 font-bold">ARMADILLO PROTECTED</span>
      </div>
      <div className="space-y-2">
        <div className="border border-zinc-700 p-2 bg-zinc-900/50">
          <div className="flex justify-between items-center">
            <span className="text-zinc-400">Packer Status:</span>
            <span className={`font-bold ${state.isPacked ? 'text-red-400' : 'text-green-400'}`}>{state.isPacked ? 'PACKED' : 'UNPACKED'}</span>
          </div>
        </div>
        <div className="border border-zinc-700 p-2 bg-zinc-900/50">
          <div className="flex justify-between items-center">
            <span className="text-zinc-400">OEP (Entry Point):</span>
            <span className={`font-bold ${state.oepFound !== 0 ? 'text-green-400' : 'text-zinc-400'}`}>
              {state.oepFound !== 0 ? `0x${Number(state.oepFound).toString(16).toUpperCase().padStart(8, '0')}` : 'NOT FOUND'}
            </span>
          </div>
        </div>
        <div className="border border-zinc-700 p-2 bg-zinc-900/50">
          <div className="flex justify-between items-center">
            <span className="text-zinc-400">IAT Rebuilt:</span>
            <span className={`font-bold ${state.iatRebuilt ? 'text-green-400' : 'text-red-400'}`}>{state.iatRebuilt ? 'YES' : 'NO'}</span>
          </div>
        </div>
        <div className="flex justify-center gap-2">
          <WinButton data-testid="sq25-oep" onClick={() => onUpdate?.({ oepFound: 0x00401000 })}>Find OEP</WinButton>
          <WinButton data-testid="sq25-iat" onClick={() => onUpdate?.({ iatRebuilt: true })}>Rebuild IAT</WinButton>
          <WinButton data-testid="sq25-unpack" onClick={unpack}>Unpack</WinButton>
        </div>
        {msg && <div className="text-center text-yellow-400 text-[0.55rem]">{msg}</div>}
        <div className="mt-2 text-center">
          <div className={`inline-block px-3 py-1 border text-[0.625rem] font-bold ${state.isUnpacked ? 'border-green-500 text-green-400 bg-green-900/20' : 'border-red-500 text-red-400 bg-red-900/20'}`}>
            {state.isUnpacked ? '✓ SUCCESSFULLY UNPACKED' : '✗ STILL PROTECTED'}
          </div>
        </div>
      </div>
    </div>
  );
};

// SQ26: SEH Crash
export const SEHApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <div className="flex flex-col h-full bg-[#0000AA] text-white font-mono p-4 overflow-hidden relative">
    <div className="text-center bg-white text-[#0000AA] font-bold mb-4 text-xs px-2">WINDOWS FATAL EXCEPTION</div>
    <div className="text-[0.625rem] space-y-2">
      <p>A fatal exception 0E has occurred at 0028:C00068F8.</p>
      <p>The current application will be terminated.</p>
      <p className="mt-4">* Press any key to terminate.</p>
      <p>* Press CTRL+ALT+DEL to restart.</p>
    </div>
    <div className="mt-auto p-2 border border-white bg-black text-yellow-500 text-[0.625rem]">
      DEBUG INFO: SEH Handler at FS:[0] -&gt; {state.handlerPatched ? '0xDEADBEEF (YOUR CODE)' : '0x77F81234 (SYSTEM)'}
      {!state.handlerPatched && (
        <div className="mt-2">
          <WinButton data-testid="sq26-patch" onClick={() => onUpdate?.({ handlerPatched: true })}>Overwrite SEH handler</WinButton>
        </div>
      )}
    </div>
    {state.handlerPatched && (
      <div className="absolute inset-0 flex items-center justify-center bg-black/80 text-green-500 text-2xl font-black rotate-12 border-4 border-green-500">
        EXPLOITED
      </div>
    )}
  </div>
);

// SQ27: Encrypted Memory (Bank App)
export const EncryptedMemApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => {
  const display = state.storedGold !== undefined ? (Number(state.storedGold) ^ 0xDEAD) : Number(state.displayGold || 0);
  const deposit = () => {
    const nextDisplay = display + 500;
    const nextStored = nextDisplay ^ 0xDEAD;
    onUpdate?.({ storedGold: nextStored, displayGold: nextDisplay });
  };
  return (
    <BrokenWindow title="SecureVault.exe">
      <div className="p-4 bg-zinc-200 h-full">
        <div className="bg-white border border-zinc-400 p-4 mb-2 flex justify-between items-center">
          <span className="text-xs font-bold text-zinc-600">Balance:</span>
          <span className="text-xl font-mono text-blue-800">{display} G</span>
        </div>
        <div className="text-[0.5625rem] text-zinc-500 text-center mb-2">
          Archived XOR-0xDEAD display encoding. Memory scan protection active.
        </div>
        <div className="p-2 bg-black text-green-500 text-[0.5rem] font-mono overflow-hidden">
          RAW: 0x{Number(state.storedGold || 0).toString(16).toUpperCase()}<br />KEY: 0xDEAD
        </div>
        <div className="mt-2 flex justify-center">
          <WinButton data-testid="sq27-deposit" onClick={deposit}>Deposit +500G</WinButton>
        </div>
      </div>
    </BrokenWindow>
  );
};

// SQ28: Nanomites (Buggy Debugger)
export const NanomiteApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <div className="flex flex-col h-full bg-[#1e1e1e] text-[#d4d4d4] font-mono text-[0.5625rem] border-l-4 border-red-600">
    <div className="bg-[#2d2d2d] p-1 text-xs flex justify-between">
      <span>x64dbg - [CPU]</span>
      <span className="text-red-500 font-bold">{state.nanomitesResolved ? 'RESOLVED' : 'PAUSED'}</span>
    </div>
    <div className="flex-1 p-2 space-y-1 overflow-hidden relative">
      <div className="flex gap-2"><span className="text-[#569cd6]">00401000</span> <span className="text-[#ce9178]">CC</span> <span>INT 3</span></div>
      <div className="flex gap-2"><span className="text-[#569cd6]">00401001</span> <span className="text-[#ce9178]">CC</span> <span>INT 3</span></div>
      <div className="flex gap-2"><span className="text-[#569cd6]">00401002</span> <span className="text-[#ce9178]">CC</span> <span>INT 3</span></div>
      <div className="flex gap-2"><span className="text-[#569cd6]">00401003</span> <span className="text-[#ce9178]">CC</span> <span>INT 3</span></div>
      <div className="absolute inset-0 bg-white/5 pointer-events-none"></div>
      {!state.nanomitesResolved && (
        <div className="absolute bottom-2 left-2">
          <WinButton data-testid="sq28-resolve" onClick={() => onUpdate?.({ nanomitesResolved: true })}>Resolve nanomites</WinButton>
        </div>
      )}
    </div>
    {state.nanomitesResolved && (
      <div className="bg-green-800 text-white p-2 text-center font-bold">CODE RECONSTRUCTED</div>
    )}
  </div>
);

// SQ29: TLS Callback
export const TLSApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <div className="flex flex-col h-full border-2 border-zinc-400 bg-[#ECE9D8] font-sans relative overflow-hidden">
    <div className="px-1 py-0.5 text-xs font-bold text-white flex justify-between items-center bg-blue-800">
      <span>Loader {!state.tlsBypassed && '(Not Responding)'}</span>
      <span className="bg-zinc-300 text-black px-1 leading-none text-[0.625rem] border border-black">X</span>
    </div>
    <div className="flex-1 p-2 flex flex-col items-center justify-center space-y-3">
      <div className={`w-8 h-8 border-4 border-t-blue-600 border-zinc-300 rounded-full ${state.tlsBypassed ? '' : 'animate-spin'}`}></div>
      <div className="text-xs text-zinc-600">{state.tlsBypassed ? 'Application Started.' : 'Initializing TLS...'}</div>
      {!state.tlsBypassed && (
        <div className="text-[0.5625rem] text-red-500 bg-red-100 p-1 border border-red-300">
          Debugger Detected in Pre-Main
        </div>
      )}
      <WinButton data-testid="sq29-skip" disabled={state.tlsBypassed} onClick={() => onUpdate?.({ tlsBypassed: true })}>
        Skip TLS callback
      </WinButton>
    </div>
  </div>
);

// SQ30: Process Injection
export const InjectionApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <div className="flex h-full bg-zinc-800 p-2 gap-2">
    <div className="flex-1 bg-white border border-zinc-500 p-2 relative overflow-hidden">
      <div className="text-[0.5625rem] font-bold mb-2">Injector.exe</div>
      <div className="h-20 w-full bg-blue-100 border border-blue-300 relative">
        {state.isInjected && <div className="absolute inset-0 bg-green-500/50 animate-pulse"></div>}
      </div>
      {!state.isInjected && (
        <div className="mt-2">
          <WinButton data-testid="sq30-inject" onClick={() => onUpdate?.({ isInjected: true })}>Inject thread</WinButton>
        </div>
      )}
    </div>
    <div className="flex-1 bg-black border border-green-500 p-2 relative">
      <div className="text-[0.5625rem] text-green-500 font-bold mb-2">Target.exe</div>
      {state.isInjected ? (
        <div className="text-green-500 text-[0.625rem] animate-bounce">PAYLOAD RECEIVED</div>
      ) : (
        <div className="text-zinc-400 text-[0.625rem]">Waiting...</div>
      )}
    </div>
  </div>
);

// SQ31: Overlay Data
export const OverlayApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <div className="flex flex-col h-full bg-zinc-900 text-zinc-300 font-mono text-[0.5625rem] p-2">
    <div className="border-b border-zinc-700 pb-1 mb-1">HxD - [setup.exe]</div>
    <div className="grid grid-cols-4 gap-1 opacity-50">
      <div>4D</div><div>5A</div><div>90</div><div>00</div>
      <div>03</div><div>00</div><div>00</div><div>00</div>
    </div>
    <div className="mt-auto border-t border-zinc-700 pt-2">
      <div className="text-white">Offset: <span className="text-blue-400">0xEOF</span></div>
      <div className="text-yellow-500 bg-yellow-900/20 p-1 mt-1 flex items-center justify-between gap-1">
        <span>DATA:</span>
        <input
          type="text"
          data-testid="sq31-input"
          value={state.overlayKey || ''}
          onChange={(e) => onUpdate?.({ overlayKey: e.target.value.toUpperCase() })}
          className="bg-zinc-900 border border-zinc-700 px-1 text-yellow-300 text-[0.55rem] w-24"
        />
      </div>
      <div className="mt-2 flex justify-center">
        <WinButton data-testid="sq31-extract" onClick={() => onUpdate?.({ overlayKey: 'EXTRACTED' })}>Extract EOF overlay</WinButton>
      </div>
    </div>
  </div>
);

// SQ32: Env Var
export const EnvVarApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <div className="flex flex-col h-full bg-black text-[#c0c0c0] font-mono text-[0.625rem] p-2 border-2 border-white/20">
    <div className="mb-2">Microsoft(R) Windows DOS</div>
    <div className="space-y-1">
      <div>C:\&gt; set_license.bat</div>
      <div>C:\&gt; app.exe</div>
      <div className="text-yellow-500">Checking %LICENSE_KEY%...</div>
      <div className="flex items-center gap-1">
        <span>Value: "</span>
        <input
          type="text"
          data-testid="sq32-input"
          value={state.envValue || ''}
          onChange={(e) => onUpdate?.({ envValue: e.target.value })}
          className="bg-zinc-900 border border-zinc-700 px-1 text-yellow-300 text-[0.6rem] w-20"
        />
        <span>"</span>
      </div>
      <div className="text-[0.55rem] text-zinc-300">Cheap check: 7 × 191 = ?</div>
      {state.envValue === '1337' ? (
        <div className="text-green-500 font-bold">ACCESS GRANTED</div>
      ) : (
        <div className="text-red-500">ACCESS DENIED</div>
      )}
    </div>
    <div className="mt-auto animate-pulse">_</div>
  </div>
);

// SQ33: HWBP
export const HWBPApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <div className="flex flex-col h-full bg-[#330000] items-center justify-center p-4 relative overflow-hidden">
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#330000_100%)] z-10"></div>
    <div className={`w-32 h-32 border-2 border-red-600 rounded-full flex items-center justify-center relative ${state.dr7Detected ? 'animate-pulse' : 'opacity-20'}`}>
      <div className="w-2 h-full bg-red-600/50 absolute animate-[spin_2s_linear_infinite]"></div>
      <div className="w-full h-2 bg-red-600/50 absolute animate-[spin_3s_linear_infinite]"></div>
    </div>
    <div className="z-20 mt-4 font-bold text-red-500 text-xs tracking-widest uppercase bg-black/50 px-2">
      {state.dr7Detected ? 'DEBUGGER DETECTED' : 'CLEAN'}
    </div>
    {state.dr7Detected && (
      <div className="z-20 mt-2">
        <WinButton data-testid="sq33-clear" onClick={() => onUpdate?.({ dr7Detected: false })}>Clear DR registers</WinButton>
      </div>
    )}
  </div>
);

// SQ34: Driver
export const DriverCheckApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <BrokenWindow title="RootkitRevealer">
    <div className="text-[0.5625rem] font-mono space-y-1 h-full overflow-hidden">
      <div className="flex justify-between border-b border-zinc-300"><span>Driver</span><span>Status</span></div>
      <div className="flex justify-between text-green-700"><span>ntoskrnl.exe</span><span>OK</span></div>
      <div className="flex justify-between text-green-700"><span>hal.dll</span><span>OK</span></div>
      <div className={`flex justify-between font-bold ${state.driverFound ? 'text-red-600 bg-red-100 animate-pulse' : 'text-green-700'}`}>
        <span>SICE.SYS</span><span>{state.driverFound ? 'HOOKED' : 'HIDDEN'}</span>
      </div>
      {state.driverFound && (
        <div className="pt-2 flex justify-center">
          <WinButton data-testid="sq34-unload" onClick={() => onUpdate?.({ driverFound: false })}>Unload driver</WinButton>
        </div>
      )}
    </div>
  </BrokenWindow>
);

// SQ35: NTP
export const NTPApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <div className="flex flex-col h-full bg-black text-green-500 font-mono p-4 text-center justify-center relative border-4 border-zinc-800">
    <div className="text-xs uppercase mb-2 text-zinc-300">Atomic Clock Sync</div>
    <div className="text-2xl font-bold text-white mb-2">{state.serverTime}</div>
    <div className="flex justify-center mb-2">
      <input
        type="text"
        data-testid="sq35-input"
        value={state.serverTime || ''}
        onChange={(e) => onUpdate?.({ serverTime: e.target.value })}
        placeholder="YYYY-MM-DD"
        className="bg-zinc-900 border border-green-800 px-2 py-1 text-green-300 text-xs font-mono text-center w-36"
      />
    </div>
    <div className="text-[0.55rem] text-zinc-300 mb-2">Archive puzzle: spoof the packet date to any valid 2023 date (e.g. 2023-12-31).</div>
    {isValid2023Date(state.serverTime) ? (
      <div className="text-green-400 border border-green-500 p-1 text-[0.625rem]">LICENSE VALID</div>
    ) : (
      <div className="text-red-500 border border-red-500 p-1 text-[0.625rem] animate-pulse">LICENSE EXPIRED</div>
    )}
  </div>
);

// SQ36: VM
export const VMApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => {
  const step = () => {
    const ip = Number(state.vEip || 0);
    if (ip === 0) onUpdate?.({ vEip: 1 });
    else if (ip === 1) onUpdate?.({ vEip: 2 });
    else if (ip === 2) onUpdate?.({ vEip: 3, vmReg: 15 });
    else onUpdate?.({ vEip: 0, vmReg: 0 });
  };
  return (
    <div className="flex flex-col h-full bg-[#101010] text-[#00ff00] font-mono text-[0.5625rem] p-2 overflow-hidden relative">
      <div className="absolute top-0 left-0 text-[9.375rem] opacity-5 pointer-events-none select-none font-black text-white">VM</div>
      <div className="z-10 border-b border-green-900 pb-1 mb-2">VIRTUAL_CPU_CONTEXT</div>
      <div className="z-10 space-y-1">
        <div className={state.vEip === 0 ? 'bg-green-900/50 text-white' : 'opacity-50'}>00: PUSH 0x5</div>
        <div className={state.vEip === 1 ? 'bg-green-900/50 text-white' : 'opacity-50'}>01: PUSH 0xA</div>
        <div className={state.vEip === 2 ? 'bg-green-900/50 text-white' : 'opacity-50'}>02: ADD</div>
        <div className={state.vEip === 3 ? 'bg-green-900/50 text-white' : 'opacity-50'}>03: CMP REG, 15</div>
      </div>
      <div className="z-10 mt-2">
        <WinButton data-testid="sq36-step" onClick={step}>Step VM</WinButton>
      </div>
      <div className="z-10 mt-auto text-right border-t border-green-900 pt-1">
        REG[0]: <span className="text-white">{state.vmReg}</span>
      </div>
    </div>
  );
};

// SQ37: Stack Strings
export const StackStringApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <div className="flex flex-col h-full bg-zinc-100 p-4 items-center justify-center">
    <div className="flex flex-col-reverse gap-1">
      {['s', 's', 'a', 'P'].map((_char, i) => (
        <div key={i} className="w-16 h-8 bg-white border border-zinc-400 flex items-center justify-center shadow-sm text-xs font-mono text-zinc-500">
          {String(state.inputAttempt || '').length > (3 - i) ? state.inputAttempt[3 - i] : '?'}
        </div>
      ))}
    </div>
    <div className="mt-3 text-[0.5625rem] text-zinc-300 uppercase tracking-widest">Stack Build</div>
    <input
      type="text"
      data-testid="sq37-input"
      value={state.inputAttempt || ''}
      onChange={(e) => onUpdate?.({ inputAttempt: e.target.value })}
      placeholder="reconstructed string"
      className="mt-2 border border-zinc-400 text-xs px-2 py-1 font-mono bg-white"
    />
    <div className="mt-1 text-[0.5rem] text-zinc-300">Disassembly pushes: 's', 's', 'a', 'P' in reverse.</div>
    {state.inputAttempt === 'Pass' && <div className="text-green-600 font-bold text-xs mt-2">MATCH</div>}
  </div>
);

// SQ38: Code Signing
export const CodeSignApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <BrokenWindow title="TrustManager">
    <div className="flex flex-col items-center justify-center h-full space-y-2">
      <svg viewBox="0 0 24 24" className={`w-8 h-8 ${state.isSigned ? 'text-green-600' : 'text-zinc-400'}`} fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3 2 3.5-.5.5 3.5 2 3-2 3-.5 3.5-3.5-.5-3 2-3-2-3.5.5-.5-3.5-2-3 2-3 .5-3.5 3.5.5z" /><path d="M9 12l2 2 4-4" /></svg>
      <div className={`text-[0.625rem] font-bold border-2 px-2 py-1 ${state.isSigned ? 'border-green-600 text-green-700 bg-green-100' : 'border-red-600 text-red-600 bg-red-100'}`}>
        {state.isSigned ? 'VERIFIED' : 'TAMPERED'}
      </div>
      {!state.isSigned && (
        <WinButton data-testid="sq38-patch" onClick={() => onUpdate?.({ isSigned: true })}>Patch WinVerifyTrust → 0</WinButton>
      )}
    </div>
  </BrokenWindow>
);

// SQ39: Obfuscated
export const ObfuscatedApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <div className="flex flex-col h-full bg-black relative overflow-hidden">
    <svg className="absolute inset-0 w-full h-full opacity-30 pointer-events-none">
      <path d="M10,10 Q50,100 90,10 T150,150" fill="none" stroke={state.flowRestored ? '#22c55e' : '#555'} strokeWidth="2" />
      <path d="M200,10 C150,100 10,200 100,100" fill="none" stroke={state.flowRestored ? '#22c55e' : '#555'} strokeWidth="2" />
    </svg>
    <div className="z-10 p-4 text-[0.5625rem] font-mono text-zinc-300">
      <div>JMP 0x401005</div>
      <div className="pl-4">JNZ 0x403000</div>
      <div className="pl-8">MOV EAX, EAX</div>
      <div className={`mt-6 text-center text-xs font-bold ${state.flowRestored ? 'text-green-500' : 'text-zinc-400'}`}>
        {state.flowRestored ? 'CFG RESTORED' : 'CONTROL FLOW UNKNOWN'}
      </div>
      <div className="mt-2 flex justify-center">
        <WinButton data-testid="sq39-deflatten" disabled={state.flowRestored} onClick={() => onUpdate?.({ flowRestored: true })}>
          De-flatten CFG
        </WinButton>
      </div>
    </div>
  </div>
);

// SQ40: Grandmaster
export const GrandmasterApp: React.FC<ArchiveAppProps> = ({ state, onUpdate }) => (
  <div className="flex flex-col h-full bg-[#0a0a0a] text-red-600 border-4 border-red-900 p-4 items-center justify-center relative overflow-hidden">
    <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_20%,#000_100%)] z-10 pointer-events-none"></div>
    <div className="z-20 text-3xl font-black mb-6 animate-pulse tracking-tighter">THE ARCHITECT</div>
    <div className="z-20 grid grid-cols-2 gap-4 w-full max-w-[200px]">
      {['Anti-Debug', 'Integrity', 'VM', 'Kernel'].map((label, i) => {
        const key = `stage${i + 1}`;
        const active = Boolean(state[key]);
        return (
          <button
            key={key}
            type="button"
            data-testid={`sq40-stage-${i + 1}`}
            onClick={() => { if (!active) onUpdate?.({ [key]: true }); }}
            className={`border p-2 text-center text-[0.5rem] font-bold uppercase transition-all ${active ? 'border-green-600 text-green-500 bg-green-900/20' : 'border-red-900 text-red-400 opacity-50 hover:opacity-100'}`}
          >
            {label}
          </button>
        );
      })}
    </div>
    {state.stage1 && state.stage2 && state.stage3 && state.stage4 && (
      <div className="z-30 absolute inset-0 bg-white flex items-center justify-center text-black font-black text-2xl animate-fade-in">
        SYSTEM COMPROMISED
      </div>
    )}
  </div>
);

// EASTER EGG APPS: NOTEPAD
export const TextFileApp: React.FC<{ state: any; content: string }> = ({ content }) => (
  <BrokenWindow title="Notepad">
    <div className="h-full bg-white text-black font-mono text-[0.625rem] p-2 overflow-auto whitespace-pre-wrap">
      {content}
    </div>
  </BrokenWindow>
);
