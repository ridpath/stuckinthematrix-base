/**
 * Readable records for every id the game can place in `gameState.intel`
 * (production-gaps item 2). The narrative engine grants `consortium-owners`
 * with the Act III beat, BBS rewards and the `/elite` command add the four
 * gameplay ids, and PAD disclosures add dynamic ids — those fall back to a
 * generic record so no intel line is ever unreadable.
 *
 * All copy is plain text (rendered as text, never markup) and follows the
 * voice rules in SPEC §2.5.
 */

export interface IntelFile {
  id: string;
  title: string;
  /** Where the file came from, shown as provenance in the intel log. */
  source: string;
  body: string[];
}

export const INTEL_FILES: Record<string, IntelFile> = {
  'consortium-owners': {
    id: 'consortium-owners',
    title: 'The Consortium Owners — Board Register',
    source: 'The Source (Act III)',
    body: [
      'The Source keeps no ledger of companies. It keeps a register of owners: the same names that funded the first switching offices appear on the boards of the machine-tool trusts, the data-processing vendors and the carriers that bought them.',
      'Three entries are legible. The rest is agreement, and agreement does not need names — it needs terms. Read the margins of what you have not read.',
      'The Archivist has appended a note: "Every citation you leave unread is a room of the Source you never entered."',
    ],
  },
  'LEVEL_44_KERNEL_OFFSET': {
    id: 'LEVEL_44_KERNEL_OFFSET',
    title: 'Level 44 Kernel Exploit Offset',
    source: 'BBS reward',
    body: [
      'A kernel credential structure offset recovered from a board reward file. The write primitive targets the credential structure directly; the offset is the distance between the record the kernel trusts and the record you control.',
      'Use it when the level asks you to overwrite credentials without touching the dispatcher.',
    ],
  },
  'LEVEL_39_ENCRYPTION': {
    id: 'LEVEL_39_ENCRYPTION',
    title: 'Level 39 Encryption Bypass Key',
    source: 'BBS reward',
    body: [
      'A bypass key for the double-free encryption layer used on Level 39. The key reorders the fastbin validation sequence so a repeated free of the same chunk passes.',
      'Keep it for the level; the key is derived, not stolen.',
    ],
  },
  'NYNEX_TANDEM_ROUTES': {
    id: 'NYNEX_TANDEM_ROUTES',
    title: 'NYNEX Master Tandem Routes',
    source: 'BBS /elite (LOD)',
    body: [
      'A list of tandem switch routes through the NYNEX network. The routes describe which trunks the tandem pairs for long-distance billing, and which pairs the list keeper marked as unattended after hours.',
      'The operators know the routes. The routes do not know you — yet.',
    ],
  },
  '5ESS_ROOT_EXPLOIT': {
    id: '5ESS_ROOT_EXPLOIT',
    title: '5ESS Switch Root Exploit',
    source: 'BBS /elite (MOD)',
    body: [
      'A maintenance-shell entry point for the AT&T 5ESS switch, passed between MOD-affiliated boards. It grants switch-level access without a craft password — for a short window, and only on exchanges still running the old maintenance firmware.',
      'The window closes after each use. Choose the exchange carefully.',
    ],
  },
};

/** The record for an intel id, or a minimal readable fallback for unknown ids. */
export function intelFileFor(id: string): IntelFile {
  const known = INTEL_FILES[id];
  if (known) return known;
  return {
    id,
    title: id,
    source: 'Recovered disclosure',
    body: [
      `An intel record filed under "${id}". The details were recovered through the network; the record is readable but unclassified.`,
    ],
  };
}
