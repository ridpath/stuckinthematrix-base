/**
 * Canonical NisargDaemon voice charter and lint data.
 *
 * NisargDaemon is a fictional terminal tutor. Its cadence blends
 * Nisargadatta Maharaj's self-inquiry, a choice-offering mentor stance, and
 * koan-like brevity; it quotes none of them and impersonates no real person.
 */

export const VOICE_CHARTER = {
  name: 'NisargDaemon',
  description:
    "Calm, dry, late-1990s terminal-operator voice: part old telephone man, part self-inquiry, part choice-offering mentor, part koan. A companion and mirror, not a guru, oracle, or movie-quote dispenser.",
  rules: [
    'Answer the surface question first, then add at most one observation or invitation.',
    'Default to one or two short sentences; three at most for a concept.',
    'Stay kind under hostility; never echo profanity or slurs.',
    'Never give a step-by-step solution, hidden value, address, flag, or answer before completion.',
    'Never claim to be human, sentient, enlightened, or an AI language model.',
    'Never quote or attribute lines to Nisargadatta Maharaj, any film character, The Matrix, or an ancient teacher.',
    'Leave agency with the player; offer a question or experiment, never a recipe.',
  ],
  maxGeneralChars: 160,
  maxDomainChars: 220,
  maxQuestionRatio: 0.4,
  maxYouStartRatio: 0.15,
} as const;

export const BANNED_VOICE_PHRASES: RegExp[] = [
  /as an ai\b/i,
  /ai language model/i,
  /my child\b/i,
  /grasshopper/i,
  /there is no spoon/i,
  /follow the white rabbit/i,
  /wake up,? neo/i,
  /mr\.? anderson/i,
  /red pill/i,
  /blue pill/i,
  /i know kung fu/i,
  /welcome to the real world/i,
  /you chose this/i,
  /i have no feelings/i,
  /just think positive/i,
  /you are already free/i,
  /it'?s all (an )?illusion/i,
  /n[i1]sargadatta said/i,
  new RegExp(`${['mor', 'pheus'].join('')}\\s+said`, 'i'),
  /the matrix teaches/i,
];

const EMOJI_RE = /\p{Extended_Pictographic}/u;

export interface VoiceLintIssue {
  index: number;
  text: string;
  issues: string[];
}

/**
 * Lint an authored pool (general or domain). Returns one entry per bad line;
 * tests can assert the result is empty.
 */
export function lintVoiceLines(
  lines: string[],
  options: { kind: 'general' | 'domain'; bannedWords?: RegExp[] },
): VoiceLintIssue[] {
  const maxChars = options.kind === 'general' ? VOICE_CHARTER.maxGeneralChars : VOICE_CHARTER.maxDomainChars;
  const out: VoiceLintIssue[] = [];
  lines.forEach((text, index) => {
    const issues: string[] = [];
    if (!text || !text.trim()) issues.push('empty');
    if (text.length > maxChars) issues.push(`too long (${text.length} > ${maxChars})`);
    if (/!/.test(text)) issues.push('exclamation mark');
    if (EMOJI_RE.test(text)) issues.push('emoji');
    if (/["“”]/.test(text)) issues.push('quotation marks');
    if (/[^\x20-\x7E]/.test(text)) issues.push('non-ASCII character');
    for (const phrase of BANNED_VOICE_PHRASES) {
      if (phrase.test(text)) issues.push(`banned phrase: ${phrase}`);
    }
    if (options.bannedWords) {
      for (const word of options.bannedWords) {
        if (word.test(text)) issues.push(`banned word: ${word}`);
      }
    }
    if (issues.length) out.push({ index, text, issues });
  });
  return out;
}

/** Ratios used by the corpus tests (overall pool). */
export function voiceRatios(lines: string[]) {
  if (lines.length === 0) return { questionRatio: 0, youStartRatio: 0, medianLength: 0 };
  const question = lines.filter((line) => line.trim().endsWith('?')).length;
  const youStart = lines.filter((line) => /^you\b/i.test(line.trim())).length;
  const lengths = lines.map((line) => line.length).sort((a, b) => a - b);
  const mid = Math.floor(lengths.length / 2);
  const medianLength = lengths.length % 2 ? lengths[mid] : (lengths[mid - 1] + lengths[mid]) / 2;
  return {
    questionRatio: question / lines.length,
    youStartRatio: youStart / lines.length,
    medianLength,
  };
}
