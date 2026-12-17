/**
 * Flexible intent detection for the Phreaking Lab's operator dialog.
 *
 * The phone company never gave out a magic phrase, and neither should the
 * lab. Players type natural descriptions ("can you get me the relay in the
 * 212 area", "put me through to RCMAC", "collect call", "test the line") and
 * this maps the important variants to a desk/action. Pure + deterministic.
 */

export type OperatorIntent =
  | 'rcmac'
  | 'tsps'
  | 'opdivert'
  | 'collect'
  | 'line-test'
  | 'emergency';

const phrase = (pattern: RegExp, input: string): boolean => pattern.test(input);

/** Small deterministic edit distance for common "op dirvert" typos. */
function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const saved = row[j];
      row[j] = Math.min(
        row[j] + 1,
        row[j - 1] + 1,
        prev + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      prev = saved;
    }
  }
  return row[b.length];
}

/** True for common misspellings of "divert" (but not diver/divers/divest). */
function looksLikeDivertWord(word: string): boolean {
  if (editDistance(word, 'divert') > 1) return false;
  if (!word.endsWith('t')) return false;
  return word.includes('r') || word.length <= 5;
}

/** Catch "op dirvert", "opdivert", "opdivrt", "operator opdivert", etc. without accepting random prose. */
function looksLikeOpDivert(input: string): boolean {
  const words = input.match(/[a-z]+/g) ?? [];
  for (let i = 0; i < words.length; i += 1) {
    // Match "opdivert" inside a single word only; concatenating across words
    // made "stop diverting" look like "opdivert" (stOP DIVERTing).
    if (words[i].includes('opdivert')) return true;
    if (looksLikeDivertWord(words[i])) return true;
    if (editDistance(words[i], 'opdivert') <= 1) return true;
    if (i + 1 < words.length && editDistance(`${words[i]}${words[i + 1]}`, 'opdivert') <= 2) {
      return true;
    }
    if (i + 2 < words.length && editDistance(`${words[i]}${words[i + 1]}${words[i + 2]}`, 'opdivert') <= 2) {
      return true;
    }
  }
  return false;
}

/** Return the strongest operator intent, or null for the generic fallback. */
export function detectOperatorIntent(raw: string): OperatorIntent | null {
  const input = String(raw ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
  if (!input) return null;

  // Keep the original magic-phrase trigger working, but recognize the real
  // desk names and common paraphrases as well.
  const oldRcmac = input.includes('miller') && input.includes('frame') && input.includes('cosmos');
  const oldTsps = input.includes('operator') && input.includes('verify') && input.includes('bypass');

  const rcmac = oldRcmac
    || phrase(/\brcmac\b/, input)
    || phrase(/\brecent[\s-]*change\b/, input)
    || phrase(/\bcosmos\b/, input)
    || phrase(/\bframe[\s-]*(?:tech|technician|work|due|order)\b/, input)
    || phrase(/\bthe\s+frame\b/, input)
    || phrase(/\b(?:service|work)\s+order\b/, input)
    || phrase(/\bline\s*class\b/, input)
    || phrase(/\bclass\s+of\s+service\b/, input)
    || phrase(/\b1fr\b/, input)
    || phrase(/\bflat[\s-]*rate\b/, input)
    || phrase(/\bcoin[\s-]*(?:line|supervision|control|service)\b/, input)
    || phrase(/\b(?:payphone|coin)[\s-]*(?:to|2)[\s-]*(?:residence|flat)\b/, input);

  // TSPS / trace fiction: recognize the desk name, verification and trace
  // variants. (The effect is still the lab's labelled game fiction.)
  const tsps = oldTsps
    || phrase(/\btsps\b/, input)
    || phrase(/\btrace[\s-]*(?:flags?|clear|clearing|erase|erased|wipe|wiped)\b/, input)
    || phrase(/\bclear(?:ing)?\b.*\btrace\b/, input)
    || phrase(/\bverify\b.*\bbypass\b/, input)
    || phrase(/\bbypass\b.*\bverify\b/, input)
    || phrase(/\bverification\b.*\bbypass\b/, input)
    || phrase(/\bbypass\b.*\bverification\b/, input)
    || phrase(/\bverify\b.*\btrunk\b/, input);

  // Op-divert and "have the operator dial it" paraphrases. Relay is the key
  // noun; "operator ... dial" catches "can the operator dial it for me?".
  const opdivert = phrase(/\bop[\s-]*divert\b/, input)
    || phrase(/\bopdivert\b/, input)
    || phrase(/\bop\s+diversion\b/, input)
    || phrase(/\boperator\s+diversion\b/, input)
    || phrase(/\brelay\b/, input)
    || phrase(/\boperator\b.*\bdial\b(?![\s-]*tone\b)/, input)
    || phrase(/\bask\b.*\boperator\b.*\bdial\b/, input)
    || phrase(/\bdial\b.*\b(?:for me|on my behalf|the number)\b/, input)
    || phrase(/\b(?:can|could|would)\s+you\s+(?:please\s+)?dial\b/, input)
    || phrase(/\b(?:having\s+)?(?:trouble|problems?|difficulty)\s+(?:dialing|with\s+dialing|making\s+a\s+call)\b/, input)
    || phrase(/\b(?:can'?t|cannot|can\s+not)\s+dial\b/, input)
    || phrase(/\bplace\s+(?:a|the)\s+(?:call|number)\s+for\s+me\b/, input)
    || phrase(/\bhelp\s+me\s+(?:dial|place\s+a\s+call)\b/, input)
    || phrase(/\bdestination\s+(?:state|area|city)\b/, input)
    || phrase(/\bcalling[\s-]*from\s+(?:number|line|extension|ext|npa|\+?\d)/, input)
    || phrase(/\bthrough\s+(?:a\s+)?relay\b/, input)
    || looksLikeOpDivert(input);

  // Collect variants; call-card / third-number requests are also operator
  // assisted, but the lab has no billing tables, so only collect is handled.
  const collect = phrase(/\bcollect\b/, input)
    || phrase(/\breverse\s+(?:the\s+)?charges?\b/, input)
    || phrase(/\bbill(?:ed)?\s+(?:it\s+)?(?:to\s+)?(?:the\s+)?called\s+party\b/, input)
    || phrase(/\bperson[\s-]*to[\s-]*person\b/, input)
    || phrase(/\bcall\s+me\s+back\s+collect\b/, input);

  // Test desk / line test variants. Avoid matching bare "verify" here when the
  // TSPS bypass phrasing above already claimed it.
  const lineTest = phrase(/\bline\s+test\b/, input)
    || phrase(/\btest\s+(?:the\s+|this\s+)?line\b/, input)
    || phrase(/\b(?:test|tests|testing)\s+(?:this\s+)?circuit\b/, input)
    || phrase(/\bverify\s+(?:the\s+|this\s+)?line\b/, input)
    || phrase(/\brepair\b/, input)
    || phrase(/\btrouble\s+ticket\b/, input)
    || phrase(/\btest\s+desk\b/, input)
    || phrase(/\bbusy[\s-]*line\b/, input)
    || phrase(/\b(?:no|dead)\s+(?:dial\s+tone|line|phone)\b/, input)
    || phrase(/\bproblem\s+with\s+(?:my\s+|the\s+)?(?:phone|line)\b/, input)
    || phrase(/\bstatic\s+on\s+(?:the\s+)?line\b/, input)
    || phrase(/\b(?:blv|mlt)\b/, input);

  const emergency = /\b(?:emergency|police|fire|hospital|ambulance)\b/.test(input);

  // Emergency wording always wins: "emergency, can the operator dial 911?"
  // must redirect to 911 rather than start op-divert, collect or a line test.
  if (emergency) return 'emergency';

  // Explicit desk names / bypass wording win over generic phrases. A
  // request for RCMAC should not be stolen by "operator ... dial"; a request
  // for op-divert should not be stolen by "collect" in the same sentence.
  if (tsps) return 'tsps';
  if (rcmac) return 'rcmac';
  if (opdivert) return 'opdivert';
  if (collect) return 'collect';
  if (lineTest) return 'line-test';
  return null;
}
