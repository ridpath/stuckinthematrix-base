import type { IrcGroupLine } from '../groupLines';

const base = (text: string): IrcGroupLine => ({ text });
const prog = (text: string, minLevel: number, maxLevel: number): IrcGroupLine => ({ text, minLevel, maxLevel });

/**
 * Legends: 2600, Phrack, EFF, raids, old boards, the pre-web scene.
 * 100 baseline lines + 25 progression lines (five per level band).
 */
export const legendsLines: IrcGroupLine[] = [
  // Baseline 1-10
  base("Phrack 49 is still the issue I hand to anyone who asks where to start."),
  base("I keep a copy of the 2600 blue box schematic folded inside an old notebook."),
  base("Operation Sundevil taught the scene to keep paper off the premises."),
  base("The EFF was founded because somebody finally lawyered up for the hackers."),
  base("Before the web, a BBS was the whole world at 2400 baud."),
  base("Legion of Doom versus Masters of Deception was the original scene war."),
  base("A garage, an Apple II, and a modem were enough to start a legend."),
  base("Upload credits were the old status symbol on a board."),
  base("You learned more from a sysop's file section than from any class."),
  base("Every raid story got better in the retelling and worse in the court records."),

  // Baseline 11-20
  base("Phrack's letters page did the arguing for everyone."),
  base("A manifesto passed as a text file could make a handle famous overnight."),
  base("2600 meetings in mall food courts, half of us too young to drive."),
  base("The EFF put source code on the same table as the First Amendment."),
  base("Sundevil seized boards, and the scene learned to mirror everything after that."),
  base("A 1200 baud connection made every text file feel like a transmission from orbit."),
  base("Warez boards often had better documentation than the vendors did."),
  base("Area codes, not URLs, mapped the pre-web scene."),
  base("You dialed a board, waited for the carrier, and hoped the sysop liked you."),
  base("Legends were people whose handles appeared in every greetings file."),

  // Baseline 21-30
  base("A greetings section was the original address book."),
  base("The best boards had a login screen that took ten minutes to draw in ANSI."),
  base("Phrack never paid for submissions, which kept the writing honest."),
  base("2600 taught a generation that curiosity was not a crime."),
  base("No algorithms in that scene, only sysops with opinions."),
  base("A mirror was an act of defiance when the original board went dark."),
  base("The feds read the boards too, and everybody knew it."),
  base("The first lesson of the old scene: never trust a handle without history."),
  base("We passed disks hand to hand because the phone line could drop."),
  base("A legend was just someone who answered questions at two in the morning."),

  // Baseline 31-40
  base("The EFF's calendar was full of cases the average user never heard about."),
  base("Phrack's staff changed handles, but the tone stayed the same."),
  base("Borrowed hardware and absolute commitment kept the boards alive."),
  base("One sysop with a grudge could erase a whole community."),
  base("The scene archive was a shoebox of floppies and a prayer."),
  base("You could tell a board's age by the font on its login screen."),
  base("Reputation traveled ahead of you on a network that small."),
  base("A good handle was worth more than a good computer."),
  base("Ethics arguments in text files outlasted most people's jobs."),
  base("Phrack 7 had more attitude than any magazine on the rack."),

  // Baseline 41-50
  base("2600's meeting listings were the only calendar that mattered."),
  base("The EFF's early briefs read like science fiction with footnotes."),
  base("The raids made heroes out of people who were mostly just curious."),
  base("Every old board had one user who knew the entire file list by heart."),
  base("The scene learned to survive on backups, borrowed time, and aliases."),
  base("A 300 baud acoustic coupler sounded like the future clearing its throat."),
  base("The old legends never called themselves legends; the handles did the talking."),
  base("Phrack's phile series was the original long-form technical writing."),
  base("The EFF's legal defense fund was financed by people who had never met the defendant."),
  base("You could map the scene by the area codes in a greetings file."),

  // Baseline 51-60
  base("The best sysops were part librarian, part bouncer, part therapist."),
  base("A long memory and a short temper defined the scene."),
  base("A board shutdown notice was the saddest file in the archive."),
  base("Phrack 49's stack article still makes people put down their soda."),
  base("The legends never agreed on anything except that newcomers should read more."),
  base("2600 meetings were half social club, half support group."),
  base("Initials were the whole vocabulary: BBS, ANSI, DSO, TTY."),
  base("A war dialer was a phone book written by a machine."),
  base("Boards taught typing, patience, and the value of a good handle."),
  base("Nobody remembers the sysop's real name, but everybody remembers the board."),

  // Baseline 61-70
  base("The EFF stood between the scene and the subpoena more than once."),
  base("Phrack's editorial voice was a dare wrapped in a disclaimer."),
  base("Time was measured in carrier drops."),
  base("A legend was someone whose file section you trusted."),
  base("The 2600 crowd wore the raids like a badge and the paranoia like a coat."),
  base("Every greetings file was a map of who was still talking to whom."),
  base("Small boards made a ban feel like exile."),
  base("A mirror site was a promise that the archive would outlive the raid."),
  base("The first hackers learned the system by reading the manual nobody else opened."),
  base("Phrack's best issues were the ones that made vendors nervous."),

  // Baseline 71-80
  base("The scene archive was never complete; that was part of its charm."),
  base("You could hear a board's personality in its file descriptions."),
  base("Legends wrote for the archive, not for the audience."),
  base("2600's best trick was making a magazine feel like a secret handshake."),
  base("No scoreboard existed, only uploads and thank-yous."),
  base("The EFF's early staff answered mail from people the rest of the world ignored."),
  base("A raid was a lesson in backup discipline."),
  base("Boards ran through the night because nobody wanted to log off first."),
  base("Phrack taught more people to write clearly than any journalism school."),
  base("The legends kept the old texts alive by copying them forward."),

  // Baseline 81-90
  base("2600 meetings were where the weird kids found each other."),
  base("A network of area codes and trust held the scene together."),
  base("A good sysop knew when to ban and when to teach."),
  base("Memory lived in text files and other people's floppies."),
  base("Phrack's cover art was worth the download even on a slow line."),
  base("The EFF's case files read like a history of bad assumptions."),
  base("A legend never bragged about the boards they had run."),
  base("There were more legends than the scene had room for."),
  base("The 2600 tone was a password the phone company never meant to issue."),
  base("Every old board had a rule about warez that everybody pretended to follow."),

  // Baseline 91-100
  base("A generation learned to read before it posted."),
  base("Phrack's interviews were better than the news because nobody edited the attitude out."),
  base("The legends knew the difference between curiosity and vandalism."),
  base("A board's closing left the regulars trading new numbers in the parking lot."),
  base("Heroes stayed anonymous on purpose."),
  base("2600's meeting culture survived every raid and every bust."),
  base("It was a village with a modem in every basement."),
  base("Phrack's archive is a time capsule with a grudge."),
  base("The legends are the people who kept the lights on when the network was young."),
  base("It never died; it just moved to another port."),

  // Progression 1-9
  prog("Early on, the old texts are a better teacher than any legend. Have you read Phrack 49 yet?", 1, 9),
  prog("You are new enough to think handles are magic. They are just people who kept showing up.", 1, 9),
  prog("Start with the archives before you start with the exploits. The scene remembers who skipped the reading.", 1, 9),
  prog("At the start, patience matters more than talent. The carrier will drop; dial again.", 1, 9),
  prog("The first levels are about learning the room. Look at who is talking and why.", 1, 9),

  // Progression 10-19
  prog("You have enough context now to read a BBS greetings file like a family tree.", 10, 19),
  prog("By the middle of the early game, packets and pointers should look like dialects of the same language.", 10, 19),
  prog("Have you noticed how the old handles mapped a whole community without a single central server?", 10, 19),
  prog("The scene's old tools were simple, which is why the thinking had to be sharp.", 10, 19),
  prog("You are deep enough now to see that every raid story is really about backups.", 10, 19),

  // Progression 20-29
  prog("The middle levels are where legends become methods: read, test, write it down.", 20, 29),
  prog("You have met enough old ghosts to know the scene was never only about breaking things.", 20, 29),
  prog("At this range, the past stops being nostalgia and starts being a reference manual.", 20, 29),
  prog("The Phrack mindset is simple: publish the method and let the reader verify it.", 20, 29),
  prog("You are past the beginner's tour; now the archives are your peers.", 20, 29),

  // Progression 30-39
  prog("The late levels ask for the discipline the old scene took for granted.", 30, 39),
  prog("By now the old legends would tell you to stop quoting them and go read the source.", 30, 39),
  prog("The archives are still deeper than the scene; keep digging where the index ends.", 30, 39),
  prog("At this depth, reputation is a debt: every shortcut comes due.", 30, 39),
  prog("Survival came from documentation. Keep the log.", 30, 39),

  // Progression 40-45
  prog("At the endgame, the legends have nothing left to hand you that you cannot read yourself.", 40, 45),
  prog("You have become the kind of reader the old archives were written for.", 40, 45),
  prog("The last levels are about surveillance and patience. The old scene knew both.", 40, 45),
  prog("When you reach the top, remember the board that taught you to dial.", 40, 45),
  prog("The scene's final lesson is that every legend was once a beginner who kept the line open.", 40, 45),
];
