/**
 * Pure success predicates shared by the canvas and the tests.
 *
 * Keeping these outside the render function prevents zero-coalescing bugs:
 * `value || fallback` turns a winning 0 into a non-zero fallback (UID/GID 0 on
 * Level 44, watchdog/obfuscation 0 on Level 27). Use `??` so explicit zero
 * values are preserved.
 */
export interface Level27CanvasInput {
  health?: number;
  sortValue1?: number;
  sortValue2?: number;
  sortValue3?: number;
  debugDetected?: boolean;
}

export function level27CanvasState(state: Level27CanvasInput) {
  const balance = state.health ?? 100;
  const watchdog = state.sortValue1 ?? 1;
  const antiDebug = state.debugDetected === true;
  const obfuscation = state.sortValue2 ?? 3;
  const heartbeat = state.sortValue3 ?? 0;
  const balanceOk = balance > 9000;
  const watchdogOff = watchdog === 0;
  const antiDebugOff = !antiDebug;
  const obfuscationOff = obfuscation === 0;
  const heartbeatOk = heartbeat === 1;
  const allSuccess = balanceOk && watchdogOff && antiDebugOff && obfuscationOff && heartbeatOk;
  return {
    balance,
    watchdog,
    antiDebug,
    obfuscation,
    heartbeat,
    balanceOk,
    watchdogOff,
    antiDebugOff,
    obfuscationOff,
    heartbeatOk,
    allSuccess,
  };
}

export interface Level44CanvasInput {
  baseAddress?: string;
  sortValue1?: number;
  sortValue2?: number;
  libcBase?: string;
  eip?: string;
  payload?: string;
  kernelMode?: boolean;
  isAdmin?: boolean;
}

export function level44CanvasState(state: Level44CanvasInput) {
  const credStruct = parseInt((state.baseAddress || '00000000').replace('0x', ''), 16);
  const uid = state.sortValue1 ?? 1000;
  const gid = state.sortValue2 ?? 1000;
  const caps = parseInt((state.libcBase || '00000000').replace('0x', ''), 16);
  const ringLevel = parseInt((state.eip || '00000003').replace('0x', ''), 16);
  const rootPayload = state.payload || '';
  const kernelMode = state.kernelMode ?? false;
  const rootSuccess = state.isAdmin === true;
  const credValid = (state.baseAddress || '').toLowerCase().replace('0x', '').padStart(8, '0') === 'ffff8800';
  const uidRoot = uid === 0;
  const gidRoot = gid === 0;
  const capsAll = caps === 0xFFFFFFFF;
  const ring0 = ringLevel === 0;
  const payloadValid = rootPayload.toLowerCase().includes('root');
  const allSuccess = credValid && uidRoot && gidRoot && capsAll && ring0 && payloadValid && kernelMode && rootSuccess;
  return {
    credStruct,
    uid,
    gid,
    caps,
    ringLevel,
    rootPayload,
    kernelMode,
    rootSuccess,
    credValid,
    uidRoot,
    gidRoot,
    capsAll,
    ring0,
    payloadValid,
    allSuccess,
  };
}
