import React from 'react';
import { SideQuest } from './types';
import {
  NagScreenApp,
  KeyGenApp,
  TimeTrialApp,
  DisabledMenuApp,
  CDCheckApp,
  SplashApp,
  HardcodedSerialApp,
  SharewareCounterApp,
  VBLogicApp,
  HiddenControlsApp,
  PackerApp,
  RandomNagApp,
  InlineCompApp,
  SMCApp,
  ChecksumApp,
  RegistryApp,
  DongleApp,
  PolymorphicApp,
  CodeCaveApp,
  AntiDebugApp,
  IATReconstructionApp,
  APIRedirectionApp,
  StolenBytesApp,
  RuntimePatcherApp,
  ArmadilloUnpackerApp,
  SEHApp,
  EncryptedMemApp,
  NanomiteApp,
  TLSApp,
  InjectionApp,
  OverlayApp,
  EnvVarApp,
  HWBPApp,
  DriverCheckApp,
  NTPApp,
  VMApp,
  StackStringApp,
  CodeSignApp,
  ObfuscatedApp,
  GrandmasterApp,
  TextFileApp,
  isValid2023Date,
} from './sideQuestApps';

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
  { id: 13, title: "Reverse Me #13", filename: "INLINE.EXE", description: "Read the inline comparison chain to recover the built password.", component: InlineCompApp, memoryLayout: [{ key: 'builtPassword', label: 'STR', type: 'string', offset: 0x900A00 }], initialState: { builtPassword: "" }, objective: (s) => s.archiveMemory.builtPassword === "CRACKED" },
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
    description: "Online validation. Spoof the NTP packet response to return any valid 2023 date (e.g. 2023-12-31).",
    component: NTPApp,
    memoryLayout: [{ key: 'serverTime', label: 'NTP_PKT', type: 'string', offset: 0x902000 }],
    initialState: { serverTime: "2025-01-01" },
    objective: (s) => isValid2023Date(s.archiveMemory.serverTime)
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
