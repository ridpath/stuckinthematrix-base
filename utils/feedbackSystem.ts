import { GameState } from '../types';
import { CURRICULUM } from '../levels';
import { asRopChain } from './ropChain';
import { ropChainInOrder } from '../level37';
import { levelHintStep } from '../src/data/levelPedagogy';

export interface FeedbackMessage {
  type: 'success' | 'error' | 'hint' | 'warning' | 'info';
  message: string;
  duration?: number;
  sound?: boolean;
}

export interface ValidationResult {
  success: boolean;
  feedback: string;
  isLuckyGuess?: boolean;
  correctApproach?: boolean;
  /**
   * When true, App must NOT apply the write: the validation is a hard gate,
   * not advice. Level 1 uses this so an unobserved 100→1000 health edit
   * cannot satisfy the objective (production-gaps item 10).
   */
  reject?: boolean;
}

export class FeedbackSystem {
  private static messageQueue: FeedbackMessage[] = [];

  static addMessage(msg: FeedbackMessage): void {
    this.messageQueue.push({
      ...msg,
      duration: msg.duration || 3000,
      sound: msg.sound !== false
    });
  }

  static getMessages(): FeedbackMessage[] {
    return [...this.messageQueue];
  }

  static clearMessages(): void {
    this.messageQueue = [];
  }

  static validateModification(
    key: string,
    oldValue: any,
    newValue: any,
    level: number,
    state: GameState
  ): ValidationResult {
    type StageCheck = { key: string; label: string; ok: boolean; need: string; note?: string };
    const stageFeedback = (checks: StageCheck[], k: string, n: any, doneMsg: string, fallback: string): ValidationResult => {
      const passed = checks.filter(c => c.ok).length;
      const total = checks.length;
      const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
      if (passed === total) return { success: true, feedback: doneMsg, correctApproach: true };
      const shown = typeof n === 'object' && n !== null ? '[data]' : String(n);
      const hit = checks.find(c => c.key === k);
      if (hit) {
        if (hit.ok) return { success: false, feedback: `${hit.label} = ${shown}. ${hit.note || 'Condition met.'} (${passed}/${total}, failing: ${failing})`, correctApproach: true };
        return { success: false, feedback: `${hit.label} = ${shown}. ${hit.need} (${passed}/${total}, failing: ${failing})`, correctApproach: false };
      }
      return { success: false, feedback: `${fallback} (${passed}/${total}, failing: ${failing})`, correctApproach: false };
    };
    const levelValidators: Record<number, (k: string, o: any, n: any, s: GameState) => ValidationResult> = {
      // Wave 2: validator feedback is pre-completion text. It names the field
      // and the technique, never the winning literal. Exact working lives in
      // the post-completion Debrief panel.
      1: (k, _o, n, s) => {
        if (k === 'health' && Number(n) >= 1000) {
          const observed = (s.damageTakenTotal ?? 0) > 0;
          if (!observed) {
            return {
              success: false,
              reject: true,
              feedback: 'You have not observed the change yet. Let the VOID hazard damage you, then rescan and rewrite what moved.',
              isLuckyGuess: true,
              correctApproach: false,
            };
          }
          return { success: true, feedback: 'Signal integrity restored. You observed the change before rewriting it.', correctApproach: true };
        }
        return { success: false, feedback: k === 'health' ? 'That value does not stabilize the projection yet. Compare the observed amount with the objective threshold.' : 'That field is not the projection health. Observe what changes when the hazard touches you.', correctApproach: false };
      },
      2: (k, _o, n, _s) => {
        if (k === 'playerX' && Number(n) > 700) {
          return { success: true, feedback: 'Phase shift successful. The stored coordinate now sits beyond the exit threshold.', correctApproach: true };
        }
        if (k === 'playerX' && Number(n) > 400) {
          return { success: false, feedback: 'The firewall is behind that coordinate, but the exit threshold is further. Read the objective requirement again.', correctApproach: false };
        }
        return { success: false, feedback: 'Your horizontal position is a float in memory. Locate it and rewrite it past the exit threshold.', correctApproach: false };
      },
      3: (k, _o, n, _s) => {
        if (k === 'ammo' && Number(n) > 900) {
          return { success: true, feedback: 'Ammunition cache unlocked. The pointed-to value clears the objective threshold.', correctApproach: true };
        }
        if (k === 'baseAddress') {
          return { success: false, feedback: 'The static pointer is a map, not the payload. Leave it and change the value it points to.', correctApproach: false };
        }
        return { success: false, feedback: 'Follow the static pointer to the dynamic ammunition value and raise that value.', correctApproach: false };
      },
      4: (k, _o, n, _s) => {
        if (k === 'isAdmin' && n === true) {
          return { success: true, feedback: 'Privilege flag set. The gate at x=600 now opens.', correctApproach: true };
        }
        return { success: false, feedback: 'The gate reads a boolean access flag. Find the flag that is clear while the gate is shut and set it open.', correctApproach: false };
      },
      5: (k, _o, n, _s) => {
        if (k === 'inventory' && Array.isArray(n) && n[0] === 'TRINITY') {
          return { success: true, feedback: 'Identity spoofed. The stored name matches the operator the system expects.', correctApproach: true };
        }
        return { success: false, feedback: 'The identity is a fixed-length string in the inventory field. Replace every character with the codename the briefing describes.', correctApproach: false };
      },
      6: (k, _o, n, _s) => {
        if (k === 'isNopEnabled' && n === true) {
          return { success: true, feedback: 'NOP patch applied. The branch is neutralised and execution falls through.', correctApproach: true };
        }
        return { success: false, feedback: 'Find the boolean patch state that tells the validation routine whether the branch is live or patched.', correctApproach: false };
      },
      7: (k, _o, n, _s) => {
        if (k === 'doorLocked' && n === false) {
          return { success: true, feedback: 'Lock flag cleared. The door now treats itself as unlocked.', correctApproach: true };
        }
        if (k === 'inventory') {
          return { success: false, feedback: 'A key is the intended path, but this door trusts a memory flag. Look at the lock state instead.', correctApproach: false };
        }
        return { success: false, feedback: 'Find the door lock boolean and clear it so the door opens.', correctApproach: false };
      },
      8: (k, _o, _n, s) => {
        const sorted = s.sortValue1 === 2 && s.sortValue2 === 5 && s.sortValue3 === 8;
        if (sorted) {
          return { success: true, feedback: 'Order emerges from chaos. The blocks are in ascending order.', correctApproach: true };
        }
        if (k.startsWith('sortValue')) {
          return { success: false, feedback: 'Not sorted yet. Rearrange the three supplied values (5, 2, 8) into ascending order: the smallest comes first, then the middle, then the largest.', correctApproach: true };
        }
        return { success: false, feedback: 'The objective reads the three memory blocks. Rearrange the supplied values 5, 2 and 8 so MEM_BLOCK_A < MEM_BLOCK_B < MEM_BLOCK_C.', correctApproach: false };
      },
      9: (k, _o, n, s) => {
        if (k === 'esp') {
          const parsed = typeof n === 'string'
            ? parseInt(n.replace(/^0x/i, ''), 16)
            : typeof n === 'number' && Number.isFinite(n) ? n >>> 0 : NaN;
          if (parsed === 0x400) {
            return { success: true, feedback: 'The pointer has moved to the origin boundary. The call history is discarded.', correctApproach: true };
          }
          if (Number.isNaN(parsed)) {
            return { success: false, feedback: 'The stack pointer field expects a hexadecimal address.', correctApproach: false };
          }
          if (parsed < 0x1000) {
            return { success: false, feedback: 'Close. Keep moving the pointer toward the origin boundary.', correctApproach: true };
          }
          if (parsed < 0xBFFF0000) {
            return { success: false, feedback: 'The pointer is descending through the stack. Keep unwinding toward the entry boundary.', correctApproach: true };
          }
          return { success: false, feedback: 'The pointer still marks the top of the active stack. Move it toward the origin boundary.', correctApproach: true };
        }
        if (k === 'stack') {
          return { success: false, feedback: 'Leave the stack frames alone; change where the stack pointer points.', correctApproach: false };
        }
        return { success: false, feedback: 'The objective tracks the static stack pointer. Move it to the origin boundary described in the briefing.', correctApproach: false };
      },
      10: (k, o, n, _s) => {
        if (k === 'heap') {
          if (Array.isArray(n) && n.length === 0) {
            return { success: true, feedback: 'The heap is empty. Every leaked allocation is released.', correctApproach: true };
          }
          const oldCount = Array.isArray(o) ? o.length : 0;
          const newCount = Array.isArray(n) ? n.length : 0;
          if (newCount < oldCount) {
            return { success: false, feedback: 'You freed part of the heap. Keep removing allocations until the table is empty.', correctApproach: true };
          }
          if (newCount > oldCount) {
            return { success: false, feedback: 'You are adding allocations, which deepens the leak. The table needs to shrink to nothing.', correctApproach: false };
          }
          return { success: false, feedback: 'The allocation table is unchanged. Find the heap array and empty it.', correctApproach: false };
        }
        if (k === 'baseAddress') {
          return { success: false, feedback: 'The base address is not the leak. The allocation table itself needs to be emptied.', correctApproach: false };
        }
        return { success: false, feedback: 'Find the heap allocation array and replace it with an empty array.', correctApproach: false };
      },
      11: (k, _o, n, _s) => {
        if (k === 'isAdmin') {
          if (n === true) {
            return { success: true, feedback: 'Firewall active. The filter drops the malicious traffic and the uplink is severed.', correctApproach: true };
          }
          return { success: false, feedback: 'The filter still permits the traffic. Activate the firewall flag so packets from the server are dropped.', correctApproach: false };
        }
        if (k === 'packets') {
          return { success: false, feedback: 'Packets are symptoms, not the rule. Change the filter that decides whether they pass.', correctApproach: false };
        }
        return { success: false, feedback: 'Find the firewall permission boolean. While it permits traffic the connection stays alive.', correctApproach: false };
      },
      12: (k, _o, n, _s) => {
        if (k === 'score') {
          if (n === 0) {
            return { success: true, feedback: 'XOR key nullified. The ciphertext now decrypts to itself and the exit coordinates emerge.', correctApproach: true };
          }
          return { success: false, feedback: 'The key still transforms the ciphertext. Ask which byte value has no effect when XORed with another byte.', correctApproach: false };
        }
        if (k === 'playerX') {
          return { success: false, feedback: 'The ciphertext resets each frame. Change the key that transforms it, not the encrypted coordinate.', correctApproach: false };
        }
        return { success: false, feedback: 'Find the byte field holding the XOR key and give it the value that leaves bytes unchanged.', correctApproach: false };
      },
      13: (k, _o, n, _s) => {
        if (k === 'mutexLocked') {
          if (n === false) {
            return { success: true, feedback: 'Mutex released. The scheduler sees it as available and grants your thread access.', correctApproach: true };
          }
          return { success: false, feedback: 'The mutex is still held. Clear the lock flag to break the deadlock.', correctApproach: false };
        }
        if (k === 'playerX' || k === 'playerY') {
          return { success: false, feedback: 'Position does not affect the scheduler. Change the mutex state instead.', correctApproach: false };
        }
        return { success: false, feedback: 'Find the mutex boolean in memory and clear it. Waiting will not free a lock whose holder is stuck.', correctApproach: false };
      },
      14: (k, _o, _n, s) => {
        const healthValid = s.health === 100;
        const expectedHash = s.health ^ 0x5A;
        const hashValid = s.score === expectedHash;
        const expectedSum = s.health + s.score;
        const sumValid = s.sortValue1 === expectedSum;
        const expectedKey = s.health * 3;
        const keyValid = s.sortValue2 === expectedKey;
        if (healthValid && hashValid && sumValid && keyValid) {
          return { success: true, feedback: 'All integrity layers agree. The warden accepts the forged signature.', correctApproach: true };
        }
        const checks: Array<{ key: string; label: string; ok: boolean }> = [
          { key: 'health', label: 'HEALTH_VAL', ok: healthValid },
          { key: 'score', label: 'INTEGRITY_HASH', ok: hashValid },
          { key: 'sortValue1', label: 'VALIDATION_SUM', ok: sumValid },
          { key: 'sortValue2', label: 'GUARDIAN_KEY', ok: keyValid },
        ];
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        const hit = checks.find(c => c.key === k);
        if (k === 'health' && !healthValid) {
          return { success: false, feedback: 'HEALTH_VAL is the anchor the warden expects. Leave it at its accepted value and derive the checks from it.', correctApproach: false };
        }
        if (hit) {
          if (hit.ok) {
            return { success: false, feedback: `${hit.label} satisfies its relation. Still failing: ${failing}.`, correctApproach: true };
          }
          return { success: false, feedback: `${hit.label} does not satisfy its formula yet. Check its relationship to HEALTH_VAL and the previous check.`, correctApproach: false };
        }
        return { success: false, feedback: `Multi-stage integrity check. Failing: ${failing}. Work from HEALTH_VAL through hash, sum and key.`, correctApproach: false };
      },
      15: (k, _o, _n, s) => {
        const checks: Array<{ key: string; label: string; ok: boolean }> = [
          { key: 'sortValue1', label: 'PATH_NODE_1', ok: s.sortValue1 === 100 },
          { key: 'sortValue2', label: 'PATH_NODE_2', ok: s.sortValue2 === 200 },
          { key: 'sortValue3', label: 'PATH_NODE_3', ok: s.sortValue3 === 300 },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'All waypoints connected. The navigation graph is whole.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        const hit = checks.find(c => c.key === k);
        if (hit) {
          if (hit.ok) {
            return { success: false, feedback: `${hit.label} is connected to the right node. Still failing: ${failing}.`, correctApproach: true };
          }
          return { success: false, feedback: `${hit.label} does not reference the waypoint for that route step. Read the route order and the ID pattern.`, correctApproach: false };
        }
        return { success: false, feedback: `Navigation graph incomplete. Failing: ${failing}. Reconstruct the route in order.`, correctApproach: false };
      },
      16: (k, _o, _n, s) => {
        const checks: Array<{ key: string; label: string; ok: boolean }> = [
          { key: 'health', label: 'OPCODE_1', ok: s.health === 0x90 },
          { key: 'ammo', label: 'OPCODE_2', ok: s.ammo === 0x90 },
          { key: 'score', label: 'OPCODE_3', ok: s.score === 0x90 },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'All jumps patched to NOP. Execution falls straight through the validation routine.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        const hit = checks.find(c => c.key === k);
        if (hit) {
          if (hit.ok) {
            return { success: false, feedback: `${hit.label} is patched to the no-operation opcode. Still failing: ${failing}.`, correctApproach: true };
          }
          return { success: false, feedback: `${hit.label} is not the no-operation opcode. Look up the x86 NOP byte and mind the number base.`, correctApproach: false };
        }
        return { success: false, feedback: `Three jump opcodes guard the check. Failing: ${failing}. Replace each jump with the no-operation byte.`, correctApproach: false };
      },
      17: (k, _o, n, s) => {
        if (k === 'health' && typeof n === 'number' && n <= 0) {
          return { success: false, reject: true, feedback: 'HOOK_PAYLOAD_1 must be set to the passing return value. Clearing HEALTH terminates the process instead of hooking it.', correctApproach: false };
        }
        const status = Array.isArray(s.multiStageStatus) ? s.multiStageStatus : [false, false, false];
        const targets = [4096, 8192, 12288];
        const payloadKeys = ['health', 'ammo', 'score'];
        const payloadVals = [s.health, s.ammo, s.score];
        const targetKeys = ['sortValue1', 'sortValue2', 'sortValue3'];
        const complete = [0, 1, 2].every(i =>
          s[targetKeys[i] as 'sortValue1' | 'sortValue2' | 'sortValue3'] === targets[i] &&
          payloadVals[i] === 1 &&
          status[i] === true
        );
        if (complete) {
          return { success: true, feedback: 'All hooks installed. The validation functions return the passing payload.', correctApproach: true };
        }
        const failing: string[] = [];
        [0, 1, 2].forEach(i => {
          if (s[targetKeys[i] as 'sortValue1' | 'sortValue2' | 'sortValue3'] !== targets[i]) failing.push(`HOOK_TARGET_${i + 1}`);
          if (payloadVals[i] !== 1) failing.push(`HOOK_PAYLOAD_${i + 1}`);
          if (status[i] !== true) failing.push(`HOOK_ENABLED_${i + 1}`);
        });
        const targetIdx = targetKeys.indexOf(k);
        if (targetIdx >= 0) {
          const ok = s[targetKeys[targetIdx] as 'sortValue1' | 'sortValue2' | 'sortValue3'] === targets[targetIdx];
          return {
            success: false,
            feedback: ok
              ? `HOOK_TARGET_${targetIdx + 1} matches a function entry. Still failing: ${failing.join(', ')}.`
              : `HOOK_TARGET_${targetIdx + 1} does not match the function table entry for this hook. Check the aligned ascending addresses.`,
            correctApproach: ok,
          };
        }
        const payloadIdx = payloadKeys.indexOf(k);
        if (payloadIdx >= 0) {
          const ok = payloadVals[payloadIdx] === 1;
          return {
            success: false,
            feedback: ok
              ? `HOOK_PAYLOAD_${payloadIdx + 1} carries the passing return value. Still failing: ${failing.join(', ')}.`
              : `A hooked validator must return the passing value. Check HOOK_PAYLOAD_${payloadIdx + 1}.`,
            correctApproach: ok,
          };
        }
        if (k === 'multiStageStatus') {
          return { success: false, feedback: 'A hook stage enables only after both its target and payload are right.', correctApproach: false };
        }
        return { success: false, feedback: `Hook stages incomplete. Failing: ${failing.join(', ')}. Pair each target with its passing payload.`, correctApproach: false };
      },
      18: (k, _o, _n, s) => {
        const checks: Array<{ key: string; label: string; ok: boolean; need: string; note: string }> = [
          { key: 'sortValue1', label: 'HEAP_ALLOC', ok: s.sortValue1 === 0x5000, need: 'HEAP_ALLOC does not match the code cave address in the disassembly.', note: 'Cave address configured.' },
          { key: 'sortValue2', label: 'HEAP_SIZE', ok: s.sortValue2 === 64, need: 'HEAP_SIZE does not match the space the trampoline payload needs.', note: 'Cave size configured.' },
          { key: 'health', label: 'PAYLOAD_INJECT', ok: s.health === 0xC3, need: 'PAYLOAD_INJECT is not the return opcode x86 uses to finish the payload.', note: 'Payload opcode set.' },
          { key: 'ammo', label: 'DETOUR_JMP', ok: s.ammo === 0xE9, need: 'DETOUR_JMP is not the near-jump opcode that leaves the original function.', note: 'Detour opcode set.' },
          { key: 'score', label: 'RETURN_JMP', ok: s.score === 0xEB, need: 'RETURN_JMP is not the short-jump opcode that resumes the original flow.', note: 'Return opcode set.' },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'Trampoline complete. The cave, payload and jumps line up.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        const hit = checks.find(c => c.key === k);
        if (hit) {
          return {
            success: false,
            feedback: hit.ok ? `${hit.label}: ${hit.note} Still failing: ${failing}.` : hit.need,
            correctApproach: hit.ok,
          };
        }
        return { success: false, feedback: `Trampoline configuration incomplete. Failing: ${failing}. Read the disassembly and x86 opcode table.`, correctApproach: false };
      },
      19: (k, _o, _n, s) => {
        const checks: Array<{ key: string; label: string; ok: boolean }> = [
          { key: 'health', label: 'CASE_0_HANDLER', ok: s.health === 0x401000 },
          { key: 'ammo', label: 'CASE_1_HANDLER', ok: s.ammo === 0x401100 },
          { key: 'score', label: 'CASE_2_HANDLER', ok: s.score === 0x401200 },
          { key: 'sortValue1', label: 'CASE_3_HANDLER', ok: s.sortValue1 === 0x401300 },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'Jump table restored. Every case dispatches to its handler.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        const hit = checks.find(c => c.key === k);
        if (hit) {
          return {
            success: false,
            feedback: hit.ok
              ? `${hit.label} points at a valid handler. Still failing: ${failing}.`
              : `${hit.label} is not a handler address from the disassembly. Read the handler list and mind the number base.`,
            correctApproach: hit.ok,
          };
        }
        return { success: false, feedback: `Jump table incomplete. Failing: ${failing}. Fill the slots from the disassembly.`, correctApproach: false };
      },
      20: (k, _o, n, s) => {
        const checks: Array<{ key: string; label: string; ok: boolean; bad: string }> = [
          { key: 'health', label: 'OPAQUE_XOR_PASS', ok: s.health === 1, bad: 'OPAQUE_XOR_PASS does not match the benign outcome of the opaque predicate.' },
          { key: 'ammo', label: 'OPAQUE_IDENTITY_PASS', ok: s.ammo === 1, bad: 'OPAQUE_IDENTITY_PASS does not match the benign outcome of the identity predicate.' },
          { key: 'score', label: 'DEBUGGER_PRESENT', ok: s.score === 0, bad: 'The debugger check still reports a debugger. Find the flag and clear it.' },
          { key: 'sortValue1', label: 'TIMING_DELTA', ok: s.sortValue1 <= 1000 && s.sortValue1 > 0, bad: 'The timing delta is outside the believable window. Keep it positive and below the threshold.' },
        ];
        if ((checks.every(c => c.ok))) {
          return { success: true, feedback: 'All anti-analysis layers neutralised. Predicates bypassed, debugger hidden, timing believable.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        const hit = checks.find(c => c.key === k);
        if (hit) {
          if (hit.ok) return { success: false, feedback: `${hit.label} is satisfied. Still failing: ${failing}.`, correctApproach: true };
          if (k === 'sortValue1' && (n === 0 || Number(n) <= 0)) {
            return { success: false, feedback: 'An unset or non-positive timing value is rejected by the check. Choose a small positive delta under the threshold.', correctApproach: false };
          }
          return { success: false, feedback: hit.bad, correctApproach: false };
        }
        return { success: false, feedback: `Four anti-analysis checks. Failing: ${failing}. Make each report nothing suspicious.`, correctApproach: false };
      },
      21: (k, _o, _n, s) => {
        const checks: Array<{ key: string; label: string; ok: boolean }> = [
          { key: 'health', label: 'KEY_BYTE_0', ok: s.health === 0x52 },
          { key: 'ammo', label: 'KEY_BYTE_1', ok: s.ammo === 0x4B },
          { key: 'score', label: 'KEY_BYTE_2', ok: s.score === 0x7E },
          { key: 'sortValue1', label: 'KEY_BYTE_3', ok: s.sortValue1 === 0xAC },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'All four key bytes satisfy their XOR constraints. The key is reconstructed.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        const hit = checks.find(c => c.key === k);
        if (hit) {
          return {
            success: false,
            feedback: hit.ok
              ? `${hit.label} satisfies its XOR constraint. Still failing: ${failing}.`
              : `${hit.label} does not satisfy its constraint. Use XOR reversibility: key equals target XOR constant.`,
            correctApproach: hit.ok,
          };
        }
        return { success: false, feedback: `Four XOR constraints. Failing: ${failing}. Solve each byte independently.`, correctApproach: false };
      },
      22: (k, _o, _n, s) => {
        const checks: Array<{ key: string; label: string; ok: boolean }> = [
          { key: 'sortValue1', label: 'LENGTH_VALID', ok: s.sortValue1 === 1 },
          { key: 'sortValue2', label: 'PREFIX_VALID', ok: s.sortValue2 === 1 },
          { key: 'sortValue3', label: 'CHECKSUM_VALID', ok: s.sortValue3 === 1 },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'All validators report pass. The license check is satisfied.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        const hit = checks.find(c => c.key === k);
        if (hit) {
          return {
            success: false,
            feedback: hit.ok
              ? `${hit.label} recorded as passing. Still failing: ${failing}.`
              : `${hit.label} is not in the passing state. The validator writes a pass or fail flag; decide which state means success.`,
            correctApproach: hit.ok,
          };
        }
        return { success: false, feedback: `Three validator flags. Failing: ${failing}. Make every stage report pass.`, correctApproach: false };
      },
      23: (k, _o, n, s) => {
        const toNum = (v: any) => (typeof v === 'string' ? parseInt(v, 16) : v);
        const checks: Array<{ key: string; label: string; ok: boolean }> = [
          { key: 'sortValue1', label: 'POS0_VALID', ok: s.sortValue1 === 1 },
          { key: 'sortValue2', label: 'POS1_VALID', ok: s.sortValue2 === 1 },
          { key: 'sortValue3', label: 'POS2_VALID', ok: s.sortValue3 === 1 },
          { key: 'esp', label: 'POS3_CKSUM', ok: toNum(s.esp) === 1 },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'All four position checks pass. The serial validator is satisfied.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        const hit = checks.find(c => c.key === k);
        if (hit) {
          if (hit.ok) return { success: false, feedback: `${hit.label} is passing. Still failing: ${failing}.`, correctApproach: true };
          if (k === 'esp') {
            return { success: false, feedback: 'POS3_CKSUM is not in the passing state. Its field is parsed as hex; match its expected flag state.', correctApproach: false };
          }
          return { success: false, feedback: `${hit.label} is not in the passing state. Read the debugger rule for that position.`, correctApproach: false };
        }
        return { success: false, feedback: `Four position flags. Failing: ${failing}. Satisfy the keygen rules or forge the flags.`, correctApproach: false };
      },
      24: (k, _o, _n, s) => {
        const toNum = (v: any) => (typeof v === 'string' ? parseInt(v, 16) : v);
        const crc: Array<{ key: string; label: string; ok: boolean }> = [
          { key: 'sortValue1', label: 'CODE_SECTION_CRC', ok: s.sortValue1 === 1 },
          { key: 'sortValue2', label: 'DATA_SECTION_CRC', ok: s.sortValue2 === 1 },
          { key: 'sortValue3', label: 'STACK_GUARD_CRC', ok: s.sortValue3 === 1 },
          { key: 'esp', label: 'IMPORT_TABLE_CRC', ok: toNum(s.esp) === 1 },
        ];
        const passed = crc.filter(c => c.ok).length;
        const allCrc = passed === 4;
        const failing = crc.filter(c => !c.ok).map(c => c.label).join(', ');
        const notViolated = s.score === 0 || allCrc;
        const healthModified = s.health > 100;
        if (allCrc && notViolated && healthModified) {
          return { success: true, feedback: 'Integrity bypass complete. Every region verifies, the alarm stays clear and HEALTH_VAL is above its starting amount.', correctApproach: true };
        }
        if (k === 'health' && healthModified && !allCrc) {
          return { success: false, feedback: `HEALTH_VAL changed while only ${passed}/4 region checks pass. The guardian raises the alarm until every region verifies.`, correctApproach: false };
        }
        if (k === 'health' && !healthModified) {
          return { success: false, feedback: allCrc ? 'Every region verifies. Raise HEALTH_VAL above its starting amount to finish.' : `HEALTH_VAL has not been raised. First verify every region (${passed}/4).`, correctApproach: allCrc };
        }
        const hit = crc.find(c => c.key === k);
        if (hit) {
          return {
            success: false,
            feedback: hit.ok
              ? `${hit.label} = ${String((s as any)[k])} marked as verified. Still failing: ${failing || 'none'}.`
              : `${hit.label} is not verified. Every region must verify.`,
            correctApproach: hit.ok,
          };
        }
        if (k === 'score') {
          return { success: false, feedback: 'INTEGRITY_VIOLATION tracks whether a tampered health value met a failing region check. Verify all regions and raise HEALTH_VAL to keep it clear.', correctApproach: false };
        }
        return { success: false, feedback: `Region checks passing: ${passed}/4${failing ? `, failing: ${failing}` : ''}. Verify every region, keep the alarm clear, then raise HEALTH_VAL.`, correctApproach: false };
      },
      25: (k, _o, n, s) => {
        const toNum = (v: any) => (typeof v === 'string' ? parseInt(v, 16) : v);
        const offset = s.sortValue3 || 0;
        const eip = toNum(s.esp);
        const checks: Array<{ key: string; label: string; ok: boolean }> = [
          { key: 'sortValue1', label: 'CANARY_INTACT', ok: s.sortValue1 === 0 },
          { key: 'sortValue2', label: 'RET_ADDR_CORRUPTED', ok: s.sortValue2 === 1 },
          { key: 'sortValue3', label: 'OVERFLOW_OFFSET', ok: offset >= 24 },
          { key: 'esp', label: 'EIP_VALUE', ok: [0x41414141, 0x42424242, 0x43434343, 0x44444144].includes(eip) },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'Stack smash complete. Canary overwritten, return address hijacked, offset past the saved frame and EIP under your control.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        if (k === 'sortValue3') {
          const off = Number(n);
          if (!Number.isFinite(off) || off <= 0) {
            return { success: false, feedback: 'OVERFLOW_OFFSET must be a positive distance measuring how far the write runs past the buffer.', correctApproach: false };
          }
          if (off < 24) {
            return { success: false, feedback: `OVERFLOW_OFFSET = ${off}: the write has not yet passed the saved frame boundary. Push it further.`, correctApproach: off > 16 };
          }
          return { success: false, feedback: `OVERFLOW_OFFSET = ${off}: the write passes the saved frame. Check the remaining conditions (${failing}).`, correctApproach: true };
        }
        if (k === 'esp') {
          if ([0x41414141, 0x42424242, 0x43434343, 0x44444144].includes(eip)) {
            return { success: false, feedback: `EIP_VALUE matches the controlled marker. Still failing: ${failing}.`, correctApproach: true };
          }
          return { success: false, feedback: 'EIP_VALUE does not hold the controlled 4-byte marker the fuzzer reports. Enter it in the same hex form the crash log shows.', correctApproach: false };
        }
        if (k === 'sortValue1') {
          if (n === 0) return { success: false, feedback: `CANARY_INTACT reads overwritten. Still failing: ${failing}.`, correctApproach: true };
          return { success: false, feedback: 'CANARY_INTACT still reports the canary intact. The write must pass through it.', correctApproach: false };
        }
        if (k === 'sortValue2') {
          if (n === 1) return { success: false, feedback: `RET_ADDR_CORRUPTED reports hijacked control. Still failing: ${failing}.`, correctApproach: true };
          return { success: false, feedback: 'RET_ADDR_CORRUPTED still reports the original return address. Reach the return slot.', correctApproach: false };
        }
        return { success: false, feedback: `Overflow checks failing: ${failing}. Use the fuzzer to discover offsets and the layout for the frame structure.`, correctApproach: false };
      },
      26: (k, _o, _n, s) => {
        const cycles = Number(s.sortValue1) || 150000;
        const threshold = Number(s.sortValue2) || 1000;
        const timingOk = Number(s.sortValue1) > 0 && cycles < 1000 && cycles < threshold;
        const debugOk = s.debugDetected === false;
        if (timingOk && debugOk) {
          return { success: true, feedback: 'Anti-debug defeated. The timing delta is believable and DEBUG_DETECTED is clear; ADMIN_ACCESS follows.', correctApproach: true };
        }
        const failing = [timingOk ? '' : 'CPU_CYCLES', debugOk ? '' : 'DEBUG_DETECTED'].filter(Boolean).join(', ');
        if (k === 'sortValue1') {
          if (timingOk) return { success: false, feedback: `CPU_CYCLES is in the believable positive range. Still failing: ${failing}.`, correctApproach: true };
          if (Number(s.sortValue1) <= 0) return { success: false, feedback: 'An unset or non-positive timing value is rejected by the check. Choose a small positive delta under the threshold.', correctApproach: false };
          return { success: false, feedback: 'CPU_CYCLES is outside the believable window. Keep the delta positive and below the threshold.', correctApproach: false };
        }
        if (k === 'sortValue2') {
          return { success: false, feedback: 'THRESHOLD_VALUE is the limit the timing check compares against. Keep it realistic and bring CPU_CYCLES under it.', correctApproach: false };
        }
        if (k === 'debugDetected') {
          if (debugOk) return { success: false, feedback: `DEBUG_DETECTED is clear. Still failing: ${failing}.`, correctApproach: true };
          if (!timingOk) return { success: false, feedback: 'DEBUG_DETECTED is clear, but the timing check will re-arm it while CPU_CYCLES is outside the believable range. Fix the timing first.', correctApproach: false };
          return { success: false, feedback: 'DEBUG_DETECTED must be clear for the anti-debug check to pass.', correctApproach: false };
        }
        return { success: false, feedback: `Anti-debug checks failing: ${failing}. Make the timing believable, then clear the debugger flag.`, correctApproach: false };
      },
      27: (k, _o, n, s) => {
        const watchdogOff = s.sortValue1 === 0;
        const debugOff = s.debugDetected === false;
        const obfuscationOff = s.sortValue2 === 0;
        const heartbeatOk = s.sortValue3 === 1 && debugOff;
        const balanceOk = s.health > 9000 && watchdogOff;
        const checks: Array<{ key: string; label: string; ok: boolean }> = [
          { key: 'sortValue1', label: 'INTEGRITY_WATCHDOG', ok: watchdogOff },
          { key: 'debugDetected', label: 'ANTI_DEBUG_MONITOR', ok: debugOff },
          { key: 'sortValue2', label: 'OBFUSCATION_LEVEL', ok: obfuscationOff },
          { key: 'sortValue3', label: 'HEARTBEAT_VALIDATOR', ok: heartbeatOk },
          { key: 'health', label: 'BALANCE', ok: balanceOk },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'Defense in depth defeated. Every layer fell in the right order and BALANCE holds above the threshold.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        if (k === 'sortValue1') {
          return { success: false, feedback: watchdogOff ? `Integrity watchdog switched off. Still failing: ${failing}.` : 'The integrity watchdog is still active and reverts BALANCE. Disable it before writing protected values.', correctApproach: watchdogOff };
        }
        if (k === 'debugDetected') {
          return { success: false, feedback: debugOff ? `Anti-debug monitor bypassed. Still failing: ${failing}.` : 'The anti-debug monitor still detects a debugger and resets the heartbeat. Bypass it first.', correctApproach: debugOff };
        }
        if (k === 'sortValue2') {
          return { success: false, feedback: obfuscationOff ? `Obfuscation layer cleared. Still failing: ${failing}.` : 'The obfuscation layer is still active. Clear it to deobfuscate the node.', correctApproach: obfuscationOff };
        }
        if (k === 'sortValue3') {
          if (heartbeatOk) return { success: false, feedback: `Heartbeat signature valid. Still failing: ${failing}.`, correctApproach: true };
          if (s.sortValue3 === 1 && !debugOff) return { success: false, feedback: 'HEARTBEAT_VALIDATOR is set, but the anti-debug monitor resets it while active. Bypass the monitor first.', correctApproach: false };
          return { success: false, feedback: 'The heartbeat validator is not signed. After the anti-debug monitor is off, set its state to the valid marker.', correctApproach: false };
        }
        if (k === 'health') {
          if (s.health > 9000 && !watchdogOff) return { success: false, feedback: `BALANCE will be reverted while the watchdog is active. Still failing: ${failing}.`, correctApproach: false };
          if (balanceOk) return { success: false, feedback: `BALANCE is above the threshold and held. Still failing: ${failing}.`, correctApproach: true };
          return { success: false, feedback: 'BALANCE has not reached the threshold. Raise it after disabling the watchdog.', correctApproach: false };
        }
        return { success: false, feedback: `Defense layers failing: ${failing}. Disable guards before writing the fields they protect.`, correctApproach: false };
      },
      28: (k, _o, _n, s) => {
        const baseStr = String(s.pointerChainBase || '').toLowerCase();
        const baseNum = parseInt(baseStr || '0', 16);
        const baseLeaked = baseStr !== '' && baseStr !== '000000' && baseStr !== '123456' && Number.isFinite(baseNum) && baseNum > 0;
        const offset = Number(s.sortValue1) || 0;
        const offsetOk = offset > 0 && offset < 65536;
        const computed = baseNum + offset;
        const targetOk = computed > 0x400000 && computed < 0x800000;
        const failing = [
          baseLeaked ? '' : 'MODULE_BASE',
          offsetOk ? '' : 'STATIC_OFFSET',
          targetOk ? '' : 'TARGET_ADDRESS',
        ].filter(Boolean).join(', ');
        if (baseLeaked && offsetOk && targetOk) {
          return { success: true, feedback: 'ASLR defeated by relative addressing. MODULE_BASE + STATIC_OFFSET resolves the target.', correctApproach: true };
        }
        if (k === 'pointerChainBase') {
          return { success: false, feedback: baseLeaked ? `MODULE_BASE recorded. Still failing: ${failing}.` : 'MODULE_BASE is still a placeholder or not valid hex. Leak a realistic module base address.', correctApproach: baseLeaked };
        }
        if (k === 'sortValue1') {
          return { success: false, feedback: offsetOk ? `STATIC_OFFSET recorded. Still failing: ${failing}.` : 'STATIC_OFFSET must be a positive integer inside the 16-bit offset window.', correctApproach: offsetOk };
        }
        if (k === 'health') {
          return { success: false, feedback: targetOk ? 'TARGET_ADDRESS resolved strictly inside the module image. Check the remaining fields.' : 'TARGET_ADDRESS is derived from MODULE_BASE + STATIC_OFFSET and must land strictly inside the module image. Change the base or offset.', correctApproach: targetOk };
        }
        return { success: false, feedback: `ASLR checks failing: ${failing}. Supply a realistic base and offset; the target is derived.`, correctApproach: false };
      },
      29: (k, _o, _n, s) => {
        const patternOk = s.sortValue1 === 0xDEADBEEF;
        const matchesOk = (Number(s.sortValue2) || 0) >= 5;
        const patchesOk = (Number(s.sortValue3) || 0) >= 10;
        const watchdogOff = s.debugDetected === false;
        const failing = [
          patternOk ? '' : 'SCAN_PATTERN',
          matchesOk ? '' : 'MATCH_COUNT',
          patchesOk ? '' : 'PATCH_SEQUENCE',
          watchdogOff ? '' : 'WATCHDOG_BYPASSED',
        ].filter(Boolean).join(', ');
        if (patternOk && matchesOk && patchesOk && watchdogOff) {
          return { success: true, feedback: 'Automation pipeline complete. Signature, matches, patches and watchdog bypass all hold.', correctApproach: true };
        }
        if (k === 'sortValue1') {
          return { success: false, feedback: patternOk ? `SCAN_PATTERN matches the debug constant. Still failing: ${failing}.` : 'SCAN_PATTERN is not the well-known debug constant this pipeline scans for.', correctApproach: patternOk };
        }
        if (k === 'sortValue2') {
          return { success: false, feedback: matchesOk ? `MATCH_COUNT meets the pipeline threshold. Still failing: ${failing}.` : 'MATCH_COUNT has not reached the minimum match threshold. Count more hits or script the scan.', correctApproach: matchesOk };
        }
        if (k === 'sortValue3') {
          return { success: false, feedback: patchesOk ? `PATCH_SEQUENCE meets the patch threshold. Still failing: ${failing}.` : 'PATCH_SEQUENCE has not reached the required number of patches.', correctApproach: patchesOk };
        }
        if (k === 'debugDetected') {
          return { success: false, feedback: watchdogOff ? `WATCHDOG_BYPASSED flag is clear. Still failing: ${failing}.` : 'The watchdog flag still reads set. Clear it to bypass the watchdog.', correctApproach: watchdogOff };
        }
        if (k === 'isAdmin') {
          return { success: false, feedback: 'AUTOMATION_COMPLETE is derived, not written directly. Satisfy the pipeline fields first.', correctApproach: false };
        }
        return { success: false, feedback: `Automation pipeline failing: ${failing}. Script the scan, patch counts and watchdog bypass.`, correctApproach: false };
      },
      30: (k, _o, n, s) => {
        const baseStr = String(s.pointerChainBase || '').toLowerCase();
        const aslrOk = baseStr !== '' && baseStr !== '000000' && baseStr !== '123456' && parseInt(baseStr, 16) > 0;
        const healthOk = s.health > 9000;
        const debugOk = s.debugDetected === false;
        const adminOk = s.isAdmin === true;
        const rdtscOk = Number(s.sortValue1) > 0 && (Number(s.sortValue1) || 150000) < 1000;
        const integrityOk = s.sortValue2 === 0;
        const scriptOk = (Number(s.sortValue3) || 0) >= 5;
        const checks: Array<{ key: string; label: string; ok: boolean }> = [
          { key: 'pointerChainBase', label: 'MODULE_BASE', ok: aslrOk },
          { key: 'sortValue1', label: 'CPU_CYCLES', ok: rdtscOk },
          { key: 'sortValue2', label: 'INTEGRITY_WATCHDOG', ok: integrityOk },
          { key: 'sortValue3', label: 'SCRIPT_ITERATIONS', ok: scriptOk },
          { key: 'health', label: 'PAYLOAD_VALUE', ok: healthOk },
          { key: 'debugDetected', label: 'DEBUG_DETECTED', ok: debugOk },
          { key: 'isAdmin', label: 'ADMIN_ACCESS', ok: adminOk },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'Multi-vector synthesis complete. Every defense layer yielded to the coordinated exploit.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        if (k === 'pointerChainBase') {
          return { success: false, feedback: aslrOk ? `MODULE_BASE recorded. Still failing: ${failing}.` : 'MODULE_BASE is still a placeholder or not valid hex. Resolve a realistic module base.', correctApproach: aslrOk };
        }
        if (k === 'sortValue1') {
          if (rdtscOk) return { success: false, feedback: `CPU_CYCLES is in the believable positive range. Still failing: ${failing}.`, correctApproach: true };
          return { success: false, feedback: 'CPU_CYCLES must be a small positive delta under the threshold; unset or non-positive values fail the timing check.', correctApproach: false };
        }
        if (k === 'sortValue2') {
          return { success: false, feedback: integrityOk ? `Integrity watchdog disabled. Still failing: ${failing}.` : 'INTEGRITY_WATCHDOG is still active and resets protected fields. Disable it.', correctApproach: integrityOk };
        }
        if (k === 'sortValue3') {
          return { success: false, feedback: scriptOk ? `Script iterations meet the automation threshold. Still failing: ${failing}.` : 'SCRIPT_ITERATIONS has not reached the minimum needed for scripted activity.', correctApproach: scriptOk };
        }
        if (k === 'health') {
          if (healthOk) return { success: false, feedback: `PAYLOAD_VALUE is above the watchdog threshold. Still failing: ${failing}.`, correctApproach: true };
          if (s.sortValue2 === 1 && Number(n) !== 100) return { success: false, feedback: 'PAYLOAD_VALUE will be reverted while the watchdog is active. Disable INTEGRITY_WATCHDOG first, then raise PAYLOAD_VALUE.', correctApproach: false };
          return { success: false, feedback: 'PAYLOAD_VALUE must exceed the watchdog threshold.', correctApproach: false };
        }
        if (k === 'debugDetected') {
          return { success: false, feedback: debugOk ? `DEBUG_DETECTED is clear. Still failing: ${failing}.` : 'DEBUG_DETECTED must be clear.', correctApproach: debugOk };
        }
        if (k === 'isAdmin') {
          if (n === true && s.debugDetected === true && !rdtscOk && s.sortValue2 === 0) {
            return { success: false, feedback: 'ADMIN_ACCESS would be revoked because the debug flag is set and CPU_CYCLES is invalid while the watchdog is off. Clear the debug flag and fix the timing first.', correctApproach: false };
          }
          return { success: false, feedback: adminOk ? `ADMIN_ACCESS granted. Still failing: ${failing}.` : 'ADMIN_ACCESS must be set; it is revoked while DEBUG_DETECTED is set and CPU_CYCLES fails the timing check with the watchdog off.', correctApproach: adminOk };
        }
        return { success: false, feedback: `Multi-vector defenses failing: ${failing}. Plan the order; guards reset protected fields.`, correctApproach: false };
      },
      31: (k, _o, _n, s) => {
        const ret = String(s.pointerChainBase || '').toLowerCase();
        const checks: Array<{ key: string; label: string; ok: boolean; need: string }> = [
          { key: 'sortValue1', label: 'BUFFER_SIZE', ok: s.sortValue1 === 16, need: 'BUFFER_SIZE does not match the buffer declared in the stack layout. Read the layout panel.' },
          { key: 'sortValue2', label: 'OVERFLOW_LENGTH', ok: s.sortValue2 === 28, need: 'OVERFLOW_LENGTH must reach through buffer, canary and saved EBP to the return address. Add the field sizes.' },
          { key: 'sortValue3', label: 'CANARY_VALUE', ok: s.sortValue3 === 0xDEADBEEF, need: 'CANARY_VALUE does not preserve the real canary; the guard re-arms. Write back the leaked canary unchanged.' },
          { key: 'health', label: 'SAVED_EBP', ok: s.health === 0xBFFFDC00, need: 'SAVED_EBP does not match the preserved frame pointer. Keep it unchanged from the layout.' },
          { key: 'pointerChainBase', label: 'RETURN_ADDR', ok: ret === '08049666' || ret === '8049666', need: 'RETURN_ADDR is not the win function address from the disassembly. Copy the hex address exactly.' },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'Canary-aware overflow complete. Sizes, preserved values and return address are exact.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        if (k === 'debugDetected' || k === 'isAdmin') {
          return { success: false, feedback: `Those execution flags are derived once the sizes, preserved values and return address hold. Still failing: ${failing}.`, correctApproach: false };
        }
        const hit = checks.find(c => c.key === k);
        if (hit) {
          return {
            success: false,
            feedback: hit.ok ? `${hit.label} is correct. Still failing: ${failing}.` : hit.need,
            correctApproach: hit.ok,
          };
        }
        return { success: false, feedback: `Canary-aware overflow checks failing: ${failing}. Preserve the canary and EBP; redirect only the return address.`, correctApproach: false };
      },
      32: (k, _o, _n, s) => {
        const ret = String(s.eip || '').toLowerCase();
        const checks: Array<{ key: string; label: string; ok: boolean; need: string }> = [
          { key: 'sortValue1', label: 'BUFFER_SIZE', ok: s.sortValue1 === 72, need: 'BUFFER_SIZE does not match the buffer in the stack layout.' },
          { key: 'sortValue2', label: 'PAYLOAD_LENGTH', ok: s.sortValue2 === 76, need: Number(s.sortValue2) > 0 && Number(s.sortValue2) < 76 ? 'PAYLOAD_LENGTH stops before the return address; the guard re-arms. Extend it to the return slot.' : 'PAYLOAD_LENGTH must cover the buffer plus saved EBP to reach the return address.' },
          { key: 'eip', label: 'RETURN_ADDR', ok: ret === '080491a2' || ret === '80491a2', need: 'RETURN_ADDR is not the win function address from the disassembly. Copy the hex address exactly.' },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'EIP hijack complete. The payload reaches the return address and redirects execution to win().', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        if (k === 'debugDetected' || k === 'isAdmin') {
          return { success: false, feedback: `Execution flags derive once the sizes and return address are right. Still failing: ${failing}.`, correctApproach: false };
        }
        const hit = checks.find(c => c.key === k);
        if (hit) {
          return {
            success: false,
            feedback: hit.ok ? `${hit.label} is correct. Still failing: ${failing}.` : hit.need,
            correctApproach: hit.ok,
          };
        }
        return { success: false, feedback: `EIP hijack checks failing: ${failing}. Count the buffer and saved EBP to reach the return slot.`, correctApproach: false };
      },
      33: (k, _o, _n, s) => {
        const ret = String(s.eip || '00000000').toLowerCase();
        const base = String(s.baseAddress || '00000000').toLowerCase();
        const checks: Array<{ key: string; label: string; ok: boolean; need: string }> = [
          { key: 'sortValue1', label: 'BUFFER_SIZE', ok: s.sortValue1 === 128, need: 'BUFFER_SIZE does not match the executable buffer declared in the layout.' },
          { key: 'sortValue2', label: 'SHELLCODE_LENGTH', ok: s.sortValue2 === 9, need: 'SHELLCODE_LENGTH does not match the length of the injected marker.' },
          { key: 'payload', label: 'SHELLCODE_PAYLOAD', ok: String(s.payload || '').includes('SHELLCODE'), need: 'The payload field must contain the marker the level checks (uppercase). The Script Terminal writes payload directly.' },
          { key: 'eip', label: 'RETURN_ADDR', ok: ret === base && base !== '00000000', need: 'RETURN_ADDR must equal the buffer base address exactly; copy the runtime value digit for digit.' },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'Code injection complete. The return address lands in the executable buffer holding your marker.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        if (k === 'debugDetected' || k === 'isAdmin') {
          return { success: false, feedback: `Execution flags derive once the buffer, marker and return address are right. Still failing: ${failing}.`, correctApproach: false };
        }
        const hit = checks.find(c => c.key === k);
        if (hit) {
          return {
            success: false,
            feedback: hit.ok ? `${hit.label} is correct. Still failing: ${failing}.` : hit.need,
            correctApproach: hit.ok,
          };
        }
        return { success: false, feedback: `Injection checks failing: ${failing}. Set the sizes, marker and return address.`, correctApproach: false };
      },
      34: (k, _o, _n, s) => {
        const chain = asRopChain(s.activeROPChain);
        const ret = String(s.eip || '').toLowerCase().replace('0x', '');
        const checks: Array<{ key: string; label: string; ok: boolean; need: string }> = [
          { key: 'libcBase', label: 'LIBC_BASE', ok: s.libcBase === 'B7E00000' || s.libcBase === '0xB7E00000', need: 'LIBC_BASE does not match the libc base the level provides. Leave it in its accepted hex spelling.' },
          { key: 'sortValue1', label: 'SYSTEM_ADDR', ok: s.sortValue1 === 0xB7E40190, need: 'SYSTEM_ADDR must equal LIBC_BASE plus the system offset. Add the offset and enter it in decimal.' },
          { key: 'sortValue2', label: 'BINSH_ADDR', ok: s.sortValue2 === 0xB7F60A24, need: 'BINSH_ADDR must equal LIBC_BASE plus the shell-string offset. Add the offset and enter it in decimal.' },
          { key: 'eip', label: 'RETURN_ADDR', ok: ret.includes('b7e40190'), need: 'RETURN_ADDR must point at the system address. Return into the library function.' },
          { key: 'activeROPChain', label: 'ROP_CHAIN', ok: chain.length >= 2 && chain.some(a => a.toLowerCase().includes('b7e40190')) && chain.some(a => a.toLowerCase().includes('b7f60a24')), need: 'ROP_CHAIN needs at least two entries containing both the function and its argument address.' },
          { key: 'debugDetected', label: 'NX_ENABLED', ok: s.debugDetected === true, need: 'NX_ENABLED must stay on. Ret2libc is the NX bypass; leave the protection enabled.' },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'Ret2libc complete. The return path calls the library function with its string argument while NX stays on.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        const hit = checks.find(c => c.key === k);
        if (hit) {
          return {
            success: false,
            feedback: hit.ok ? `${hit.label} is correct. Still failing: ${failing}.` : hit.need,
            correctApproach: hit.ok,
          };
        }
        return { success: false, feedback: `Ret2libc checks failing: ${failing}. Derive both addresses from the base and build the call chain.`, correctApproach: false };
      },
      35: (k, _o, _n, s) => {
        const hex8 = (v: any) => String(v ?? '').toLowerCase().replace('0x', '').padStart(8, '0');
        const checks: Array<{ key: string; label: string; ok: boolean; need: string }> = [
          { key: 'baseAddress', label: 'LEAKED_ADDR', ok: hex8(s.baseAddress) === 'b7e49020', need: 'LEAKED_ADDR must remain the leaked address the level starts with.' },
          { key: 'sortValue1', label: 'PRINTF_OFFSET', ok: s.sortValue1 === 0x49020, need: "PRINTF_OFFSET is not printf's offset from the libc base. Read the offset from the level data and enter it in decimal." },
          { key: 'libcBase', label: 'LIBC_BASE', ok: hex8(s.libcBase) === 'b7e00000', need: 'LIBC_BASE equals LEAKED_ADDR minus PRINTF_OFFSET. Subtract the offset from the leak.' },
          { key: 'sortValue2', label: 'SYSTEM_ADDR', ok: s.sortValue2 === 0xB7E40190, need: 'SYSTEM_ADDR equals LIBC_BASE plus the system offset.' },
          { key: 'eip', label: 'BINSH_ADDR', ok: hex8(s.eip) === 'b7f60a24', need: 'BINSH_ADDR equals LIBC_BASE plus the shell-string offset.' },
          { key: 'debugDetected', label: 'ASLR_ENABLED', ok: s.debugDetected === true, need: 'ASLR_ENABLED must stay on. The leak only matters while ASLR is enabled.' },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'ASLR bypass complete. The leak yields the libc base and both derived addresses.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        const hit = checks.find(c => c.key === k);
        if (hit) {
          return {
            success: false,
            feedback: hit.ok ? `${hit.label} is correct. Still failing: ${failing}.` : hit.need,
            correctApproach: hit.ok,
          };
        }
        return { success: false, feedback: `Info-leak checks failing: ${failing}. Subtract the offset from the leak, then add the other fixed offsets.`, correctApproach: false };
      },
      36: (k, _o, _n, s) => {
        const payloadLen = String(s.payload || '').length;
        const eipNum = parseInt(String(s.eip || '00000000').replace(/^0x/i, ''), 16);
        const checks: Array<{ key: string; label: string; ok: boolean; need: string }> = [
          { key: 'sortValue1', label: 'CANARY_VALUE', ok: s.sortValue1 === 0xDEADBEEF, need: 'CANARY_VALUE does not match the leaked canary. Read the leaked value from memory.' },
          { key: 'sortValue2', label: 'SAVED_CANARY', ok: s.sortValue2 === 0xDEADBEEF, need: 'SAVED_CANARY must rewrite the canary position with the leaked value unchanged.' },
          { key: 'sortValue3', label: 'CANARY_OFFSET', ok: s.sortValue3 === 64, need: 'CANARY_OFFSET is not the distance the layout places the canary at.' },
          { key: 'payload', label: 'OVERFLOW', ok: payloadLen >= 64, need: `Payload is ${payloadLen} characters; it must be long enough to reach the canary offset.` },
          { key: 'eip', label: 'RETURN_ADDR', ok: Number.isFinite(eipNum) && eipNum !== 0, need: 'RETURN_ADDR must be a non-zero hex address where execution resumes.' },
          { key: 'debugDetected', label: 'CANARY_BYPASS', ok: s.debugDetected === true, need: 'CANARY_BYPASS must stay armed for the bypass to derive.' },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'Canary bypass complete. The canary is preserved and the return address is controlled.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        const hit = checks.find(c => c.key === k);
        if (hit) {
          return {
            success: false,
            feedback: hit.ok ? `${hit.label} is correct. Still failing: ${failing}.` : hit.need,
            correctApproach: hit.ok,
          };
        }
        return { success: false, feedback: `Canary-bypass checks failing: ${failing}. Leak the canary, write it back intact and redirect the return address.`, correctApproach: false };
      },
      37: (k, _o, _n, s) => {
        const hex8 = (v: any) => String(v ?? '').toLowerCase().replace('0x', '').padStart(8, '0');
        const chain = asRopChain(s.activeROPChain);
        const inOrder = ropChainInOrder(chain);
        const checks: Array<{ key: string; label: string; ok: boolean; need: string }> = [
          { key: 'baseAddress', label: 'GADGET_1', ok: hex8(s.baseAddress) === '080483aa', need: 'GADGET_1 does not match the gadget that loads the value. Read the gadget database.' },
          { key: 'libcBase', label: 'GADGET_2', ok: hex8(s.libcBase) === '080483b1', need: 'GADGET_2 does not match the gadget that loads the destination register.' },
          { key: 'eip', label: 'GADGET_3', ok: hex8(s.eip) === '08048410', need: 'GADGET_3 does not match the gadget that stores the value.' },
          { key: 'sortValue1', label: 'EAX_VALUE', ok: s.sortValue1 === 0xDEADBEEF, need: 'EAX_VALUE is not the value the chain is meant to write. Check the level constant.' },
          { key: 'sortValue2', label: 'CHAIN_LENGTH', ok: Number(s.sortValue2) >= 3, need: 'CHAIN_LENGTH must be at least the number of gadgets in the sequence.' },
          { key: 'activeROPChain', label: 'ROP_CHAIN', ok: inOrder, need: 'ROP_CHAIN must be the exact ordered sequence for the three gadget roles: load value, load destination, store. Only the gadget addresses and order are modeled; operands and the memory write are not executed.' },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'ROP chain complete. The three gadget addresses are ordered for the load, destination and store roles; operands are not simulated.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        const hit = checks.find(c => c.key === k);
        if (hit) {
          return {
            success: false,
            feedback: hit.ok ? `${hit.label} is correct. Still failing: ${failing}.` : hit.need,
            correctApproach: hit.ok,
          };
        }
        return { success: false, feedback: `ROP checks failing: ${failing}. Match each gadget to its role and set the chain order; operands are not simulated.`, correctApproach: false };
      },
      38: (k, _o, _n, s) => {
        const hex8 = (v: any) => String(v ?? '').toLowerCase().replace('0x', '').padStart(8, '0');
        const heap: any[] = Array.isArray(s.heap) ? s.heap : [];
        const pay = String(s.payload || '').toLowerCase();
        const checks: Array<{ key: string; label: string; ok: boolean; need: string }> = [
          { key: 'baseAddress', label: 'FREED_OBJ', ok: hex8(s.baseAddress) === 'b7f00000', need: 'FREED_OBJ must stay the freed slot address from the layout.' },
          { key: 'libcBase', label: 'NEW_OBJ', ok: hex8(s.libcBase) === 'b7f00000', need: 'NEW_OBJ must reuse FREED_OBJ so the stale pointer reads the replacement.' },
          { key: 'eip', label: 'VTABLE_PTR', ok: hex8(s.eip) === 'deadbeef', need: 'VTABLE_PTR does not match the forged table pointer the level expects.' },
          { key: 'sortValue1', label: 'OBJECT_SIZE', ok: s.sortValue1 === 64, need: 'OBJECT_SIZE must match the freed chunk size class.' },
          { key: 'sortValue2', label: 'REUSE_COUNT', ok: Number(s.sortValue2) >= 1, need: 'REUSE_COUNT must record at least the reuse that occurred.' },
          { key: 'payload', label: 'FAKE_VTABLE', ok: pay.length >= 8 && pay.includes('deadbeef'), need: 'The fake-vtable payload must contain the forged pointer value and be long enough.' },
          { key: 'heap', label: 'FAKE_VTABLE_CHUNK', ok: heap.some((h: any) => h && h.id === 'fake_vtable' && h.active === true && h.size === 64), need: 'Heap needs an active chunk id "fake_vtable" at 64 bytes (the freed slot size class) via the Heap Allocator.' },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'Use-after-free complete. The freed slot is reallocated under your control and the vtable pointer is forged.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        const hit = checks.find(c => c.key === k);
        if (hit) {
          return {
            success: false,
            feedback: hit.ok ? `${hit.label} is correct. Still failing: ${failing}.` : hit.need,
            correctApproach: hit.ok,
          };
        }
        return { success: false, feedback: `Use-after-free checks failing: ${failing}. Reuse the slot, match the size class and forge the vtable.`, correctApproach: false };
      },
      39: (k, _o, _n, s) => {
        const hex8 = (v: any) => String(v ?? '').toLowerCase().replace('0x', '').padStart(8, '0');
        const heap: any[] = Array.isArray(s.heap) ? s.heap : [];
        const checks: Array<{ key: string; label: string; ok: boolean; need: string }> = [
          { key: 'baseAddress', label: 'CHUNK_A', ok: hex8(s.baseAddress) === '08100000', need: 'CHUNK_A must stay the chunk address from the layout.' },
          { key: 'libcBase', label: 'FREED_A_1', ok: hex8(s.libcBase) === '08100000', need: 'FREED_A_1 must record the first free of CHUNK_A.' },
          { key: 'eip', label: 'FREED_A_2', ok: hex8(s.eip) === '08100000', need: 'FREED_A_2 must record another free of the same chunk.' },
          { key: 'sortValue1', label: 'FASTBIN_SIZE', ok: s.sortValue1 === 64, need: 'FASTBIN_SIZE must match the chunk size class.' },
          { key: 'sortValue2', label: 'FREE_COUNT', ok: Number(s.sortValue2) >= 2, need: 'FREE_COUNT must record at least 2 (the number of frees performed).' },
          { key: 'payload', label: 'FREE_PATTERN', ok: String(s.payload || '').toLowerCase().includes('a->b->a'), need: 'FREE_PATTERN must describe the free order including the spacer, with arrows.' },
          { key: 'heap', label: 'FASTBIN_POISON_CHUNK', ok: heap.some((h: any) => h && h.id === 'fastbin_poison' && h.active === true && h.size === 64), need: 'Heap needs an active chunk id "fastbin_poison" at 64 bytes (the fastbin size class) via the Heap Allocator.' },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'Double free complete. The free order poisons the fastbin and the poisoned chunk is active.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        const hit = checks.find(c => c.key === k);
        if (hit) {
          return {
            success: false,
            feedback: hit.ok ? `${hit.label} is correct. Still failing: ${failing}.` : hit.need,
            correctApproach: hit.ok,
          };
        }
        return { success: false, feedback: `Double-free checks failing: ${failing}. Record the repeated free and show the poisoned fastbin entry.`, correctApproach: false };
      },
      40: (k, _o, _n, s) => {
        const calc = Number(s.sortValue1) || 0;
        const calcOk = calc > 4000000000;
        const wrapped = calc % 4294967296;
        const alloc = calcOk ? (wrapped < 1000 ? wrapped : Math.floor(wrapped / 1000000)) : Number(s.sortValue2) || 0;
        const allocOk = alloc > 0 && alloc < 1000;
        const payloadOk = String(s.payload || '').toLowerCase().includes('overflow');
        const checks: Array<{ key: string; label: string; ok: boolean; need: string }> = [
          { key: 'sortValue1', label: 'CALC_SIZE', ok: calcOk && allocOk, need: !calcOk ? 'CALC_SIZE must be a product above the 32-bit maximum so it wraps.' : 'CALC_SIZE wraps to an allocation outside the small positive window (1..999). Choose a product whose wrapped remainder derives a small allocation.' },
          { key: 'sortValue2', label: 'ALLOC_SIZE', ok: allocOk, need: 'ALLOC_SIZE is derived from the wraparound of CALC_SIZE. Write CALC_SIZE so the derived allocation lands in 1..999.' },
          { key: 'payload', label: 'OVERFLOW_DATA', ok: payloadOk, need: 'The payload field must contain the marker phrase the level checks for the oversized copy.' },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'Integer wraparound complete. The 32-bit product wrapped to a small allocation with the oversized copy staged.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        const hit = checks.find(c => c.key === k);
        if (hit) {
          return {
            success: false,
            feedback: hit.ok ? `${hit.label} is correct. Still failing: ${failing}.` : hit.need,
            correctApproach: hit.ok,
          };
        }
        return { success: false, feedback: `Wraparound checks failing: ${failing}. Make the product wrap into a small positive allocation and stage the payload marker.`, correctApproach: false };
      },
      41: (k, _o, _n, s) => {
        const heap: any[] = Array.isArray(s.heap) ? s.heap : [];
        const pay = String(s.payload || '');
        const checks: Array<{ key: string; label: string; ok: boolean; need: string }> = [
          { key: 'payload', label: 'FORMAT_STR', ok: pay.toLowerCase().includes('%n') && pay.length >= 10, need: `FORMAT_STR must contain the printf write specifier and be at least 10 characters (current length ${pay.length}).` },
          { key: 'baseAddress', label: 'TARGET_ADDR', ok: String(s.baseAddress || '').toLowerCase().replace('0x', '').padStart(8, '0') === '08049a10', need: 'TARGET_ADDR must equal the admin flag address in the data segment. Check the level data.' },
          { key: 'sortValue1', label: 'WRITE_VALUE', ok: Number(s.sortValue1) >= 100 && Number(s.sortValue1) <= 65535, need: 'WRITE_VALUE must fall inside the allowed print-count range 100..65535.' },
          { key: 'sortValue2', label: 'STACK_OFFSET', ok: Number(s.sortValue2) >= 4 && Number(s.sortValue2) <= 12, need: 'STACK_OFFSET must fall inside the allowed stack-word range 4..12.' },
          { key: 'heap', label: 'FORMAT_WRITE_CHUNK', ok: heap.some((h: any) => h && h.id === 'format_write' && h.active === true), need: 'Heap needs an active chunk id "format_write" via the Heap Allocator.' },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'Format-string write complete. The write specifier targets the admin flag through an active buffer.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        const hit = checks.find(c => c.key === k);
        if (hit) {
          return {
            success: false,
            feedback: hit.ok ? `${hit.label} is correct. Still failing: ${failing}.` : hit.need,
            correctApproach: hit.ok,
          };
        }
        return { success: false, feedback: `Format-string checks failing: ${failing}. Choose the target, count and offset, then allocate the write buffer.`, correctApproach: false };
      },
      42: (k, _o, _n, s) => {
        const hex8 = (v: any) => String(v ?? '').toLowerCase().replace('0x', '').padStart(8, '0');
        const raw = (v: any) => String(v ?? '').toLowerCase();
        const chainLen = asRopChain(s.activeROPChain).length;
        const heapAddr = Number(s.sortValue1);
        const checks: Array<{ key: string; label: string; ok: boolean; need: string }> = [
          { key: 'baseAddress', label: 'OLD_ESP', ok: raw(s.baseAddress).startsWith('0xbfff') || raw(s.baseAddress).startsWith('bfff'), need: 'OLD_ESP must stay in the stack range starting 0xbfff.' },
          { key: 'libcBase', label: 'NEW_ESP', ok: raw(s.libcBase).startsWith('0x005') || raw(s.libcBase).startsWith('005'), need: 'NEW_ESP must point into the heap window starting 0x005.' },
          { key: 'eip', label: 'PIVOT_GADGET', ok: hex8(s.eip) === '08048350', need: 'PIVOT_GADGET is not the register-swap pivot gadget from the gadget database.' },
          { key: 'sortValue1', label: 'HEAP_ADDR', ok: heapAddr >= 0x500000 && heapAddr <= 0x600000, need: 'HEAP_ADDR must fall inside the allowed heap window 5242880..6291456 (0x500000..0x600000).' },
          { key: 'sortValue2', label: 'ROP_LENGTH', ok: Number(s.sortValue2) >= 10, need: 'ROP_LENGTH must be at least 10 for the oversized chain.' },
          { key: 'activeROPChain', label: 'ROP_CHAIN', ok: chainLen >= 6, need: `ROP_CHAIN has ${chainLen} gadgets. It needs at least 6.` },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'Stack pivot complete. ESP relocates into the heap window and the long chain fits.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        const hit = checks.find(c => c.key === k);
        if (hit) {
          return {
            success: false,
            feedback: hit.ok ? `${hit.label} is correct. Still failing: ${failing}.` : hit.need,
            correctApproach: hit.ok,
          };
        }
        return { success: false, feedback: `Pivot checks failing: ${failing}. Move the stack into the heap range and build a long-enough chain.`, correctApproach: false };
      },
      43: (k, _o, _n, s) => {
        const hex8 = (v: any) => String(v ?? '').toLowerCase().replace('0x', '').padStart(8, '0');
        const heap: any[] = Array.isArray(s.heap) ? s.heap : [];
        const checks: Array<{ key: string; label: string; ok: boolean; need: string }> = [
          { key: 'baseAddress', label: 'MALLOC_HOOK', ok: hex8(s.baseAddress) === 'b7e5c768', need: 'MALLOC_HOOK is not the writable libc malloc hook address. Read the libc symbol table.' },
          { key: 'libcBase', label: 'FREE_HOOK', ok: hex8(s.libcBase) === 'b7e5c770', need: 'FREE_HOOK is not the writable libc free hook address. Read the libc symbol table.' },
          { key: 'eip', label: 'HOOK_VALUE', ok: hex8(s.eip) === 'deadbeef', need: 'HOOK_VALUE is not the forged pointer value the level expects for the hooks.' },
          { key: 'sortValue1', label: 'HOOK_COUNT', ok: Number(s.sortValue1) >= 2, need: 'HOOK_COUNT must count at least both overwritten hooks (the whole hook pair).' },
          { key: 'sortValue2', label: 'OVERWRITE_SIZE', ok: Number(s.sortValue2) === 8, need: 'OVERWRITE_SIZE must equal 8 bytes: both adjacent 4-byte hook slots.' },
          { key: 'payload', label: 'RELRO_LEVEL', ok: String(s.payload || '').toLowerCase().includes('full'), need: 'The payload must name the RELRO protection mode shown in the level title.' },
          { key: 'heap', label: 'HOOKED_MALLOC_CHUNK', ok: heap.some((h: any) => h && h.id === 'hooked_malloc' && h.active === true), need: 'Heap needs an active chunk id "hooked_malloc" via the Heap Allocator.' },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'Hook overwrite complete. Both libc hooks are redirected and the hooked allocation is active.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        const hit = checks.find(c => c.key === k);
        if (hit) {
          return {
            success: false,
            feedback: hit.ok ? `${hit.label} is correct. Still failing: ${failing}.` : hit.need,
            correctApproach: hit.ok,
          };
        }
        return { success: false, feedback: `Hook-overwrite checks failing: ${failing}. Locate both hooks, redirect them and trigger the hooked allocation.`, correctApproach: false };
      },
      44: (k, _o, _n, s) => {
        const hex8 = (v: any) => String(v ?? '').toLowerCase().replace('0x', '').padStart(8, '0');
        const checks: Array<{ key: string; label: string; ok: boolean; need: string }> = [
          { key: 'baseAddress', label: 'CRED_STRUCT', ok: hex8(s.baseAddress) === 'ffff8800', need: 'CRED_STRUCT must be the kernel credential address from the level data.' },
          { key: 'sortValue1', label: 'UID', ok: s.sortValue1 === 0, need: 'UID is not the privileged user identifier the kernel expects.' },
          { key: 'sortValue2', label: 'GID', ok: s.sortValue2 === 0, need: 'GID is not the privileged group identifier the kernel expects.' },
          { key: 'libcBase', label: 'CAPABILITIES', ok: hex8(s.libcBase) === 'ffffffff', need: 'CAPABILITIES must have every capability bit set.' },
          { key: 'eip', label: 'RING_LEVEL', ok: hex8(s.eip) === '00000000', need: 'RING_LEVEL must be the highest kernel privilege ring.' },
          { key: 'payload', label: 'ROOT_PAYLOAD', ok: String(s.payload || '').toLowerCase().includes('root'), need: 'The payload must name the identity the process has taken.' },
          { key: 'kernelMode', label: 'KERNEL_MODE', ok: s.kernelMode === true, need: 'KERNEL_MODE must stay enabled.' },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'Ring 0 reached. The credential structure now describes the kernel superuser.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        const hit = checks.find(c => c.key === k);
        if (hit) {
          return {
            success: false,
            feedback: hit.ok ? `${hit.label} is correct. Still failing: ${failing}.` : hit.need,
            correctApproach: hit.ok,
          };
        }
        return { success: false, feedback: `Privilege checks failing: ${failing}. Rewrite every credential field and keep kernel mode enabled.`, correctApproach: false };
      },
      45: (k, _o, _n, s) => {
        const hex = (v: any) => String(v ?? '').toLowerCase().replace('0x', '');
        const pay = String(s.payload || '').toLowerCase();
        const missingWords = ['leak', 'canary', 'rop'].filter(w => !pay.includes(w));
        const chainLen = asRopChain(s.activeROPChain).length;
        const checks: Array<{ key: string; label: string; ok: boolean; need: string }> = [
          { key: 'libcBase', label: 'LIBC_BASE', ok: /^b7[0-9a-f]{6}$/.test(String(s.libcBase || '').toLowerCase().replace(/^0x/, '')), need: 'LIBC_BASE must be 8 hex digits starting with b7 (for example b7e00000).' },
          { key: 'sortValue1', label: 'CANARY_VALUE', ok: s.sortValue1 === 0xDEADBEEF, need: 'CANARY_VALUE must match the leaked canary.' },
          { key: 'sortValue2', label: 'ROP_LENGTH', ok: Number(s.sortValue2) >= 6, need: 'ROP_LENGTH has not reached the minimum. Record a longer chain length.' },
          { key: 'eip', label: 'EIP_CONTROL', ok: hex(s.eip) === 'deadbeef', need: 'EIP_CONTROL must hold the control-proof value.' },
          { key: 'payload', label: 'EXPLOIT_PAYLOAD', ok: missingWords.length === 0, need: `EXPLOIT_PAYLOAD is missing ${missingWords.length} of the technique names. Review the stages the exploit combines.` },
          { key: 'activeROPChain', label: 'ROP_CHAIN', ok: chainLen >= 6, need: `ROP_CHAIN has ${chainLen} entries; it needs at least 6 (chain length is counted, not executed).` },
        ];
        if (checks.every(c => c.ok)) {
          return { success: true, feedback: 'Ascension complete. Leak, canary bypass and the long ROP chain unite into one exploit.', correctApproach: true };
        }
        const failing = checks.filter(c => !c.ok).map(c => c.label).join(', ');
        const hit = checks.find(c => c.key === k);
        if (hit) {
          return {
            success: false,
            feedback: hit.ok ? `${hit.label} is correct. Still failing: ${failing}.` : hit.need,
            correctApproach: hit.ok,
          };
        }
        if (k === 'isAdmin') {
          return { success: false, feedback: 'ASCENSION is derived once the leak, canary, chain, EIP control and payload all hold.', correctApproach: false };
        }
        return { success: false, feedback: `Ascension checks failing: ${failing}. Combine the leak, canary and ROP stages in the payload.`, correctApproach: false };
      },
    };

    const validator = levelValidators[level];
    if (validator) {
      return validator(key, oldValue, newValue, { ...state, [key]: newValue } as GameState);
    }

    return { success: true, feedback: '', correctApproach: true };
  }

  static getProgressiveHint(level: number, timeStuck: number, _state: GameState): string | null {
    if (timeStuck < 60000) return null;
    const step = timeStuck < 120000 ? 0 : timeStuck < 180000 ? 1 : 2;
    return levelHintStep(level, step) || null;
  }

  static trackAttempt(state: GameState, key: string, isCorrect: boolean): void {
    if (!state.attemptHistory) {
      state.attemptHistory = {
        scannedAddresses: [],
        modifiedKeys: [],
        incorrectAttempts: 0,
        hintsUsed: 0
      };
    }

    if (!state.attemptHistory.modifiedKeys.includes(key)) {
      state.attemptHistory.modifiedKeys.push(key);
    }

    if (!isCorrect) {
      state.attemptHistory.incorrectAttempts++;
    }
  }

  static getSuccessFeedback(level: number, attempts: number, timeMs: number): FeedbackMessage {
    const isPerfect = attempts === 0;
    const isFast = timeMs < 30000;

    let message = 'Objective complete.';
    if (isPerfect && isFast) {
      message = 'FLAWLESS EXECUTION - First try, efficient solve.';
    } else if (isPerfect) {
      message = 'CLEAN SOLVE - No incorrect modifications.';
    } else if (isFast) {
      message = 'SPEED RUN - Quick completion.';
    }

    return {
      type: 'success',
      message,
      duration: 4000,
      sound: true
    };
  }

  // Builds the "wrong target" message from the level's own memoryLayout so it can never drift
  // from the level data. Names fields by label only and never states a value.
  static getFailureFeedback(key: string, level: number): FeedbackMessage {
    const lvl = CURRICULUM.find(l => l.id === level);
    const layout = lvl?.memoryLayout || [];
    const hit = layout.find(m => m.key === key);
    const labels = layout.map(m => m.label).join(', ');

    let message: string;
    if (hit) {
      message = `${hit.label} is part of this level, but changing it alone will not finish the objective. Look at what else it depends on.`;
    } else if (labels) {
      message = `${key} is not tracked by this level. The fields in play are: ${labels}.`;
    } else {
      message = `Modifying ${key} won't help with this objective.`;
    }

    return {
      type: 'error',
      message,
      duration: 3000,
      sound: true
    };
  }
}
