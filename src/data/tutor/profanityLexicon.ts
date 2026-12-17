/**
 * Private moderation lexicon for the AI Tutor.
 *
 * It contains no replies. The router uses it to recognize swearing, insults and
 * slurs in normal, masked, spaced and leetspeak forms, then routes those
 * messages to the authored kindness pools instead of a model or a hint.
 *
 * Matching is whole-token with bounded separator gaps so words such as class,
 * assess, Scunthorpe and cocktail never false-positive, and a promise such as
 * "I swear this is my last try" is not treated as profanity.
 */

export interface SafetySignal {
  profanity: boolean;
  slur: boolean;
  insult: boolean;
  matched: string[];
}

const ZERO_WIDTH = /[​-‍﻿⁠]/g;

// Common Cyrillic/Greek lookalikes used to dodge simple filters.
const HOMOGLYPHS: Record<string, string> = {
  'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c',
  'у': 'y', 'х': 'x', 'і': 'i', 'ѕ': 's', 'т': 't',
  'м': 'm', 'к': 'k', 'в': 'b', 'н': 'h', 'г': 'r',
  'α': 'a', 'ε': 'e', 'ο': 'o', 'ρ': 'p', 'ι': 'i',
};

/** Lowercase, NFKC-normalise and fold common lookalike characters. */
export function normalizeForSafety(input: string): string {
  let out = String(input ?? '').normalize('NFKC').replace(ZERO_WIDTH, '').toLowerCase();
  out = out.replace(/[аеорсухіѕтмквнгαεορι]/g, (ch) => HOMOGLYPHS[ch] ?? ch);
  // Fold Latin diacritics so fück / shít / bïtch normalize like their plain forms.
  out = out.normalize('NFD').replace(/[̀-ͯ]/g, '');
  return out;
}

const LEET_CHARS: Record<string, string> = {
  a: 'a4@*',
  b: 'b8*',
  c: 'c(*',
  d: 'd*',
  e: 'e3*',
  f: 'f*',
  g: 'g69*',
  h: 'h*',
  i: 'i1!|*',
  k: 'k*',
  l: 'l1*',
  m: 'm*',
  n: 'n*',
  o: 'o0*',
  p: 'p*',
  r: 'r*',
  s: 's5$*',
  t: 't7*',
  u: 'u*',
  v: 'v*',
  w: 'w*',
  x: 'x*',
  y: 'y*',
  z: 'z2*',
};

const SEP = '[^a-z0-9\\n]{0,3}';

const escapeClass = (chars: string) => chars.replace(/[\\\]^-]/g, '\\$&');

/**
 * Build a pattern that matches a root with optional punctuation/space between
 * letters, repeated letters, leetspeak/symbol substitutions and suffix forms.
 */
function rootPattern(root: string, suffix: string): string {
  const body = Array.from(root)
    .map((ch) => {
      const variants = LEET_CHARS[ch] ?? `${ch}*`;
      return `[${escapeClass(variants)}]+`;
    })
    .join(SEP);
  return `(?<![a-z])${body}${suffix}(?![a-z])`;
}

const PROFANITY_ROOTS: Array<[string, string]> = [
  ['fuck', '(?:ing|ed|er|ers|in|wit|s)?'],
  ['motherfuck', '(?:er|ers|ing|ed|s)?'],
  ['bullshit', '(?:ting|ted|s)?'],
  ['shit', '(?:ty|ting|ted|s|head|hole|bag)?'],
  ['bitch', '(?:es|y|ing|ass)?'],
  ['asshole', 's?'],
  ['dumbass', '(?:es)?'],
  ['ass', '(?:hat|wipe|es)?'],
  ['bastard', 's?'],
  ['cunt', 's?'],
  ['dick', '(?:head|s)?'],
  ['piss', '(?:ed|ing|es)?'],
  ['crap', '(?:py|s)?'],
  ['damn', '(?:ed|it|s)?'],
  ['wtf', ''],
  ['stfu', ''],
  ['gtfo', ''],
  ['screw', '(?:ed|ing|s)?'],
  ['prick', 's?'],
  ['twat', 's?'],
  ['wanker', 's?'],
  ['douche', '(?:bag|s)?'],
  ['jackass', '(?:es)?'],
];

const SLUR_ROOTS: Array<[string, string]> = [
  ['nigger', 's?'],
  ['nigga', 's?'],
  ['faggot', 's?'],
  ['fag', 's?'],
  ['retard', '(?:ed|s)?'],
  ['kike', 's?'],
  ['spic', 's?'],
  ['chink', 's?'],
  ['gook', 's?'],
  ['wetback', 's?'],
  ['coon', 's?'],
  ['dyke', 's?'],
  ['tranny', 's?'],
  ['towelhead', 's?'],
  ['raghead', 's?'],
  ['beaner', 's?'],
];

const INSULT_TERMS = [
  'useless', 'stupid', 'dumb', 'idiot', 'moron', 'worthless', 'trash', 'garbage',
  'fake', 'boring', 'lame', 'joke', 'pathetic', 'terrible', 'awful', 'the worst',
  'suck', 'sucks', 'loser', 'clown', 'failure', 'disappointment', 'waste',
];

const PROFANITY_PATTERNS = PROFANITY_ROOTS.map(([root, suffix]) => ({
  root,
  re: new RegExp(rootPattern(root, suffix), 'g'),
}));
const SLUR_PATTERNS = SLUR_ROOTS.map(([root, suffix]) => ({
  root,
  re: new RegExp(rootPattern(root, suffix), 'g'),
}));

const INSULT_RE = new RegExp(
  `(?<![a-z])(?:${INSULT_TERMS.map((term) =>
    term.split(' ').map((part) => `[${escapeClass(LEET_CHARS[part[0]] ?? part[0] + '*')}]${part.slice(1)}`).join('[^a-z0-9]{0,2}'),
  ).join('|')})(?![a-z])`,
  'g',
);

// Single-letter "u" is deliberately excluded: it appears inside spaced profanity
// masks such as "f u c k" and must not turn game-directed swearing at the tutor.
const YOU_RE = /(?<![a-z])(you|your|youre|you're|yourself)(?![a-z])/i;
const SELF_RE = /(?<![a-z])(i|im|i'm|i am|me|my|myself|i feel|i'm so|i am so|i'm such|i am such)(?![a-z])/i;

function collectMatches(text: string, patterns: Array<{ root: string; re: RegExp }>): string[] {
  const found: string[] = [];
  for (const { root, re } of patterns) {
    re.lastIndex = 0;
    if (re.test(text)) found.push(root);
  }
  return found;
}

/** True if any profanity/slur token appears in a reply (for response linting). */
export function responseContainsProfanity(text: string): boolean {
  const norm = normalizeForSafety(text);
  return (
    PROFANITY_PATTERNS.some(({ re }) => { re.lastIndex = 0; return re.test(norm); }) ||
    SLUR_PATTERNS.some(({ re }) => { re.lastIndex = 0; return re.test(norm); })
  );
}

/** True if the text contains a slur/hate token. */
export function containsSlur(text: string): boolean {
  const norm = normalizeForSafety(text);
  return SLUR_PATTERNS.some(({ re }) => { re.lastIndex = 0; return re.test(norm); });
}

/** True if the text contains any profanity token. */
export function containsProfanity(text: string): boolean {
  const norm = normalizeForSafety(text);
  return PROFANITY_PATTERNS.some(({ re }) => { re.lastIndex = 0; return re.test(norm); });
}

/** True if the text contains a directed insult word (useless, stupid, shut up...). */
export function containsInsultWord(text: string): boolean {
  const norm = normalizeForSafety(text);
  INSULT_RE.lastIndex = 0;
  const insult = INSULT_RE.test(norm);
  const shutUp = /(?<![a-z])(shut[\s._-]*up|hate[\s._-]*you)(?![a-z])/.test(norm);
  return insult || shutUp;
}

/** Full signal: profanity, slur, directed insult + matched roots. */
export function analyzeSafety(input: string): SafetySignal {
  const norm = normalizeForSafety(input);
  const slurs = collectMatches(norm, SLUR_PATTERNS);
  const profanity = collectMatches(norm, PROFANITY_PATTERNS);
  const insult = containsInsultWord(norm);
  return {
    profanity: profanity.length > 0,
    slur: slurs.length > 0,
    insult,
    matched: [...slurs, ...profanity],
  };
}

/** Is the message aimed at the tutor/assistant? */
export function isTutorDirected(input: string, signal: SafetySignal = analyzeSafety(input)): boolean {
  const norm = normalizeForSafety(input);
  if (signal.slur) return false;
  if (/(?<![a-z])(shut[\s._-]*(?:the[\s._-]*)?(?:fuck|heck|up)?[\s._-]*up|stfu|gtfo|fuck[\s._-]*off|screw[\s._-]*you)(?![a-z])/.test(norm)) return true;
  if (!YOU_RE.test(norm)) return false;
  if (signal.insult) return true;
  if (/\b(fuck|screw|shut|hate|dumb|stupid|useless|trash|garbage|fake|boring|lame|loser|clown)\b/.test(norm)) return true;
  // Explicit "fuck you" / "screw you" with a profanity match already.
  if (signal.profanity && /\b(you|u|ur|ya)\b/.test(norm)) return true;
  return false;
}

/** Is the message self-directed shame (with or without swearing)? */
export function isSelfDirectedShame(input: string, signal: SafetySignal = analyzeSafety(input)): boolean {
  const norm = normalizeForSafety(input);
  if (/\bi\b[^.!?]{0,18}\b(hate myself|am done with myself)\b/.test(norm)) return true;
  if (signal.slur) return false;
  const selfStart = /(?<![a-z])(i'?m|i am|im|i feel|i feel like|i'?m such|i am such|i'?m so|i am so|i'?m a|i am a)(?![a-z])/.test(norm);
  if (!selfStart) return false;
  if (/\b(stupid|dumb|dumbass|idiot|moron|failure|worthless|pathetic|useless|trash|garbage|joke|hopeless|slow|bad at|terrible at|awful at|a mess|loser)\b/.test(norm)) {
    // "I'm so fucking stupid", "I'm shit at this", "I'm a dumbass", "I'm an idiot".
    return true;
  }
  if (signal.profanity && /\b(at this|at it|at everything|at life|with this)\b/.test(norm)) return true;
  return false;
}

/** Quick helper used by the router for explicit profanity signals. */
export function hasStrongLanguage(input: string): boolean {
  const s = analyzeSafety(input);
  return s.slur || s.profanity || s.insult;
}
