import type { IrcGroupLine } from '../groupLines';

const base = (text: string): IrcGroupLine => ({ text });
const prog = (text: string, minLevel: number, maxLevel: number): IrcGroupLine => ({ text, minLevel, maxLevel });

/**
 * Phreaks: tones, boxes, COCOTs, ESS, switches, loops, payphones, X.25.
 * 100 baseline lines + 25 progression lines (five per level band).
 */
export const phreaksLines: IrcGroupLine[] = [
  // Baseline 1-10
  base("2600 Hz and the switch thinks you hung up."),
  base("A red box on a payphone was a conversation with Ma Bell."),
  base("COCOTs were the wild west of hotel lobbies."),
  base("ESS taught me that a switch has moods."),
  base("Loops were a rumor until you found one."),
  base("X.25 was the serious network; the rest was a hobby."),
  base("A blue box does not make you a phreak; listening does."),
  base("Payphone firmware was written by people who never expected a teenager."),
  base("The tone is the protocol's handshake with the physical world."),
  base("Every COCOT had a different way of saying no."),

  // Baseline 11-20
  base("Busy signals are the network being honest."),
  base("Loops are places where the phone system forgets to hang up."),
  base("The switches were built for reliability, not for curiosity."),
  base("Tandem switches route calls and rumors alike."),
  base("A payphone's dial tone is the sound of a small economy."),
  base("Blue boxing was an argument with the billing system."),
  base("A red box works until the coin validator gets smarter."),
  base("ESS stood for Electronic Switching System and for a whole education."),
  base("The phone company's manuals were better than any textbook."),
  base("A tone generator is a musical instrument with a legal record."),

  // Baseline 21-30
  base("COCOTs were the last great unsolved problem in coin-op."),
  base("Every phreak had a favorite payphone and a route to reach it."),
  base("The trunk lines carried more than voice; they carried folklore."),
  base("You could talk to yourself on a loop and charge nobody."),
  base("X.25 packets moved slower and meant more."),
  base("The blue box's secret was not the tones but the timing."),
  base("A switch is a machine that remembers every call and forgets every caller."),
  base("The payphone network was a map of places people needed to be."),
  base("Every hotel lobby had a COCOT with a different personality."),
  base("2600 magazine took its name from the tone, not the other way around."),

  // Baseline 31-40
  base("In-band signaling was a trust the network later revoked."),
  base("A phreak learned the difference between a tone and a tune."),
  base("The best blue box was the one that looked like a calculator."),
  base("Red boxes, blue boxes, and black boxes: a taxonomy of curiosity."),
  base("The switch's billing logic was a puzzle with a phone bill attached."),
  base("A payphone receiver was the first interface most of us hacked."),
  base("Long distance was a wall, and tones were the mortar."),
  base("ESS maintenance ports were the stuff of legend."),
  base("Loops are not hacks; they are the system being polite."),
  base("The phone network was the first network that answered back."),

  // Baseline 41-50
  base("Every COCOT had a manual somewhere, and every manual had a gap."),
  base("The switch does not care who you are; it cares what you send."),
  base("A tone that opens a door is also a tone that closes a case."),
  base("The payphone was a public terminal with a coin slot."),
  base("Trunk routing is an education in hierarchy."),
  base("Blue box schematics passed through the scene like sheet music."),
  base("The best phreaks knew when to hang up."),
  base("A COCOT in a bus station taught more about systems than a classroom."),
  base("The network's trust model was built in an era of locked doors."),
  base("X.25 was a network for adults; IRC was where the kids hung out."),

  // Baseline 51-60
  base("A tone dialer is a reminder that every protocol starts as sound."),
  base("The phone company's security was a policy, not a circuit."),
  base("The right loop was a library with no closing time."),
  base("ESS logs were the original surveillance database."),
  base("The payphone's coin mechanism was a state machine with a grudge."),
  base("The blue box was a statement about who owned the wires."),
  base("Every phreak learned the area code map before the train map."),
  base("A red box's click was the sound of a small negotiation."),
  base("The tandem switch was a router before routers were cool."),
  base("In-band signaling meant the network listened to its own commands."),

  // Baseline 61-70
  base("COCOTs got hardened because the scene got curious."),
  base("A payphone with a dial tone is a promise of a conversation."),
  base("The long-distance bill was a measure of curiosity."),
  base("X.25 had flow control and a sense of decorum."),
  base("Every loop is a detour the network did not plan."),
  base("The switch's memory was measured in call records and suspicion."),
  base("Blue boxing ended when the signaling moved out of band."),
  base("Every phreak had a story about the one payphone that fought back."),
  base("The phreak's toolkit was a tone generator and a map."),
  base("COCOT firmware updates were a race between vendors and teenagers."),

  // Baseline 71-80
  base("The sound of a modem was the sound of two networks agreeing."),
  base("A trunk is a hallway; a loop is a door left open."),
  base("Switches were computers that happened to carry voices."),
  base("A payphone in a rainstorm is a lesson in reliability."),
  base("Blue boxes were built from Radio Shack parts and nerve."),
  base("The switch logs everything except why."),
  base("Packet switching felt like a gentleman's club on X.25."),
  base("A tone is a command only if the switch agrees."),
  base("The best phreak was the one who could explain the bill."),
  base("COCOTs were a reminder that physical access is a policy problem."),

  // Baseline 81-90
  base("A loop in a switch was a secret handshake with the network."),
  base("The phone company's engineers knew the holes and documented them politely."),
  base("Blue boxing was a technical argument with a billing department."),
  base("Every payphone had a story, and most of them involved a quarter."),
  base("The network's tone plan was a map of its trust."),
  base("ESS was a computer with a switchboard personality."),
  base("A phreak learned to hear the difference between a ring and a route."),
  base("The best COCOT hack was finding the manual in the hotel drawer."),
  base("Long distance was expensive, which made the tones valuable."),
  base("The switch's hierarchy is a lesson in where power lives."),

  // Baseline 91-100
  base("A blue box in a backpack was a library card to the network."),
  base("The payphone network was a public utility and a private puzzle."),
  base("Formal, small packets made X.25 deeply satisfying."),
  base("The tone that started it all is still 2600 hertz."),
  base("A red box made the coin slot part of the conversation."),
  base("The phone company changed the network and the scene changed with it."),
  base("The routing table takes a nap inside a loop."),
  base("The phreak scene faded when the signaling went digital and the fun went underground."),
  base("Every switch has a maintenance mode and a sense of humor."),
  base("The phone line was the first wire we ever truly listened to."),

  // Progression 1-9
  prog("Early on, learn the tones before you learn the boxes.", 1, 9),
  prog("Can you hear the difference between a dial tone and a busy signal?", 1, 9),
  prog("Start with the payphone on the corner and a notebook.", 1, 9),
  prog("At this stage, curiosity is the tool; the tone generator is optional.", 1, 9),
  prog("The first lesson is that the network answers in sound.", 1, 9),

  // Progression 10-19
  prog("You are far enough to know that in-band signaling was a trust, not a bug.", 10, 19),
  prog("By now, a loop should look like a routing question, not a trick.", 10, 19),
  prog("Have you mapped the switches in your own area code yet?", 10, 19),
  prog("The middle of the early game is where packets and tones start to rhyme.", 10, 19),
  prog("X.25 was formal, but the phone network was always a conversation.", 10, 19),

  // Progression 20-29
  prog("At this range, blue boxing is a history lesson with a timing diagram.", 20, 29),
  prog("Anti-fraud systems and anti-debugging have the same personality.", 20, 29),
  prog("Have you noticed that the switch trusts what it hears?", 20, 29),
  prog("The middle levels reward the phreak who reads the manual first.", 20, 29),
  prog("A COCOT is a state machine. What state are you trying to reach?", 20, 29),

  // Progression 30-39
  prog("Late-game phreaking is mostly about what the network no longer does.", 30, 39),
  prog("At this depth, the trunk map is a map of power.", 30, 39),
  prog("Have you compared an old ESS log to a billing record?", 30, 39),
  prog("The canary and the call record are both tripwires.", 30, 39),
  prog("A loop in the late game is a lesson in persistence.", 30, 39),

  // Progression 40-45
  prog("At the top, the network is a machine for remembering and a machine for forgetting.", 40, 45),
  prog("You know enough now to hear the policy behind the dial tone.", 40, 45),
  prog("The endgame is surveillance: every call record is a confession the network wrote for you.", 40, 45),
  prog("What does the switch know about you that you did not tell it?", 40, 45),
  prog("When you finish, hang up cleanly and leave the line as you found it.", 40, 45),
];
