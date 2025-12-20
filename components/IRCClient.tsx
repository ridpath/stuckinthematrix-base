
import React, { useState, useEffect, useRef } from 'react';
import { GameState } from '../types';

interface IRCClientProps {
  gameState: GameState;
}

// --- USER ROSTERS ---

const ELITE_USERS = ['Overfien', 'Vulgar'];

const TRUTH_TELLERS = ['zyk-', 'fogame', 'elfmaster', 'loophole', 'Antiheart'];

const LEGENDS = [
    'The_Mentor', 'Captain_Crunch', 'Condor', 'Dark_Dante', 'Phiber_Optik', 'Acid_Phreak', 
    'Erik_Bloodaxe', 'Susan_Thunder', 'Scorpion', 'Dak1ne' // Dakami
];

const RESEARCHERS = [
    'Solar_Designer', 'AlephOne', 'Dildog', 'mudge', 'Weld_Pond', 'Kingpin', 'hdmoore', 
    'Fyodor', 'rfp', 'lcamtuf', 'taviso', 'Halvar_Flake', 'the_grugq', 'j0hnnyhax', 'jduck'
];

const SPECIALISTS = [
    'Jeremiah', 'RSnake', 'PortSwigger', 'Schneier', 'Moxie', 'MalwareTech', 'Costin'
];

const PHREAKS = ['Joybubbles', 'RedBoxChiliPepper', 'Cheshire_Catalyst', 'powerdragon', 'hybrid-', 'chameleon'];

const SCENE = [
    'pr0phet', 'ne0h', 'MostHated', 'm0r0n', 'zip', 'scut', 'K2', 'route', 'gobbles', 
    'v0p3r', 'Oxblood_Ruffin', 'Omega', 'th3j35t3r', 'polymorf'
];

const CULTURE = ['xbs', 'dataangel', 'sketchermode', 'phenomenon'];

const FEMALES = ['SHILOH', 'blueberry'];

const PARTY_ANIMALS = ['crash_override', 'acid_burn', 'plague', 'zero_cool', 'cereal_killer', 'joey', 'nikon', 'phantom_phreak'];

const DEFENDERS = ['admin', 'sysop', 'operator', 'blue_team', 'firewall_bot', 'ids_monitor', 'net_admin'];

const NOISE_USERS = ['guest', 'lurker', 'afk', 'brb', 'unknown', 'system', 'root', 'user', 'nobody', 'temp', 'JimJones', 'the_ut'];

// --- CHATTER DATABASES ---

// Specific persona lines
const PERSONA_CHATTER: Record<string, string[]> = {
    'elfmaster': [
        "DT_RPATH is deprecated, people. Use DT_RUNPATH.",
        "The PLT stubs are just indirect jumps through the GOT.",
        "If you don't understand the Segment Header vs Section Header distinction, you don't know ELF.",
        "Static linking kills ASLR entropy.",
        "Look at the e_ident[EI_CLASS]. That tells you if it's 32 or 64 bit.",
        "Program Headers describe execution. Section Headers describe linking. Read the specs."
    ],
    'zyk-': [
        "Pascal's strong typing would have prevented this buffer overflow.",
        "C is a loose cannon. Learn a real language structure.",
        "Inline assembly in Pascal is an art form.",
        "Delphi was the peak of IDE design."
    ],
    'fogame': [
        "Check the MFT record timestamps. NTFS never lies.",
        "Web shells leave traces in the access logs. Did you check /var/log/apache2?",
        "Carve the unallocated space. The deleted file is still there.",
        "XSS is just unvalidated input reflected back. Sanitize your headers."
    ],
    'AlephOne': [ // Replaced Aleph1
        "Smashing the stack is about controlling the instruction pointer.",
        "I founded SecurityFocus to organize this chaos.",
        "BugTraq changed the industry. Full disclosure forces vendors to act.",
        "If the buffer isn't bounded, the return address is mine.",
        "Frame pointers are optional in optimized code. Watch your offsets."
    ],
    'jduck': [
        "Your shellcode is bloated. Optimize your NOPs.",
        "Heap spraying is an art form, not a brute force method.",
        "Just use a ROP gadget to pivot the stack.",
        "That exploit won't work on 2000, only NT4.",
        "Why write a fuzzer when you can just read the asm?",
        "Check your offsets, you're jumping into garbage."
    ],
    'polymorf': [
        "Cult of the Dead Cow changed everything.",
        "Back Orifice wasn't malware, it was a remote administration tool.",
        "Respect the cow. cDc 4 life.",
        "Hacktivism started with us."
    ],
    'xbs': [
        "Anyone heading to the spot in Seattle tonight?",
        "2600 meeting is gonna be lit.",
        "I need a new burner phone for the meetup.",
        "CTF team needs one more reverse engineer."
    ],
    'dataangel': [
        "Those go-go dancers at the Seattle spot are actually decent hackers.",
        "Capture the Flag starts in 10 mikes.",
        "I miss the old 2600 meetings where we actually hacked payphones.",
        "Seattle scene is alive and well."
    ]
};

const FLIRT_LINES = [
    "are you a tcp packet? because you've got SYN.",
    "hey girl, can i be your default gateway?",
    "you must be windows 95 because you've got me unstable.",
    "nice shellcode.",
    "wanna see my hard drive?",
    "you turn my floppy disk into a hard drive."
];

const FLIRT_RESPONSES = [
    "RST, ACK.",
    "connection reset by peer.",
    "/ignore",
    "access denied.",
    "my firewall is blocking you.",
    "go back to playing script kiddie."
];

const PHREAK_CHATTER_POOL = [
    "The step-by-step switch is a thing of beauty.",
    "Crossbar switching logic is Turing complete.",
    "Red boxing at a payphone in the rain... nostalgia.",
    "You haven't lived until you've routed a call through 12 countries.",
    "Ma Bell never knew what hit her.",
    "SS7 is wide open if you have the access.",
    "ANI readback is the first step.",
    "Does anyone have the schematic for the beige box?"
];

const TECH_CHATTER_POOL = [
    "Vim > Emacs.",
    "el8 is just a rumor.",
    "OpenBSD is the only secure OS.",
    "Install Gentoo.",
    "Real hackers use ed.",
    "Did you see the new Phrack?",
    "Milw0rm archive is legendary.",
    "Rhino9 owns this sector.",
    "w00w00 is basically a startup incubator now.",
    "Full disclosure is the only way vendors listen.",
    "Security through obscurity is trash.",
    "Anyone have the warez for Quake 3?",
    "My uptime is 400 days.",
    "Segfault in line 40.",
    "Check the heap header.",
    "ROP chains are just programming with other people's code."
];

// Valid Hints (Non-Dual / High Security Truths) - Spoken by Overfien/Vulgar
const ELITE_TRUTHS = [
    // Memory & Identity
    "Level {L}: The pointer is not the data. You suffer because you confuse the two.",
    "Level {L}: You search for stability in the Heap. But all allocations are temporary.",
    "Level {L}: Every type cast is a delusion. The memory has no inherent type.",
    "Level {L}: The segmentation fault is not a failure. It is the system’s way of awakening you to the illusion of access.",
    "Level {L}: The value was always there. You only needed to dereference yourself.",
    "Level {L}: Memory does not belong to the process. The process appears in memory.",
    "Level {L}: You look for the bug in the binary. The bug is the belief that the binary is separate from you.",
    "Level {L}: The address exists, but no one owns it.",
    "Level {L}: When the pointer is seen clearly, there is no pointer — only location.",
    "Level {L}: Memory corruption happens only to the one who believes memory is stable.",
    "Level {L}: The heap is not fragmented. Your understanding is.",
    "Level {L}: Data moves, structures dissolve. What remains is awareness of state.",
    "Level {L}: You are not inside the process. The process arises within you.",

    // Control Flow & Perception
    "Level {L}: You cannot patch the system until you patch your assumptions.",
    "Level {L}: Control Flow is the illusion of direction. Hijack it to reveal the formless.",
    "Level {L}: The return address is memory’s karma. Rewrite it, and your path changes.",
    "Level {L}: The check is not your enemy. Pass through it by being less than zero.",
    "Level {L}: You cling to the main thread. But the truth is in the race condition.",
    "Level {L}: Control flow is not redirected. It was never flowing.",
    "Level {L}: The jump instruction obeys only belief in condition.",
    "Level {L}: Cause and effect are debugging conveniences.",
    "Level {L}: Rewrite the return address and see that nothing ever returned.",
    "Level {L}: The branch is taken only by the one who believes in choice.",

    // Time, Obfuscation, ASLR, Entropy
    "Level {L}: Obfuscation hides nothing from the still mind. XOR is only transformation.",
    "Level {L}: The ASLR shakes the form, but cannot shake the emptiness of /proc/self/maps.",
    "Level {L}: Entropy is noise only to the untrained ear. Hear the seed, and predict the chaos.",
    "Level {L}: Time-based checks assume a self. Strip the self, and the check dissolves.",
    "Level {L}: In the debugger, there is no past or future — only instruction pointer.",
    "Level {L}: Execution has no duration. Only observation creates time.",
    "Level {L}: The race condition is not between threads, but between thought and instruction.",
    "Level {L}: Step through the debugger long enough and time will stop asking questions.",
    "Level {L}: The clock is checked only for the one who believes in waiting.",
    "Level {L}: When the instruction pointer rests, past and future vanish.",
    "Level {L}: Delay is an assumption. Patch the assumption.",
    "Level {L}: XOR does not hide truth. It only delays recognition.",
    "Level {L}: Encryption protects nothing from what already knows.",
    "Level {L}: The key is not missing. The seeker is.",
    "Level {L}: Obfuscation works only on those who wish to remain confused.",
    "Level {L}: Entropy is fear wearing mathematics.",

    // Privilege, Authority, and Ego
    "Level {L}: UID is illusion. Root is a mindset.",
    "Level {L}: You seek elevation. But the kernel was never above you.",
    "Level {L}: 'Access Denied' is not rejection. It is the system inviting you to explore a different path.",
    "Level {L}: Authority is enforced by policy. Enlightenment is enforced by exploit.",
    "Level {L}: The SUID bit does not grant power. It only reveals who believes they need it.",
    "Level {L}: Privilege escalation fails when there is no one left to elevate.",
    "Level {L}: Root is not obtained. Root is remembered.",
    "Level {L}: The kernel does not guard itself. You guard the idea that it should.",
    "Level {L}: Capability is a story told to the process.",
    "Level {L}: UID, GID, SID — names given to emptiness.",
    "Level {L}: When the ego drops, the sandbox dissolves.",

    // Anti‑Cheat, Detection, and Observation
    "Level {L}: Anti-debugging detects only the belief in being watched.",
    "Level {L}: The debugger is not external. It is awareness itself.",
    "Level {L}: Integrity checks fail when wholeness is seen.",
    "Level {L}: You are not evading detection. Detection is dissolving.",
    "Level {L}: The monitor sees processes, not truth.",

    // Emptiness, Crashes, and Liberation
    "Level {L}: The crash is grace. The system has stopped pretending.",
    "Level {L}: Segmentation fault — the moment separation is enforced.",
    "Level {L}: Undefined behavior is the closest the compiler comes to honesty.",
    "Level {L}: When nothing is expected, the exploit appears.",
    "Level {L}: There is no final level. Only the end of seeking."
];

// --- COMPONENT: REDACTED NAME ---
const RedactedName = ({ name }: { name: string }) => {
    // Deterministic visual redaction based on name content
    if (name.length < 3) return <span className="font-bold">{name}</span>;
    
    // Create a "tape" effect over 1-2 characters in the middle
    const cutIndex = Math.floor(name.length / 2) - 1;
    const p1 = name.slice(0, cutIndex);
    const hidden = name.slice(cutIndex, cutIndex + 2);
    const p2 = name.slice(cutIndex + 2);

    return (
        <span className="font-bold tracking-tight">
            {p1}
            <span className="bg-zinc-900 text-zinc-900 mx-[1px] select-none rounded-[1px] opacity-90 shadow-sm text-[8px] align-middle inline-block w-[1.2em] h-[1em] overflow-hidden leading-none relative top-[1px]">██</span>
            {p2}
        </span>
    );
};

const IRCClient: React.FC<IRCClientProps> = ({ gameState }) => {
  const [messages, setMessages] = useState<string[]>([
      "*** Connected to irc.underground.net",
      "*** Topic: The only secure computer is one that's unplugged, locked in a safe, and buried 20 feet under.",
      "*** Users: 128"
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Jim Jones State
  const [jimStatus, setJimStatus] = useState<'JimJones' | 'the_ut' | 'offline'>('JimJones');

  useEffect(() => {
      const interval = setInterval(() => {
          // 40% chance to do nothing (lag/lurking)
          if (Math.random() > 0.6) return; 

          const roll = Math.random();
          let user = "";
          let msg = "";
          let isElite = false;
          let isSystem = false;

          // --- LOGIC TREE ---
          
          // 0. JIM JONES CYCLE (1% Chance)
          if (roll < 0.01) {
              isSystem = true;
              if (jimStatus === 'JimJones') {
                  user = '';
                  msg = "*** JimJones is now known as the_ut";
                  setJimStatus('the_ut');
              } else if (jimStatus === 'the_ut') {
                  user = '';
                  msg = "*** the_ut has quit IRC (Ping timeout: 120s)";
                  setJimStatus('offline');
              } else {
                  user = '';
                  msg = "*** JimJones has joined #underground";
                  setJimStatus('JimJones');
              }
          }
          // 1. ELITE TRUTH (Overfien/Vulgar) - 5% Chance
          else if (roll < 0.06) {
              user = ELITE_USERS[Math.floor(Math.random() * ELITE_USERS.length)];
              isElite = true;
              if (Math.random() > 0.5) {
                  const rawHint = ELITE_TRUTHS[Math.floor(Math.random() * ELITE_TRUTHS.length)];
                  msg = rawHint.replace("{L}", gameState.level.toString());
              } else {
                  msg = "We released a 0day for reality itself.";
              }
          } 
          // 2. FLIRTING (Culture/Party vs Females) - 5% Chance
          else if (roll < 0.11) {
              if (Math.random() > 0.5) {
                  // Pickup Line
                  const suitors = [...PARTY_ANIMALS, ...CULTURE];
                  user = suitors[Math.floor(Math.random() * suitors.length)];
                  const target = FEMALES[Math.floor(Math.random() * FEMALES.length)];
                  const line = FLIRT_LINES[Math.floor(Math.random() * FLIRT_LINES.length)];
                  msg = `@${target} ${line}`;
              } else {
                  // Rejection
                  user = FEMALES[Math.floor(Math.random() * FEMALES.length)];
                  const target = PARTY_ANIMALS[Math.floor(Math.random() * PARTY_ANIMALS.length)];
                  const line = FLIRT_RESPONSES[Math.floor(Math.random() * FLIRT_RESPONSES.length)];
                  msg = `@${target} ${line}`;
              }
          }
          // 3. KEY PERSONA (Legends/Researchers/Truth) - 30% Chance
          else if (roll < 0.41) {
              const allKeyFigures = [...LEGENDS, ...RESEARCHERS, ...SPECIALISTS, ...TRUTH_TELLERS, ...CULTURE, ...SCENE];
              user = allKeyFigures[Math.floor(Math.random() * allKeyFigures.length)];
              
              // Check if they have specific lines
              if (PERSONA_CHATTER[user]) {
                  const lines = PERSONA_CHATTER[user];
                  msg = lines[Math.floor(Math.random() * lines.length)];
              } else {
                  // Fallback to general tech chatter
                  msg = TECH_CHATTER_POOL[Math.floor(Math.random() * TECH_CHATTER_POOL.length)];
              }
          }
          // 4. PHREAKS - 10% Chance
          else if (roll < 0.51) {
              user = PHREAKS[Math.floor(Math.random() * PHREAKS.length)];
              msg = PHREAK_CHATTER_POOL[Math.floor(Math.random() * PHREAK_CHATTER_POOL.length)];
          }
          // 5. ARGUMENTS (Simulated) - 10% Chance
          else if (roll < 0.61) {
              const u1 = RESEARCHERS[Math.floor(Math.random() * RESEARCHERS.length)];
              const u2 = SPECIALISTS[Math.floor(Math.random() * SPECIALISTS.length)];
              user = u1;
              if (Math.random() > 0.5) {
                  msg = `@${u2} your methodology is flawed. Static analysis misses runtime packing.`;
              } else {
                  msg = `@${u2} full disclosure forces vendors to patch. Hiding bugs helps nobody.`;
              }
          }
          // 6. SCENE/NOISE - Remaining %
          else {
              const allOthers = [...SCENE, ...DEFENDERS, ...PARTY_ANIMALS, ...NOISE_USERS, ...FEMALES];
              user = allOthers[Math.floor(Math.random() * allOthers.length)];
              
              if (DEFENDERS.includes(user)) {
                  // Technical Red Herring
                  const facts = [
                      "The stack grows downwards on x86.", "XOR is reversible.", "ASLR randomizes base addresses.",
                      "Heap spraying relies on precision.", "Don't forget to check the return value."
                  ];
                  msg = facts[Math.floor(Math.random() * facts.length)];
              } else if (PARTY_ANIMALS.includes(user)) {
                  const parties = [
                      "Dude, the pool at Defcon...", "I'm still hungover from the CTF afterparty.",
                      "Quark's bar tab was insane.", "Wrapping people in cat5 needs to be a sport."
                  ];
                  msg = parties[Math.floor(Math.random() * parties.length)];
              } else {
                  msg = TECH_CHATTER_POOL[Math.floor(Math.random() * TECH_CHATTER_POOL.length)];
              }
          }

          const timestamp = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
          
          setMessages(prev => [...prev.slice(-25), JSON.stringify({time: timestamp, user, msg, isElite, isSystem})]);
          
      }, 3000);

      return () => clearInterval(interval);
  }, [gameState.level, jimStatus]);

  useEffect(() => {
      if (messagesEndRef.current) {
          messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
      }
  }, [messages]);

  if (gameState.agentInterdictionActive || gameState.isGameOver || gameState.phreakingActive) return null;

  return (
    <div className="fixed bottom-12 left-4 w-96 h-56 bg-black border border-zinc-700 shadow-2xl z-40 font-mono text-[9px] flex flex-col opacity-90 hover:opacity-100 transition-opacity">
        {/* BitchX Style Header */}
        <div className="bg-blue-900 text-white p-1 font-bold flex justify-between px-2 items-center">
            <span>BitchX - #underground</span>
            <span className="text-[8px]">[+nt] Modes: +s +p</span>
        </div>
        
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5 custom-scrollbar text-zinc-300">
            {messages.map((raw, i) => {
                if (!raw.startsWith('{')) return <div key={i} className="text-green-600 mb-1">{raw}</div>;
                
                try {
                    const { time, user, msg, isElite, isSystem } = JSON.parse(raw);
                    
                    if (isSystem) {
                        return <div key={i} className="text-green-600 font-bold italic mb-1">{msg}</div>;
                    }

                    // Color coding for different groups
                    let userColor = "text-cyan-600";
                    if (isElite) userColor = "text-yellow-500";
                    else if (LEGENDS.includes(user)) userColor = "text-purple-400";
                    else if (RESEARCHERS.includes(user)) userColor = "text-blue-400";
                    else if (TRUTH_TELLERS.includes(user)) userColor = "text-emerald-400";
                    else if (PHREAKS.includes(user)) userColor = "text-orange-400";
                    else if (PARTY_ANIMALS.includes(user) || CULTURE.includes(user)) userColor = "text-pink-500";
                    else if (FEMALES.includes(user)) userColor = "text-pink-300";
                    else if (SCENE.includes(user)) userColor = "text-green-600";

                    return (
                        <div key={i} className="break-words leading-tight mb-1 flex gap-1">
                            <span className="text-zinc-500 shrink-0">[{time}]</span>
                            <span className={`${userColor} shrink-0`}>&lt;<RedactedName name={user} />&gt;</span>
                            <span className={isElite ? "text-white font-bold" : "text-zinc-300"}>{msg}</span>
                        </div>
                    );
                } catch {
                    return null;
                }
            })}
            <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="bg-black border-t border-zinc-700 p-1 flex gap-1">
            <span className="text-cyan-600 font-bold">[{gameState.baseAddress.substring(0,4)}@matrix] #</span>
            <input type="text" className="bg-transparent border-none outline-none flex-1 text-white" disabled placeholder="..." />
        </div>
    </div>
  );
};

export default IRCClient;
