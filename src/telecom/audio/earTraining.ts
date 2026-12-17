import { AUDIO_MANIFEST, type LineType } from '../../data/audio/manifest';

/**
 * Ear-training helpers for the Phreaking Lab. These are pure answer checks: no
 * audio element, no UI and no guesses. A wrong answer is simply false.
 */

/**
 * Returns true only when the manifest classifies `audioId` as `answer`.
 * Unknown ids and unknown answers are false. Answers are matched
 * case-insensitively so a UI can pass either the canonical type or a
 * display-cased label.
 */
export function identifyLineType(audioId: string, answer: LineType): boolean {
  if (typeof audioId !== 'string' || typeof answer !== 'string') return false;
  const entry = AUDIO_MANIFEST.find((candidate) => candidate.id === audioId);
  if (!entry) return false;
  return entry.lineType === answer.trim().toLowerCase();
}

/**
 * Compares a reproduced tone sequence with the expected sequence.
 *
 * Order and length must match exactly. Tokens are trimmed and compared
 * case-insensitively ('KP' equals 'kp'). Empty or malformed sequences fail
 * closed rather than accepting a partial answer.
 */
export function reproduceToneSequence(expected: string[], input: string[]): boolean {
  if (!Array.isArray(expected) || !Array.isArray(input)) return false;
  if (expected.length === 0 || expected.length !== input.length) return false;

  for (let index = 0; index < expected.length; index += 1) {
    const expectedToken = normalizeToneToken(expected[index]);
    const inputToken = normalizeToneToken(input[index]);
    if (expectedToken === null || inputToken === null) return false;
    if (expectedToken !== inputToken) return false;
  }

  return true;
}

/** Normalises one tone token; null means the token cannot be part of a gate. */
function normalizeToneToken(token: unknown): string | null {
  if (typeof token !== 'string') return null;
  const normalized = token.trim().toLowerCase();
  return normalized.length > 0 ? normalized : null;
}
