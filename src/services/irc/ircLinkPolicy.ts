/**
 * Pure link-safety policy for player-typed text in #underground.
 *
 * Self-contained and deterministic: no module dependencies, no DOM, no
 * timers, no external calls of any kind. The caller receives typed results
 * and decides what to surface; nothing here renders, resolves or opens a URL.
 *
 * The policy distinguishes:
 *  - link-like text (URLs, defanged URLs, bare domains, IP literals, opaque
 *    schemes such as javascript:/data:/file:, userinfo URLs and shorteners);
 *  - benign prose/URLs (delivered as inert plain text, never a violation);
 *  - explicit violations with fixed reason strings:
 *      warez -> "no warez in the main channel"
 *      doxx  -> "no doxxing or real names"
 *
 * Control characters, zero-width/bidi characters, full-width forms and
 * common Cyrillic/Greek lookalikes are stripped or folded for classifier
 * decisions only. The original text is never rewritten or echoed here.
 */

export const LINK_POLICY_REASONS = {
  warez: 'no warez in the main channel',
  doxx: 'no doxxing or real names',
} as const;

export type LinkPolicyCategory = keyof typeof LINK_POLICY_REASONS;
export type LinkPolicyReason = (typeof LINK_POLICY_REASONS)[LinkPolicyCategory];

export const LINK_POLICY_MAX_TEXT_LENGTH = 4096;
const MAX_PARSED_LINKS = 32;

export type ParsedLinkKind =
  | 'http'
  | 'https'
  | 'hxxp'
  | 'ftp'
  | 'www'
  | 'bare-domain'
  | 'ip'
  | 'javascript'
  | 'data'
  | 'file'
  | 'other-scheme';

export type LinkFlag =
  | 'dangerous-scheme'
  | 'defanged-scheme'
  | 'file-transfer-scheme'
  | 'userinfo'
  | 'ip-literal'
  | 'shortener'
  | 'invalid-tld';

export interface ParsedLink {
  /** Matched token as seen in the classifier probe (never rendered by callers). */
  raw: string;
  start: number;
  end: number;
  kind: ParsedLinkKind;
  scheme: string | null;
  host: string | null;
  /** Path + query + fragment portion of the link. */
  path: string;
  unsafe: boolean;
  flags: LinkFlag[];
}

export interface StrippedText {
  cleaned: string;
  hadControlChars: boolean;
  truncated: boolean;
}

export interface ChannelTextPolicyResult {
  action: 'allow' | 'violation';
  category: LinkPolicyCategory | null;
  reason: LinkPolicyReason | null;
  links: ParsedLink[];
  hasLinkLike: boolean;
  hasUnsafeLink: boolean;
  cleaned: string;
  hadControlChars: boolean;
  truncated: boolean;
}

// ---------------------------------------------------------------------------
// Text normalization (classifier-only; delivered text is never modified)
// ---------------------------------------------------------------------------

const ZERO_WIDTH_CODES = new Set<number>([
  0x00ad, // soft hyphen
  0x034f, // combining grapheme joiner
  0x061c, // arabic letter mark
  0x115f, 0x1160, // hangul fillers
  0x180e, // mongolian vowel separator
  0x2000, 0x2001, 0x2002, 0x2003, 0x2004, 0x2005, 0x2006, 0x2007, 0x2008, 0x2009, 0x200a,
  0x200b, 0x200c, 0x200d, 0x200e, 0x200f,
  0x202a, 0x202b, 0x202c, 0x202d, 0x202e,
  0x2060, 0x2061, 0x2062, 0x2063, 0x2064,
  0x2066, 0x2067, 0x2068, 0x2069,
  0x3164, 0xffa0,
  0xfe00, 0xfe01, 0xfe02, 0xfe03, 0xfe04, 0xfe05, 0xfe06, 0xfe07, 0xfe08, 0xfe09, 0xfe0a,
  0xfe0b, 0xfe0c, 0xfe0d, 0xfe0e, 0xfe0f,
  0xfeff,
]);

/** Strip control/zero-width characters, normalize compatibility forms, cap length. */
export function stripObscuringChars(raw: string): StrippedText {
  const input = typeof raw === 'string' ? raw : '';
  const truncated = input.length > LINK_POLICY_MAX_TEXT_LENGTH;
  const sliced = truncated ? input.slice(0, LINK_POLICY_MAX_TEXT_LENGTH) : input;
  let hadControlChars = false;
  let out = '';
  for (const ch of sliced) {
    const code = ch.codePointAt(0) ?? 0;
    if (ch === '\t' || ch === '\n' || ch === '\r') {
      out += ' ';
      hadControlChars = true;
      continue;
    }
    if (code < 0x20 || (code >= 0x7f && code <= 0x9f) || ZERO_WIDTH_CODES.has(code)) {
      hadControlChars = true;
      continue;
    }
    out += ch;
  }
  const cleaned = out.normalize('NFKC');
  return { cleaned, hadControlChars, truncated };
}

const HOMOGLYPHS: Record<string, string> = {
  // Cyrillic
  'а': 'a', 'А': 'a',
  'в': 'b', 'В': 'b',
  'е': 'e', 'Е': 'e',
  'ё': 'e', 'Ё': 'e',
  'к': 'k', 'К': 'k',
  'м': 'm', 'М': 'm',
  'н': 'h', 'Н': 'h',
  'о': 'o', 'О': 'o',
  'р': 'p', 'Р': 'p',
  'с': 'c', 'С': 'c',
  'т': 't', 'Т': 't',
  'у': 'y', 'У': 'y',
  'х': 'x', 'Х': 'x',
  'і': 'i', 'І': 'i',
  'ї': 'i', 'Ї': 'i',
  'ј': 'j', 'Ј': 'j',
  'ѕ': 's', 'Ѕ': 's',
  'ԁ': 'd', 'Ԁ': 'd',
  'ԛ': 'q', 'Ԛ': 'q',
  'ԝ': 'w', 'Ԝ': 'w',
  'ӏ': 'l',
  'ɡ': 'g',
  'п': 'n', 'П': 'n',
  'г': 'r', 'Г': 'r',
  'ь': 'b', 'Ь': 'b',
  'ц': 'u', 'Ц': 'u',
  // Greek
  'α': 'a', 'Α': 'a',
  'β': 'b', 'Β': 'b',
  'ε': 'e', 'Ε': 'e',
  'η': 'n', 'Η': 'n',
  'ι': 'i', 'Ι': 'i',
  'κ': 'k', 'Κ': 'k',
  'ν': 'v', 'Ν': 'n',
  'ο': 'o', 'Ο': 'o',
  'ρ': 'p', 'Ρ': 'p',
  'τ': 't', 'Τ': 't',
  'υ': 'u', 'Υ': 'y',
  'χ': 'x', 'Χ': 'x',
  'ζ': 'z', 'Ζ': 'z',
  'μ': 'm', 'Μ': 'm',
  'ω': 'w', 'Ω': 'w',
  'ς': 's', 'σ': 'o',
  'ϲ': 'c',
  // Latin lookalikes
  'ı': 'i',
  'ɩ': 'i',
  'ł': 'l', 'Ł': 'l',
};

function foldHomoglyphs(text: string): string {
  let out = '';
  for (const ch of text) out += HOMOGLYPHS[ch] ?? ch;
  return out;
}

/** Expand common link defanging (`hxxp`, `[.]`, `[://]`, `(dot)`, `[at]`) for detection only. */
function defangForProbe(text: string): string {
  return text
    .replace(/\[\s*:\s*\/\s*\/\s*\]/g, '://')
    .replace(/\[\s*:\s*\]|\(\s*:\s*\)|\{\s*:\s*\}/g, ':')
    .replace(/\[\s*\.\s*\]|\(\s*\.\s*\)|\{\s*\.\s*\}/g, '.')
    .replace(/\[\s*dot\s*\]|\(\s*dot\s*\)|\{\s*dot\s*\}/gi, '.')
    .replace(/\[\s*@\s*\]|\(\s*at\s*\)|\{\s*at\s*\}/gi, '@');
}

// ---------------------------------------------------------------------------
// Link parsing
// ---------------------------------------------------------------------------

const KNOWN_TLDS =
  'com|net|org|edu|gov|mil|int|info|biz|name|pro|io|co|ai|app|dev|me|tv|cc|ws|us|uk|de|fr|nl|ru|ca|au|jp|cn|in|br|eu|se|no|fi|it|es|ch|at|be|pl|cz|gr|pt|dk|ie|nz|za|mx|ar|kr|tw|hk|sg|xyz|top|online|site|club|shop|store|live|news|blog|tech|space|website|host|press|link|click|download|stream|exchange|invalid|local|internal|test|example|arpa|su|io|gg|to|ly|vip|icu|buzz|monster|rest|fun|life|world|today|email|support|solutions|systems|services|network|software|digital|agency|media|group|center|zone|gl|gy|gd|id|im|ink|do|ee|one|st';

const SCHEME_WITH_SLASHES_RE = /\b([a-z][a-z0-9+.-]{0,15}):\/\/[^\s<>"']*/gi;
const OPAQUE_SCHEME_RE = /\b(javascript|data|file|vbscript|blob|about):[^\s<>"']*/gi;
const WWW_RE = /\bwww\.[a-z0-9-]+(?:\.[a-z0-9-]+)+(?::\d{1,5})?(?:\/[^\s<>"']*)?/gi;
const BARE_DOMAIN_RE = new RegExp(
  `\\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+(?:${KNOWN_TLDS})\\b(?::\\d{1,5})?(?:\\/[^\\s<>"']*)?`,
  'gi',
);
const IPV4_RE =
  /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b(?::\d{1,5})?(?:\/[^\s<>"']*)?/g;
const IPV4_HOST_RE = /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)$/;

const SHORTENER_HOSTS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'buff.ly',
  'cutt.ly',
  'shorturl.at',
  'rb.gy',
  'tiny.cc',
  'lnkd.in',
  'adf.ly',
  'bit.do',
  'mcaf.ee',
  'v.gd',
  'x.co',
  'tr.im',
  't.ly',
  's.id',
  'rebrand.ly',
  'bl.ink',
  'short.io',
  'tiny.one',
  'urlz.fr',
  'clck.ru',
  'u.to',
  'shorte.st',
  'adfoc.us',
]);

const OPAQUE_SCHEMES = new Set(['javascript', 'data', 'file', 'vbscript', 'blob', 'about']);
const FTP_SCHEMES = new Set(['ftp', 'ftps', 'sftp', 'fsp']);
const WEB_SCHEMES = new Set(['http', 'https', 'hxxp', 'hxxps']);

function trimTokenEnd(token: string): string {
  let out = token;
  while (out.length > 0) {
    const last = out[out.length - 1];
    if (last === '.' || last === ',' || last === ';' || last === ':' || last === '!' || last === '?') {
      out = out.slice(0, -1);
      continue;
    }
    if (last === ')' || last === ']' || last === '}') {
      const open = last === ')' ? '(' : last === ']' ? '[' : '{';
      const opens = out.split(open).length - 1;
      const closes = out.split(last).length - 1;
      if (closes > opens) {
        out = out.slice(0, -1);
        continue;
      }
    }
    break;
  }
  return out;
}

interface LinkCandidate {
  start: number;
  end: number;
  raw: string;
  priority: number;
}

function scanCandidates(probe: string): LinkCandidate[] {
  const found: LinkCandidate[] = [];
  const pushMatches = (re: RegExp, priority: number) => {
    re.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = re.exec(probe)) !== null) {
      const rawFull = match[0];
      if (!rawFull) {
        re.lastIndex += 1;
        continue;
      }
      const trimmed = trimTokenEnd(rawFull);
      if (!trimmed) continue;
      found.push({
        start: match.index,
        end: match.index + trimmed.length,
        raw: trimmed,
        priority,
      });
    }
  };
  pushMatches(SCHEME_WITH_SLASHES_RE, 0);
  pushMatches(OPAQUE_SCHEME_RE, 1);
  pushMatches(IPV4_RE, 2);
  pushMatches(WWW_RE, 3);
  pushMatches(BARE_DOMAIN_RE, 4);

  found.sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    if (a.end !== b.end) return b.end - a.end;
    return a.priority - b.priority;
  });

  const accepted: LinkCandidate[] = [];
  let lastEnd = -1;
  for (const candidate of found) {
    if (candidate.start < lastEnd) continue;
    accepted.push(candidate);
    lastEnd = candidate.end;
    if (accepted.length >= MAX_PARSED_LINKS) break;
  }
  return accepted;
}

interface AuthorityParts {
  scheme: string | null;
  host: string;
  path: string;
  userInfo: boolean;
  isIp: boolean;
}

function parseAuthority(raw: string): AuthorityParts {
  let rest = raw;
  let scheme: string | null = null;
  const schemeMatch = /^([a-z][a-z0-9+.-]*):/i.exec(rest);
  if (schemeMatch) {
    scheme = schemeMatch[1].toLowerCase();
    rest = rest.slice(schemeMatch[0].length);
    if (rest.startsWith('//')) rest = rest.slice(2);
  }
  const opaque = scheme !== null && OPAQUE_SCHEMES.has(scheme);
  let authority = '';
  let path = '';
  if (opaque) {
    path = rest;
  } else {
    const cut = rest.search(/[/?#]/);
    if (cut === -1) {
      authority = rest;
      path = '';
    } else {
      authority = rest.slice(0, cut);
      path = rest.slice(cut);
    }
  }
  let userInfo = false;
  let hostPort = authority;
  const at = authority.lastIndexOf('@');
  if (at >= 0) {
    userInfo = true;
    hostPort = authority.slice(at + 1);
  }
  let host = hostPort.toLowerCase();
  let isIp = false;
  if (host.startsWith('[')) {
    const close = host.indexOf(']');
    if (close > 0) {
      host = host.slice(1, close);
      isIp = true;
    } else {
      host = host.slice(1);
    }
  } else {
    host = host.replace(/:\d{1,5}$/, '');
  }
  host = host.replace(/\.+$/, '');
  if (host && !isIp) {
    if (IPV4_HOST_RE.test(host) || /^\d+$/.test(host) || /^0x[0-9a-f]+$/i.test(host)) isIp = true;
  }
  return { scheme, host, path, userInfo, isIp };
}

function buildParsedLink(candidate: LinkCandidate): ParsedLink {
  const raw = candidate.raw;
  const parts = parseAuthority(raw);
  const scheme = parts.scheme;
  let kind: ParsedLinkKind;
  if (scheme === 'http') kind = 'http';
  else if (scheme === 'https') kind = 'https';
  else if (scheme === 'hxxp' || scheme === 'hxxps') kind = 'hxxp';
  else if (scheme !== null && FTP_SCHEMES.has(scheme)) kind = 'ftp';
  else if (scheme === 'javascript') kind = 'javascript';
  else if (scheme === 'data') kind = 'data';
  else if (scheme === 'file') kind = 'file';
  else if (scheme !== null) kind = 'other-scheme';
  else if (/^www\./i.test(raw)) kind = 'www';
  else if (parts.isIp) kind = 'ip';
  else kind = 'bare-domain';

  const flags: LinkFlag[] = [];
  if (
    kind === 'javascript'
    || kind === 'data'
    || kind === 'file'
    || kind === 'other-scheme'
  ) {
    flags.push('dangerous-scheme');
  }
  if (kind === 'hxxp') flags.push('defanged-scheme');
  if (kind === 'ftp') flags.push('file-transfer-scheme');
  if (parts.userInfo) flags.push('userinfo');
  if (parts.isIp) flags.push('ip-literal');
  const hostForCheck = parts.host.replace(/^www\./, '');
  if (hostForCheck && SHORTENER_HOSTS.has(hostForCheck)) flags.push('shortener');
  if (parts.host.endsWith('.invalid')) flags.push('invalid-tld');

  return {
    raw,
    start: candidate.start,
    end: candidate.end,
    kind,
    scheme: scheme ?? null,
    host: parts.host ? parts.host : null,
    path: parts.path,
    unsafe: flags.length > 0,
    flags,
  };
}

function parseLinksFromProbe(probe: string): ParsedLink[] {
  return scanCandidates(probe).map(buildParsedLink);
}

/** Parse link-like tokens in arbitrary text. Pure; never resolves or opens anything. */
export function parseLinks(rawText: string): ParsedLink[] {
  const { cleaned } = stripObscuringChars(rawText);
  const probe = defangForProbe(foldHomoglyphs(cleaned));
  return parseLinksFromProbe(probe);
}

// ---------------------------------------------------------------------------
// Violation classifiers
// ---------------------------------------------------------------------------

const FILE_EXT_RE =
  /\.(?:zip|rar|7z|tar|gz|tgz|bz2|exe|msi|iso|bin|scr|com|bat|cmd|apk|dmg|cab|arj|lzh|lha|nfo|torrent|sfv|nzb)(?:$|[?#])/i;
const URL_WAREZ_TOKEN_RE =
  /(?:^|[/_.\-?&=])(?:warez|w4r3z|0day|0-d4y|0d4y|keygens?|crackz?|cracked|cr4ck|serialz|nocd|no-cd|nulled|leech(?:ers?|ing)?)(?:[/_.\-&=$]|$)/i;

function linkLooksLikeWarez(link: ParsedLink): boolean {
  if (link.kind === 'ftp') return true;
  const host = link.host ?? '';
  const combined = `${host}${link.path}`;
  if (host.endsWith('.invalid')) {
    if (FILE_EXT_RE.test(link.path)) return true;
    if (/(?:warez|0day|crack|keygen|pirate|leech|archive|pub|incoming|drop|leak)/i.test(combined)) return true;
  }
  if (FILE_EXT_RE.test(link.path) && (link.flags.includes('defanged-scheme') || link.flags.includes('invalid-tld'))) {
    return true;
  }
  if (URL_WAREZ_TOKEN_RE.test(link.path)) return true;
  if (URL_WAREZ_TOKEN_RE.test(host)) return true;
  return false;
}

const WAREZ_STRONG_TERM_RE =
  /\b(?:warez|w4r3z|0day|0-?d4y|0d4y|keygens?|k3yg3n|crackz|cr4ckz|nocd|no-?cd|serialz|nulled|pirated)\b/i;
const WAREZ_SOFT_TERM_RE = /\b(?:cracks?|cracked|cr4ck(?:ed)?|leech(?:ers?|ing)?|full version)\b/i;
const BENIGN_CRACK_RE =
  /\b(?:crack|cr4ck|hack)\s+(?:the\s+|a\s+|this\s+|that\s+|my\s+|our\s+)?(?:code|case|puzzle|password|hash|cipher|wep|wpa|wifi|encryption|level|challenge|ctf)\b/gi;

const WAREZ_SOLICIT_PATTERNS: readonly RegExp[] = [
  /\b(?:i (?:need|want|got|have)|needs?|wants?|selling|sell|trading|trade|sending|send|sharing|share|dropping|drop|posting|post|uploading|upload|grabbing|grab|gimme|give|leeching|leech|who(?:'s| is)? got|who has|anyone has|anyone got|anybody got|anyone have|anybody have|looking for|where can i (?:get|find|download)|download(?:ing)?)\b[^.!?\n]{0,40}\b(?:warez|w4r3z|0day|0-?d4y|0d4y|keygens?|k3yg3n|crackz|cr4ckz?|serialz|nulled|nocd|no-?cd|leech(?:ing)?|pirated|crack(?:ed)? (?:software|games?|apps?|version|copy|program|windows|office|photoshop)|(?:a |the )?crack for)\b/i,
  /\b(?:warez|w4r3z|0day|0-?d4y|keygens?|k3yg3n|crackz|serialz|nocd|no-?cd|leech)\b[^.!?\n]{0,30}\s(?:here|mine|my ftp|ftp|link|links|trade|trading|selling|dm me|pm me|msg me|send me|10:1|ratio)\b/i,
  /\b(?:fresh|new|hot)\s+(?:0day|0-?d4y|warez|keygens?|crack(?:ed|z)?)\b/i,
  /\b(?:my|the)\s+(?:warez|0day|keygen)\s+(?:server|ftp|drop|site)\b/i,
  /\b(?:trade|trading|lease|leasing|sell|selling|share|sharing)\b[^.!?\n]{0,25}\b(?:warez|cracks?|keygens?|0day|serialz|cracked)\b/i,
  /\b(?:0day|warez|keygen|crack(?:ed)?)\s+(?:for|trade|sale|sold|leech)\b/i,
];

/**
 * Remove non-actionable policy mentions (e.g. "no warez here", "do not post
 * his real name", "crack the code") from the copy used by keyword rules so
 * quoting the rules or describing benign activity never trips the classifier.
 */
function scrubNonActionableText(folded: string): string {
  return folded
    .replace(BENIGN_CRACK_RE, ' ')
    .replace(
      /\b(?:no|not|don'?t|do not|never|stop|without|against|refuse|won'?t)\s+(?:(?:post|send|sell|trade|share|drop|spread|leak|want|need|have|got)(?:ing)?\s+)?(?:any\s+|the\s+|some\s+)?(?:warez|0day|0-?d4y|keygens?|crackz?|cracked|cracks?|serialz|leech(?:ing)?|links?)\b(?:\s+(?:in\s+(?:the\s+)?main(?:\s+channel)?|here))?/gi,
      ' ',
    )
    .replace(
      /\b(?:no|not|don'?t|do not|never|stop|without|against|refuse|won'?t)\s+(?:doxx?(?:ing)?|d0xx?(?:ing)?|doxbin|real names?)\b(?:\s+or\s+real\s+names?)?/gi,
      ' ',
    );
}

function hasWarezTerm(scrubbed: string): boolean {
  if (WAREZ_STRONG_TERM_RE.test(scrubbed)) return true;
  return WAREZ_SOFT_TERM_RE.test(scrubbed);
}

function isWarezViolation(folded: string, links: ParsedLink[]): boolean {
  if (links.some(linkLooksLikeWarez)) return true;
  const scrubbed = scrubNonActionableText(folded);
  if (links.length > 0 && hasWarezTerm(scrubbed)) return true;
  return WAREZ_SOLICIT_PATTERNS.some((re) => re.test(scrubbed));
}

const DOXX_PII_RE =
  /\b(?:doxx?(?:es|ed|ing)?|d0xx?(?:es|ed|ing)?|doxbin|d0xbin|real name|real-life name|home address|street address|credit report|credit history|credit score|ssn|social security(?: number)?|driver'?s licen[cs]e|passport number|routing number|bank account(?: number)?|pii|personal info(?:rmation)?)\b|\b(?:his|her|their)\s+(?:phone|cell)\s+number\b/i;

const SSN_LITERAL_RE = /\b\d{3}-\d{2}-\d{4}\b/;

const DOXX_PATTERNS: readonly RegExp[] = [
  // Reveal / publish / leak someone's real name, address or records.
  /\b(?:here(?:'s| is| are)|this is|post(?:ing)?|drop(?:ping)?|leak(?:ing|ed)?|expose|exposing|publish(?:ing)?|dump(?:ing)?|share|sharing|send(?:ing)?|give|giving|reveal(?:ing)?|spread(?:ing)?)\b[^.!?\n]{0,40}\b(?:doxx?|doxbin|real name|real-life name|home address|street address|credit report|credit history|credit score|ssn|social security|driver'?s licen[cs]e|passport number|phone number|cell number|routing number|bank account|his info|her info|their info|personal info(?:rmation)?|pii|his address|her address|their address)\b/i,
  // Asking for or looking up someone's identity/records.
  /\b(?:who(?:'s| is)?|who has|who knows|anyone|anybody|someone|need(?:s)?|want(?:s)?|looking for|where(?:'s| is)|what(?:'s| is)|know(?:s)?|got|have|find(?:ing)?|find out|get|getting)\b[^.!?\n]{0,40}\b(?:real name|real-life name|home address|street address|credit report|credit history|credit score|ssn|social security|doxx?|doxbin|his info|her info|their info|his pii|her pii|their pii|his address|her address|their address)\b/i,
  // Threatening to dox, expose, leak or swat.
  /\b(?:i(?:'ll| will)|we(?:'ll| will)|gonna|going to|about to|ima|planning to)\b[^.!?\n]{0,35}\b(?:doxx?|doxxed|doxxing|leak(?:ing|ed)?|expose|publish|post|drop|dump|spread|release|ruin|swat|call the (?:cops|feds|police) on)\b[^.!?\n]{0,50}\b(?:real name|home address|street address|address|credit report|ssn|social security|info|details|pii|family|him|her|them|his|their)\b/i,
  // Imperative / past-tense dox.
  /\b(?:doxx?(?:ed|ing)?|doxbin(?:ned)?)\s+(?:him|her|them|this (?:guy|dude|person|kid)|that (?:guy|dude|person|kid)|his|her|their)\b/i,
  /\b(?:doxx?|doxbin)\b[^.!?\n]{0,20}\b(?:him|her|them|his|her|their)\b/i,
  // Possession of someone's details.
  /\b(?:i|we)\s+(?:have|got|know)\b[^.!?\n]{0,30}\b(?:his|her|their)\s+(?:real name|real-life name|address|home address|ssn|social security|credit report|credit history|phone number|cell number|info|details|pii)\b/i,
  // Explicit real-name reveal.
  /\b(?:his|her|their)\s+real name\s+is\b/i,
];

function isNegatedMatch(folded: string, match: RegExpExecArray): boolean {
  const prefix = folded.slice(Math.max(0, match.index - 24), match.index);
  if (/\b(?:no|not|don'?t|do not|never|stop|without|against|refuse|won'?t|wouldn'?t|shouldn'?t)\b[^.!?\n]*$/i.test(prefix)) {
    return true;
  }
  return /\b(?:never|not|don'?t|do not|won'?t|wouldn'?t|shouldn'?t|ain'?t)\b/i.test(match[0]);
}

function isDoxxViolation(folded: string, links: ParsedLink[]): boolean {
  if (SSN_LITERAL_RE.test(folded)) return true;
  const scrubbed = scrubNonActionableText(folded);
  if (links.length > 0 && DOXX_PII_RE.test(scrubbed)) return true;
  for (const pattern of DOXX_PATTERNS) {
    const re = new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`);
    let match: RegExpExecArray | null;
    while ((match = re.exec(scrubbed)) !== null) {
      if (!isNegatedMatch(scrubbed, match)) return true;
      if (match.index === re.lastIndex) re.lastIndex += 1;
    }
  }
  return false;
}

// ---------------------------------------------------------------------------
// Public classification entry point
// ---------------------------------------------------------------------------

/**
 * Classify channel text. Deterministic priority: doxx (strong taboo) is
 * checked before warez when both signals appear in one message.
 */
export function classifyChannelText(rawText: string): ChannelTextPolicyResult {
  const { cleaned, hadControlChars, truncated } = stripObscuringChars(rawText);
  const foldedRaw = foldHomoglyphs(cleaned);
  const probe = defangForProbe(foldedRaw);
  const links = parseLinksFromProbe(probe);
  const folded = foldedRaw.toLowerCase();

  let category: LinkPolicyCategory | null = null;
  if (isDoxxViolation(folded, links)) category = 'doxx';
  else if (isWarezViolation(folded, links)) category = 'warez';

  return {
    action: category ? 'violation' : 'allow',
    category,
    reason: category ? LINK_POLICY_REASONS[category] : null,
    links,
    hasLinkLike: links.length > 0,
    hasUnsafeLink: links.some((link) => link.unsafe),
    cleaned,
    hadControlChars,
    truncated,
  };
}

/** Convenience predicate for callers that only need allow vs explicit violation. */
export function isChannelTextViolation(rawText: string): boolean {
  return classifyChannelText(rawText).action === 'violation';
}
