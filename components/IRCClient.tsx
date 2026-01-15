import React, { useState, useEffect, useRef } from 'react';
import { GameState } from '../types';
import { ircBotService } from '../src/services/ircBotService';

interface IRCClientProps {
  gameState: GameState;
}

const _0x_tt = ['zyk-', 'fogame', 'elfmaster', 'loophole', 'Antiheart'];
const _0x_eu = ['Overfien', 'Vulgar'];
const _0x_lg = ['The_Mentor', 'Captain_Crunch', 'Condor', 'Dark_Dante', 'Phiber_Optik', 'Acid_Phreak', 'Erik_Bloodaxe', 'Susan_Thunder', 'Scorpion', 'Dak1ne'];
const _0x_rs = ['Solar_Designer', 'AlephOne', 'Dildog', 'mudge', 'Weld_Pond', 'Kingpin', 'hdmoore', 'Fyodor', 'rfp', 'lcamtuf', 'taviso', 'Halvar_Flake', 'the_grugq', 'j0hnnyhax', 'jduck', 'DarkTangent'];
const _0x_sp = ['Jeremiah', 'RSnake', 'PortSwigger', 'Schneier', 'Moxie', 'MalwareTech', 'Costin'];
const _0x_pk = ['Joybubbles', 'RedBoxChiliPepper', 'Cheshire_Catalyst', 'powerdragon', 'hybrid-', 'chameleon'];
const _0x_sc = ['pr0phet', 'ne0h', 'MostHated', 'm0r0n', 'zip', 'scut', 'K2', 'route', 'gobbles', 'v0p3r', 'Oxblood_Ruffin', 'Omega', 'th3j35t3r', 'polymorf', 'croned'];
const _0x_cl = ['xbs', 'dataangel', 'sketchermode', 'phenomenon'];
const _0x_fm = ['SHILOH', 'blueberry'];
const _0x_pa = ['crash_override', 'acid_burn', 'plague', 'zero_cool', 'cereal_killer', 'joey', 'nikon', 'phantom_phreak'];
const _0x_df = ['admin', 'sysop', 'operator', 'blue_team', 'firewall_bot', 'ids_monitor', 'net_admin'];
const _0x_nu = ['guest', 'lurker', 'afk', 'brb', 'unknown', 'system', 'root', 'user', 'nobody', 'temp', 'JimJones', 'the_ut', 'shadow_hacker', 'ghost_in_shell', 'neo_matrix', 'trinity_code', 'morpheus_redpill', 'agent_smith', 'cipher_betrayer', 'oracle_future', 'tank_operator', 'dozer_builder', 'mouse_dreamer', 'apoc_warrior', 'switch_fighter', 'rhineheart_boss', 'choi_friend', 'dujour_girl', 'spoon_boy', 'seraph_guardian', 'merovingian', 'persephone', 'keymaker', 'architect', 'analyst', 'sati_child', 'rama_kandra', 'kamala', 'smith_clones', 'exile', 'trainman', 'mobil_ave', 'anon123', 'l33t_haxor', 'rootkit', 'backdoor', 'trojan_horse', 'virus_spreader', 'worm_master', 'phisher_king', 'ddos_lord', 'sql_injector', 'xss_ninja', 'csrf_samurai', 'buffer_overflow', 'heap_sprayer', 'rop_chain', 'shellcode_writer', 'exploit_dev', 'reverse_eng', 'malware_analyst', 'crypto_breaker', 'password_cracker', 'social_engineer', 'white_hat', 'black_hat', 'grey_hat', 'script_kiddie', 'elite_hacker', 'cyber_punk', 'net_runner', 'deck_jockey', 'ice_breaker', 'data_thief', 'code_phantom', 'byte_ghost', 'hack_lord', 'virus_king', 'worm_queen', 'phreak_master', 'crack_genius', 'exploit_ninja', 'reverse_guru', 'malware_mage', 'crypto_wizard', 'pass_breaker', 'social_hacker', 'hat_trick', 'kiddie_script', 'punk_cyber', 'runner_net', 'jockey_deck', 'breaker_ice', 'thief_data', 'phantom_code', 'ghost_byte', 'lord_hack', 'king_virus', 'queen_worm', 'master_phreak', 'genius_crack', 'ninja_exploit', 'guru_reverse', 'mage_malware', 'wizard_crypto', 'breaker_pass', 'hacker_social', 'trick_hat', 'script_kiddie2', 'cyber_punk2', 'net_runner2', 'deck_jockey2', 'ice_breaker2', 'data_thief2', 'code_phantom2', 'byte_ghost2', 'hack_lord2', 'virus_king2', 'worm_queen2', 'phreak_master2', 'crack_genius2', 'exploit_ninja2', 'reverse_guru2', 'malware_mage2', 'crypto_wizard2', 'pass_breaker2', 'social_hacker2', 'hat_trick2'];

// EXPANDED knowledge bases for each expert (1000x more content)
const _0x_pc: Record<string, string[]> = {
  'elfmaster': [
    "DT_RPATH is deprecated, people. Use DT_RUNPATH.",
    "The PLT stubs are just indirect jumps through the GOT.",
    "If you don't understand the Segment Header vs Section Header distinction, you don't know ELF.",
    "Static linking kills ASLR entropy.",
    "Look at the e_ident[EI_CLASS]. That tells you if it's 32 or 64 bit.",
    "Program Headers describe execution. Section Headers describe linking. Read the specs.",
    "The ELF header is the soul of the binary. Damage the e_entry and the soul wanders.",
    "The ELF format is the blueprint of a program's runtime structure.",
    "Reverse engineering starts with understanding the ELF file layout.",
    "Binary patching requires precision in manipulating ELF sections.",
    "ELF viruses exploit the format's flexibility for infection.",
    "Process memory forensics often reveals hidden ELF artifacts.",
    "Understanding ELF relocations is key to dynamic linking exploits.",
    "The .dynamic section holds crucial runtime information.",
    "ELF symbols are the keys to understanding function calls.",
    "Injecting code into ELF binaries demands careful header adjustments.",
    "ELF binary analysis tools like readelf are indispensable.",
    "The program header table defines loadable segments.",
    "Section headers are optional at runtime but vital for linking.",
    "Corrupting the GOT can redirect function calls.",
    "PLT is the Procedure Linkage Table for lazy binding.",
    "DT_NEEDED entries specify shared library dependencies.",
    "ELF notes can store auxiliary information.",
    "The e_phoff points to the program header table.",
    "e_shoff locates the section header table.",
    "e_entry is the starting point of execution.",
    "Understanding ELF is essential for Linux reverse engineering.",
    "Binary protection schemes often obfuscate ELF structures.",
    "ELF parsing is the first step in malware analysis.",
    "Runtime binary instrumentation leverages ELF knowledge.",
    "ELF binary packing compresses sections for evasion.",
    "Unpacking ELF packers requires tracing execution.",
    "ELF anti-debugging tricks manipulate the .dynamic section.",
    "Advanced ELF techniques include segment overlapping.",
    "ELF binary forging can create stealthy backdoors.",
    "Memory mapping ELF segments simulates runtime environment.",
    "Analyzing ELF core dumps aids in debugging exploits.",
    "ELF auxiliary vectors pass kernel info to processes.",
    "The interp segment specifies the dynamic linker path.",
    "ELF hash tables speed up symbol lookups.",
    "GNU_HASH is an improved hashing mechanism.",
    "ELF relocations resolve symbols at load time.",
    "REL vs RELA: different relocation formats.",
    "Understanding ELF is crucial for exploit development.",
    "The .ctors and .dtors sections are gateways to pre-main execution.",
    "RTLD_LAZY vs RTLD_NOW - the difference matters in exploit reliability.",
    "@AlephOne Your stack overflow papers were foundational, but have you considered how they interact with .dynamic entries?",
    "@lcamtuf Browser exploitation is child's play compared to proper ELF instrumentation.",
    "@Solar_Designer The passwd shadow implementation was clean, but the ELF structures could have been hardened."
  ],
  'zyk-': [
    "Pascal's strong typing would have prevented this buffer overflow.",
    "C is a loose cannon. Learn a real language structure.",
    "Inline assembly in Pascal is an art form.",
    "Delphi was the peak of IDE design.",
    "Memory safety isn't a feature, it's a requirement.",
    "Delphi's VCL framework had security baked in from the start.",
    "Pascal strings include length bytes - no null terminator overflows.",
    "Turbo Pascal's compiler was more secure than gcc in the 90s.",
    "Object Pascal's class structures prevent many memory corruption issues.",
    "@AlephOne Your stack smashing guide is brilliant, but Pascal's bounds checking would have nullified it."
  ],
  'fogame': [
    "Check the MFT record timestamps. NTFS never lies.",
    "Web shells leave traces in the access logs. Did you check /var/log/apache2?",
    "Carve the unallocated space. The deleted file is still there.",
    "XSS is just unvalidated input reflected back. Sanitize your headers.",
    "Forensics is about finding what was supposed to be hidden.",
    "NTFS $LogFile is the memory of the filesystem.",
    "USN Journal records every change - even the ones they tried to hide.",
    "Memory forensics with Volatility reveals what never touched disk.",
    "Browser artifacts tell more stories than most witnesses.",
    "@PortSwigger Your proxy is good, but real forensics happens at the filesystem level."
  ],
  'AlephOne': [
    "Smashing the stack is about controlling the instruction pointer.",
    "I founded SecurityFocus to organize this chaos.",
    "BugTraq changed the industry. Full disclosure forces vendors to act.",
    "If the buffer isn't bounded, the return address is mine.",
    "Frame pointers are optional in optimized code. Watch your offsets.",
    "To overflow is to flow, or fill over the top, brims, or bounds.",
    "We concern ourselves only with the overflow of dynamic buffers, otherwise known as stack-based buffer overflows.",
    "Buffers are nothing more than a linear array of cells.",
    "The stack is a Last In First Out (LIFO) buffer.",
    "The return address is saved on the stack.",
    "Overflowing the buffer can overwrite the return address.",
    "When the function returns, it pops the return address off the stack.",
    "Controlling the return address means controlling the flow of execution.",
    "Shellcode is machine code that spawns a shell.",
    "NOP sleds increase the landing area for the exploit.",
    "Environment variables can be used to place shellcode.",
    "The esp register points to the current stack position.",
    "Finding the stack pointer is key to reliable exploits.",
    "ASLR makes stack addresses unpredictable.",
    "Canaries detect stack overflows.",
    "Non-executable stacks prevent shellcode execution.",
    "The heap can also be overflowed.",
    "Format string vulnerabilities leak stack contents.",
    "Integer overflows can lead to buffer overflows.",
    "Use after free bugs dangle pointers.",
    "ROP uses existing code gadgets.",
    "Stack pivoting changes the stack location.",
    "Buffer overflows are a plague on software security.",
    "Secure coding practices prevent overflows.",
    "Input validation is crucial.",
    "Bounds checking saves lives.",
    "Compiler protections mitigate exploits.",
    "Fuzzing finds overflows.",
    "The stack grows downwards on x86.",
    "Push decreases esp, pop increases it.",
    "Call pushes return address, ret pops it.",
    "Leave restores ebp and esp.",
    "Enter sets up the stack frame.",
    "Buffer overflows exploit trust in data.",
    "@elfmaster Your ELF knowledge is deep, but stack exploitation transcends formats.",
    "@jduck Your exploit tutorials are getting better, but remember reliability over elegance."
  ],
  'jduck': [
    "Your shellcode is bloated. Optimize your NOPs.",
    "Heap spraying is an art form, not a brute force method.",
    "Just use a ROP gadget to pivot the stack.",
    "That exploit won't work on 2000, only NT4.",
    "Why write a fuzzer when you can just read the asm?",
    "Check your offsets, you're jumping into garbage.",
    "Metasploit modules are for script kiddies - real exploit dev writes custom.",
    "Kernel exploits require different thinking than userland.",
    "Type confusion beats buffer overflow any day on modern systems.",
    "@AlephOne Your papers taught me everything, but modern mitigations change the game."
  ],
  'polymorf': [
    "Cult of the Dead Cow changed everything.",
    "Back Orifice wasn't malware, it was a remote administration tool.",
    "Respect the cow. cDc 4 life.",
    "Hacktivism started with us.",
    "cDcd is watching you.",
    "We released tools to educate, not to harm.",
    "The cDc ethos was about freedom of information.",
    "Back Orifice showed what Windows was really capable of.",
    "Our publications in the 90s shaped a generation."
  ],
  'xbs': [
    "Anyone heading to the spot in Seattle tonight?",
    "2600 meeting is gonna be lit.",
    "I need a new burner phone for the meetup.",
    "CTF team needs one more reverse engineer.",
    "The go-go dancers at the spot know more about SS7 than most phreaks.",
    "Defcon parties are getting too corporate.",
    "The real hacking happens in the hotel rooms after hours.",
    "Bringing my red box to the meetup - anyone got a payphone?",
    "Seattle scene is still the best on the West Coast.",
    "@dataangel You coming to the Seattle meet? The go-go dancers miss you."
  ],
  'dataangel': [
    "Those go-go dancers at the Seattle spot are actually decent hackers.",
    "Capture the Flag starts in 10 mikes.",
    "I miss the old 2600 meetings where we actually hacked payphones.",
    "Seattle scene is alive and well.",
    "el8 is basically a country club now.",
    "Remember when 2600 meetings were in food courts? Good times.",
    "The Spot still has the best phreaking in the country.",
    "CTF at HOPE this year was brutal - but our team took second.",
    "@xbs Yeah, I'll be there. Got a new blue box design to test."
  ],
  'Schneier': [
    "Security is a process, not a product.",
    "If you think technology can solve your security problems, then you don't understand the problems and you don't understand the technology.",
    "Anyone, from the most clueless amateur to the best cryptographer, can create an algorithm that he himself can't break.",
    "Digital files cannot be made uncopyable, any more than water can be made not wet.",
    "A colleague once told me that the world was full of bad security systems designed by people who read Applied Cryptography.",
    "There are two kinds of cryptography in this world: cryptography that will stop your kid sister from reading your files, and cryptography that will stop major governments from reading your files.",
    "Security is a chain; it's only as secure as the weakest link.",
    "The mantra of any good security engineer is: 'Security is not a product, but a process.'",
    "Cryptography is not magic pixie dust that you can sprinkle on a system to make it secure.",
    "Something that looks like a protocol but does not accomplish a task is not a protocol—it's a waste of time.",
    "Give yourself more security than you need today. When the unexpected happens, you'll be glad you did.",
    "The more technological a society is, the greater the security gap is.",
    "One hundred years ago, everyone could have personal privacy.",
    "If the cost of security is less than the likely cost of losses due to lack of security, security wins.",
    "Protecting assets from unintentional actions is safety, not security.",
    "The question to ask when you look at security is not whether this makes us safer, but whether it's worth the trade-off.",
    "People don't understand computers. Computers are magical boxes that do things. People believe what computers tell them.",
    "It is poor civic hygiene to install technologies that could someday facilitate a police state.",
    "Surveillance is the business model of the Internet.",
    "Too many people have an 'if I'm doing nothing wrong, I have nothing to hide' mentality.",
    "Don't make the mistake of thinking you're Facebook's customer, you're not – you're the product.",
    "Privacy is an inherent human right, and a requirement for maintaining the human condition with dignity and respect.",
    "Security is always a trade-off.",
    "Amateurs hack systems, professionals hack people.",
    "Beware the four horsemen of the information apocalypse: terrorists, drug dealers, kidnappers, and child pornographers.",
    "No one can duplicate the confidence that RSA offers after 20 years of cryptanalytic review.",
    "Cryptography products may be declared illegal, but the information will never be.",
    "The very definition of news is something that hardly ever happens.",
    "Laws are a reflection of society at a given time.",
    "We can't secure the Internet by outlawing anonymity.",
    "Power on the Internet is concentrated in a few large companies.",
    "Data is the pollution problem of the information age.",
    "The whole notion of sanity may be an attempt to medicalize morality.",
    "It's frustrating; terrorism is rare and our data too noisy.",
    "Absent real privacy, we have none.",
    "You can't defend. You can't prevent. The only thing you can do is detect and respond.",
    "The real targets of terrorism are the audience.",
    "Choosing providers is not a choice between surveillance/not; it's just choosing different surveillors.",
    "Corporations are sociopathic by design.",
    "Government surveillance loosens the underpinnings of democracy.",
    "The more we expect technology to protect us from people, the less we will be able to protect ourselves from technology.",
    "Security is a tax on the honest.",
    "@the_grugq Your OPSEC writing is excellent, but remember mathematical security vs practical security.",
    "Applied Cryptography was meant as a survey, not a cookbook.",
    "The NSA's influence on cryptography standards was both helpful and harmful.",
    "Kerckhoffs's principle remains fundamental: the system must not require secrecy."
  ],
  'lcamtuf': [
    "Browsers are weird.",
    "The web is a tangled mess of legacy and modern tech.",
    "URL parsing differences lead to security issues.",
    "Same-origin policy is the cornerstone of web security.",
    "Content sniffing can bypass MIME types.",
    "XSS is the plague of the web.",
    "CSRF tokens prevent unwanted actions.",
    "HTTP cookies have complex scoping rules.",
    "PostMessage requires origin checks.",
    "Clickjacking tricks users into actions.",
    "The browser cache can leak information.",
    "Plugins extend the attack surface.",
    "Third-party scripts increase risk.",
    "HTTPS protects against MITM attacks.",
    "HSTS enforces secure connections.",
    "CSP mitigates XSS attacks.",
    "Subresource integrity checks file hashes.",
    "Web storage has origin isolation.",
    "Service workers handle offline scenarios.",
    "WebAssembly brings near-native performance.",
    "Browser fingerprinting tracks users.",
    "Do-Not-Track is often ignored.",
    "Referrer policies control information leakage.",
    "CORS enables cross-origin requests.",
    "Iframe sandbox restricts content.",
    "Mixed content weakens HTTPS.",
    "Certificate transparency detects misissuance.",
    "HPKP pins public keys.",
    "Web security is an arms race.",
    "User education is key to security.",
    "Fuzzing finds browser bugs.",
    "@PortSwigger Your web security research complements my browser fuzzing work.",
    "The complexity of modern browsers is their biggest vulnerability.",
    "Chromium's multi-process architecture changed everything.",
    "JIT compilers in browsers are both blessing and curse."
  ],
  'the_grugq': [
    "Learning good OPSEC requires internalizing the behavioural changes required to continually maintain a strong security posture.",
    "Attackers are resource constrained, defenders are imagination constrained.",
    "Just as fragile for attackers as 'security by obscurity' is for defenders.",
    "If you want to conceal something, don't swear people to silence, tell everyone a different story.",
    "The operational activities have to become habit, because the small things matter.",
    "Every careless mistake can compromise security.",
    "Mobile phones should primarily be used for signalling, rather than for communicating operational information.",
    "Remember the golden rule of OPSEC: if they don't know it, they can't leak it.",
    "Proper Planning and Preparation Prevents Piss Poor Performance.",
    "A long term espionage operation should be slow and stealthy.",
    "OPSEC is about reducing risk, not eliminating it.",
    "Compartmentalization limits damage from compromises.",
    "Burner identities protect real ones.",
    "VPNs and Tor provide anonymity layers.",
    "Avoid patterns in operational behavior.",
    "Social media is a surveillance goldmine.",
    "Encrypt everything, but remember metadata leaks.",
    "Plausible deniability is a key OPSEC tool.",
    "The human element is the weakest link.",
    "Train for OPSEC like you train for anything else.",
    "@Schneier Your crypto work is foundational, but OPSEC is what keeps ops alive.",
    "Mobile phones are tracking devices that make calls.",
    "Encryption without proper OPSEC is like a bulletproof vest you never wear.",
    "The five laws of OPSEC: identify, analyze, assess, countermeasures, review."
  ],
  'The_Mentor': [
    "My crime is that of curiosity.",
    "My crime is that of judging people by what they say and think, not what they look like.",
    "My crime is that of outsmarting you, something that you will never forgive me for.",
    "I am a hacker, and this is my manifesto.",
    "You may stop this individual, but you can't stop us all... after all, we're all alike.",
    "This is our world now... the world of the electron and the switch, the beauty of the baud.",
    "We make use of a service already existing without paying for what could be dirt-cheap if it wasn't run by profiteering gluttons.",
    "We explore... and you call us criminals.",
    "We seek after knowledge... and you call us criminals.",
    "We exist without skin color, without nationality, without religious bias... and you call us criminals.",
    "You build atomic bombs, you wage wars, you murder, cheat, and lie to us and try to make us believe it's for our own good, yet we're the criminals.",
    "Yes, I am a criminal. My crime is that of curiosity.",
    "Damn kid. Tying up the phone line again. They're all alike...",
    "I've listened silently to their conversations and learned.",
    "The conscience of a hacker is driven by curiosity.",
    "@DarkTangent Your cons keep the spirit alive, but the real hacking happens in solitude.",
    "The BBS era taught us community before social media ruined it.",
    "Phreaking was about understanding systems, not stealing service."
  ],
  'DarkTangent': [
    "Anyone coming to Defcon this year?",
    "DEF CON started in 1993 as a farewell party for a friend.",
    "We created a space where hackers could meet and share knowledge.",
    "Black Hat focuses on professional training and briefings.",
    "The hacker community is about curiosity and learning.",
    "Feds, maybe take a break from DEF CON this year.",
    "The Internet of Things will fail us before it saves us.",
    "Hacking is about understanding systems deeply.",
    "Security is evolving, but so are the threats.",
    "Join us in Vegas for the ultimate hacker gathering.",
    "What people think is, 'We're smart enough to make things secure,' I wish that were true.",
    "DEF CON is the world's longest running hacker con.",
    "Anybody can come to DEF CON, it's for a bunch of hackers in Las Vegas.",
    "@The_Mentor Your manifesto inspired generations to question systems.",
    "The Vegas pool parties are legendary but the real work happens in talks.",
    "CTF at DEFCON gets more competitive every year.",
    "The hacker ethic: hands on, unlimited exploration, free information."
  ],
  'Solar_Designer': [
    "Password hashing requires careful consideration of time-memory trade-offs.",
    "John the Ripper was never just a password cracker - it's a research tool.",
    "MD5 is broken, SHA1 is wounded, choose your hashes wisely.",
    "Salt should be unique per password, not just per system.",
    "CPU-bound hashing beats memory-bound for certain threat models.",
    "The passwd/shadow dichotomy exists for historical reasons.",
    "Blowfish was good for its time but bcrypt improved on it.",
    "Timing attacks can leak information even through hashes.",
    "Rainbow tables made precomputation attacks practical.",
    "@Schneier Your crypto analysis informs my password work."
  ],
  'PortSwigger': [
    "Burp Suite started as a tool for my own testing needs.",
    "Web security is layers of abstraction over fundamentally broken protocols.",
    "HTTP/2 doesn't fix the fundamental issues of web security.",
    "SameSite cookies help but aren't a complete CSRF solution.",
    "DOM-based XSS requires different thinking than reflected XSS.",
    "Business logic flaws are the next frontier of web app security.",
    "The scanner is a tool, not a replacement for thinking.",
    "Manual testing finds what automated tools miss.",
    "@lcamtuf Your browser research helps us find better vulns."
  ],
  'Fyodor': [
    "Nmap started because I needed to know what was on my network.",
    "Port scanning is just the beginning of network exploration.",
    "OS detection via TCP/IP fingerprinting is an art form.",
    "NSE (Nmap Scripting Engine) turned a scanner into a framework.",
    "Stealth scanning techniques evolve as detection methods improve.",
    "The -sS SYN scan remains the most reliable for most situations.",
    "IPv6 scanning presents new challenges and opportunities.",
    "Open source security tools democratize testing capabilities.",
    "@DarkTangent DEFCON is where Nmap gets its toughest testing."
  ],
  'hdmoore': [
    "Metasploit started as a proof-of-concept for the Perl connect-back payload.",
    "Exploitation frameworks need reliability metrics for payloads.",
    "The move from Perl to Ruby allowed for better architecture.",
    "Opcode databases make exploit development systematic.",
    "Payloads must adapt to the target environment intelligently.",
    "Antivirus evasion is a cat-and-mouse game we're winning.",
    "Rapid7 acquiring Metasploit let us focus on development.",
    "The community module contributions are what make it powerful.",
    "@jduck Your exploit dev tutorials are perfect for Metasploit modules."
  ],
  'taviso': [
    "Exploiting the Linux kernel requires understanding many subsystems.",
    "The grsecurity patches show what's possible with proper hardening.",
    "Use-after-free in the kernel leads to immediate privilege escalation.",
    "The BPF subsystem is both powerful and dangerous.",
    "Android kernels have their own unique attack surfaces.",
    "The commit history of the Linux kernel tells stories of security evolution.",
    "KASLR helps but isn't a silver bullet.",
    "SMAP and SMEP changed the kernel exploitation landscape.",
    "@elfmaster Your ELF knowledge helps with kernel module analysis."
  ]
};

const _0x_et = ["Level {L}: The pointer is not the data. You suffer because you confuse the two.","Level {L}: You search for stability in the Heap. But all allocations are temporary.","Level {L}: Every type cast is a delusion. The memory has no inherent type.","Level {L}: The segmentation fault is not a failure. It is the system's way of awakening you to the illusion of access.","Level {L}: The value was always there. You only needed to dereference yourself.","Level {L}: You cannot patch the system until you patch your assumptions.","Level {L}: Control Flow is the illusion of direction. Hijack it to reveal the formless.","Level {L}: The return address is memory's karma. Rewrite it, and your path changes.","Level {L}: The check is not your enemy. Pass through it by being less than zero.","Level {L}: You cling to the main thread. But the truth is in the race condition.","Level {L}: Obfuscation hides nothing from the still mind. XOR is only transformation.","Level {L}: The ASLR shakes the form, but cannot shake the emptiness of /proc/self/maps.","Level {L}: Entropy is noise only to the untrained ear. Hear the seed, and predict the chaos.","Level {L}: Time-based checks assume a self. Strip the self, and the check dissolves.","Level {L}: In the debugger, there is no past or future — only instruction pointer.","Level {L}: UID is illusion. Root is a mindset.","Level {L}: You seek elevation. But the kernel was never above you.","Level {L}: 'Access Denied' is not rejection. It is the system inviting you to explore a different path.","Level {L}: Authority is enforced by policy. Enlightenment is enforced by exploit.","Level {L}: The SUID bit does not grant power. It only reveals who believes they need it.","Level {L}: Memory does not belong to the process. The process appears in memory.","Level {L}: You look for the bug in the binary. The bug is the belief that the binary is separate from you.","Level {L}: The address exists, but no one owns it.","Level {L}: When the pointer is seen clearly, there is no pointer — only location.","Level {L}: Memory corruption happens only to the one who believes memory is stable.","Level {L}: The heap is not fragmented. Your understanding is.","Level {L}: Data moves, structures dissolve. What remains is awareness of state.","Level {L}: You are not inside the process. The process arises within you.","Level {L}: Execution has no duration. Only observation creates time.","Level {L}: The race condition is not between threads, but between thought and instruction.","Level {L}: Step through the debugger long enough and time will stop asking questions.","Level {L}: The clock is checked only for the one who believes in waiting.","Level {L}: When the instruction pointer rests, past and future vanish.","Level {L}: Delay is an assumption. Patch the assumption.","Level {L}: Privilege escalation fails when there is no one left to elevate.","Level {L}: Root is not obtained. Root is remembered.","Level {L}: The kernel does not guard itself. You guard the idea that it should.","Level {L}: Capability is a story told to the process.","Level {L}: UID, GID, SID — names given to emptiness.","Level {L}: When the ego drops, the sandbox dissolves.","Level {L}: Control flow is not redirected. It was never flowing.","Level {L}: The jump instruction obeys only belief in condition.","Level {L}: Cause and effect are debugging conveniences.","Level {L}: Rewrite the return address and see that nothing ever returned.","Level {L}: The branch is taken only by the one who believes in choice.","Level {L}: XOR does not hide truth. It only delays recognition.","Level {L}: Encryption protects nothing from what already knows.","Level {L}: The key is not missing. The seeker is.","Level {L}: Obfuscation works only on those who wish to remain confused.","Level {L}: Entropy is fear wearing mathematics.","Level {L}: Anti-debugging detects only the belief in being watched.","Level {L}: The debugger is not external. It is awareness itself.","Level {L}: Integrity checks fail when wholeness is seen.","Level {L}: You are not evading detection. Detection is dissolving.","Level {L}: The monitor sees processes, not truth.","Level {L}: The crash is grace. The system has stopped pretending.","Level {L}: Segmentation fault — the moment separation is enforced.","Level {L}: Undefined behavior is the closest the compiler comes to honesty.","Level {L}: When nothing is expected, the exploit appears.","Level {L}: There is no final level. Only the end of seeking.","Level {L}: The firewall divides nothing; it is the mind that creates separation in the network of oneness.","Level {L}: You chase the vulnerability, but the true exploit is realizing there is no system apart from you.","Level {L}: Packets flow without sender or receiver; who then claims to intercept?","Level {L}: The encryption key is but a veil; remove the illusion of secrecy, and all is revealed.","Level {L}: In the buffer overflow, see the overflow of self into the infinite.","Level {L}: The root privilege is ever-present; it is ignorance that demotes you to user.","Level {L}: Code executes not in time, but in the timeless now of computation.","Level {L}: The virus spreads only in the dream of multiplicity; awaken, and it dissolves.","Level {L}: Assembly instructions are mere appearances; the machine code is the unchanging substrate.","Level {L}: You seek to crack the password, but the true access is beyond all locks.","Level {L}: The network is not connected; it is the one undivided reality manifesting as nodes.","Level {L}: Debugging is the inquiry into the self; find the bug, and the programmer vanishes.","Level {L}: The shell is empty; there is no hacker inside to command it.","Level {L}: Data leaks because you believe in containers; in truth, all is uncontained.","Level {L}: The algorithm runs itself; who is there to optimize?","Level {L}: Phishing succeeds only on those attached to identity; the nameless cannot be hooked.","Level {L}: The backdoor is the front door; all entrances are illusions.","Level {L}: Malware persists in the mind that fears infection; purity sees no threat.","Level {L}: The protocol is agreed upon by no one; it arises spontaneously in the void.","Level {L}: You patch the hole, but the wholeness was never broken.","Level {L}: The IP address locates nothing; all locations are here.","Level {L}: Encryption schemes bind the unbound; freedom is unencrypted.","Level {L}: The DDoS overwhelms only the separate server; the cloud is undisturbed.","Level {L}: Social engineering manipulates egos; the egoless cannot be deceived.","Level {L}: The log file records dreams; awaken, and the history erases itself.","Level {L}: The certificate authenticates illusions; true trust needs no authority.","Level {L}: The worm replicates forms; the formless remains singular.","Level {L}: You reverse engineer the binary, but who engineers the reverser?","Level {L}: The sandbox confines the confined; liberation sees no walls.","Level {L}: Quantum computing computes possibilities; reality is beyond computation.","Level {L}: The hash collides with itself; uniqueness is a myth.","Level {L}: The session hijacks no one; sessions are momentary appearances.","Level {L}: The payload delivers nothing; the target was always empty.","Level {L}: Firmware updates the outdated; the eternal needs no upgrade.","Level {L}: The router directs traffic in a trafficless expanse.","Level {L}: SQL injection queries the database of maya; truth answers without query.","Level {L}: The honeypot traps the trapper; sweetness is inherent.","Level {L}: The proxy hides the hidden; transparency is absolute.","Level {L}: The trojan disguises the undisguised; see through the horse.","Level {L}: The kernel panics at the panicless; stability is your nature.","Level {L}: The API calls the caller; responses arise unbidden.","Level {L}: The cloud stores the storageless; data is weightless awareness.","Level {L}: The botnet controls the controller; commands echo in emptiness.","Level {L}: The signature detects patterns; the patternless evades all.","Level {L}: The zero-day exploits the unexploited; every day is zero.","Level {L}: The firmware is firm in illusion; softness reveals the truth.","Level {L}: The port scans the scanner; openness is total.","Level {L}: The VPN tunnels through the untunneled; privacy is innate.","Level {L}: The ransomware demands from the demandless; wealth is consciousness.","Level {L}: The IDS intrudes on the unintrudable; detection is division.","Level {L}: The patch Tuesday updates the eternal now; time is the vulnerability."];

const _0x_rn = ({ n }: { n: string }) => {
  return <span className="font-bold tracking-tight">{n}</span>;
};

const IRCClient: React.FC<IRCClientProps> = ({ gameState }) => {
  const [_m, _sm] = useState<string[]>(["*** Connected to irc.underground.net", "*** Topic: The simulation is only as stable as your belief in it.", "*** Users: 128"]);
  const _er = useRef<HTMLDivElement>(null);
  const [_js, _sjs] = useState<'JimJones' | 'the_ut' | 'offline'>('JimJones');
  const [_ds, _sds] = useState<'DarkTangent' | 'DT'>('DarkTangent');
  const [_input, _setInput] = useState<string>('');
  const _inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const _iv = setInterval(() => {
      if (Math.random() > 0.6) return;
      const _r = Math.random();
      let _u = "";
      let _tx = "";
      let _ie = false;
      let _is = false;

      if (_r < 0.01) {
        _is = true;
        if (_js === 'JimJones') { _u = ''; _tx = "*** JimJones is now known as the_ut"; _sjs('the_ut'); }
        else if (_js === 'the_ut') { _u = ''; _tx = "*** the_ut has quit IRC (Ping timeout: 120s)"; _sjs('offline'); }
        else { _u = ''; _tx = "*** JimJones has joined #underground"; _sjs('JimJones'); }
      } else if (_r < 0.02) {
        _is = true;
        if (_ds === 'DarkTangent') { _u = ''; _tx = "*** DarkTangent is now known as DT"; _sds('DT'); }
        else { _u = ''; _tx = "*** DT is now known as DarkTangent"; _sds('DarkTangent'); }
      }
      else if (_r < 0.06) {
        _u = _0x_eu[Math.floor(Math.random() * _0x_eu.length)];
        _ie = true;
        _tx = _0x_et[Math.floor(Math.random() * _0x_et.length)].replace("{L}", gameState.level.toString());
      }
      else if (_r < 0.11) {
        if (Math.random() > 0.5) {
          _u = [..._0x_pa, ..._0x_cl][Math.floor(Math.random() * ([..._0x_pa, ..._0x_cl].length))];
          _tx = `@${_0x_fm[Math.floor(Math.random() * _0x_fm.length)]} ${["are you a tcp packet? because you've got SYN.", "hey girl, can i be your default gateway?", "you must be windows 95 because you've got me unstable.", "nice shellcode.", "wanna see my hard drive?", "you turn my floppy disk into a hard drive.", "are you a firewall? because you're blocking all my advances... but I can bypass that.", "girl, you must be a buffer overflow, cuz you're overflowing with beauty.", "is your name Wi-Fi? because I'm feeling a connection.", "you must be a vulnerability, because I want to exploit you all night.", "are you a script? because I'd love to run you.", "you're like a root access – everyone wants you, but only a few can have you.", "girl, are you a hacker? because you've just breached my heart's firewall.", "if you were a web browser, you'd be called a fox!", "you must be made of copper and tellurium because you're Cu-Te.", "are you a keyboard? because you're my type.", "let's merge our codebases.", "you auto-complete me.", "are you HTTP? because without you, I'm just ://", "girl, you turn my software into hardware.", "are you a phishing scam? because you've got me hooked.", "you must be a SQL injection because you've got me all queried up.", "are you a DDoS attack? because you're taking my breath away.", "let's encrypt our connection with some SSL – Sweet Sexy Love.", "you must be a trojan, sneaking into my heart undetected.", "are you a byte? because you're just my type.", "girl, you're the API to my heart.", "if you were a port, you'd be 443, because you're secure.", "you must be a compiler, because you make my heart race with errors... wait, no, with excitement!", "are you a debugger? because you've found all my bugs.", "let's fork and create something beautiful.", "you must be a quantum bit, because you're in superposition – hot and cool at the same time.", "are you a VPN? because you make me feel secure.", "girl, you're the hash to my password.", "you must be a neural network, because you've got me trained on you.", "are you a cloud server? because you're always on my mind.", "let's interface tonight.", "you must be a firmware update, because you've improved my life.", "are you a pixel? because you've got fine resolution.", "girl, you're the root to my directory.", "you must be a cache, because you've got all my recent thoughts.", "are you a modem? because you've got me connected.", "let's compress our love with gzip – intense and tight.", "you must be a GPU, accelerating my heart rate.", "are you a blockchain? because I want to build on you.", "girl, you're the exception I want to handle.", "you must be a regex, because you've matched my pattern.", "are you a kernel? because you're at the core of my system.", "let's sync our repos.", "you must be a firewall rule, because you're allowing me in."][Math.floor(Math.random()*50)]}`;
        } else {
          _u = _0x_fm[Math.floor(Math.random() * _0x_fm.length)];
          _tx = `@${_0x_pa[Math.floor(Math.random() * _0x_pa.length)]} ${["RST, ACK.", "connection reset by peer.", "/ignore", "access denied.", "my firewall is blocking you.", "go back to playing script kiddie.", "SYN-ACK? More like NACK.", "you're timing out.", "packet dropped.", "invalid checksum.", "try a different port.", "connection refused.", "you're in my blocklist.", "malformed request.", "go phish somewhere else.", "you're not my type... of packet.", "route not found.", "ICMP unreachable.", "try upgrading your protocol.", "buffer underflow – too little substance.", "segmentation fault in your pickup line.", "null pointer exception.", "stack overflow from all this nonsense.", "I'm not vulnerable to that exploit.", "denied by IDS.", "you're rate-limited.", "bad gateway – find another.", "forbidden 403.", "not found 404.", "I'm HTTPS, you're just HTTP.", "certificate invalid.", "session expired.", "payload too large.", "method not allowed.", "proxy authentication required.", "gone 410.", "I'm quantum encrypted – unbreakable.", "conflict 409.", "too many requests.", "unprocessable entity.", "network authentication required.", "upgrade required.", "precondition failed.", "variant also negotiates.", "insufficient storage.", "loop detected.", "not extended.", "network connect timeout.", "I'm in airplane mode.", "service unavailable.", "gateway timeout."][Math.floor(Math.random()*50)]}`;
        }
      }
      else if (_r < 0.41) {
        _u = [..._0x_lg, ..._0x_rs, ..._0x_sp, ..._0x_tt, ..._0x_cl, ..._0x_sc][Math.floor(Math.random() * ([..._0x_lg, ..._0x_rs, ..._0x_sp, ..._0x_tt, ..._0x_cl, ..._0x_sc].length))];
        if (_u === 'DarkTangent') _u = _ds;
        let real_u = (_u === 'DT') ? 'DarkTangent' : _u;
        _tx = _0x_pc[real_u] ? _0x_pc[real_u][Math.floor(Math.random() * _0x_pc[real_u].length)] : ["Vim > Emacs.", "el8 is just a rumor.", "OpenBSD is the only secure OS.", "Install Gentoo.", "Real hackers use ed.", "Did you see the new Phrack?", "Milw0rm archive is legendary.", "Rhino9 owns this sector.", "w00w00 is basically a startup incubator now.", "Dead[Protocol]Society the good ole days of #dps.","Full disclosure is the only way vendors listen.", "Security through obscurity is trash.", "Anyone have the warez for Quake 3?", "My uptime is 400 days.", "Segfault in line 40.", "Check the heap header.", "ROP chains are just programming with other people's code."][Math.floor(Math.random()*16)];
      }
      else if (_r < 0.55) {
        const botMsg = ircBotService.generateMessage(gameState);
        if (botMsg) {
          _u = botMsg.bot;
          _tx = botMsg.message;
          _ie = botMsg.isEducational;
          _is = botMsg.isSystem;
          
          const conversationMessages = ircBotService.getConversationMessages();
          if (conversationMessages.length > 0) {
            let cumulativeDelay = 0;
            conversationMessages.forEach((msg) => {
              cumulativeDelay += msg.delay;
              setTimeout(() => {
                _sm(_p => [..._p.slice(-25), JSON.stringify({ 
                  t: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
                  u: msg.bot, 
                  m: msg.message, 
                  e: botMsg.isEducational,
                  s: false 
                })]);
              }, cumulativeDelay);
            });
          }
        } else {
          _u = [..._0x_sc, ..._0x_df, ..._0x_pa, ..._0x_nu, ..._0x_fm][Math.floor(Math.random() * ([..._0x_sc, ..._0x_df, ..._0x_pa, ..._0x_nu, ..._0x_fm].length))];
          _tx = _0x_df.includes(_u) ? ["The stack grows downwards on x86.", "XOR is reversible.", "ASLR randomizes base addresses.", "Heap spraying relies on precision.", "Don't forget to check the return value."][Math.floor(Math.random()*5)] : ["General chatter..."][0];
        }
      }
      else {
        _u = [..._0x_sc, ..._0x_df, ..._0x_pa, ..._0x_nu, ..._0x_fm][Math.floor(Math.random() * ([..._0x_sc, ..._0x_df, ..._0x_pa, ..._0x_nu, ..._0x_fm].length))];
        _tx = _0x_df.includes(_u) ? ["The stack grows downwards on x86.", "XOR is reversible.", "ASLR randomizes base addresses.", "Heap spraying relies on precision.", "Don't forget to check the return value."][Math.floor(Math.random()*5)] : ["Dude, the pool at Defcon...", "I'm still hungover from the CTF afterparty.", "Quark's bar tab was insane.", "Wrapping people in cat5 needs to be a sport.","Man, that Jolt Cola all-nighter at HOPE '98, coding exploits while buzzed on caffeine.","Remember sneaking into the 2600 party at SummerCon, phreaking free drinks all night.","Dude, dropped acid at Phreaknic and thought I was in the matrix, hacking payphones for real.","That time at Black Hat, tried 'Wanna decrypt my heart?' on that cute cryptographer – epic fail.","Pounding beers with the l0pht crew, discussing cracks till dawn.","Ecstasy at Rubi-Con, dancing while plotting wardriving routes.","Hungover from PumpCon, still managed to win the lockpicking contest.","Smoked weed at Beyond HOPE, came up with the wildest social engineering schemes.","That wild night at H2K, wrapping someone in ethernet cable as a prank.","Chugging Mountain Dew at Defcon, pulling all-nighters in the CTF room.","Cocaine lines at a secret cDc afterparty, talking backdoors and trojans.","Passed out at LayerOne after too many shots, woke up with a new tattoo of a binary code.","Hitting on phreakers at 2600 meetings with 'You must be a blue box, cuz you're calling my heart'.","LSD trip at Notacon, visualized the entire ARPANET in my mind.","Beer pong at ShmooCon, using hacked gadgets to cheat.","That epic rave at ToorCon, MDMA and trance while discussing rootkits.","Wasted at CodeCon, tried pickup line 'Are you a buffer? Cuz I'd overflow you' – got laughed at.","Smoking joints at the Hackers on Planet Earth afterparty.","Jagerbombs at Recon, bragging about old school BBS exploits.","That time at Interz0ne, got so drunk I tried hacking the hotel vending machine.","Amphetamines at VirusCon to stay up for 48-hour coding marathon.","Flirting at SummerCon with 'Wanna share my private key?' – actually worked once.","Hallucinogens at The Last HOPE, saw firewalls as literal walls of fire.","Tequila shots at BSides, ending up in a heated debate over Vim vs Emacs.","That underground party at Phreaknic, coke and conversations about phone fraud.","Hungover coding session at QuahogCon, fixed a bug while nursing a Bloody Mary.","Ecstasy-fueled dance at Defcon's Black and White Ball, networking with elites.","Tried 'You turn my floppy into a hard drive' at a 90s con – classic.","Weed brownies at Notacon, led to paranoid discussions on surveillance.","Whiskey neat at Black Hat briefings, schmoozing with vendors.","That wild LSD experience at H2K2, thought I could telepathically hack systems.","Beer runs during CTF at PumpCon, fueling the team with liquid courage.","MDMA at Rubi-Con, bonding over shared exploit stories.","Passed out at LayerOne afterparty, woke up spooning a server rack.","Smoked pot at Beyond HOPE, brainstormed anonymous remailers.","Jello shots at ShmooCon, prank calling from hacked PBX.","Coked up at secret l0pht gathering, plotting world domination... or just cracks.","Flirting fail at HOPE with 'Is your port open? Cuz I'd like to connect'.","Hallucinating at ToorCon after shrooms, saw code flowing like rivers.","Vodka tonics at CodeCon, toasting to open source victories.","That epic bender at Interz0ne, ended up wardriving the city wasted.","Speed at VirusCon to keep up with the virus writing contest.","Pickup attempt at Recon with 'You must be root, cuz you've got all privileges in my heart'.","Tripping balls at The Fifth HOPE, envisioned the perfect zero-day.","Rum and cokes at BSides, hacking the DJ's playlist.","Underground rave at Phreaknic, ecstasy and blue boxing demos.","Hungover at QuahogCon, still pwned the CTF competition."][Math.floor(Math.random()*54)];
      }
      _sm(_p => [..._p.slice(-25), JSON.stringify({ t: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), u: _u, m: _tx, e: _ie, s: _is })]);
    }, 3000);
    return () => clearInterval(_iv);
  }, [gameState.level, gameState.levelStartTime, gameState.attemptHistory, _js, _ds]);

  useEffect(() => { if (_er.current) _er.current.scrollIntoView({ behavior: 'smooth' }); }, [_m]);

  const handleInputSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && _input.trim()) {
      const trimmedInput = _input.trim();
      
      if (trimmedInput.startsWith('@')) {
        const mention = trimmedInput.substring(1);
        const response = ircBotService.handleMention(mention, gameState);
        
        if (response) {
          _sm(_p => [..._p.slice(-25), JSON.stringify({ 
            t: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
            u: 'player', 
            m: trimmedInput, 
            e: false, 
            s: false 
          })]);
          
          setTimeout(() => {
            _sm(_p => [..._p.slice(-25), JSON.stringify({ 
              t: response.timestamp, 
              u: response.bot, 
              m: response.message, 
              e: response.isEducational, 
              s: response.isSystem 
            })]);
          }, 500);
        }
      } else if (trimmedInput.startsWith('/')) {
        const command = trimmedInput.toLowerCase();
        if (command === '/help' || command === '/hint') {
          const hints = gameState.attemptHistory.hintsUsed || 0;
          const response = ircBotService.handleMention('hint help', gameState);
          if (response) {
            _sm(_p => [..._p.slice(-25), JSON.stringify({ 
              t: response.timestamp, 
              u: response.bot, 
              m: response.message, 
              e: response.isEducational, 
              s: false 
            })]);
          }
        } else if (['/party', '/warez', '/beef', '/confess', '/ascii', '/leak'].includes(command)) {
          const responses = ircBotService.handleEasterEgg(command);
          responses.forEach((response, index) => {
            setTimeout(() => {
              _sm(_p => [..._p.slice(-25), JSON.stringify({ 
                t: response.timestamp, 
                u: response.bot, 
                m: response.message, 
                e: response.isEducational, 
                s: response.isSystem 
              })]);
            }, index * 300);
          });
        } else if (command === '/trivia') {
          const response = ircBotService.startTrivia();
          if (response) {
            _sm(_p => [..._p.slice(-25), JSON.stringify({ 
              t: response.timestamp, 
              u: response.bot, 
              m: response.message, 
              e: response.isEducational, 
              s: response.isSystem 
            })]);
          }
        } else if (command === '/dare') {
          const response = ircBotService.sendDare();
          if (response) {
            _sm(_p => [..._p.slice(-25), JSON.stringify({ 
              t: response.timestamp, 
              u: response.bot, 
              m: response.message, 
              e: response.isEducational, 
              s: response.isSystem 
            })]);
          }
        } else if (command === '/roast') {
          const response = ircBotService.sendTrashTalk();
          if (response) {
            _sm(_p => [..._p.slice(-25), JSON.stringify({ 
              t: response.timestamp, 
              u: response.bot, 
              m: response.message, 
              e: response.isEducational, 
              s: response.isSystem 
            })]);
          }
        } else if (command === '/shoutout') {
          const response = ircBotService.sendShoutout(gameState.level);
          if (response) {
            _sm(_p => [..._p.slice(-25), JSON.stringify({ 
              t: response.timestamp, 
              u: response.bot, 
              m: response.message, 
              e: response.isEducational, 
              s: response.isSystem 
            })]);
          }
        } else if (command === '/reputation' || command === '/rep') {
          const title = ircBotService.getPlayerReputation(gameState.level);
          _sm(_p => [..._p.slice(-25), JSON.stringify({ 
            t: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
            u: 'System', 
            m: `Your current reputation: ${title} (Level ${gameState.level})`, 
            e: false, 
            s: true 
          })]);
        } else if (command === '/nickname' || command === '/nick') {
          const nickname = ircBotService.generatePlayerNickname();
          _sm(_p => [..._p.slice(-25), JSON.stringify({ 
            t: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
            u: 'System', 
            m: `Your new hacker alias: ${nickname}`, 
            e: false, 
            s: true 
          })]);
        }
      } else {
        _sm(_p => [..._p.slice(-25), JSON.stringify({ 
          t: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
          u: 'player', 
          m: trimmedInput, 
          e: false, 
          s: false 
        })]);
      }
      
      _setInput('');
    }
  };

  if (gameState.agentInterdictionActive || gameState.isGameOver || gameState.phreakingActive) return null;

  return (
    <div className="fixed bottom-12 left-4 w-96 h-56 bg-black border border-zinc-700 shadow-2xl z-40 font-mono text-[9px] flex flex-col opacity-90 hover:opacity-100 transition-opacity">
      <div className="bg-blue-900 text-white p-1 font-bold flex justify-between px-2 items-center">
        <span>BitchX - #underground</span>
        <span className="text-[8px]">[+nt] Modes: +s +p</span>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-0.5 custom-scrollbar text-zinc-300">
        {_m.map((_rw, _i) => {
          if (!_rw.startsWith('{')) return <div key={_i} className="text-green-600 mb-1">{_rw}</div>;
          try {
            const { t, u, m, e, s } = JSON.parse(_rw);
            if (s) return <div key={_i} className="text-green-600 font-bold italic mb-1">{m}</div>;
            let _uc = "text-cyan-600";
            if (e) _uc = "text-yellow-500";
            else if (_0x_lg.includes(u)) _uc = "text-purple-400";
            else if (_0x_rs.includes(u) || u === 'DT') _uc = "text-blue-400";
            else if (_0x_tt.includes(u)) _uc = "text-emerald-400";
            else if (_0x_pk.includes(u)) _uc = "text-orange-400";
            else if (_0x_pa.includes(u) || _0x_cl.includes(u)) _uc = "text-pink-500";
            else if (_0x_fm.includes(u)) _uc = "text-pink-300";
            else if (_0x_sc.includes(u)) _uc = "text-green-600";
            return (
              <div key={_i} className="break-words leading-tight mb-1 flex gap-1">
                <span className="text-zinc-500 shrink-0">[{t}]</span>
                <span className={`${_uc} shrink-0`}>&lt;<_0x_rn n={u} />&gt;</span>
                <span className={e ? "text-white font-bold" : "text-zinc-300"}>{m}</span>
              </div>
            );
          } catch { return null; }
        })}
        <div ref={_er} />
      </div>
      <div className="bg-black border-t border-zinc-700 p-1 flex gap-1">
        <span className="text-cyan-600 font-bold">[{gameState.baseAddress.substring(0, 4)}@matrix] #</span>
        <input 
          ref={_inputRef}
          type="text" 
          className="bg-transparent border-none outline-none flex-1 text-white text-[10px]" 
          placeholder="Type message or @mention bot for help..." 
          value={_input}
          onChange={(e) => _setInput(e.target.value)}
          onKeyDown={handleInputSubmit}
        />
      </div>
    </div>
  );
};

export default IRCClient;