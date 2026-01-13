import { GameState } from '../types';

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
    const levelValidators: Record<number, (k: string, o: any, n: any, s: GameState) => ValidationResult> = {
      1: (k, o, n, s) => {
        if (k === 'health' && n >= 1000) {
          if (o === 10) {
            return {
              success: false,
              feedback: 'Take damage first, then scan for the new value.',
              isLuckyGuess: true,
              correctApproach: false
            };
          }
          return { success: true, feedback: 'Signal integrity restored!', correctApproach: true };
        }
        return { success: false, feedback: 'Modify the correct memory address.', correctApproach: false };
      },
      2: (k, o, n, s) => {
        if (k === 'playerX' && n > 600) {
          return { success: true, feedback: 'Phase shift successful!', correctApproach: true };
        }
        return { success: false, feedback: 'Scan for your X position (Float type).', correctApproach: false };
      },
      3: (k, o, n, s) => {
        if (k === 'ammo' && n > 900) {
          return { success: true, feedback: 'Ammunition cache unlocked!', correctApproach: true };
        }
        if (k === 'baseAddress') {
          return { success: false, feedback: 'Do not modify the pointer - modify what it points to (ammo).', correctApproach: false };
        }
        return { success: false, feedback: 'Find and modify the TRANSIENT_DATA (ammo) value.', correctApproach: false };
      },
      4: (k, o, n, s) => {
        if (k === 'isAdmin' && n === true) {
          return { success: true, feedback: 'Access granted - Privilege escalation successful!', correctApproach: true };
        }
        return { success: false, feedback: 'Toggle the ACCESS_FLAG (isAdmin) to true.', correctApproach: false };
      },
      5: (k, o, n, s) => {
        if (k === 'inventory' && Array.isArray(n) && n[0] === 'TRINITY') {
          return { success: true, feedback: 'Identity spoofed - System recognizes you as TRINITY!', correctApproach: true };
        }
        return { success: false, feedback: 'Overwrite USER_ID_STR bytes to spell TRINITY (54 52 49 4E 49 54 59).', correctApproach: false };
      },
      6: (k, o, n, s) => {
        if (k === 'isNopEnabled' && n === true) {
          return { success: true, feedback: 'NOP patch applied - Security check bypassed!', correctApproach: true };
        }
        return { success: false, feedback: 'Enable OPCODE_OVERWRITE (NOP patch flag).', correctApproach: false };
      },
      7: (k, o, n, s) => {
        if (k === 'doorLocked' && n === false) {
          return { success: true, feedback: 'Lock state flipped - Door opened!', correctApproach: true };
        }
        if (k === 'inventory') {
          return { success: false, feedback: 'You could find a key... or just flip the lock bit directly.', correctApproach: false };
        }
        return { success: false, feedback: 'Change LOCK_STATE (doorLocked) from true to false.', correctApproach: false };
      },
      8: (k, o, n, s) => {
        if (k.startsWith('sortValue')) {
          // Check if all three are now correctly sorted
          if (s.sortValue1 === 2 && s.sortValue2 === 5 && s.sortValue3 === 8) {
            return { success: true, feedback: 'Order emerges from chaos. The sequence is complete.', correctApproach: true };
          }
          
          // Provide cryptic guidance based on current state
          const values = [s.sortValue1, s.sortValue2, s.sortValue3];
          const sortedValues = [2, 5, 8];
          
          // Count how many are in correct positions
          let correctPositions = 0;
          if (s.sortValue1 === 2) correctPositions++;
          if (s.sortValue2 === 5) correctPositions++;
          if (s.sortValue3 === 8) correctPositions++;
          
          if (correctPositions === 2) {
            return { success: false, feedback: 'You are close. One element remains displaced. Which one does not belong?', correctApproach: true };
          } else if (correctPositions === 1) {
            return { success: false, feedback: 'One piece fits. Two remain in shadow. Continue.', correctApproach: true };
          } else {
            // Check if they're trying to sort
            const isAttemptingSort = values[0] < values[1] || values[1] < values[2];
            if (isAttemptingSort) {
              return { success: false, feedback: 'The pattern is forming. Ascending. Smallest to largest.', correctApproach: true };
            }
            return { success: false, feedback: 'Examine the values. Which is smallest? It must come first.', correctApproach: true };
          }
        }
        return { success: false, feedback: 'Manipulate MEM_BLOCK_A, B, and C. Sort them into ascending order.', correctApproach: false };
      },
      9: (k, o, n, s) => {
        if (k === 'esp') {
          if (n === '0x00000400') {
            return { success: true, feedback: 'The pointer has been moved. The past vanishes. Control flow rewritten. History... erased.', correctApproach: true };
          }
          
          // Parse hex values to provide progressive feedback
          const currentVal = typeof n === 'string' ? parseInt(n.replace('0x', ''), 16) : 0;
          const targetVal = parseInt('00000400', 16);
          
          if (currentVal === targetVal) {
            return { success: true, feedback: 'ESP reset complete. The call stack forgets itself.', correctApproach: true };
          } else if (currentVal < 0x00001000) {
            return { success: false, feedback: 'Close. The pointer moves toward the origin. But not quite there. The boundary shifts... continue.', correctApproach: true };
          } else if (currentVal < 0xBFFF0000) {
            return { success: false, feedback: 'The pointer descends through the stack. You are unwinding history. But there is further to go.', correctApproach: true };
          } else {
            return { success: false, feedback: 'The pointer remains unchanged. Move it downward - toward the entry point. Toward 0x00000400.', correctApproach: true };
          }
        }
        if (k === 'stack') {
          return { success: false, feedback: 'The stack frames are immutable memories. Do not alter them. Alter where ESP points - change what is remembered.', correctApproach: false };
        }
        return { success: false, feedback: 'Manipulate STACK_POINTER (ESP). Move it from its current position to 0x00000400.', correctApproach: false };
      },
      10: (k, o, n, s) => {
        if (k === 'heap') {
          if (Array.isArray(n) && n.length === 0) {
            return { success: true, feedback: 'The ledger is blank. The allocations vanish. Memory... freed. The heap forgets what it once held.', correctApproach: true };
          }
          
          // Progressive feedback based on heap size reduction
          const oldCount = Array.isArray(o) ? o.length : 0;
          const newCount = Array.isArray(n) ? n.length : 0;
          
          if (newCount < oldCount) {
            if (newCount === 2) {
              return { success: false, feedback: 'One allocation freed. Two remain. The heap lightens, but is not yet empty. Continue.', correctApproach: true };
            } else if (newCount === 1) {
              return { success: false, feedback: 'Two allocations freed. One persists. The last block holds on. One more deletion - then freedom.', correctApproach: true };
            }
            return { success: false, feedback: 'You are removing allocations. Good. But the heap is not empty until length equals zero. Keep freeing.', correctApproach: true };
          } else if (newCount > oldCount) {
            return { success: false, feedback: 'You are adding to the heap. This worsens the leak. You must remove, not allocate. Make the array empty.', correctApproach: false };
          } else {
            return { success: false, feedback: 'The heap remains unchanged. To free memory, you must empty the allocation table. Set heap to [].', correctApproach: false };
          }
        }
        if (k === 'baseAddress') {
          return { success: false, feedback: 'The pointer itself is not the problem. The allocations are. Do not modify the base address - empty the heap array.', correctApproach: false };
        }
        return { success: false, feedback: 'Find the heap allocation table. It is an array of objects. Your task: make that array empty. Length = 0.', correctApproach: false };
      },
      11: (k, o, n, s) => {
        if (k === 'isAdmin') {
          if (n === true) {
            return { success: true, feedback: 'The gate closes. The bit flips. FIREWALL_STATUS: ACTIVE. Packets from 192.168.1.50 die at the threshold. The uplink... severed.', correctApproach: true };
          } else if (o === true && n === false) {
            return { success: false, feedback: 'You opened the firewall. The connection resumes. This is the wrong direction. Close the gate - set to TRUE, not FALSE.', correctApproach: false };
          }
          return { success: false, feedback: 'FIREWALL_STATUS remains disabled. The packets flow unimpeded. You must activate the firewall - flip the bit to TRUE.', correctApproach: false };
        }
        if (k === 'packets') {
          return { success: false, feedback: 'Packets are the symptom, not the disease. Do not modify the traffic stream. Modify the filter that permits it. Find FIREWALL_STATUS.', correctApproach: false };
        }
        if (k === 'baseAddress' || k === 'health' || k === 'playerX') {
          return { success: false, feedback: 'You manipulate the wrong memory. The connection flows through FIREWALL_STATUS at offset 0x300. Find the boolean. Activate it.', correctApproach: false };
        }
        return { success: false, feedback: 'The firewall is a permission bit. Locate FIREWALL_STATUS. While false, packets pass. Set true, and the boundary hardens. The link dies.', correctApproach: false };
      },
      12: (k, o, n, s) => {
        if (k === 'score') {
          if (n === 0) {
            return { success: true, feedback: 'The key vanishes. XOR_KEY = 0x00. The cipher collapses into identity. Ciphertext ⊕ 0 = Ciphertext. The exit coordinates emerge from the mathematical fog, naked and unencrypted. The transformation... removed.', correctApproach: true };
          } else if (n > o && o === 65) {
            return { success: false, feedback: 'You increase the key. The encryption strengthens. This is the wrong direction. The identity element of XOR is zero, not infinity. Reduce the key, do not amplify it.', correctApproach: false };
          } else if (n !== 0 && n !== 65) {
            return { success: false, feedback: 'You changed the key, but encryption persists. C ⊕ K still transforms. Only when K = 0 does the transformation become identity: C ⊕ 0 = C. Nullify completely.', correctApproach: false };
          }
          return { success: false, feedback: 'XOR_KEY remains 0x41. The exit coordinates are still encrypted. Exploit the XOR identity: A ⊕ 0 = A. Set the key to zero.', correctApproach: false };
        }
        if (k === 'playerX') {
          return { success: false, feedback: 'You modify the encrypted coordinates directly. But the cipher runs every frame - your change is immediately re-encrypted. Do not alter the ciphertext. Alter the key that transforms it.', correctApproach: false };
        }
        if (k === 'baseAddress' || k === 'health' || k === 'ammo') {
          return { success: false, feedback: 'You manipulate the wrong memory. The encryption lives in XOR_KEY at offset 0x400. The key is a byte: 0x41. Change it to 0x00. The mathematical identity will do the rest.', correctApproach: false };
        }
        return { success: false, feedback: 'Encryption is transformation. The transformation requires a key. Find XOR_KEY. The identity element of XOR is 0. A ⊕ 0 = A. Nullify the key, collapse the cipher.', correctApproach: false };
      },
      13: (k, o, n, s) => {
        if (k === 'mutexLocked') {
          if (n === false) {
            return { success: true, feedback: 'The bit flips. SYS_MUTEX_0 = FALSE. The scheduler reads: "AVAILABLE". Thread_ID_0x01 granted access. The deadlock dissolves. You did not wait for release - you seized control. The synchronization primitive... bypassed.', correctApproach: true };
          } else if (n === true && o === false) {
            return { success: false, feedback: 'You re-locked the mutex. This recreates the deadlock. The goal is to FREE the lock, not maintain it. Set to FALSE, not TRUE.', correctApproach: false };
          }
          return { success: false, feedback: 'SYS_MUTEX_0 remains locked. Thread_ID_0x7F holds it indefinitely. Waiting will not resolve this - the holder is in infinite loop. Break the deadlock: set the mutex to FALSE.', correctApproach: false };
        }
        if (k === 'baseAddress' || k === 'health' || k === 'ammo') {
          return { success: false, feedback: 'You manipulate unrelated memory. The deadlock exists in SYS_MUTEX_0 at offset 0x450. This is a boolean: TRUE (locked) or FALSE (available). Find it. Change it to FALSE.', correctApproach: false };
        }
        if (k === 'playerX' || k === 'playerY') {
          return { success: false, feedback: 'You alter your position, but the exit door is locked by SYS_MUTEX_0. Spatial coordinates cannot bypass synchronization primitives. Change the mutex state, not your location.', correctApproach: false };
        }
        return { success: false, feedback: 'The deadlock is a concurrency failure. Thread_ID_0x7F acquired SYS_MUTEX_0 and will never release it. Find the mutex in memory. It is a boolean at offset 0x450. Set it to FALSE. The scheduler will grant you passage.', correctApproach: false };
      },
      14: (k, o, n, s) => {
        const healthValid = s.health === 100;
        const expectedHash = s.health ^ 0x5A; // 100 XOR 90 = 90
        const hashValid = s.score === expectedHash;
        const expectedSum = s.health + s.score;
        const sumValid = s.sortValue1 === expectedSum;
        const expectedKey = s.health * 3; // 300
        const keyValid = s.sortValue2 === expectedKey;
        
        // Success: All stages valid
        if (healthValid && hashValid && sumValid && keyValid) {
          return { success: true, feedback: 'All integrity layers validated. HEALTH=100, HASH=90 (100⊕0x5A), SUM=190 (100+90), KEY=300 (100×3). The warden accepts your signature. The checksum chain is forged. The anti-tamper sleeps.', correctApproach: true };
        }
        
        // Stage 1: Health manipulation attempt
        if (k === 'health' && !healthValid) {
          return { success: false, feedback: 'HEALTH modified, but all checksums now invalid. The integrity system detected tampering. Changing HEALTH requires recalculating all derived values: HASH, SUM, KEY. Fix the base, rebuild the chain.', correctApproach: false };
        }
        
        // Stage 2: Only set INTEGRITY_HASH
        if (k === 'score' && hashValid && !sumValid && !keyValid) {
          return { success: false, feedback: 'INTEGRITY_HASH correct (90 = 100⊕0x5A). But VALIDATION_SUM and GUARDIAN_KEY still zero. Stage 2 of 4 complete. The hash is forged, but the cumulative checks remain broken. Continue the chain.', correctApproach: true };
        }
        
        // Set wrong hash value
        if (k === 'score' && !hashValid && n !== 0) {
          return { success: false, feedback: `INTEGRITY_HASH = ${n}, but expected ${expectedHash}. The XOR transformation is: HEALTH ⊕ 0x5A = ${s.health} ⊕ 90 = ${expectedHash}. Calculate correctly. This is not guesswork - this is bitwise arithmetic.`, correctApproach: false };
        }
        
        // Stage 3: Set VALIDATION_SUM correctly
        if (k === 'sortValue1' && sumValid && hashValid && !keyValid) {
          return { success: false, feedback: `VALIDATION_SUM correct (${s.sortValue1} = ${s.health}+${s.score}). INTEGRITY_HASH already valid. Stage 3 of 4 complete. Only GUARDIAN_KEY remains: ${s.health} × 3 = ${expectedKey}. One final calculation.`, correctApproach: true };
        }
        
        // Set wrong sum
        if (k === 'sortValue1' && !sumValid && n !== 0) {
          return { success: false, feedback: `VALIDATION_SUM = ${n}, but expected ${expectedSum}. This is cumulative: HEALTH + INTEGRITY_HASH = ${s.health} + ${s.score} = ${expectedSum}. The sum must reflect current values. Recalculate.`, correctApproach: false };
        }
        
        // Stage 4: Set GUARDIAN_KEY correctly
        if (k === 'sortValue2' && keyValid && hashValid && sumValid) {
          return { success: true, feedback: `GUARDIAN_KEY correct (${s.sortValue2} = ${s.health}×3). All stages complete. The integrity chain is whole. The anti-tamper accepts your forged signature.`, correctApproach: true };
        }
        
        // Set wrong key
        if (k === 'sortValue2' && !keyValid && n !== 0) {
          return { success: false, feedback: `GUARDIAN_KEY = ${n}, but expected ${expectedKey}. Master key formula: HEALTH × 3 = ${s.health} × 3 = ${expectedKey}. Simple multiplication. Correct it.`, correctApproach: false };
        }
        
        return { success: false, feedback: 'Multi-stage integrity validation active. Four values must align: HEALTH=100, INTEGRITY_HASH=HEALTH⊕0x5A, VALIDATION_SUM=HEALTH+HASH, GUARDIAN_KEY=HEALTH×3. Each layer depends on the previous. Calculate the chain. Forge the signature.', correctApproach: false };
      },
      15: (k, o, n, s) => {
        const node1Valid = s.sortValue1 === 100;
        const node2Valid = s.sortValue2 === 200;
        const node3Valid = s.sortValue3 === 300;
        
        // Success: All nodes connected
        if (node1Valid && node2Valid && node3Valid) {
          return { success: true, feedback: 'All waypoints connected. Navigation graph complete: START→100→200→300→EXIT. Pathfinding algorithm can now traverse from spawn to exit portal. The graph is whole.', correctApproach: true };
        }
        
        // PATH_NODE_1 (WAYPOINT_A) connected
        if (k === 'sortValue1' && node1Valid && !node2Valid && !node3Valid) {
          return { success: false, feedback: 'PATH_NODE_1 connected to WAYPOINT_A (100). First edge established. Two more connections required: PATH_NODE_2→200, PATH_NODE_3→300. Continue building the graph.', correctApproach: true };
        }
        
        // Wrong value for PATH_NODE_1
        if (k === 'sortValue1' && !node1Valid && n !== 0) {
          return { success: false, feedback: `PATH_NODE_1 = ${n}, but WAYPOINT_A has ID 100. The graph requires exact node references. Set PATH_NODE_1 to 100 to establish first connection.`, correctApproach: false };
        }
        
        // PATH_NODE_2 (WAYPOINT_B) connected
        if (k === 'sortValue2' && node2Valid && node1Valid && !node3Valid) {
          return { success: false, feedback: 'PATH_NODE_2 connected to WAYPOINT_B (200). Two edges established. Final connection required: PATH_NODE_3→300 (EXIT_PORTAL). One node remains.', correctApproach: true };
        }
        
        // Wrong value for PATH_NODE_2
        if (k === 'sortValue2' && !node2Valid && n !== 0) {
          return { success: false, feedback: `PATH_NODE_2 = ${n}, but WAYPOINT_B has ID 200. Graph references must match node IDs. Set PATH_NODE_2 to 200 to establish second edge.`, correctApproach: false };
        }
        
        // PATH_NODE_3 (EXIT_PORTAL) connected - final stage
        if (k === 'sortValue3' && node3Valid && node1Valid && node2Valid) {
          return { success: true, feedback: 'PATH_NODE_3 connected to EXIT_PORTAL (300). All edges established. Complete path: START→100→200→300→EXIT. Graph traversal enabled. Pathfinding operational.', correctApproach: true };
        }
        
        // Wrong value for PATH_NODE_3
        if (k === 'sortValue3' && !node3Valid && n !== 0) {
          return { success: false, feedback: `PATH_NODE_3 = ${n}, but EXIT_PORTAL has ID 300. Final connection must reference exit node. Set PATH_NODE_3 to 300 to complete the path.`, correctApproach: false };
        }
        
        return { success: false, feedback: 'Navigation graph broken. Three connections required: PATH_NODE_1→100 (WAYPOINT_A), PATH_NODE_2→200 (WAYPOINT_B), PATH_NODE_3→300 (EXIT_PORTAL). Reconstruct the edges. Build the path.', correctApproach: false };
      },
      16: (k, o, n, s) => {
        const op1Patched = s.health === 0x90; // OPCODE_1 (JZ → NOP)
        const op2Patched = s.ammo === 0x90;   // OPCODE_2 (JNZ → NOP)
        const op3Patched = s.score === 0x90;  // OPCODE_3 (JMP → NOP)
        
        // Success: All opcodes patched
        if (op1Patched && op2Patched && op3Patched) {
          return { success: true, feedback: 'All opcodes patched to NOP (0x90). Three jumps neutralized: JZ→NOP, JNZ→NOP, JMP→NOP. CPU executes linearly through validation routine. Control flow hijacked. Access granted.', correctApproach: true };
        }
        
        // OPCODE_1 patched
        if (k === 'health' && op1Patched && !op2Patched && !op3Patched) {
          return { success: false, feedback: 'OPCODE_1 patched to NOP (0x90). First jump (JZ at 0x600) neutralized. Two more opcodes remain: OPCODE_2 (0x75→0x90), OPCODE_3 (0xEB→0x90). Continue patching.', correctApproach: true };
        }
        
        // Wrong value for OPCODE_1
        if (k === 'health' && !op1Patched && n !== 0x74 && n !== 0) {
          return { success: false, feedback: `OPCODE_1 = 0x${n.toString(16).toUpperCase()}, but NOP opcode is 0x90. Current instruction: JZ (0x74 = jump if zero). Patch to 0x90 to eliminate jump.`, correctApproach: false };
        }
        
        // OPCODE_2 patched
        if (k === 'ammo' && op2Patched && op1Patched && !op3Patched) {
          return { success: false, feedback: 'OPCODE_2 patched to NOP (0x90). Second jump (JNZ at 0x604) neutralized. Two of three opcodes patched. Final opcode: OPCODE_3 (0xEB→0x90). One instruction remains.', correctApproach: true };
        }
        
        // Wrong value for OPCODE_2
        if (k === 'ammo' && !op2Patched && n !== 0x75 && n !== 0) {
          return { success: false, feedback: `OPCODE_2 = 0x${n.toString(16).toUpperCase()}, but NOP is 0x90. Current instruction: JNZ (0x75 = jump if not zero). Replace with NOP opcode (0x90).`, correctApproach: false };
        }
        
        // OPCODE_3 patched - final stage
        if (k === 'score' && op3Patched && op1Patched && op2Patched) {
          return { success: true, feedback: 'OPCODE_3 patched to NOP (0x90). Final jump (JMP at 0x608) neutralized. All three conditional branches eliminated. Control flow now linear. Validation routine bypassed.', correctApproach: true };
        }
        
        // Wrong value for OPCODE_3
        if (k === 'score' && !op3Patched && n !== 0xEB && n !== 0) {
          return { success: false, feedback: `OPCODE_3 = 0x${n.toString(16).toUpperCase()}, but NOP is 0x90. Current instruction: JMP (0xEB = unconditional jump). Patch to 0x90 to complete bypass.`, correctApproach: false };
        }
        
        return { success: false, feedback: 'Three assembly opcodes protect validation routine. OPCODE_1: 0x74 (JZ) at 0x600, OPCODE_2: 0x75 (JNZ) at 0x604, OPCODE_3: 0xEB (JMP) at 0x608. Patch all three to 0x90 (NOP). Neutralize the jumps.', correctApproach: false };
      },
      17: (k, o, n, s) => {
        // Check hook configurations
        const hook1TargetValid = s.sortValue1 === 0x1000;
        const hook1PayloadValid = s.health === 1;
        const hook1Enabled = s.multiStageStatus[0];
        const hook1Complete = hook1TargetValid && hook1PayloadValid && hook1Enabled;
        
        const hook2TargetValid = s.sortValue2 === 0x2000;
        const hook2PayloadValid = s.ammo === 1;
        const hook2Enabled = s.multiStageStatus[1];
        const hook2Complete = hook2TargetValid && hook2PayloadValid && hook2Enabled;
        
        const hook3TargetValid = s.sortValue3 === 0x3000;
        const hook3PayloadValid = s.score === 1;
        const hook3Enabled = s.multiStageStatus[2];
        const hook3Complete = hook3TargetValid && hook3PayloadValid && hook3Enabled;
        
        // Success: All hooks configured
        if (hook1Complete && hook2Complete && hook3Complete) {
          return { success: true, feedback: 'All hooks installed. CheckLicense() @ 0x1000, VerifyHardware() @ 0x2000, ValidateCloud() @ 0x3000 all intercepted. Functions return spoofed TRUE values. DRM validation bypassed.', correctApproach: true };
        }
        
        // Hook 1 target set correctly
        if (k === 'sortValue1' && hook1TargetValid && !hook1PayloadValid) {
          return { success: false, feedback: 'HOOK_TARGET_1 set to 0x1000 (CheckLicense). Now set HOOK_PAYLOAD_1=1 to configure return value. Target configured, payload pending.', correctApproach: true };
        }
        
        // Hook 1 payload set correctly  
        if (k === 'health' && hook1PayloadValid && hook1TargetValid && !hook2Complete && !hook3Complete) {
          return { success: false, feedback: 'Hook 1 configured (Target: 0x1000, Payload: 1, Status: ACTIVE). CheckLicense() now hooked. Configure Hook 2: HOOK_TARGET_2=0x2000 (8192 decimal), HOOK_PAYLOAD_2=1.', correctApproach: true };
        }
        
        // Wrong Hook 1 target
        if (k === 'sortValue1' && !hook1TargetValid && n !== 0) {
          return { success: false, feedback: `HOOK_TARGET_1 = 0x${n.toString(16).toUpperCase()}, but CheckLicense() is at 0x1000 (4096 decimal). Set target to 4096 to hook correct function address.`, correctApproach: false };
        }
        
        // Wrong Hook 1 payload
        if (k === 'health' && !hook1PayloadValid && hook1TargetValid && n !== 0) {
          return { success: false, feedback: `HOOK_PAYLOAD_1 = ${n}. Validation functions expect TRUE (1). Set payload to 1 so hooked function returns correct value.`, correctApproach: false };
        }
        
        // Hook 2 target set correctly
        if (k === 'sortValue2' && hook2TargetValid && !hook2PayloadValid) {
          return { success: false, feedback: 'HOOK_TARGET_2 set to 0x2000 (VerifyHardware). Set HOOK_PAYLOAD_2=1 to configure return value for second hook.', correctApproach: true };
        }
        
        // Hook 2 payload set correctly
        if (k === 'ammo' && hook2PayloadValid && hook2TargetValid && hook1Complete && !hook3Complete) {
          return { success: false, feedback: 'Hook 2 configured (Target: 0x2000, Payload: 1, Status: ACTIVE). Two of three hooks installed. Final hook: HOOK_TARGET_3=0x3000 (12288 decimal), HOOK_PAYLOAD_3=1.', correctApproach: true };
        }
        
        // Wrong Hook 2 target
        if (k === 'sortValue2' && !hook2TargetValid && n !== 0) {
          return { success: false, feedback: `HOOK_TARGET_2 = 0x${n.toString(16).toUpperCase()}, but VerifyHardware() is at 0x2000 (8192 decimal). Correct target address required for hook installation.`, correctApproach: false };
        }
        
        // Wrong Hook 2 payload
        if (k === 'ammo' && !hook2PayloadValid && hook2TargetValid && n !== 0) {
          return { success: false, feedback: `HOOK_PAYLOAD_2 = ${n}. Hook must return TRUE (1) to bypass validation. Set payload to 1.`, correctApproach: false };
        }
        
        // Hook 3 target set correctly
        if (k === 'sortValue3' && hook3TargetValid && !hook3PayloadValid) {
          return { success: false, feedback: 'HOOK_TARGET_3 set to 0x3000 (ValidateCloud). Final hook target configured. Set HOOK_PAYLOAD_3=1 to complete hooking engine.', correctApproach: true };
        }
        
        // Hook 3 complete - final stage
        if (k === 'score' && hook3PayloadValid && hook3TargetValid && hook1Complete && hook2Complete) {
          return { success: true, feedback: 'Hook 3 configured (Target: 0x3000, Payload: 1, Status: ACTIVE). All three hooks installed. Validation functions intercepted. DRM bypassed.', correctApproach: true };
        }
        
        // Wrong Hook 3 target
        if (k === 'sortValue3' && !hook3TargetValid && n !== 0) {
          return { success: false, feedback: `HOOK_TARGET_3 = 0x${n.toString(16).toUpperCase()}, but ValidateCloud() is at 0x3000 (12288 decimal). Set correct function address.`, correctApproach: false };
        }
        
        // Wrong Hook 3 payload
        if (k === 'score' && !hook3PayloadValid && hook3TargetValid && n !== 0) {
          return { success: false, feedback: `HOOK_PAYLOAD_3 = ${n}. Final hook must return TRUE (1). Set payload to 1 to complete bypass.`, correctApproach: false };
        }
        
        return { success: false, feedback: 'Three validation functions require three hooks. Hook 1: TARGET=0x1000 (4096), PAYLOAD=1. Hook 2: TARGET=0x2000 (8192), PAYLOAD=1. Hook 3: TARGET=0x3000 (12288), PAYLOAD=1. Configure all hooks to intercept execution.', correctApproach: false };
      },
      18: (k, o, n, s) => {
        // Check trampoline configuration stages
        const heapValid = s.sortValue1 === 0x5000;
        const sizeValid = s.sortValue2 === 64;
        const payloadValid = s.health === 0xC3;
        const detourValid = s.ammo === 0xE9;
        const returnValid = s.score === 0xEB;
        
        // Success: All stages configured
        if (heapValid && sizeValid && payloadValid && detourValid && returnValid) {
          return { success: true, feedback: 'Trampoline injection complete. Heap allocated @ 0x5000 (64 bytes), payload (0xC3) written, detour JMP (0xE9) installed, return JMP (0xEB) configured. Execution flow: IsUserAdmin() @ 0x1000 → JMP to heap → Shellcode executes → Return to original flow. Privilege escalated.', correctApproach: true };
        }
        
        // Stage 1: Heap allocation address set
        if (k === 'sortValue1' && heapValid && !sizeValid) {
          return { success: false, feedback: 'HEAP_ALLOC set to 0x5000 (20480 decimal). Code cave address configured. Now set HEAP_SIZE to 64 bytes to allocate sufficient space for payload.', correctApproach: true };
        }
        
        // Wrong heap address
        if (k === 'sortValue1' && !heapValid && n !== 0) {
          return { success: false, feedback: `HEAP_ALLOC = 0x${n.toString(16).toUpperCase()}, but code cave is at 0x5000 (20480 decimal). Heap allocation must target correct address for payload injection.`, correctApproach: false };
        }
        
        // Stage 2: Heap size set correctly
        if (k === 'sortValue2' && sizeValid && heapValid && !payloadValid) {
          return { success: false, feedback: 'HEAP_SIZE set to 64 bytes. Heap allocated @ 0x5000 with sufficient space. Stage 1 complete. Now inject payload: set PAYLOAD_INJECT to 0xC3 (195 decimal, RET opcode modified for privilege escalation).', correctApproach: true };
        }
        
        // Wrong heap size
        if (k === 'sortValue2' && !sizeValid && n !== 0) {
          return { success: false, feedback: `HEAP_SIZE = ${n} bytes. Payload requires 64 bytes for shellcode + metadata. Set to 64 to allocate sufficient space.`, correctApproach: false };
        }
        
        // Stage 3: Payload injected
        if (k === 'health' && payloadValid && heapValid && sizeValid && !detourValid) {
          return { success: false, feedback: 'PAYLOAD_INJECT set to 0xC3. Shellcode written to heap @ 0x5000. Stage 2 complete. Now create detour: set DETOUR_JMP to 0xE9 (233 decimal, near JMP opcode to redirect execution from IsUserAdmin() to heap).', correctApproach: true };
        }
        
        // Wrong payload opcode
        if (k === 'health' && !payloadValid && heapValid && n !== 0) {
          return { success: false, feedback: `PAYLOAD_INJECT = 0x${n.toString(16).toUpperCase()}. Privilege escalation payload uses opcode 0xC3 (RET modified, 195 decimal). Set correct shellcode opcode.`, correctApproach: false };
        }
        
        // Stage 4: Detour jump created
        if (k === 'ammo' && detourValid && heapValid && sizeValid && payloadValid && !returnValid) {
          return { success: false, feedback: 'DETOUR_JMP set to 0xE9. Near jump opcode installed. IsUserAdmin() prologue overwritten with JMP to heap @ 0x5000. Stage 3 complete. Final stage: set RETURN_JMP to 0xEB (235 decimal, short JMP back to resume original flow).', correctApproach: true };
        }
        
        // Wrong detour opcode
        if (k === 'ammo' && !detourValid && payloadValid && n !== 0) {
          return { success: false, feedback: `DETOUR_JMP = 0x${n.toString(16).toUpperCase()}. Near jump uses opcode 0xE9 (233 decimal). This redirects execution from function prologue to heap. Set correct JMP opcode.`, correctApproach: false };
        }
        
        // Stage 5: Return jump complete - final stage
        if (k === 'score' && returnValid && heapValid && sizeValid && payloadValid && detourValid) {
          return { success: true, feedback: 'RETURN_JMP set to 0xEB. Short jump configured. Full trampoline: IsUserAdmin() @ 0x1000 (detour JMP 0xE9) → Heap @ 0x5000 (payload 0xC3 executes) → Return JMP 0xEB resumes flow. All stages complete. Code injection successful.', correctApproach: true };
        }
        
        // Wrong return opcode
        if (k === 'score' && !returnValid && detourValid && n !== 0) {
          return { success: false, feedback: `RETURN_JMP = 0x${n.toString(16).toUpperCase()}. Short jump back uses opcode 0xEB (235 decimal). Payload must return execution to original flow after privilege escalation. Set correct return JMP.`, correctApproach: false };
        }
        
        return { success: false, feedback: 'Five-stage trampoline injection required. Stage 1: HEAP_ALLOC=0x5000 (20480), HEAP_SIZE=64. Stage 2: PAYLOAD_INJECT=0xC3 (195). Stage 3: DETOUR_JMP=0xE9 (233). Stage 4: RETURN_JMP=0xEB (235). Configure all stages to complete code injection.', correctApproach: false };
      },
      19: (k, o, n, s) => {
        const case0Valid = s.health === 0x401000;
        const case1Valid = s.ammo === 0x401100;
        const case2Valid = s.score === 0x401200;
        const case3Valid = s.sortValue1 === 0x401300;
        
        if (case0Valid && case1Valid && case2Valid && case3Valid) {
          return { success: true, feedback: 'Jump table reconstructed. All four handlers valid: CASE_0 (Lobby @ 0x401000), CASE_1 (Parking @ 0x401100), CASE_2 (Office @ 0x401200), CASE_3 (Roof @ 0x401300). Switch statement dispatch operational. Indirect jumps resolve correctly.', correctApproach: true };
        }
        
        if (k === 'health' && case0Valid && !case1Valid) {
          return { success: false, feedback: 'CASE_0_HANDLER set to 0x401000 (4198400 decimal). Lobby floor handler configured. Entry 1/4 complete. Now set CASE_1_HANDLER to 0x401100 (4198656 decimal) for Parking floor.', correctApproach: true };
        }
        
        if (k === 'health' && !case0Valid && n !== 0xDEADBEEF) {
          return { success: false, feedback: `CASE_0_HANDLER = 0x${n.toString(16).toUpperCase()}. Lobby handler is at 0x401000 (4198400 decimal). Set correct handler address for Case 0.`, correctApproach: false };
        }
        
        if (k === 'ammo' && case1Valid && case0Valid && !case2Valid) {
          return { success: false, feedback: 'CASE_1_HANDLER set to 0x401100. Parking floor handler configured. Entry 2/4 complete. Now set CASE_2_HANDLER to 0x401200 (4198912 decimal) for Office floor.', correctApproach: true };
        }
        
        if (k === 'ammo' && !case1Valid && case0Valid && n !== 0xDEADBEEF) {
          return { success: false, feedback: `CASE_1_HANDLER = 0x${n.toString(16).toUpperCase()}. Parking handler is at 0x401100 (4198656 decimal). Set correct handler address for Case 1.`, correctApproach: false };
        }
        
        if (k === 'score' && case2Valid && case0Valid && case1Valid && !case3Valid) {
          return { success: false, feedback: 'CASE_2_HANDLER set to 0x401200. Office floor handler configured. Entry 3/4 complete. Final entry: set CASE_3_HANDLER to 0x401300 (4199168 decimal) for Roof floor.', correctApproach: true };
        }
        
        if (k === 'score' && !case2Valid && case0Valid && case1Valid && n !== 0xDEADBEEF) {
          return { success: false, feedback: `CASE_2_HANDLER = 0x${n.toString(16).toUpperCase()}. Office handler is at 0x401200 (4198912 decimal). Set correct handler address for Case 2.`, correctApproach: false };
        }
        
        if (k === 'sortValue1' && case3Valid && case0Valid && case1Valid && case2Valid) {
          return { success: true, feedback: 'CASE_3_HANDLER set to 0x401300. Roof floor handler configured. Entry 4/4 complete. Jump table fully reconstructed: all entries point to valid handlers. Compiler-generated dispatch array restored.', correctApproach: true };
        }
        
        if (k === 'sortValue1' && !case3Valid && case2Valid && n !== 0xDEADBEEF) {
          return { success: false, feedback: `CASE_3_HANDLER = 0x${n.toString(16).toUpperCase()}. Roof handler is at 0x401300 (4199168 decimal). Set correct handler address for Case 3.`, correctApproach: false };
        }
        
        return { success: false, feedback: 'Four-entry jump table corrupted. All entries currently 0xDEADBEEF (crash address). Set CASE_0_HANDLER=0x401000 (4198400), CASE_1_HANDLER=0x401100 (4198656), CASE_2_HANDLER=0x401200 (4198912), CASE_3_HANDLER=0x401300 (4199168). Reconstruct dispatch array sequentially.', correctApproach: false };
      },
      20: (k, o, n, s) => {
        const xorValid = s.health === 1;
        const identityValid = s.ammo === 1;
        const debuggerValid = s.score === 0;
        const timingValid = s.sortValue1 <= 1000 && s.sortValue1 > 0;
        
        if (xorValid && identityValid && debuggerValid && timingValid) {
          return { success: true, feedback: 'All anti-analysis layers defeated. Layer 1 (Opaque XOR) bypassed. Layer 2 (Opaque Identity) bypassed. Layer 3 (Debugger check) spoofed. Layer 4 (Timing check) neutralized. Protection stack defeated. Access granted.', correctApproach: true };
        }
        
        // Layer 1: Opaque XOR
        if (k === 'health' && xorValid && !identityValid) {
          return { success: false, feedback: 'OPAQUE_XOR_PASS set to 1. Layer 1 bypassed (EAX ^ EAX condition neutralized). Mathematical impossibility defeated. Now bypass Layer 2: set OPAQUE_IDENTITY_PASS to 1.', correctApproach: true };
        }
        
        if (k === 'health' && !xorValid && n !== 0) {
          return { success: false, feedback: `OPAQUE_XOR_PASS = ${n}. Opaque predicate check evaluates 'if (EAX ^ EAX != 0)' which is always false (any value XOR itself = 0). Set to 1 to bypass this fake condition.`, correctApproach: false };
        }
        
        // Layer 2: Opaque Identity
        if (k === 'ammo' && identityValid && xorValid && !debuggerValid) {
          return { success: false, feedback: 'OPAQUE_IDENTITY_PASS set to 1. Layer 2 bypassed ((X*2)/2 identity neutralized). Both opaque predicates defeated. Now spoof debugger: set DEBUGGER_PRESENT to 0 (hide debugger attachment).', correctApproach: true };
        }
        
        if (k === 'ammo' && !identityValid && xorValid && n !== 0) {
          return { success: false, feedback: `OPAQUE_IDENTITY_PASS = ${n}. Identity check evaluates 'if ((X*2)/2 != X)' which is always false (mathematical identity). Set to 1 to bypass.`, correctApproach: false };
        }
        
        // Layer 3: Debugger check
        if (k === 'score' && debuggerValid && xorValid && identityValid && !timingValid) {
          return { success: false, feedback: 'DEBUGGER_PRESENT set to 0. Layer 3 bypassed (IsDebuggerPresent() spoofed to "not detected"). Anti-debug check defeated. Final layer: set TIMING_DELTA to value < 1000 (e.g., 100) to bypass timing check.', correctApproach: true };
        }
        
        if (k === 'score' && !debuggerValid && identityValid && n !== 0) {
          return { success: false, feedback: `DEBUGGER_PRESENT = ${n}. IsDebuggerPresent() returns 1 when debugger detected (checks PEB.BeingDebugged flag). Set to 0 to spoof "not being debugged".`, correctApproach: false };
        }
        
        // Layer 4: Timing check
        if (k === 'sortValue1' && timingValid && xorValid && identityValid && debuggerValid) {
          return { success: true, feedback: 'TIMING_DELTA set to ${s.sortValue1} cycles (< 1000 threshold). Layer 4 bypassed (RDTSC timing check defeated). All anti-analysis layers neutralized: opaque predicates bypassed, debugger spoofed, timing normalized. Protection defeated.', correctApproach: true };
        }
        
        if (k === 'sortValue1' && !timingValid && debuggerValid && n !== 0) {
          if (n > 1000) {
            return { success: false, feedback: `TIMING_DELTA = ${n} cycles (exceeds 1000 threshold). RDTSC timing check detects debugger slowdown. Set to smaller value like 100 to simulate normal execution speed.`, correctApproach: false };
          } else {
            return { success: false, feedback: `TIMING_DELTA = ${n}. Value must be positive and <= 1000. Set to realistic value like 100 cycles.`, correctApproach: false };
          }
        }
        
        return { success: false, feedback: 'Four-layer anti-analysis protection active. Layer 1: OPAQUE_XOR_PASS=1 (bypass EAX^EAX check). Layer 2: OPAQUE_IDENTITY_PASS=1 (bypass identity check). Layer 3: DEBUGGER_PRESENT=0 (spoof debugger). Layer 4: TIMING_DELTA=100 (bypass timing). Use Debugger tab to analyze, then patch sequentially.', correctApproach: false };
      },
      21: (k, o, n, s) => {
        const byte0Valid = s.health === 0x52;
        const byte1Valid = s.ammo === 0x4B;
        const byte2Valid = s.score === 0x7E;
        const byte3Valid = s.sortValue1 === 0xAC;
        
        if (byte0Valid && byte1Valid && byte2Valid && byte3Valid) {
          return { success: true, feedback: 'XOR key reconstruction complete. All constraints solved: KEY_BYTE_0=0x52 (0x13^0x41), KEY_BYTE_1=0x4B (0x64^0x2F), KEY_BYTE_2=0x7E (0x67^0x19), KEY_BYTE_3=0xAC (0x76^0xDA). Full 4-byte encryption key: [52 4B 7E AC]. C2 traffic now decryptable. Known-plaintext attack successful.', correctApproach: true };
        }
        
        // Byte 0
        if (k === 'health' && byte0Valid && !byte1Valid) {
          return { success: false, feedback: 'KEY_BYTE_0 set to 0x52 (82 decimal). Constraint 1 solved: 0x52 ^ 0x41 = 0x13 ✓. XOR reversibility applied. Byte 1/4 complete. Now solve Constraint 2: KEY_BYTE_1 ^ 0x2F = 0x64. Calculate: KEY_BYTE_1 = 0x64 ^ 0x2F = 0x4B (75 decimal).', correctApproach: true };
        }
        
        if (k === 'health' && !byte0Valid && n !== 0) {
          const result = n ^ 0x41;
          return { success: false, feedback: `KEY_BYTE_0 = 0x${n.toString(16).toUpperCase()}. Verification: 0x${n.toString(16).toUpperCase()} ^ 0x41 = 0x${result.toString(16).toUpperCase()}. Constraint requires 0x13. Use XOR reversibility: KEY_BYTE_0 = 0x13 ^ 0x41 = 0x52 (82 decimal).`, correctApproach: false };
        }
        
        // Byte 1
        if (k === 'ammo' && byte1Valid && byte0Valid && !byte2Valid) {
          return { success: false, feedback: 'KEY_BYTE_1 set to 0x4B (75 decimal). Constraint 2 solved: 0x4B ^ 0x2F = 0x64 ✓. Byte 2/4 complete. Now solve Constraint 3: KEY_BYTE_2 ^ 0x19 = 0x67. Calculate: KEY_BYTE_2 = 0x67 ^ 0x19 = 0x7E (126 decimal).', correctApproach: true };
        }
        
        if (k === 'ammo' && !byte1Valid && byte0Valid && n !== 0) {
          const result = n ^ 0x2F;
          return { success: false, feedback: `KEY_BYTE_1 = 0x${n.toString(16).toUpperCase()}. Verification: 0x${n.toString(16).toUpperCase()} ^ 0x2F = 0x${result.toString(16).toUpperCase()}. Constraint requires 0x64. Calculate: KEY_BYTE_1 = 0x64 ^ 0x2F = 0x4B (75 decimal).`, correctApproach: false };
        }
        
        // Byte 2
        if (k === 'score' && byte2Valid && byte0Valid && byte1Valid && !byte3Valid) {
          return { success: false, feedback: 'KEY_BYTE_2 set to 0x7E (126 decimal). Constraint 3 solved: 0x7E ^ 0x19 = 0x67 ✓. Byte 3/4 complete. Final constraint: KEY_BYTE_3 ^ 0xDA = 0x76. Calculate: KEY_BYTE_3 = 0x76 ^ 0xDA = 0xAC (172 decimal).', correctApproach: true };
        }
        
        if (k === 'score' && !byte2Valid && byte0Valid && byte1Valid && n !== 0) {
          const result = n ^ 0x19;
          return { success: false, feedback: `KEY_BYTE_2 = 0x${n.toString(16).toUpperCase()}. Verification: 0x${n.toString(16).toUpperCase()} ^ 0x19 = 0x${result.toString(16).toUpperCase()}. Constraint requires 0x67. Calculate: KEY_BYTE_2 = 0x67 ^ 0x19 = 0x7E (126 decimal).`, correctApproach: false };
        }
        
        // Byte 3
        if (k === 'sortValue1' && byte3Valid && byte0Valid && byte1Valid && byte2Valid) {
          return { success: true, feedback: 'KEY_BYTE_3 set to 0xAC (172 decimal). Constraint 4 solved: 0xAC ^ 0xDA = 0x76 ✓. Byte 4/4 complete. Full encryption key reconstructed: [52 4B 7E AC]. All XOR constraints satisfied. C2 communication channel decryption enabled.', correctApproach: true };
        }
        
        if (k === 'sortValue1' && !byte3Valid && byte2Valid && n !== 0) {
          const result = n ^ 0xDA;
          return { success: false, feedback: `KEY_BYTE_3 = 0x${n.toString(16).toUpperCase()}. Verification: 0x${n.toString(16).toUpperCase()} ^ 0xDA = 0x${result.toString(16).toUpperCase()}. Constraint requires 0x76. Calculate: KEY_BYTE_3 = 0x76 ^ 0xDA = 0xAC (172 decimal).`, correctApproach: false };
        }
        
        return { success: false, feedback: 'Four-byte XOR key reconstruction required. Each byte satisfies one XOR constraint. Use XOR reversibility (A^B=C → C^B=A). Byte 0: 0x13^0x41=0x52 (82). Byte 1: 0x64^0x2F=0x4B (75). Byte 2: 0x67^0x19=0x7E (126). Byte 3: 0x76^0xDA=0xAC (172). Solve sequentially.', correctApproach: false };
      },
      22: (k, o, n, s) => {
        const lengthValid = s.health === 1;
        const prefixValid = s.ammo === 1;
        const checksumValid = s.score === 1;
        
        if (lengthValid && prefixValid && checksumValid) {
          return { success: true, feedback: 'License validation complete. All stages passed: LENGTH_CHECK=1 (16 bytes validated), PREFIX_CHECK=1 (ELITE- magic bytes confirmed), CHECKSUM_VALIDATION=1 (ASCII sum 1200 verified). 3/3 validators bypassed. Software activation granted. Cerberus protocol defeated.', correctApproach: true };
        }
        
        // Stage 1: Length Check
        if (k === 'health' && lengthValid && !prefixValid && !checksumValid) {
          return { success: false, feedback: 'LENGTH_CHECK passed (1/3). Key length validated as 16 bytes (0x10). Stage 1 complete. Now bypass Stage 2: Set PREFIX_VALID=1. Validator checks if key starts with "ELITE-" (0x45 0x4C 0x49 0x54 0x45 0x2D). Assembly: CALL memcmp with first 6 bytes.', correctApproach: true };
        }
        
        if (k === 'health' && !lengthValid && n !== 0 && n !== 1) {
          return { success: false, feedback: `LENGTH_VALID = ${n}. Validator expects 1 (PASS) or 0 (FAIL). Length validator checks 'if (strlen(key) != 16) reject()'. Compares string length against 0x10 (16 decimal). Set to 1 to bypass check.`, correctApproach: false };
        }
        
        // Stage 2: Prefix Check
        if (k === 'ammo' && prefixValid && lengthValid && !checksumValid) {
          return { success: false, feedback: 'PREFIX_CHECK passed (2/3). Magic bytes validated: key starts with "ELITE-". Stage 2 complete. Now bypass Stage 3: Set CHECKSUM_VALID=1. Validator sums ASCII values of all 16 key bytes, checks if sum equals 1200 (integrity constant). Assembly: ADD loop then CMP EBX, 1200.', correctApproach: true };
        }
        
        if (k === 'ammo' && !prefixValid && lengthValid && n !== 0 && n !== 1) {
          return { success: false, feedback: `PREFIX_VALID = ${n}. Validator expects 1 (PASS). Prefix validator checks 'if (memcmp(key, "ELITE-", 6) != 0) reject()'. Compares first 6 bytes against magic prefix 0x45 0x4C 0x49 0x54 0x45 0x2D (ASCII "ELITE-"). Set to 1 to bypass.`, correctApproach: false };
        }
        
        // Stage 3: Checksum Validation
        if (k === 'score' && checksumValid && lengthValid && prefixValid) {
          return { success: true, feedback: 'CHECKSUM_VALIDATION passed (3/3). ASCII sum validated as 1200. All three validation stages bypassed atomically. License key accepted. Software activation enabled. Cerberus three-headed validation defeated.', correctApproach: true };
        }
        
        if (k === 'score' && !checksumValid && prefixValid && n !== 0 && n !== 1) {
          return { success: false, feedback: `CHECKSUM_VALID = ${n}. Validator expects 1 (PASS). Checksum validator sums ASCII values: 'for(i=0;i<16;i++) sum += key[i]; if(sum != 1200) reject()'. Each character has ASCII value (E=69, L=76, etc). Total must equal 1200 (integrity constant). Set to 1 to bypass.`, correctApproach: false };
        }
        
        return { success: false, feedback: 'Three-stage validation pipeline required. All flags must be 1 atomically. Stage 1 LENGTH_CHECK: validates key length = 16 bytes. Stage 2 PREFIX_CHECK: validates key starts with "ELITE-". Stage 3 CHECKSUM_VALIDATION: validates ASCII sum = 1200. Set LENGTH_VALID=1, PREFIX_VALID=1, CHECKSUM_VALID=1. Use Debugger to analyze validation assembly.', correctApproach: false };
      },
      23: (k, o, n, s) => {
        if (k === 'serialInput') {
          const input = String(n || '');
          
          // Check if all constraints are satisfied
          if (input.length === 4) {
            const c0 = input.charCodeAt(0);
            const c1 = input.charCodeAt(1);
            const c2 = input.charCodeAt(2);
            const c3 = input.charCodeAt(3);
            
            const pos0Valid = c0 >= 65 && c0 <= 90;
            const pos1Valid = c1 >= 48 && c1 <= 57;
            const pos2Valid = c2 >= 33 && c2 <= 47;
            const expectedChecksum = ((c0 + c1 + c2) % 26) + 65;
            const pos3Valid = c3 === expectedChecksum;
            
            if (pos0Valid && pos1Valid && pos2Valid && pos3Valid) {
              return { success: true, feedback: `Serial key validated: '${input}'. All 4 constraints satisfied: Position 0 uppercase letter (${c0}), Position 1 digit (${c1}), Position 2 symbol (${c2}), Position 3 checksum (${c3}=${expectedChecksum}). CD-KEY algorithm reversed. Keygen challenge complete.`, correctApproach: true };
            }
            
            // Provide detailed feedback on which constraint failed
            if (!pos0Valid) {
              return { success: false, feedback: `Position 0 constraint failed: '${input[0]}' (ASCII ${c0}) is not uppercase letter (A-Z, 65-90). Must be in range [65, 90]. Examples: A(65), M(77), Z(90). Try key starting with uppercase letter.`, correctApproach: false };
            }
            if (!pos1Valid) {
              return { success: false, feedback: `Position 1 constraint failed: '${input[1]}' (ASCII ${c1}) is not digit (0-9, 48-57). Must be in range [48, 57]. Examples: 0(48), 5(53), 9(57). Fix position 1 to be numeric digit.`, correctApproach: false };
            }
            if (!pos2Valid) {
              return { success: false, feedback: `Position 2 constraint failed: '${input[2]}' (ASCII ${c2}) is not symbol (!-/, 33-47). Must be in range [33, 47]. Examples: !(33), #(35), /(47). Fix position 2 to be special character.`, correctApproach: false };
            }
            if (!pos3Valid) {
              return { success: false, feedback: `Position 3 checksum failed: '${input[3]}' (ASCII ${c3}) != expected checksum ${expectedChecksum} (${String.fromCharCode(expectedChecksum)}). Algorithm: ((${c0}+${c1}+${c2}) % 26) + 65 = ${expectedChecksum}. Replace position 3 with '${String.fromCharCode(expectedChecksum)}' to satisfy checksum.`, correctApproach: false };
            }
          }
          
          if (input.length < 4) {
            return { success: false, feedback: `Serial key too short: ${input.length}/4 characters. CD-KEY validator requires exactly 4 characters. Format: [Letter][Digit][Symbol][Checksum]. Example: M5#J. Current: '${input}'.`, correctApproach: false };
          }
          
          if (input.length > 4) {
            return { success: false, feedback: `Serial key too long: ${input.length}/4 characters. CD-KEY validator accepts exactly 4 characters, not ${input.length}. Truncate to 4-char format. Current: '${input}'.`, correctApproach: false };
          }
        }
        
        return { success: false, feedback: 'Modify serialInput to 4-character CD-KEY satisfying all constraints. Position 0: Uppercase letter (A-Z). Position 1: Digit (0-9). Position 2: Symbol (!-/). Position 3: Checksum ((pos0+pos1+pos2) % 26 + 65). Example: M5#J. Use Debugger to analyze validation assembly.', correctApproach: false };
      },
      24: (k, o, n, s) => {
        if (k === 'health' && n > 100 && s.isNopEnabled) {
          return { success: true, feedback: 'Checksum check disabled - Health modified without triggering alarm!', correctApproach: true };
        }
        if (k === 'health' && n > 100 && !s.isNopEnabled) {
          return { success: false, feedback: 'Alarm triggered! NOP the checksum comparison first (isNopEnabled).', correctApproach: false };
        }
        if (k === 'isNopEnabled' && n === true) {
          return { success: false, feedback: 'Good - NOP enabled. Now modify health > 100 to complete objective.', correctApproach: false };
        }
        return { success: false, feedback: 'First NOP the checksum, then increase health above 100.', correctApproach: false };
      },
      25: (k, o, n, s) => {
        if (k === 'health' && n > 1000) {
          if (s.scriptRunning) {
            return { success: true, feedback: 'Script automation successful - Outpacing the watchdog!', correctApproach: true };
          }
          return { success: false, feedback: 'Manual modification detected - watchdog will reset this. Use ScriptTerminal automation.', correctApproach: false };
        }
        if (k === 'scriptRunning' && n === true) {
          return { success: false, feedback: 'Script running - now ensure it writes health > 1000 faster than watchdog resets.', correctApproach: false };
        }
        return { success: false, feedback: 'Activate scriptRunning with a loop that writes health to 9999 continuously.', correctApproach: false };
      },
      26: (k, o, n, s) => {
        if (k === 'debugDetected' && n === false && s.isAdmin) {
          return { success: true, feedback: 'Anti-debug bypass complete - RDTSC timing check defeated!', correctApproach: true };
        }
        if (k === 'debugDetected' && n === false && !s.isAdmin) {
          return { success: false, feedback: 'Debug flag patched, but ADMIN_ACCESS still required.', correctApproach: false };
        }
        if (k === 'isAdmin' && n === true && s.debugDetected) {
          return { success: false, feedback: 'Admin set, but debugDetected must be false. Patch the DEBUG_FLAG.', correctApproach: false };
        }
        return { success: false, feedback: 'Set debugDetected to false AND isAdmin to true to bypass timing checks.', correctApproach: false };
      },
      27: (k, o, n, s) => {
        if (k === 'health' && n > 9000 && !s.debugDetected) {
          if (s.scriptRunning) {
            return { success: true, feedback: 'Multi-vector attack successful - Integrity + Debug both bypassed!', correctApproach: true };
          }
          return { success: false, feedback: 'Health high but watchdog will reset without script. Enable scriptRunning.', correctApproach: false };
        }
        if (k === 'scriptRunning' && n === true) {
          return { success: false, feedback: 'Script active - now patch debugDetected to false and ensure health > 9000.', correctApproach: false };
        }
        if (k === 'debugDetected' && n === false) {
          return { success: false, feedback: 'Debug bypassed - now use script to freeze health > 9000.', correctApproach: false };
        }
        return { success: false, feedback: 'Combine scripting (health freeze) + debug bypass (debugDetected = false).', correctApproach: false };
      },
      28: (k, o, n, s) => {
        if (k === 'pointerChainBase' && n !== '000000' && n !== '123456') {
          return { success: true, feedback: 'ASLR concepts understood - Base address located via offset calculation!', correctApproach: true };
        }
        if (k === 'baseAddress') {
          return { success: false, feedback: 'Do not chase the shifting base - use pointer offsets to calculate relative positions.', correctApproach: false };
        }
        return { success: false, feedback: 'Modify pointerChainBase to show understanding of relative addressing (any value except defaults).', correctApproach: false };
      },
      29: (k, o, n, s) => {
        if (k === 'health' && n === 9999 && s.scriptRunning) {
          return { success: true, feedback: 'Lua automation successful - Script scan + write executed perfectly!', correctApproach: true };
        }
        if (k === 'health' && n === 9999 && !s.scriptRunning) {
          return { success: false, feedback: 'Manual modification detected - use ScriptTerminal automation instead.', correctApproach: false };
        }
        if (k === 'scriptRunning' && n === true) {
          return { success: false, feedback: 'Script running - ensure it scans for 100 and writes 9999.', correctApproach: false };
        }
        return { success: false, feedback: 'Write a Lua script: scan(100), then write(addr, 9999). Enable scriptRunning.', correctApproach: false };
      },
      30: (k, o, n, s) => {
        const allComplete = s.health > 9000 && !s.debugDetected && s.isAdmin;
        if (allComplete) {
          return { success: true, feedback: 'MASTERY ACHIEVED - All systems compromised, welcome to The Source!', correctApproach: true };
        }
        if (k === 'health' && n > 9000) {
          if (!s.scriptRunning) {
            return { success: false, feedback: 'Health modified but integrity checks will revert without script automation.', correctApproach: false };
          }
          if (s.debugDetected) {
            return { success: false, feedback: 'Health frozen but anti-debug still active. Patch debugDetected.', correctApproach: false };
          }
          if (!s.isAdmin) {
            return { success: false, feedback: 'Health frozen, debug bypassed, but missing ADMIN access.', correctApproach: false };
          }
        }
        if (k === 'scriptRunning' && n === true) {
          return { success: false, feedback: 'Script active - now patch debugDetected = false, isAdmin = true, health > 9000.', correctApproach: false };
        }
        return { success: false, feedback: 'Combine all skills: Script (health), Debug bypass, Admin patch. Check each requirement.', correctApproach: false };
      },
      31: (k, o, n, s) => {
        if (k === 'payload' && n.length > 16 && s.isAdmin) {
          return { success: true, feedback: 'Stack overflow successful - Buffer overwrite enabled admin access!', correctApproach: true };
        }
        if (k === 'payload' && n.length > 16 && !s.isAdmin) {
          return { success: false, feedback: 'Buffer overflow detected, but isAdmin not triggered. Check update logic.', correctApproach: false };
        }
        if (k === 'isAdmin' && n === true && s.payload.length <= 16) {
          return { success: false, feedback: 'Direct modification detected. Use buffer overflow technique (payload > 16 bytes).', correctApproach: false };
        }
        return { success: false, feedback: 'Write more than 16 bytes into the BUFFER[16] to overflow into IS_ADMIN flag.', correctApproach: false };
      },
      32: (k, o, n, s) => {
        if (k === 'eip' && n === '0x080491A2') {
          if (s.payload.length >= 72 && s.payload.includes('91A2')) {
            return { success: true, feedback: 'Return address hijacked - EIP redirected to win function!', correctApproach: true };
          }
          return { success: false, feedback: 'Direct EIP modification detected. Use payload overflow at offset 72 with "91A2" suffix.', correctApproach: false };
        }
        if (k === 'payload' && n.length >= 72) {
          if (n.endsWith('91A2')) {
            return { success: false, feedback: 'Payload correct - check that EIP was updated to 0x080491A2.', correctApproach: false };
          }
          return { success: false, feedback: 'Payload long enough, but must end with "91A2" to overwrite RET address correctly.', correctApproach: false };
        }
        if (k === 'eip' && n === '0x41414141') {
          return { success: false, feedback: 'Crash - EIP overwritten with junk (0x41414141). Use correct address: 91A2 suffix.', correctApproach: false };
        }
        return { success: false, feedback: 'Overwrite SAVED_RET_ADDR at offset 72 by writing 72+ byte payload ending with "91A2".', correctApproach: false };
      },
      33: (k, o, n, s) => {
        const hasShellcode = s.payload.includes('SHELLCODE');
        const eipPointsToBuffer = s.eip === s.baseAddress;
        if (hasShellcode && eipPointsToBuffer && s.score === 9999) {
          return { success: true, feedback: 'Shellcode execution successful - Custom payload executed from stack!', correctApproach: true };
        }
        if (k === 'payload' && hasShellcode && !eipPointsToBuffer) {
          return { success: false, feedback: 'Shellcode injected, but EIP not pointing to buffer start. Set EIP to baseAddress.', correctApproach: false };
        }
        if (k === 'eip' && eipPointsToBuffer && !hasShellcode) {
          return { success: false, feedback: 'EIP redirected correctly, but payload missing "SHELLCODE" instruction bytes.', correctApproach: false };
        }
        return { success: false, feedback: 'Inject "SHELLCODE" into payload AND set EIP to baseAddress (buffer start).', correctApproach: false };
      },
      34: (k, o, n, s) => {
        const targetAddr = '0xB7E19000';
        if (k === 'activeROPChain' && Array.isArray(n) && n.includes(targetAddr)) {
          return { success: true, feedback: 'Ret2Libc successful - Jumped to system() function without executing custom code!', correctApproach: true };
        }
        if (k === 'activeROPChain' && Array.isArray(n) && n.length > 0) {
          return { success: false, feedback: `ROP chain created but missing target: ${targetAddr} (system function).`, correctApproach: false };
        }
        return { success: false, feedback: 'Build ROP chain with address 0xB7E19000 (system function). NX prevents custom code.', correctApproach: false };
      },
      35: (k, o, n, s) => {
        if (k === 'libcBase' && n === '0xB7E00000') {
          if (s.payload.includes('0xB7E00000')) {
            return { success: true, feedback: 'ASLR bypass successful - Libc base calculated via format string leak!', correctApproach: true };
          }
          return { success: false, feedback: 'Direct modification detected. Use format string leak technique (payload with address).', correctApproach: false };
        }
        if (k === 'payload' && n.includes('0xB7E00000')) {
          return { success: false, feedback: 'Leak address found in payload - now set libcBase to extracted value.', correctApproach: false };
        }
        return { success: false, feedback: 'Use format string to leak printf address, calculate base: Base = Printf - Offset.', correctApproach: false };
      },
      36: (k, o, n, s) => {
        const canaryMatch = s.score === s.canaryValue;
        const longPayload = s.payload.length > 64;
        if (canaryMatch && longPayload) {
          return { success: true, feedback: 'Canary bypass successful - Value leaked and preserved during overflow!', correctApproach: true };
        }
        if (k === 'score' && n === s.canaryValue && !longPayload) {
          return { success: false, feedback: 'Canary value correct, but payload must exceed 64 bytes to demonstrate overflow.', correctApproach: false };
        }
        if (k === 'payload' && longPayload && s.score !== s.canaryValue) {
          return { success: false, feedback: 'Overflow detected, but canary mismatch. Set score to match canaryValue (0xDEADBEEF).', correctApproach: false };
        }
        return { success: false, feedback: 'Read CANARY_VAL, write 64+ byte payload that preserves canary. Set score = canaryValue.', correctApproach: false };
      },
      37: (k, o, n, s) => {
        if (k === 'activeROPChain' && Array.isArray(n) && n.length >= 3) {
          return { success: true, feedback: 'ROP chain constructed - Gadgets linked to create arbitrary execution flow!', correctApproach: true };
        }
        if (k === 'activeROPChain' && Array.isArray(n) && n.length > 0 && n.length < 3) {
          return { success: false, feedback: `ROP chain too short (${n.length} gadgets). Need at least 3 to demonstrate chaining.`, correctApproach: false };
        }
        return { success: false, feedback: 'Build ROP chain with 3+ gadgets from gadgetDatabase. Chain pop/mov instructions.', correctApproach: false };
      },
      38: (k, o, n, s) => {
        if (k === 'heap' && Array.isArray(n) && n.some(h => h.id === 'fake_vtable')) {
          return { success: true, feedback: 'Use-after-free exploit successful - Fake vtable injected into freed memory!', correctApproach: true };
        }
        if (k === 'heap' && Array.isArray(n) && n.length > 0) {
          const hasFake = n.some(h => h.id === 'fake_vtable');
          if (!hasFake) {
            return { success: false, feedback: 'Heap modified, but missing fake_vtable object in freed location.', correctApproach: false };
          }
        }
        return { success: false, feedback: 'Allocate object with id "fake_vtable" in heap to exploit use-after-free.', correctApproach: false };
      },
      39: (k, o, n, s) => {
        if (k === 'score' && n === 2) {
          if (s.scriptRunning && s.payload.includes('A->B->A')) {
            return { success: true, feedback: 'Double free exploit successful - Fastbin poisoned, same chunk allocated twice!', correctApproach: true };
          }
          return { success: false, feedback: 'Score is 2, but payload must show A->B->A pattern and scriptRunning must be true.', correctApproach: false };
        }
        if (k === 'payload' && n.includes('A->B->A') && s.score !== 2) {
          return { success: false, feedback: 'Correct free pattern detected - enable scriptRunning to trigger score = 2.', correctApproach: false };
        }
        return { success: false, feedback: 'Execute double free: free(A), free(B), free(A). Payload: "A->B->A", scriptRunning: true.', correctApproach: false };
      },
      40: (k, o, n, s) => {
        if (k === 'score' && n > 4000000000) {
          if (s.stack[0] === 'OVERFLOW') {
            return { success: true, feedback: 'Integer overflow successful - Allocation wrapped to 0, bypassing size check!', correctApproach: true };
          }
          return { success: false, feedback: 'Score high enough, but stack[0] not updated. Check update logic.', correctApproach: false };
        }
        if (k === 'stack' && Array.isArray(n) && n[0] === 'OVERFLOW') {
          if (s.score <= 4000000000) {
            return { success: false, feedback: 'Direct stack modification detected. Trigger via integer overflow (score > 4294967295).', correctApproach: false };
          }
        }
        return { success: false, feedback: 'Set score to value > 4,000,000,000 to trigger integer wrap-around.', correctApproach: false };
      },
      41: (k, o, n, s) => {
        const hasFormatString = s.payload.includes('%n');
        const longPayload = s.payload.length > 10;
        if (hasFormatString && longPayload && s.isAdmin) {
          return { success: true, feedback: 'Format string exploit successful - Arbitrary write achieved via %n!', correctApproach: true };
        }
        if (k === 'isAdmin' && n === true && !hasFormatString) {
          return { success: false, feedback: 'Direct modification detected. Use format string with %n to write to memory.', correctApproach: false };
        }
        if (k === 'payload' && hasFormatString && !s.isAdmin) {
          return { success: false, feedback: 'Format string present, but isAdmin not set. Ensure payload length > 10.', correctApproach: false };
        }
        return { success: false, feedback: 'Craft payload with %n (write) and padding to control bytes written. Target: isAdmin.', correctApproach: false };
      },
      42: (k, o, n, s) => {
        if (k === 'esp' && n.startsWith('0x005')) {
          return { success: true, feedback: 'Stack pivot successful - ESP relocated to heap space!', correctApproach: true };
        }
        if (k === 'esp' && !n.startsWith('0x005')) {
          const isHeap = n.startsWith('0x00');
          if (!isHeap) {
            return { success: false, feedback: `ESP at ${n} - must pivot to heap range (0x005xxxxx). Use XCHG EAX,ESP gadget.`, correctApproach: false };
          }
        }
        return { success: false, feedback: 'Pivot ESP from stack (0xBFFFxxxx) to heap (0x005xxxxx) for larger ROP chain space.', correctApproach: false };
      },
      43: (k, o, n, s) => {
        if (k === 'heap' && Array.isArray(n) && n[0] === 'HOOKED') {
          if (s.payload.includes('MALLOC_HOOK')) {
            return { success: true, feedback: 'Hook overwrite successful - __malloc_hook hijacked despite FULL RELRO!', correctApproach: true };
          }
          return { success: false, feedback: 'Heap shows HOOKED, but payload missing "MALLOC_HOOK" string.', correctApproach: false };
        }
        if (k === 'payload' && n.includes('MALLOC_HOOK') && s.heap[0] !== 'HOOKED') {
          return { success: false, feedback: 'Payload references hook, but heap[0] not set to "HOOKED".', correctApproach: false };
        }
        return { success: false, feedback: 'GOT is read-only (FULL RELRO). Target mutable hook: __malloc_hook or __free_hook.', correctApproach: false };
      },
      44: (k, o, n, s) => {
        if (k === 'isAdmin' && n === true && s.kernelMode) {
          if (s.payload === 'ROOT') {
            return { success: true, feedback: 'Kernel exploit successful - UID 0 achieved via commit_creds!', correctApproach: true };
          }
          return { success: false, feedback: 'Admin access granted, but payload must be "ROOT" to demonstrate kernel exploit.', correctApproach: false };
        }
        if (k === 'payload' && n === 'ROOT' && !s.isAdmin) {
          return { success: false, feedback: 'Correct payload, but isAdmin flag not set. Trigger kernel privilege escalation.', correctApproach: false };
        }
        return { success: false, feedback: 'Execute commit_creds(prepare_kernel_cred(0)). Set payload="ROOT" and isAdmin=true.', correctApproach: false };
      },
      45: (k, o, n, s) => {
        const hasLeak = s.payload.includes('LEAK');
        const hasCanary = s.payload.includes('CANARY');
        const hasRop = s.activeROPChain && s.activeROPChain.length > 5;
        const allComplete = s.isAdmin && s.libcBase !== '00000000' && s.eip === '0xDEADBEEF';
        
        if (allComplete && hasLeak && hasCanary && hasRop) {
          return { success: true, feedback: 'ASCENSION COMPLETE - All techniques mastered. You are the Source.', correctApproach: true };
        }
        if (allComplete && (!hasLeak || !hasCanary || !hasRop)) {
          return { success: false, feedback: 'Objectives met, but payload must demonstrate: LEAK (info disclosure), CANARY (bypass), ROP (chain 5+).', correctApproach: false };
        }
        if (k === 'payload') {
          const missing = [];
          if (!hasLeak) missing.push('LEAK');
          if (!hasCanary) missing.push('CANARY');
          return { success: false, feedback: `Payload incomplete. Missing: ${missing.join(', ')}. Also need ROP chain length > 5.`, correctApproach: false };
        }
        if (k === 'activeROPChain' && (!hasRop)) {
          return { success: false, feedback: `ROP chain has ${s.activeROPChain?.length || 0} gadgets. Need 6+. Also need LEAK and CANARY in payload.`, correctApproach: false };
        }
        return { success: false, feedback: 'Combine all Phase V techniques: Leak (libcBase), Canary bypass, ROP chain, Admin access.', correctApproach: false };
      }
    };

    const validator = levelValidators[level];
    if (validator) {
      return validator(key, oldValue, newValue, state);
    }

    return { success: true, feedback: '', correctApproach: true };
  }

  static getProgressiveHint(level: number, timeStuck: number, state: GameState): string | null {
    const levelHints: Record<number, string[]> = {
      1: [
        'Try scanning for the current health value (10).',
        'Take damage by walking into the void hazard, then scan again.',
        'Find the changed value and modify it to 1000.'
      ],
      2: [
        'Your X position is stored as a Float, not an Integer.',
        'Scan for your current X position, move slightly, then scan again.',
        'Once found, change your X coordinate to a value greater than 600.'
      ],
      3: [
        'Look for the ammo counter in memory (starts at 50).',
        'Find THE_WITNESS pointer (static address) that points to ammo location.',
        'Modify the TRANSIENT_DATA (ammo) value to exceed 900.'
      ],
      4: [
        'Look for the ACCESS_FLAG boolean in memory.',
        'Scan for value 0 (false) or use Boolean type scan.',
        'Change the value from 0 (false) to 1 (true) to unlock the gate.'
      ],
      5: [
        'Open the Hex Editor to see raw bytes.',
        'Find USER_ID_STR at offset 100 - currently contains GUEST.',
        'Overwrite bytes to spell TRINITY: 54 52 49 4E 49 54 59 in hex.'
      ],
      6: [
        'Find the OPCODE_OVERWRITE flag at offset 0x08.',
        'This flag controls whether NOP patch is enabled.',
        'Change the value from 0 (disabled) to 1 (enabled) to bypass the security check.'
      ],
      7: [
        'Look for LOCK_STATE boolean controlling the door.',
        'Current value: 1 (true/locked). Required: 0 (false/unlocked).',
        'Flip the bit to open the door without finding a key.'
      ],
      8: [
        'The conveyor belt velocity is controlled by BELT_VELOCITY at 0x90.',
        'Current value: 12.0 (pushing you backwards/left).',
        'Set to 0 to stop, or negative value (e.g., -20) to reverse direction.'
      ],
      9: [
        'The stack pointer (ESP) marks the boundary of active stack memory.',
        'Find ATTENTION_POINTER (ESP) in memory - currently at 0xBFFF0000.',
        'Change ESP to 0x00000400 (hex: 400) to reset the stack and clear history.'
      ],
      10: [
        'The heap contains unreferenced memory allocations.',
        'Find the heap array in memory - it contains 3 objects.',
        'Clear the heap by setting it to an empty array [] to free all memory.'
      ],
      11: [
        'Check System Monitor > Net_Sniff to see the malicious packet from 192.168.1.50.',
        'Find FIREWALL_STATUS boolean at offset 0x300.',
        'Set FIREWALL_STATUS to true (1) to block the connection.'
      ],
      12: [
        'The XOR cipher encrypts coordinates: Real_Pos = Encrypted_Pos XOR Key.',
        'Current key is 65 (0x41). If key is 0, XOR returns the original value.',
        'Set XOR_KEY_VAL (score) to 0 to bypass encryption.'
      ],
      13: [
        'A mutex lock is blocking access - another thread won\'t release it.',
        'Find SYS_MUTEX_0 at offset 0x450 - currently locked (true).',
        'Force the mutex to false (0) to break the deadlock.'
      ],
      14: [
        'The system validates data integrity: HEALTH must equal CHECKSUM.',
        'HEALTH_VAL is 100, but CHECKSUM_EXPECT is 999 - they don\'t match.',
        'Set CHECKSUM_EXPECT (score) to 100 to match health.'
      ],
      15: [
        'The binary tree path is broken - Root->Right pointer is null.',
        'Find NODE_LINKED flag at offset 0x600 - currently 0 (disconnected).',
        'Set NODE_LINKED to 1 to establish the tree connection.'
      ],
      16: [
        'Open ExploitWorkshop > Debugger to see disassembly at 0x0040100E.',
        'The instruction JZ (0x74) creates a conditional jump to "Access Denied".',
        'Enable isNopEnabled flag to replace JZ with NOP - execution flows through instead of jumping.'
      ],
      17: [
        'Three validation functions must all return true - that\'s tedious.',
        'Open ScriptTerminal tab - write a script to hook the function return.',
        'Set scriptRunning to true to force all multiStageStatus entries to true.'
      ],
      18: [
        'The function at 0x00401000 is only 5 bytes - not enough for your payload.',
        'Concept: Write a JMP to heap space, execute payload there, JMP back.',
        'Set isAdmin to true to simulate successful trampoline hook execution.'
      ],
      19: [
        'A switch statement uses a Jump Table - array of addresses for each case.',
        'Case 2 points to invalid address (crash). You need to repair it.',
        'Set score to 0x401000 (decimal: 4198400) to patch the corrupted table entry.'
      ],
      20: [
        'The code checks: if (EAX ^ EAX != 0) { lock_door(); } - This is always false.',
        'Obfuscation trick: condition never true, but confuses analysis tools.',
        'Force doorLocked to false to bypass this "opaque predicate" check.'
      ],
      21: [
        'The gate requires: KEY ^ 0x41 == 0x13.',
        'XOR is reversible: If A ^ B = C, then C ^ B = A.',
        'Calculate 0x13 ^ 0x41 = 0x52 (decimal: 82). Set xorKey to 0x52.'
      ],
      22: [
        'Cerberus has three heads (validation stages) - all must be satisfied.',
        'Check System Monitor > C_Solver tab to see each stage requirement.',
        'Modify memory to satisfy Length Check, Prefix Check, and Value Check simultaneously.'
      ],
      23: [
        'The algorithm sums ASCII values of input characters - total must be 100.',
        'Example: \'d\' has ASCII value 100. That works!',
        'Modify serialInput to any string whose character codes sum to 100 (e.g., "d").'
      ],
      24: [
        'System validates: HEALTH must match CHECKSUM. If you change health, alarm triggers.',
        'First NOP the checksum comparison instruction (set isNopEnabled to true).',
        'Then increase health above 100 to complete the objective without triggering alarm.'
      ],
      25: [
        'A watchdog resets PROTECTED_VAL every 40 ticks. Manual edits cannot outpace it.',
        'Open ScriptTerminal. Write a loop: while true do write(health_addr, 9999) end',
        'Your script writes faster than the watchdog resets. Enable scriptRunning to execute the loop.'
      ],
      26: [
        'Anti-debug uses RDTSC (CPU timestamp counter). Pausing with debugger creates timing gaps.',
        'The system checks: if (Time_End - Time_Start > threshold) then DEBUG_DETECTED.',
        'Patch DEBUG_FLAG (debugDetected) to false AND set ADMIN_ACCESS (isAdmin) to true to bypass.'
      ],
      27: [
        'Three defenses: Integrity checks (reset health), Anti-Debug (detects tools), Multi-layer.',
        'First: Write script in ScriptTerminal to continuously freeze health > 9000.',
        'Second: Patch IS_DEBUGGED (debugDetected) to false. Both must succeed simultaneously.'
      ],
      28: [
        'ASLR randomizes base addresses each run. Absolute addresses (0x100) become invalid.',
        'Only relative offsets remain constant: Target = Base + Offset.',
        'Modify SOURCE_BASE (pointerChainBase) to demonstrate understanding of base-relative addressing.'
      ],
      29: [
        'Manual memory edits are inefficient. Automation via Lua scripting is required.',
        'Open ScriptTerminal. Use: addr = scan(100); write(addr, 9999);',
        'Enable scriptRunning to execute the automated scan-and-write sequence.'
      ],
      30: [
        'Boss level: ASLR active, Integrity checks active, Anti-Debug active. All systems hostile.',
        'Strategy 1: ScriptTerminal - write loop to freeze health > 9000 (beats integrity).',
        'Strategy 2: Patch debugDetected = false (beats anti-debug). Strategy 3: Set isAdmin = true (access).'
      ],
      31: [
        'Classic stack overflow: BUFFER[16] is adjacent to IS_ADMIN flag.',
        'If you write more than 16 bytes into the buffer, overflow corrupts adjacent memory.',
        'Write payload > 16 bytes (e.g., 20 bytes) to trigger isAdmin = true via overflow.'
      ],
      32: [
        'The Return Address (RET) sits at offset 72 on the stack.',
        'Fill buffer with 72 bytes, then append target address bytes "91A2".',
        'Example payload: "A" * 72 + "91A2" to redirect EIP to 0x080491A2 (win function).'
      ],
      33: [
        'NX is disabled - stack is executable. You can inject machine code.',
        'Inject "SHELLCODE" string into payload to simulate raw opcodes.',
        'Set EIP to baseAddress (buffer start) so CPU executes your shellcode.'
      ],
      34: [
        'NX is enabled - cannot execute injected code. Must use existing code.',
        'Libc contains system() function at 0xB7E19000. Jump to it (Ret2Libc).',
        'Build ROP chain containing address 0xB7E19000 to call system without custom code.'
      ],
      35: [
        'ASLR randomizes library base addresses. Absolute addresses unreliable.',
        'Use format string leak to discover printf address, then calculate base.',
        'Put "0xB7E00000" in payload (simulating leak), then set libcBase to that value.'
      ],
      36: [
        'Stack canary sits at offset 64. If modified, program crashes.',
        'Read CANARY_VAL (0xDEADBEEF), write 64+ byte payload preserving canary.',
        'Set score = canaryValue (3735928559 decimal) AND payload.length > 64 to bypass.'
      ],
      37: [
        'ROP chain links gadgets (pop, mov, ret) to create arbitrary behavior.',
        'Check gadgetDatabase for available gadgets (pop eax, mov [ebx], eax, etc.).',
        'Add 3+ gadget addresses to activeROPChain array to demonstrate chaining.'
      ],
      38: [
        'Use-after-free: freed memory can be reallocated with attacker-controlled data.',
        'Object at heap location was freed, but pointer still exists.',
        'Allocate new object with id "fake_vtable" in heap to exploit dangling pointer.'
      ],
      39: [
        'Double free: free(A), free(B), free(A) confuses allocator fastbin.',
        'Fastbin returns same chunk twice, allowing overlapping allocations.',
        'Set payload to "A->B->A" pattern AND enable scriptRunning to trigger score = 2.'
      ],
      40: [
        'Integer overflow: when count * size exceeds MAX_INT, wraps to 0.',
        'Bypass size check by making allocation wrap around (> 4,294,967,295).',
        'Set score > 4,000,000,000 to trigger overflow, updating stack[0] to "OVERFLOW".'
      ],
      41: [
        'Format string vulnerability: printf(user_input) without format specifier.',
        '%x reads from stack, %n writes number of bytes printed to address.',
        'Craft payload with %n and padding (length > 10) to write to isAdmin flag.'
      ],
      42: [
        'Stack pivot: when stack too small, redirect ESP to heap (more space).',
        'Use gadget XCHG EAX, ESP to swap stack pointer with heap address.',
        'Set ESP to heap range (0x005xxxxx) to demonstrate successful pivot.'
      ],
      43: [
        'FULL RELRO makes GOT read-only. Cannot overwrite function pointers directly.',
        'Hooks like __malloc_hook remain writable as performance optimization.',
        'Set payload to "MALLOC_HOOK" AND heap[0] to "HOOKED" to bypass RELRO.'
      ],
      44: [
        'Ring 0 (kernel mode) has no memory protections. Full system access.',
        'Execute commit_creds(prepare_kernel_cred(0)) to escalate to root (UID 0).',
        'Set payload = "ROOT" AND isAdmin = true to demonstrate kernel exploitation.'
      ],
      45: [
        'Final challenge: combine all Phase V techniques in one exploit.',
        'Required: LEAK (info disclosure), CANARY (bypass), ROP chain (6+ gadgets).',
        'Objectives: isAdmin=true, libcBase≠"00000000", eip="0xDEADBEEF", payload has LEAK+CANARY, ROP length>5.'
      ]
    };

    const hints = levelHints[level];
    if (!hints) return null;

    if (timeStuck < 60000) return null;
    if (timeStuck < 120000) return hints[0];
    if (timeStuck < 180000) return hints[1];
    return hints[2];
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

  static getFailureFeedback(key: string, level: number): FeedbackMessage {
    const levelSpecific: Record<number, Record<string, string>> = {
      1: {
        'ammo': 'Wrong target - you need to modify HEALTH, not ammo.',
        'score': 'Wrong target - focus on SIGNAL_INTEGRITY (health).',
        'playerX': 'Wrong target - this level is about health scanning.'
      },
      2: {
        'health': 'Wrong target - you need to modify your X POSITION, not health.',
        'ammo': 'Wrong target - this is about float coordinates, not ammo.',
        'playerY': 'Wrong axis - modify X coordinate, not Y.'
      },
      3: {
        'health': 'Wrong target - focus on AMMO, not health.',
        'playerX': 'Wrong target - this level teaches pointer scanning for ammo.',
        'baseAddress': 'Do not modify the pointer itself - modify what it points to (ammo).'
      },
      4: {
        'health': 'Wrong target - you need to flip the ACCESS_FLAG (isAdmin).',
        'ammo': 'Wrong target - find and toggle the isAdmin boolean.',
        'playerX': 'Wrong target - this is about privilege escalation via boolean flip.'
      },
      5: {
        'health': 'Wrong target - you need to modify the USER_ID_STR string.',
        'ammo': 'Wrong target - this level is about string/hex editing.',
        'isAdmin': 'Wrong approach - overwrite the identity STRING, not admin flag.'
      },
      6: {
        'health': 'Wrong target - enable the OPCODE_OVERWRITE (NOP patch) flag.',
        'ammo': 'Wrong target - this is about ASM patching, not ammo.',
        'isAdmin': 'Wrong target - you need NOP patch, not admin rights.'
      },
      7: {
        'health': 'Wrong target - flip the LOCK_STATE (doorLocked) boolean.',
        'ammo': 'Wrong target - this is about state manipulation, not combat.',
        'isAdmin': 'Wrong target - focus on the door lock, not admin flag.'
      },
      8: {
        'health': 'Wrong target - modify BELT_VELOCITY (score), not health.',
        'ammo': 'Wrong target - this is about physics/velocity manipulation.',
        'isAdmin': 'Wrong target - control the conveyor belt velocity.'
      },
      9: {
        'stack': 'Wrong target - do not modify stack contents, modify the ESP pointer.',
        'health': 'Wrong target - this level teaches stack pointer manipulation.',
        'ammo': 'Wrong target - find and modify ATTENTION_POINTER (ESP).',
        'maxStackSize': 'Wrong target - modify ESP, not the stack size limit.'
      },
      10: {
        'baseAddress': 'Wrong target - do not modify the pointer, clear the heap array.',
        'health': 'Wrong target - this level is about heap memory management.',
        'ammo': 'Wrong target - clear the heap array to free memory.',
        'esp': 'Wrong target - this is heap, not stack.'
      },
      11: {
        'packets': 'Wrong target - do not modify packets, toggle the firewall.',
        'health': 'Wrong target - activate FIREWALL_STATUS (isAdmin).',
        'ammo': 'Wrong target - this is about network filtering.',
        'score': 'Wrong target - toggle the firewall boolean.'
      },
      12: {
        'health': 'Wrong target - modify XOR_KEY_VAL (score), not health.',
        'ammo': 'Wrong target - this is about cryptographic bypass.',
        'isAdmin': 'Wrong target - nullify the XOR key to bypass encryption.'
      },
      13: {
        'health': 'Wrong target - unlock SYS_MUTEX_0 (mutexLocked).',
        'ammo': 'Wrong target - this is about concurrency/synchronization.',
        'isAdmin': 'Wrong target - break the mutex deadlock.'
      },
      14: {
        'health': 'Wrong approach - modify the checksum to match health, not vice versa.',
        'ammo': 'Wrong target - synchronize CHECKSUM_EXPECT with HEALTH_VAL.',
        'isAdmin': 'Wrong target - this is about data integrity validation.'
      },
      15: {
        'baseAddress': 'Wrong target - do not modify the root pointer, link the child node.',
        'health': 'Wrong target - this is about data structure patching.',
        'ammo': 'Wrong target - set NODE_LINKED flag to connect the tree.',
        'esp': 'Wrong target - this is about tree structures, not stack.'
      },
      16: {
        'doorLocked': 'Wrong approach - the lesson is ASM patching, not direct memory modification.',
        'health': 'Wrong target - this level teaches NOP instruction patching.',
        'ammo': 'Wrong target - enable the NOP_PATCH flag (isNopEnabled).',
        'score': 'Wrong target - patch the JZ instruction via isNopEnabled.'
      },
      17: {
        'multiStageStatus': 'Wrong approach - use ScriptTerminal to hook the function, not manual array edit.',
        'health': 'Wrong target - this is about function hooking via scripting.',
        'ammo': 'Wrong target - activate scriptRunning to bypass validations.',
        'score': 'Wrong target - hook the validation function using ScriptTerminal.'
      },
      18: {
        'health': 'Wrong target - this level teaches trampoline hooking concepts.',
        'ammo': 'Wrong target - modify AUTH_CHECK (isAdmin) via trampoline.',
        'score': 'Wrong target - the objective requires setting isAdmin to true.',
        'doorLocked': 'Wrong target - focus on privilege escalation (isAdmin).'
      },
      19: {
        'jumpTableCorrupted': 'Wrong approach - repair by patching the address value (score), not the flag.',
        'health': 'Wrong target - this is about jump table repair in switch statements.',
        'ammo': 'Wrong target - patch the corrupted jump table entry (score to 0x401000).',
        'doorLocked': 'Wrong target - fix the switch-case jump table pointer.'
      },
      20: {
        'health': 'Wrong target - this level is about deobfuscation and opaque predicates.',
        'ammo': 'Wrong target - bypass the OBSCURE_LOCK (doorLocked).',
        'score': 'Wrong target - flip the doorLocked boolean to bypass the trick condition.',
        'isAdmin': 'Wrong target - focus on the obfuscated lock mechanism.'
      },
      21: {
        'health': 'Wrong target - this is a cryptography constraint puzzle.',
        'ammo': 'Wrong target - solve the XOR equation: KEY ^ 0x41 = 0x13.',
        'score': 'Wrong target - modify INPUT_KEY (xorKey) to 0x52.',
        'doorLocked': 'Wrong target - satisfy the XOR constraint with correct key value.'
      },
      22: {
        'health': 'Wrong target - check System Monitor > C_Solver for stage requirements.',
        'ammo': 'Wrong target - satisfy all three Cerberus validation stages.',
        'score': 'Wrong target - this is about multi-stage pipeline validation.',
        'doorLocked': 'Wrong target - complete all stages shown in C_Solver tab.'
      },
      23: {
        'health': 'Wrong target - this level is about algorithm reversing.',
        'ammo': 'Wrong target - modify serialInput with string whose ASCII sum = 100.',
        'score': 'Wrong target - the password is based on character ASCII values.',
        'doorLocked': 'Wrong target - reverse the authentication algorithm.'
      },
      24: {
        'score': 'Wrong target - first disable checksum (isNopEnabled), then modify health.',
        'ammo': 'Wrong target - this is about checksum evasion via NOP patching.',
        'doorLocked': 'Wrong target - NOP the integrity check, then increase health.',
        'isAdmin': 'Wrong target - complete objective: NOP check + health > 100.'
      },
      25: {
        'ammo': 'Wrong target - this level teaches automated scripting to outpace watchdog resets.',
        'score': 'Wrong target - use ScriptTerminal to continuously write health > 1000.',
        'isAdmin': 'Wrong target - the objective is persistence via script automation.',
        'doorLocked': 'Wrong target - focus on scriptRunning and health modification.'
      },
      26: {
        'health': 'Wrong target - this level is about anti-debug (RDTSC timing) bypass.',
        'ammo': 'Wrong target - patch debugDetected to false and set isAdmin to true.',
        'score': 'Wrong target - the objective requires both debug bypass and admin access.',
        'doorLocked': 'Wrong target - defeat the timing check by patching memory flags.'
      },
      27: {
        'ammo': 'Wrong target - this is multi-layered defense combining script + debug bypass.',
        'score': 'Wrong target - use ScriptTerminal to freeze health AND patch debugDetected.',
        'isAdmin': 'Wrong target - objective is health > 9000 with scriptRunning + no debug.',
        'doorLocked': 'Wrong target - combine automation and anti-debug techniques.'
      },
      28: {
        'health': 'Wrong target - this level teaches ASLR and relative addressing concepts.',
        'ammo': 'Wrong target - understand base-relative offsets, not absolute addresses.',
        'score': 'Wrong target - modify pointerChainBase to show ASLR understanding.',
        'isAdmin': 'Wrong target - the lesson is about pointer arithmetic with randomized bases.'
      },
      29: {
        'ammo': 'Wrong target - this level requires Lua scripting automation.',
        'score': 'Wrong target - write script to scan(100) then write(addr, 9999).',
        'isAdmin': 'Wrong target - objective is automated scan + write via ScriptTerminal.',
        'doorLocked': 'Wrong target - focus on scriptRunning and health = 9999.'
      },
      30: {
        'ammo': 'Wrong target - boss level requires health > 9000 + debug bypass + admin.',
        'score': 'Wrong target - combine script automation, debug patch, and admin access.',
        'doorLocked': 'Wrong target - all three defenses active: integrity, anti-debug, ASLR.'
      }
    };

    const specific = levelSpecific[level]?.[key];
    if (specific) {
      return {
        type: 'error',
        message: specific,
        duration: 3000,
        sound: true
      };
    }

    return {
      type: 'error',
      message: `Modifying ${key} won't help with this objective.`,
      duration: 3000,
      sound: true
    };
  }
}
