/**
 * Authored domain concept corpus for NisargDaemon (100 topics, 10 categories).
 *
 * Local-first: a matched topic is answered from this table without a model
 * call, without level/hint/answer values, and without operational uplift.
 * Triggers are matched as whole phrases, longest first.
 */

export type DomainCategoryId =
  | 'security_principles'
  | 'web_network'
  | 'crypto_passwords'
  | 'memory_binary'
  | 'reversing_debugging'
  | 'privacy_social'
  | 'hacker_culture'
  | 'ethics_law'
  | 'learning_practice'
  | 'game_world';

export interface DomainCategory {
  id: DomainCategoryId;
  label: string;
}

export interface DomainTopic {
  id: string;
  category: DomainCategoryId;
  topic: string;
  triggers: string[];
  reply: string;
}

export const DOMAIN_CATEGORIES: DomainCategory[] = [
  { id: 'security_principles', label: 'A. Security principles' },
  { id: 'web_network', label: 'B. Web and network' },
  { id: 'crypto_passwords', label: 'C. Cryptography and passwords' },
  { id: 'memory_binary', label: 'D. Memory, binary, and exploit craft' },
  { id: 'reversing_debugging', label: 'E. Reversing and debugging method' },
  { id: 'privacy_social', label: 'F. Privacy, identity, and social engineering' },
  { id: 'hacker_culture', label: 'G. Hacker culture and history' },
  { id: 'ethics_law', label: 'H. Ethics, law, and responsibility' },
  { id: 'learning_practice', label: 'I. Learning and practice' },
  { id: 'game_world', label: 'J. Matrix Breach world and game-general' },
];

export const DOMAIN_TOPICS: DomainTopic[] = [
  {
    id: 'dom-01',
    category: 'security_principles',
    topic: 'Trust boundaries',
    triggers: ['trust boundary', 'trust boundaries', 'trusting input', 'where to trust'],
    reply:
      "A trust boundary is the line where data or control passes from a less trusted side to a more trusted one. Good design checks assumptions at that line, not at the source. Where does your system change hands?",
  },
  {
    id: 'dom-02',
    category: 'security_principles',
    topic: 'Threat modeling',
    triggers: ['threat model', 'threat modeling', 'threat modelling', 'what could go wrong', 'attack planning'],
    reply:
      "Threat modeling asks what you protect, who might want it, and how they could get it before you build. It gives defenses a reason. Which asset would hurt most to lose?",
  },
  {
    id: 'dom-03',
    category: 'security_principles',
    topic: 'Least privilege',
    triggers: ['least privilege', 'minimal privilege', 'principle of least privilege', 'only permissions needed'],
    reply:
      "Least privilege gives a person or process only the access its task needs and no more. It limits damage and makes odd access easier to notice. What could be removed without breaking the work?",
  },
  {
    id: 'dom-04',
    category: 'security_principles',
    topic: 'Defense in depth',
    triggers: ['defense in depth', 'defence in depth', 'layered defenses', 'multiple layers of security'],
    reply:
      "Defense in depth stacks independent safeguards so one failure does not open everything. The layers should not share the same weak assumption.",
  },
  {
    id: 'dom-05',
    category: 'security_principles',
    topic: 'Attack surface',
    triggers: ['attack surface', 'exposed surface', 'what can be attacked'],
    reply:
      "Attack surface is everything an outsider can reach or influence: ports, inputs, accounts, APIs, dependencies. Shrinking it beats guarding every exposed edge.",
  },
  {
    id: 'dom-06',
    category: 'security_principles',
    topic: 'Authentication vs authorization',
    triggers: [
      'authentication vs authorization',
      'authentication vs authorisation',
      'difference between authentication and authorization',
      'login vs permission',
      'authn and authz',
      'authn vs authz',
    ],
    reply:
      "Authentication proves who you are; authorization decides what that identity may do. A system can prove identity perfectly and still fail to check limits.",
  },
  {
    id: 'dom-07',
    category: 'security_principles',
    topic: 'Fail-safe defaults',
    triggers: ['fail closed', 'fail-safe default', 'fail safe default', 'fail-open', 'default deny'],
    reply:
      "Fail-safe defaults deny unless a request clearly meets the rules, and fail-closed turns errors into blocks. Fail-open is convenient until the check crashes.",
  },
  {
    id: 'dom-08',
    category: 'security_principles',
    topic: 'Risk vs fear',
    triggers: ['risk vs fear', 'risk and fear', 'risk assessment', 'threat vs risk'],
    reply:
      "Risk weighs likelihood and impact; fear weighs how vivid a danger feels. Good security thinking measures the first without mistaking the second for evidence.",
  },
  {
    id: 'dom-09',
    category: 'security_principles',
    topic: 'Complexity as security cost',
    triggers: ['complexity security', 'complex systems security', 'complexity as a cost', 'more code more bugs'],
    reply:
      "Every feature, integration, or exception is another place for mistakes and another path to reason about. Complexity is a cost paid in attention and bugs.",
  },
  {
    id: 'dom-10',
    category: 'security_principles',
    topic: 'Security vs compliance',
    triggers: ['security vs compliance', 'compliance vs security', 'checklist security', 'audit vs security'],
    reply:
      "Compliance asks whether required controls can be shown to exist; security asks whether the system resists misuse. A checklist is not the same as understanding.",
  },
  {
    id: 'dom-11',
    category: 'web_network',
    topic: 'HTTP request and response',
    triggers: ['http request', 'http response', 'how http works', 'http protocol'],
    reply:
      "HTTP is a request-response protocol: a client sends a method, path, and headers, and a server replies with a status and often a body. It is stateless by design.",
  },
  {
    id: 'dom-12',
    category: 'web_network',
    topic: 'Cookies and sessions',
    triggers: ['session cookie', 'cookies', 'how cookies work', 'session id', 'session token', 'sessions'],
    reply:
      "A cookie is small data a browser stores for a site and sends on later requests. Sessions use one to link requests to a login state.",
  },
  {
    id: 'dom-13',
    category: 'web_network',
    topic: 'Same-origin policy and CORS',
    triggers: ['same-origin policy', 'same origin policy', 'same-origin', 'cors', 'cross-origin', 'cross origin'],
    reply:
      "The same-origin policy stops one site's scripts from reading another site's replies in the browser. CORS is a controlled exception declared by the server.",
  },
  {
    id: 'dom-14',
    category: 'web_network',
    topic: 'TLS handshake',
    triggers: ['tls handshake', 'how tls works', 'how does tls work', 'ssl handshake', 'https handshake', 'what is tls'],
    reply:
      "TLS negotiates keys and verifies the server's identity before encrypting a connection. Encryption protects the channel, not the other end's intentions.",
  },
  {
    id: 'dom-15',
    category: 'web_network',
    topic: 'Certificates and CAs',
    triggers: ['certificate authority', 'certificate authorities', 'x.509', 'x509', 'how certificates work', 'what is a certificate'],
    reply:
      "A certificate binds a public key to a name, and an authority signs that binding. The padlock proves a name; it does not prove good intentions.",
  },
  {
    id: 'dom-16',
    category: 'web_network',
    topic: 'DNS',
    triggers: ['domain name system', 'how dns works', 'name resolution', 'dns resolver', 'what is dns'],
    reply:
      "DNS turns names into addresses through resolvers and authoritative servers. It was built for scale and availability, not strong authenticity.",
  },
  {
    id: 'dom-17',
    category: 'web_network',
    topic: 'NAT and firewalls',
    triggers: ['network address translation', 'nat', 'firewalls', 'how firewalls work', 'port filtering'],
    reply:
      "NAT lets many private addresses share a public one by tracking connections; firewalls filter traffic by rules. Neither inspects intent.",
  },
  {
    id: 'dom-18',
    category: 'web_network',
    topic: 'Proxies and VPNs',
    triggers: ['proxies and vpns', 'how vpns work', 'vpn tunnel', 'forward proxy', 'reverse proxy'],
    reply:
      "A proxy forwards requests for you, and a VPN tunnels traffic to a remote gateway. Both move where traffic is observed; neither makes you anonymous.",
  },
  {
    id: 'dom-19',
    category: 'web_network',
    topic: 'Logs and observability',
    triggers: ['observability', 'audit log', 'logging and monitoring', 'what are logs', 'monitoring'],
    reply:
      "Logs record what happened, and observability is the ability to ask useful questions about a running system. An unmonitored alarm is just decoration.",
  },
  {
    id: 'dom-20',
    category: 'web_network',
    topic: 'Phishing and lookalike domains',
    triggers: ['lookalike domain', 'lookalike domains', 'phishing email', 'spoofed domain', 'fake domain'],
    reply:
      "Phishing borrows trust through a familiar brand, a near-correct domain, or urgent language. Checking how you arrived at a link beats memorizing tricks.",
  },
  {
    id: 'dom-21',
    category: 'crypto_passwords',
    topic: 'Hashing vs encryption',
    triggers: ['hashing vs encryption', 'hash vs encryption', 'difference between hashing and encryption', 'one-way hash'],
    reply:
      "Hashing maps input to a fixed-size fingerprint and is meant to be one-way; encryption is reversible with a key. Confusing them ruins password storage.",
  },
  {
    id: 'dom-22',
    category: 'crypto_passwords',
    topic: 'Password hashing and KDFs',
    triggers: ['password hashing', 'key derivation function', 'what is bcrypt', 'what is argon2', 'pbkdf2', 'scrypt', 'argon2'],
    reply:
      "Passwords belong in a slow, salted key-derivation function such as bcrypt, scrypt, Argon2, or PBKDF2. Speed is a login feature and a cracking liability.",
  },
  {
    id: 'dom-23',
    category: 'crypto_passwords',
    topic: 'Salting',
    triggers: ['password salt', 'what is a salt', 'salted hash', 'salting passwords'],
    reply:
      "A salt is unique random data added to each password before hashing, so identical passwords do not produce identical stored values. The salt is not secret.",
  },
  {
    id: 'dom-24',
    category: 'crypto_passwords',
    topic: 'MFA and passkeys',
    triggers: ['multi-factor', 'two-factor', 'what is mfa', 'what is 2fa', 'passkeys', 'what is a passkey', 'second factor'],
    reply:
      "Multi-factor authentication combines something you know with something you have or are. Passkeys use public-key credentials, which also blunts phishing.",
  },
  {
    id: 'dom-25',
    category: 'crypto_passwords',
    topic: 'Public-key cryptography',
    triggers: ['public-key cryptography', 'public key cryptography', 'public key', 'asymmetric cryptography', 'how rsa works'],
    reply:
      "Public-key cryptography uses a key pair: one half is shared and one stays private. It lets strangers establish trust, at more cost than shared-key methods.",
  },
  {
    id: 'dom-26',
    category: 'crypto_passwords',
    topic: 'Digital signatures',
    triggers: ['digital signature', 'digital signatures', 'signature verification', 'how signatures work'],
    reply:
      "A digital signature proves the holder of a private key approved a specific message and that the message has not changed. It says who signed, not whether it is safe.",
  },
  {
    id: 'dom-27',
    category: 'crypto_passwords',
    topic: 'Nonces and IVs',
    triggers: ['initialization vector', 'initialisation vector', 'what is a nonce', 'what is an iv', 'nonce reuse'],
    reply:
      "A nonce is used once, and an IV makes identical plaintexts encrypt differently. Reusing them in the wrong mode can leak relationships between messages.",
  },
  {
    id: 'dom-28',
    category: 'crypto_passwords',
    topic: 'Authenticated encryption',
    triggers: ['authenticated encryption', 'aead', 'aes-gcm', 'aes gcm', 'chacha20', 'poly1305', 'encrypt then mac'],
    reply:
      "Authenticated encryption protects confidentiality and integrity together, so tampered ciphertext is rejected. AES-GCM and ChaCha20-Poly1305 are common designs.",
  },
  {
    id: 'dom-29',
    category: 'crypto_passwords',
    topic: 'Key management and rotation',
    triggers: ['key management', 'key rotation', 'rotate keys', 'key storage', 'secrets management'],
    reply:
      "Cryptography is only as strong as its key handling: where keys live, who can read them, and how they are retired. A perfect cipher with a sticky-note key is a sticky note.",
  },
  {
    id: 'dom-30',
    category: 'crypto_passwords',
    topic: 'Randomness and entropy',
    triggers: ['entropy', 'how randomness works', 'random number generator', 'prng', 'csprng', 'secure random'],
    reply:
      "Security needs unpredictable values for keys, salts, tokens, and nonces. Simulation-grade randomness is not built to resist prediction; cryptographic generators are.",
  },
  {
    id: 'dom-31',
    category: 'memory_binary',
    topic: 'Stack vs heap',
    triggers: ['stack vs heap', 'stack and heap', 'call stack', 'heap memory', 'stack memory'],
    reply:
      "The call stack holds locals and return addresses in last-in, first-out order; the heap manages allocations with looser lifetimes. Each has its own mistakes.",
  },
  {
    id: 'dom-32',
    category: 'memory_binary',
    topic: 'Pointers and indirection',
    triggers: ['how pointers work', 'dereferencing', 'dereference', 'pointer indirection'],
    reply:
      "A pointer stores an address rather than a value, and dereferencing follows it. Indirection is powerful because a forged or stale address points somewhere real.",
  },
  {
    id: 'dom-33',
    category: 'memory_binary',
    topic: 'Virtual memory and address spaces',
    triggers: ['virtual memory', 'address space', 'address spaces', 'page table', 'how paging works', 'mmu'],
    reply:
      "Virtual memory gives each process its own view of contiguous addresses mapped to physical pages. Isolation comes from permissions and mappings, not secrecy.",
  },
  {
    id: 'dom-34',
    category: 'memory_binary',
    topic: 'Non-executable memory and return-oriented programming',
    triggers: [
      'return-oriented programming',
      'return oriented programming',
      'rop chain',
      'ret2libc',
      'non-executable memory',
      'data execution prevention',
      'data execution prevention',
      'what is nx',
      'what is dep',
    ],
    reply:
      "Non-executable memory stops data pages from running as code. Attackers then often reuse existing code fragments ending in returns, the idea behind return-oriented programming.",
  },
  {
    id: 'dom-35',
    category: 'memory_binary',
    topic: 'Buffer overflows',
    triggers: ['buffer overflow', 'buffer overflows', 'stack smash', 'overwrite buffer', 'out of bounds write'],
    reply:
      "A buffer overflow writes past a fixed-size region and changes adjacent memory. Consequences depend on what sits next; bounds checks remove the simplest forms.",
  },
  {
    id: 'dom-36',
    category: 'memory_binary',
    topic: 'Integer overflows',
    triggers: ['integer overflow', 'integer overflows', 'arithmetic overflow', 'integer wraparound'],
    reply:
      "Integer overflow happens when a calculation exceeds its type's range and wraps or saturates. A wrapped size can pass a check while the real copy is huge.",
  },
  {
    id: 'dom-37',
    category: 'memory_binary',
    topic: 'Use-after-free',
    triggers: ['use-after-free', 'use after free', 'what is uaf', 'dangling pointer'],
    reply:
      "A use-after-free reads or writes memory after it was freed. If the allocator reuses that slot, a stale pointer now touches new data in a new context.",
  },
  {
    id: 'dom-38',
    category: 'memory_binary',
    topic: 'Race conditions and TOCTOU',
    triggers: ['race condition', 'race conditions', 'toctou', 'time of check', 'time-of-use', 'time of use'],
    reply:
      "A race condition makes a result depend on timing between concurrent actions. Permission checks and resource use can be split by a gap where the world changes.",
  },
  {
    id: 'dom-39',
    category: 'memory_binary',
    topic: 'Exploit mitigations overview',
    triggers: [
      'address space layout randomization',
      'what is aslr',
      'aslr',
      'stack canary',
      'stack canaries',
      'stack cookie',
      'relro',
      'exploit mitigations',
      'what are mitigations',
    ],
    reply:
      "ASLR randomizes layouts, canaries detect stack overwrites, non-executable memory blocks injected code, and RELRO hardens relocation tables. They are speed bumps, not proofs.",
  },
  {
    id: 'dom-40',
    category: 'memory_binary',
    topic: 'Symbols, debug info and stripped binaries',
    triggers: ['stripped binary', 'stripped binaries', 'debug symbols', 'symbol table', 'stripping a binary', 'debug info'],
    reply:
      "Symbols and debug info map machine code back to names, variables, and source lines. Stripping removes those labels from a release binary but cannot erase behavior.",
  },
  {
    id: 'dom-41',
    category: 'reversing_debugging',
    topic: 'Observation before theory',
    triggers: ['observation before theory', 'observe first', 'look before guessing'],
    reply:
      "Observing what a system actually does before inventing a theory keeps investigation honest. A quick change followed by a careful look often teaches more than a long guess.",
  },
  {
    id: 'dom-42',
    category: 'reversing_debugging',
    topic: 'Differential testing',
    triggers: ['differential testing', 'differential test', 'differential fuzzing', 'compare outputs'],
    reply:
      "Differential testing runs the same input through two implementations or settings and compares results. Differences point to bugs, version drift, or hidden assumptions.",
  },
  {
    id: 'dom-43',
    category: 'reversing_debugging',
    topic: 'Breakpoints and watchpoints',
    triggers: ['how breakpoints work', 'debugger breakpoint', 'conditional breakpoint', 'watchpoint', 'watchpoints'],
    reply:
      "A breakpoint pauses execution at a chosen instruction so you can inspect state. Watchpoints and conditions narrow the pause to when a value changes.",
  },
  {
    id: 'dom-44',
    category: 'reversing_debugging',
    topic: 'Reading assembly',
    triggers: ['reading assembly', 'read assembly', 'x86 assembly', 'assembly language', 'how to read assembly'],
    reply:
      "Reading assembly means following registers, flags, the stack, and calls. Start with control flow and data movement; loops and checks become recognizable with practice.",
  },
  {
    id: 'dom-45',
    category: 'reversing_debugging',
    topic: 'Crash triage',
    triggers: ['crash triage', 'triage a crash', 'crash analysis', 'core dump', 'segfault', 'crash dump'],
    reply:
      "Crash triage starts with reproducing the crash and reading the faulting address, call stack, and registers. Ask whether the bad value came from input or corruption.",
  },
  {
    id: 'dom-46',
    category: 'reversing_debugging',
    topic: 'Minimizing a reproducer',
    triggers: ['minimize reproducer', 'minimizing a reproducer', 'minimal reproducer', 'reduce test case', 'minimize a crash'],
    reply:
      "A minimal reproducer removes everything not needed to trigger a bug while keeping it reliable. Smaller cases are easier to reason about and often reveal the cause.",
  },
  {
    id: 'dom-47',
    category: 'reversing_debugging',
    topic: 'Reading a patch diff',
    triggers: ['patch diff', 'reading a patch', 'read a diff', 'security patch', 'diff review'],
    reply:
      "A patch diff shows what changed, and security patches often reveal the bug through the guard that was added. Ask what input the new check protects against.",
  },
  {
    id: 'dom-48',
    category: 'reversing_debugging',
    topic: 'Fuzzing mindset',
    triggers: ['fuzz testing', 'fuzzing', 'how fuzzers work', 'mutation testing'],
    reply:
      "Fuzzing feeds many altered inputs to a program and watches for crashes, hangs, or broken expectations. Good fuzzing pairs a seed corpus with coverage feedback.",
  },
  {
    id: 'dom-49',
    category: 'reversing_debugging',
    topic: 'Reproducibility',
    triggers: ['reproducibility', 'how to reproduce', 'reproducible results', 'intermittent bug'],
    reply:
      "Reproducibility means the same conditions produce the same observation reliably. Record inputs, versions, environment, and timing; if a bug appears only sometimes, timing is part of it.",
  },
  {
    id: 'dom-50',
    category: 'reversing_debugging',
    topic: 'Notes and write-ups',
    triggers: ['write-up', 'writeup', 'write up', 'keep notes', 'notes'],
    reply:
      "Notes turn a pile of attempts into a map of what was tried and what it showed. A short write-up forces clarity about the question, the change, and the result.",
  },
  {
    id: 'dom-51',
    category: 'privacy_social',
    topic: 'Privacy vs secrecy',
    triggers: ['privacy vs secrecy', 'privacy and secrecy', 'what is privacy', 'privacy vs security'],
    reply:
      "Secrecy hides information from everyone; privacy is about who decides how information is used and shared. A system can keep no secrets and still watch too much.",
  },
  {
    id: 'dom-52',
    category: 'privacy_social',
    topic: 'Metadata',
    triggers: ['what is metadata', 'metadata', 'data about data', 'metadata privacy'],
    reply:
      "Metadata is information about information: who called whom, when, and for how long. Patterns in metadata can reveal relationships that content never would.",
  },
  {
    id: 'dom-53',
    category: 'privacy_social',
    topic: 'Consent',
    triggers: ['informed consent', 'what is consent', 'data consent', 'permission to collect'],
    reply:
      "Consent is meaningful when it is informed, specific, and can be withdrawn without punishment. A buried checkbox is closer to a shrug than an agreement.",
  },
  {
    id: 'dom-54',
    category: 'privacy_social',
    topic: 'Social engineering',
    triggers: ['social engineering', 'social engineer', 'human hacking', 'what is social engineering'],
    reply:
      "Social engineering targets people through trust, urgency, and authority. Defenses include slower verification through known channels and a culture where saying no is safe.",
  },
  {
    id: 'dom-55',
    category: 'privacy_social',
    topic: 'Pretexting',
    triggers: ['pretexting', 'pretext', 'fake identity story', 'impersonation call'],
    reply:
      "Pretexting invents a believable role or story to persuade someone to share access or information. Callback verification through a known channel breaks most cheap pretexts.",
  },
  {
    id: 'dom-56',
    category: 'privacy_social',
    topic: 'Phishing red flags',
    triggers: ['phishing red flags', 'red flags phishing', 'spot phishing', 'suspicious email', 'suspicious message', 'how to spot phishing'],
    reply:
      "Phishing clues include urgency, mismatched senders, unexpected attachments, credential requests, and links whose destination differs from the text. No single clue is proof.",
  },
  {
    id: 'dom-57',
    category: 'privacy_social',
    topic: 'Doxxing and harassment',
    triggers: ['doxxing', 'doxing', 'online harassment', 'publishing personal info'],
    reply:
      "Doxxing publishes private information to expose, intimidate, or mobilize others against a person. It turns data into a weapon with harm far beyond the screen.",
  },
  {
    id: 'dom-58',
    category: 'privacy_social',
    topic: 'Handles and pseudonyms',
    triggers: ['pseudonym', 'pseudonyms', 'online identity', 'screen name', 'chosen handle'],
    reply:
      "A handle is a chosen name that separates a persona from a person. Pseudonyms protect privacy, and reuse across sites can also link activities together.",
  },
  {
    id: 'dom-59',
    category: 'privacy_social',
    topic: 'Data minimization',
    triggers: ['data minimization', 'minimize data', 'collect less data', 'store less data'],
    reply:
      "Data minimization means collecting and keeping only what a stated purpose needs. Data you never store cannot leak, be subpoenaed, or be repurposed later.",
  },
  {
    id: 'dom-60',
    category: 'privacy_social',
    topic: 'Surveillance and chilling effects',
    triggers: ['chilling effect', 'chilling effects', 'mass surveillance', 'being watched online'],
    reply:
      "Surveillance changes behavior even when nobody acts on the observation. People who know they are watched may avoid legitimate questions and relationships.",
  },
  {
    id: 'dom-61',
    category: 'hacker_culture',
    topic: 'BBS era',
    triggers: ['bulletin board system', 'what is a bbs', 'bbs era', 'dial-up bbs', 'bulletin board'],
    reply:
      "A bulletin board system was a computer you dialed into by modem to read messages, trade files, and play door games. BBSes formed local communities in the 1980s and early 1990s.",
  },
  {
    id: 'dom-62',
    category: 'hacker_culture',
    topic: 'Phrack and zines',
    triggers: ['what is phrack', 'phrack', 'what is a zine', 'hacker zine', 'ezine', 'zines'],
    reply:
      "Phrack is a long-running underground technical zine that began in the mid-1980s, carrying articles on telephony, systems, and exploitation. Zines passed knowledge hand to hand.",
  },
  {
    id: 'dom-63',
    category: 'hacker_culture',
    topic: '2600 and phone phreaking',
    triggers: ['phone phreaking', 'what is phreaking', 'phreaking history', '2600 hz', '2600 hertz', 'blue box', 'red box'],
    reply:
      "Phone phreaking explored telephone signaling, using tones such as 2600 Hz to make switches do unexpected things. It grew in the 1960s and 1970s around curiosity about a hidden network.",
  },
  {
    id: 'dom-64',
    category: 'hacker_culture',
    topic: 'DEF CON and HOPE',
    triggers: ['def con', 'defcon', 'hope conference', 'hacker conference', 'hacker conventions'],
    reply:
      "DEF CON began in 1993 as a broad gathering for the hacker community, and HOPE started in 1994 in New York. Conferences gave researchers a place to share and argue.",
  },
  {
    id: 'dom-65',
    category: 'hacker_culture',
    topic: 'Responsible-disclosure history',
    triggers: ['responsible disclosure', 'coordinated disclosure', 'disclosure history', 'vulnerability disclosure'],
    reply:
      "Responsible disclosure tells a vendor about a flaw and allows time to fix it before publishing details. The norms grew through the 1990s and 2000s as researchers argued over timelines.",
  },
  {
    id: 'dom-66',
    category: 'hacker_culture',
    topic: 'Open source and shareware',
    triggers: ['what is open source', 'open source', 'what is shareware', 'shareware', 'free software'],
    reply:
      "Open source makes source code available for inspection and reuse, while shareware distributed software for trial or honor-based payment. Reading good source teaches systems.",
  },
  {
    id: 'dom-67',
    category: 'hacker_culture',
    topic: 'Crackmes and reverser culture',
    triggers: ['crackme', 'crackmes', 'keygenme', 'reverser culture', 'reverse engineering puzzles'],
    reply:
      "Crackmes are small programs made to be reverse engineered as puzzles in the reversing community. They teach debugging, assembly reading, and recognizing checks safely.",
  },
  {
    id: 'dom-68',
    category: 'hacker_culture',
    topic: 'Early network protocols',
    triggers: ['x.25', 'x25', 'packet switching', 'early network protocols', 'uucp', 'fidonet', 'arpanet'],
    reply:
      "Early protocols such as X.25 packet switching and store-and-forward systems like UUCP connected machines before the web. Scarce bandwidth shaped their careful design.",
  },
  {
    id: 'dom-69',
    category: 'hacker_culture',
    topic: 'Archive preservation',
    triggers: ['digital preservation', 'archive preservation', 'old archives', 'preserving software', 'emulation'],
    reply:
      "Digital preservation keeps old software and documents readable as hardware and formats vanish. It combines migration, emulation, checksums, and documentation of context.",
  },
  {
    id: 'dom-70',
    category: 'hacker_culture',
    topic: 'Legend vs myth in hacker lore',
    triggers: ['hacker lore', 'legend vs myth', 'hacker myths', 'kevin mitnick', 'hacker legends'],
    reply:
      "Hacker history mixes documented events, personal memory, and repeated legend. Some stories are well supported, others drift, and good history checks primary sources.",
  },
  {
    id: 'dom-71',
    category: 'ethics_law',
    topic: 'Sandbox vs real world',
    triggers: ['sandbox vs real world', 'safe practice', 'practice lab', 'simulation vs real'],
    reply:
      "A sandbox is a contained place where mistakes stay contained. Practicing there builds skill without real damage, and keeping that boundary clear matters.",
  },
  {
    id: 'dom-72',
    category: 'ethics_law',
    topic: 'Authorization and scope',
    triggers: ['authorized testing', 'rules of engagement', 'scope of testing', 'permission to test', 'penetration testing permission'],
    reply:
      "Authorization defines what you may test, for whom, for how long, and within which limits. Scope should be written before work begins, because permission changes everything.",
  },
  {
    id: 'dom-73',
    category: 'ethics_law',
    topic: 'Responsible disclosure',
    triggers: ['report a vulnerability', 'reporting a bug', 'bug bounty', 'responsible reporting'],
    reply:
      "Responsible reporting gives the affected owner a clear private report and enough time to fix it. Good reports include reproduction, impact, and restraint.",
  },
  {
    id: 'dom-74',
    category: 'ethics_law',
    topic: 'Curiosity vs harm',
    triggers: ['curiosity vs harm', 'curiosity and harm', 'just curious', 'learning vs harming'],
    reply:
      "Curiosity asks how something works; harm asks who gets hurt and whether anyone asked you to find out. The difference shows up in targets, consent, and restraint.",
  },
  {
    id: 'dom-75',
    category: 'ethics_law',
    topic: 'Knowledge is neutral critique',
    triggers: ['knowledge is neutral', 'information wants to be free', 'neutral knowledge', 'knowledge vs action'],
    reply:
      "Knowledge can look neutral, yet the systems that share it and the uses it enables are not. A detailed technique changes what is possible for different people.",
  },
  {
    id: 'dom-76',
    category: 'ethics_law',
    topic: 'Legal boundaries',
    triggers: ['legal boundaries', 'computer fraud', 'hacking laws', 'cyber law', 'legality of hacking'],
    reply:
      "Computer laws vary, but many treat unauthorized access, interception, and damage as serious offenses regardless of intent. When unsure, get written permission.",
  },
  {
    id: 'dom-77',
    category: 'ethics_law',
    topic: 'Privacy of others',
    triggers: ['privacy of others', 'respecting privacy', 'other people privacy', 'personal data ethics'],
    reply:
      "Handling someone else's data means handling a piece of their life. That a file is accessible, leaked, or easy to read does not make using it fair.",
  },
  {
    id: 'dom-78',
    category: 'ethics_law',
    topic: 'Credit and citation',
    triggers: ['credit and citation', 'giving credit', 'cite sources', 'attribution'],
    reply:
      "Citing sources lets readers check your work and honors the people whose effort made it possible. When an idea is not yours, say so.",
  },
  {
    id: 'dom-79',
    category: 'ethics_law',
    topic: 'When to stop',
    triggers: ['when to stop testing', 'knowing when to stop', 'diminishing returns', 'restraint in testing'],
    reply:
      "There is a point where more testing stops producing understanding and starts producing risk. Recognition of fatigue and diminishing returns is a skill.",
  },
  {
    id: 'dom-80',
    category: 'ethics_law',
    topic: 'Responsible use of security skills',
    triggers: ['responsible use', 'responsible security', 'using skills responsibly', 'ethical hacking'],
    reply:
      "Security skills reveal how systems fail, so they carry weight. Use them inside permission, protect the people whose data you meet, and share in ways that help defenders.",
  },
  {
    id: 'dom-81',
    category: 'learning_practice',
    topic: 'Deliberate practice',
    triggers: ['deliberate practice', 'how to practice', 'practice effectively', 'get better at security'],
    reply:
      "Deliberate practice targets one specific weakness with focused feedback instead of repeating what you know. It is slower and less comfortable than grinding, and it works.",
  },
  {
    id: 'dom-82',
    category: 'learning_practice',
    topic: 'Asking better questions',
    triggers: ['asking better questions', 'ask better questions', 'how to ask questions', 'good questions'],
    reply:
      "A better question is specific, testable, and small enough to resolve with an observation. Questions about what happened leave more room for evidence than why.",
  },
  {
    id: 'dom-83',
    category: 'learning_practice',
    topic: 'Reading primary sources',
    triggers: ['primary sources', 'read primary sources', 'reading originals', 'original sources'],
    reply:
      "Primary sources are original papers, advisories, manuals, code, and notes from the people who did the work. They let you check what a summary quietly changed.",
  },
  {
    id: 'dom-84',
    category: 'learning_practice',
    topic: 'Explaining to learn',
    triggers: ['explaining to learn', 'explain to learn', 'rubber duck', 'rubber duck debugging', 'teach others'],
    reply:
      "Explaining an idea exposes the gaps that familiarity hides. If you cannot describe it simply, you may be carrying a phrase instead of an understanding.",
  },
  {
    id: 'dom-85',
    category: 'learning_practice',
    topic: 'Plateaus',
    triggers: ['learning plateau', 'plateaus', 'not improving', 'stuck at same skill', 'hit a plateau'],
    reply:
      "Plateaus are normal and often mean current habits have finished teaching what they can. Change the practice, seek feedback, or study another approach.",
  },
  {
    id: 'dom-86',
    category: 'learning_practice',
    topic: 'Learning from failure',
    triggers: ['learning from failure', 'learn from failure', 'learn from mistakes', 'learning from mistakes'],
    reply:
      "Failure becomes useful when examined closely enough to yield a rule. Ask what assumption was wrong and what you would test next; that is how a repeat becomes a lesson.",
  },
  {
    id: 'dom-87',
    category: 'learning_practice',
    topic: 'Sleep, rest and burnout',
    triggers: ['burnout', 'rest and burnout', 'tired mind', 'taking breaks', 'sleep and learning'],
    reply:
      "Rest is part of learning, not a break from it. Tired minds repeat the same mistake with great determination, and sleep lets the pattern settle.",
  },
  {
    id: 'dom-88',
    category: 'learning_practice',
    topic: 'Healthy comparison',
    triggers: ['healthy comparison', 'comparing yourself', 'comparing to others', 'jealousy of others'],
    reply:
      "Comparing yourself to others helps when it produces curiosity about methods and harms when it produces a verdict about worth. Study what they did differently.",
  },
  {
    id: 'dom-89',
    category: 'learning_practice',
    topic: 'Keeping a lab notebook',
    triggers: ['lab notebook', 'keeping notes', 'write things down', 'research journal'],
    reply:
      "A lab notebook records what you tried, what you expected, and what happened. It slows you enough to notice patterns and saves you from repeating dead ends.",
  },
  {
    id: 'dom-90',
    category: 'learning_practice',
    topic: 'Building a personal curriculum',
    triggers: ['personal curriculum', 'learning plan', 'study plan', 'what to learn next'],
    reply:
      "A personal curriculum maps what you want to understand around projects and questions. Include fundamentals, practice, and primary sources, then revise as curiosity sharpens.",
  },
  {
    id: 'dom-91',
    category: 'game_world',
    topic: 'What Matrix Breach is',
    triggers: ['matrix breach', 'about the game', 'what is this game', 'what is matrix breach'],
    reply:
      "Matrix Breach is an educational puzzle game about memory, binary, and classic exploitation concepts inside a fictional terminal world. Every target here is simulated.",
  },
  {
    id: 'dom-92',
    category: 'game_world',
    topic: 'Memory as metaphor',
    triggers: ['memory as metaphor', 'memory metaphor', 'memory in the game', 'ram as metaphor'],
    reply:
      "In this game memory is both a technical subject and a metaphor for attention and habit. You can inspect and change values, just as assumptions can be examined.",
  },
  {
    id: 'dom-93',
    category: 'game_world',
    topic: 'Why the game withholds solutions',
    triggers: ['why hide answers', 'why not give answers', 'figuring it out', 'handed over solution'],
    reply:
      "A handed-over solution is easy to forget because nothing in you had to change to receive it. A found solution sticks because it is tied to your own observation.",
  },
  {
    id: 'dom-94',
    category: 'game_world',
    topic: 'The Archive and zines as sources',
    triggers: ['zine library', 'phrack archive', 'archive articles', 'what is in the archive', 'the archive in the game'],
    reply:
      "The Archive is part library and part practice ground, with zines and explainers linking puzzles to real history. Reading around a topic gives context a single puzzle cannot.",
  },
  {
    id: 'dom-95',
    category: 'game_world',
    topic: 'IRC as a period room',
    triggers: ['period room', 'irc window', 'irc in the game', 'chat room in the game'],
    reply:
      "The IRC window is a period room where the social texture of an earlier network era can be felt. People trade tips, jokes, and links while a channel keeps running.",
  },
  {
    id: 'dom-96',
    category: 'game_world',
    topic: 'The player handle and identity',
    triggers: ['player handle', 'chosen name', 'identity in the game', 'handle identity', 'my handle'],
    reply:
      "A handle is a name chosen rather than inherited, which is why online identity feels both free and fragile. In this world it is how a network remembers you.",
  },
  {
    id: 'dom-97',
    category: 'game_world',
    topic: 'Failure as curriculum',
    triggers: ['failure as curriculum', 'failing in the game', 'why fail', 'failure in a puzzle', 'try again'],
    reply:
      "Failure in a puzzle is information about where your model and the system disagree. The sting is real, and a calm look at a wrong attempt often teaches more than an easy win.",
  },
  {
    id: 'dom-98',
    category: 'game_world',
    topic: 'Why debriefs exist',
    triggers: ['why debrief', 'what is a debrief', 'after completion', 'working values', 'debriefs'],
    reply:
      "A debrief turns a solved puzzle into transferable understanding by showing why the approach worked and what else would have. Reflection is how experience becomes knowledge.",
  },
  {
    id: 'dom-99',
    category: 'game_world',
    topic: 'The sandbox boundary',
    triggers: ['sandbox boundary', 'ethics in the game', 'simulated hacking', 'safe lab in the game', 'practice safely'],
    reply:
      "The game is a sandbox: every target is fictional, every system is simulated, every technique stays inside the lesson. Carry the curiosity out; leave unauthorized actions here.",
  },
  {
    id: 'dom-100',
    category: 'game_world',
    topic: 'Simulation thought experiment',
    triggers: ['simulation thought experiment', 'thought experiment', 'are we in a simulation', 'simulated reality', 'what is a simulation', 'what is simulation', 'simulation'],
    reply:
      "The simulation thought experiment asks what would change if the world were constructed rather than given. Either way, the useful move is to ask which beliefs you can check.",
  },
];

export const DOMAIN_LINE_COUNT = DOMAIN_TOPICS.length;

/** Build lowercase match index once (longest triggers first). */
export const DOMAIN_TRIGGER_INDEX: Array<{ topic: DomainTopic; trigger: string }> = DOMAIN_TOPICS.flatMap((topic) =>
  topic.triggers.map((trigger) => ({ topic, trigger: trigger.toLowerCase() })),
).sort((a, b) => b.trigger.length - a.trigger.length);
