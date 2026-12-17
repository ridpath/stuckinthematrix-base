/**
 * Wave 2 pedagogy content for the 45-level curriculum.
 *
 * This file is the single source of truth for:
 *   - brief:   the short, spoiler-free MissionBriefing card text (description + hint)
 *              and the optional History & Why context panel.
 *   - hints:   the three-step progressive hint ladder, in NisargDaemon's voice.
 *              It never contains a winning literal; it turns the player back to
 *              observation and technique.
 *   - irc:     per-level hint lines for Overfien and Vulgar in their own voices.
 *   - debrief: the post-completion answer key. It is rendered ONLY after the
 *              player has completed the level, and it explains the working and
 *              the invariant (including alternate valid solutions).
 *
 * `validatePedagogy` (src/services/missionCard.ts) checks every pre-completion
 * field against the level's declared spoiler values. The debrief is exempt by
 * design because it is gated behind completion.
 */

export interface DebriefWorkingItem {
  label: string;
  value: string;
  note?: string;
}

export interface LevelDebrief {
  why: string;
  working: DebriefWorkingItem[];
  invariant: string;
  alternates: string[];
}

export interface LevelIrcHints {
  overfien: [string, string];
  vulgar: [string, string];
}

export interface LevelBriefing {
  description: string;
  hint: string;
  context: string;
}

export interface LevelPedagogy {
  brief: LevelBriefing;
  hints: [string, string, string];
  irc: LevelIrcHints;
  debrief: LevelDebrief;
}

export const LEVEL_PEDAGOGY: Record<number, LevelPedagogy> = {
  1: {
    brief: {
      description: `Your projection is failing and the system only trusts a value it has watched change. Use the Memory Scanner to locate your health field SIGNAL_INTEGRITY (health), let the red VOID hazard damage you, then raise the observed value above the stabilization threshold. Warning: the VOID keeps draining 10 health every 0.3 seconds while you stand in it — step out after the first hit. Symbols: SIGNAL_INTEGRITY.`,
      hint: `Numbers are not addresses. Make the value move, scan the difference, and only then rewrite what you observed. Warning: the red VOID keeps draining health while you stand in it — step out after one hit to stop the loss.`,
      context: `Memory scanners in real trainers work by differential filtering: scan a known value, change the game state, scan again for the new value. Only the address that moved survives both passes. This level teaches that observation precedes modification.`,
    },
    hints: [
      `Something in the room is taking integrity from you. Let it touch you once, then step out — it keeps draining while you stand in it — and ask what moved in memory.`,
      `A single scan proves nothing. Scan before the damage, let the hazard hit you once, step out to stop the drain, then narrow by what changed.`,
      `What you find after the change is yours to rewrite. Restore your projection to a value that clears the stabilization objective.`,
    ],
    irc: {
      overfien: [
        `Scan before you take damage, then scan again after. The address that changed is your anchor.`,
        `You cannot patch what you have not seen move. Let the hazard show you which locker is yours.`,
      ],
      vulgar: [
        `Stop guessing addresses. Take the hit, rescan, and look at what actually moved.`,
        `The scanner is a diff tool, not a slot machine. Careful observations beat a hundred blind writes.`,
      ],
    },
    debrief: {
      why: `A memory scanner isolates an address by eliminating candidates: the health value appears in many places at its resting amount, but only the true field tracks the damage. The VOID drains 10 health every 0.3 seconds while you remain inside it (about 3 seconds from a full bar), so step out after the first hit to stop the loss.`,
      working: [
        { label: `Observed start`, value: `HEALTH = 100`, note: `The projection starts at one hundred integrity.` },
        { label: `Change`, value: `VOID hazard deals 10 every 0.3s`, note: `One hit drops HEALTH to 90; do not stay in the VOID — it keeps draining while you stand inside, so step out after the first hit. The level unlocks the write only after this observed loss.` },
        { label: `Isolate`, value: `Exact scan 100 → take damage → Changed scan`, note: `Only the live health field changes with the hazard.` },
        { label: `Stabilise`, value: `HEALTH = 1000`, note: `Setting the observed field to the threshold completes the objective.` },
      ],
      invariant: `The objective accepts any HEALTH at or above 1000, but only after real damage has been observed. The write path hard-gates the edit until damageTakenTotal is above zero.`,
      alternates: [
        `Any value of 1000 or more satisfies the objective once the damage gate is open.`,
        `Step out of the VOID before writing or healing; standing inside it keeps draining 10 health every 0.3 seconds.`,
        `Editing the health field through the Hex Editor also works after the change has been observed.`,
      ],
    },
  },

  2: {
    brief: {
      description: `A firewall blocks the walkway and cannot be jumped or destroyed. The exit portal sits beyond it. Your horizontal position is stored as a float in memory (PHYSICS_X / playerX). Locate it, then rewrite the stored coordinate until it places you past the gate and through the portal. Symbols: PHYSICS_X (float).`,
      hint: `The wall is geometry; the coordinate is just a number. Find the number that holds your horizontal position and rewrite it past the threshold the exit requires.`,
      context: `Teleporting by editing a position value is the simplest form of state manipulation. Because the coordinate is a float, the scanner must search in floating-point mode, not integer mode; the same bits mean a completely different number under the wrong type.`,
    },
    hints: [
      `You are looking at a wall. The level is asking about the number that decides where you stand.`,
      `Your horizontal position is not an integer. Move a little, watch the value change, and scan in the matching numeric type.`,
      `Once you know which field holds your position, the firewall is only a condition in the tick loop. Set the coordinate beyond the exit threshold and keep walking.`,
    ],
    irc: {
      overfien: [
        `The wall is real, the coordinate is data. Change the data that represents your position, not the wall.`,
        `Your X position is a float. Scan it as an integer and you will only ever see noise.`,
      ],
      vulgar: [
        `You are trying to outrun a firewall with arrow keys. The coordinate field is the door.`,
        `Float type. Not integer. Read the type column before you scan.`,
      ],
    },
    debrief: {
      why: `Movement code adds to a position variable and the renderer draws from it; the firewall is checked separately. Overwriting the position variable skips the physical constraint without touching the wall.`,
      working: [
        { label: `Field`, value: `PHYSICS_X (playerX), float, starts near 50`, note: `Stored as an IEEE-754 single, so scans use float mode.` },
        { label: `Locate`, value: `Scan ~50 float → move → Changed scan`, note: `Only the live X coordinate tracks movement.` },
        { label: `Gateway`, value: `firewall at x=400`, note: `The firewall is immovable; the portal opens at X > 700.` },
        { label: `Write`, value: `playerX = 750`, note: `Any value strictly greater than 700 satisfies the objective.` },
      ],
      invariant: `The validator and objective agree on playerX > 700. The firewall sits at x=400; the real exit condition is the portal threshold above 700. Any float value above 700 works.`,
      alternates: [
        `playerX = 701, 750 or 1000 all complete the level.`,
        `Write any value past the firewall, then walk into the portal to trigger the breach.`,
      ],
    },
  },

  3: {
    brief: {
      description: `Your ammunition lives in dynamic memory, so its address moves between runs, but the static pointer THE_WITNESS (baseAddress) always points to it. Find the ammo value, then use the pointer to confirm the location and raise the pointed-to ammo above the exit threshold. Symbols: THE_WITNESS (pointer, static), TRANSIENT_DATA (ammo, int).`,
      hint: `Do not chase the moving address. The static witness knows where it is; follow the pointer and change the value it points to.`,
      context: `A pointer is a memory cell whose content is another address. Follow the static pointer to the dynamic ammunition field. The pointer itself is metadata; editing it breaks the reference instead of changing the ammo.`,
    },
    hints: [
      `The ammo count is not the same thing as its address. One of them changes when the process reloads.`,
      `The green static field is a signpost. Read where it points, then scan the pointed-to value while you fire.`,
      `The witness is not the target. Change the ammunition it points at and raise it past the exit threshold the objective checks.`,
    ],
    irc: {
      overfien: [
        `The pointer is a signpost, not the destination. Read it, then edit the value it points to.`,
        `Ammo moves between runs. THE_WITNESS does not. That is the whole lesson.`,
      ],
      vulgar: [
        `Don't edit the pointer, genius. You will only break the map to the value you want.`,
        `Static pointer, dynamic target. Follow the arrow and patch what it lands on.`,
      ],
    },
    debrief: {
      why: `The pointer is stable because it lives in static memory; the ammo field is dynamic and its location changes per load. Following the pointer is the same pattern real debuggers and exploit developers use to reach runtime objects.`,
      working: [
        { label: `Pointer`, value: `baseAddress (THE_WITNESS) is static and points at the ammo field` },
        { label: `Target`, value: `ammo = TRANSIENT_DATA, starts at 50` },
        { label: `Locate`, value: `Scan 50 → fire once → scan 49`, note: `Firing decrements ammo by one.` },
        { label: `Write`, value: `ammo = 1000`, note: `Any value above 900 satisfies the objective.` },
      ],
      invariant: `The objective is ammo > 900. The pointer field is not part of the win condition; changing it alone only breaks the reference.`,
      alternates: [
        `Any ammo value above 900 completes the level.`,
        `Editing baseAddress draws a warning but cannot satisfy the objective; the validator still expects the pointed-to ammo value to change.`,
      ],
    },
  },

  4: {
    brief: {
      description: `A firewall gate at x=600 stays shut until your privilege flag is set. The gate reads ACCESS_FLAG (isAdmin, boolean) in memory; it is cleared at the start. Flip that flag to the open state, then walk through the gate to the exit portal. Symbols: ACCESS_FLAG (isAdmin, bool).`,
      hint: `The gate asks a yes-or-no question in memory. Find the boolean the level names and answer it in the affirmative.`,
      context: `A single boolean often decides access. Privilege escalation in games and real software frequently reduces to changing a flag from denied to allowed; the Hex Editor shows it as a byte, and the scanner can filter booleans.`,
    },
    hints: [
      `The gate does not check a key. It checks a flag that already exists in memory.`,
      `Booleans are cheap to find: the flag has a clear state before the gate opens and the opposite state after. Scan for the access flag.`,
      `Flip the named flag and the firewall's condition changes on the next tick. Walk through the gap to the portal.`,
    ],
    irc: {
      overfien: [
        `The firewall is reading a boolean. Find the flag, change its state, and the gate stops arguing.`,
        `Access is usually a bit, not a wall. Which symbol in the briefing is a boolean?`,
      ],
      vulgar: [
        `It is a bool. Flip it. Try not to overthink a light switch.`,
        `The gate trusts a byte in memory more than your keyboard skills. Patch the byte.`,
      ],
    },
    debrief: {
      why: `Access checks are often a single flag; the game gate logic tests the flag every frame. Flipping the byte changes the branch without needing the normal unlock path.`,
      working: [
        { label: `Field`, value: `ACCESS_FLAG (isAdmin), bool, offset 0x30` },
        { label: `Start`, value: `isAdmin = false (0x00)` },
        { label: `Write`, value: `isAdmin = true (0x01)` },
        { label: `Exit`, value: `Gate at x=600 opens; walk to X > 700` },
      ],
      invariant: `The objective is isAdmin === true. Any write that lands the boolean in the true state satisfies the gate; the scanner can search booleans or the hex editor can flip the byte.`,
      alternates: [
        `Scanning boolean 0 while locked then writing 1, or flipping the byte directly in the Hex Editor.`,
      ],
    },
  },

  5: {
    brief: {
      description: `The authentication routine reads your identity string from USER_ID_STR, which lives in the inventory array. The stored value is a generic guest name; overwrite the character bytes with the seven-letter codename TRINITY so the first inventory slot names that operator. Symbols: USER_ID_STR (inventory, string).`,
      hint: `Text in memory is just bytes. Find the identity string and rewrite its characters so the first inventory slot names the expected operator.`,
      context: `Strings are arrays of character codes followed by a terminator. A fixed-length overwrite can change an identity without touching authentication logic, which is why input validation and length checks matter.`,
    },
    hints: [
      `The program trusts a name. Ask where that name is stored and how long it is.`,
      `Each character is a byte. In the Hex Editor, select the identity field and look at the character codes under the text.`,
      `Replace the whole string with the codename the briefing describes, then read it back through the Data Inspector.`,
    ],
    irc: {
      overfien: [
        `An identity is a string until someone edits the bytes. Which field holds your name?`,
        `Count the characters first. Then write the expected codename in its place.`,
      ],
      vulgar: [
        `It is ASCII, not magic. Find the name field and type over it.`,
        `Seven characters. A string field. Hex editor. Go.`,
      ],
    },
    debrief: {
      why: `The login check compares the first inventory entry with a hard-coded operator name. Overwriting the string bytes changes the compared value; no password algorithm is involved.`,
      working: [
        { label: `Field`, value: `USER_ID_STR (inventory[0]), string, offset 0x64` },
        { label: `Start`, value: `"GUEST"` },
        { label: `Target`, value: `"TRINITY"` },
        { label: `Bytes`, value: `54 52 49 4E 49 54 59 (T R I N I T Y)` },
      ],
      invariant: `The objective compares inventory[0] with TRINITY exactly. The Hex Editor stores strings in the inventory array's first slot; the value field accepts the plain text directly.`,
      alternates: [
        `Writing the plain text TRINITY in the Hex Editor value field works; the Script Terminal cannot write an array.`,
      ],
    },
  },

  6: {
    brief: {
      description: `A conditional branch guards the security check. The patch state is stored in OPCODE_OVERWRITE (isNopEnabled, boolean) at offset 0x08. Patch the flag so the branch is neutralised and walk to the exit portal. Symbols: OPCODE_OVERWRITE (isNopEnabled, bool).`,
      hint: `A decision in code can be removed by changing a single byte. Find the patch flag that tells the validation routine whether the branch still matters.`,
      context: `Replacing a conditional jump with NOPs (no-operation instructions) is a classic binary patch used by trainers and crackmes. Even when the level models the patch as a boolean, the concept is the same: remove the decision and execution falls through.`,
    },
    hints: [
      `The security check is a fork in the road. You do not have to satisfy it if you can make the fork disappear.`,
      `The level names the patch state as a boolean. Find that field in memory and move it from branch-live to patched.`,
      `Once the patch flag is set, confirm the gate condition has changed and walk out.`,
    ],
    irc: {
      overfien: [
        `The check is a branch. What happens to execution when the branch becomes a NOP?`,
        `Find the patch flag. The level is asking whether the branch is live or neutralised.`,
      ],
      vulgar: [
        `NOP the check. It is a byte, not a boss fight.`,
        `Find the flag called OPCODE_OVERWRITE and flip it. Then walk.`,
      ],
    },
    debrief: {
      why: `A conditional branch skips the failure path when its condition holds; a NOP patch removes the jump entirely so the CPU falls through the guard. The level represents that patch with a boolean state.`,
      working: [
        { label: `Field`, value: `OPCODE_OVERWRITE (isNopEnabled), bool, offset 0x08` },
        { label: `Start`, value: `isNopEnabled = false (branch live)` },
        { label: `Write`, value: `isNopEnabled = true (branch patched)` },
        { label: `Exit`, value: `Walk to X > 700` },
      ],
      invariant: `The objective checks isNopEnabled === true. Any tool that writes the boolean to the set state works; the Exploit Workshop debugger can also flip the patch.`,
      alternates: [
        `Hex Editor boolean byte, Memory Scanner boolean search, or the Exploit Workshop NOP patch action.`,
      ],
    },
  },

  7: {
    brief: {
      description: `A locked door blocks the walkway at x=310. The lock state lives in LOCK_STATE (doorLocked, boolean, offset 0x60) and the door logic checks it every frame. Clear the lock flag so the door believes it is already open, then reach the exit portal. Symbols: LOCK_STATE (doorLocked, bool).`,
      hint: `The key is not in the level. The lock itself is a flag in memory; find it and clear it.`,
      context: `Game logic often checks a state variable rather than an inventory item. Changing the state bypasses the intended key hunt, the same way save editors and speedrunners skip gates by editing flags.`,
    },
    hints: [
      `You are looking for a key in a level that does not need a key. Ask what the door actually checks.`,
      `The lock is a boolean that starts engaged. Find LOCK_STATE and flip it to the unlocked state.`,
      `With the lock cleared, the doorway becomes passable on the next tick. Walk to the portal.`,
    ],
    irc: {
      overfien: [
        `The door checks a state, not your inventory. Change the state it checks.`,
        `A lock is a boolean. Find the boolean the door reads.`,
      ],
      vulgar: [
        `Skip the key hunt. Flip the lock bit and walk through.`,
        `It is doorLocked. Clear it. That is the entire level.`,
      ],
    },
    debrief: {
      why: `The door collision check is gated by doorLocked. Clearing the flag makes the game treat the door as unlocked; no key item exists in the level data.`,
      working: [
        { label: `Field`, value: `LOCK_STATE (doorLocked), bool, offset 0x60` },
        { label: `Start`, value: `doorLocked = true` },
        { label: `Write`, value: `doorLocked = false` },
        { label: `Exit`, value: `Walk through x=310 to X > 700` },
      ],
      invariant: `The objective is doorLocked === false; the lock flag is the only gate. Any write that clears it works.`,
      alternates: [
        `Memory Scanner boolean search for 1 while locked, or Hex Editor byte flip at offset 0x60.`,
      ],
    },
  },

  8: {
    brief: {
      description: `Three memory blocks hold the values 5, 2 and 8 out of order. Read MEM_BLOCK_A, MEM_BLOCK_B and MEM_BLOCK_C (sortValue1–3) and rearrange the three supplied values into strictly ascending order (smallest, then middle, then largest), then reach the exit portal. Symbols: MEM_BLOCK_A, MEM_BLOCK_B, MEM_BLOCK_C (int).`,
      hint: `Do not type a formula. Rearrange the three supplied values 5, 2 and 8 by comparing neighbours until the smallest sits first, the middle second, and the largest last.`,
      context: `Sorting is repeated comparison and exchange. At this level you are the sorting algorithm: inspect the integers, decide which pair needs to trade places, and write the values back into their slots.`,
    },
    hints: [
      `Order is a relationship between neighbours, not a property of any single block. Compare them before touching anything.`,
      `Ascending means each block is no larger than the block after it. Find the smallest and ask where it belongs.`,
      `Change the blocks whose positions violate the ordering. The values that already belong in place do not need to move.`,
    ],
    irc: {
      overfien: [
        `Before you write anything, compare the values. Which block has no smaller value before it?`,
        `Sorting is exchange. Find the pair that is fighting the order and swap them.`,
      ],
      vulgar: [
        `It is a handful of numbers. Put them in order instead of asking for a magic value.`,
        `Ascending order. Smallest first. You learned this before hex.`,
      ],
    },
    debrief: {
      why: `The level's memory holds the three integers in fixed slots. Sorting requires rearranging the slot contents into ascending order; the initial permutation is [5, 2, 8], which needs positions A and B exchanged.`,
      working: [
        { label: `Start`, value: `MEM_BLOCK_A = 5, MEM_BLOCK_B = 2, MEM_BLOCK_C = 8` },
        { label: `Compare`, value: `5 > 2, so the first two slots are out of order` },
        { label: `Write`, value: `MEM_BLOCK_A = 2, MEM_BLOCK_B = 5, MEM_BLOCK_C = 8` },
        { label: `Check`, value: `2 <= 5 <= 8, strictly ascending` },
      ],
      invariant: `The objective checks the exact sorted arrangement [2, 5, 8]. Because the values are distinct, only one final arrangement is ascending; intermediate swaps can happen in either order.`,
      alternates: [
        `Swap A and B first and leave C alone, or overwrite all three slots directly in the sorted order.`,
      ],
    },
  },

  9: {
    brief: {
      description: `The stack pointer ESP (STACK_POINTER, static pointer) sits deep in an unwinding call stack. Move it to the origin boundary the objective describes so the stack is rewound, then reach the exit portal. The Memory Scanner parses pointer input as hexadecimal. Symbols: STACK_POINTER (esp, pointer, static).`,
      hint: `The stack pointer is a boundary marker, not data. Decide what address represents the beginning of memory and put the pointer there.`,
      context: `ESP marks the top of the active stack. Changing it to another valid stack boundary is how stack pivots and return-to-entry tricks work; the value is a pointer, so it is read and written in hexadecimal.`,
    },
    hints: [
      `The stack is a history of calls. The level wants you to erase that history by moving the pointer that remembers it.`,
      `Read the current pointer, then ask what address is the origin of memory. Pointer fields accept hex digits.`,
      `Set STACK_POINTER to the origin boundary the objective names. Format does not matter as long as the parsed value matches.`,
    ],
    irc: {
      overfien: [
        `ESP is a boundary, not a count. Where does the stack begin?`,
        `The pointer is static and typed in hex. What value marks the start of memory here?`,
      ],
      vulgar: [
        `Move the stack pointer to the origin. It is typed in hex, so do not paste decimal garbage.`,
        `The stack remembers calls. You are rewinding it. Set ESP to the entry boundary.`,
      ],
    },
    debrief: {
      why: `The level models a stack pointer that can be rewritten directly. Moving ESP to the bottom-of-memory boundary discards the call history; parsing accepts hex strings with or without 0x and the numeric form.`,
      working: [
        { label: `Field`, value: `STACK_POINTER (esp), static pointer, offset 0x100` },
        { label: `Start`, value: `ESP = 0xBFFF0000` },
        { label: `Target`, value: `0x00000400 (1024 decimal)` },
        { label: `Write`, value: `0x400, 400, 0x00000400, or numeric 1024` },
      ],
      invariant: `The objective parses esp as hexadecimal when it is a string and compares with 1024. Bare 400, 0x400 and the numeric value all satisfy it; the string "1024" is interpreted as hex 0x1024 and fails.`,
      alternates: [
        `Any hex spelling of 0x400 (0x400, 400, 0x00000400) or the number 1024.`,
      ],
    },
  },

  10: {
    brief: {
      description: `Unreferenced allocations remain in the heap array (HEAP_ALLOCATIONS / heap). The program never frees them. Empty the heap table so every leaked block is released, then reach the exit portal. Symbols: HEAP_ALLOCATIONS (heap, array).`,
      hint: `The heap is a list of things nobody owns. You are the garbage collector here: find the allocation table and empty it.`,
      context: `In manual memory management every allocation needs a matching free, or the process leaks memory. The level turns the heap into an editable array; making the allocation table empty is the simulation of freeing every block.`,
    },
    hints: [
      `Nothing is referencing these blocks anymore, yet they still occupy the table. What does an empty heap look like?`,
      `The heap field is an array, not a number. Count its entries before and after your edit.`,
      `Use a tool that can replace an array with an empty one; the count in the Hex Editor is a reliable check.`,
    ],
    irc: {
      overfien: [
        `You are the garbage collector. What is the state of a heap with zero allocations?`,
        `The heap field is an array. You cannot free blocks one byte at a time; empty the table.`,
      ],
      vulgar: [
        `The heap leaks. Empty the array. This is not subtle.`,
        `Set the heap to an empty array and stop overcomplicating it.`,
      ],
    },
    debrief: {
      why: `Each entry in the heap array represents an orphaned allocation. Emptying the array removes every entry at once, which is the level's model of freeing all leaked blocks.`,
      working: [
        { label: `Field`, value: `HEAP_ALLOCATIONS (heap), array, offset 0x200` },
        { label: `Start`, value: `3 allocations (64, 128 and 256 bytes)` },
        { label: `Write`, value: `heap = []` },
        { label: `Result`, value: `heap.length === 0` },
      ],
      invariant: `The objective is heap.length === 0. Any literal the Hex Editor parses to an empty array works: [] or 0.`,
      alternates: [
        `Enter [] or 0 in the Hex Editor array field to set heap to an empty array.`,
      ],
    },
  },

  11: {
    brief: {
      description: `A command-and-control server keeps a TCP session alive because the firewall permits it. The filter decision is stored in FIREWALL_STATUS (isAdmin, boolean, offset 0x300). Flip that permission bit so packets from the server are dropped, then reach the exit portal. Symbols: FIREWALL_STATUS (isAdmin, bool), packets.`,
      hint: `Packets are traffic, not the rule. Find the filter bit that decides whether the traffic is allowed and close the gate.`,
      context: `A firewall rule is state: the packet list is traffic, while the filter flag decides whether that traffic is accepted. Blocking the connection by changing the rule, not the stream, is the lesson.`,
    },
    hints: [
      `You can watch the malicious packet in the System Monitor, but packets are only symptoms. What chooses whether they pass?`,
      `The firewall status is a boolean. It starts in the allowing state; the level name for the field is FIREWALL_STATUS.`,
      `Flip the firewall status to the blocking state. The next tick drops the traffic and opens the path.`,
    ],
    irc: {
      overfien: [
        `The packet stream is a symptom. Find the rule that lets it through.`,
        `FIREWALL_STATUS decides accept or drop. Which state means closed?`,
      ],
      vulgar: [
        `Do not delete the packets. Fix the rule that passes them.`,
        `Flip FIREWALL_STATUS and the uplink dies. Packets are not the target.`,
      ],
    },
    debrief: {
      why: `The level models the firewall as a permission boolean; packets flow while it is false and are dropped when it is set. Changing the filter is the real network-control move; editing packets only hides traffic.`,
      working: [
        { label: `Field`, value: `FIREWALL_STATUS (isAdmin), bool, offset 0x300` },
        { label: `Start`, value: `isAdmin = false, traffic permitted` },
        { label: `Write`, value: `isAdmin = true, firewall active` },
        { label: `Result`, value: `Malicious packet dropped and the link is severed` },
      ],
      invariant: `The objective is isAdmin === true. System Monitor > Net_Sniff can also block the malicious packet directly, which sets the same flag.`,
      alternates: [
        `Memory Scanner boolean write, Hex Editor byte flip at 0x300, or the System Monitor block-packet control.`,
      ],
    },
  },

  12: {
    brief: {
      description: `Exit coordinates are stored encrypted as ciphertext XOR key. The key lives in XOR_KEY, a byte field. Remove the key's effect so the ciphertext decrypts to its own plaintext, then reach the exit portal. Symbols: XOR_KEY (byte).`,
      hint: `XOR has an identity element that is not a secret. Ask what key value makes the ciphertext pass through the transformation unchanged.`,
      context: `XOR is its own inverse: C xor K xor K = C. XOR with the identity byte returns the input unchanged. Nullifying the key collapses the transformation, which is why key management, not the algebra, is the hard part.`,
    },
    hints: [
      `Encryption is a transformation. The level does not ask you to break it; it asks you to make the transformation do nothing.`,
      `Look at the key byte. What value has no effect when XORed with a byte?`,
      `Nullify XOR_KEY. Once the key is the identity value, the ciphertext reads as plaintext each frame.`,
    ],
    irc: {
      overfien: [
        `A xor K gives plaintext. What value can K hold so A remains A?`,
        `The key is a byte. Find the value that makes XOR the identity function.`,
      ],
      vulgar: [
        `XOR with nothing does nothing. Set the key to that nothing.`,
        `You do not need to decrypt it. Kill the key and let the math collapse.`,
      ],
    },
    debrief: {
      why: `The level models decryption as ciphertext XOR key. XOR with zero returns the input unchanged, so setting the key to zero makes ciphertext equal plaintext.`,
      working: [
        { label: `Field`, value: `XOR_KEY (score), byte, offset 0x400` },
        { label: `Start`, value: `score = 65 (0x41)` },
        { label: `Identity`, value: `A xor 0 = A` },
        { label: `Write`, value: `score = 0 (0x00)` },
      ],
      invariant: `The objective is score === 0. Any write to XOR_KEY that results in byte value 0 satisfies it; editing playerX does not change the key.`,
      alternates: [
        `Hex Editor byte 00 at offset 0x400, or Memory Scanner score 0.`,
      ],
    },
  },

  13: {
    brief: {
      description: `A non-responsive thread holds SYS_MUTEX_0 (mutexLocked, boolean, offset 0x450) and never releases it. You have memory access even though you do not own the lock. Clear the mutex flag so the scheduler grants your thread access, then reach the exit portal. Symbols: SYS_MUTEX_0 (mutexLocked, bool).`,
      hint: `Waiting will not free a lock whose holder is stuck. The mutex is only a flag in memory; find it and release it yourself.`,
      context: `Mutexes are meant to protect shared state, but if the holder never releases the lock the wait is permanent. Editing the flag outside the synchronization protocol models a race or a debugger-forced release.`,
    },
    hints: [
      `The deadlock is not a physical barrier. Ask what the scheduler reads before granting access.`,
      `The mutex is a boolean that starts locked. Find SYS_MUTEX_0 in memory.`,
      `Clear the mutex flag. The waiting thread only needs the value to read as available.`,
    ],
    irc: {
      overfien: [
        `A mutex is a boolean the scheduler trusts. If the holder never returns, who else can change it?`,
        `The thread is stuck waiting on a value. Find the mutex field and change what it reads.`,
      ],
      vulgar: [
        `The lock holder is in an infinite loop. Stop waiting for a ghost and flip the bit.`,
        `It is mutexLocked. Clear it and the scheduler stops blocking you.`,
      ],
    },
    debrief: {
      why: `The level models a deadlocked mutex as a boolean held true by a stuck thread. Because the scheduler only reads the flag, clearing it from outside the lock protocol breaks the deadlock.`,
      working: [
        { label: `Field`, value: `SYS_MUTEX_0 (mutexLocked), bool, offset 0x450` },
        { label: `Start`, value: `mutexLocked = true` },
        { label: `Write`, value: `mutexLocked = false` },
        { label: `Result`, value: `Scheduler grants the waiting thread and opens the path` },
      ],
      invariant: `The objective is mutexLocked === false; the validator rejects re-locking and accepts any write that clears the flag.`,
      alternates: [
        `Memory Scanner boolean edit, Hex Editor byte flip at 0x450, or a script write to mutexLocked.`,
      ],
    },
  },

  14: {
    brief: {
      description: `A guardian recomputes four linked values every frame: HEALTH_VAL (health), INTEGRITY_HASH (score), VALIDATION_SUM (sortValue1) and GUARDIAN_KEY (sortValue2). The checks depend on one another and HEALTH_VAL is fixed. Work out the relationships from the level's symbols and forge a consistent chain, then reach the exit portal. Symbols: HEALTH_VAL, INTEGRITY_HASH, VALIDATION_SUM, GUARDIAN_KEY (int).`,
      hint: `Four values, linked. Read the mask in the integrity relation, then build the chain from the base health value outward.`,
      context: `Integrity systems compare derived checksums against values recomputed each frame. Forging a valid set means solving the same arithmetic the warden uses; changing a field without the rest breaks a later check.`,
    },
    hints: [
      `Each checksum is computed from HEALTH_VAL. Start by deciding which value is the input and which are outputs.`,
      `The hash is a bitwise transform of HEALTH_VAL with the level's mask; the sum combines HEALTH_VAL and the hash; the key scales HEALTH_VAL.`,
      `Leave HEALTH_VAL at its accepted starting amount and calculate the other values in order, then write them.`,
    ],
    irc: {
      overfien: [
        `Read the formulas as a chain. What is the hash derived from, and what is derived from the hash?`,
        `Do the arithmetic in order. A wrong intermediate value breaks the whole signature.`,
      ],
      vulgar: [
        `It is arithmetic, not riddles. Hash, sum, key. Calculate them from the health value.`,
        `The warden recomputes every frame. You need all four values to agree, not just the field you changed.`,
      ],
    },
    debrief: {
      why: `The guardian derives the hash from HEALTH_VAL with XOR, the sum from HEALTH_VAL plus the hash, and the key from HEALTH_VAL times three. All conditions are checked together.`,
      working: [
        { label: `HEALTH_VAL (health)`, value: `100`, note: `Fixed by the objective; changing it fails the health check.` },
        { label: `INTEGRITY_HASH (score)`, value: `100 xor 0x5A = 62`, note: `0x5A is 90.` },
        { label: `VALIDATION_SUM (sortValue1)`, value: `100 + 62 = 162` },
        { label: `GUARDIAN_KEY (sortValue2)`, value: `100 x 3 = 300` },
      ],
      invariant: `The objective hard-codes HEALTH_VAL = 100 and derives the other values from it. There is a single consistent chain; partial progress shows which stage is missing.`,
      alternates: [
        `Values can be written in any order as long as all four end consistent; the validator guides stage by stage.`,
      ],
    },
  },

  15: {
    brief: {
      description: `The navigation graph has three broken edges. Reconnect PATH_NODE_1 (sortValue1), PATH_NODE_2 (sortValue2) and PATH_NODE_3 (sortValue3) to the waypoint IDs in route order: START, WAYPOINT_A, WAYPOINT_B, EXIT_PORTAL. Reconstruct the chain from the graph's IDs and reach the exit portal. Symbols: PATH_NODE_1, PATH_NODE_2, PATH_NODE_3 (int).`,
      hint: `Three edges, one route. Read the order of nodes in the briefing and reconstruct the chain with the IDs the graph expects.`,
      context: `Navigation meshes are graphs: nodes carry identifiers and edges reference node IDs. A partial chain is rejected atomically by the validator, so every edge must point to the correct next node.`,
    },
    hints: [
      `The graph is broken because edges are empty. Start from the route order: spawn, first checkpoint, second checkpoint, portal.`,
      `Waypoint IDs are not random; they follow the route order and a simple scaling pattern. Derive them instead of guessing.`,
      `One destination is wider than a byte can hold, so choose a tool that writes full integers and fill all three edges.`,
    ],
    irc: {
      overfien: [
        `Nodes have IDs. The route order tells you which ID belongs to which edge.`,
        `Look at the pattern in the waypoint numbering before you invent numbers.`,
      ],
      vulgar: [
        `Three pointers to fill in route order. The IDs are tidy, not random. Think.`,
        `Do not write a byte for a value that needs a full integer. Use the right field width.`,
      ],
    },
    debrief: {
      why: `Each PATH_NODE field must hold the identifier of the next waypoint. The level defines WAYPOINT_A, WAYPOINT_B and EXIT_PORTAL at ascending hundreds, matching the route START -> A -> B -> EXIT.`,
      working: [
        { label: `PATH_NODE_1 (sortValue1)`, value: `100`, note: `WAYPOINT_A` },
        { label: `PATH_NODE_2 (sortValue2)`, value: `200`, note: `WAYPOINT_B` },
        { label: `PATH_NODE_3 (sortValue3)`, value: `300`, note: `EXIT_PORTAL` },
      ],
      invariant: `The objective compares the three fields with 100, 200 and 300 exactly. All three must be valid simultaneously; the last value exceeds one byte, so use an int-capable tool.`,
      alternates: [
        `Writing the fields in any order with the Scanner or Hex Editor completes the chain once all three match.`,
      ],
    },
  },

  16: {
    brief: {
      description: `Three conditional jumps guard the validation routine: OPCODE_1 (health), OPCODE_2 (ammo) and OPCODE_3 (score), holding jump opcodes. Replace every jump opcode with the single-byte no-operation opcode so execution falls through the checks, then reach the exit portal. Symbols: OPCODE_1, OPCODE_2, OPCODE_3 (int).`,
      hint: `Read the disassembly to see which jumps guard the check, then replace their opcodes with the opcode that does nothing.`,
      context: `x86 conditional and unconditional jumps alter control flow. A NOP instruction does nothing and advances the instruction pointer, so overwriting a branch with NOP lets execution fall through the validation logic.`,
    },
    hints: [
      `Three jumps, three decisions. Open the debugger and read what each jump does to control flow.`,
      `A no-operation instruction is a single byte. Look up its opcode; every jump slot needs the same replacement.`,
      `The fields are integers. Check whether your tool expects decimal or hexadecimal before you type the opcode.`,
    ],
    irc: {
      overfien: [
        `Look up the NOP opcode. Then ask how many bytes a jump instruction is.`,
        `You want the CPU to do nothing at each branch. What byte means no operation?`,
      ],
      vulgar: [
        `Patch the jumps to NOP. All three. Watch the number base.`,
        `JZ, JNZ, JMP. They all need the same do-nothing byte. Look it up.`,
      ],
    },
    debrief: {
      why: `Each guarded jump sends execution to the access-denied handler. Replacing the jump opcode with 0x90 (NOP) removes the branch so the CPU falls through the checks.`,
      working: [
        { label: `OPCODE_1 (health)`, value: `0x90 (144 decimal)`, note: `was 0x74, JZ` },
        { label: `OPCODE_2 (ammo)`, value: `0x90 (144 decimal)`, note: `was 0x75, JNZ` },
        { label: `OPCODE_3 (score)`, value: `0x90 (144 decimal)`, note: `was 0xEB, JMP` },
      ],
      invariant: `The objective requires all three fields to equal 144 (0x90). The Hex Editor accepts 0x90 or 144 for int fields depending on how it is typed.`,
      alternates: [
        `Typing 0x90 or 144 in the Hex Editor value field; the parser accepts both hex-prefixed and decimal integers.`,
      ],
    },
  },

  17: {
    brief: {
      description: `Three validation functions must be intercepted. The function table on the canvas maps CheckLicense() to 0x1000, VerifyHardware() to 0x2000 and ValidateCloud() to 0x3000. For each hook, write its target address from the table, set the payload to 1 (TRUE) so the stage enables itself, then reach the exit portal. Symbols: HOOK_TARGET_1, HOOK_PAYLOAD_1, HOOK_TARGET_2, HOOK_PAYLOAD_2, HOOK_TARGET_3, HOOK_PAYLOAD_3.`,
      hint: `Use the function table on the canvas. Write each function's target address, give it return value 1, and complete every hook pair.`,
      context: `Function hooking redirects calls from a target routine to attacker-controlled code that returns a chosen value. The level checks each hook's target, payload and enable flag as a matched set.`,
    },
    hints: [
      `Three checks must be fooled. Each hook has a destination, a value it returns, and a switch that lets it live.`,
      `The function table on the canvas lists each function's address. Payloads are the value a passing check returns.`,
      `A hook activates only when both halves of its pair are set. Complete each pair and watch the stage light come on.`,
    ],
    irc: {
      overfien: [
        `A hook needs somewhere to go and something to return. Which is missing on yours?`,
        `Read the function table on the canvas: CheckLicense is 0x1000, VerifyHardware 0x2000, ValidateCloud 0x3000.`,
      ],
      vulgar: [
        `Set the target, set the return value, enable the hook. Every pair. Do not skip the switch.`,
        `The payload is the value a passing check returns. And mind that health is also a payload field here.`,
      ],
    },
    debrief: {
      why: `Each hook intercepts a validator and returns a passing value. The level marks a stage enabled only when both its target address and payload are correct, so each pair is independent.`,
      working: [
        { label: `Hook 1`, value: `TARGET 0x1000 (4096), PAYLOAD 1, ENABLED true` },
        { label: `Hook 2`, value: `TARGET 0x2000 (8192), PAYLOAD 1, ENABLED true` },
        { label: `Hook 3`, value: `TARGET 0x3000 (12288), PAYLOAD 1, ENABLED true` },
        { label: `Fields`, value: `targets = sortValue1–3, payloads = health/ammo/score, enables = multiStageStatus[0..2]` },
      ],
      invariant: `The objective checks the six values plus all three multiStageStatus entries. The enable flags are derived by the level update once each target/payload pair is right.`,
      alternates: [
        `Pairs can be completed in any order. Writing HEALTH = 0 is rejected because health doubles as a payload and zero triggers game over.`,
      ],
    },
  },

  18: {
    brief: {
      description: `The target function is too small for a payload, so build a trampoline from the table on the canvas: allocate the code cave at HEAP_ALLOC (sortValue1) 0x5000 (20480), set HEAP_SIZE (sortValue2) to 64, and set the three x86 opcodes: PAYLOAD_INJECT (health) 0xC3 (RET), DETOUR_JMP (ammo) 0xE9 (near JMP) and RETURN_JMP (score) 0xEB (short JMP). Then reach the exit portal. Symbols: HEAP_ALLOC, HEAP_SIZE, PAYLOAD_INJECT, DETOUR_JMP, RETURN_JMP.`,
      hint: `Plan the trampoline from the table on the canvas: where the cave lives (0x5000), how big it is (64 bytes), and the three instruction bytes for RET, near JMP and short JMP.`,
      context: `A code cave is unused space in an executable's address space. A trampoline writes a jump from the original function into the cave, runs the payload, then jumps back to the original flow.`,
    },
    hints: [
      `The original function cannot hold the payload. Ask what pieces a detour needs: storage, entry jump, exit jump.`,
      `The canvas trampoline table gives the cave address (0x5000), size (64) and the three opcode bytes: RET 0xC3, near JMP 0xE9, short JMP 0xEB.`,
      `The opcodes are a return, a near jump and a short jump. Set the five fields; the validator checks the final values, not the order you write them.`,
    ],
    irc: {
      overfien: [
        `A trampoline has three opcodes: go there, do the work, come back. Name each x86 byte.`,
        `Read the trampoline table on the canvas for the cave address, size and opcode bytes.`,
      ],
      vulgar: [
        `Look up RET, near JMP and short JMP. Write the three opcode bytes.`,
        `You cannot fit a payload in that function. Set the cave address, its size and the opcodes.`,
      ],
    },
    debrief: {
      why: `The trampoline redirects execution into an allocated cave and returns afterwards. The level verifies the cave address, cave size and the x86 opcodes that make up the detour.`,
      working: [
        { label: `HEAP_ALLOC (sortValue1)`, value: `0x5000 (20480)`, note: `code cave base address` },
        { label: `HEAP_SIZE (sortValue2)`, value: `64 (0x40)`, note: `space reserved for payload` },
        { label: `PAYLOAD_INJECT (health)`, value: `0xC3 (195)`, note: `RET opcode` },
        { label: `DETOUR_JMP (ammo)`, value: `0xE9 (233)`, note: `near JMP from the target function` },
        { label: `RETURN_JMP (score)`, value: `0xEB (235)`, note: `short JMP back to the original flow` },
      ],
      invariant: `The objective requires all five fields exactly. Int fields take decimal values; hex-prefixed input is accepted by the Hex Editor parser.`,
      alternates: [
        `Stages can be written in any order; the validator checks the five field values and does not track write order.`,
      ],
    },
  },

  19: {
    brief: {
      description: `A switch statement compiles to a jump table whose four entries all point at a crash address. Disassembly (.text) lists four valid handlers on a 0x100-byte stride: Lobby 0x401000, Parking 0x401100, Office 0x401200, Roof 0x401300; the canvas maps each CASE to its floor. Fill CASE_0_HANDLER (health), CASE_1_HANDLER (ammo), CASE_2_HANDLER (score) and CASE_3_HANDLER (sortValue1) with those handler addresses. Then reach the exit portal. Symbols: CASE_0_HANDLER, CASE_1_HANDLER, CASE_2_HANDLER, CASE_3_HANDLER (int).`,
      hint: `Every slot points at the crash handler. Match each CASE to its floor using the table on the canvas, then write that floor's handler address from the disassembly excerpt.`,
      context: `Compilers turn dense switch statements into an array of code addresses indexed by the case value. Corrupting the table hijacks dispatch; restoring it requires reading the real handler addresses from the disassembly.`,
    },
    hints: [
      `The table is an array of addresses, not counters. What does the disassembly say each case should jump to?`,
      `The handlers share a code region and an even stride. Read the first address and the distance between neighbours.`,
      `Fill every slot in case order. Int fields may want decimal, so convert the hex addresses before writing.`,
    ],
    irc: {
      overfien: [
        `Open the disassembly and read the case handlers. They are evenly spaced.`,
        `A jump table is just an array of addresses. What belongs in each slot?`,
      ],
      vulgar: [
        `All four entries point to the crash address. Fix them from the disassembly, in order.`,
        `Equal spacing between handlers. Use it.`,
      ],
    },
    debrief: {
      why: `The switch dispatches through a table of four handler addresses. Restoring the real addresses lets the indirect jump resolve to each floor's handler instead of the crash address.`,
      working: [
        { label: `CASE_0_HANDLER (health)`, value: `0x401000 (4198400)` },
        { label: `CASE_1_HANDLER (ammo)`, value: `0x401100 (4198656)` },
        { label: `CASE_2_HANDLER (score)`, value: `0x401200 (4198912)` },
        { label: `CASE_3_HANDLER (sortValue1)`, value: `0x401300 (4199168)` },
      ],
      invariant: `The objective assigns each handler to its specific field; the handlers are 0x100 bytes apart. The mapping is fixed, not permutable.`,
      alternates: [
        `Write the fields in any order; decimal or 0x-hex input both parse to the same integers in the Hex Editor.`,
      ],
    },
  },

  20: {
    brief: {
      description: `Four anti-analysis checks guard the level: two opaque predicates (OPAQUE_XOR_PASS / health, OPAQUE_IDENTITY_PASS / ammo), a debugger check (DEBUGGER_PRESENT / score) and a timing check (TIMING_DELTA / sortValue1). Make each check report nothing suspicious; the timing window is bounded and rejects an unset value. Then reach the exit portal. Symbols: OPAQUE_XOR_PASS, OPAQUE_IDENTITY_PASS, DEBUGGER_PRESENT, TIMING_DELTA.`,
      hint: `Decide which checks are always fixed, which watches for a debugger, and which measures time. Give each check the state that says all is well.`,
      context: `Opaque predicates are conditions whose outcome is fixed by algebra, such as x xor x always being the same byte. Anti-debug checks read flags or timing, and patching their results lets analysis proceed unnoticed.`,
    },
    hints: [
      `Some of these conditions can never be true, or never matter. Which layers are fake and which actually read the environment?`,
      `For each field, ask what value makes the check report that nothing suspicious is present. A timing check has an upper limit, and it rejects an unset value.`,
      `Flip the predicate outcomes, hide the debugger flag, and choose a small positive timing delta under the threshold.`,
    ],
    irc: {
      overfien: [
        `Two predicates are mathematically fixed. What result makes each look benign?`,
        `The debugger flag should read clear. The timing delta should look fast but not absent.`,
      ],
      vulgar: [
        `A timing check that sees nothing gets suspicious. Pick a small positive number.`,
        `Hide the debugger, satisfy the predicates, stay under the timing limit.`,
      ],
    },
    debrief: {
      why: `Opaque predicates are defeated by making their stored result agree with the benign branch; the debugger flag is cleared and the timing delta is brought into a believable positive range below the threshold.`,
      working: [
        { label: `OPAQUE_XOR_PASS (health)`, value: `1` },
        { label: `OPAQUE_IDENTITY_PASS (ammo)`, value: `1` },
        { label: `DEBUGGER_PRESENT (score)`, value: `0` },
        { label: `TIMING_DELTA (sortValue1)`, value: `100, or any value in 1..1000` },
      ],
      invariant: `The objective accepts any positive TIMING_DELTA of 1000 or less. Zero is rejected because an unset/zero timing delta is not a believable measurement.`,
      alternates: [
        `TIMING_DELTA can be any integer from 1 to 1000, not only 100.`,
      ],
    },
  },

  21: {
    brief: {
      description: `Four encrypted bytes each satisfy a known-plaintext constraint: KEY_BYTE_0–3 (health, ammo, score, sortValue1) XOR a per-byte constant equals a target byte shown in the disassembly. Recover the four key bytes from their constraints, then reach the exit portal. Symbols: KEY_BYTE_0, KEY_BYTE_1, KEY_BYTE_2, KEY_BYTE_3 (byte).`,
      hint: `XOR undoes itself. For each byte you have the plaintext and the mask; solve for the key, convert to the number base your tool expects, and write the bytes in order.`,
      context: `Known-plaintext attacks recover a key when both the ciphertext and its plaintext are known, because XOR is reversible: key = plaintext xor constant. Each byte here is an independent mini-puzzle.`,
    },
    hints: [
      `Each byte has its own constraint of the form key XOR constant equals target. Which of the three do you already know?`,
      `XOR is reversible: if A xor B gives C, then C xor B gives A. Apply that to each byte separately.`,
      `Solve all four with a programmer calculator, write them in byte order, and mind whether the field takes decimal or hex.`,
    ],
    irc: {
      overfien: [
        `XOR reverses itself. You have the mask and the target; isolate the key byte.`,
        `Do them byte by byte. Four independent equations, no shortcut needed.`,
      ],
      vulgar: [
        `A xor B = C means C xor B = A. Use a calculator and stop suffering.`,
        `Four bytes. Convert hex to decimal before typing if the field is an int.`,
      ],
    },
    debrief: {
      why: `Each key byte is recovered by XORing the target byte with the per-byte constant; the byte fields are independent.`,
      working: [
        { label: `KEY_BYTE_0 (health)`, value: `0x52 (82)`, note: `0x13 xor 0x41` },
        { label: `KEY_BYTE_1 (ammo)`, value: `0x4B (75)`, note: `0x64 xor 0x2F` },
        { label: `KEY_BYTE_2 (score)`, value: `0x7E (126)`, note: `0x67 xor 0x19` },
        { label: `KEY_BYTE_3 (sortValue1)`, value: `0xAC (172)`, note: `0x76 xor 0xDA` },
      ],
      invariant: `The objective requires each byte field to hold its derived key byte. The constraints are independent and each has a unique solution.`,
      alternates: [
        `Writing any of the correct bytes first is fine; the level tracks progress byte by byte.`,
      ],
    },
  },

  22: {
    brief: {
      description: `Three license validators run in sequence and each leaves a pass/fail flag. The current flag states are shown in System Monitor; you may forge the result flags instead of a serial. Make every validator report pass, then reach the exit portal.`,
      hint: `You do not have to build a license key. Find the three result flags the validators write and make each report success.`,
      context: `Multi-stage validation usually leaves intermediate booleans behind. If an attacker can write those flags directly, the expensive key-generation constraints never need to be satisfied.`,
    },
    hints: [
      `The key is not the target. The target is the verdict each validator writes down.`,
      `All three flags start failing. Locate them by the symbol names in the briefing.`,
      `Set the result flags to the passing state. All three must agree before the license opens.`,
    ],
    irc: {
      overfien: [
        `Do you need a key at all? Look at what the validators leave behind.`,
        `Three flags, each starts failing. What state does a pass write?`,
      ],
      vulgar: [
        `Forge the verdicts, not the key. It is three flags.`,
        `Set LENGTH_VALID, PREFIX_VALID, CHECKSUM_VALID to passing. Done.`,
      ],
    },
    debrief: {
      why: `The license check is a pipeline of three stages, each storing its outcome in a boolean-like integer. Writing the passing outcome to each flag skips the key algorithm entirely.`,
      working: [
        { label: `LENGTH_VALID (sortValue1)`, value: `1` },
        { label: `PREFIX_VALID (sortValue2)`, value: `1` },
        { label: `CHECKSUM_VALID (sortValue3)`, value: `1` },
      ],
      invariant: `The objective checks all three flags equal 1; the level does not inspect serialInput. Any order of writes works.`,
      alternates: [
        `Forge the three flags directly in the Scanner or Hex Editor.`,
      ],
    },
  },

  23: {
    brief: {
      description: `A serial validator checks four positions and stores each result as a pass/fail flag. The positional rules and current flag states are shown in System Monitor; the checksum character is computed from the first three classes. Forge the four verdict flags so every position check reports pass, then reach the exit portal.`,
      hint: `Inspect the four per-position validation flags. Forge each verdict to pass; the level does not read a serial string.`,
      context: `Keygenme challenges test whether you can reverse a serial algorithm. Each character-class constraint leaves a pass flag; a real keygen must also satisfy the checksum character, which is derived from the first three.`,
    },
    hints: [
      `Look at what the validator stores after each position check. Does the objective ask for the serial, or the verdicts?`,
      `Three checks are plain integer flags; the fourth is a hex-parsed field.`,
      `If you forge flags, remember the fourth flag is parsed as hexadecimal, so write 1 rather than decimal 10.`,
    ],
    irc: {
      overfien: [
        `Do the flags have to come from a real serial? Read the objective again.`,
        `The fourth flag is parsed as hex, not decimal.`,
      ],
      vulgar: [
        `You can spend an hour keygenning or set four flags. Your call.`,
        `Four flags; the last is hex-typed. Write 1, not decimal 10.`,
      ],
    },
    debrief: {
      why: `The validator records four pass flags: uppercase letter at position 0, digit at 1, symbol at 2, and a checksum letter at 3 computed as ((p0+p1+p2) % 26) + 65. The objective checks the flags, not the serial text.`,
      working: [
        { label: `POS0_VALID (sortValue1)`, value: `1`, note: `position 0 must be A-Z (ASCII 65-90)` },
        { label: `POS1_VALID (sortValue2)`, value: `1`, note: `position 1 must be 0-9 (ASCII 48-57)` },
        { label: `POS2_VALID (sortValue3)`, value: `1`, note: `position 2 must be a symbol (ASCII 33-47)` },
        { label: `POS3_CKSUM (esp)`, value: `1`, note: `stored in hex; write 1` },
        { label: `Example key`, value: `M5#J`, note: `(77+53+35) % 26 + 65 = 74 = J` },
      ],
      invariant: `The objective requires the four flags to equal 1; esp is parsed as hexadecimal, so write 1 and never decimal 10. There are many valid serials; the flags are what complete the level.`,
      alternates: [
        `Forge the four flags directly; the objective checks the flags, not serial text.`,
      ],
    },
  },

  24: {
    brief: {
      description: `Four region checksums guard the process: code, data, stack guard and import table. Changing HEALTH_VAL while any region fails raises INTEGRITY_VIOLATION; when all regions verify, the alarm clears. Make all four regions verify, keep the alarm clear, and raise HEALTH_VAL, then reach the exit portal.`,
      hint: `Quiet the four region checks, keep INTEGRITY_VIOLATION clear, then raise HEALTH_VAL above 100. The validator judges the final state, not the order of writes.`,
      context: `Runtime integrity monitors hash code, data, stack guard and import table repeatedly. A tamper raises an alarm whenever a protected region fails validation; passing all checks keeps the monitor quiet while memory changes.`,
    },
    hints: [
      `Each region has its own verification result. All four must read as verified before the guardian trusts anything.`,
      `The alarm is raised when HEALTH_VAL moves while a region check is failing, and cleared when every region verifies.`,
      `Confirm all four region checks read verified and INTEGRITY_VIOLATION is clear, then change HEALTH_VAL above its starting amount.`,
    ],
    irc: {
      overfien: [
        `What clears INTEGRITY_VIOLATION? Read the update logic behind the alarm.`,
        `The alarm depends on the region checks; make all four verify and keep the alarm clear.`,
      ],
      vulgar: [
        `Touch HEALTH_VAL early and you will eat the alarm. Verify all four regions first.`,
        `Four CRC flags, the last stored as hex. Then raise health and keep the violation clear.`,
      ],
    },
    debrief: {
      why: `The level recomputes alarm state whenever memory changes: any health change with a failing CRC sets INTEGRITY_VIOLATION to 999; once all four region checks pass, the update clears the alarm and keeps it clear.`,
      working: [
        { label: `CODE_SECTION_CRC (sortValue1)`, value: `1` },
        { label: `DATA_SECTION_CRC (sortValue2)`, value: `1` },
        { label: `STACK_GUARD_CRC (sortValue3)`, value: `1` },
        { label: `IMPORT_TABLE_CRC (esp)`, value: `1`, note: `parsed as hex` },
        { label: `INTEGRITY_VIOLATION (score)`, value: `0` },
        { label: `HEALTH_VAL (health)`, value: `101 or any value above 100` },
      ],
      invariant: `The objective requires all four region checks equal 1, score equal 0 and health > 100. The update sets the alarm if health changes while a region fails, and clears it once all four regions pass; the final state is order-independent.`,
      alternates: [
        `HEALTH_VAL can be any integer greater than 100, not just 101. All four flags must be set simultaneously; writes can happen in any order.`,
      ],
    },
  },

  25: {
    brief: {
      description: `A short buffer is followed on the stack by a canary, saved EBP and the return address. Use the fuzzer and stack layout to discover the overflow behaviour: corrupt the canary flag (CANARY_INTACT / sortValue1), hijack the return address flag (RET_ADDR_CORRUPTED / sortValue2), record an OVERFLOW_OFFSET (sortValue3) that reaches the return slot past saved EBP, and prove EIP control with the controlled 0x41/0x42/0x43/0x44 marker the fuzzer reports in EIP_VALUE (esp, read as hex). Then reach the exit portal. Symbols: CANARY_INTACT, RET_ADDR_CORRUPTED, OVERFLOW_OFFSET, EIP_VALUE.`,
      hint: `Map the stack first: buffer, canary, saved EBP, return address. The distance you write decides which of those you reach, and the marker proves what you overwrote.`,
      context: `A stack overflow writes beyond a fixed buffer into adjacent stack frame data. The fuzzer discovers crash offsets and the layout panel tells you what sits after the buffer; the goal is to show control of the saved return address.`,
    },
    hints: [
      `The canvas and the layout panel agree on the order of the stack frame. Ask how many bytes each region occupies.`,
      `Where does the write pass the canary, where does it pass saved EBP, and where does the return address live?`,
      `Reach the return address and set EIP_VALUE to a controlled marker the fuzzer reports. The field is parsed as hexadecimal.`,
    ],
    irc: {
      overfien: [
        `Draw the stack frame: buffer, canary, saved EBP, return address. How far is the return address from the start?`,
        `The offset you write decides what you corrupt. Count the bytes.`,
      ],
      vulgar: [
        `If you stop at the canary you never reach the return address. Count again.`,
        `EIP is read as hex. Type the marker as hex digits, not decimal.`,
      ],
    },
    debrief: {
      why: `Writing past the 16-byte buffer overwrites the canary, then saved EBP, then the return address. The fuzzer proves control by setting EIP to a controlled marker such as 0x41414141 ('AAAA').`,
      working: [
        { label: `Stack layout`, value: `Buffer[16] @ +0, Canary[4] @ +16, EBP[4] @ +20, RET[4] @ +24` },
        { label: `CANARY_INTACT (sortValue1)`, value: `0`, note: `canary overwritten` },
        { label: `RET_ADDR_CORRUPTED (sortValue2)`, value: `1`, note: `return address hijacked` },
        { label: `OVERFLOW_OFFSET (sortValue3)`, value: `24, or any value >= 24` },
        { label: `EIP_VALUE (esp)`, value: `41414141 hex (0x41414141)`, note: `controlled marker reported by the fuzzer` },
      ],
      invariant: `The objective accepts any OVERFLOW_OFFSET >= 24 once the canary and return-address flags match, and any of the fuzzer's controlled 4-byte markers in EIP_VALUE (for example 41414141, 42424242, 43434343 or 44444144). Enter EIP in the hex/value box; the marker is repeated bytes, not a cyclic pattern.`,
      alternates: [
        `OVERFLOW_OFFSET values of 24 or higher satisfy the objective (16-byte buffer + 4-byte canary + 4-byte saved EBP). The Fuzzer's APPLY action writes the discovered offset and EIP marker for you; the overflow flags then derive.`,
      ],
    },
  },

  26: {
    brief: {
      description: `An anti-debug check measures elapsed CPU cycles in CPU_CYCLES (sortValue1) against THRESHOLD_VALUE (sortValue2). If the delta is too large the check re-arms DEBUG_DETECTED (debugDetected) and revokes access. Bring the delta into a believable positive range below both THRESHOLD_VALUE and the fixed 1,000-cycle objective cap, clear the debug flag, and set ADMIN_ACCESS (isAdmin). Then reach the exit portal. Symbols: CPU_CYCLES, THRESHOLD_VALUE, DEBUG_DETECTED, ADMIN_ACCESS.`,
      hint: `The timing check expects a small positive number, not an absent value, below both the threshold and the 1,000-cycle cap. Make the delta believable and clear the detection flag.`,
      context: `RDTSC reads the CPU timestamp counter; debuggers pause execution and create large deltas. Anti-debug code flags those pauses, so a stealthy patch must make the timing look normal before clearing the flag.`,
    },
    hints: [
      `The check compares two fields. What range of values makes execution look normal?`,
      `The delta must be positive, below THRESHOLD_VALUE and below the 1,000-cycle objective cap. Clearing the detection flag while the delta is too large lets the check re-arm it.`,
      `Choose a small positive cycle count, then clear the debugger flag. The admin flag derives once both hold.`,
    ],
    irc: {
      overfien: [
        `RDTSC measures time. What cycle count looks like normal execution?`,
        `A small positive cycle count below 1,000 and below the threshold passes; clear the flag too.`,
      ],
      vulgar: [
        `A timing delta of nothing looks fake. Pick a small positive number under the limit.`,
        `Keep the cycle count in range and the debug flag clear, or the check re-arms it.`,
      ],
    },
    debrief: {
      why: `The update compares CPU_CYCLES against the threshold; a value at or above the threshold re-arms DEBUG_DETECTED and clears isAdmin. Below the threshold with the flag clear, admin access is granted.`,
      working: [
        { label: `CPU_CYCLES (sortValue1)`, value: `100, or any integer 1..999` },
        { label: `THRESHOLD_VALUE (sortValue2)`, value: `1000 (leave unchanged)` },
        { label: `DEBUG_DETECTED (debugDetected)`, value: `false` },
        { label: `ADMIN_ACCESS (isAdmin)`, value: `true (derived by the update)` },
      ],
      invariant: `The objective accepts any CPU_CYCLES from 1 to 999 that is also below THRESHOLD_VALUE, with debugDetected false and isAdmin true. Zero is rejected as unset.`,
      alternates: [
        `Any CPU_CYCLES value 1..999 works, not only 100. Keep THRESHOLD_VALUE at its default 1000.`,
      ],
    },
  },

  27: {
    brief: {
      description: `Five defensive layers protect the process: INTEGRITY_WATCHDOG (sortValue1), ANTI_DEBUG_MONITOR (debugDetected), OBFUSCATION_LEVEL (sortValue2), HEARTBEAT_VALIDATOR (sortValue3) and BALANCE (health). The watchdog reverts BALANCE while active and the anti-debug monitor resets the heartbeat while it detects a debugger. Switch off both guards, clear the obfuscation layer, sign the heartbeat, and raise BALANCE above the threshold, then reach the exit portal. Symbols: INTEGRITY_WATCHDOG, ANTI_DEBUG_MONITOR, OBFUSCATION_LEVEL, HEARTBEAT_VALIDATOR, BALANCE.`,
      hint: `When a value keeps snapping back, something is resetting it. Disable the layers that guard each field before you write the fields they protect.`,
      context: `Defense in depth layers independent protections so a single defeat is not enough. Here the watchdog reverts BALANCE and the anti-debug monitor revokes the heartbeat; the obfuscation field is independent and only the two guards interact with the fields they protect.`,
    },
    hints: [
      `Watch which values revert on the next tick. Each reverting value has a guard behind it.`,
      `The watchdog protects BALANCE; the anti-debug monitor protects the heartbeat; the obfuscation layer is a value of its own.`,
      `Turn off the two guards, clear the obfuscation layer, write the heartbeat above its passing mark, and raise BALANCE above its threshold; the final state is what matters.`,
    ],
    irc: {
      overfien: [
        `If a value keeps snapping back, something is rewriting it. Which field controls that writer?`,
        `Disable the watchdog before you expect BALANCE to stay changed.`,
      ],
      vulgar: [
        `Stop fighting the reverts. Kill the watchdog and the anti-debug monitor first.`,
        `Obfuscation down, guards off, heartbeat signed, balance raised.`,
      ],
    },
    debrief: {
      why: `The update reverts BALANCE to 100 while the watchdog is active and resets HEARTBEAT_VALIDATOR to 0 while the anti-debug monitor sees a debugger. Once both guards are off, the heartbeat holds and BALANCE can stay above the threshold.`,
      working: [
        { label: `INTEGRITY_WATCHDOG (sortValue1)`, value: `0`, note: `disables the BALANCE reset` },
        { label: `ANTI_DEBUG_MONITOR (debugDetected)`, value: `false`, note: `stops resetting the heartbeat` },
        { label: `OBFUSCATION_LEVEL (sortValue2)`, value: `0` },
        { label: `HEARTBEAT_VALIDATOR (sortValue3)`, value: `1` },
        { label: `BALANCE (health)`, value: `10000, or any value > 9000` },
      ],
      invariant: `The objective requires watchdog 0, debugDetected false, obfuscation 0, heartbeat 1 and health > 9000. The guards revert protected fields while active, so both must end off; obfuscation is independent and any health value above 9000 completes it.`,
      alternates: [
        `BALANCE can be any integer greater than 9000, not only 10000 or 9001. Disable order is flexible as long as both guards end off and the final fields hold.`,
      ],
    },
  },

  28: {
    brief: {
      description: `Address Space Layout Randomization moves the module base every run, but the offset from that base to a target never changes. Leak MODULE_BASE (pointerChainBase) as hex and supply STATIC_OFFSET (sortValue1); the level derives TARGET_ADDRESS (health) = base + offset and clears ASLR_BYPASSED (isAdmin). Both parts must be realistic so the sum lands inside the module image. Then reach the exit portal. Symbols: MODULE_BASE, STATIC_OFFSET, TARGET_ADDRESS, ASLR_BYPASSED.`,
      hint: `ASLR moves the whole module; it does not move distances inside it. Supply a real-looking base and a positive offset and let the level add them.`,
      context: `ASLR randomizes where a module loads, but code and data offsets inside the module are fixed at link time. Defeating ASLR requires leaking a runtime address, then computing targets as base plus static offset.`,
    },
    hints: [
      `What changes between runs and what stays fixed? The level only wants the two inputs to the sum.`,
      `The base is a pointer field typed in hex; the offset is an integer between the extremes of the module image.`,
      `Choose a base and offset whose sum lands inside the module range. TARGET_ADDRESS and the bypass flag follow automatically.`,
    ],
    irc: {
      overfien: [
        `ASLR changes the base, not the distance. What two numbers produce a valid target?`,
        `Module base is hex. Static offset is decimal. Pick values that add up inside the image.`,
      ],
      vulgar: [
        `Do not write the target directly. Write base and offset and let the level do the addition.`,
        `A placeholder base is not a leak. Use a realistic module address and a small offset.`,
      ],
    },
    debrief: {
      why: `The update parses MODULE_BASE as hex, adds STATIC_OFFSET, and only accepts sums inside the module image 0x400001..0x7FFFFF. It then derives TARGET_ADDRESS and sets isAdmin.`,
      working: [
        { label: `MODULE_BASE (pointerChainBase)`, value: `400000 hex (0x400000)` },
        { label: `STATIC_OFFSET (sortValue1)`, value: `4096 (0x1000), any 1..65535` },
        { label: `TARGET_ADDRESS (health)`, value: `0x400000 + 0x1000 = 0x401000 (4198400)` },
        { label: `ASLR_BYPASSED (isAdmin)`, value: `true (derived)` },
      ],
      invariant: `The objective requires pointerChainBase not 000000/123456, offset 1..65535, health in (0x400000, 0x800000), and isAdmin true. Many base plus offset pairs work as long as the sum is strictly inside the module image.`,
      alternates: [
        `Example: base 400000 with offset 4096 gives 4198400. Any realistic hex base with a positive offset whose sum is between 0x400001 and 0x7FFFFF also completes the level.`,
      ],
    },
  },

  29: {
    brief: {
      description: `The level wants evidence of a scan-and-patch pipeline: SCAN_PATTERN (sortValue1), MATCH_COUNT (sortValue2), PATCH_SEQUENCE (sortValue3), and WATCHDOG_BYPASSED (debugDetected, whose flag reads set while the watchdog runs). The pattern is a well-known debug constant you met when learning canaries; the counts have minimum thresholds; AUTOMATION_COMPLETE (isAdmin) is derived. Clear the watchdog flag and satisfy the pipeline, then reach the exit portal. Symbols: SCAN_PATTERN, MATCH_COUNT, PATCH_SEQUENCE, WATCHDOG_BYPASSED, AUTOMATION_COMPLETE.`,
      hint: `Automate the workflow instead of clicking. A signature scan, a match count and a patch count are the pipeline's evidence, and the watchdog flag must read clear to bypass it.`,
      context: `Real exploitation pipelines turn a one-off exploit into a repeatable script: scan for signatures, record matches, batch-patch targets, and disable the watchdog. The level accepts counts at or above its thresholds.`,
    },
    hints: [
      `Doing this by hand is slow. The level wants the shape of an automated pipeline: a signature, hits, patches and a watchdog.`,
      `The signature is the familiar debug constant from earlier acts. Counts only need to reach their minimum thresholds.`,
      `Disable the watchdog flag by clearing it, then let the pipeline counts and signature derive the completion flag.`,
    ],
    irc: {
      overfien: [
        `A script scans for a signature, counts hits, patches in batches, and handles the watchdog. What constant have you seen all game?`,
        `The counts are thresholds, not exact totals. Meet the minimums and clear the watchdog.`,
      ],
      vulgar: [
        `Writing each match by hand is not automation. Script it, and remember the watchdog flag reads backwards.`,
        `Pattern scan, enough hits, enough patches. Clear the watchdog and let the flag derive.`,
      ],
    },
    debrief: {
      why: `The update sets AUTOMATION_COMPLETE only when the signature matches, the match and patch counts reach their thresholds, and the watchdog flag is cleared. The debugDetected flag is inverted: set means the watchdog is still running.`,
      working: [
        { label: `SCAN_PATTERN (sortValue1)`, value: `0xDEADBEEF (3735928559 decimal)` },
        { label: `MATCH_COUNT (sortValue2)`, value: `5 or more` },
        { label: `PATCH_SEQUENCE (sortValue3)`, value: `10 or more` },
        { label: `WATCHDOG_BYPASSED (debugDetected)`, value: `false (cleared)` },
        { label: `AUTOMATION_COMPLETE (isAdmin)`, value: `true (derived)` },
      ],
      invariant: `The objective accepts MATCH_COUNT >= 5 and PATCH_SEQUENCE >= 10; any values at or above those thresholds work. SCAN_PATTERN is a single exact constant.`,
      alternates: [
        `MATCH_COUNT 5 or more and PATCH_SEQUENCE 10 or more are all valid; write them with the Hex Editor or Scanner.`,
      ],
    },
  },

  30: {
    brief: {
      description: `Seven defenses guard the final node: MODULE_BASE (pointerChainBase), CPU_CYCLES (sortValue1), INTEGRITY_WATCHDOG (sortValue2), SCRIPT_ITERATIONS (sortValue3), PAYLOAD_VALUE (health), DEBUG_DETECTED (debugDetected) and ADMIN_ACCESS (isAdmin). Resolve ASLR with a real base, make the timing plausible and positive, switch off the watchdog, run the script enough times, raise the payload above the watchdog threshold, clear the debug flag, and set admin access. Then reach the exit portal. Symbols: MODULE_BASE, CPU_CYCLES, INTEGRITY_WATCHDOG, SCRIPT_ITERATIONS, PAYLOAD_VALUE, DEBUG_DETECTED, ADMIN_ACCESS.`,
      hint: `Several defenses fight each other. Switch off the watchdog before raising PAYLOAD_VALUE, then resolve the remaining fields so the final state holds.`,
      context: `The final node of Act II combines ASLR, timing, watchdog, scripted writes, privilege and anti-debug checks. Active defenses can revert fields on update (the watchdog restores PAYLOAD_VALUE), so the final state must satisfy them together.`,
    },
    hints: [
      `Seven conditions, several of which interfere. Which defenses revert your other fields while they remain active?`,
      `The watchdog reverts payload changes and the timing check treats an unset value as a failure. The script count and payload need only pass their thresholds.`,
      `Resolve the module base, set a small positive cycle count, disable the watchdog, run the script, raise the payload, clear the debug flag, and set admin access.`,
    ],
    irc: {
      overfien: [
        `Which checks undo other checks? Solve the reverting layers before the fields they guard.`,
        `Resolve ASLR with a real hex base, keep the cycle count positive and under the limit, then script the rest.`,
      ],
      vulgar: [
        `Watchdog off first, then timing fixed, payload up, debug clear, admin set. Payload edits revert while the watchdog is on.`,
        `Seven fields, but the thresholds are forgiving. Admin is revoked while the debug flag is set and the timing check fails.`,
      ],
    },
    debrief: {
      why: `The update reverts PAYLOAD_VALUE while the watchdog is on, revokes admin if the debug flag is set with a failing timing check and the watchdog is off, and otherwise lets the fields persist. All seven conditions are checked together.`,
      working: [
        { label: `MODULE_BASE (pointerChainBase)`, value: `400000 hex, any non-placeholder base` },
        { label: `CPU_CYCLES (sortValue1)`, value: `100, any integer 1..999` },
        { label: `INTEGRITY_WATCHDOG (sortValue2)`, value: `0` },
        { label: `SCRIPT_ITERATIONS (sortValue3)`, value: `5 or more` },
        { label: `PAYLOAD_VALUE (health)`, value: `10000, any value > 9000` },
        { label: `DEBUG_DETECTED (debugDetected)`, value: `false` },
        { label: `ADMIN_ACCESS (isAdmin)`, value: `true` },
      ],
      invariant: `The objective accepts any realistic hex module base, CPU_CYCLES 1..999, SCRIPT_ITERATIONS >= 5, and PAYLOAD_VALUE > 9000; the fixed values are watchdog 0, debug false and admin true.`,
      alternates: [
        `CPU_CYCLES 1..999, SCRIPT_ITERATIONS 5 or more, PAYLOAD_VALUE > 9000. Disable the watchdog before raising PAYLOAD_VALUE: an active watchdog reverts payload edits, and an active debug flag with a failing timing check revokes admin while the watchdog is off.`,
      ],
    },
  },

  31: {
    brief: {
      description: `A stack frame is laid out as a buffer, a canary, saved EBP and a return address. Fill the fields: BUFFER_SIZE (sortValue1), OVERFLOW_LENGTH (sortValue2) to the return address, CANARY_VALUE (sortValue3) written to match the canary the guard checks, SAVED_EBP (health) preserved unchanged, RETURN_ADDR (pointerChainBase) set to the win function's address, and let CANARY_CORRUPTED (debugDetected) and EXPLOIT_SUCCESS (isAdmin) follow. Read the disassembly and layout for the sizes and addresses. Then reach the exit portal. Symbols: BUFFER_SIZE, OVERFLOW_LENGTH, CANARY_VALUE, SAVED_EBP, RETURN_ADDR, CANARY_CORRUPTED, EXPLOIT_SUCCESS.`,
      hint: `Count from the start of the buffer: buffer, canary, saved EBP, return address. Write CANARY_VALUE from the Fuzzer's canary leak, leave SAVED_EBP as it started, and redirect only the return address.`,
      context: `Stack canaries sit between local buffers and saved control data; the function validates the canary on return. A precise overflow writes back the canary value the guard checks, keeps saved EBP unchanged, and overwrites only the saved return address.`,
    },
    hints: [
      `Three protected things sit after the buffer: the canary, saved EBP and return address. What order are they in?`,
      `The overflow length reaches the return address. Write the leaked canary value into CANARY_VALUE (it starts at zero) and keep SAVED_EBP as it started.`,
      `Read the disassembly for the win function's address and the layout for the buffer size. Write CANARY_VALUE from the Fuzzer's canary leak; keep SAVED_EBP exactly as it started.`,
    ],
    irc: {
      overfien: [
        `Count buffer, canary, EBP, return address. Which of those can you change without tripping the guard?`,
        `Write the leaked canary value back unchanged and keep EBP as it started. Only the return address is yours to redirect.`,
      ],
      vulgar: [
        `The canary is a canary. Do not smash it. Write it back intact and jump to win.`,
        `Sizes from the layout, address from the disassembly. Do not guess either.`,
      ],
    },
    debrief: {
      why: `The canary must match the secret value on function return; the overflow writes the correct total length, writes the leaked canary value back, keeps saved EBP unchanged and replaces the return address with the win function.`,
      working: [
        { label: `BUFFER_SIZE (sortValue1)`, value: `16` },
        { label: `OVERFLOW_LENGTH (sortValue2)`, value: `28`, note: `16 buffer + 4 canary + 4 EBP + 4 return address` },
        { label: `CANARY_VALUE (sortValue3)`, value: `0xDEADBEEF (3735928559)` },
        { label: `SAVED_EBP (health)`, value: `0xBFFFDC00 (3221216256)` },
        { label: `RETURN_ADDR (pointerChainBase)`, value: `08049666 (or 8049666)` },
        { label: `Derived`, value: `CANARY_CORRUPTED false, EXPLOIT_SUCCESS true` },
      ],
      invariant: `Every field has one required value. The return address comparator lowercases and accepts the 7- or 8-digit hex spelling. SAVED_EBP must stay at its starting value; CANARY_VALUE must be written with the leaked canary value the guard checks, and RETURN_ADDR set to the win function. Wrong canary values set debugDetected true and re-arm the guard.`,
      alternates: [
        `RETURN_ADDR accepts 08049666 or 8049666. The rest are exact; writing fields in any order can still recover as long as the final state is consistent.`,
      ],
    },
  },

  32: {
    brief: {
      description: `There is no canary in this frame. The buffer is followed directly by saved EBP and the return address. Fill BUFFER_SIZE (sortValue1), PAYLOAD_LENGTH (sortValue2) to exactly the return-address offset given by the layout, and RETURN_ADDR (eip) with the win function address from the disassembly; let OVERFLOW_VALID (debugDetected) and EXPLOIT_SUCCESS (isAdmin) derive. Then reach the exit portal. Symbols: BUFFER_SIZE, PAYLOAD_LENGTH, RETURN_ADDR, OVERFLOW_VALID, EXPLOIT_SUCCESS.`,
      hint: `No canary here. The return address is the first control target after the buffer and saved EBP; set the payload length to the exact offset of the return address and point it at the win function.`,
      context: `Without a canary, overflowing the buffer reaches saved EBP and then the saved return address. When the function returns, the CPU pops the overwritten address into EIP and jumps wherever it points.`,
    },
    hints: [
      `There is no canary in this frame. What sits between the end of the buffer and the return address?`,
      `The payload length must equal the return-address offset exactly; a short payload stops before it and the guard re-arms, while an oversized value is not accepted.`,
      `Find the win function's address in the disassembly and write it into RETURN_ADDR. Read the buffer size from the layout.`,
    ],
    irc: {
      overfien: [
        `No canary means the return address is next. How many bytes until the saved return address?`,
        `A payload shorter than the return-address offset never arrives. Find the offset first.`,
      ],
      vulgar: [
        `No canary. Buffer, EBP, return address. Point the return at win().`,
        `A short payload is just noise. Count to the return slot and write the win address.`,
      ],
    },
    debrief: {
      why: `The buffer holds 72 bytes, saved EBP occupies 4, so the saved return address begins at offset 76. A 76-byte payload reaching it and writing the win function's address hijacks EIP on return.`,
      working: [
        { label: `BUFFER_SIZE (sortValue1)`, value: `72` },
        { label: `PAYLOAD_LENGTH (sortValue2)`, value: `76`, note: `72 buffer + 4 saved EBP` },
        { label: `RETURN_ADDR (eip)`, value: `080491A2 (or 80491A2)`, note: `win function` },
        { label: `Derived`, value: `OVERFLOW_VALID false, EXPLOIT_SUCCESS true` },
      ],
      invariant: `The lengths are exact (72 and 76); the return address comparator accepts 080491a2 or 80491a2 in any case. A shorter payload sets debugDetected true and clears admin.`,
      alternates: [
        `RETURN_ADDR can be written as 080491a2 or 80491a2 (case-insensitive). Sizes are fixed by the stack layout.`,
      ],
    },
  },

  33: {
    brief: {
      description: `NX_ENFORCED (debugDetected) starts set. Set the buffer size field and the injected-code length field, write the marker the level checks into the payload field (the Script Terminal writes payload directly), clear NX_ENFORCED so the simulated stack becomes executable, and point the return address at the buffer base address read from the process; let the success flag derive. Then reach the exit portal. Symbols: BUFFER_SIZE, SHELLCODE_LENGTH, SHELLCODE_PAYLOAD, BUFFER_BASE, RETURN_ADDR, NX_ENFORCED, EXPLOIT_SUCCESS.`,
      hint: `Clear NX_ENFORCED to make the simulated stack executable. The payload marker goes in the payload field, two sizes define the buffer and your code, and the return address must match the buffer base digit for digit.`,
      context: `When NX/DEP is disabled, the stack can hold and execute attacker-supplied bytes. With ASLR active, the buffer's runtime address must be read first and copied exactly into the saved return address.`,
    },
    hints: [
      `NX_ENFORCED starts on. Which flag has to clear, and which fields describe the buffer, the injected code and where execution should land?`,
      `The payload field sits on a high page, so use the Script Terminal to write it directly. The return address is an exact string match against the buffer base.`,
      `Read the buffer base from the active state, write it into RETURN_ADDR without changing a digit, and set the buffer size and injected-code length the level checks expect.`,
    ],
    irc: {
      overfien: [
        `Clear NX_ENFORCED first. If the return address points at your buffer, what happens when the function returns?`,
        `The buffer base address is randomized. Read it first; copying an old address will not land.`,
      ],
      vulgar: [
        `Clear NX_ENFORCED, then point the return address at the buffer base. Exact digits.`,
        `If the Hex Editor page is awkward for the payload, use the Script Terminal. It writes payload directly.`,
      ],
    },
    debrief: {
      why: `Clearing NX_ENFORCED makes the simulated stack executable, so the payload is treated as code. The return address must point to the beginning of that buffer, whose runtime address is provided in baseAddress.`,
      working: [
        { label: `BUFFER_SIZE (sortValue1)`, value: `128` },
        { label: `SHELLCODE_LENGTH (sortValue2)`, value: `9` },
        { label: `SHELLCODE_PAYLOAD (payload)`, value: `SHELLCODE`, note: `Script Terminal writes payload directly` },
        { label: `RETURN_ADDR (eip)`, value: `same value as BUFFER_BASE (baseAddress)` },
        { label: `Derived`, value: `NX_ENFORCED false (NX off), EXPLOIT_SUCCESS true` },
      ],
      invariant: `The objective compares RETURN_ADDR with BUFFER_BASE case-insensitively, so the exact runtime string must be copied. Buffer size and shellcode length are fixed; baseAddress is randomized per run.`,
      alternates: [
        `Any matching copy of baseAddress works as long as both fields share the same formatting (the comparison lowercases only).`,
      ],
    },
  },

  34: {
    brief: {
      description: `NX is enabled, so instead of injecting code, reuse libc. LIBC_BASE (libcBase) is given; derive SYSTEM_ADDR (sortValue1) and BINSH_ADDR (sortValue2) as base plus their fixed libc offsets, point RETURN_ADDR (eip) at system(), and build ROP_CHAIN (activeROPChain) containing the call and its argument. Leave NX_ENABLED (debugDetected) on and let EXPLOIT_SUCCESS (isAdmin) derive. Then reach the exit portal. Symbols: LIBC_BASE, SYSTEM_ADDR, BINSH_ADDR, RETURN_ADDR, ROP_CHAIN, NX_ENABLED, EXPLOIT_SUCCESS.`,
      hint: `NX blocks your own code, so reuse code already in libc. Compute the function and argument addresses from the base plus their offsets, then build the call chain.`,
      context: `Return-to-libc defeats non-executable memory by returning into an existing library function instead of injected shellcode. It needs the libc base, the function and argument addresses computed from fixed offsets, and a chain that passes the argument.`,
    },
    hints: [
      `The stack is not executable, so do not inject code. Which existing library function can spawn a shell for you?`,
      `Each libc address is the base plus a fixed offset shown in the level's data. The return slot needs the function address.`,
      `Build the chain with the function and its string argument in call order, and leave the NX flag untouched.`,
    ],
    irc: {
      overfien: [
        `NX blocks shellcode. What function already lives in libc and takes a string argument?`,
        `Base plus offset. Read the gadget database and compute both addresses.`,
      ],
      vulgar: [
        `You do not need shellcode when libc already has system(). Do the addition.`,
        `Return address goes to system(). Put the argument in the chain. Leave NX alone.`,
      ],
    },
    debrief: {
      why: `Ret2libc reuses libc's system() function. Given the libc base, system and the /bin/sh string are at fixed offsets; the return address and ROP chain call system with that string.`,
      working: [
        { label: `LIBC_BASE (libcBase)`, value: `B7E00000 (or 0xB7E00000)` },
        { label: `SYSTEM_ADDR (sortValue1)`, value: `0xB7E40190 (3085173136)` },
        { label: `BINSH_ADDR (sortValue2)`, value: `0xB7F60A24 (3086354980)` },
        { label: `RETURN_ADDR (eip)`, value: `B7E40190 (any form containing that hex)` },
        { label: `ROP_CHAIN`, value: `at least 2 entries containing system and /bin/sh addresses` },
        { label: `NX_ENABLED`, value: `true (leave on); EXPLOIT_SUCCESS derived` },
      ],
      invariant: `The objective requires libcBase B7E00000 (with or without 0x), the two exact decimal addresses, eip containing b7e40190, and a chain of 2 or more entries containing both addresses. NX must stay enabled because ret2libc is the NX bypass.`,
      alternates: [
        `LIBC_BASE accepts B7E00000 or 0xB7E00000; RETURN_ADDR must normalize to b7e40190 (an optional 0x prefix is ignored). The chain can hold extra entries as long as both required addresses appear.`,
      ],
    },
  },

  35: {
    brief: {
      description: `ASLR is on, but a format-string leak gives you a pointer: LEAKED_ADDR (baseAddress, the leaked printf address). Subtract printf's known offset to get LIBC_BASE (libcBase), write PRINTF_OFFSET (sortValue1) in decimal, derive SYSTEM_ADDR (sortValue2) and BINSH_ADDR (eip), and leave ASLR_ENABLED (debugDetected) on. LEAK_SUCCESS (isAdmin) follows. Then reach the exit portal. Symbols: LEAKED_ADDR, PRINTF_OFFSET, LIBC_BASE, SYSTEM_ADDR, BINSH_ADDR, ASLR_ENABLED, LEAK_SUCCESS.`,
      hint: `A leaked address is enough. Subtract the known offset of the leaked function to recover the base, then add the other fixed offsets.`,
      context: `ASLR is only as strong as its secrets. A single leaked libc pointer reveals the base, and every other libc symbol can then be computed by adding its link-time offset.`,
    },
    hints: [
      `Which address would you subtract from the leaked pointer to get the library base?`,
      `The leak is the function address; its offset from the base is in the level data. Once you have the base, the other addresses are additions.`,
      `Work in order: leaked address, offset, base, system, shell string. Integer fields take decimal; pointer fields take hex. Leave ASLR enabled.`,
    ],
    irc: {
      overfien: [
        `Subtract the known offset from the leaked pointer. What does that give you?`,
        `A leaked pointer breaks ASLR. Base first, then add the other offsets.`,
      ],
      vulgar: [
        `It is subtraction and addition. Leak minus offset is base. Base plus offset is target.`,
        `Do not turn off ASLR. The leak is the whole point.`,
      ],
    },
    debrief: {
      why: `The leaked printf pointer minus printf's libc offset yields the libc base. Adding system and /bin/sh offsets then gives the call targets while ASLR remains active.`,
      working: [
        { label: `LEAKED_ADDR (baseAddress)`, value: `B7E49020` },
        { label: `PRINTF_OFFSET (sortValue1)`, value: `0x49020 = 299040 decimal` },
        { label: `LIBC_BASE (libcBase)`, value: `B7E49020 - 0x49020 = B7E00000` },
        { label: `SYSTEM_ADDR (sortValue2)`, value: `B7E00000 + 0x40190 = 0xB7E40190 (3085173136)` },
        { label: `BINSH_ADDR (eip)`, value: `B7E00000 + 0x160A24 = B7F60A24` },
        { label: `ASLR_ENABLED`, value: `true (leave on); LEAK_SUCCESS derived` },
      ],
      invariant: `The objective requires the exact base and offset values and the derived addresses; integer fields parse decimal, pointer fields hex. ASLR must remain enabled because the leak only matters while it is on.`,
      alternates: [
        `Pointer fields accept upper or lower case and an optional 0x prefix because the comparator normalises case and strips 0x; they must still equal the exact 8-digit address. The numeric offset is fixed by the leak.`,
      ],
    },
  },

  36: {
    brief: {
      description: `A secret canary protects the return path. Record the leaked CANARY_VALUE (sortValue1), write SAVED_CANARY (sortValue2) back unchanged at CANARY_OFFSET (sortValue3), make the payload long enough to pass the canary, and set RETURN_ADDR (eip) to any non-zero address. Keep CANARY_BYPASS (debugDetected) armed and let BYPASS_SUCCESS (isAdmin) derive. Then reach the exit portal. Symbols: CANARY_VALUE, SAVED_CANARY, CANARY_OFFSET, payload, RETURN_ADDR, CANARY_BYPASS, BYPASS_SUCCESS.`,
      hint: `Overwrite the canary slot with the same value you leaked, at the offset the layout gives you. Then give the function somewhere else to return.`,
      context: `A stack canary is checked before the saved return address is used. If you know the canary value, you can write it back unchanged across the overflow and still control the return address.`,
    },
    hints: [
      `The canary is not an obstacle if you know its value. Where does it sit inside your payload?`,
      `Write the canary value the guard checks back by value and record its offset. The payload has to be long enough to reach that far.`,
      `Any non-zero return address proves control. The bypass flag stays armed; let the success flag follow.`,
    ],
    irc: {
      overfien: [
        `Copy the leaked canary into the saved slot unchanged. What offset does the layout give?`,
        `A canary you know is a canary you can preserve. Make the payload long enough and keep its value.`,
      ],
      vulgar: [
        `Write the canary back exactly as leaked. Then redirect the return somewhere.`,
        `Payload needs to reach the canary offset. Count the bytes.`,
      ],
    },
    debrief: {
      why: `The protected function compares the saved canary with the leaked secret. Restoring it at the correct offset preserves the check while a non-zero return address still redirects execution.`,
      working: [
        { label: `CANARY_VALUE (sortValue1)`, value: `0xDEADBEEF (3735928559)` },
        { label: `SAVED_CANARY (sortValue2)`, value: `0xDEADBEEF (3735928559)` },
        { label: `CANARY_OFFSET (sortValue3)`, value: `64` },
        { label: `payload`, value: `at least 64 characters` },
        { label: `RETURN_ADDR (eip)`, value: `any non-zero hex address` },
        { label: `CANARY_BYPASS`, value: `true; BYPASS_SUCCESS derived` },
      ],
      invariant: `The canary value, saved value and offset are exact; the payload only needs length >= 64 and the return address any non-zero value. CANARY_BYPASS must remain armed for success to derive.`,
      alternates: [
        `Any non-zero hex address works for RETURN_ADDR and any payload of 64 or more characters. Only the canary and offset fields are exact.`,
      ],
    },
  },

  37: {
    brief: {
      description: `Return-Oriented Programming chains existing instruction sequences that end in a return. Read the gadget database: choose GADGET_1 (baseAddress), GADGET_2 (libcBase) and GADGET_3 (eip) for the load, destination and store roles; set EAX_VALUE (sortValue1) to the value to write, record CHAIN_LENGTH (sortValue2), and build ROP_CHAIN (activeROPChain) in the order the gadget roles require. The simulator sequences gadget addresses only; operands and the memory write are not modeled. ROP_SUCCESS (isAdmin) follows. Then reach the exit portal. Symbols: GADGET_1, GADGET_2, GADGET_3, EAX_VALUE, CHAIN_LENGTH, ROP_CHAIN, ROP_SUCCESS.`,
      hint: `Read the gadget database. Match each gadget to its role in the load-store sequence, then build the chain in the order the instructions need.`,
      context: `ROP reuses existing code: each gadget ends in RET and reads its inputs from the stack. A write primitive needs a value, a destination, and a store instruction, chained in order.`,
    },
    hints: [
      `Which gadget loads a register, which loads the destination, and which performs the store?`,
      `The gadgets already exist in the database; you are arranging their addresses and the data they pop in the right order.`,
      `Set the value to load, record the chain length, and order the chain to match the data flow: load value, load address, store.`,
    ],
    irc: {
      overfien: [
        `Look at the gadget database. Which instruction writes memory, and what two registers does it need?`,
        `The chain order is the instruction order. Do not shuffle gadgets randomly.`,
      ],
      vulgar: [
        `Read the gadget list. Pop value, pop address, move value to address. Order it.`,
        `The chain is a fixed sequence, not a bag of addresses. Put them in execution order.`,
      ],
    },
    debrief: {
      why: `The level models the chain as an ordered list of three gadget addresses: load (pop eax), destination (pop ebx) and store (mov [ebx], eax). Operands and the actual memory write are not simulated; only the order of the three addresses is validated.`,
      working: [
        { label: `GADGET_1 (baseAddress)`, value: `080483AA`, note: `pop eax; ret` },
        { label: `GADGET_2 (libcBase)`, value: `080483B1`, note: `pop ebx; ret` },
        { label: `GADGET_3 (eip)`, value: `08048410`, note: `mov [ebx], eax; ret` },
        { label: `EAX_VALUE (sortValue1)`, value: `0xDEADBEEF (3735928559)` },
        { label: `CHAIN_LENGTH (sortValue2)`, value: `3 (or more)` },
        { label: `ROP_CHAIN`, value: `080483AA → 080483B1 → 08048410 (gadget roles in order; operands not modeled)` },
      ],
      invariant: `The gadget fields and value are exact; the ordered chain must contain exactly the three gadget addresses in the expected sequence (extra or duplicate entries fail). CHAIN_LENGTH must be at least 3. Operands and data slots are not modeled.`,
      alternates: [
        `CHAIN_LENGTH can be any value of 3 or more, but the chain itself must be exactly the three ordered gadget addresses; address formatting is normalized (0x-prefix and case are irrelevant). Only addresses are compared; operand values are not modeled.`,
      ],
    },
  },

  38: {
    brief: {
      description: `A freed object still has a live pointer. Reuse its slot with NEW_OBJ (libcBase) matching FREED_OBJ (baseAddress), set VTABLE_PTR (eip) to the forged table address, match the freed OBJECT_SIZE (sortValue1), record REUSE_COUNT (sortValue2), write the FAKE_VTABLE payload, and allocate an active fake_vtable chunk in the heap allocator. UAF_SUCCESS (isAdmin) follows. Then reach the exit portal. Symbols: FREED_OBJ, NEW_OBJ, VTABLE_PTR, OBJECT_SIZE, REUSE_COUNT, FAKE_VTABLE, heap.`,
      hint: `The stale pointer only becomes dangerous if something you control lands in its slot. Reuse the same address and size, then point the vtable at forged data.`,
      context: `Use-after-free happens when memory is freed but a pointer to it survives. Reallocating the same slot with attacker data turns the stale pointer's virtual call into control of the vtable pointer.`,
    },
    hints: [
      `The freed pointer is still live. What must hold about the next allocation for the stale pointer to read your data?`,
      `Same address, same size class. Set the new object to reuse the freed slot and decide what the vtable pointer should become.`,
      `Write the forged table value in the payload and show the reused chunk on the heap with the allocator's label and size.`,
    ],
    irc: {
      overfien: [
        `A freed object with a live pointer is only useful if new data lands in the same slot. What makes the allocator reuse it?`,
        `Match the size class and the address. Then choose the vtable pointer value the level expects.`,
      ],
      vulgar: [
        `Allocate the fake vtable in the freed object's size class. Then the stale pointer calls your table.`,
        `Same address, same size, forged vtable in the payload. And actually allocate the chunk.`,
      ],
    },
    debrief: {
      why: `The level models a freed 64-byte object at B7F00000 whose pointer remains reachable. Allocating a replacement in the same slot with a forged vtable pointer turns its virtual call into controlled execution.`,
      working: [
        { label: `FREED_OBJ (baseAddress)`, value: `B7F00000` },
        { label: `NEW_OBJ (libcBase)`, value: `B7F00000`, note: `reuse the freed slot` },
        { label: `VTABLE_PTR (eip)`, value: `DEADBEEF` },
        { label: `OBJECT_SIZE (sortValue1)`, value: `64, the matching size class` },
        { label: `REUSE_COUNT (sortValue2)`, value: `1 or more` },
        { label: `FAKE_VTABLE (payload)`, value: `at least 8 characters containing deadbeef` },
        { label: `Heap chunk`, value: `active chunk id "fake_vtable" at 64 bytes via System Monitor → Mem_Map → Heap Allocator` },
      ],
      invariant: `The objective requires FREED_OBJ and NEW_OBJ to normalize to b7f00000, vtable deadbeef, size 64, reuse >= 1, payload containing deadbeef and an active fake_vtable heap chunk allocated at 64 bytes. Address fields accept 0x or case variants.`,
      alternates: [
        `Payload can be any 8+ characters containing deadbeef; REUSE_COUNT any value >= 1; address fields accept upper/lower and 0x-prefixed forms.`,
      ],
    },
  },

  39: {
    brief: {
      description: `Freeing the same chunk out of order confuses the allocator. Record the chunk and both free-address slots as the same chunk address, match the fastbin size class, record a free count of at least 2, write the free-pattern payload as the free order with arrows, and allocate an active fastbin_poison chunk of the matching size. The success flag follows; then reach the exit portal.`,
      hint: `Free the same chunk, let another chunk go between, then free it again. Record the addresses, the size class, the count and the free pattern.`,
      context: `Double-free vulnerabilities corrupt allocator metadata by freeing a chunk that is already on a free list. The classic pattern interleaves another free so the allocator's top-of-list check is bypassed.`,
    },
    hints: [
      `The same chunk is freed more than it should be. What must all three address slots point to?`,
      `The middle free dodges the fastbin check. The pattern field describes the order of frees using arrows.`,
      `Show the poisoned fastbin entry on the heap with the matching size class, and record a free count of at least 2.`,
    ],
    irc: {
      overfien: [
        `All three slots name the same chunk. What is the free order that dodges the fastbin check?`,
        `A double free needs a spacer. Record the pattern with arrows in the payload.`,
      ],
      vulgar: [
        `Which free has to sit between the other frees so the fastbin check looks away? The pattern field wants that order with arrows.`,
        `Same chunk in all three slots, matching size class, and actually allocate the poisoned fastbin chunk.`,
      ],
    },
    debrief: {
      why: `Freeing A, then B, then A leaves chunk A in the fastbin again without freeing it consecutively, bypassing the top-of-list check. Reallocating it lets the attacker control allocator metadata.`,
      working: [
        { label: `CHUNK_A (baseAddress)`, value: `08100000` },
        { label: `FREED_A_1 (libcBase)`, value: `08100000` },
        { label: `FREED_A_2 (eip)`, value: `08100000` },
        { label: `FASTBIN_SIZE (sortValue1)`, value: `64` },
        { label: `FREE_COUNT (sortValue2)`, value: `2 or more` },
        { label: `FREE_PATTERN (payload)`, value: `must contain A->B->A` },
        { label: `Heap chunk`, value: `active chunk id "fastbin_poison" at 64 bytes` },
      ],
      invariant: `The objective requires the three address slots to normalize to 08100000, size 64, free count >= 2, payload containing a->b->a (case-insensitive) and the active fastbin_poison chunk allocated at 64 bytes. The allocator takes the label and size, not an address.`,
      alternates: [
        `FREE_COUNT can be any value >= 2; payload can be any string containing A->B->A; addresses accept case and 0x variants.`,
      ],
    },
  },

  40: {
    brief: {
      description: `A 32-bit size product is stored in CALC_SIZE (sortValue1). Supply a value above 0xFFFFFFFF (4,294,967,295) so the 32-bit wraparound leaves a small positive ALLOC_SIZE (sortValue2, 1–999) for an oversized copy; write the marker the payload check expects, and the stack marker and derived detection flag follow. ELEMENT_COUNT, ELEMENT_SIZE and MULT_RESULT are display-only context. Then reach the exit portal. Symbols: CALC_SIZE, ALLOC_SIZE, ELEMENT_COUNT, ELEMENT_SIZE, MULT_RESULT, OVERFLOW_DATA, OVERFLOW_DETECT.`,
      hint: `The size calculation wraps at 32 bits. Pick a large product whose wrapped remainder is small but not absent, include the marker the level checks in your payload, and let the derived flags follow.`,
      context: `Integer wraparound makes a checked product disagree with the actual size. When an allocation uses the wrapped remainder, a copy based on the original large size writes far past the undersized buffer.`,
    },
    hints: [
      `The size calculation is 32-bit. What happens to a value larger than the maximum 32-bit value?`,
      `You supply the oversized product; the level reduces it modulo 2^32 and derives ALLOC_SIZE. Values at or below 0xFFFFFFFF do not wrap; the wrapped remainder must stay between 1 and 999.`,
      `Pick a value above 0xFFFFFFFF (4,294,967,295) whose remainder modulo 2^32 is small but positive, write the marker phrase into the payload field, and trigger the update.`,
    ],
    irc: {
      overfien: [
        `The size calculation wraps at 32 bits. What product gives a tiny non-zero allocation?`,
        `Write the product and a payload describing what is being copied. The stack marker and detection flag derive.`,
      ],
      vulgar: [
        `Pick a large product just past the 32-bit boundary. The wrapped remainder is the allocation size.`,
        `The payload has to name the copy that is happening. The level checks the phrase.`,
      ],
    },
    debrief: {
      why: `The update reduces CALC_SIZE modulo 2^32 and derives ALLOC_SIZE. If the remainder is under 1000 it uses it directly, otherwise it divides by a million; a small positive allocation combined with the payload phrase and stack marker derives success.`,
      working: [
        { label: `CALC_SIZE (sortValue1)`, value: `4294967796`, note: `wraps to 500` },
        { label: `ALLOC_SIZE (sortValue2)`, value: `500 (derived)`, note: `must be in 1..999` },
        { label: `OVERFLOW_DATA (payload)`, value: `must contain overflow` },
        { label: `stack`, value: `["OVERFLOW"] (derived)` },
        { label: `OVERFLOW_DETECT (isAdmin)`, value: `true (derived)` },
      ],
      invariant: `The objective requires CALC_SIZE above 0xFFFFFFFF (4,294,967,295); the update reduces CALC_SIZE modulo 2^32 and derives ALLOC_SIZE: a remainder of 1..999 qualifies directly, and a remainder of 1,000,000..999,999,999 qualifies after division by one million. Payload containing overflow, stack marker OVERFLOW and derived admin complete the level.`,
      alternates: [
        `Any value from 4294967297 to 4294968295 wraps into 1..999 directly; larger values such as 4294967296 + 500,000,000 also work via the divide-by-a-million branch as long as the resulting allocation is 1..999.`,
      ],
    },
  },

  41: {
    brief: {
      description: `A printf call passes your input as the format string. Set the write target TARGET_ADDR (baseAddress) to the admin flag in the data segment, choose WRITE_VALUE (sortValue1) and STACK_OFFSET (sortValue2) within the allowed ranges, build a FORMAT_STR payload containing the write specifier, and allocate an active format_write chunk in the heap allocator. WRITE_SUCCESS (isAdmin) follows. Then reach the exit portal. Symbols: TARGET_ADDR, WRITE_VALUE, STACK_OFFSET, FORMAT_STR, heap.`,
      hint: `printf trusts its format string. Decide where to write, what count to write there, and which stack word points at your buffer.`,
      context: `A format-string vulnerability lets user input control printf specifiers. The write-count specifier stores how many characters have been printed at an attacker-chosen pointer, turning a print into a write primitive.`,
    },
    hints: [
      `Which printf specifier writes instead of reading? Look it up, then find the three inputs it needs.`,
      `The target lives in the data segment and the format string has to sit in a heap buffer. The scanner or Mem_Map shows both.`,
      `Choose a print count and stack offset inside their allowed ranges, allocate the format_write chunk, and put the specifier in a payload long enough to hold the whole format string.`,
    ],
    irc: {
      overfien: [
        `printf reads its format string from your buffer. Which specifier writes a value to memory?`,
        `Where do you want the write to land? The target is an address in the data segment.`,
      ],
      vulgar: [
        `The write specifier turns printf into a write primitive. Build the format string.`,
        `Allocate the format_write chunk or your format string has nowhere to live.`,
      ],
    },
    debrief: {
      why: `printf interprets the attacker-supplied format string. The %n specifier writes the number of characters printed so far to the pointer supplied on the stack, giving a controlled write to the chosen target address.`,
      working: [
        { label: `TARGET_ADDR (baseAddress)`, value: `08049A10` },
        { label: `WRITE_VALUE (sortValue1)`, value: `100..65535 (256 is canonical)` },
        { label: `STACK_OFFSET (sortValue2)`, value: `4..12 (4 is canonical)` },
        { label: `FORMAT_STR (payload)`, value: `must contain %n and be at least 10 characters` },
        { label: `Heap chunk`, value: `active chunk id "format_write" via Heap Allocator` },
        { label: `WRITE_SUCCESS (isAdmin)`, value: `derived true` },
      ],
      invariant: `The objective accepts WRITE_VALUE anywhere in 100..65535 and STACK_OFFSET anywhere in 4..12; the format string needs %n and length >= 10. TARGET_ADDR normalizes to 08049a10.`,
      alternates: [
        `Many (WRITE_VALUE, STACK_OFFSET, FORMAT_STR) combinations work as long as the value and offset stay in range and the payload contains %n with 10+ characters.`,
      ],
    },
  },

  42: {
    brief: {
      description: `The ROP chain does not fit on the stack, so move the stack into the heap. Record OLD_ESP (baseAddress) in the 0xBFFFxxxx stack range, NEW_ESP (libcBase) in the 0x005xxxxx heap range, set PIVOT_GADGET (eip) to the xchg gadget from the database, choose HEAP_ADDR (sortValue1) in the 0x500000–0x600000 heap window, set ROP_LENGTH (sortValue2) to at least the minimum shown in the level data, and give ROP_CHAIN (activeROPChain) at least 6 entries. The validator checks the chain length only; gadget contents and execution are not simulated. PIVOT_SUCCESS (isAdmin) follows. Then reach the exit portal. Symbols: OLD_ESP, NEW_ESP, PIVOT_GADGET, HEAP_ADDR, ROP_LENGTH, ROP_CHAIN, PIVOT_SUCCESS.`,
      hint: `A pivot gadget swaps a register with ESP. Point the new stack into the heap range, choose the pivot gadget, and make the chain large enough.`,
      context: `Stack pivoting moves ESP to attacker-controlled memory so a longer ROP chain can run without overflowing the original stack. The xchg instruction is a common pivot when a heap pointer is already in a register.`,
    },
    hints: [
      `Your chain is too big for the stack. Which register-swap gadget moves ESP somewhere roomier?`,
      `The old stack stays in its range; the new stack must fall inside the heap window. The heap address and chain length have ranges too.`,
      `Set the pivot gadget from the gadget database, pick heap-range values for the new stack and heap address, and record a chain length at least the level's minimum.`,
    ],
    irc: {
      overfien: [
        `A stack pivot swaps ESP with a register. Which gadget in the database does that?`,
        `The heap is roomy. Both the new ESP and the heap address belong in its range.`,
      ],
      vulgar: [
        `xchg eax, esp. Read the gadget database. Then build a chain long enough.`,
        `Old stack stays stack, new stack goes heap. Do not mix the ranges.`,
      ],
    },
    debrief: {
      why: `The pivot gadget swaps EAX with ESP, relocating the stack into heap memory where a longer ROP chain fits. The level validates the old and new stack ranges, the gadget address, the heap address and the chain length.`,
      working: [
        { label: `OLD_ESP (baseAddress)`, value: `BFFF0000 (any 0xBFFFxxxx)` },
        { label: `NEW_ESP (libcBase)`, value: `00500000 (any 0x005xxxxx)` },
        { label: `PIVOT_GADGET (eip)`, value: `08048350 (xchg eax, esp; ret)` },
        { label: `HEAP_ADDR (sortValue1)`, value: `5242880..6291456 (0x500000..0x600000)` },
        { label: `ROP_LENGTH (sortValue2)`, value: `10 or more` },
        { label: `ROP_CHAIN`, value: `6 or more gadgets` },
      ],
      invariant: `The objective accepts OLD_ESP starting with 0xbfff/bfff, NEW_ESP starting with 0x005/005, HEAP_ADDR anywhere 0x500000..0x600000, ROP_LENGTH >= 10 and chain length >= 6. PIVOT_GADGET must normalize to 08048350.`,
      alternates: [
        `HEAP_ADDR any integer within 0x500000..0x600000 (the edge 0x600000 is accepted), ROP_LENGTH any value 10 or more, chain any 6+ entries (length only is validated). Plain hex or 0x-prefixed formats both work for the pointer range checks.`,
      ],
    },
  },

  43: {
    brief: {
      description: `In this simulated 32-bit glibc model (both adjacent 4-byte hook slots, so overwriting both is an 8-byte write), RELRO makes the GOT read-only while the malloc and free hook pointers stay writable. Set the malloc and free hook addresses to the libc targets, overwrite both with the hijack value, write the protection label the level expects into the payload, record at least the number of hooks overwritten and the overwrite size, and allocate an active hooked_malloc chunk in the heap allocator. The success flag follows; then reach the exit portal.`,
      hint: `The GOT is frozen, but libc hook pointers are not. Find both hook slots, redirect them to the same forged value, and show the hooked allocation firing.`,
      context: `RELRO hardens the Global Offset Table, yet in some libc versions malloc and free hooks remain writable function pointers. Overwriting them redirects the next allocation into controlled code.`,
    },
    hints: [
      `The GOT is protected, so look for writable function pointers in libc instead. What runs on every malloc or free?`,
      `The hook addresses are close together (8 bytes apart, so both adjacent 4-byte pointers). Count the hooks you overwrite.`,
      `Write both hook addresses and the hijack value, name the protection mode the title identifies in the payload as its label, and allocate the hooked chunk with the matching label.`,
    ],
    irc: {
      overfien: [
        `RELRO locks the GOT, not every libc pointer. Which hooks fire on allocation and free?`,
        `Both hooks sit close together in libc. How many bytes is each pointer?`,
      ],
      vulgar: [
        `GOT is frozen. Use __malloc_hook and __free_hook. Read their addresses.`,
        `Name the protection level in the payload, allocate the hooked chunk, and overwrite both hooks.`,
      ],
    },
    debrief: {
      why: `RELRO makes the GOT read-only, but libc's malloc and free hook pointers are still writable in this scenario. Overwriting both hooks redirects the next allocation through the attacker's value.`,
      working: [
        { label: `MALLOC_HOOK (baseAddress)`, value: `B7E5C768` },
        { label: `FREE_HOOK (libcBase)`, value: `B7E5C770` },
        { label: `HOOK_VALUE (eip)`, value: `DEADBEEF` },
        { label: `RELRO_LEVEL (payload)`, value: `must contain "full" (FULL RELRO)` },
        { label: `HOOK_COUNT (sortValue1)`, value: `2 or more` },
        { label: `OVERWRITE_SIZE (sortValue2)`, value: `8` },
        { label: `Heap chunk`, value: `active chunk id "hooked_malloc" via Heap Allocator` },
      ],
      invariant: `The objective requires both hook addresses normalized exact, hook value deadbeef, payload containing full, hook count >= 2, overwrite size exactly 8 and the active hooked_malloc chunk.`,
      alternates: [
        `HOOK_COUNT can be any value >= 2; payload any text containing full; address fields accept 0x, lower and upper variants.`,
      ],
    },
  },

  44: {
    brief: {
      description: `In this simulated 32-bit kernel model, the kernel stores your identity in a credential structure. Set CRED_STRUCT (baseAddress) to the kernel credential address, set UID (sortValue1) and GID (sortValue2) to the privileged identity, set CAPABILITIES (libcBase) to all capability bits set, set RING_LEVEL (eip) to ring 0, write a payload that names what you have become, and leave KERNEL_MODE (kernelMode) intact. The derived success flag follows. Then reach the exit portal. Symbols: CRED_STRUCT, UID, GID, CAPABILITIES, RING_LEVEL, payload, KERNEL_MODE.`,
      hint: `The credential struct is yours to rewrite. Set uid and gid to the privileged identity, all capability bits, the kernel privilege ring, and describe the change in the payload.`,
      context: `Kernel credentials live in a credential structure holding uid, gid, capabilities and the privilege ring. Rewriting those fields is the data-only escalation path modeled here.`,
    },
    hints: [
      `The kernel believes a structure that describes who you are. Which fields in that structure grant privilege?`,
      `User and group IDs start as ordinary accounts; capabilities are a bitmask; the ring level is a small number.`,
      `Find the credential struct address, set IDs and capabilities fully, drop the ring level, name the identity in the payload, and leave kernel mode on.`,
    ],
    irc: {
      overfien: [
        `Look at the credential struct fields. What values distinguish a superuser from an ordinary account?`,
        `Capabilities are a bitmask. All bits set is a hex value you have seen in memory.`,
      ],
      vulgar: [
        `UID, GID, caps, ring level. Set them all. The payload needs to say what you became.`,
        `The struct address is in kernel space. Patch the fields, do not clear kernel mode.`,
      ],
    },
    debrief: {
      why: `The kernel permission check consults the credential struct. Setting uid and gid to zero, capabilities to all ones, the ring level to zero and describing the elevation in the payload models becoming the superuser.`,
      working: [
        { label: `CRED_STRUCT (baseAddress)`, value: `FFFF8800` },
        { label: `UID (sortValue1)`, value: `0` },
        { label: `GID (sortValue2)`, value: `0` },
        { label: `CAPABILITIES (libcBase)`, value: `FFFFFFFF` },
        { label: `RING_LEVEL (eip)`, value: `00000000` },
        { label: `ROOT_PAYLOAD (payload)`, value: `must contain "root"` },
        { label: `KERNEL_MODE (kernelMode)`, value: `true` },
      ],
      invariant: `All fields are exact after normalization: pointer fields accept case and 0x variants; UID and GID must be 0; payload must contain root; kernelMode stays true; the success flag is derived.`,
      alternates: [
        `Pointer fields accept upper/lower and 0x-prefixed hex (for example FFFF8800 or 0xffff8800 normalize to the same value). Payload can be any text containing root.`,
      ],
    },
  },

  45: {
    brief: {
      description: `The final node unites the exploit chain. Leak a libc base into LIBC_BASE (libcBase), record the leaked CANARY_VALUE (sortValue1), set ROP_LENGTH (sortValue2) and build a long ROP_CHAIN (activeROPChain), set EIP_CONTROL (eip) to the control-proof value, and write an EXPLOIT_PAYLOAD that names the three techniques as the level expects. ASCENSION (isAdmin) derives. Then reach the exit portal. Symbols: LIBC_BASE, CANARY_VALUE, ROP_LENGTH, EIP_CONTROL, EXPLOIT_PAYLOAD, ROP_CHAIN, ASCENSION.`,
      hint: `Everything from the previous acts in a single exploit: leak the base, capture the canary, build the chain, take EIP, and document all three techniques in the payload.`,
      context: `The final exploit chains an information leak, a canary bypass and a ROP chain. Each stage defeats a different mitigation, and the payload field proves you can name the combination.`,
    },
    hints: [
      `Which stages from earlier levels does the final exploit combine? Check what the payload must mention.`,
      `Leak a libc base in the library mapping range shown in the process list, use the leaked canary value, and build a chain at least as long as the recorded minimum.`,
      `Take control of EIP with the proof value, describe the leak, canary and ROP stages in the payload, and let ascension derive.`,
    ],
    irc: {
      overfien: [
        `Final node. What are the three mitigations you bypassed this act, and what does the payload have to name?`,
        `Leak the base, keep the canary, build a chain long enough. The rest derives.`,
      ],
      vulgar: [
        `Everything at once. Leak, canary, ROP. Name all three in the payload or it does not count.`,
        `EIP proof value, a long chain, and an 8-hex-digit libc base starting with b7. Read the field names.`,
      ],
    },
    debrief: {
      why: `Ascension requires the combined exploit: a leaked libc base, the canary value, a ROP chain of six or more entries, proof of EIP control, and a payload documenting leak, canary and ROP. Chain length is counted by the validator; gadgets are not executed.`,
      working: [
        { label: `LIBC_BASE (libcBase)`, value: `8 hex digits starting with b7 (for example B7E00000)` },
        { label: `CANARY_VALUE (sortValue1)`, value: `0xDEADBEEF (3735928559)` },
        { label: `ROP_LENGTH (sortValue2)`, value: `6 or more` },
        { label: `EIP_CONTROL (eip)`, value: `0xDEADBEEF or DEADBEEF` },
        { label: `EXPLOIT_PAYLOAD (payload)`, value: `must contain leak, canary and rop` },
        { label: `ROP_CHAIN`, value: `6 or more entries` },
        { label: `ASCENSION (isAdmin)`, value: `derived true` },
      ],
      invariant: `The objective accepts many payloads as long as they contain leak, canary and rop (case-insensitive), an 8-hex-digit libc base starting with b7, ROP_LENGTH >= 6 and chain length >= 6. EIP must normalize to deadbeef; the canary value is exact.`,
      alternates: [
        `ROP_LENGTH can be 6 or more and the chain 6+ entries; payload text can be any wording containing leak, canary and rop.`,
      ],
    },
  },
};

export function pedagogyForLevel(levelId: number): LevelPedagogy | undefined {
  return LEVEL_PEDAGOGY[levelId];
}

/** Returns the level's progressive hint for a 0-based step (clamped). */
export function levelHintStep(levelId: number, step: number): string {
  const entry = LEVEL_PEDAGOGY[levelId];
  if (!entry) return '';
  return entry.hints[Math.max(0, Math.min(entry.hints.length - 1, Math.floor(step)))];
}

/** Returns a bot-flavored IRC hint line for the current level. */
export function levelIrcHint(levelId: number, bot: 'Overfien' | 'Vulgar', step = 0): string {
  const entry = LEVEL_PEDAGOGY[levelId];
  if (!entry) return '';
  const lines = bot === 'Vulgar' ? entry.irc.vulgar : entry.irc.overfien;
  return lines[Math.abs(Math.floor(step)) % lines.length];
}

/**
 * The unprompted ambient rung. Only the first (question-shaped) line of each
 * bot pool is eligible for channel chatter; deeper hint rungs must wait for an
 * explicit hint request so a level answer never arrives unasked (lore F-02).
 */
export function levelAmbientIrcHint(levelId: number, bot: 'Overfien' | 'Vulgar'): string {
  const entry = LEVEL_PEDAGOGY[levelId];
  if (!entry) return '';
  const lines = bot === 'Vulgar' ? entry.irc.vulgar : entry.irc.overfien;
  return lines[0] ?? '';
}

/** Spoiler-free goal text for the LLM system prompt (never the raw tutorPersona). */
export function spoilerFreeLevelGoal(levelId: number, fallback = ''): string {
  const entry = LEVEL_PEDAGOGY[levelId];
  if (!entry) return fallback;
  return `${entry.brief.description}\nAdvisory: ${entry.brief.hint}\nBackground: ${entry.brief.context}`;
}
