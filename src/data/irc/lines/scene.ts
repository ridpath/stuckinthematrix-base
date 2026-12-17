import type { IrcGroupLine } from '../groupLines';

const base = (text: string): IrcGroupLine => ({ text });
const prog = (text: string, minLevel: number, maxLevel: number): IrcGroupLine => ({ text, minLevel, maxLevel });

/**
 * Scene: BBS, ANSI, warez, demoscene, group drama, IRC wars.
 * 100 baseline lines + 25 progression lines (five per level band).
 */
export const sceneLines: IrcGroupLine[] = [
  // Baseline 1-10
  base("ANSI art is just block characters and attitude."),
  base("A good BBS login screen took ten minutes to draw."),
  base("A greets file was the scene's business card."),
  base("Demoscene coders made the machine sing in 64k."),
  base("IRC wars were mostly text, but the logs were lethal."),
  base("Group drama started over credit lines and never really ended."),
  base("Every warez group had a courier and every courier had a route."),
  base("File descriptions were written by people who never got paid."),
  base("A board with a good file section did not need advertising."),
  base("ANSI packs were the original design portfolio."),

  // Baseline 11-20
  base("The demoscene measured skill in bytes and seconds."),
  base("A 64k intro was a dare with a soundtrack."),
  base("Greets to everyone still running a board on a 386."),
  base("Uploads, thanks, and grudges were the economy."),
  base("IRC was where the BBS crowd went when the boards got quiet."),
  base("A channel op is just a sysop with a faster ban command."),
  base("Group drama happened in a channel nobody logged."),
  base("Warez was the noise; the scene was the signal."),
  base("A good cracktro was a signature you could not ignore."),
  base("The demo scene made graphics hardware feel inadequate."),

  // Baseline 21-30
  base("Every BBS had one user who typed in all caps and one who typed in ANSI."),
  base("A warez board without a ratio was a charity."),
  base("History was written in NFO files and flame wars."),
  base("A pack of ANSI art could start a fashion trend."),
  base("Good sysops knew how to keep the drama off the main board."),
  base("Demoscene parties were competitions with better lighting."),
  base("A 4k intro is a haiku written in machine code."),
  base("The scene never had a headquarters, only a network of basements."),
  base("A greets section could make or break a newcomer's reputation."),
  base("The IRC wars were fought with text, but the bans were real."),

  // Baseline 31-40
  base("Every group had a leader, a courier, and a person who actually wrote code."),
  base("ANSI art taught a generation about color palettes and restraint."),
  base("A welcome screen you read every time anyway said a lot about a board."),
  base("A warez release was a logistics problem before it was a technical one."),
  base("The demoscene's best trick was making limits look like choices."),
  base("Scene drama travels faster than any file."),
  base("A board's message base was a public diary with a password."),
  base("NFO files were typography lessons disguised as release notes."),
  base("A group's reputation was built on one release and lost on one miss."),
  base("Demoscene coders wrote their own tools because the tools did not exist."),

  // Baseline 41-50
  base("Old arguments are still in the logs, waiting."),
  base("A BBS door game was a community with a modem."),
  base("Every ANSI artist had a signature color and a grudge."),
  base("Releases had readmes longer than the code."),
  base("A channel split was the IRC equivalent of a board going dark."),
  base("Nostalgia ran older than most of the members."),
  base("A good courier knew every sysop's schedule."),
  base("The demoscene proved that constraints are a feature."),
  base("A warez group's biggest risk was its own mailing list."),
  base("The scene never agreed on a definition of elite."),

  // Baseline 51-60
  base("ANSI art looked best on a monitor with a slight green tint."),
  base("A BBS's file area was its library and its reputation."),
  base("Flame wars were archived and studied like scripture."),
  base("A demo's scrolltext was where the group told its own story."),
  base("A supply chain of friends moved the files."),
  base("A board with no leech policy was a board with no future."),
  base("The IRC channel was the after-hours annex of the BBS."),
  base("Every group had a rival and every rival had a greets file."),
  base("ANSI packs were collaborations nobody credited properly."),
  base("A demo party was a deadline with a bar attached."),

  // Baseline 61-70
  base("Scene releases were judged by the readme as much as the binary."),
  base("A sysop's ban message was a small work of literature."),
  base("The demo scene made the case for art in a machine."),
  base("Warehouse raids were a lesson in operational security for everyone."),
  base("BBS names were two words and a number."),
  base("A courier's route was a secret until it was not."),
  base("Memory moved from floppies to CDs."),
  base("A group's internal drama always leaked into the channel."),
  base("The demoscene's scrolltexts were the original long posts."),
  base("A BBS's message threads could outlive the board itself."),

  // Baseline 71-80
  base("Ethics were negotiated in private channels."),
  base("A good cracktro was a handshake and a warning."),
  base("IRC wars ended with a private apology, if they ended at all."),
  base("A demo's transitions were a thesis on timing."),
  base("Reciprocity and reputation were the currency."),
  base("A board's ANSI login was a promise about the community inside."),
  base("The demoscene made 64k feel like a cathedral."),
  base("A greets file could start a war with a single omission."),
  base("Arguing about who started it is the oldest tradition."),
  base("A warez group's courier list was its most valuable secret."),

  // Baseline 81-90
  base("Invisible sysops were the ones who kept the board alive."),
  base("A demo party's real competition was the hallway."),
  base("ANSI art was a language of color and punctuation."),
  base("Archives are littered with unfinished projects."),
  base("A channel ban was a social death with a timestamp."),
  base("The demoscene's best work fit on a floppy and stayed in your head."),
  base("A release's NFO was often better written than the software."),
  base("Rivalries were intense because the community was small."),
  base("A BBS's user list was a who's who of the local phone book."),
  base("The IRC crowd inherited the BBS attitude and the same grudges."),

  // Baseline 91-100
  base("A demo's soundtrack was often better than the demo."),
  base("Scene politics were a mix of merit, ego, and upload speed."),
  base("ANSI artists could draw a face in forty characters."),
  base("A board's closing notice was usually three lines and a lot of silence."),
  base("Legends were the people who kept the board running."),
  base("A warez release's biggest bug was usually the installer."),
  base("The demo scene's toolbox was written by the scene itself."),
  base("A BBS's files section was a museum with a ratio."),
  base("The scene never needed an algorithm to decide who was cool."),
  base("The channel still remembers every handle that ever logged in."),

  // Progression 1-9
  prog("Early on, read the greets and learn the names before you post.", 1, 9),
  prog("Can you draw a straight ASCII box yet? Start there.", 1, 9),
  prog("The first level of the scene is showing up and listening.", 1, 9),
  prog("At this stage, a good handle matters less than a good attitude.", 1, 9),
  prog("Have you found the local board that still answers at 2400 baud?", 1, 9),

  // Progression 10-19
  prog("You are far enough in to read a greets file like a map of alliances.", 10, 19),
  prog("By now, the BBS culture should feel like a second phone line.", 10, 19),
  prog("Have you traded a file with someone you have never met? That is the scene.", 10, 19),
  prog("The middle of the early game is where packets and ANSI meet.", 10, 19),
  prog("A good ratio is a reputation you can measure.", 10, 19),

  // Progression 20-29
  prog("At this range, scene drama is a security problem with a modem.", 20, 29),
  prog("Have you noticed that the best groups document their work?", 20, 29),
  prog("The middle levels reward the person who keeps the archive.", 20, 29),
  prog("Demoscene constraints are a preview of exploit constraints.", 20, 29),
  prog("A channel war is a race condition with feelings.", 20, 29),

  // Progression 30-39
  prog("Late-game scene politics are about who controls the archive.", 30, 39),
  prog("At this depth, a greets file is a threat model.", 30, 39),
  prog("Have you backed up the board before the raid, or after?", 30, 39),
  prog("A canary in the scene is a file that should never disappear.", 30, 39),
  prog("A group's legacy is the documentation it leaves behind.", 30, 39),

  // Progression 40-45
  prog("At the top, the scene is a memory held by people who still log in.", 40, 45),
  prog("You have enough history now to be the one who explains it.", 40, 45),
  prog("The endgame is the archive: what survives is what someone copied.", 40, 45),
  prog("What will you leave on the board when you stop dialing?", 40, 45),
  prog("When you finish, hand the keys to someone who will keep the line open.", 40, 45),
];
