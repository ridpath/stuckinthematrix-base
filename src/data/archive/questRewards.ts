import type { GameState } from '../../../types';

export interface QuestDocReward {
  docId: string;
  note: string;
}

/**
 * Documents recovered by cracking a side-quest binary. These quest ids match
 * the unlock graph in `unlocks.ts` (quest 1 must not award the default-unlocked
 * `phrack-01`). Every quest that the unlock graph advertises as a recovery
 * route (quests 1-34) has an entry here, so the hint and the award can never
 * drift apart. Quest 17 is `zooid-3`'s primary path; quest 39 is a bonus
 * second path, and the reducer dedupes either duplicate award.
 *
 * Every reward names the binary it came from and why the document is inside
 * it. Each doc beyond `zooid-3` is awarded once.
 */
export const QUEST_DOC_REWARDS: Record<number, QuestDocReward> = {
  2: {
    docId: 'phrack-03',
    note: 'KEYCHECK.EXE hides Phrack #3 behind its validation table; the keygen stub keeps a reading copy on its failure path.',
  },
  4: {
    docId: 'phrack-05',
    note: 'WRITEPRO.EXE keeps Phrack #5 in an unused help-string block beside its disabled menu handlers.',
  },
  8: {
    docId: 'phrack-10',
    note: 'WAREZ.EXE carries Phrack #10 in its run-limit overlay; the next launch reads the issue instead of the nag.',
  },
  9: {
    docId: 'lod-1',
    note: 'CALC.EXE stores LOD/H Technical Journal Issue 1 in an unrolled constant table beside the arithmetic routine.',
  },
  12: {
    docId: 'lod-4',
    note: 'RNG_NAG.EXE seeds LOD/H Technical Journal Issue 4 from the random-nag probability table it hides in its data segment.',
  },
  14: {
    docId: 'zooid-0',
    note: 'SMC.EXE hides Zooid 0 in the encrypted block it restores when the self-modifying stub runs.',
  },
  15: {
    docId: 'zooid-1',
    note: 'VAULT.EXE keeps Zooid 1 in a checksum sidecar behind the balance guard, visible once the vault opens.',
  },
  16: {
    docId: 'zooid-2',
    note: 'REGISTRY.EXE stores Zooid 2 in an unused registry value beside the install-date counter.',
  },
  19: {
    docId: 'privateline-2',
    note: 'CAVE.EXE embeds Private Line Issue 2 in the code cave it reserves for injected payloads.',
  },
  20: {
    docId: 'astral1',
    note: 'ANTIDBG.EXE carries Astral #1 in the debug-flag shadow copy that its detector never reads.',
  },
  23: {
    docId: 'bnb0102',
    note: 'STOLEN_EP.EXE appends Bnb0102 to the original entry-point bytes it restores when the prologue is rebuilt.',
  },
  24: {
    docId: 'ccv01n01',
    note: 'LOADER.EXE keeps Ccv01n01 in an unused section beside the loader patch table.',
  },
  26: {
    docId: 'narc-01',
    note: 'CRASH_HDL.EXE hides Narc 01 in the exception handler spare registration slot.',
  },
  27: {
    docId: 'nastyj01',
    note: 'BANK_XOR.EXE stores Nastyj01 in the XOR key table unused padding, next to the encoded balance.',
  },
  28: {
    docId: 'pirate-1',
    note: 'NANO_DBG.EXE carries Pirate #1 in the reconstructed code region left after the breakpoint trap.',
  },
  30: {
    docId: 'poupey02',
    note: 'INJECT.EXE keeps Poupey #2 inside the injected payload slack space past the end of the shellcode.',
  },
  31: {
    docId: 'poupey03',
    note: 'SETUP.EXE appends Poupey #3 after the end-of-file marker it hides from the installer.',
  },
  32: {
    docId: 'ppic0001',
    note: 'CONSOLE.EXE keeps Ppic0001 in an environment variable the prompt never echoes.',
  },
  33: {
    docId: 'ppic0003',
    note: 'DR_SCAN.EXE hides Ppic0003 in the debug-register snapshot it compares against the clean baseline.',
  },
  34: {
    docId: 'ppic0004',
    note: 'ROOTKIT.EXE keeps Ppic0004 in the hidden entry of the driver list its scanner walks.',
  },
  1: {
    docId: 'phrack-02',
    note: 'NAG_REMOVER.EXE keeps Phrack #2 in its overlay; the cracker parked a reading copy beside the registration check.',
  },
  3: {
    docId: 'phrack-04',
    note: 'TRIAL_LIMIT.EXE carries Phrack #4 in the frozen-timer payload, left there by the cracker who built the trial clock.',
  },
  5: {
    docId: 'phrack-06',
    note: 'CD_CHECK.COM hides Phrack #6 in an unused resource section of the disc-check stub.',
  },
  6: {
    docId: 'phrack-08',
    note: "SPLASH.EXE embeds Phrack #8 in its splash bitmap data, a reading copy for the cracker's own archive.",
  },
  7: {
    docId: 'phrack-09',
    note: 'LOGIN.EXE stores Phrack #9 after the hardcoded password table, unreachable from the login prompt.',
  },
  10: {
    docId: 'lod-2',
    note: 'ADMIN.EXE smuggles LOD Journal #2 in its resource table beside the hidden-control strings.',
  },
  11: {
    docId: 'lod-3',
    note: 'PACKED.EXE keeps LOD Journal #3 inside its packed payload, exposed after the unpacking stub runs.',
  },
  13: {
    docId: 'lod-5',
    note: 'INLINE.EXE carries LOD Journal #5 behind the built-in password, a bonus for anyone who reads the string table.',
  },
  17: {
    docId: 'zooid-3',
    note: 'DONGLE.EXE emulates the hardware key and carries Zooid #3 in its licence blob.',
  },
  18: {
    docId: 'privateline-1',
    note: 'POLY.EXE holds Private Line #1 in a decrypted layer that appears after the polymorphic stub finishes.',
  },
  21: {
    docId: 'astral10',
    note: 'UNPACKED_UPX.EXE leaves Astral #10 in an import-table gap; rebuilding the imports exposes the file.',
  },
  22: {
    docId: 'bnb0101',
    note: 'REDIRECT.EXE keeps the BBS textfile bnb0101 in its redirect target table beside the API thunk.',
  },
  25: {
    docId: 'civilian-war',
    note: 'ARMADILLO.EXE appends Civilian War to its overlay as the Metal Shop cache copy.',
  },
  29: {
    docId: 'poupey01',
    note: 'PRE_MAIN.EXE stores Poupey #1 in its TLS callback data, loaded before the debugger check runs.',
  },
  39: {
    docId: 'zooid-3',
    note: 'FLATTEN.EXE hides Zooid #3 in its dispatcher table; this bonus path unlocks the same document as the dongle emulator.',
  },
};

/**
 * Reconciles reward documents for saves whose explicit
 * `completedSideQuestIds` include quests from before the reward table covered
 * every quest-mapped document. The legacy completed-quest counter is
 * intentionally not consulted because it was farmable (QA M-03); only
 * distinct, state-tracked quest ids earn rewards. The repair is idempotent and
 * a no-op for fresh saves. New completions award directly in
 * `advanceArchiveState`.
 */
export function reconcileArchiveRewards(state: GameState): GameState {
  // Only distinct, state-tracked quest ids can earn rewards. The old mutable
  // counter was farmable by re-solving one puzzle and then backfilled 33
  // documents on reload (QA M-03); never infer rewards from it.
  const completedIds = Array.isArray(state.completedSideQuestIds)
    ? state.completedSideQuestIds
    : [];
  if (completedIds.length === 0 || !state.lore) return state;

  const awarded = state.lore.awardedDocIds ?? [];
  const unlocked = state.lore.unlockedDocIds ?? [];
  const nextAwarded = [...awarded];
  const nextUnlocked = [...unlocked];

  for (const questId of completedIds) {
    const reward = QUEST_DOC_REWARDS[questId];
    if (!reward) continue;
    if (!nextAwarded.includes(reward.docId)) nextAwarded.push(reward.docId);
    if (!nextUnlocked.includes(reward.docId)) nextUnlocked.push(reward.docId);
  }

  if (
    nextAwarded.length === awarded.length &&
    nextUnlocked.length === unlocked.length
  ) {
    return state;
  }

  return {
    ...state,
    lore: {
      ...state.lore,
      awardedDocIds: nextAwarded,
      unlockedDocIds: nextUnlocked,
    },
  };
}
