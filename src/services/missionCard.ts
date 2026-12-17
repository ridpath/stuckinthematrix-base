import type { Level, MemoryTarget } from '../../types';
import { LEVEL_PEDAGOGY } from '../data/levelPedagogy';
import { LEVEL_READING } from '../data/levelReading';
import {
  DEFAULT_EXIT_RULE,
  MISSION_CONTRACTS,
  type MissionContract,
  type MissionPhase,
  type ToolId,
} from '../data/missions/missionContracts';

export { DEFAULT_EXIT_RULE, MISSION_CONTRACTS } from '../data/missions/missionContracts';
export type { MissionContract, MissionPhase, ToolId } from '../data/missions/missionContracts';

export interface MissionCardViewModel {
  levelId: number;
  title: string;
  phase: MissionPhase;
  intendedTool: ToolId;
  alternateTools: ToolId[];
  /** The full level.memoryLayout — never sliced. */
  symbols: MemoryTarget[];
  objectiveLine: string;
  exitRule: string;
  specialRule?: string;
  hint: string;
}

const VALID_TOOLS: readonly ToolId[] = ['scanner', 'hex', 'monitor', 'asm', 'scripting', 'tutor', 'fuzzer'];

const VALID_PHASES: readonly MissionPhase[] = [
  'RECON',
  'MEMORY PATCH',
  'TRACE',
  'EXPLOIT',
  'AUTOMATION',
  'FUZZ',
  'ANALYSIS',
];

function fallbackContract(level: Level): MissionContract {
  return {
    levelId: level.id,
    phase: 'RECON',
    intendedTool: 'scanner',
    alternateTools: [],
    objectiveLine: level.description,
    exitRule: DEFAULT_EXIT_RULE,
    spoilerValues: [],
  };
}

/**
 * Build the card the briefing renders. A missing contract must never crash the
 * game: it degrades to a scanner/RECON card whose objective is the level's own
 * description. The symbol list is always the level's full declared layout.
 */
export function missionCardFor(level: Level): MissionCardViewModel {
  const contract = MISSION_CONTRACTS[level.id] ?? fallbackContract(level);
  return {
    levelId: level.id,
    title: level.title,
    phase: contract.phase,
    intendedTool: contract.intendedTool,
    alternateTools: [...contract.alternateTools],
    symbols: [...(level.memoryLayout ?? [])],
    objectiveLine: contract.objectiveLine,
    exitRule: contract.exitRule,
    specialRule: contract.specialRule,
    hint: level.hint,
  };
}

const ASSIGNMENT = /^([a-z0-9_[\]]+)[=:](.+)$/;

/** Word forms of the small integers that can appear as declared spoilers. */
const NUMBER_WORDS: Record<number, RegExp> = {
  0: /\bzero\b/,
  1: /\b(one|once)\b/,
  2: /\b(two|twice)\b/,
  3: /\bthree\b/,
  4: /\bfour\b/,
  5: /\bfive\b/,
  6: /\bsix\b/,
  7: /\bseven\b/,
  8: /\beight\b/,
  9: /\bnine\b/,
  10: /\bten\b/,
};

/** Lowercase, strip quotes and spaces around = / : so KEY = VALUE === KEY=VALUE. */
export function normalizeLiteral(value: string): string {
  return value
    .toLowerCase()
    .replace(/['"`]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([=:])\s*/g, '$1')
    .trim();
}

/**
 * Finds `token` in `text` as a whole identifier/value, not as a substring of a
 * longer identifier. This keeps field names like OVERFLOW_DETECT or
 * SHELLCODE_LENGTH from counting as a leak of the values OVERFLOW/SHELLCODE
 * (and stops "100" matching inside "1000").
 */
function includesToken(text: string, token: string): boolean {
  if (!token) return false;
  const isIdent = (ch: string) => /[a-z0-9_]/.test(ch);
  const tokenStartsIdent = isIdent(token[0]);
  const tokenEndsIdent = isIdent(token[token.length - 1]);
  let index = text.indexOf(token);
  while (index !== -1) {
    const before = index > 0 ? text[index - 1] : '';
    const after = index + token.length < text.length ? text[index + token.length] : '';
    if (
      (!tokenStartsIdent || !before || !isIdent(before)) &&
      (!tokenEndsIdent || !after || !isIdent(after))
    ) {
      return true;
    }
    index = text.indexOf(token, index + 1);
  }
  return false;
}

/**
 * Does `haystack` give away the winning literal `needle`?
 *
 * Contracts spell spoilers as `KEY = VALUE`; hints use every formatting variant
 * (`KEY=VALUE`, `KEY: VALUE`, or prose). We compare the normalised whole
 * literal, then the value token itself: the field name is stripped first so a
 * value like ROOT does not match its own key ROOT_PAYLOAD. A value in the same
 * clause as the key also counts. Values shorter than three characters are only
 * matched in an assignment or near their key, never as bare noise.
 */
export function containsLiteral(haystack: string, needle: string): boolean {
  const h = normalizeLiteral(haystack);
  const n = normalizeLiteral(needle);
  if (!n) return false;
  if (h.includes(n)) return true;

  const assignment = n.match(ASSIGNMENT);
  if (!assignment) {
    return n.length >= 3 && includesToken(h, n);
  }

  const [, key, value] = assignment;
  if (!value) return false;

  // A one-digit spoiler can be spelled as a word ("twice" for FREE_COUNT=2,
  // "six-gadget" for ROP_LENGTH=6). Check that form across the whole text.
  if (/^\d+$/.test(value)) {
    const word = NUMBER_WORDS[Number(value)];
    if (word && word.test(h)) return true;
  }

  // Strip the field name before searching for a bare value token:
  // "ROOT_PAYLOAD" must not satisfy the ROOT value by itself.
  const withoutKey = h.split(key).join(' ');
  if (value.length >= 3 && includesToken(withoutKey, value)) return true;

  // Prose form: "set EIP_VALUE to 0x41414141" has no `=` between them, so check
  // the value token inside the same clause after an occurrence of the key.
  let keyIndex = h.indexOf(key);
  while (keyIndex !== -1) {
    // Start after the key: ROOT_PAYLOAD must not satisfy the ROOT value itself.
    const clause = h.slice(keyIndex + key.length, keyIndex + key.length + 80);
    if (includesToken(clause, value)) return true;
    keyIndex = h.indexOf(key, keyIndex + key.length);
  }

  return false;
}

/**
 * Returns human-readable problems; an empty array means every regular level has
 * a complete, non-contradictory, spoiler-free contract.
 */
export function validateMissionContracts(levels: Level[]): string[] {
  const errors: string[] = [];
  const levelIds = new Set(levels.map((level) => level.id));

  for (const level of levels) {
    const contract = MISSION_CONTRACTS[level.id];
    if (!contract) {
      errors.push(`Level ${level.id}: missing mission contract.`);
      continue;
    }

    if (contract.levelId !== level.id) {
      errors.push(`Level ${level.id}: contract is keyed to level ${contract.levelId}.`);
    }
    if (!VALID_TOOLS.includes(contract.intendedTool)) {
      errors.push(`Level ${level.id}: invalid intended tool "${contract.intendedTool}".`);
    }
    if (!VALID_PHASES.includes(contract.phase)) {
      errors.push(`Level ${level.id}: invalid phase "${contract.phase}".`);
    }
    if (!contract.objectiveLine || !contract.objectiveLine.trim()) {
      errors.push(`Level ${level.id}: missing objectiveLine.`);
    }
    if (!contract.exitRule || !contract.exitRule.trim()) {
      errors.push(`Level ${level.id}: missing exitRule.`);
    }
    if (contract.alternateTools.includes(contract.intendedTool)) {
      errors.push(`Level ${level.id}: alternateTools repeats the intended tool.`);
    }
    for (const alt of contract.alternateTools) {
      if (!VALID_TOOLS.includes(alt)) {
        errors.push(`Level ${level.id}: invalid alternate tool "${alt}".`);
      }
    }
    if (new Set(contract.alternateTools).size !== contract.alternateTools.length) {
      errors.push(`Level ${level.id}: duplicate alternate tool.`);
    }

    for (const value of contract.spoilerValues) {
      if (!value || !value.trim()) {
        errors.push(`Level ${level.id}: empty spoiler value.`);
        continue;
      }
      if (containsLiteral(level.description, value)) {
        errors.push(`Level ${level.id}: description leaks spoiler value "${value}".`);
      }
      if (containsLiteral(level.hint, value)) {
        errors.push(`Level ${level.id}: hint leaks spoiler value "${value}".`);
      }
      const pedagogy = LEVEL_PEDAGOGY[level.id];
      if (pedagogy) {
        const preCompletion: Array<[string, string]> = [
          ['brief.hint', pedagogy.brief.hint],
          ['brief.context', pedagogy.brief.context],
          ['hint ladder 0', pedagogy.hints[0]],
          ['hint ladder 1', pedagogy.hints[1]],
          ['hint ladder 2', pedagogy.hints[2]],
          ['Overfien IRC hint 0', pedagogy.irc.overfien[0]],
          ['Overfien IRC hint 1', pedagogy.irc.overfien[1]],
          ['Vulgar IRC hint 0', pedagogy.irc.vulgar[0]],
          ['Vulgar IRC hint 1', pedagogy.irc.vulgar[1]],
        ];
        for (const [field, text] of preCompletion) {
          if (containsLiteral(text, value)) {
            errors.push(`Level ${level.id}: ${field} leaks spoiler value "${value}".`);
          }
        }
        for (const ref of LEVEL_READING[level.id]?.history ?? []) {
          const label = `Phrack #${ref.issue} · ${ref.title} — ${ref.author}`;
          if (containsLiteral(label, value)) {
            errors.push(
              `Level ${level.id}: History reading "${ref.title}" leaks spoiler value "${value}".`,
            );
          }
        }
      }
      if (containsLiteral(contract.objectiveLine, value)) {
        errors.push(`Level ${level.id}: objectiveLine leaks spoiler value "${value}".`);
      }
      if (containsLiteral(contract.exitRule, value)) {
        errors.push(`Level ${level.id}: exitRule leaks spoiler value "${value}".`);
      }
      if (contract.specialRule && containsLiteral(contract.specialRule, value)) {
        errors.push(`Level ${level.id}: specialRule leaks spoiler value "${value}".`);
      }
    }
  }

  for (const key of Object.keys(MISSION_CONTRACTS)) {
    const id = Number(key);
    if (!levelIds.has(id)) {
      errors.push(`Contract ${id} has no matching level.`);
    }
  }

  return errors;
}
