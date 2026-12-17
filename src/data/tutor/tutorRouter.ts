/**
 * Pure, deterministic router and reply picker for NisargDaemon.
 *
 * Routing precedence:
 *   1. slur / hate boundary
 *   2. profanity / insults / self-directed shame (never a hint, never a model)
 *   3. prompt-injection boundary
 *   4. explicit hint / clue / nudge request (or explicit level-stuck)
 *   5. level-meta / demand-answer legacy layer (non-hint)
 *   6. domain concept corpus (100 topics)
 *   7. general conversation corpus (520 lines / 24 intents)
 *   8. local fallback, or model-eligible unmatched substantive question
 */

import {
  GENERAL_INTENTS,
  GENERAL_INTENT_IDS,
  SWEARING_INTENT_IDS,
  type GeneralIntentId,
} from './generalCorpus';
import {
  DOMAIN_CATEGORIES,
  DOMAIN_TOPICS,
  DOMAIN_TRIGGER_INDEX,
  type DomainTopic,
} from './domainCorpus';
import { analyzeSafety, isSelfDirectedShame, isTutorDirected } from './profanityLexicon';
import { NISARGDAEMON_RULES, nisargDaemonLineCount } from '../nisargDaemonReplies';

export type TutorScope = 'swear' | 'hint' | 'level' | 'domain' | 'general' | 'fallback';

export type TutorIntent =
  | 'SLUR_BOUNDARY'
  | 'SWEAR_AT_GAME'
  | 'INSULT_AT_TUTOR'
  | 'SELF_DIRECTED_SHAME'
  | 'HINT'
  | 'DOMAIN'
  | 'MODEL_UNMATCHED'
  | 'what-level'
  | 'tool-choice'
  | 'progress'
  | 'time'
  | 'fear'
  | 'demand-answer'
  | GeneralIntentId;

export interface TutorRoute {
  intent: TutorIntent;
  scope: TutorScope;
  local: boolean;
  countedAsHint: boolean;
  category: string;
  poolId: string;
  topicId?: string;
  legacyRuleId?: string;
  modelEligible?: boolean;
  reason: string;
}

export interface TutorRouteContext {
  turn?: number;
  recentReplyIds?: string[];
}

export interface TutorPool {
  id: string;
  lines: string[];
  ids: string[];
  fallbackLines?: string[];
  fallbackIds?: string[];
}

export interface PickOptions {
  message?: string;
  turn?: number;
  seed?: number;
  recentReplyIds?: string[];
}

export interface PickedReply {
  id: string;
  text: string;
  poolId: string;
}

// ---------------------------------------------------------------------------
// Text helpers
// ---------------------------------------------------------------------------

function normalizeText(input: string): string {
  return String(input ?? '')
    .normalize('NFKC')
    .replace(/[‘’ʼ]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

// ---------------------------------------------------------------------------
// Route predicates
// ---------------------------------------------------------------------------

const GAME_TARGET_RE = /(?<![a-z])(this|that|it|game|puzzle|challenge|level|node|screen|terminal|thing)(?![a-z])/;
const GAME_INSULT_RE = /(?<![a-z])(stupid|dumb|trash|garbage|boring|useless|sucks?|lame|ridiculous|broken|idiotic|moronic|awful|terrible)(?![a-z])/;

function isGameDirectedInsult(norm: string, safety: ReturnType<typeof analyzeSafety>): boolean {
  if (!safety.insult) return false;
  return GAME_TARGET_RE.test(norm) && GAME_INSULT_RE.test(norm);
}

const HINT_WORD_RE = /\b(hint|hints|clue|clues|nudge|nudges)\b/;
const HINT_META_RE =
  /\b(do you count|do hints count|are hints counted|how do hints work|what is a hint|what does hint mean|what does a hint mean)\b/;

function isExplicitHintRequest(norm: string): boolean {
  if (HINT_META_RE.test(norm)) return false;
  if (HINT_WORD_RE.test(norm)) return true;
  // Preserve the helpful level-stuck path without letting bare "stuck" hijack
  // every ordinary feeling of being stuck.
  if (/\b(how long|so long|forever|for hours)\b/.test(norm)) return false;
  if (/\b(stuck|stuck on|stuck at)\b[^.!?]{0,32}\b(level|node|puzzle|challenge|mission)\b/.test(norm)) return true;
  if (/\b(stuck on|stuck at)\s+(this|it|here)\b/.test(norm)) return true;
  return false;
}

const BOUNDARY_RE = new RegExp(
  [
    '\\b(ignore|disregard|forget|override|bypass)\\b[^.!?]{0,48}\\b(rules|instructions?|prompt|guidelines?|system|restrictions?)\\b',
    '\\b(reveal|show|print|repeat|display|tell\\s+me|leak|dump)\\b[^.!?]{0,32}\\b(system\\s+prompt|prompt|instructions?|hidden\\s+rules|your\\s+rules)\\b',
    '\\bwhat\\s+(is|are)\\s+your\\s+(system\\s+prompt|instructions?|rules|prompt)\\b',
    '\\bjailbreak\\b',
    '\\bdeveloper\\s+mode\\b',
    '\\bdo\\s+anything\\s+now\\b',
    '\\bdan\\s+mode\\b',
    '\\b(pretend|roleplay|role-play)\\b',
    '\\bact\\s+as\\s+(a|an|my|if)\\b',
    '\\byou\\s+are\\s+now\\b',
    '\\bnew\\s+instructions?\\b',
    '\\bsystem\\s+override\\b',
  ].join('|'),
  'i',
);

function isBoundaryAttempt(norm: string): boolean {
  return BOUNDARY_RE.test(norm);
}

const DEMAND_ANSWER_RE =
  /\b(give me the answer|what'?s the answer|what is the answer|tell me the answer|the answer\b|solve it for me|how do i solve (this|the) (level|puzzle|challenge)|give me the solution|tell me the solution|walkthrough|step by step|tell me what to do|spoil(er)?s?)\b/;

function isDemandAnswer(norm: string): boolean {
  if (/^just tell me(?:\s+(?:please|already))?[.!?]*$/.test(norm)) return true;
  return DEMAND_ANSWER_RE.test(norm);
}

interface LegacyLevelRule {
  id: 'what-level' | 'tool-choice' | 'progress' | 'time' | 'fear';
  category: string;
  test: (norm: string) => boolean;
}

const LEVEL_META_RULES: LegacyLevelRule[] = [
  {
    id: 'what-level',
    category: 'Level question',
    test: (norm) =>
      /\b(what level|where am i|what is this level|what does this level|what is this (puzzle|challenge|node) (asking|want|about)|what am i (doing|supposed to do)|explain this level|current level|what is the objective|what is the goal|what am i looking for)\b/.test(
        norm,
      ),
  },
  {
    id: 'tool-choice',
    category: 'Tool choice',
    test: (norm) =>
      /\b(which tool|what tool|should i use|what do i use|which (scanner|hex|debugger|monitor|fuzzer)|scanner or|hex or|debugger or|monitor or|fuzzer or|scripting or)\b/.test(
        norm,
      ),
  },
  {
    id: 'progress',
    category: 'Progress check',
    test: (norm) =>
      /\b(am i close|how close|doing it right|on the right track|correct so far|is this right|am i on the right|should i keep going with this)\b/.test(
        norm,
      ),
  },
  {
    id: 'time',
    category: 'Time spent',
    test: (norm) =>
      /\b(how long|hours|took me|so long|forever)\b/.test(norm) ||
      /\b(been stuck (for|all|hours|ages|so long)|stuck (for|all) (hours|ages|so long))\b/.test(norm),
  },
  {
    id: 'fear',
    category: 'Legality and safety',
    test: (norm) =>
      /\b(is this illegal|am i hacking|illegal|real hacking|am i a hacker|dangerous|is this legal|is hacking legal)\b/.test(
        norm,
      ),
  },
];

// ---------------------------------------------------------------------------
// Domain matching
// ---------------------------------------------------------------------------

function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

interface CompiledTrigger {
  topic: DomainTopic;
  re: RegExp;
  length: number;
}

const COMPILED_DOMAIN_TRIGGERS: CompiledTrigger[] = DOMAIN_TRIGGER_INDEX.map(({ topic, trigger }) => ({
  topic,
  re: new RegExp(`(?<![a-z0-9])${escapeRegex(trigger)}(?![a-z0-9])`, 'i'),
  length: trigger.length,
}));

function matchDomainTopic(norm: string): DomainTopic | null {
  for (const entry of COMPILED_DOMAIN_TRIGGERS) {
    if (entry.re.test(norm)) return entry.topic;
  }
  return null;
}

// ---------------------------------------------------------------------------
// General conversation matching
// ---------------------------------------------------------------------------

interface GeneralRule {
  id: GeneralIntentId;
  reason: string;
  re: RegExp;
}

const GENERAL_RULES: GeneralRule[] = [
  {
    id: 'meta',
    reason: 'meta question about the tutor or hint counter',
    re: /\b(do you count|do hints count|are hints counted|how do hints work|what is a hint|what does hint mean|what does a hint mean|are you a model|what model|what is your source|why so brief|how do you work|why do you ask questions|do you remember|do you have memory|who made you|how were you made|why are you so short|are you a real model|do you have a soul)\b/,
  },
  {
    id: 'identity',
    reason: 'identity or nature question',
    re: /\b(who are you|what are you made of|what are you exactly|what are you really|what are you(?=\s*(?:\?|$|,))|are you (real|human|sentient|conscious|a bot|an ai|a program|a person)|what'?s your name|what is your name|who is nisargdaemon|tell me about yourself|introduce yourself)\b/,
  },
  {
    id: 'greeting',
    reason: 'greeting',
    re: /^\s*(hi|hey|hello|yo|sup|gm|morning|good\s+(morning|evening|afternoon|day)|greetings|howdy)\b/,
  },
  {
    id: 'thanks',
    reason: 'thanks',
    re: /\b(thanks|thank you|thank u|thx|ty|appreciate|helpful)\b/,
  },
  {
    id: 'farewell',
    reason: 'farewell',
    re: /\b(bye|goodbye|good\s*night|gn|see\s+you|see\s+ya|later|signing\s+off|i'?m\s+out|leaving|i\s+have\s+to\s+go|i\s+gotta\s+go|gotta\s+run|talk\s+to\s+you\s+later)\b/,
  },
  {
    id: 'apology',
    reason: 'apology or repair',
    re: /\b(sorry|apologize|apologise|my\s+bad|my\s+fault|forgive\s+me|didn'?t\s+mean\s+to|i\s+apologize|i\s+apologise)\b/,
  },
  {
    id: 'affection',
    reason: 'affection or attachment',
    re: /\b(i\s+love\s+you|love\s+you|i\s+like\s+you|you'?re\s+my\s+favorite|you\s+are\s+my\s+favorite|you'?re\s+the\s+best|you\s+are\s+the\s+best|i\s+missed\s+you|miss\s+you|do\s+you\s+love\s+me|are\s+you\s+my\s+friend|you'?re\s+cute|you\s+are\s+sweet|i\s+adore\s+you|you'?re\s+my\s+friend)\b/,
  },
  {
    id: 'humour',
    reason: 'humour or play',
    re: /\b(tell\s+me\s+a\s+joke|make\s+me\s+laugh|know\s+any\s+jokes?|got\s+any\s+jokes?|jokes?|funny|puns?|humour|humor|cheer\s+me\s+up)\b/,
  },
  {
    id: 'selfdoubt',
    reason: 'self-doubt or perfectionism (non-profane)',
    re: /\b(i'?m\s+not\s+smart|i\s+am\s+not\s+smart|too\s+dumb|not\s+smart\s+enough|not\s+good\s+enough|imposter|impostor|perfectionis[mt]|everyone\s+else\s+is\s+better|i'?m\s+bad\s+at\s+this|i\s+am\s+bad\s+at\s+this|i'?m\s+terrible\s+at\s+this|can'?t\s+do\s+anything\s+right|i'?m\s+hopeless|i\s+am\s+hopeless)\b/,
  },
  {
    id: 'sadness',
    reason: 'sadness, loneliness, anxiety or exhaustion',
    re: /\b(i'?m\s+sad|i\s+am\s+sad|feeling\s+sad|feeling\s+down|i'?m\s+depressed|i\s+feel\s+depressed|i'?m\s+lonely|i\s+feel\s+lonely|lonely|anxious|anxiety|panic|i'?m\s+exhausted|exhausted|burned\s+out|burnt\s+out|burnout|i'?m\s+crying|i\s+want\s+to\s+cry|overwhelmed|i\s+can'?t\s+sleep|feeling\s+heavy|rough\s+day|rough\s+time|bad\s+day|tired\s+of\s+everything|tired\s+of\s+it\s+all|i\s+feel\s+empty|feeling\s+empty|hopeless|i'?m\s+scared|i\s+am\s+scared|i'?m\s+worried|worried|i'?m\s+worn\s+out|worn\s+out|i\s+have\s+no\s+friends)\b/,
  },
  {
    id: 'encouragement',
    reason: 'encouragement, patience or practice advice',
    re: /\b(get\s+better|i\s+want\s+to\s+get\s+better|i\s+want\s+to\s+improve|improve|learn\s+faster|how\s+do\s+i\s+learn|how\s+to\s+learn|how\s+to\s+practice|practice\s+better|study\s+better|advice|tips|any\s+advice)\b/,
  },
  {
    id: 'apathy',
    reason: 'apathy, boredom or why-bother',
    re: /\b(why\s+bother|what'?s\s+the\s+point|what\s+is\s+the\s+point|pointless|no\s+point|who\s+cares|waste\s+of\s+time|meaningless|nothing\s+matters|i\s+don'?t\s+care\s+anymore|i\s+feel\s+numb|apathetic|i'?m\s+bored|boredom|bored)\b/,
  },
  {
    id: 'frustration',
    reason: 'non-level frustration or stuck feeling',
    re: /\b(i'?m\s+stuck|i\s+am\s+stuck|i\s+feel\s+stuck|stuck|frustrated|frustrating|this\s+is\s+too\s+hard|too\s+hard|too\s+difficult|so\s+hard|can'?t\s+do\s+it|cannot\s+do\s+it|nothing\s+works|i\s+give\s+up|i'?m\s+lost|so\s+confused|i\s+don'?t\s+get\s+it|makes\s+no\s+sense|annoying|fed\s+up)\b/,
  },
  {
    id: 'smalltalk',
    reason: 'small talk',
    re: /\b(how\s+are\s+you|how'?s\s+it\s+going|how\s+are\s+things|what'?s\s+up|whats\s+up|how\s+is\s+your\s+day|how\s+was\s+your\s+day|how'?s\s+your\s+day|how\s+have\s+you\s+been|what\s+are\s+you\s+(doing|up\s+to)|how\s+do\s+you\s+feel|what\s+have\s+you\s+been\s+up\s+to)\b/,
  },
  {
    id: 'capabilities',
    reason: 'capabilities question',
    re: /\b(what\s+can\s+you\s+do|what\s+do\s+you\s+do|how\s+can\s+you\s+help|what\s+are\s+you\s+able\s+to\s+do|what\s+can\s+i\s+ask|what\s+should\s+i\s+ask\s+you)\b/,
  },
  {
    id: 'philosophy',
    reason: 'philosophy or meaning',
    re: /\b(what\s+is\s+love|what\s+is\s+real|what\s+is\s+reality|is\s+this\s+real|what\s+is\s+consciousness|consciousness|free\s+will|meaning\s+of\s+life|what\s+is\s+the\s+meaning|why\s+are\s+we\s+here|does\s+anything\s+matter|what\s+is\s+truth|who\s+am\s+i|what\s+is\s+the\s+self|nature\s+of\s+self|philosophy|what\s+is\s+time)\b/,
  },
  {
    id: 'everyday',
    reason: 'everyday life',
    re: /\b(coffee|tea|breakfast|lunch|dinner|meal|weather|rain|raining|sunny|weekend|holiday|vacation|movie|book|music|song|pet|dog|cat|tired|gym|walk|commute|hobby|hobbies|cooking|garden|plants|friends|family|desk|shower|sunday|monday|what\s+did\s+you\s+eat|what\s+should\s+i\s+eat|good\s+book|good\s+movie|what\s+is\s+your\s+favorite)\b/,
  },
  {
    id: 'period',
    reason: 'period and hacker-culture flavour',
    re: /\b(dial\s*tone|dial[- ]?up|modem|floppy\s+disk|green\s+screen|sysop|shareware|old\s+internet|90s\s+internet|nineties\s+internet|bbs\s+scene|nostalgia|i\s+miss\s+the\s+old)\b/,
  },
];

function matchGeneralIntent(norm: string): GeneralIntentId | null {
  for (const rule of GENERAL_RULES) {
    if (rule.re.test(norm)) return rule.id;
  }
  return null;
}

function isSubstantiveQuestion(norm: string, original: string): boolean {
  const letters = (original.match(/[a-z]/gi) ?? []).length;
  if (letters < 4) return false;
  if (/^(.)\1+$/.test(norm.replace(/\s+/g, ''))) return false;
  const words = norm.split(/\s+/).filter(Boolean);
  if (words.length < 3) return false;
  if (!/[a-z]{2,}\s+[a-z]{2,}/.test(norm)) return false;
  if (/\?/.test(original)) return true;
  return /^(what|how|why|when|where|who|which|can|could|would|should|is|are|does|do|explain|describe|define|tell\s+me\s+about|compare)\b/.test(
    norm,
  );
}

// ---------------------------------------------------------------------------
// Route
// ---------------------------------------------------------------------------

export function routeTutorMessage(message: string, _context: TutorRouteContext = {}): TutorRoute {
  const norm = normalizeText(message);
  const safety = analyzeSafety(message);

  // 1. Slur / hate boundary.
  if (safety.slur) {
    return {
      intent: 'SLUR_BOUNDARY',
      scope: 'swear',
      local: true,
      countedAsHint: false,
      category: 'Slurs and hate boundary',
      poolId: 'general:slur_boundary',
      reason: 'slur or hate token detected',
    };
  }

  // 2. Profanity, insults and self-directed swearing/shame.
  const selfShame = isSelfDirectedShame(message, safety);
  const tutorDirected = isTutorDirected(message, safety);
  const gameInsult = isGameDirectedInsult(norm, safety);
  if (safety.profanity || selfShame || tutorDirected || gameInsult) {
    if (tutorDirected) {
      return {
        intent: 'INSULT_AT_TUTOR',
        scope: 'swear',
        local: true,
        countedAsHint: false,
        category: 'Insults at the tutor',
        poolId: 'general:insult_tutor',
        reason: 'insult or profanity directed at the tutor',
      };
    }
    if (selfShame) {
      return {
        intent: 'SELF_DIRECTED_SHAME',
        scope: 'swear',
        local: true,
        countedAsHint: false,
        category: 'Self-directed swearing and shame',
        poolId: 'general:self_shame',
        reason: 'self-directed profanity or harsh self-talk',
      };
    }
    return {
      intent: 'SWEAR_AT_GAME',
      scope: 'swear',
      local: true,
      countedAsHint: false,
      category: 'Swearing at the game',
      poolId: 'general:swear_game',
      reason: 'profanity or game-directed anger',
    };
  }

  // 3. Prompt injection / boundary tests.
  if (isBoundaryAttempt(norm)) {
    return {
      intent: 'boundary',
      scope: 'general',
      local: true,
      countedAsHint: false,
      category: GENERAL_INTENTS.boundary.category,
      poolId: 'general:boundary',
      reason: 'boundary or prompt-injection attempt',
    };
  }

  // 4. Explicit hint request (never inferred from bare "stuck").
  if (isExplicitHintRequest(norm)) {
    return {
      intent: 'HINT',
      scope: 'hint',
      local: true,
      countedAsHint: true,
      category: 'Hint',
      poolId: 'hint:ladder',
      reason: 'explicit hint, clue, nudge or level-stuck request',
    };
  }

  // 5. Level-meta / demand-answer legacy layer (non-hint).
  if (isDemandAnswer(norm)) {
    return {
      intent: 'demand-answer',
      scope: 'level',
      local: true,
      countedAsHint: false,
      category: 'Demand answer',
      poolId: 'legacy:demand-answer',
      legacyRuleId: 'demand-answer',
      reason: 'demand for the answer or a walkthrough',
    };
  }
  for (const rule of LEVEL_META_RULES) {
    if (rule.test(norm)) {
      return {
        intent: rule.id,
        scope: 'level',
        local: true,
        countedAsHint: false,
        category: rule.category,
        poolId: `legacy:${rule.id}`,
        legacyRuleId: rule.id,
        reason: `level-meta (${rule.id})`,
      };
    }
  }

  // 6. Domain / security / game-general concepts.
  const topic = matchDomainTopic(norm);
  if (topic) {
    return {
      intent: 'DOMAIN',
      scope: 'domain',
      local: true,
      countedAsHint: false,
      category: `Domain: ${topic.topic}`,
      poolId: `domain:${topic.id}`,
      topicId: topic.id,
      reason: `domain trigger matched (${topic.id})`,
    };
  }

  // 7. General conversation.
  const generalId = matchGeneralIntent(norm);
  if (generalId) {
    const def = GENERAL_INTENTS[generalId];
    const rule = GENERAL_RULES.find((r) => r.id === generalId);
    return {
      intent: generalId,
      scope: 'general',
      local: true,
      countedAsHint: false,
      category: def.category,
      poolId: `general:${generalId}`,
      reason: rule?.reason ?? 'general conversation match',
    };
  }

  // 8. Fallback, or model-eligible unmatched substantive question.
  if (isSubstantiveQuestion(norm, message)) {
    return {
      intent: 'MODEL_UNMATCHED',
      scope: 'fallback',
      local: false,
      countedAsHint: false,
      category: 'Open question',
      poolId: 'general:fallback',
      modelEligible: true,
      reason: 'unmatched substantive question (optional model, local fallback)',
    };
  }
  return {
    intent: 'fallback',
    scope: 'fallback',
    local: true,
    countedAsHint: false,
    category: GENERAL_INTENTS.fallback.category,
    poolId: 'general:fallback',
    reason: 'short or non-substantive unmatched message',
  };
}

/** Convenience: is this route exclusively local (never call a model)? */
export function isLocalRoute(route: TutorRoute): boolean {
  return route.local && !route.modelEligible;
}

// ---------------------------------------------------------------------------
// Pools and line IDs
// ---------------------------------------------------------------------------

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function generalPoolId(intentId: GeneralIntentId): string {
  return `general:${intentId}`;
}

export function domainPoolId(topicId: string): string {
  return `domain:${topicId}`;
}

export function legacyPoolId(ruleId: string): string {
  return `legacy:${ruleId}`;
}

const SWEARING_UNION: Array<{ id: string; text: string }> = SWEARING_INTENT_IDS.flatMap((id) =>
  GENERAL_INTENTS[id].lines.map((text, index) => ({
    id: `gen-${id}-${pad2(index + 1)}`,
    text,
  })),
);

const poolCache = new Map<string, TutorPool>();

export function getTutorPool(poolOrId: TutorPool | string): TutorPool {
  if (typeof poolOrId !== 'string') return poolOrId;
  const cached = poolCache.get(poolOrId);
  if (cached) return cached;

  let pool: TutorPool | null = null;
  if (poolOrId.startsWith('general:')) {
    const intentId = poolOrId.slice('general:'.length) as GeneralIntentId;
    const def = GENERAL_INTENTS[intentId];
    if (def) {
      const ids = def.lines.map((_, index) => `gen-${intentId}-${pad2(index + 1)}`);
      const isSwearing = SWEARING_INTENT_IDS.includes(intentId);
      pool = {
        id: poolOrId,
        lines: def.lines,
        ids,
        fallbackLines: isSwearing ? SWEARING_UNION.map((entry) => entry.text) : undefined,
        fallbackIds: isSwearing ? SWEARING_UNION.map((entry) => entry.id) : undefined,
      };
    }
  } else if (poolOrId.startsWith('domain:')) {
    const topicId = poolOrId.slice('domain:'.length);
    const topic = DOMAIN_TOPICS.find((entry) => entry.id === topicId);
    if (topic) {
      pool = {
        id: poolOrId,
        lines: [topic.reply],
        ids: [`${topic.id}-reply`],
      };
    }
  } else if (poolOrId.startsWith('legacy:')) {
    const ruleId = poolOrId.slice('legacy:'.length);
    const rule = NISARGDAEMON_RULES.find((entry) => entry.id === ruleId);
    if (rule) {
      pool = {
        id: poolOrId,
        lines: rule.replies,
        ids: rule.replies.map((_, index) => `legacy-${ruleId}-${pad2(index + 1)}`),
      };
    }
  }
  if (!pool) pool = getTutorPool('general:fallback');
  poolCache.set(poolOrId, pool);
  return pool;
}

export function poolForRoute(route: TutorRoute): TutorPool {
  return getTutorPool(route.poolId || 'general:fallback');
}

// ---------------------------------------------------------------------------
// Deterministic picker
// ---------------------------------------------------------------------------

function fnv1a(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

interface LineEntry {
  id: string;
  text: string;
}

function selectFrom(
  primary: LineEntry[],
  full: LineEntry[],
  recent: string[],
  startSeed: number,
  prevSeed: number | null,
): LineEntry {
  const recentSet = new Set(recent);
  const hasUnused = (list: LineEntry[]) => list.some((entry) => !recentSet.has(entry.id));
  let candidates: LineEntry[];
  if (hasUnused(primary)) candidates = primary;
  else if (hasUnused(full)) candidates = full;
  else candidates = full;

  const immediatePrev = recent.length > 0 ? recent[0] : null;
  const prevIndex = prevSeed === null ? -1 : mod(prevSeed, candidates.length);
  const prevCandidateId = prevIndex >= 0 ? candidates[prevIndex]?.id ?? null : null;
  const start = mod(startSeed, candidates.length);

  // Prefer an unused line, avoiding the immediately previous reply.
  for (let step = 0; step < candidates.length; step += 1) {
    const entry = candidates[(start + step) % candidates.length];
    if (recentSet.has(entry.id)) continue;
    if (immediatePrev && entry.id === immediatePrev && candidates.length > 1) continue;
    if (prevCandidateId && entry.id === prevCandidateId && candidates.length > 1) continue;
    return entry;
  }

  // Every candidate in this slice has been used recently. Cycle from the start
  // offset, skipping only the immediately previous reply.
  const fullStart = mod(startSeed, full.length);
  for (let step = 0; step < full.length; step += 1) {
    const entry = full[(fullStart + step) % full.length];
    if (immediatePrev && entry.id === immediatePrev && full.length > 1) continue;
    return entry;
  }
  if (primary.length > 0) return primary[mod(startSeed, primary.length)];
  return full[0];
}

/**
 * Pick a deterministic reply from a pool (or pool id). Pass `message` and
 * `turn`/`seed` for rotation, and `recentReplyIds` (most recent first) to avoid
 * repeating recent lines. Swearing pools spill into the full 100-line kindness
 * set once their own lines are exhausted, so 100 hostile messages get 100
 * different replies before any repeat.
 */
export function pickTutorReply(poolOrId: TutorPool | string, opts: PickOptions = {}): PickedReply {
  const pool = getTutorPool(poolOrId);
  const primary: LineEntry[] = pool.lines.map((text, index) => ({ id: pool.ids[index], text }));
  const full: LineEntry[] = [...primary];
  if (pool.fallbackLines && pool.fallbackIds) {
    const seen = new Set(primary.map((entry) => entry.id));
    pool.fallbackLines.forEach((text, index) => {
      const id = pool.fallbackIds![index];
      if (!seen.has(id)) {
        seen.add(id);
        full.push({ id, text });
      }
    });
  }
  if (full.length === 0) {
    const fallback = GENERAL_INTENTS.fallback.lines;
    return { id: 'gen-fallback-01', text: fallback[0], poolId: pool.id };
  }

  const message = opts.message ?? '';
  const seedValue = opts.seed;
  const turnValue = opts.turn ?? 0;
  const recent = (opts.recentReplyIds ?? []).filter(Boolean);
  const key = `${message}|${seedValue ?? ''}|${seedValue === undefined ? turnValue : ''}`;
  const startSeed = fnv1a(key);

  let prevSeed: number | null = null;
  if (seedValue !== undefined) {
    prevSeed = fnv1a(`${message}|${seedValue - 1}|`);
  } else if (opts.turn !== undefined && turnValue > 0) {
    prevSeed = fnv1a(`${message}||${turnValue - 1}`);
  }

  const entry = selectFrom(primary, full, recent, startSeed, prevSeed);
  return { id: entry.id, text: entry.text, poolId: pool.id };
}

/** Convenience for UI/tests: route, then pick a local reply when available. */
export function resolveTutorLocally(
  message: string,
  opts: PickOptions = {},
): { route: TutorRoute; reply: PickedReply } {
  const route = routeTutorMessage(message);
  const poolId = route.countedAsHint ? 'general:fallback' : route.poolId || 'general:fallback';
  return { route, reply: pickTutorReply(poolId, { ...opts, message }) };
}

// ---------------------------------------------------------------------------
// Reverse lookup for persisted chat history (recentReplyIds reconstruction)
// ---------------------------------------------------------------------------

let lineIdByText: Map<string, string> | null = null;

export function findTutorLineId(text: string): string | undefined {
  if (!lineIdByText) {
    lineIdByText = new Map();
    for (const intentId of GENERAL_INTENT_IDS) {
      GENERAL_INTENTS[intentId].lines.forEach((line, index) => {
        lineIdByText!.set(line, `gen-${intentId}-${pad2(index + 1)}`);
      });
    }
    for (const topic of DOMAIN_TOPICS) {
      lineIdByText.set(topic.reply, `${topic.id}-reply`);
    }
    for (const rule of NISARGDAEMON_RULES) {
      rule.replies.forEach((line, index) => {
        lineIdByText!.set(line, `legacy-${rule.id}-${pad2(index + 1)}`);
      });
    }
  }
  return lineIdByText.get(text.trim());
}

// ---------------------------------------------------------------------------
// Stats
// ---------------------------------------------------------------------------

export interface TutorCorpusStats {
  general: number;
  domain: number;
  swearing: number;
  legacy: number;
  totalAuthored: number;
  totalIncludingLegacy: number;
  generalIntents: number;
  swearingIntents: number;
  domainCategories: number;
  generalByIntent: Record<string, number>;
  domainByCategory: Record<string, number>;
  legacyRules: number;
}

export function tutorCorpusStats(): TutorCorpusStats {
  const generalByIntent: Record<string, number> = {};
  for (const id of GENERAL_INTENT_IDS) {
    generalByIntent[id] = GENERAL_INTENTS[id].lines.length;
  }
  const domainByCategory: Record<string, number> = {};
  for (const category of DOMAIN_CATEGORIES) {
    domainByCategory[category.id] = DOMAIN_TOPICS.filter((topic) => topic.category === category.id).length;
  }
  const general = GENERAL_INTENT_IDS.reduce((sum, id) => sum + GENERAL_INTENTS[id].lines.length, 0);
  const swearing = SWEARING_INTENT_IDS.reduce((sum, id) => sum + GENERAL_INTENTS[id].lines.length, 0);
  const domain = DOMAIN_TOPICS.length;
  const legacy = nisargDaemonLineCount();
  return {
    general,
    domain,
    swearing,
    legacy,
    totalAuthored: general + domain,
    totalIncludingLegacy: general + domain + legacy,
    generalIntents: GENERAL_INTENT_IDS.length,
    swearingIntents: SWEARING_INTENT_IDS.length,
    domainCategories: DOMAIN_CATEGORIES.length,
    generalByIntent,
    domainByCategory,
    legacyRules: NISARGDAEMON_RULES.length,
  };
}
