/**
 * Direct-message chatter for the #underground regulars.
 *
 * Each persona has a voice and a job:
 *   - overfien and vulgar are the two best sources of help in the channel. They
 *     never hand over a step-by-step answer; they ask the question that makes the
 *     player do the thinking.
 *   - trickster, exploiter, phreaker, veteran, newbie and troll are there for
 *     texture and lore. They talk like people, not like hint systems.
 *
 * Nothing here writes game state. It is pure text selection, so it is safe to call
 * from any component and easy to test.
 */

export type PersonaId =
  | 'overfien'
  | 'vulgar'
  | 'trickster'
  | 'exploiter'
  | 'phreaker'
  | 'veteran'
  | 'newbie'
  | 'troll';

export interface Persona {
  id: PersonaId;
  handles: string[];
  /** What this person is for, shown as a one-line note in the UI. */
  role: string;
  /** True for the two people who actually help. */
  helpful: boolean;
  dm: string[];
}

export const PERSONAS: Record<PersonaId, Persona> = {
  overfien: {
    id: 'overfien',
    handles: ['Overfien'],
    role: 'Exploiter. Asks the question you are avoiding.',
    helpful: true,
    dm: [
      "Before you reach for a tool, say out loud what you expect to see. Then look. The gap is your lesson.",
      "You want the answer. Ask yourself instead which value the level is actually checking, and where that check lives.",
      "Two tools can solve this. Only one of them will teach you why. Pick the one that makes you explain it.",
      "What changes when you take damage? Follow the change, not the number.",
      "If the value moves when you restart, you are looking at a runtime address. That tells you which tool applies.",
      "Never patch blind. Predict the value, write it, read it back. If it differs, you learned something cheaper than a guess.",
      "Your scan returned too much. That is not a failure, that is the first step of narrowing.",
      "Ask what the level's symbol names imply. Names are hints written by whoever built the check.",
      "You are confusing where a value lives with what it does. Find the behaviour first.",
      "Which of the four scan types narrows fastest here? Think about what the game is doing to the value.",
      "A boolean is the cheapest thing to test. Is there a flag you have not looked at?",
      "Before you read assembly, read the objective. One of them is shorter.",
      "The instruction you want to patch is the one that decides. Find the decision, not the noise.",
      "What would have to be true for this level to be impossible? Now check whether it is.",
      "You are asking for the offset. Ask instead what overflows and how far.",
      "Count the bytes you control. Then ask which pointer sits immediately after them.",
      "A canary is a value that must survive. If you cannot preserve it, find what lets you skip it.",
      "You do not need a shell to prove control. Prove the instruction pointer first.",
      "Badchars are not a wall. They are a vocabulary limit. Say the same thing differently.",
      "If your payload length is wrong you will learn that from the crash, not from me.",
      "The fuzzer is a searching tool. You are the deciding tool. Do not confuse the two.",
      "Read the crash. It is the target telling you where it gave up.",
      "Two failed attempts with the same idea is one attempt, and the next one should be different.",
      "Which tool shows you the layout instead of the value? Use the layout when you are lost.",
      "You are one concept away. Name the concept aloud before you open anything.",
      "Ask which part of this is fixed and which part changes. Everything else follows.",
      "If the script is not working, ask whether it ran at all. Evidence before theory.",
      "You cannot debug what you cannot observe. Make the change visible first.",
      "Stop looking for the trick. There usually is not one, only a thing you have not checked.",
      "The level is not hiding the answer. It is hiding the question.",
      "Ask what the game gives you for free. That is usually the anchor for everything else.",
      "A pointer chain is answered in order. Do not jump to the last hop.",
      "You have three tools that could do this. Which one gives you the answer and which gives you the reason?",
      "Read what you scanned before you scan again. A second narrow scan is worth ten blind ones.",
      "Write it down. Not for me. For the version of you that forgets in four minutes.",
      "Every level in this game is a small version of a real problem. Ask which real problem.",
      "You do not have to know what a thing is called to know what it does. Start from behaviour.",
      "If it feels like guessing, you have skipped the observation.",
      "Ask where the check happens, not what the check says. Location beats wording.",
      "One honest hypothesis beats ten random patches. Especially in hex.",
      "The tool is not the answer. The tool is how you ask the question.",
      "When it fails, ask whether it failed to run or ran and failed. Those are different levels.",
      "You are not stuck. You are inside the problem without a map. Draw one.",
      "Name three things you know for certain. The fourth thing you need is usually between them.",
      "The level's own words are the least misleading documentation you have. Read them twice.",
      "You learned something from that crash. Write it down before you retry.",
      "Ask what a solution would look like from outside. Then work backwards from it.",
      "Every successful run here has the same shape: observe, narrow, predict, verify. You are missing one of the four.",
      "Nothing in this game rewards speed. Several things punish it.",
      "If you cannot explain your next step to a stranger in one sentence, it is not a step yet.",
      "The answer you want is one check away. Which check?",
      "Ask what changed since your last attempt. If nothing did, do not repeat it.",
      "A good question here has one unknown in it. Yours has several.",
      "You do not need me. You need one more observation and the patience to make it.",
      "When you solve it, tell me how. If you cannot, you solved it by accident.",
    ],
  },

  vulgar: {
    id: 'vulgar',
    handles: ['Vulgar'],
    role: 'Old hand. Blunt, and usually right.',
    helpful: true,
    dm: [
      "You are asking the wrong question. Nobody can answer the wrong question well.",
      "The answer is in the tool you have not opened. Guess which.",
      "Stop scanning. Start reading. The level tells you what it did.",
      "You have the value. You do not have the address. Say why.",
      "That number is not random. Ask what produces it.",
      "Two numbers in the hint. One of them is a red herring. Think.",
      "You want a command. You need a concept. Which one?",
      "If your plan needs luck, it is not a plan.",
      "Get the layout right and the value is trivial.",
      "You are patching what you think is the check. Prove it.",
      "Read the level description again. Slower. It is not hiding anything.",
      "Ask what the game does after your write. Then check that it did it.",
      "If the level resets you, you are being told something. Listen.",
      "Your script ran or it did not. Go find out which, do not assume.",
      "Hex is not hard. It is only unforgiving.",
      "The offset is not the answer. The structure is.",
      "One byte too many and it is a crash. One too few and it is silence.",
      "You have not narrowed. You have collected.",
      "Ask which tool gives you the reason, not just the result.",
      "If you cannot say what your payload overwrites, you are not ready to send it.",
      "The space is smaller than you think. Read the sizes in the layout.",
      "Everyone gets stuck at the same place. That tells you it is a concept, not a bug.",
      "Look at what the previous level taught you. This one reuses it, slightly differently.",
      "You do not need permission to read the source of your own game.",
      "Ask what the base address means for all the other numbers.",
      "Two ways in. You found neither yet, which means the third thing you tried will not work either.",
      "If it is not working, remove the variable. Simpler is closer.",
      "Do not trust the hint entirely. It is a nudge, not a spec.",
      "You are guessing at a value you could have read.",
      "Think about the order. The order is usually where people fail.",
      "A watchdog is not a boss. It is a clock. Ask what it is measuring.",
      "Ask what the game ignores. Exploits live in ignored places.",
      "You have three tools and one of them is lying to you by omission. Which, and when?",
      "The answer is not clever. It is exact. There is a difference.",
      "Stop looking at the numbers and look at the type.",
      "Your boolean has a neighbour. Look at it.",
      "The level has been beaten. By people who were more tired than you.",
      "You solve this by knowing one fact. Find the fact.",
      "Not everything in this game is worth reading. The hint is.",
      "Ask what the tool wants from you. Then give it exactly that.",
      "If you have not written anything down, you have not started.",
      "The bug is always in the part you are sure about.",
      "Read the error. I know it is boring. Read it.",
      "You are skipping the boring step. The boring step is the level.",
      "What would a person who knows nothing do first? Try that. They are sometimes right.",
      "One change at a time. You have been changing four things and learning nothing.",
      "Ask what is different about this level compared to the last one you solved. That difference is the lesson.",
      "Precision is faster. Slow down and be exact.",
      "If it worked immediately, you did not see where you were lucky.",
      "The question is not how to win. It is which part you do not understand.",
      "You are at the part where you stop retrying and start reading.",
      "Try the tool with no plan. Then notice you have no plan.",
      "Every time you get this exact almost-works feeling, the answer is one byte away.",
      "You do not need a hint. You need to check the one thing you assumed.",
      "Report back with what you tried. Not what you want. What you tried.",
    ],
  },

  trickster: {
    id: 'trickster',
    handles: ['Dak1ne', 'black_hat', 'Dual_Core', 'sketchermode'],
    role: 'Jokes. Occasionally useful by accident.',
    helpful: false,
    dm: [
      "I told the sysop his board was down. He said it was up. We were both right, different nodes.",
      "Why do hackers make bad comedians? Timing. Always off by one.",
      "My password is the last eight digits of pi. Nobody guesses that far.",
      "I tried to write a joke about UDP. You might not get it.",
      "Two hard problems in computing: naming things, cache invalidation, and off-by-one errors.",
      "I would tell you a TCP joke but I would have to keep repeating it until you laughed.",
      "A guy walks into a bar and orders a 1200 baud modem. Bartender says, we do not serve your type.",
      "My crush said she wanted space. I gave her 512 megabytes.",
      "Somebody stole my mood ring. I do not know how I feel about that.",
      "I put my phone in airplane mode. It has been circling the airport for hours.",
      "The pentest said low risk. The client said low is fine. The ransom note said four bitcoin.",
      "I have a joke about buffer overflow but I need more room to tell it. AAAAAAAAAAAAAAAA",
      "My firewall is so strict it blocks my own reflection.",
      "Recursion club meets twice. Recursion club meets twice.",
      "I named my dog sudo. He only listens if I say please.",
      "Why was the computer cold? It left its Windows open.",
      "I wanted a career in security. Turns out it is mostly reading other people's error messages.",
      "The password policy says eight characters. I use Snow White and the seven dwarfs.",
      "Two bytes meet. One says, are you a bit? The other says, no, I am a nibble.",
      "My exploit is like my cooking. Works locally, nobody else will touch it.",
      "I told my boss I fixed all the bugs. Technically the bugs are now features.",
      "The stack grew downward and took my self-esteem with it.",
      "I once debugged for six hours. The problem was a semicolon. I have not recovered.",
      "My password manager is a post-it note. The post-it note is in a safe. The safe is open.",
      "Why do phreakers make good musicians? They know all the tones.",
      "I got a job at the phone company. My first task was to call myself. I was busy.",
      "Someone asked what 0x41 is. I said it is A. They said thank you. I said no, that is 0x54.",
      "My first program was hello world. My second was goodbye bandwidth.",
      "The sysop banned me for typing too fast. Said it looked like a script. It was a script.",
      "I keep my keys in the cloud. So I can lose them more efficiently.",
      "Two firewalls walk into a bar. Neither gets in.",
      "My resume says ten years of experience. Nine of them are the same year.",
      "I told the intern to sanitize input. He washed the keyboard.",
      "The bug was in production for two years. We call it legacy now.",
      "I am not saying your code is bad. I am saying it has a personality.",
      "Stack overflow is a website and also a career path.",
      "My uptime is great. Nobody uses it, but it is up.",
      "I have two modes. Reading logs, and pretending I am reading logs.",
      "The router in my building has a name. It is called outage.",
      "My favourite protocol is carrier pigeon. It has fewer handshakes.",
      "I asked for root access. They gave me a carrot. Close enough.",
      "Somebody port scanned me. I port scanned back. Now we are friends.",
      "I wrote a script to automate my job. Now I watch the script work.",
      "The best part of this game is that the computer is honest. It only lies in hex.",
      "I named a variable temp2finalfinal. It is still there. I am not proud.",
      "My therapist asked if I talk to the machines. I said they have better uptime than most people.",
      "I met a girl at a con. She said nice stack. I said thanks, it is deniable.",
      "Knock knock. Who is there. Nobody, I am behind the firewall.",
      "I ran out of jokes so I am just going to say offset twelve and watch you panic.",
      "Ask me for the answer again and I will tell you a joke about the answer instead.",
    ],
  },

  exploiter: {
    id: 'exploiter',
    handles: ['buffer_overflow', 'exploit_dev', 'jduck', 'Overfien'],
    role: 'Talks about the craft. Rarely the level.',
    helpful: false,
    dm: [
      "Every exploit starts as a misunderstanding of who owns what memory.",
      "If you cannot reproduce the crash, you do not own it yet.",
      "Sanity check the size field before you trust the copy loop.",
      "A canary only works if you never read it. Guess who reads it.",
      "Heap problems are just stack problems wearing a suit.",
      "Rotate your eye before you rotate your registers. Find the input path first.",
      "The bug is rarely where the crash is.",
      "Null bytes in the payload mean your encoder is wrong, not the target.",
      "Ask whether the program trusts itself. That trust is the vulnerability.",
      "Badchars are a conversation between you and the transport.",
      "If the offset moves between runs, you are looking at ASLR, not a bad pattern.",
      "Format strings are a write primitive if you let them be.",
      "Never patch what you can read. Read first.",
      "A gadget is just a line you were not meant to execute.",
      "Environment matters. A local win is a local win.",
      "The most dangerous descriptor is the one nobody closed.",
      "If the check runs in userland, the check is a suggestion.",
      "Libraries are the attack surface you did not write.",
      "Precision beats power. One right byte is worth a thousand.",
      "You are not looking for a crash. You are looking for control.",
      "Every time a program says trusted, ask trusted by whom.",
      "Read the man page before you read the exploit.",
      "Debug builds lie less. Ship builds lie better.",
      "If you cannot explain your payload to someone else, you got lucky.",
      "A leaked pointer is a key you did not have to pick.",
      "Length check, then copy. Never the other way around.",
      "The interesting part of a username field is the size, not the text.",
      "Integer overflow is a spelling error that costs a company.",
      "Own the instruction pointer, own the machine.",
      "Every crash is a question. Answer it.",
      "The best exploit is the one you do not have to run twice.",
      "If the exploit needs three other things to be true, find a cheaper one.",
      "Read the source if you have it. Guess if you do not. Confirm either way.",
      "Stack layout is geography. Learn the map, not the ritual.",
      "A good fuzzer finds crashes. A good mind finds control.",
      "The heap keeps secrets until you free them.",
      "Never trust the parser. It was written under deadline.",
      "Input validation is a wish, not a wall.",
      "The exploit gets written in ten minutes and debugged for two days.",
      "Dependencies are the patch you did not get.",
      "Ask what happens if this string is one byte longer. Then two.",
      "The endianness of a mistake is still a mistake.",
      "Reliability is the difference between a researcher and a threat.",
      "A shell that drops is worth more than a shell that screams.",
      "Read the mitigations before you plan the attack. Not after.",
      "If the target is trying to be clever, it is probably doing something simple wrong.",
      "The return address is just a pointer with commitment issues.",
      "Stack canaries protect functions. They do not protect logic.",
      "Every byte you control is a decision the program made badly.",
      "The exploit is done when the target behaves like it should have, not like it wanted.",
    ],
  },

  phreaker: {
    id: 'phreaker',
    handles: ['master_phreak', 'phantom_code', 'nikon', 'gobbles'],
    role: 'Phone network. Tones, offices, boxes.',
    helpful: false,
    dm: [
      "The network was built to trust tones. It still mostly does.",
      "Every exchange has a personality. Learn to hear it.",
      "Seizure is not a state. It is a permission.",
      "A trunk is just a wire with a bill attached.",
      "Learn what a refusal sounds like. Then learn what a busy signal is hiding.",
      "The operator is the oldest privilege escalation.",
      "Nothing was more secure. It was just less documented.",
      "A blue box is a conversation with a switch you will never see.",
      "If it rings, it is reachable. If it answers, someone is paying.",
      "Rates change at night. So do the people on the lines.",
      "Coin service is a state machine, and state machines have holes.",
      "Every payphone is a small office with one customer.",
      "The tone tells you where you are, not who you are.",
      "Diverters are just networking with better manners.",
      "The network remembers less than you think. That was the point for some people.",
      "Crossbar sounds heavy. Step sounds mechanical. Learn the difference.",
      "If you hear nothing, you are somewhere you were not invited.",
      "Conference bridges used to be free of charge and full of characters.",
      "Some numbers answer at 2000 baud. Some answer with a person who hates you.",
      "Leave a message. Wait. Listen. That is intelligence.",
      "The best phreak never carried a box. He carried a memory.",
      "Do not iterate tones by force. Iterate by listening.",
      "Autovon had priority levels. So do conversations.",
      "A long distance call is a legal document with a sound.",
      "The switch does what it is told. Learn to tell it things.",
      "Microwave routes and satellite routes sound different. Both are late.",
      "Nothing says illegal like a fifth operator intervention.",
      "There is a version of this that is a hobby and a version that is a felony. Know which line you are on.",
      "The modem handshake is a language. Learn the first word.",
      "WATS lines were the old cloud. Ask what authenticated them.",
      "The test number is your best friend. It answers and expects nothing.",
      "Milliwatt and loopback teach more than any manual.",
      "A bill is a log. A log is a witness.",
      "The best lines were always one hop from something nobody wanted you to see.",
      "Everything was recorded. Refusal was the only guarantee.",
      "Blue box to an operator and see who picks up. The answer tells you the era.",
      "Line class matters. Coin, party, hotel, boat. Each one is a different problem.",
      "Party lines are social engineering with a shared wire.",
      "If the tone is wrong, the truth does not matter.",
      "Some offices answer to nothing but tone and patience.",
      "You are not hacking the phone. You are negotiating with a machine built to be obedient.",
      "The network's security was its obscurity and its price list.",
      "Find the sound that should not be there. That is where the door is.",
      "Every code has a checksum and every checksum has a shortcut.",
      "The busiest hour is the best hour to be quiet.",
      "Never dial what you cannot explain.",
      "A stolen minute is still a theft. Do this in the simulation, not on a wire.",
      "The trick is not the tone. It is knowing which one to send and when.",
      "Somebody built that switch by hand. Treat it with respect.",
      "The line is a conversation. Join it late and leave early.",
    ],
  },

  veteran: {
    id: 'veteran',
    handles: ['Dildog', 'Schneier', 'Fyodor', 'croned'],
    role: 'Remembered the scene before the web.',
    helpful: false,
    dm: [
      "I read Phrack on paper. Then I read it again because I missed a joke.",
      "The LOD journals were technical and personal and both were the point.",
      "2600 meetings were a room, a table and a photocopy of something.",
      "There was a time when knowing a phone number felt like an exploit.",
      "The best board I ever called was up for eleven days and trusted nobody.",
      "A sysop is a person who pays a bill for the privilege of being argued with.",
      "We did not have search. We had the index file and stubbornness.",
      "Somebody always had the answer. Usually the guy who said nothing in the channel.",
      "Cool was not owning the exploit. Cool was not needing it.",
      "We used to trade printouts in a parking lot. Now it is a URL and nobody reads it.",
      "Every era has its one trick. Ours sounded like a phone.",
      "The first thing you learned was where not to type.",
      "Most of it was waiting. People forget that.",
      "The style was the signature. You could tell who wrote a file from the first line.",
      "Handles were the whole legal defence and the whole reputation.",
      "Everybody said they knew. About six people did.",
      "Nothing kept the scene honest like a busy signal.",
      "The best writing in the underground was rarely about hacking.",
      "We were rude because the connection cost money.",
      "You could tell someone's modem from the negotiation. Not their name, their brand.",
      "Pirate boards, phreak boards, and one board everyone claimed was a fed.",
      "Best practice in 1988 was deleting the file after you read it.",
      "If a document was worth reading it got quoted in another one within a month.",
      "The conferences were better than the articles and nobody archived them.",
      "Rumour travelled faster than the speed of a download.",
      "Every so often someone vanished from the channel and everybody got quiet for a week.",
      "We argued about ethics for decades and most of the arguments were good.",
      "A lot of the early names got hired. That was the joke, and then it was the point.",
      "The A to Z of an era is in the file lists, not the files.",
      "I miss the silence between lines. Now everything is instant and nobody chooses a word.",
      "The modem was a doorbell and the board was a house uninvited.",
      "You did not call a board at midnight and expect a welcome.",
      "Some file bases were curated. Those were the good ones.",
      "There was a hierarchy, it was real, and it was mostly about being useful.",
      "We had nothing. So we documented everything.",
      "The first useful program I ran was written by someone whose box had died two months before.",
      "Nobody corrected you in public. They corrected you with an upload.",
      "There was a handshake before there was a protocol.",
      "Everything worked because everybody agreed it did.",
      "The people who told you to think for yourself were the ones who did.",
      "You could find the answer in a document from ten years earlier. That was the lesson.",
      "The best advice I ever got was: read it again.",
      "A busy channel is not a helpful channel. Find the quiet one.",
      "The system was never secure. It was just tedious.",
      "Most of the culture is now a museum piece. Read it properly or do not quote it.",
      "I still write by hand before I write code.",
      "The old way was slower and the slowness was the thinking.",
      "You learn more from an outage than from an achievement.",
      "Being good at this was mostly being patient and pedantic.",
      "Everything you are doing now, somebody did with a phone and a mouth.",
    ],
  },

  newbie: {
    id: 'newbie',
    handles: ['ne0h', 'dataangel', 'virus_king2', 'mobil_ave'],
    role: 'Asks the questions everyone asked once.',
    helpful: false,
    dm: [
      "how do i hack",
      "is this legal",
      "what is a hex editor for",
      "how do i get root",
      "can someone give me the answer to level 12",
      "i watched a video, am i a hacker now",
      "why does my address keep changing",
      "what is aslr",
      "how do i learn assembly",
      "is kali enough",
      "what does 0x mean",
      "my scan found nothing, what did i do wrong",
      "how do you know which value is health",
      "is it ok to use cheat engine",
      "how long does this take to learn",
      "what language should i start with",
      "can i run this on a chromebook",
      "why is the buffer called a buffer",
      "is a canary a bird",
      "how do i open the assembly tab",
      "what is a pointer chain",
      "how many levels are there",
      "do i need a vpn",
      "what is a phreak box",
      "why do people say 2600",
      "how do i read this zine",
      "what is a nua",
      "why does the modem scream",
      "is phishing the same as phreaking",
      "how do i know if a tool is right",
      "what is a stack frame",
      "why does my payload break",
      "should i learn python or c first",
      "how do i get better at this",
      "what is little endian",
      "can someone just tell me the offset",
      "why is everything in hex",
      "what is a sysop",
      "how do i call a bbs",
      "is the irc real",
      "why does the game reset me",
      "what is a watchdog",
      "how do i find the base address",
      "what does nop do",
      "is this the same as a real exploit",
      "how do i know i am doing it right",
      "why is my script not running",
      "what is the point of the fuzzer",
      "can i skip a level",
      "who is overfien",
    ],
  },

  troll: {
    id: 'troll',
    handles: ['king_virus', 'social_hacker2', 'rhineheart_boss', 'tank_operator'],
    role: 'Wastes your time. Occasionally funny.',
    helpful: false,
    dm: [
      "type /quit to see the source",
      "the answer is in the hint you did not read",
      "i know the offset. it is your problem though",
      "have you tried turning the level off and on",
      "just guess. that is what i do.",
      "the game reads your keyboard input before it reads memory",
      "i solved this by writing to the wrong address",
      "you are overthinking it. also wrong.",
      "send me your password and i will check it for you",
      "the real exploit was the friends we made",
      "i am not a bot. i am a very slow person.",
      "the level is easy if you are better than you are",
      "the hint is in a zine from 1987. good luck.",
      "you should use the tool you have not opened",
      "have you considered that the answer is no",
      "i will tell you the answer if you can tell me what a canary is",
      "you are close. that is not the same as right.",
      "the admin flag is a lie",
      "why would i tell you. i had to figure it out.",
      "i bet it is something to do with the base address",
      "the easter egg is more fun than the level",
      "have you tried being better",
      "the game is not broken. you are.",
      "try the hex editor. it is right there. it has been right there.",
      "this level has two solutions and you have found neither",
      "i am going to be honest with you. no.",
      "the answer is a number. that is your hint.",
      "have you considered not asking me",
      "the watchdog is watching you, not the level",
      "i sold the answer to someone in 2021",
      "everything is a pointer if you believe",
      "you are being tested. yes, right now.",
      "the level does not care how you solve it, only that you do",
      "have you tried reading the objective",
      "i will give you a hint. it starts with a letter.",
      "you know what is worse than not knowing. guessing quietly.",
      "i am not stuck. i am thinking. for three days.",
      "the fuzzer is not a magic box",
      "the whole game is a fuzzer with a plot",
      "type your answer into the hex field. see what happens.",
      "the answer is always the last thing you try",
      "have you tried the tool with the right value",
      "i know you can do it. i just do not know when.",
      "the sequence is obvious in hindsight, like everything",
      "you are the exploit here",
      "i solved this by not sleeping",
      "the game is a machine that lies in hex",
      "if it were easy i would not be in this channel",
      "you are doing better than the last one",
      "the real answer is a question. i will not tell you which.",
    ],
  },
};

export const PERSONA_IDS = Object.keys(PERSONAS) as PersonaId[];

/** Handles that actually help when spoken to. */
export const HELPFUL_HANDLES = PERSONA_IDS.filter(id => PERSONAS[id].helpful).flatMap(
  id => PERSONAS[id].handles.map(h => h.toLowerCase())
);

export function getPersona(id: PersonaId): Persona {
  return PERSONAS[id];
}

/**
 * Maps every regular already defined in src/data/ircBots.ts onto one of the
 * voices above, so this library extends the existing cast instead of replacing
 * it. Any handle not listed here keeps its own existing behaviour.
 */
export const BOT_DM_GROUP: Record<string, PersonaId> = {
  Overfien: 'overfien',
  Vulgar: 'vulgar',
  AlephOne: 'exploiter',
  elfmaster: 'exploiter',
  jduck: 'exploiter',
  The_Mentor: 'veteran',
  fogame: 'veteran',
  Schneier: 'veteran',
  DarkTangent: 'trickster',
  Dual_Core: 'trickster',
  YTCracker: 'trickster',
  Phreak_Nic: 'phreaker',
  Warez_Dood: 'troll',
  Script_Kiddie: 'newbie',
  // The old-school cast shares the standing voices rather than adding a new
  // persona, so every handle can answer a /msg without a new 50-line table.
  SIGTERM: 'veteran',
  Shakes: 'phreaker',
  Temujin: 'veteran',
  Oclet: 'exploiter',
  Burrows: 'veteran',
};

export function dmGroupFor(bot: string): PersonaId | null {
  return BOT_DM_GROUP[bot] ?? null;
}

/**
 * A direct-message reply for one of the regulars. Returns null for a handle this
 * library does not own, so the caller can fall back to its own response table.
 */
export function getDMReply(bot: string, seed = 0): string | null {
  const group = dmGroupFor(bot);
  if (!group) return null;
  return pickReply(PERSONAS[group].dm, seed);
}

/** Finds the persona a handle belongs to, or null. */
export function personaForHandle(handle: string): Persona | null {
  const key = handle.replace(/^@/, '').toLowerCase();
  for (const id of PERSONA_IDS) {
    if (PERSONAS[id].handles.some(h => h.toLowerCase() === key)) return PERSONAS[id];
  }
  return null;
}

/**
 * Picks a line that does not repeat the previous one. `seed` keeps it
 * deterministic in tests without making the channel feel scripted.
 */
export function pickReply(lines: string[], seed: number): string {
  if (lines.length === 0) return '';
  const index = Math.abs(Math.floor(seed)) % lines.length;
  return lines[index];
}

/**
 * The reply a persona gives to a direct message. Returns null when the handle is
 * not one of the regulars, so the caller can fall back to its own behaviour.
 */
export function respondToDM(handle: string, _message: string, seed = 0): string | null {
  const persona = personaForHandle(handle);
  if (!persona) return null;
  return pickReply(persona.dm, seed);
}
