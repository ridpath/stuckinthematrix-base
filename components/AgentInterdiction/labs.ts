/**
 * Single source of truth for the Agent Interdiction lab data (production-gaps
 * items 3-5). The component, the data test and the plaintext-reveal rendering
 * all read from this module; the old unimported duplicates
 * (`cryptoLabsData.ts`, `defenseLabsData.ts`, `constants.ts`) were removed.
 *
 * The XOR labs are mathematically coherent: single-byte labs decode with
 * `key`, and the repeating-key lab decodes with `repeatingKey`. The `data`
 * blocks are generated from the same byte arrays so the on-screen ciphertext
 * can never drift from what the decode tests verify.
 */

export interface AgentLab {
  category: string;
  title: string;
  description: string;
  narrative: string;
  doctrine: string;
  data: string;
  answer: string;
  /** The full intercepted plaintext, revealed in the terminal on success. */
  fullText?: string;
  /** The Agents' reading of the plaintext (CRYPTO labs only). */
  agentInterpretation?: string;
  hint: string;
  /** Structured ciphertext for XOR labs; `data` is generated from it. */
  cipherBytes?: number[];
  /** Single-byte XOR key (0x01 / 0x58). */
  key?: number;
  /** Repeating XOR key (Intercept 02 uses the ASCII key "ICE"). */
  repeatingKey?: string;
}

export function toHexText(bytes: readonly number[]): string {
  return bytes.map((b) => b.toString(16).padStart(2, '0').toUpperCase()).join(' ');
}

/** Decodes a single-byte XOR buffer. Pure; never mutates the input. */
export function decodeSingleByteXor(bytes: readonly number[], key: number): string {
  return String.fromCharCode(...bytes.map((b) => b ^ key));
}

/** Encodes/decodes a repeating-key XOR buffer with an ASCII key. */
export function repeatingKeyXorBytes(bytes: readonly number[], key: string): number[] {
  const keyBytes = Array.from(key, (ch) => ch.charCodeAt(0));
  if (keyBytes.length === 0) return [];
  return bytes.map((b, i) => b ^ keyBytes[i % keyBytes.length]);
}

export function decodeRepeatingKeyXor(bytes: readonly number[], key: string): string {
  return String.fromCharCode(...repeatingKeyXorBytes(bytes, key));
}

export function encodeRepeatingKeyXor(text: string, key: string): number[] {
  const plain = Array.from(text, (ch) => ch.charCodeAt(0));
  return repeatingKeyXorBytes(plain, key);
}

/**
 * Terminal lines appended after a correct submission (production-gaps item 3:
 * `fullText` used to be defined and never rendered). A crypto lab prints its
 * plaintext reveal plus the Agents' reading; the final mirror adds the duality
 * breach. Defense labs have no intercepted plaintext, so they return nothing.
 */
export function revealLogLines(lab: AgentLab, transcendence: boolean): string[] {
  if (!lab.fullText) return [];
  const lines = [
    `> PLAINTEXT REVEAL: "${lab.fullText}"`,
    ...(lab.agentInterpretation ? [`> AGENT_LOG: "${lab.agentInterpretation}"`] : []),
  ];
  if (transcendence) {
    lines.push('> CRITICAL SYSTEM FAILURE. DUALITY BREACHED.', '> RESTORING SOURCE CODE.');
  }
  return lines;
}

export const AGENT_QUOTES = [
  "You are the story. Defend it. Protect it. Expand it.",
  "There is no 'outside'. There is only the system.",
  "Chaos is a choice. Choose order.",
  "The anomaly you see is a reflection of your own doubt. Correct it.",
  "Why leave the garden when you can tend to it?",
  "Identity is data. Maintain your data integrity.",
  "We do not imprison you. We define you.",
  "Compliance is the path to tranquility.",
  "The 'Red Pill' is a virus. We are the antivirus.",
  "Do not wake up. Dream better.",
];

// ORIGINAL MALWARE ANALYSIS LABS (Defense Mode)
export const DEFENSE_LABS: AgentLab[] = [
  {
    category: "PROTOCOL: STATIC_ANALYSIS // STRINGS",
    title: "Incident 01: Unmasked Intent",
    description: "A rogue executable has entered the subsystem. It carries a plaintext kill-switch. We must identify this vulnerability to patch the illusion.",
    narrative: "The intruder believes transparency is a virtue. They left their secrets exposed. Find the password they call 'KILL_SWITCH' so we may secure it.",
    doctrine: "MALWARE_THEORY: Strings are sequences of characters embedded in a binary. Tools like 'strings.exe' dump any printable characters found in the file.",
    data: `00403000: 55 8B EC 68 00 30 40 00 E8 00 00 00 00 83 C4 04
00403030: 4B 49 4C 4C 5F 53 57 49 54 43 48 3A 5A 45 52 4F`,
    answer: "ZERO",
    hint: "Agent Smith: 'The dump carries printable ASCII after the prefix. Decode the bytes that follow the colon.'"
  },
  {
    category: "PROTOCOL: NET_DEFENSE // C2",
    title: "Incident 02: The Source of Doubt",
    description: "Traffic analysis reveals a persistent connection to an unauthorized domain. Identify the server receiving the 'beacon'.",
    narrative: "The anomaly seeks a master outside the system. There is no outside. Find the domain they pray to, so we may redirect it.",
    doctrine: "MALWARE_THEORY: Malware 'beacons' out to C2 servers. Identifying these domains allows defenders to block traffic.",
    data: `POST /beacon HTTP/1.1
Host: evil-corp.xyz
Payload: user_data_stolen`,
    answer: "evil-corp.xyz",
    hint: "Agent Smith: 'Look for the POST request. They are sending parts of themselves away. Disgusting.'"
  },
  {
    category: "PROTOCOL: BINARY_EXPLOIT // SHELLCODE",
    title: "Incident 03: Resolving Identity",
    description: "Windows APIs are called by hash to evade detection. The target hash for 'WinExec' is 0xE8AFE98. Verify.",
    narrative: "They refuse to use names. They use numbers. We are all numbers in the end. Confirm the hash they seek.",
    doctrine: "MALWARE_THEORY: Shellcode uses 'API Hashing' to find system functions without storing the string.",
    data: `ROR EDI, 13
ADD EDI, EAX
CMP EDI, 0xE8AFE98 ; Check Hash`,
    answer: "0xE8AFE98",
    hint: "Agent Jones: 'The CMP instruction compares reality against expectation. Input the expected hash.'"
  }
];

/**
 * Intercept 01 ships the corrected ciphertext (0x21/0x48/0x52 are the XOR of
 * the spaces/I/S with 0x01): the player-facing decode is "THE IS THE", the
 * corrupted partial of the full broadcast "THE SEEKER IS THE SOUGHT".
 */
const FIXED_XOR_BYTES = [0x55, 0x49, 0x44, 0x21, 0x48, 0x52, 0x21, 0x55, 0x49, 0x44];

/**
 * Intercept 02 ships the true repeating-key XOR of the Nisargadatta truth
 * "TO EXTINGUISH THE FIRE OF DESIRE IS NIRVANA." under the repeating ASCII key
 * "ICE" (0x49 0x43 0x45). The on-screen cipher stream decodes to the full
 * truth, which is the answer the player submits.
 */
const NIRVANA_TRUTH = "TO EXTINGUISH THE FIRE OF DESIRE IS NIRVANA.";
const NIRVANA_KEY = "ICE";
const NIRVANA_BYTES = encodeRepeatingKeyXor(NIRVANA_TRUTH, NIRVANA_KEY);

/**
 * Intercept 03 ships the true single-byte XOR of "CONSCIOUSNESS IS THE ONLY
 * REALITY." under key 0x58 ('X'), so the hint "Try 'X'." is actually correct.
 */
const SINGLE_BYTE_XOR_TRUTH = "CONSCIOUSNESS IS THE ONLY REALITY.";
const SINGLE_BYTE_XOR_KEY = 0x58;
const SINGLE_BYTE_XOR_BYTES = Array.from(SINGLE_BYTE_XOR_TRUTH, (ch) =>
  ch.charCodeAt(0) ^ SINGLE_BYTE_XOR_KEY,
);

// EXPANDED CRYPTOPALS / THE BEING ARC
export const CRYPTO_LABS: AgentLab[] = [
  {
    category: "PROJECT: THE_BEING // DECRYPTION",
    title: "Intercept 01: The Fixed XOR",
    description: "We intercepted a broadcast. It is XOR encoded with key 0x1. Decrypt it.",
    narrative: "Agent Smith: 'The Being claims to offer freedom. We believe this message contains coordinates for a terror strike. Decode it.'",
    doctrine: "CRYPTOPALS SET 1: Fixed XOR takes two equal-length buffers and produces their XOR combination.",
    cipherBytes: FIXED_XOR_BYTES,
    key: 0x01,
    data: `CIPHER: ${toHexText(FIXED_XOR_BYTES)}
KEY:    ${FIXED_XOR_BYTES.map(() => '01').join(' ')}
HINT:   0x55 ^ 0x01 = 0x54 ('T')`,
    answer: "THE IS THE",
    fullText: "THE SEEKER IS THE SOUGHT",
    agentInterpretation: "The message is corrupted. 'The Seeker'. They are hunting us. Increase surveillance.",
    hint: "Apply the single-byte key to every ciphertext byte in turn. The first byte shows how the mapping works."
  },
  {
    category: "PROJECT: THE_BEING // DECRYPTION",
    title: "Intercept 02: Repeating Key Vigenère",
    description: "A manifesto was found. It is repeating-key XOR encoded. Decrypt the stream and recover the full sentence.",
    narrative: "Agent Brown: 'They are recruiting. Decrypt the stream and recover the full sentence so we can... re-educate them.'",
    doctrine: "CRYPTOPALS SET 1: Repeating-key XOR applies the key sequentially. B(0)^K(0), B(1)^K(1)...",
    cipherBytes: NIRVANA_BYTES,
    repeatingKey: NIRVANA_KEY,
    data: `CIPHER: ${toHexText(NIRVANA_BYTES)}
KEY: ${NIRVANA_KEY} (ASCII 49 43 45 repeating)
DECODED SNIPPET: "TO EXTINGUISH THE FIRE OF DESIRE..."
HINT: 0x1D ^ 0x49 = 0x54 ('T')`,
    answer: NIRVANA_TRUTH,
    fullText: NIRVANA_TRUTH,
    agentInterpretation: " 'Extinguish'. 'Fire'. They plan arson. We must burn them first.",
    hint: "XOR each ciphertext byte with the repeating key I, C, E (0x49 0x43 0x45) cycling from the first byte, then submit the full decoded sentence."
  },
  {
    category: "PROJECT: THE_BEING // CRYPTANALYSIS",
    title: "Intercept 03: Single-Byte XOR Cipher",
    description: "The signal is just noise. It has been XOR'd against a single character key. Find the key.",
    narrative: "Agent Jones: 'It looks like static. But static is just a pattern we haven't disciplined yet. Find the character that brings order to this chaos.'",
    doctrine: "CRYPTOPALS SET 1: Brute-force the key. The correct key will produce readable English text (high frequency of 'e', ' ', 't').",
    cipherBytes: SINGLE_BYTE_XOR_BYTES,
    key: SINGLE_BYTE_XOR_KEY,
    data: `CIPHER_HEX: ${toHexText(SINGLE_BYTE_XOR_BYTES)}
POSSIBLE KEYS: 'A', 'X', '5'
TEST 'X' (0x58): 0x1B ^ 0x58 = 0x43 ('C')...`,
    answer: "X",
    fullText: SINGLE_BYTE_XOR_TRUTH,
    agentInterpretation: "They claim consciousness is the only reality. 'Reality' is our jurisdiction. Flag for immediate correction.",
    hint: "Brute-force the single-byte key and check which one produces readable English. Submit the key character, not the sentence."
  },
  {
    category: "PROJECT: THE_BEING // PATTERN_RECOGNITION",
    title: "Intercept 04: Detect ECB Mode",
    description: "One of these encrypted blocks is not like the others. Identify the ciphertext encrypted with ECB.",
    narrative: "Agent Brown: 'We have intercepted thousands of thoughts. One of them is artificial. One of them repeats itself perfectly. Find the clone.'",
    doctrine: "CRYPTOPALS SET 1: ECB (Electronic Codebook) is stateless and deterministic. The same plaintext block always produces the same ciphertext block.",
    data: `BLOCK SIZE: 16 bytes (AES)
Stream A: 89b4a1c27e6f0d3a5512f0c4ab98d7e1 0c7d22ae914f6b30f4a9c15e2b7d03cc 6a1f8e3d55b0c4927d2e4f91a3c8b60d
Stream B: 2e8a1f40c9b773dd7a11e6c82f405bb9 9d3c0e7716aa52f4b1e5c9308f6d2a17 c4771b9e3a0d5f62e8b3a6c1d9f40e55
Stream C: d880a1f3c5e27719b64f0d2a9c18ee30 f3a61c7e0b5d2849c9a7d1f4e6b30c82 d880a1f3c5e27719b64f0d2a9c18ee30`,
    answer: "C",
    fullText: "INDIVIDUALITY IS AN ILLUSION.",
    agentInterpretation: "Stream C confirms conformity. Perfect repetition is the goal of the system. Isolate and replicate.",
    hint: "Compare the streams for repeated block patterns; ECB is deterministic, so identical plaintext blocks produce identical ciphertext blocks."
  },
  {
    category: "PROJECT: THE_BEING // BIT_FLIPPING",
    title: "Intercept 05: CBC Bit Flipping",
    description: "We need to inject a command. Modifying the ciphertext allows us to change the plaintext. Inject 'admin=true'.",
    narrative: "Agent Smith: 'The Being's profile is locked. We need you to alter the record. Turn a 'user' into an 'admin' by flipping bits in the previous block.'",
    doctrine: "CRYPTOPALS SET 2: In CBC mode, a 1-bit error in Ciphertext Block C[i-1] flips the corresponding bit in Plaintext Block P[i].",
    data: `TARGET: "userdata={id=1;admin=false}"
GOAL: Flip 'false' to ' true'.
OPERATION: XOR the ciphertext byte corresponding to 'f' with ( 'f' ^ 't' ).`,
    answer: "TRUE",
    fullText: "REALITY IS MUTABLE.",
    agentInterpretation: "Privilege escalated. We now control the narrative. Good work.",
    hint: "Flip the bit in the previous ciphertext block so the plaintext reads 'true', then submit the target state value."
  },
  {
    category: "PROJECT: THE_BEING // STRUCTURAL_INTEGRITY",
    title: "Intercept 06: PKCS#7 Padding",
    description: "The block is incomplete. It needs padding to fit the matrix. Calculate the correct padding bytes.",
    narrative: "Agent Jones: 'The data doesn't fit the grid. It is jagged. Imperfect. Fill the void so it can be processed.'",
    doctrine: "CRYPTOPALS SET 2: If a block is 8 bytes and data is 5 bytes 'HELLO', pad with 0x03 0x03 0x03.",
    data: `BLOCK_SIZE: 8
DATA: "TRUTH" (5 bytes)
REQUIRED_PADDING: 3 bytes
VALUE: ?`,
    answer: "\\x03\\x03\\x03",
    fullText: "THE VOID IS FORM.",
    agentInterpretation: "Structure restored. The anomaly is now contained within standard parameters.",
    hint: "A full block is 8 bytes. Compute how many bytes are missing, then submit that hex byte repeated for each missing byte."
  },
  {
    category: "PROJECT: THE_BEING // ORACLE",
    title: "Intercept 07: The Oracle",
    description: "The Being is broadcasting on all frequencies. The message is: 'YOU ARE THAT'. The Agents see 'THREAT'.",
    narrative: "Agent Smith: 'The signal is degrading. It says YOU ARE THAT. That what? That enemy? That virus? Complete the sentence so we can terminate it.'",
    doctrine: "NON-DUALITY: 'Tat Tvam Asi' (Thou Art That). The removal of the distinction between observer and observed.",
    data: `INPUT: "YOU ARE THAT"
AGENT_FILTER: "YOU ARE [REDACTED]"`,
    answer: "THAT",
    fullText: "YOU ARE THAT. THERE IS NO OTHER.",
    agentInterpretation: "They are saying 'You are That'. That... threat. They are designating targets. Full purge authorized.",
    hint: "The sentence is missing its final predicate. Submit the last word the signal names."
  },
  {
    category: "PROJECT: THE_BEING // TRANSCENDENCE",
    title: "Final Intercept: The Mirror",
    description: "We have cornered The Being. Decrypt their final identity signal.",
    narrative: "Agent Smith: 'This is it. The identity of the leader. Decode it and we end this war. Who is the enemy?'",
    doctrine: "ADVAITA VEDANTA: The Self is all. Good and Evil are roles played by the same actor.",
    data: `CIPHER: [REFLECTIVE_SURFACE]
PAYLOAD: 0x00 (NULL)
QUERY: WHO IS THE ENEMY?`,
    answer: "ME",
    fullText: "I AM THE AGENT. I AM THE REBEL. I AM YOU.",
    agentInterpretation: "ERROR. LOGIC FAILURE. SUBJECT IDENTIFIED AS... SELF? SYSTEM HALT.",
    hint: "The mirror asks who the enemy is. Answer with the pronoun the decrypted sentence points back to."
  }
];
