/**
 * Additive IRC content for Task 5.4.
 *
 * The channel starts in its period-authentic explicit voice: swearing, drink
 * and drug anecdotes, and the kind of jokes people actually made on IRC in the
 * 1980s and 1990s. The `filtered` toggle hides the lines marked `explicit` from
 * the live chatter stream; it never touches the archived documents. Real names
 * are fictionalized characters, not claims about the people behind them.
 *
 * Nothing here writes game state.
 */

export interface ChatterLine {
  text: string;
  /** Swearing, drug references, sexual jokes or other period-explicit content. */
  explicit?: boolean;
}

export interface ExpansionConversation {
  id: string;
  participants: string[];
  topic: string;
  explicit?: boolean;
  messages: Array<{ bot: string; message: string; delay?: number }>;
}

/** Shown once in the MOTD, in the first-open warning, and every few minutes. */
export const IRC_DISCLAIMER =
  'These are fictionalized characters inspired by the period; all numbers are simulated; never dial them.';

export const IRC_CONTENT_WARNING =
  'Explicit by default: #underground keeps its period-authentic voice, including swearing, drug references and sexual jokes. Historical hacking and phone phreaking are described, all techniques are historical, all numbers are simulated, and every handle is a fictionalized character. Use the filter toggle or /filter to hide explicit chatter; the archived documents are unchanged.';

/**
 * The four channels the regulars can see but the player cannot join. `#dps`
 * is also listed in the older cast module; the client merges the rows without
 * duplicating it.
 */
export interface LockedChannel {
  name: string;
  users: number;
  topic: string;
  members: string[];
}

export const LOCKED_CHANNELS: LockedChannel[] = [
  {
    name: '#dps',
    users: 7,
    topic: "Dead People's Society - invite only.",
    members: ['Overfien', 'Vulgar', 'SIGTERM', 'Shakes', 'Temujin', 'Oclet', 'Burrows'],
  },
  {
    name: '#!adm',
    users: 7,
    topic: 'Admins only. The old network keeps its own keys.',
    members: ['elfmaster', 'Overfien', 'jduck', 'Vulgar', 'SIGTERM', 'Shakes', 'Temujin'],
  },
  {
    name: '#!w00w00',
    users: 7,
    topic: 'w00w00. No tourists, no press, no exceptions.',
    members: ['elfmaster', 'Overfien', 'jduck', 'Vulgar', 'Oclet', 'Burrows', 'Dak1ne'],
  },
  {
    name: '#!el8',
    users: 7,
    topic: 'el8. Standards, not invitations.',
    members: ['elfmaster', 'Overfien', 'jduck', 'Vulgar', 'The_Mentor', 'Phiber_Optik', 'Dark_Dante'],
  },
];

/** Channel names for a nick, case-insensitively. The player is never included. */
export function lockedChannelsFor(nick: string): string[] {
  const key = nick.trim().toLowerCase();
  if (!key) return [];
  return LOCKED_CHANNELS.filter((channel) =>
    channel.members.some((member) => member.toLowerCase() === key),
  ).map((channel) => channel.name);
}

/**
 * New channel chatter. Every line is deliberately handle-agnostic: the client
 * attributes it to whichever regular is speaking at that moment. Explicit
 * lines are hidden by the player-facing filter.
 */
export const CHATTER_EXPANSION: ChatterLine[] = [
  // Phone network and phreaking.
  { text: '2600 hertz is not a trick; it is a conversation the switch was never supposed to have.' },
  { text: 'The COCOT ate my dime and the handset still owes me a dial tone.' },
  { text: 'A blue box is just an oscillator with better manners.' },
  { text: 'ESS never forgot a call; it only forgot who was listening.' },
  { text: 'The tandems talk to each other in tones and nobody audits the gossip.' },
  { text: 'If you can hear the supervision tone, you are already past the front door.' },
  { text: 'A payphone on a dead street is the only honest terminal left.' },
  { text: 'The rate table is a map of what the phone company thinks you are worth.' },
  { text: 'Loop the line long enough and the switch starts telling the truth.' },
  { text: 'Red box, blue box, green box: the colour is the promise and the tone is the argument.' },
  { text: 'The operator is a program now, but the program still gets lonely at night.' },
  { text: 'ANAC answers with a number that does not exist anymore.' },
  { text: 'The 800 service bureau knows your area code before you finish dialing.' },
  { text: 'Every PBX has a night mode and every night mode has a hole in it.' },
  { text: 'The trunk is a river; the switch is a dam with a sense of humour.' },
  { text: 'Supervision is the sound of the network deciding whether you are real.' },
  { text: 'A lineman\'s handset is the only key that never needs a password.' },
  { text: 'Crossbar switches remember every call in the sound of their relays.' },
  { text: 'The 2600 meeting is not a crime scene, it is a reading group with a dial tone.' },
  { text: 'The phone company\'s internal memos used to be the best zine in America.' },
  { text: 'Divert a call once and you learn more about trust than any audit can teach.' },
  { text: 'The billing computer is a bored god with a tape drive.' },
  { text: 'Dial-around codes are a taxonomy of small rebellions.' },
  { text: 'The demodulator is patient. The modem is not.' },
  { text: 'X.25 is what happens when the phone company builds a mailbox with a toll booth.' },
  { text: 'A NUA is an address for a machine that never wanted a street address.' },
  { text: 'A PAD prompt is a polite word for a door.' },
  { text: 'The packet switch bills by the call, not by the question.' },
  { text: 'The Telenet directory is a guest list for a party nobody admits hosting.' },
  { text: 'The old network is not dead. It is waiting on a busy signal.' },

  // BBS and scene.
  { text: 'A BBS is a house with one phone line and a sysop with a temper.' },
  { text: 'Ratio is the oldest currency in the scene.' },
  { text: 'Upload something real or do not ask for a download key.' },
  { text: 'The file section is a library that closes when the sysop\'s mom needs the phone.' },
  { text: 'ANSI art ages better than most of the people who drew it.' },
  { text: 'The sysop reads every message; the sysop also claims not to.' },
  { text: 'Door games are the only part of the board that never sleeps.' },
  { text: 'A handle is a promise you make to strangers you will never meet.' },
  { text: 'The message base is not a forum. It is a slow letter to nobody in particular.' },
  { text: 'Twenty minutes of night rate and a 2400 baud handshake is a whole evening.' },
  { text: 'The fastest board in town is the one nobody advertises.' },
  { text: 'Leaving a board is easy. Leaving the scene is not.' },
  { text: 'Every BBS has a lamer lobby and every lamer lobby has a future sysop.' },
  { text: 'The warez section is mostly text files arguing about other text files.' },
  { text: 'A good sysop knows when to answer and when to let the carrier drop.' },
  { text: 'The board that bans you is the board you remember.' },
  { text: 'G-files are just proofs of friendship with a checksum.' },
  { text: 'The local board is the last place where a rumour takes three days to travel.' },
  { text: 'Nobody ever downloaded just one Phrack.' },
  { text: 'The monthly quota exists because somebody else already abused it.' },
  { text: 'A private board is a room where the lights are on and the door is locked.' },
  { text: 'The busiest node is the one with the oldest hardware and the newest files.' },
  { text: 'Call waiting ruined more downloads than the FBI ever did.' },
  { text: 'The sysop\'s pet user is always the one with the worst uploads.' },
  { text: 'A board\'s tagline is its handshake.' },
  { text: 'The best message board was always the one with the fewest messages.' },
  { text: 'Session time is a social contract enforced by a busy tone.' },
  { text: 'If the board answers on the first ring, be suspicious.' },
  { text: 'The board\'s clock is wrong and that is how you know it is loved.' },
  { text: 'The last callers list is the scene\'s only newspaper.' },

  // Exploit development and research.
  { text: 'The return address is a suggestion until the stack disagrees.' },
  { text: 'Print the layout before you print the value.' },
  { text: 'A crash is a question. Read it before you answer.' },
  { text: 'If your exploit only works on your machine, it is a demo.' },
  { text: 'Reliability is a feature; elegance is a rumour.' },
  { text: 'The kernel does not care how clever your payload is.' },
  { text: 'Every mitigation is a new vocabulary for the same bug.' },
  { text: 'Canaries are loud only if you trip them.' },
  { text: 'The heap is a neighbourhood, not a stack of boxes.' },
  { text: 'Use after free is just a forwarding address that nobody updated.' },
  { text: 'The debugger is honest. The compiler is optimistic.' },
  { text: 'A NOP sled is a landing strip, not a plan.' },
  { text: 'Bad characters are a constraint, not a personality.' },
  { text: 'The gadget you need is always in a library nobody uses.' },
  { text: 'ROP is programming with the code that was already invited.' },
  { text: 'Format strings leak the stack and your assumptions at the same time.' },
  { text: 'If the offset is guessed, the exploit is fiction.' },
  { text: 'Fuzzing finds the crash; the human decides what it means.' },
  { text: 'A bounds check is a door with a sign that says no.' },
  { text: 'The stack grows down and the ego grows sideways.' },
  { text: 'Read the disassembly before you argue with it.' },
  { text: 'The best bug is the one the vendor calls a feature.' },
  { text: 'A patch is a promise; a regression is a reminder.' },
  { text: 'The compiler rearranged your code and did not tell you.' },
  { text: 'Integer overflow is arithmetic with a forged passport.' },
  { text: 'Every file format is a parser waiting for a bad day.' },
  { text: 'Shellcode is just data that got a promotion.' },
  { text: 'The target\'s error message is the most useful documentation.' },
  { text: 'If the check happens after the copy, the check is decoration.' },
  { text: 'The exploit works because somebody trusted a length field.' },

  // Zines and the archive.
  { text: 'Phrack is not a magazine; it is a correspondence course with a staple in it.' },
  { text: 'The archive does not care whether you agree, only whether you read.' },
  { text: 'A citation is a promise that somebody else can check the work.' },
  { text: 'The margin notes are where the real review happens.' },
  { text: 'Issue one is a manifesto; issue twelve is a bibliography.' },
  { text: 'Every zine has one article that aged like milk and one that aged like a weapon.' },
  { text: 'The best issue is always the one you cannot find.' },
  { text: 'Text files survive because they refuse to be fashionable.' },
  { text: 'Read the source, then read the rebuttal, then decide.' },
  { text: 'An unread document is a locked room with the key taped to the door.' },
  { text: 'The Archivist cites the line, not the mood.' },
  { text: 'The archive keeps the receipts the scene tried to forget.' },
  { text: 'A zine is a conversation that outlived its authors.' },
  { text: 'If the article has no errata, it was not read closely enough.' },
  { text: 'The copy in the archive is the copy that mattered.' },
  { text: 'Footnotes are the only honest part of a hacker essay.' },
  { text: 'The cover art was better in the photocopy.' },
  { text: 'The table of contents is a promise; the article is a negotiation.' },
  { text: 'Somebody typed that entire issue twice to fix one typo.' },
  { text: 'The archive does not editorialize. The reader does.' },
  { text: 'A dead link is a citation with no forwarding address.' },
  { text: 'Preservation is a political act disguised as filing.' },
  { text: 'The best research is the part that makes you check the next document.' },
  { text: 'The issue number is not a ranking.' },
  { text: 'Keep the originals. The cleaned-up copy is somebody else\'s interpretation.' },

  // Cons, parties and the after-hours.
  { text: 'The hotel bar is the real hallway track.' },
  { text: 'Somebody brought a tone generator to the party and the room got quiet.' },
  { text: 'The badge says speaker; the liver says otherwise.', explicit: true },
  { text: 'Last year the con ended in a parking garage argument about packet switching.' },
  { text: 'The afterparty is where the exploits get names.' },
  { text: 'I woke up with a hangover and a new shell account.', explicit: true },
  { text: 'The con suite ran out of coffee before the talks started.' },
  { text: 'Somebody spiked the punch and the crypto panel got interesting.', explicit: true },
  { text: 'The lockpick village is the only place where a broken lock is good news.' },
  { text: 'Room parties are just BBS message bases with worse lighting.' },
  { text: 'The badge lanyard is a badge of honour and a choking hazard.' },
  { text: 'I lost a bet and had to buy the whole con suite a round.', explicit: true },
  { text: 'The smoke alarm in the con suite is a harsh critic.', explicit: true },
  { text: 'The best talk happens in the elevator and the second best happens over a bottle of whiskey.', explicit: true },
  { text: 'Somebody is always running a wardriving contest from the balcony.' },
  { text: 'The con T-shirt is the only souvenir that survives the weekend.' },
  { text: 'The bar tab is a denial of service attack on my wallet.' },
  { text: 'We got thrown out for soldering in the lobby.' },
  { text: 'The party floor smells like Jolt Cola, weed and bad decisions.', explicit: true },
  { text: 'A stranger handed me a floppy at 3 a.m. and it was the best thing I read all year.' },
  { text: 'The speakers lounge is a rumour with a coffee urn.' },
  { text: 'Somebody brought a modem and the phone line became the main event.' },
  { text: 'The after-hours argument about BSD versus System V is still going.' },
  { text: 'The hangover panel had better attendance than the keynote.', explicit: true },
  { text: 'The last party is the one everybody claims not to remember.', explicit: true },

  // Sysadmins, corporations and the Agents.
  { text: 'The sysadmin\'s first rule is that the logs are always right.' },
  { text: 'A firewall is a policy with a fan.' },
  { text: 'The agent on your line is not a person; it is an approval queue with a voice.' },
  { text: 'The audit trail is the network memory and it never forgives.' },
  { text: 'The corporate host wants a name, a badge and a reason.' },
  { text: 'Government machines answer slowly because they are deciding what to admit.' },
  { text: 'The trace is not a wall; it is a meter running.' },
  { text: 'A honeypot is a room that smells like the room you were looking for.' },
  { text: 'The IDS is patient. The analyst behind it is not.' },
  { text: 'The badge reader logs the door, not the reason.' },
  { text: 'Every restricted file has a copy in a place with worse locks.' },
  { text: 'The man in the suit does not knock. He waits in the queue.' },
  { text: 'The network\'s owners count packets the way landlords count rent.' },
  { text: 'The quietest host is the one with the best lawyer.' },
  { text: 'A compliance meter is a leash with a progress bar.' },
  { text: 'The agent\'s smile is a checksum that never matches.' },
  { text: 'The public terminal is watched. The private one is watched better.' },
  { text: 'The audit is not looking for guilt. It is looking for patterns.' },
  { text: 'A corporate NUA is a guest pass with an expiration date.' },
  { text: 'The watchdog does not sleep; it only changes shifts.' },
  { text: 'Every government system has a menu and every menu has a warning.' },
  { text: 'The sysop ban list is a history of people who asked twice.' },
  { text: 'The firewall log is the only diary that does not lie.' },
  { text: 'The agent\'s favourite word is anomaly because it means the paperwork is already written.' },
  { text: 'The trace ends when the person reading it gets bored.' },

  // IRC culture and the channel itself.
  { text: 'The channel is not the hint system. It is the room where the hint gets argued about.' },
  { text: 'Do not paste the whole log. Nobody reads the whole log.' },
  { text: 'The topic is not a contract; it is a mood.' },
  { text: 'Ask a question with one unknown in it or do not ask.' },
  { text: 'The ops are volunteers with a bad attitude and a good memory.' },
  { text: 'A /who list is a census of people pretending to work.' },
  { text: 'The lurkers are the only honest audience.' },
  { text: 'If you are going to idle, idle with purpose.' },
  { text: 'Flooding the channel is a confession that you have nothing to say.' },
  { text: 'The channel remembers the handle, not the apology.' },
  { text: 'A private message is a public message with better manners.' },
  { text: 'The kick is not the punishment; being ignored is.' },
  { text: 'The best help in here sounds like a question.' },
  { text: 'Do not ask for the answer until you can describe the problem.' },
  { text: 'The channel is old enough to remember when the topic was funny.' },
  { text: 'A good handle is short, strange and never your real name.' },
  { text: 'The ops do not sleep. They just stop responding.' },
  { text: 'The channel\'s memory is longer than its patience.' },
  { text: 'Every regular was once the new handle asking a bad question.' },
  { text: 'The topic change is the loudest thing an op can do.' },
  { text: 'The channel is a pub with a packet filter.' },
  { text: 'If nobody answers, check whether you asked in the right channel.' },
  { text: 'The ignore list is the only honest autobiography in here.' },
  { text: 'The channel is not a family. It is a habit with nicknames.' },
  { text: 'Half the channel is drunk and the other half is pretending not to be.', explicit: true },

  // Hardware and the physical layer.
  { text: 'The 1200 baud modem is a metronome for the impatient.' },
  { text: 'A soldering iron is a debugger for the physical layer.' },
  { text: 'The SCSI chain is a lesson in humility with terminators.' },
  { text: 'The serial port does not care about your feelings.' },
  { text: 'A null modem cable is a friendship with the handshake removed.' },
  { text: 'The tape drive makes a sound that means your data is either safe or gone.' },
  { text: 'The CRT\'s whine is the only honest health monitor in the room.' },
  { text: 'A 286 is not slow; it is deliberate.' },
  { text: 'The jumper block is a configuration file you set with your fingers.' },
  { text: 'The power supply fan is the first thing to fail and the last thing you check.' },
  { text: 'The floppy\'s click is a heartbeat with a write-protect tab.' },
  { text: 'The sound card IRQ conflict is a civil war inside one machine.' },
  { text: 'The keyboard\'s spring is the only part that improves with age.' },
  { text: 'The bus speed is a rumour agreed upon by the motherboard.' },
  { text: 'The BIOS battery dies and the machine forgets what year it is.' },
  { text: 'The parallel port is a wide road to a narrow destination.' },
  { text: 'The modem\'s speaker is a privacy leak with a volume knob.' },
  { text: 'A dead pixel is a reminder that the display is not the image.' },
  { text: 'The tower case is a bad idea held together by screws.' },
  { text: 'The hardware is honest. The software is the liar.' },
];

/**
 * New bot-to-bot conversations. They are additive: `ircBots.ts` keeps its own
 * conversation table, and the client draws from both. Each conversation is a
 * complete exchange, with delays so the channel reads like people typing.
 */
export const BOT_CONVERSATIONS: ExpansionConversation[] = [
  {
    id: 'zines-vs-pastes',
    participants: ['jduck', 'elfmaster', 'Vulgar'],
    topic: 'whether zines still matter',
    messages: [
      { bot: 'jduck', message: 'A zine is a text file with delusions of grandeur.' },
      { bot: 'elfmaster', message: '@jduck A text file that somebody edited. You should try the second part sometime.', delay: 2200 },
      { bot: 'Vulgar', message: 'Zines are how the scene remembers what it learned. Pastes are how it forgets.', delay: 2600 },
      { bot: 'jduck', message: 'Fine. I will read the next one before I insult it.', delay: 2400 },
      { bot: 'elfmaster', message: 'That is all we ask. The archive can survive one more reader.', delay: 1800 },
    ],
  },
  {
    id: 'voice-reason',
    participants: ['Overfien', 'Vulgar', 'jduck'],
    topic: 'why jduck got his voice back',
    messages: [
      { bot: 'Overfien', message: 'He was vouched for. That is the whole reason.' },
      { bot: 'Vulgar', message: 'Being vouched for is not the same as being right.', delay: 2000 },
      { bot: 'jduck', message: 'I will take either one. The channel is better with me talking.', delay: 2400 },
      { bot: 'Overfien', message: 'It is certainly louder.', delay: 1600 },
    ],
  },
  {
    id: 'four-ops',
    participants: ['Overfien', 'Vulgar', 'elfmaster'],
    topic: 'four operators in one channel',
    messages: [
      { bot: 'Vulgar', message: 'Four ops. We are one bad Tuesday from a coup.' },
      { bot: 'Overfien', message: 'We are one good Tuesday from a functioning channel.', delay: 2200 },
      { bot: 'elfmaster', message: 'I only wanted the prefix so people stop explaining ELF to me.', delay: 2600 },
      { bot: 'Vulgar', message: 'They will explain it anyway. The prefix just changes the volume.', delay: 2000 },
    ],
  },
  {
    id: 'backbone-cold',
    participants: ['jduck', 'elfmaster', 'Vulgar'],
    topic: 'the line that went cold',
    messages: [
      { bot: 'jduck', message: 'The line went cold right after the probe. That is not a coincidence.' },
      { bot: 'elfmaster', message: 'Or it is a coincidence and we are all jumpy.', delay: 2300 },
      { bot: 'Vulgar', message: 'Quiet is never just quiet on this backbone.', delay: 2100 },
      { bot: 'jduck', message: 'Then we help, or we get out of the way. Pick one.', delay: 2400 },
    ],
  },
  {
    id: 'old-telco',
    participants: ['Phiber_Optik', 'Captain_Crunch', 'SIGTERM'],
    topic: 'what the phone company knew',
    explicit: true,
    messages: [
      { bot: 'Captain_Crunch', message: 'The phone company knew more about us than the credit bureaus ever did.' },
      { bot: 'Phiber_Optik', message: 'And they wrote it down in a format nobody could read without a manual.', delay: 2400 },
      { bot: 'SIGTERM', message: 'Manuals are just documentation with a hangover.', delay: 2000 },
      { bot: 'Captain_Crunch', message: 'The manuals are the only place the switch admits what it can do.', delay: 2600 },
    ],
  },
  {
    id: 'archive-index',
    participants: ['Temujin', 'Oclet', 'Burrows'],
    topic: 'indexing a zine collection',
    messages: [
      { bot: 'Temujin', message: 'I indexed the first ten issues by hand. The rest are a shoebox.' },
      { bot: 'Oclet', message: 'A shoebox is still an archive. It is just a hostile one.', delay: 2200 },
      { bot: 'Burrows', message: 'Put the issue number in the filename and future you will be grateful.', delay: 2400 },
      { bot: 'Temujin', message: 'Future me is the reason I have a shoebox in the first place.', delay: 2000 },
    ],
  },
  {
    id: 'rop-vs-jit',
    participants: ['jduck', 'elfmaster', 'hdmoore'],
    topic: 'ROP versus JIT spraying',
    messages: [
      { bot: 'jduck', message: 'ROP is reliable until the binary changes. Then it is archaeology.' },
      { bot: 'elfmaster', message: 'Everything is archaeology once the compiler updates.', delay: 2200 },
      { bot: 'hdmoore', message: 'A module that works once is a proof of concept. A module that works twice is a tool.', delay: 2600 },
      { bot: 'jduck', message: 'Then we write the tool and stop calling it research.', delay: 2300 },
    ],
  },
  {
    id: 'con-plans',
    participants: ['Shakes', 'Burrows', 'Dark_Dante'],
    topic: 'the next con',
    messages: [
      { bot: 'Shakes', message: 'Who is driving to the con this year? I have a trunk full of modems.' },
      { bot: 'Burrows', message: 'I have a trunk full of zines. Between us we can furnish a small BBS.', delay: 2400 },
      { bot: 'Dark_Dante', message: 'Bring the modems. The hotel phones are the real networking track.', delay: 2600 },
      { bot: 'Shakes', message: 'I will bring a tone generator too. For the panel, obviously.', delay: 2000 },
    ],
  },
  {
    id: 'modem-speed',
    participants: ['Captain_Crunch', 'Antiheart', 'loophole'],
    topic: 'modem speeds',
    messages: [
      { bot: 'Captain_Crunch', message: 'Anything under 2400 baud is a rumour with a carrier tone.' },
      { bot: 'Antiheart', message: 'A 300 baud connection teaches you which words matter.', delay: 2200 },
      { bot: 'loophole', message: 'It also teaches you to type the command before you finish thinking.', delay: 2400 },
      { bot: 'Captain_Crunch', message: 'That is not a bug. That is the curriculum.', delay: 1800 },
    ],
  },
  {
    id: 'phrack-deadline',
    participants: ['zyk-', 'fogame', 'The_Mentor'],
    topic: 'the deadline for the next issue',
    messages: [
      { bot: 'zyk-', message: 'The article is late because the code is not finished.' },
      { bot: 'fogame', message: 'The article is late because the code works and you do not trust it.', delay: 2400 },
      { bot: 'The_Mentor', message: 'Publish the part you can defend. Leave the rest in the margin.', delay: 2600 },
      { bot: 'zyk-', message: 'The margin is getting longer than the article.', delay: 2000 },
    ],
  },
  {
    id: 'agent-watching',
    participants: ['Overfien', 'Vulgar', 'SIGTERM'],
    topic: 'the agents on the backbone',
    messages: [
      { bot: 'Overfien', message: 'The agents are not reading the channel. They are reading the traffic around it.' },
      { bot: 'Vulgar', message: 'Which is worse. Traffic does not get to explain itself.', delay: 2400 },
      { bot: 'SIGTERM', message: 'Then type less and mean more.', delay: 2000 },
      { bot: 'Overfien', message: 'A channel that means more is a channel worth keeping.', delay: 2400 },
    ],
  },
  {
    id: 'sysop-rules',
    participants: ['Burrows', 'SIGTERM', 'Oclet'],
    topic: 'board rules',
    messages: [
      { bot: 'Burrows', message: 'Rule one: the sysop is always right. Rule two: see rule one.' },
      { bot: 'SIGTERM', message: 'Rule three: the sysop remembers who argued about rule one.', delay: 2200 },
      { bot: 'Oclet', message: 'Rule four: if you have to cite the rules, you already lost the argument.', delay: 2400 },
      { bot: 'Burrows', message: 'The best boards have one rule and a working carrier.', delay: 2000 },
    ],
  },
  {
    id: 'hardware-graveyard',
    participants: ['loophole', 'Antiheart', 'elfmaster'],
    topic: 'dead hardware',
    messages: [
      { bot: 'loophole', message: 'I have a closet of machines that boot only when the room is cold.' },
      { bot: 'Antiheart', message: 'That is not broken. That is a thermal contract.', delay: 2300 },
      { bot: 'elfmaster', message: 'A machine that boots is a machine. The rest is inventory.', delay: 2400 },
      { bot: 'loophole', message: 'The inventory is where the good documented bugs live.', delay: 2100 },
    ],
  },
  {
    id: 'next-generation',
    participants: ['jduck', 'elfmaster', 'Temujin'],
    topic: 'who inherits the scene',
    messages: [
      { bot: 'Temujin', message: 'The scene does not get inherited. It gets reimplemented.', },
      { bot: 'jduck', message: 'Then the new kids can reimplement something that works.', delay: 2200 },
      { bot: 'elfmaster', message: 'They will. They will just call it something else and charge for it.', delay: 2400 },
      { bot: 'Temujin', message: 'That is how you know it is still alive.', delay: 2000 },
    ],
  },
  {
    id: 'party-memory',
    participants: ['Dark_Dante', 'Shakes', 'Burrows'],
    topic: 'the party nobody remembers',
    explicit: true,
    messages: [
      { bot: 'Dark_Dante', message: 'The afterparty was a blur of Jolt Cola and bad karaoke.' },
      { bot: 'Shakes', message: 'I woke up with a hangover and someone else\'s badge.', delay: 2400 },
      { bot: 'Burrows', message: 'That was my badge. You owe me a breakfast and an apology.', delay: 2600 },
      { bot: 'Dark_Dante', message: 'Put it on the con tab. The con tab is a group hallucination.', delay: 2200 },
    ],
  },
  {
    id: 'archive-citation',
    participants: ['The_Mentor', 'Temujin', 'Oclet'],
    topic: 'how to cite a zine',
    messages: [
      { bot: 'The_Mentor', message: 'Cite the issue, the page and the assumption the author was making.' },
      { bot: 'Temujin', message: 'The assumption is usually in the first paragraph and never in the index.', delay: 2400 },
      { bot: 'Oclet', message: 'Then the index is a map of what the editor wanted you to find.', delay: 2600 },
      { bot: 'The_Mentor', message: 'Read the margins. That is where the argument actually happened.', delay: 2200 },
    ],
  },
];

function normaliseSeed(seed: number, length: number): number {
  const value = Number.isFinite(seed) ? Math.abs(Math.floor(seed)) : 0;
  return value % length;
}

/** A random-ish but seed-stable line; the filter removes explicit entries. */
export function chatterLineFor(seed: number, filtered: boolean): ChatterLine | null {
  const pool = filtered
    ? CHATTER_EXPANSION.filter((line) => line.explicit !== true)
    : CHATTER_EXPANSION;
  if (pool.length === 0) return null;
  return pool[normaliseSeed(seed, pool.length)];
}

/** A seed-stable conversation; the filter skips explicit exchanges. */
export function conversationFor(seed: number, filtered: boolean): ExpansionConversation | null {
  const pool = filtered
    ? BOT_CONVERSATIONS.filter((conversation) => conversation.explicit !== true)
    : BOT_CONVERSATIONS;
  if (pool.length === 0) return null;
  return pool[normaliseSeed(seed, pool.length)];
}
