
import React, { useState, useEffect } from 'react';
import { SideQuest } from './types';

// SHARED: A generic "Broken UI" wrapper for negative immersion
const BrokenWindow: React.FC<{ title: string; children: React.ReactNode; isFrozen?: boolean; isCrashing?: boolean }> = ({ title, children, isFrozen, isCrashing }) => (
    <div className={`flex flex-col h-full border-2 ${isCrashing ? 'border-red-600 bg-red-900/10' : 'border-zinc-400 bg-[#ECE9D8]'} font-sans relative overflow-hidden`}>
        {/* Title Bar */}
        <div className={`px-1 py-0.5 text-xs font-bold text-white flex justify-between items-center ${isCrashing ? 'bg-red-600 animate-pulse' : 'bg-blue-800'}`}>
            <span>{title} {isFrozen && '(Not Responding)'}</span>
            <span className="bg-zinc-300 text-black px-1 leading-none text-[10px] border border-black cursor-not-allowed">X</span>
        </div>
        
        {/* Content */}
        <div className={`flex-1 p-2 relative ${isFrozen ? 'opacity-80 grayscale-[0.5]' : ''}`}>
            {children}
            {isFrozen && <div className="absolute inset-0 bg-white/20 cursor-wait z-50"></div>}
        </div>

        {/* Glitch Overlay */}
        {isCrashing && (
            <div className="absolute inset-0 pointer-events-none z-50 mix-blend-overlay opacity-50 bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,#ff0000_3px)] animate-scan"></div>
        )}
    </div>
);

// SQ1: The Nag Screen
const NagScreenApp: React.FC<{ state: any }> = ({ state }) => (
  <BrokenWindow title="Shareware v1.0">
    {state.showNag && (
      <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50">
         <div className="bg-white border-2 border-blue-800 shadow-[10px_10px_0_rgba(0,0,0,0.5)] p-1 w-64 animate-bounce-in">
            <div className="bg-blue-800 text-white px-2 py-0.5 font-bold text-xs flex justify-between">
               <span>UNREGISTERED</span>
               <span className="cursor-pointer">X</span>
            </div>
            <div className="p-4 text-center">
               <p className="text-xs mb-4 text-red-600 font-bold uppercase">Buy License Now!</p>
               <div className="flex justify-center gap-2">
                  <button className="px-3 py-1 bg-zinc-300 border-2 border-b-black border-r-black border-t-white border-l-white text-xs active:border-t-black active:bg-zinc-400">$$$ Pay $$$</button>
                  <button className="px-3 py-1 bg-zinc-300 border-2 border-zinc-400 text-xs text-zinc-500 cursor-not-allowed" disabled>Continue (5s)</button>
               </div>
            </div>
         </div>
      </div>
    )}
    <div className="h-full flex items-center justify-center bg-white border-2 border-inset text-zinc-400 text-xs">
        [ APPLICATION CONTENT HIDDEN ]
    </div>
  </BrokenWindow>
);

// SQ2: The Key Check
const KeyGenApp: React.FC<{ state: any }> = ({ state }) => (
    <BrokenWindow title="Key Validator">
       <div className="w-full max-w-[200px] border border-zinc-400 p-2 shadow-sm bg-white mx-auto mt-4">
          <label className="text-[10px] block mb-1">Enter Serial Key:</label>
          <div className="flex gap-2">
             <input type="text" value={state.userInput || ''} readOnly className="border border-zinc-400 w-full text-xs px-1 bg-zinc-100 text-red-600" />
          </div>
          <div className="mt-2 text-[10px] text-center font-bold">
             {state.isRegistered ? <span className="text-green-600 animate-pulse">LICENSE ACCEPTED</span> : <span className="text-red-600">INVALID KEY</span>}
          </div>
       </div>
    </BrokenWindow>
);

// SQ3: Time Trial
const TimeTrialApp: React.FC<{ state: any }> = ({ state }) => (
    <BrokenWindow title="Trial Period" isCrashing={state.timer <= 5}>
        <div className="border p-2 bg-white mb-2">
            <p className="text-xs">Evaluation expires in:</p>
            <div className="w-full h-4 bg-zinc-300 border border-zinc-600 mt-1 relative overflow-hidden">
                <div className={`h-full transition-all duration-100 ${state.timer < 10 ? 'bg-red-600 animate-pulse' : 'bg-blue-700'}`} style={{ width: `${Math.max(0, (state.timer / 100) * 100)}%` }}></div>
            </div>
            <p className="text-center mt-1 font-bold text-red-600 font-mono">{state.timer.toFixed(2)}s</p>
        </div>
        {state.timer <= 0 && (
            <div className="absolute inset-0 bg-red-900/90 flex items-center justify-center text-white font-bold p-4 text-center z-50 text-xl tracking-widest">
                EXPIRED
            </div>
        )}
    </BrokenWindow>
);

// SQ4: Disabled Menus
const DisabledMenuApp: React.FC<{ state: any }> = ({ state }) => (
    <BrokenWindow title="WritePro 98">
        <div className="flex border-b border-zinc-400 bg-[#ECE9D8] px-1 py-0.5 text-[10px]">
            <span className="px-2 text-zinc-800">File</span>
            <span className="px-2 text-zinc-400">Edit</span>
        </div>
        <div className="flex-1 p-4 bg-white m-1 border border-zinc-500 overflow-hidden relative h-full">
            <p className="text-xs mb-4">Demo Version.</p>
            <div className="absolute top-10 left-10 p-4 border-2 border-zinc-400 shadow-xl bg-[#ECE9D8] w-48">
                <div className="space-y-2">
                    <button className={`w-full text-left px-2 py-1 border ${state.enableSave ? 'text-black border-black' : 'text-zinc-400 border-zinc-300 bg-zinc-100 cursor-not-allowed'}`}>
                        Save {state.enableSave ? '' : '(Disabled)'}
                    </button>
                    <button className={`w-full text-left px-2 py-1 border ${state.enablePrint ? 'text-black border-black' : 'text-zinc-400 border-zinc-300 bg-zinc-100 cursor-not-allowed'}`}>
                        Print {state.enablePrint ? '' : '(Disabled)'}
                    </button>
                </div>
            </div>
        </div>
    </BrokenWindow>
);

// SQ5: CD-ROM Check
const CDCheckApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="flex flex-col items-center justify-center h-full bg-black text-green-500 font-mono p-4 border-4 border-zinc-800">
        <div className="w-full text-xs space-y-2">
            <div>BIOS CHECK... OK</div>
            <div>MEM CHECK... OK</div>
            <div>LOAD CD-ROM DRIVER...</div>
            <div className="animate-pulse">&gt; SEARCHING D:\...</div>
            {!state.cdFound ? (
                <div className="text-red-500 mt-4 border border-red-500 p-2 bg-red-900/20">
                    FATAL ERROR: NO DISC INSERTED.<br/>ABORT/RETRY/FAIL?
                </div>
            ) : (
                <div className="text-green-400 mt-4 font-bold bg-green-900/20 p-2 border border-green-500">
                    DISC FOUND. LOADING GAME...
                </div>
            )}
        </div>
    </div>
);

// SQ6: Splash Screen
const SplashApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="h-full w-full bg-[#000080] flex flex-col items-center justify-center text-white relative border-4 border-double border-white">
        {state.splashTimer > 0 ? (
            <div className="text-center z-10">
                <h1 className="text-4xl font-serif italic mb-4 text-yellow-400 drop-shadow-md">GrandSoft</h1>
                <p className="text-[10px] uppercase tracking-widest animate-pulse">Initializing...</p>
                <div className="text-2xl mt-4 font-bold font-mono">{state.splashTimer.toFixed(1)}</div>
            </div>
        ) : (
            <div className="bg-white text-black p-4 w-full h-full flex items-center justify-center font-bold text-xl">
                READY.
            </div>
        )}
    </div>
);

// SQ7: Hardcoded Password
const HardcodedSerialApp: React.FC<{ state: any }> = ({ state }) => (
    <BrokenWindow title="Login">
        <div className="flex flex-col items-center justify-center h-full space-y-2">
            <input type="password" value={state.inputAttempt} readOnly className="border border-zinc-400 text-xs p-1 w-32" placeholder="Password" />
            <div className={`text-[10px] font-bold ${state.isUnlocked ? 'text-green-600' : 'text-red-600'}`}>
                {state.isUnlocked ? "ACCESS GRANTED" : "ACCESS DENIED"}
            </div>
            <div className="text-[9px] text-zinc-400 italic">Hint: Check string references</div>
        </div>
    </BrokenWindow>
);

// SQ8: Shareware Counter
const SharewareCounterApp: React.FC<{ state: any }> = ({ state }) => (
    <BrokenWindow title="Run Limit">
        <div className="p-4 text-center">
            <p className="text-xs mb-2">This is shareware.</p>
            <p className="text-sm font-bold">Runs Remaining: <span className="text-red-600">{state.runsLeft}</span></p>
            {state.runsLeft > 100 && <p className="text-green-600 text-[10px] mt-2">UNLIMITED LICENSE</p>}
        </div>
    </BrokenWindow>
);

// SQ9: VB Logic
const VBLogicApp: React.FC<{ state: any }> = ({ state }) => (
    <BrokenWindow title="VBCalc">
        <div className="flex flex-col items-center justify-center h-full font-mono">
            <div className="text-xs border p-2 mb-2 bg-white w-full text-right">
                {state.result}
            </div>
            <div className="grid grid-cols-4 gap-1 w-full text-[10px]">
                <button className="border bg-zinc-200">7</button><button className="border bg-zinc-200">8</button><button className="border bg-zinc-200">9</button><button className="border bg-zinc-200">/</button>
                <button className="border bg-zinc-200">4</button><button className="border bg-zinc-200">5</button><button className="border bg-zinc-200">6</button><button className="border bg-zinc-200">*</button>
            </div>
        </div>
    </BrokenWindow>
);

// SQ10: Hidden Controls
const HiddenControlsApp: React.FC<{ state: any }> = ({ state }) => (
    <BrokenWindow title="Admin Tool">
        <div className="relative h-full w-full bg-zinc-200 border border-zinc-400 p-2">
            <button className="border border-black px-2 py-1 text-xs bg-zinc-300">User Login</button>
            {state.showAdminBtn && (
                <button className="absolute bottom-2 right-2 border-2 border-red-600 bg-red-100 text-red-600 px-2 py-1 text-xs font-bold animate-pulse">
                    SUPERUSER
                </button>
            )}
        </div>
    </BrokenWindow>
);

// SQ11: Packer
const PackerApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="h-full bg-zinc-900 text-green-500 font-mono text-[9px] p-2 overflow-hidden">
        <div className="border-b border-green-800 mb-1">UPX Unpacker</div>
        {state.isPacked ? (
            <div className="break-all opacity-50">
                M8Z9A8S7D6F5G4H3J2K1L0... [COMPRESSED DATA] ...
            </div>
        ) : (
            <div className="text-white">
                <span className="text-blue-400">00401000</span> 55 8B EC 83 EC 10<br/>
                <span className="text-blue-400">00401006</span> B8 01 00 00 00<br/>
                <span className="text-green-400">ENTRY POINT RESTORED</span>
            </div>
        )}
    </div>
);

// SQ12: Random Nag
const RandomNagApp: React.FC<{ state: any }> = ({ state }) => (
    <BrokenWindow title="Lottery">
        <div className="text-center p-4">
            <div className="text-xs mb-2">Nag Probability:</div>
            <div className="w-full bg-zinc-300 h-4 border border-black relative">
                <div className="h-full bg-red-500" style={{width: `${state.nagProbability * 100}%`}}></div>
            </div>
            <div className="text-[9px] mt-1">{state.nagProbability > 0 ? "High Risk" : "Nag Disabled"}</div>
        </div>
    </BrokenWindow>
);

// SQ13: Inline String
const InlineCompApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="h-full bg-black text-white font-mono text-[10px] p-2">
        <div>Checking Password...</div>
        <div className="mt-2 text-zinc-500">
            CMP AL, 'A'<br/>
            CMP BL, 'D'<br/>
            CMP CL, 'M'...
        </div>
        <div className="mt-4 border-t border-white pt-2">
            Input: <span className="text-yellow-400">{state.builtPassword}</span>
        </div>
        {state.builtPassword === "CRACKED" && <div className="text-green-500 font-bold">SUCCESS</div>}
    </div>
);

// SQ14: SMC
const SMCApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="h-full bg-[#000080] text-white font-mono p-2">
        <div className="text-center bg-zinc-400 text-black mb-2 text-xs">MEMORY DUMP</div>
        {state.isDecrypted ? (
            <div className="text-yellow-300 text-[10px]">
                00401000: MOV EAX, 1<br/>
                00401005: RET<br/>
                [CODE DECRYPTED]
            </div>
        ) : (
            <div className="text-zinc-400 text-[10px] break-all">
                XOR EAX, EAX; JUNK BYTES; ENCRYPTED...
            </div>
        )}
    </div>
);

// SQ15: Checksum
const ChecksumApp: React.FC<{ state: any }> = ({ state }) => (
    <BrokenWindow title="Vault">
        <div className="flex flex-col gap-2 text-xs">
            <div className="flex justify-between">
                <span>Balance:</span>
                <span className="font-mono">{state.balance}</span>
            </div>
            <div className="flex justify-between">
                <span>Checksum:</span>
                <span className={`font-mono ${state.checksumValid ? 'text-green-600' : 'text-red-600'}`}>
                    {state.checksumValid ? "OK" : "FAIL"}
                </span>
            </div>
            {!state.checksumValid && <div className="bg-red-100 text-red-600 p-1 text-[9px] text-center border border-red-400">INTEGRITY ERROR</div>}
        </div>
    </BrokenWindow>
);

// SQ16: Registry
const RegistryApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="h-full bg-white border border-zinc-400 flex flex-col font-sans text-[10px]">
        <div className="border-b bg-zinc-100 p-1">Registry Editor</div>
        <div className="flex-1 p-1 overflow-auto">
            <div className="pl-2">My Computer</div>
            <div className="pl-4">HKEY_CURRENT_USER</div>
            <div className="pl-6">Software</div>
            <div className="pl-8 text-blue-800 bg-blue-100">TrialApp</div>
            <div className="mt-2 border-t pt-1 pl-8 flex justify-between">
                <span>InstalledDate</span>
                <span className="font-mono text-red-600">0x{state.daysLeft.toString(16)}</span>
            </div>
        </div>
    </div>
);

// SQ17: Dongle
const DongleApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="h-full flex items-center justify-center bg-zinc-800 border-4 border-zinc-600 p-2">
        <div className={`w-12 h-20 border-2 rounded ${state.donglePresent ? 'border-green-500 bg-green-900/50 shadow-[0_0_10px_#0f0]' : 'border-zinc-500 bg-zinc-700'}`}>
            <div className="h-4 border-b border-inherit bg-zinc-900/50"></div>
            <div className="flex items-center justify-center h-full text-[8px] text-white font-bold rotate-90">
                HASP
            </div>
        </div>
        <div className="ml-4 text-[9px] text-zinc-400">
            STATUS: {state.donglePresent ? "CONNECTED" : "MISSING"}
        </div>
    </div>
);

// SQ18: Polymorphic
const PolymorphicApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="h-full bg-black text-green-500 font-mono text-[9px] p-2 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,#0f0_10px,#0f0_11px)]"></div>
        <div className="relative z-10 text-center mt-4">
            DECRYPTING LAYER {state.layer}/5
        </div>
        <div className="relative z-10 mt-4 flex justify-center">
            <div className={`w-16 h-16 rounded-full border-4 border-green-500 border-t-transparent ${state.layer < 5 ? 'animate-spin' : ''}`}></div>
        </div>
    </div>
);

// SQ19: Code Cave
const CodeCaveApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="h-full bg-[#202020] text-[#dcdcdc] font-mono text-[10px] p-2">
        <div className="text-zinc-500 border-b border-zinc-700 mb-1">0x00402000 .text</div>
        <div className="opacity-50">...CODE...</div>
        <div className="my-2 border-t border-b border-yellow-600/50 bg-yellow-900/10 p-1">
            <span className="text-yellow-500">CAVE (0x00)</span><br/>
            {state.counter > 0 ? <span className="text-green-400">JMP 0xSHELLCODE</span> : <span className="text-zinc-600">00 00 00 00</span>}
        </div>
        <div className="opacity-50">...CODE...</div>
    </div>
);

// SQ20: Anti-Debug
const AntiDebugApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="h-full bg-red-900 text-white font-bold flex flex-col items-center justify-center border-4 border-red-600 animate-pulse">
        {state.isDebuggerDetected ? (
            <>
                <div className="text-4xl">⚠️</div>
                <div className="text-xs mt-2 uppercase">Debugger Detected</div>
                <div className="text-[9px] font-mono mt-1">PEB.BeingDebugged == 1</div>
            </>
        ) : (
            <div className="bg-green-600 h-full w-full flex items-center justify-center animate-none">
                CLEAN
            </div>
        )}
    </div>
);

// SQ21: Import Rebuilding (IAT Reconstruction)
const IATReconstructionApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="h-full bg-zinc-900 text-zinc-300 font-mono text-[9px] p-2">
        <div className="bg-zinc-800 p-1 mb-2 border-b border-zinc-600">Import Address Table (IAT)</div>
        <div className="space-y-2">
            <div className="border border-zinc-700 p-1 bg-zinc-800/50">
                <div className="text-yellow-500 mb-1">KERNEL32.DLL</div>
                <div className="pl-2 flex justify-between items-center">
                    <span className="text-zinc-400">MessageBoxA</span>
                    <span className={`font-bold ${state.kernel32_MessageBoxA !== 0 ? 'text-green-400' : 'text-red-500'}`}>
                        {state.kernel32_MessageBoxA !== 0 ? `0x${state.kernel32_MessageBoxA.toString(16).toUpperCase().padStart(8, '0')}` : '0x00000000 (NULL)'}
                    </span>
                </div>
                <div className="pl-2 flex justify-between items-center">
                    <span className="text-zinc-400">ExitProcess</span>
                    <span className={`font-bold ${state.kernel32_ExitProcess !== 0 ? 'text-green-400' : 'text-red-500'}`}>
                        {state.kernel32_ExitProcess !== 0 ? `0x${state.kernel32_ExitProcess.toString(16).toUpperCase().padStart(8, '0')}` : '0x00000000 (NULL)'}
                    </span>
                </div>
            </div>
            <div className="text-center mt-2">
                <div className={`inline-block px-2 py-1 border text-[10px] font-bold ${state.iatValid ? 'border-green-500 text-green-400 bg-green-900/20' : 'border-red-500 text-red-400 bg-red-900/20'}`}>
                    {state.iatValid ? "✓ IAT REBUILT" : "✗ IAT CORRUPTED"}
                </div>
            </div>
            <div className="text-[8px] text-zinc-500 text-center mt-2">
                Hint: Unpacked executables often have NULL IAT entries. Rebuild to restore functionality.
            </div>
        </div>
    </div>
);

// SQ22: API Redirection
const APIRedirectionApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="h-full bg-[#1e1e1e] text-[#d4d4d4] font-mono text-[9px] p-2">
        <div className="bg-[#2d2d2d] p-1 mb-2 border-l-2 border-blue-500">KERNEL32.DLL - MessageBoxA</div>
        <div className="space-y-2">
            <div className="border border-zinc-700 p-2 bg-zinc-900/50">
                <div className="text-[#569cd6] mb-1">Original Address:</div>
                <div className="pl-2 text-zinc-400">0x77D50000 (kernel32.dll)</div>
            </div>
            <div className="border border-zinc-700 p-2 bg-zinc-900/50">
                <div className="text-[#569cd6] mb-1">Current Target:</div>
                <div className={`pl-2 font-bold ${state.isRedirected ? 'text-green-400' : 'text-zinc-400'}`}>
                    0x{state.messageBoxTarget.toString(16).toUpperCase().padStart(8, '0')}
                    {state.isRedirected && <span className="ml-2 text-yellow-500">(HOOKED)</span>}
                </div>
            </div>
            <div className="border border-yellow-900/50 p-2 bg-yellow-900/10">
                <div className="text-yellow-500 mb-1">Hook Code @ 0x00410000:</div>
                <div className={`pl-2 text-[8px] ${state.isRedirected ? 'text-green-400' : 'text-zinc-600'}`}>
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
            <div className="text-center mt-2">
                <div className={`inline-block px-2 py-1 border text-[10px] font-bold ${state.isRedirected ? 'border-green-500 text-green-400' : 'border-zinc-600 text-zinc-400'}`}>
                    {state.isRedirected ? "✓ API REDIRECTED" : "○ NO HOOK"}
                </div>
            </div>
        </div>
    </div>
);

// SQ23: Stolen Bytes
const StolenBytesApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="h-full bg-black text-green-500 font-mono text-[9px] p-2">
        <div className="border-b border-green-900 pb-1 mb-2">Entry Point (OEP) - 0x00401000</div>
        <div className="space-y-2">
            <div className="border border-zinc-700 p-2 bg-zinc-900/50">
                <div className="text-yellow-500 mb-1">Current Bytes:</div>
                <div className="pl-2 font-mono text-[8px]">
                    {state.entryPointBytes.split(' ').map((byte: string, i: number) => (
                        <span key={i} className={byte === 'CC' ? 'text-red-500' : 'text-green-400'}>
                            {byte}{' '}
                        </span>
                    ))}
                </div>
                <div className="pl-2 text-zinc-500 text-[8px] mt-1">
                    {state.entryPointBytes === "CC CC CC CC CC CC" ? "INT3 padding (stolen by protector)" : "Original prologue"}
                </div>
            </div>
            <div className="border border-green-900/50 p-2 bg-green-900/10">
                <div className="text-green-500 mb-1">Expected Prologue:</div>
                <div className="pl-2 font-mono text-[8px] text-green-400">
                    55 8B EC 83 EC 40
                </div>
                <div className="pl-2 text-zinc-500 text-[8px] mt-1">
                    PUSH EBP; MOV EBP,ESP; SUB ESP,40
                </div>
            </div>
            <div className="text-center mt-2">
                <div className={`inline-block px-2 py-1 border text-[10px] font-bold ${state.bytesRestored ? 'border-green-500 text-green-400' : 'border-red-500 text-red-400'}`}>
                    {state.bytesRestored ? "✓ BYTES RESTORED" : "✗ BYTES STOLEN"}
                </div>
            </div>
        </div>
    </div>
);

// SQ24: Runtime Patcher / Loader
const RuntimePatcherApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="h-full bg-zinc-900 flex gap-2 p-2">
        <div className="flex-1 border border-zinc-700 bg-black p-2">
            <div className="text-yellow-500 text-[9px] font-bold mb-2">LOADER.EXE</div>
            <div className="text-zinc-400 text-[8px] space-y-1">
                <div>{state.loaderActive ? '✓' : '○'} Attach to PID {state.targetPID || 'XXXX'}</div>
                <div>{state.loaderActive ? '✓' : '○'} Read process memory</div>
                <div>{state.patchApplied ? '✓' : '○'} Write patch bytes</div>
                <div>{state.patchApplied ? '✓' : '○'} Resume execution</div>
            </div>
            <div className="mt-4 text-center">
                <div className={`inline-block px-2 py-1 border text-[8px] ${state.loaderActive ? 'border-green-500 text-green-400' : 'border-zinc-600 text-zinc-400'}`}>
                    {state.loaderActive ? 'LOADER ACTIVE' : 'IDLE'}
                </div>
            </div>
        </div>
        <div className="flex-1 border border-zinc-700 bg-zinc-900 p-2">
            <div className="text-blue-500 text-[9px] font-bold mb-2">TARGET.EXE (PID: {state.targetPID || '????'})</div>
            <div className="text-zinc-400 text-[8px] font-mono space-y-1">
                <div className="text-zinc-500">0x00401000:</div>
                <div className={state.patchApplied ? 'text-green-400' : 'text-red-400'}>
                    {state.patchApplied ? 'EB 05 90 90 90' : '74 05 E8 FF FF'}
                </div>
                <div className="text-zinc-500 text-[7px] mt-1">
                    {state.patchApplied ? '; JMP +5 (patched)' : '; JZ +5 (original)'}
                </div>
            </div>
            <div className="mt-4 text-center">
                <div className={`inline-block px-2 py-1 border text-[8px] ${state.patchApplied ? 'border-green-500 text-green-400 bg-green-900/20' : 'border-red-500 text-red-400'}`}>
                    {state.patchApplied ? '✓ PATCHED' : '✗ UNPATCHED'}
                </div>
            </div>
        </div>
    </div>
);

// SQ25: Armadillo Unpacker
const ArmadilloUnpackerApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="h-full bg-zinc-950 text-zinc-300 font-mono text-[9px] p-2">
        <div className="bg-red-900/30 border border-red-900 p-1 mb-2 text-center">
            <span className="text-red-400 font-bold">🛡️ ARMADILLO PROTECTED</span>
        </div>
        <div className="space-y-2">
            <div className="border border-zinc-700 p-2 bg-zinc-900/50">
                <div className="flex justify-between items-center">
                    <span className="text-zinc-400">Packer Status:</span>
                    <span className={`font-bold ${state.isPacked ? 'text-red-400' : 'text-green-400'}`}>
                        {state.isPacked ? 'PACKED' : 'UNPACKED'}
                    </span>
                </div>
            </div>
            <div className="border border-zinc-700 p-2 bg-zinc-900/50">
                <div className="flex justify-between items-center">
                    <span className="text-zinc-400">OEP (Entry Point):</span>
                    <span className={`font-bold ${state.oepFound !== 0 ? 'text-green-400' : 'text-zinc-600'}`}>
                        {state.oepFound !== 0 ? `0x${state.oepFound.toString(16).toUpperCase().padStart(8, '0')}` : 'NOT FOUND'}
                    </span>
                </div>
            </div>
            <div className="border border-zinc-700 p-2 bg-zinc-900/50">
                <div className="flex justify-between items-center">
                    <span className="text-zinc-400">IAT Rebuilt:</span>
                    <span className={`font-bold ${state.iatRebuilt ? 'text-green-400' : 'text-red-400'}`}>
                        {state.iatRebuilt ? 'YES' : 'NO'}
                    </span>
                </div>
            </div>
            <div className="mt-4 text-center">
                <div className={`inline-block px-3 py-1 border text-[10px] font-bold ${state.isUnpacked ? 'border-green-500 text-green-400 bg-green-900/20' : 'border-red-500 text-red-400 bg-red-900/20'}`}>
                    {state.isUnpacked ? '✓ SUCCESSFULLY UNPACKED' : '✗ STILL PROTECTED'}
                </div>
            </div>
            <div className="text-[7px] text-zinc-500 text-center mt-2">
                Technique: Find OEP, dump process, rebuild IAT
            </div>
        </div>
    </div>
);

// SQ26: SEH Crash
const SEHApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="flex flex-col h-full bg-[#0000AA] text-white font-mono p-4 overflow-hidden">
        <div className="text-center bg-white text-[#0000AA] font-bold mb-4 text-xs px-2">WINDOWS FATAL EXCEPTION</div>
        <div className="text-[10px] space-y-2">
            <p>A fatal exception 0E has occurred at 0028:C00068F8.</p>
            <p>The current application will be terminated.</p>
            <p className="mt-4">* Press any key to terminate.</p>
            <p>* Press CTRL+ALT+DEL to restart.</p>
        </div>
        <div className="mt-auto p-2 border border-white bg-black text-yellow-500 text-[10px]">
            DEBUG INFO: SEH Handler at FS:[0] -&gt; {state.handlerPatched ? "0xDEADBEEF (YOUR CODE)" : "0x77F81234 (SYSTEM)"}
        </div>
        {state.handlerPatched && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/80 text-green-500 text-2xl font-black rotate-12 border-4 border-green-500">
                EXPLOITED
            </div>
        )}
    </div>
);

// SQ27: Encrypted Memory (Bank App)
const EncryptedMemApp: React.FC<{ state: any }> = ({ state }) => (
    <BrokenWindow title="SecureVault.exe">
        <div className="p-4 bg-zinc-200 h-full">
            <div className="bg-white border border-zinc-400 p-4 mb-2 flex justify-between items-center">
                <span className="text-xs font-bold text-zinc-600">Balance:</span>
                <span className="text-xl font-mono text-blue-800">{state.displayGold} G</span>
            </div>
            <div className="text-[9px] text-zinc-500 text-center mb-4">
                Encrypted with XOR-0xDEAD. Memory scan protection active.
            </div>
            <div className="p-2 bg-black text-green-500 text-[8px] font-mono overflow-hidden">
                RAW: 0x{(state.storedGold).toString(16).toUpperCase()}
                <br/>
                KEY: 0xDEAD
            </div>
        </div>
    </BrokenWindow>
);

// SQ28: Nanomites (Buggy Debugger)
const NanomiteApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="flex flex-col h-full bg-[#1e1e1e] text-[#d4d4d4] font-mono text-[9px] border-l-4 border-red-600">
        <div className="bg-[#2d2d2d] p-1 text-xs flex justify-between">
            <span>x64dbg - [CPU]</span>
            <span className="text-red-500 font-bold">PAUSED</span>
        </div>
        <div className="flex-1 p-2 space-y-1 overflow-hidden relative">
            <div className="flex gap-2"><span className="text-[#569cd6]">00401000</span> <span className="text-[#ce9178]">CC</span> <span>INT 3</span></div>
            <div className="flex gap-2"><span className="text-[#569cd6]">00401001</span> <span className="text-[#ce9178]">CC</span> <span>INT 3</span></div>
            <div className="flex gap-2"><span className="text-[#569cd6]">00401002</span> <span className="text-[#ce9178]">CC</span> <span>INT 3</span></div>
            <div className="flex gap-2"><span className="text-[#569cd6]">00401003</span> <span className="text-[#ce9178]">CC</span> <span>INT 3</span></div>
            {/* Glitch Overlay representing Nanomites */}
            <div className="absolute inset-0 bg-white/5 pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMDUiLz4KPC9zdmc+")' }}></div>
        </div>
        {state.nanomitesResolved && (
            <div className="bg-green-800 text-white p-2 text-center font-bold">
                CODE RECONSTRUCTED
            </div>
        )}
    </div>
);

// SQ29: TLS Callback
const TLSApp: React.FC<{ state: any }> = ({ state }) => (
    <BrokenWindow title="Loader" isFrozen={!state.tlsBypassed}>
        <div className="h-full flex flex-col items-center justify-center space-y-4">
            <div className={`w-8 h-8 border-4 border-t-blue-600 border-zinc-300 rounded-full ${state.tlsBypassed ? '' : 'animate-spin'}`}></div>
            <div className="text-xs text-zinc-600">
                {state.tlsBypassed ? "Application Started." : "Initializing TLS..."}
            </div>
            {!state.tlsBypassed && (
                <div className="text-[9px] text-red-500 bg-red-100 p-1 border border-red-300">
                    Debugger Detected in Pre-Main
                </div>
            )}
        </div>
    </BrokenWindow>
);

// SQ30: Process Injection
const InjectionApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="flex h-full bg-zinc-800 p-2 gap-2">
        <div className="flex-1 bg-white border border-zinc-500 p-2 relative overflow-hidden">
            <div className="text-[9px] font-bold mb-2">Injector.exe</div>
            <div className="h-20 w-full bg-blue-100 border border-blue-300 relative">
                {state.isInjected && <div className="absolute inset-0 bg-green-500/50 animate-pulse"></div>}
            </div>
        </div>
        <div className="flex-1 bg-black border border-green-500 p-2 relative">
            <div className="text-[9px] text-green-500 font-bold mb-2">Target.exe</div>
            {state.isInjected ? (
                <div className="text-green-500 text-[10px] animate-bounce">PAYLOAD RECEIVED</div>
            ) : (
                <div className="text-zinc-600 text-[10px]">Waiting...</div>
            )}
        </div>
    </div>
);

// SQ31: Overlay Data
const OverlayApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="flex flex-col h-full bg-zinc-900 text-zinc-500 font-mono text-[9px] p-2">
        <div className="border-b border-zinc-700 pb-1 mb-1">HxD - [setup.exe]</div>
        <div className="grid grid-cols-4 gap-1 opacity-50">
            <div>4D</div><div>5A</div><div>90</div><div>00</div>
            <div>03</div><div>00</div><div>00</div><div>00</div>
        </div>
        <div className="mt-auto border-t border-zinc-700 pt-2">
            <div className="text-white">Offset: <span className="text-blue-400">0xEOF</span></div>
            <div className="text-yellow-500 animate-pulse bg-yellow-900/20 p-1 mt-1">
                DATA: {state.overlayKey}
            </div>
        </div>
    </div>
);

// SQ32: Env Var
const EnvVarApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="flex flex-col h-full bg-black text-[#c0c0c0] font-mono text-[10px] p-2 border-2 border-white/20">
        <div className="mb-2">Microsoft(R) Windows DOS</div>
        <div className="space-y-1">
            <div>C:\&gt; set_license.bat</div>
            <div>C:\&gt; app.exe</div>
            <div className="text-yellow-500">Checking %LICENSE_KEY%...</div>
            <div>Value: "{state.envValue}"</div>
            {state.envValue === "1337" ? (
                <div className="text-green-500 font-bold">ACCESS GRANTED</div>
            ) : (
                <div className="text-red-500">ACCESS DENIED</div>
            )}
        </div>
        <div className="mt-auto animate-pulse">_</div>
    </div>
);
// SQ33: HWBP
const HWBPApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="flex flex-col h-full bg-[#330000] items-center justify-center p-4 relative overflow-hidden">
        {/* Scanning Eye Effect */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#330000_100%)] z-10"></div>
        <div className={`w-32 h-32 border-2 border-red-600 rounded-full flex items-center justify-center relative ${state.dr7Detected ? 'animate-pulse' : 'opacity-20'}`}>
            <div className="w-2 h-full bg-red-600/50 absolute animate-[spin_2s_linear_infinite]"></div>
            <div className="w-full h-2 bg-red-600/50 absolute animate-[spin_3s_linear_infinite]"></div>
        </div>
        <div className="z-20 mt-4 font-bold text-red-500 text-xs tracking-widest uppercase bg-black/50 px-2">
            {state.dr7Detected ? "DEBUGGER DETECTED" : "CLEAN"}
        </div>
    </div>
);

// SQ34: Driver
const DriverCheckApp: React.FC<{ state: any }> = ({ state }) => (
    <BrokenWindow title="RootkitRevealer">
        <div className="text-[9px] font-mono space-y-1 h-full overflow-hidden">
            <div className="flex justify-between border-b border-zinc-300"><span>Driver</span><span>Status</span></div>
            <div className="flex justify-between text-green-700"><span>ntoskrnl.exe</span><span>OK</span></div>
            <div className="flex justify-between text-green-700"><span>hal.dll</span><span>OK</span></div>
            <div className={`flex justify-between font-bold ${state.driverFound ? 'text-red-600 bg-red-100 animate-pulse' : 'text-green-700'}`}>
                <span>SICE.SYS</span><span>{state.driverFound ? 'HOOKED' : 'HIDDEN'}</span>
            </div>
        </div>
    </BrokenWindow>
);

// SQ35: NTP
const NTPApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="flex flex-col h-full bg-black text-green-500 font-mono p-4 text-center justify-center relative border-4 border-zinc-800">
        <div className="text-xs uppercase mb-2 text-zinc-500">Atomic Clock Sync</div>
        <div className="text-2xl font-bold text-white mb-2">{state.serverTime}</div>
        {state.serverTime === "2023-12-31" ? (
            <div className="text-green-400 border border-green-500 p-1 text-[10px]">LICENSE VALID</div>
        ) : (
            <div className="text-red-500 border border-red-500 p-1 text-[10px] animate-pulse">LICENSE EXPIRED</div>
        )}
    </div>
);

// SQ36: VM
const VMApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="flex flex-col h-full bg-[#101010] text-[#00ff00] font-mono text-[9px] p-2 overflow-hidden relative">
        <div className="absolute top-0 left-0 text-[150px] opacity-5 pointer-events-none select-none font-black text-white">VM</div>
        <div className="z-10 border-b border-green-900 pb-1 mb-2">VIRTUAL_CPU_CONTEXT</div>
        <div className="z-10 space-y-1">
            <div className={state.vEip === 0 ? "bg-green-900/50 text-white" : "opacity-50"}>00: PUSH 0x5</div>
            <div className={state.vEip === 1 ? "bg-green-900/50 text-white" : "opacity-50"}>01: PUSH 0xA</div>
            <div className={state.vEip === 2 ? "bg-green-900/50 text-white" : "opacity-50"}>02: ADD</div>
            <div className={state.vEip === 3 ? "bg-green-900/50 text-white" : "opacity-50"}>03: CMP REG, 15</div>
        </div>
        <div className="z-10 mt-auto text-right border-t border-green-900 pt-1">
            REG[0]: <span className="text-white">{state.vmReg}</span>
        </div>
    </div>
);

// SQ37: Stack Strings
const StackStringApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="flex flex-col h-full bg-zinc-100 p-4 items-center justify-center">
        <div className="flex flex-col-reverse gap-1">
            {['s','s','a','P'].map((char, i) => (
                <div key={i} className="w-16 h-8 bg-white border border-zinc-400 flex items-center justify-center shadow-sm text-xs font-mono text-zinc-500">
                    {state.inputAttempt.length > (3-i) ? state.inputAttempt[3-i] : '?'}
                </div>
            ))}
        </div>
        <div className="mt-4 text-[9px] text-zinc-500 uppercase tracking-widest">Stack Build</div>
        {state.inputAttempt === "Pass" && <div className="text-green-600 font-bold text-xs mt-2">MATCH</div>}
    </div>
);

// SQ38: Code Signing
const CodeSignApp: React.FC<{ state: any }> = ({ state }) => (
    <BrokenWindow title="TrustManager">
        <div className="flex flex-col items-center justify-center h-full space-y-2">
            <img src="https://win98icons.alexmeub.com/icons/png/certificate-0.png" className={`w-8 h-8 ${!state.isSigned ? 'grayscale opacity-50' : ''}`} />
            <div className={`text-[10px] font-bold border-2 px-2 py-1 ${state.isSigned ? 'border-green-600 text-green-700 bg-green-100' : 'border-red-600 text-red-600 bg-red-100'}`}>
                {state.isSigned ? "VERIFIED" : "TAMPERED"}
            </div>
        </div>
    </BrokenWindow>
);

// SQ39: Obfuscated
const ObfuscatedApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="flex flex-col h-full bg-black relative overflow-hidden">
        {/* Spaghetti lines */}
        <svg className="absolute inset-0 w-full h-full opacity-30 pointer-events-none">
            <path d="M10,10 Q50,100 90,10 T150,150" fill="none" stroke={state.flowRestored ? "#22c55e" : "#555"} strokeWidth="2" />
            <path d="M200,10 C150,100 10,200 100,100" fill="none" stroke={state.flowRestored ? "#22c55e" : "#555"} strokeWidth="2" />
        </svg>
        <div className="z-10 p-4 text-[9px] font-mono text-zinc-500">
            <div>JMP 0x401005</div>
            <div className="pl-4">JNZ 0x403000</div>
            <div className="pl-8">MOV EAX, EAX</div>
            <div className={`mt-8 text-center text-xs font-bold ${state.flowRestored ? 'text-green-500' : 'text-zinc-600'}`}>
                {state.flowRestored ? "CFG FLATTENED" : "CONTROL FLOW UNKNOWN"}
            </div>
        </div>
    </div>
);

// SQ40: Grandmaster
const GrandmasterApp: React.FC<{ state: any }> = ({ state }) => (
    <div className="flex flex-col h-full bg-[#0a0a0a] text-red-600 border-4 border-red-900 p-4 items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_20%,#000_100%)] z-10 pointer-events-none"></div>
        <div className="z-20 text-3xl font-black mb-6 animate-pulse tracking-tighter">THE ARCHITECT</div>
        <div className="z-20 grid grid-cols-2 gap-4 w-full max-w-[200px]">
            {['Anti-Debug', 'Integrity', 'VM', 'Kernel'].map((label, i) => {
                const key = `stage${i+1}`;
                const active = state[key];
                return (
                    <div key={key} className={`border p-2 text-center text-[8px] font-bold uppercase transition-all ${active ? 'border-green-600 text-green-500 bg-green-900/20' : 'border-red-900 text-red-900 opacity-50'}`}>
                        {label}
                    </div>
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
const TextFileApp: React.FC<{ state: any, content: string }> = ({ content }) => (
    <BrokenWindow title="Notepad">
        <div className="h-full bg-white text-black font-mono text-[10px] p-2 overflow-auto whitespace-pre-wrap">
            {content}
        </div>
    </BrokenWindow>
);

const MANIFESTO_TEXT = `
THE CONSCIENCE OF A HACKER

This is our world now... the world of the electron and the switch, the beauty of the baud. 
We make use of a service already existing without paying for what could be dirt-cheap if it wasn't run by profiteering gluttons, and you call us criminals. 
We explore... and you call us criminals. 
We seek after knowledge... and you call us criminals. 

You build your atom bombs, you wage your wars, you murder, cheat, and lie to us and try to make us believe it's for our own good, yet we're the criminals.

Yes, I am a criminal. My crime is that of curiosity.
`;

const TODO_TEXT = `
TODO LIST:
[x] Patch the buffer overflow in Level 31
[ ] Delete the 'backdoor' account (admin:hunter2)
[ ] Investigate why the Agents are glitching
[ ] Buy more coffee
[ ] REMEMBER: The observer is not the observed.
`;

const GREETZ_TEXT = `
========================================
       G R E E T I N G S  . N F O
========================================

  w00w00  -  Security is a process.
  ADM     -  We see you sniffing.
  cDc     -  Moo.
  L0pht   -  Heavy Industries.
  Phrack  -  Knowledge is free.
  
  Dead Protocol Society: 
  "The packet never dies."

  Shoutout to:
  b4b0, dildog, weld_pond, mudge, 
  route, aleph1, solar designer.

  WE ARE WATCHING.
========================================
`;


export const SIDE_QUESTS: SideQuest[] = [
  { id: 1, title: "Reverse Me #1", filename: "NAG_REMOVER.EXE", description: "Remove the nag screen.", component: NagScreenApp, memoryLayout: [{ key: 'showNag', label: 'NAG_FLAG', type: 'bool', offset: 0x900010 }], initialState: { showNag: true }, objective: (s) => s.archiveMemory.showNag === false },
  { id: 2, title: "Reverse Me #2", filename: "KEYCHECK.EXE", description: "Validate the key.", component: KeyGenApp, memoryLayout: [{ key: 'isRegistered', label: 'VALID', type: 'bool', offset: 0x900020 }], initialState: { isRegistered: false, userInput: "AABB" }, objective: (s) => s.archiveMemory.isRegistered === true },
  { id: 3, title: "Reverse Me #3", filename: "TRIAL_LIMIT.EXE", description: "Freeze the timer.", component: TimeTrialApp, memoryLayout: [{ key: 'timer', label: 'TIME', type: 'float', offset: 0x900080 }], initialState: { timer: 30.0 }, objective: (s) => s.archiveMemory.timer > 1000 },
  { id: 4, title: "Reverse Me #4", filename: "WRITEPRO.EXE", description: "Enable the menus.", component: DisabledMenuApp, memoryLayout: [{ key: 'enableSave', label: 'SAVE_BTN', type: 'bool', offset: 0x900100 }, { key: 'enablePrint', label: 'PRINT_BTN', type: 'bool', offset: 0x900110 }], initialState: { enableSave: false, enablePrint: false }, objective: (s) => s.archiveMemory.enableSave && s.archiveMemory.enablePrint },
  { id: 5, title: "Reverse Me #5", filename: "CD_CHECK.COM", description: "Bypass CD check.", component: CDCheckApp, memoryLayout: [{ key: 'cdFound', label: 'CD_OK', type: 'bool', offset: 0x900200 }], initialState: { cdFound: false }, objective: (s) => s.archiveMemory.cdFound === true },
  { id: 6, title: "Reverse Me #6", filename: "SPLASH.EXE", description: "Kill the splash screen.", component: SplashApp, memoryLayout: [{ key: 'splashTimer', label: 'TIMER', type: 'float', offset: 0x900300 }], initialState: { splashTimer: 20.0 }, objective: (s) => s.archiveMemory.splashTimer <= 0.1 },
  { id: 7, title: "Reverse Me #7", filename: "LOGIN.EXE", description: "Find the hardcoded password.", component: HardcodedSerialApp, memoryLayout: [{ key: 'inputAttempt', label: 'INPUT', type: 'string', offset: 0x900420 }, {key: 'isUnlocked', label: 'UNLOCK', type: 'bool', offset: 0x900430}], initialState: { inputAttempt: "", isUnlocked: false }, objective: (s) => s.archiveMemory.isUnlocked === true },
  { id: 8, title: "Reverse Me #8", filename: "WAREZ.EXE", description: "Reset run counter.", component: SharewareCounterApp, memoryLayout: [{ key: 'runsLeft', label: 'RUNS', type: 'int', offset: 0x900500 }], initialState: { runsLeft: 3 }, objective: (s) => s.archiveMemory.runsLeft > 100 },
  { id: 9, title: "Reverse Me #9", filename: "CALC.EXE", description: "Fix the math logic.", component: VBLogicApp, memoryLayout: [{ key: 'result', label: 'RES', type: 'int', offset: 0x900600 }], initialState: { result: 10 }, objective: (s) => s.archiveMemory.result === 100 },
  { id: 10, title: "Reverse Me #10", filename: "ADMIN.EXE", description: "Show hidden button.", component: HiddenControlsApp, memoryLayout: [{ key: 'showAdminBtn', label: 'VISIBLE', type: 'bool', offset: 0x900700 }], initialState: { showAdminBtn: false }, objective: (s) => s.archiveMemory.showAdminBtn === true },
  { id: 11, title: "Reverse Me #11", filename: "PACKED.EXE", description: "Unpack the binary.", component: PackerApp, memoryLayout: [{ key: 'isPacked', label: 'PACKED', type: 'bool', offset: 0x900800 }, { key: 'secretKey', label: 'KEY', type: 'string', offset: 0x900810 }], initialState: { isPacked: true, secretKey: "KEY" }, objective: (s) => s.archiveMemory.isPacked === false },
  { id: 12, title: "Reverse Me #12", filename: "RNG_NAG.EXE", description: "Disable random nag.", component: RandomNagApp, memoryLayout: [{ key: 'nagProbability', label: 'PROB', type: 'float', offset: 0x900900 }], initialState: { nagProbability: 0.8, nagVisible: true }, objective: (s) => s.archiveMemory.nagProbability === 0 },
  { id: 13, title: "Reverse Me #13", filename: "INLINE.EXE", description: "Find built password.", component: InlineCompApp, memoryLayout: [{ key: 'builtPassword', label: 'STR', type: 'string', offset: 0x900A00 }], initialState: { builtPassword: "ADMIN" }, objective: (s) => s.archiveMemory.builtPassword === "CRACKED" },
  { id: 14, title: "Reverse Me #14", filename: "SMC.EXE", description: "Decrypt the code.", component: SMCApp, memoryLayout: [{ key: 'isDecrypted', label: 'DECRYPT', type: 'bool', offset: 0x900B00 }], initialState: { isDecrypted: false, codeIntegrity: 100 }, objective: (s) => s.archiveMemory.isDecrypted === true },
  { id: 15, title: "Reverse Me #15", filename: "VAULT.EXE", description: "Bypass checksum.", component: ChecksumApp, memoryLayout: [{ key: 'checksumValid', label: 'CHK_OK', type: 'bool', offset: 0x900C10 }, { key: 'balance', label: 'BAL', type: 'int', offset: 0x900C00 }], initialState: { balance: 50, checksumValid: true, checksum: 12345 }, objective: (s) => s.archiveMemory.balance > 1000 && s.archiveMemory.checksumValid },
  { id: 16, title: "Reverse Me #16", filename: "REGISTRY.EXE", description: "Reset registry days.", component: RegistryApp, memoryLayout: [{ key: 'daysLeft', label: 'DAYS', type: 'int', offset: 0x900D00 }], initialState: { daysLeft: 5 }, objective: (s) => s.archiveMemory.daysLeft > 30 },
  { id: 17, title: "Reverse Me #17", filename: "DONGLE.EXE", description: "Emulate hardware key.", component: DongleApp, memoryLayout: [{ key: 'donglePresent', label: 'HASP', type: 'bool', offset: 0x900E00 }], initialState: { donglePresent: false, licenseTier: 0 }, objective: (s) => s.archiveMemory.donglePresent === true },
  { id: 18, title: "Reverse Me #18", filename: "POLY.EXE", description: "Decrypt polymorphic layers.", component: PolymorphicApp, memoryLayout: [{ key: 'layer', label: 'LAYER', type: 'int', offset: 0x900F00 }], initialState: { layer: 0, jumpTarget: '0x401000', xorKey: 0x55 }, objective: (s) => s.archiveMemory.layer >= 5 },
  { id: 19, title: "Reverse Me #19", filename: "CAVE.EXE", description: "Inject code cave.", component: CodeCaveApp, memoryLayout: [{ key: 'counter', label: 'CNT', type: 'int', offset: 0x901000 }], initialState: { counter: 0, caveCode: "" }, objective: (s) => s.archiveMemory.counter >= 1000 },
  { id: 20, title: "Reverse Me #20", filename: "ANTIDBG.EXE", description: "Hide from debugger.", component: AntiDebugApp, memoryLayout: [{ key: 'isDebuggerDetected', label: 'DBG_FLAG', type: 'bool', offset: 0x901100 }], initialState: { isDebuggerDetected: true }, objective: (s) => s.archiveMemory.isDebuggerDetected === false },
  {
    id: 21,
    title: "Reverse Me #21: Import Rebuilding",
    filename: "UNPACKED_UPX.EXE",
    description: "The Import Address Table is corrupted after unpacking. Rebuild the IAT to restore functionality.",
    component: IATReconstructionApp,
    memoryLayout: [
      { key: 'kernel32_MessageBoxA', label: 'IAT_MsgBox', type: 'int', offset: 0x901250 },
      { key: 'kernel32_ExitProcess', label: 'IAT_Exit', type: 'int', offset: 0x901254 },
      { key: 'iatValid', label: 'IAT_OK', type: 'bool', offset: 0x901260 }
    ],
    initialState: {
      kernel32_MessageBoxA: 0x00000000,
      kernel32_ExitProcess: 0x00000000,
      iatValid: false
    },
    objective: (s) => s.archiveMemory.iatValid === true &&
                       s.archiveMemory.kernel32_MessageBoxA !== 0 &&
                       s.archiveMemory.kernel32_ExitProcess !== 0
  },
  {
    id: 22,
    title: "Reverse Me #22: API Redirection",
    filename: "REDIRECT.EXE",
    description: "Redirect MessageBoxA to a custom handler. Change the API target address.",
    component: APIRedirectionApp,
    memoryLayout: [
      { key: 'messageBoxTarget', label: 'API_TARGET', type: 'int', offset: 0x901300 },
      { key: 'isRedirected', label: 'HOOKED', type: 'bool', offset: 0x901310 }
    ],
    initialState: {
      messageBoxTarget: 0x77D50000,
      isRedirected: false
    },
    objective: (s) => s.archiveMemory.isRedirected === true &&
                       s.archiveMemory.messageBoxTarget !== 0x77D50000
  },
  {
    id: 23,
    title: "Reverse Me #23: Stolen Bytes",
    filename: "STOLEN_EP.EXE",
    description: "The entry point prologue was stolen by a protector. Restore the original bytes: 55 8B EC 83 EC 40",
    component: StolenBytesApp,
    memoryLayout: [
      { key: 'entryPointBytes', label: 'EP_CODE', type: 'string', offset: 0x901400 },
      { key: 'bytesRestored', label: 'RESTORED', type: 'bool', offset: 0x901410 }
    ],
    initialState: {
      entryPointBytes: "CC CC CC CC CC CC",
      bytesRestored: false
    },
    objective: (s) => s.archiveMemory.entryPointBytes === "55 8B EC 83 EC 40" &&
                       s.archiveMemory.bytesRestored === true
  },
  {
    id: 24,
    title: "Reverse Me #24: Runtime Patcher",
    filename: "LOADER.EXE",
    description: "Create a loader to patch the target process in memory. Activate loader and apply patch.",
    component: RuntimePatcherApp,
    memoryLayout: [
      { key: 'loaderActive', label: 'LOADER_RUN', type: 'bool', offset: 0x901500 },
      { key: 'patchApplied', label: 'PATCH_OK', type: 'bool', offset: 0x901510 },
      { key: 'targetPID', label: 'PID', type: 'int', offset: 0x901520 }
    ],
    initialState: {
      loaderActive: false,
      patchApplied: false,
      targetPID: 0
    },
    objective: (s) => s.archiveMemory.loaderActive === true &&
                       s.archiveMemory.patchApplied === true
  },
  {
    id: 25,
    title: "Reverse Me #25: Armadillo Unpacker",
    filename: "ARMADILLO.EXE",
    description: "Unpack this Armadillo-protected executable. Find OEP (0x00401000) and rebuild IAT.",
    component: ArmadilloUnpackerApp,
    memoryLayout: [
      { key: 'isPacked', label: 'PACKED', type: 'bool', offset: 0x901600 },
      { key: 'oepFound', label: 'OEP', type: 'int', offset: 0x901610 },
      { key: 'iatRebuilt', label: 'IAT_OK', type: 'bool', offset: 0x901620 },
      { key: 'isUnpacked', label: 'UNPACKED', type: 'bool', offset: 0x901630 }
    ],
    initialState: {
      isPacked: true,
      oepFound: 0x00000000,
      iatRebuilt: false,
      isUnpacked: false
    },
    objective: (s) => s.archiveMemory.isUnpacked === true &&
                       s.archiveMemory.oepFound === 0x00401000 &&
                       s.archiveMemory.iatRebuilt === true
  },
  {
    id: 26,
    title: "Reverse Me #26: SEH Exploitation",
    filename: "CRASH_HDL.EXE",
    description: "The app crashes on purpose. Patch the Exception Handler address to run your code instead of terminating.",
    component: SEHApp,
    memoryLayout: [{ key: 'handlerPatched', label: 'SEH_PTR', type: 'bool', offset: 0x901700 }],
    initialState: { handlerPatched: false },
    objective: (s) => s.archiveMemory.handlerPatched === true
  },
  {
    id: 27,
    title: "Reverse Me #27: Encrypted RAM",
    filename: "BANK_XOR.EXE",
    description: "Values are XOR encrypted. You see 100, but memory holds (100 ^ Key). Find the raw value.",
    component: EncryptedMemApp,
    memoryLayout: [{ key: 'storedGold', label: 'RAW_VAL', type: 'int', offset: 0x901800 }, { key: 'displayGold', label: 'VISUAL', type: 'int', offset: 0x901810 }],
    initialState: { storedGold: 100 ^ 0xDEAD, displayGold: 100 },
    objective: (s) => (s.archiveMemory.storedGold ^ 0xDEAD) > 1000
  },
  {
    id: 28,
    title: "Reverse Me #28: Nanomites",
    filename: "NANO_DBG.EXE",
    description: "Code is replaced with INT 3 (Breakpoints). The parent process handles execution. Restore original bytes.",
    component: NanomiteApp,
    memoryLayout: [{ key: 'nanomitesResolved', label: 'CODE_FIX', type: 'bool', offset: 0x901900 }],
    initialState: { nanomitesResolved: false },
    objective: (s) => s.archiveMemory.nanomitesResolved === true
  },
  {
    id: 29,
    title: "Reverse Me #29: TLS Callback",
    filename: "PRE_MAIN.EXE",
    description: "Debugger detected before Main(). Nullify the TLS Callback Table in the PE Header.",
    component: TLSApp,
    memoryLayout: [{ key: 'tlsBypassed', label: 'TLS_PTR', type: 'bool', offset: 0x901A00 }],
    initialState: { tlsBypassed: false },
    objective: (s) => s.archiveMemory.tlsBypassed === true
  },
  {
    id: 30,
    title: "Reverse Me #30: Injection",
    filename: "INJECT.EXE",
    description: "The logic is in a secondary process. Hook the CreateRemoteThread call to intercept the payload.",
    component: InjectionApp,
    memoryLayout: [{ key: 'isInjected', label: 'INJECTED', type: 'bool', offset: 0x901B00 }],
    initialState: { isInjected: false },
    objective: (s) => s.archiveMemory.isInjected === true
  },
  {
    id: 31,
    title: "Reverse Me #31: Overlay Data",
    filename: "SETUP.EXE",
    description: "Key is hidden at the end of the file (EOF). It is not loaded into memory. Read raw file on disk.",
    component: OverlayApp,
    memoryLayout: [{ key: 'overlayKey', label: 'EOF_DATA', type: 'string', offset: 0x901C00 }],
    initialState: { overlayKey: "HIDDEN" },
    objective: (s) => s.archiveMemory.overlayKey === "EXTRACTED"
  },
  {
    id: 32,
    title: "Reverse Me #32: Env Vars",
    filename: "CONSOLE.EXE",
    description: "App checks %LICENSE_KEY%. Inject this variable into the process environment block.",
    component: EnvVarApp,
    memoryLayout: [{ key: 'envValue', label: 'ENV_VAR', type: 'string', offset: 0x901D00 }],
    initialState: { envValue: "NULL" },
    objective: (s) => s.archiveMemory.envValue === "1337"
  },
  {
    id: 33,
    title: "Reverse Me #33: Hardware BP",
    filename: "DR_SCAN.EXE",
    description: "Scanning Debug Registers (DR0-DR7). Clear the context structure before the check runs.",
    component: HWBPApp,
    memoryLayout: [{ key: 'dr7Detected', label: 'DR7_FLAG', type: 'bool', offset: 0x901E00 }],
    initialState: { dr7Detected: true },
    objective: (s) => s.archiveMemory.dr7Detected === false
  },
  {
    id: 34,
    title: "Reverse Me #34: Driver Check",
    filename: "ROOTKIT.EXE",
    description: "Kernel driver detected. Unload the driver or hook NtQuerySystemInformation.",
    component: DriverCheckApp,
    memoryLayout: [{ key: 'driverFound', label: 'DRV_FOUND', type: 'bool', offset: 0x901F00 }],
    initialState: { driverFound: true },
    objective: (s) => s.archiveMemory.driverFound === false
  },
  {
    id: 35,
    title: "Reverse Me #35: NTP Time",
    filename: "SYNC.EXE",
    description: "Online validation. Spoof the NTP packet response to return a valid date (2023).",
    component: NTPApp,
    memoryLayout: [{ key: 'serverTime', label: 'NTP_PKT', type: 'string', offset: 0x902000 }],
    initialState: { serverTime: "2025-01-01" },
    objective: (s) => s.archiveMemory.serverTime === "2023-12-31"
  },
  {
    id: 36,
    title: "Reverse Me #36: VM Logic",
    filename: "VIRTUAL.EXE",
    description: "Logic runs in a custom VM. Reverse the bytecode handler to find the winning register value.",
    component: VMApp,
    memoryLayout: [{ key: 'vmReg', label: 'VM_REG', type: 'int', offset: 0x902110 }, { key: 'vEip', label: 'VM_IP', type: 'int', offset: 0x902100 }],
    initialState: { vEip: 0, vmReg: 0 },
    objective: (s) => s.archiveMemory.vmReg === 15
  },
  {
    id: 37,
    title: "Reverse Me #37: Stack Strings",
    filename: "STACK.EXE",
    description: "String is built at runtime (MOV [EBP-4], 'P'). Assemble the password manually.",
    component: StackStringApp,
    memoryLayout: [{ key: 'inputAttempt', label: 'STACK_STR', type: 'string', offset: 0x902200 }],
    initialState: { inputAttempt: "" },
    objective: (s) => s.archiveMemory.inputAttempt === "Pass"
  },
  {
    id: 38,
    title: "Reverse Me #38: Code Signing",
    filename: "TRUST.EXE",
    description: "Binary signature check failed. Patch WinVerifyTrust to return 0 (Success).",
    component: CodeSignApp,
    memoryLayout: [{ key: 'isSigned', label: 'CERT_OK', type: 'bool', offset: 0x902300 }],
    initialState: { isSigned: false },
    objective: (s) => s.archiveMemory.isSigned === true
  },
  {
    id: 39,
    title: "Reverse Me #39: Obfuscation",
    filename: "FLATTEN.EXE",
    description: "Control Flow Flattening. Identify the dispatcher and force the correct path.",
    component: ObfuscatedApp,
    memoryLayout: [{ key: 'flowRestored', label: 'CFG_FIX', type: 'bool', offset: 0x902400 }],
    initialState: { flowRestored: false },
    objective: (s) => s.archiveMemory.flowRestored === true
  },
  {
    id: 40,
    title: "Reverse Me #40: The Architect",
    filename: "GODMODE.EXE",
    description: "The final test. Bypass all checks simultaneously.",
    component: GrandmasterApp,
    memoryLayout: [
        { key: 'stage1', label: 'CHK_1', type: 'bool', offset: 0x902500 },
        { key: 'stage2', label: 'CHK_2', type: 'bool', offset: 0x902510 },
        { key: 'stage3', label: 'CHK_3', type: 'bool', offset: 0x902520 },
        { key: 'stage4', label: 'CHK_4', type: 'bool', offset: 0x902530 }
    ],
    initialState: { stage1: false, stage2: false, stage3: false, stage4: false },
    objective: (s) => s.archiveMemory.stage1 && s.archiveMemory.stage2 && s.archiveMemory.stage3 && s.archiveMemory.stage4
  },
  // EASTER EGG FILES
  { 
      id: 99, 
      title: "Manifesto", 
      filename: "HACKER.TXT", 
      description: "A digital relic from 1986.", 
      component: ({state}) => <TextFileApp state={state} content={MANIFESTO_TEXT} />,
      memoryLayout: [], 
      initialState: {}, 
      objective: (s) => true 
  },
  { 
      id: 100, 
      title: "TODO", 
      filename: "DEV_TODO.TXT", 
      description: "Developer notes found on server.", 
      component: ({state}) => <TextFileApp state={state} content={TODO_TEXT} />,
      memoryLayout: [], 
      initialState: {}, 
      objective: (s) => true 
  },
  { 
      id: 101, 
      title: "Greetings", 
      filename: "GREETZ.NFO", 
      description: "Shoutouts to the underground.", 
      component: ({state}) => <TextFileApp state={state} content={GREETZ_TEXT} />,
      memoryLayout: [], 
      initialState: {}, 
      objective: (s) => true 
  }
];
