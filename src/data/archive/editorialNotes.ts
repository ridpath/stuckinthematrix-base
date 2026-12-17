/**
 * Editorial notes shown above an archive document.
 *
 * These are original, in-game notes — not text from the scanned files. They
 * explain what the reader is looking at, where the scan came from, and any
 * content the player should treat as a historical artifact. Keys are document
 * ids from `ARCHIVE_MANIFEST`; a collection key (PHRACK, LOD, PRIVATELINE,
 * TEXTFILE) is the fallback for documents without a per-issue note yet.
 *
 * Task 6.3: every Phrack issue carries its own note. The note text cites a
 * section or author that actually appears in the scanned issue and never
 * repeats a mission-contract winning value.
 */

import { ARCHIVE_MANIFEST } from './manifest';

export interface EditorialNote {
  title: string;
  note: string;
  source: string;
  caution?: string;
}

interface IssueEditorialSeed {
  title: string;
  note: string;
  caution: string;
}

const WEAPONS_CAUTION =
  'Includes period instructions for weapons or explosives. Preserved as history; do not build or use them.';
const FRAUD_CAUTION =
  'Includes period fraud and carding material. Preserved as evidence of the era, not as a guide.';
const PHONE_CAUTION =
  'Includes period phone-system abuse material. Preserved as history; do not dial or reproduce it.';
const INTRUSION_CAUTION =
  'Includes period intrusion techniques for historic systems. Kept for research history; do not run them.';
const EXPLOIT_CAUTION =
  'Includes exploit code for historic systems. Kept for research history; do not run it against live systems.';
const LANGUAGE_CAUTION =
  'Contains period offensive language and scene claims, preserved unchanged and labelled here.';
const DEVICE_CAUTION =
  'Includes period device-building instructions. Preserved as history; do not build or use them.';
const DEVICE_LANGUAGE_CAUTION =
  'Includes period device-building instructions and offensive language. Preserved as history; do not build or repeat them.';
const LEGAL_CAUTION =
  'Includes period legal and law-enforcement material. Preserved as history, not as legal advice.';
const PHONE_LANGUAGE_CAUTION =
  'Includes period phone-system abuse material and offensive language. Preserved as history; do not dial or reproduce it.';

const DRUG_FRAUD_CAUTION =
  'Includes period fraud, forged-identification and drug-synthesis material. Preserved as history; do not reproduce or act on any of it.';
const PHONE_FRAUD_CAUTION =
  'Includes period phone-system abuse, fraud and theft material. Preserved as history; do not dial, reproduce or act on it.';
const FRAUD_PHONE_CAUTION =
  'Includes period carding/fraud, intrusion and phone-system material. Preserved as history; do not act on it.';
const DRUG_FRAUD_LANGUAGE_CAUTION =
  'Includes period fraud, forged-identification and drug-synthesis material, plus offensive language. Preserved as history; do not reproduce or act on any of it.';
const PHONE_FRAUD_LANGUAGE_CAUTION =
  'Includes period phone-system abuse, fraud and theft material, plus offensive language. Preserved as history; do not dial, reproduce or act on it.';
const FRAUD_PHONE_LANGUAGE_CAUTION =
  'Includes period carding/fraud, intrusion and phone-system material, plus offensive language. Preserved as history; do not act on it.';
const FRAUD_INTRUSION_CAUTION =
  'Includes period fraud and intrusion material against historic systems. Preserved as history; do not run or act on it.';
const LEGAL_INTRUSION_CAUTION =
  'Includes period legal, law-enforcement and intrusion/exploit material. Preserved as history, not as legal advice; do not run it.';

/**
 * One Archivist note per Phrack issue, identified by issue number. The build
 * below joins each seed to the manifest document so the provenance line always
 * names the exact scanned path (for example `PHRACK/PHRACK-11.txt`).
 */
const PHRACK_ISSUES: Record<number, IssueEditorialSeed> = {
  1: {
    title: 'Issue 1 — where the philes began',
    note:
      'Volume 1, Issue 1 is the founding file of Phrack Inc., assembled at Metal Shop and dated November 17, 1985. ' +
      "Taran King's introduction lists the issue's philes: SAM security, Apple boot tracing, MCI cards, lock picking and a school dial-up survey. " +
      'The archive keeps the masthead and contents page intact because they show how the zine announced itself before it had a reputation. ' +
      "Cross-link: the masthead's Metal Shop line is the board the lab carries as The Metal Shop.",
    caution: WEAPONS_CAUTION,
  },
  2: {
    title: 'Issue 2 — the index takes shape',
    note:
      'The second issue expands the mailing list and settles the index format that later issues would keep. ' +
      "Forest Ranger's billing-office piece, Knight Lightning's MCI overview and Data Line's RSTS article sit beside Man-Tooth's homemade-guns file and The Pyro's blowguns. " +
      'The preservation note is simple: the issue is a period document, and the dangerous files are labelled rather than repeated. ' +
      "Cross-link: the Metal Shop banner in the scan matches the lab's The Metal Shop board.",
    caution: WEAPONS_CAUTION,
  },
  3: {
    title: 'Issue 3 — a technical turn',
    note:
      'Issue 3, released in February 1986, opens with Cheap Shades\'s index and gives more room to technical material. ' +
      'Monty Python writes on Rolm systems, Data Line surveys signalling systems and Knight Lightning introduces PBXs; the same issue carries Man-Tooth on shell bombs and Circle Lord on shock rods. ' +
      'That mixture is the point of the archive: enthusiasm and danger in the same table of contents. ' +
      'Cross-link: the credits name Metal Shop Private, the board the lab carries as The Metal Shop.',
    caution: WEAPONS_CAUTION,
  },
  4: {
    title: 'Issue 4 — the Pro-Phile begins',
    note:
      'Issue 4 introduces the Phrack Pro-Phile with a long interview with Crimson Death, covering his boards, his Apple //e and the handle he took from an AD&D manual. ' +
      'Taran King created the feature to record the people behind the boards, not just their files. ' +
      'The scan is valuable for that social history, and the editorial note keeps the period language where the source prints it. ' +
      'Cross-link: the issue names Shadowland and Metal Shop; the lab carries both reconstructions.',
    caution: DRUG_FRAUD_LANGUAGE_CAUTION,
  },
  5: {
    title: 'Issue 5 — the law firm letter',
    note:
      'Volume 1, Issue 5 opens with Taran King answering a law firm complaint about the lock-picking phile from Issue 1. ' +
      'The issue pairs that argument with Carrier Culprit on DEC systems, Knight Lightning on the DMS switch and Jester Sluggo\'s first Wide Area Networks piece. ' +
      'It is a useful record of the moment the scene discovered that print had consequences. ' +
      'Cross-link: the intro names Metal Shop Private; the lab carries it as The Metal Shop.',
    caution: WEAPONS_CAUTION,
  },
  6: {
    title: 'Issue 6 — the longest early issue',
    note:
      'Issue 6 is the biggest file of Volume 1, with a contents page that runs Phrack World News through several consecutive parts. ' +
      "Knight Lightning's Pro-Phile on groups, Shooting Shark's nasty Unix tricks and High Evolutionary's cellular piece show the range the zine was reaching for. " +
      "Taran King's intro also records the delay caused by his home life, which is why the issue reads as a document of its editors as much as its subjects.",
    caution: WEAPONS_CAUTION,
  },
  7: {
    title: 'Issue 7 — the manifesto arrives',
    note:
      "Issue 7 carries The Mentor's 'Hacker's Manifesto' alongside Ryche on Chilton's Credimatic, The Seker on RSTS and Shooting Shark on Unix Trojan horses. " +
      'Taran King\'s intro insists that the zine distributes philes rather than authoring them, a distinction the issue repeats in several voices. ' +
      'The archive keeps the manifesto in its original setting so it is read as a scene document, not a slogan. ' +
      'Cross-links: the issue names Metal Shop and The Underground, and the unlock graph sources this issue from The Stronghold and Sacramento Bridge; the lab carries all of them.',
    caution: WEAPONS_CAUTION,
  },
  8: {
    title: 'Issue 8 — an issue in memory',
    note:
      "Issue 8 is dedicated to Fatal Error, the Metropolis Elite sysop who died over the summer, and Taran King's index states that plainly. " +
      'The same issue carries The Executioner on city-wide Centrex, Dr. Doom on ISDN, Mad Hacker 616 on junction-box modeming and The Mentor on automatic tellers. ' +
      "It is a strong example of the zine's habit of mixing grief, telephony and intrusion in a single mailing. " +
      'Cross-link: the issue names Sherwood Forest and Metal Shop; the lab carries both.',
    caution: FRAUD_CAUTION,
  },
  9: {
    title: 'Issue 9 — the close of Volume 1',
    note:
      'Volume 1 closes with issue 9, whose contents page includes Oryan Quest on the Centagram VMS network, Solid State on RSTS/E editors and Phantom Phreaker with Doom Prophet on the Loop Maintenance Operations System. ' +
      "The Nightstalker Pro-Phile and Knight Lightning's videoconferencing piece give the issue a wider social range than its technical files. " +
      "The archive preserves the contents page because it shows the zine's editorial balance at the end of its first arc. " +
      'Cross-links: the issue names Metal Shop. The game\'s fictional NUA map attaches LBNL to NUA 41548; the raw issue lists 41548 only under DIALOG.',
    caution: PHONE_CAUTION,
  },
  10: {
    title: 'Issue 10 — Volume 2 begins',
    note:
      "Issue 10 opens Volume 2 with Taran King's introduction and a contents page that includes Cap'n Crax's TMC primer, Elric of Imrryr on IBM VM/370, The Executioner on circuit-switched digital capability and Evil Jay on Primos. " +
      'The issue is a deliberate reset in presentation, with a new volume, a new masthead and a wider distribution list. ' +
      'Read it as the point where Phrack stops being a local Metal Shop project and starts being an institution. ' +
      'Cross-link: the issue names 8BBS and Metal Shop; the lab carries both board reconstructions.',
    caution: PHONE_CAUTION,
  },
  11: {
    title: 'Issue 11 — named systems, named techniques',
    note:
      "Volume 2, Issue 11 is dated February 17, 1987, and opens with Taran King's index. " +
      "The Executioner's PACT: Prefix Access Code Translator and Black Knight's voice-mail piece sit beside The Leftist on simple data encryption and Taran King on the Automatic Intercept System. " +
      'The issue is a good measure of how quickly the zine moved from general phreaking to named systems and named techniques. ' +
      'Cross-link: the credits name Metal Shop Private; the lab carries it as The Metal Shop.',
    caution: PHONE_CAUTION,
  },
  12: {
    title: 'Issue 12 — DMS and the Executioner preview',
    note:
      "Issue 12 continues the DMS thread with Control C's 'Understanding the Digital Multiplexing System' and previews the Executioner retrospective planned for issue 13. " +
      'Doom Prophet writes on the Total Network Data System, Evil Jay on OSL systems and Phantom Phreaker returns to Busy Line Verification. ' +
      "The issue's value is continuity: it lets a reader follow a technical argument across several mailings. " +
      'Cross-link: the credits name Metal Shop Private; the lab carries The Metal Shop.',
    caution: PHONE_CAUTION,
  },
  13: {
    title: 'Issue 13 — the April Fools issue',
    note:
      "Issue 13 is the April 1, 1987 joke issue, and the contents show it: a deliberately offensive parody, a paisley-box build, phone-geek quizzes and a crude running joke. " +
      "The satire sits beside real material such as Taran King and Knight Lightning's Real Phreaker's Guide Vol. 2, which makes the issue useful evidence of how the scene policed itself. " +
      'The archive labels the period slurs and does not repeat them. ' +
      'Cross-link: the credits name Metal Shop Private; the lab carries The Metal Shop.',
    caution: DEVICE_LANGUAGE_CAUTION,
  },
  14: {
    title: 'Issue 14 — the manifesto reprinted',
    note:
      "Issue 14, edited by Knight Lightning and dated July 28, 1987, reprints The Mentor's 'The Conscience of a Hacker' beside a Terminus Pro-Phile and Control C's second DMS article. " +
      "REMOBS is profiled in 'The Reality of the Myth', and the issue also carries the first Phrack World News special edition. " +
      'The reprint is a reminder that the scene canonized its own texts while the zine was still young. ' +
      'Cross-link: the credits name Metal Shop Private; the lab carries it as The Metal Shop.',
    caution: LANGUAGE_CAUTION,
  },
  15: {
    title: 'Issue 15 — the new editorship',
    note:
      'Issue 15 is the first issue edited by Elric of Imrryr and Sir Francis Drake after Taran King and Knight Lightning left for college, and Shooting Shark\'s intro says so directly. ' +
      "The issue pairs Killer Smurf on free local payphone calls, The Disk Jockey's Advanced Carding XIV and Elric on gelled flame fuels with a long Phrack World News on the July busts. " +
      'It is a document of a scene under pressure, not a neutral technical digest. ' +
      'Cross-link: the intro points to The Free World II; the lab carries that board reconstruction.',
    caution: WEAPONS_CAUTION,
  },
  16: {
    title: 'Issue 16 — Primos and the German hackers',
    note:
      "Issue 16 opens with Elric of Imrryr's editor's note and a contents page that pairs Cosmos Kid's Primos guide with Agent Steal on telephone tapping and The Disk Jockey on credit reports. " +
      "Shooting Shark's 'The Story Of the West German Hackers' and The Mad Phone-Man's pieces give the issue its news weight. " +
      'The archive keeps the legal and credit sections in context because they show how much of the scene ran through ordinary business systems. ' +
      'Cross-links: the issue names OSUNY, and the NUA index records a Citibank International reference as a fictional mapping.',
    caution: FRAUD_CAUTION,
  },
  17: {
    title: 'Issue 17 — explosives and D&B',
    note:
      "Issue 17, dated April 1988, carries Elric of Imrryr's Dun & Bradstreet reports on AT&T and Pacific Telesis beside Signal Substain's nitrogen-trioxide explosive file. " +
      'Grey Sorcerer writes on Cyber systems, The Sorceress on government computers and Elric on dial-back modem security. ' +
      'The mix is extreme even by the standards of the period, and the archive preserves it with an explicit caution rather than an excerpt.',
    caution: WEAPONS_CAUTION,
  },
  18: {
    title: 'Issue 18 — packet networks',
    note:
      "Issue 18, dated June 7, 1988, opens with Crimson Death's index and Epsilon's introduction to packet-switched networks. " +
      "The issue also carries Magic Hasan on Primenet, Phrozen Ghost on CDC Cyber, Urvile on Unix and Jester Sluggo on Unix security, alongside Control C's Loop Maintenance Operating System piece. " +
      'It is the clearest early statement of the packet-network thread that later issues would follow.',
    caution: INTRUSION_CAUTION,
  },
  19: {
    title: 'Issue 19 — VMS, SSN and microbashing',
    note:
      "Issue 19 carries The Mentor's DCL utilities for VMS hackers, Shooting Shark's social-security-number formatting piece and Phantom Phreaker on facility assignment and control systems. " +
      "The Nightstalker's editorial on microbashing and the split Phrack World News give the issue its argumentative edge. " +
      "The archive keeps the SSN file behind the collection's caution because the information is both period-accurate and dangerous.",
    caution: FRAUD_CAUTION,
  },
  20: {
    title: 'Issue 20 — the board directory issue',
    note:
      'Issue 20 is a landmark for the archive because its sysop list names many boards with their numbers and handles. ' +
      "The issue also carries a Taran King Pro-Phile, a timeline, a 'Welcome To Metal Shop Private' file and a social-engineering section. " +
      'Read the list as a map of the scene in late 1988, and read the editorial note as a warning that the numbers are historical. ' +
      'Cross-links: the lab carries reconstructions of Metal Shop, The Private Sector, ShadowSpawn, Phreak Klass Room 2600, Pirate 80, Phantasie Realm, Metal Shop Brewery and Digital Logic\'s Data Service, all named here.',
    caution: PHONE_CAUTION,
  },
  21: {
    title: 'Issue 21 — satellites and unlisted numbers',
    note:
      "Issue 21, dated November 4, 1988, moves from Jester Sluggo's Tele-Pages to Scott Holiday on satellite communications and a Taran King/Knight Lightning piece on Network Management Centers. " +
      "Patrick Townsend's file on non-published numbers and Jim Schmickley on long-distance blocking show the same interest in the telephone company's internal view. " +
      "The issue is a strong example of the zine's technical curiosity outrunning its ethics.",
    caution: PHONE_CAUTION,
  },
  22: {
    title: 'Issue 22 — the Judas Contract',
    note:
      "Issue 22, dated December 23, 1988, continues the Vicious Circle trilogy with Knight Lightning's 'The Judas Contract'. " +
      "The issue also carries The Mentor's 1989 'A Novice's Guide To Hacking', Red Knight's Unix guide, a criminology paper by Richard C. Hollinger and Bob Page's report on the InterNet worm. " +
      'It is a good cross-section of the zine at the end of 1988: fiction, pedagogy and incident analysis in a single file set.',
    caution: INTRUSION_CAUTION,
  },
  23: {
    title: 'Issue 23 — the Mentor profiled',
    note:
      "Issue 23, dated January 25, 1989, features The Mentor in the Pro-Phile and closes the Vicious Circle trilogy with 'Subdivisions'. " +
      "VaxBuster's 'Getting Serious About VMS Hacking' and the Future Transcendent Saga indexes give the issue a strong VMS and Bitnet flavour. " +
      'The archive notes the fiction and the technical files separately so neither is mistaken for the other. ' +
      "Cross-link: the NUA index records this issue's NASA Goddard reference as a fictional mapping.",
    caution: INTRUSION_CAUTION,
  },
  24: {
    title: 'Issue 24 — E911 and Bitnet',
    note:
      "Issue 24, dated February 25, 1989, carries The Eavesdropper's control-office administration guide for Enhanced 911 and a glossary to match. " +
      "VaxBuster returns with advanced Bitnet procedures, and the issue also includes Knight Lightning's Future Transcendent Saga chapters and a special-area-codes list. " +
      'The E911 material is the reason this issue needs a caution: it describes real administrative systems in operational detail.',
    caution: PHONE_CAUTION,
  },
  25: {
    title: 'Issue 25 — Volume 3 opens',
    note:
      'Issue 25 opens Volume 3 with a 25th-anniversary index, Taran King on Bell network switching and Iron Soldier on the Space Physics Analysis Network. ' +
      "Dark OverLord's Unix cracking tips, Black Tie Affair's 'Hiding Out Under Unix' and Hatchet Molly's legal survey show the zine widening its audience. " +
      'The anniversary framing makes the issue a useful marker of how far the publication had travelled from Metal Shop. ' +
      "Cross-links: the lab's Tymnet NSN/SPAN host is a fictional composite and does not map directly to any single NUA reference in this issue.",
    caution: INTRUSION_CAUTION,
  },
  26: {
    title: 'Issue 26 — COSMOS and phone bugging',
    note:
      'Issue 26, dated April 25, 1989, begins King Arthur\'s COSMOS series and carries The Disk Jockey on legal procedure after an arrest. ' +
      "Knight Lightning's NSFnet piece and Split Decision's 'Phone Bugging: Telecom's Underground Industry' sit beside a Bell System operations article by Taran King. " +
      'The issue is valuable because it treats the legal and operational sides of the scene as parts of the same story.',
    caution: PHONE_CAUTION,
  },
  27: {
    title: 'Issue 27 — NUA lists and fake mail',
    note:
      "Issue 27, dated June 20, 1989, carries Oberdaemon's NUA list for Datex-P and X.25 networks, the second COSMOS installment and Deep Thought on DECnet. " +
      "Dark OverLord's 'Sending Fakemail In Unix' and Framstag's 'The Making Of A Hacker' give the issue its social and technical range. " +
      "The NUA list is exactly the sort of document the lab's X.25 directory was built to reference.",
    caution: INTRUSION_CAUTION,
  },
  28: {
    title: 'Issue 28 — the PEARL box',
    note:
      "Issue 28, dated October 7, 1989, includes Dispater's 'A Real Functioning PEARL BOX Schematic' and Dark OverLord's 'Snarfing Remote Files'. " +
      "The issue also carries Equal Axis on other common carriers, a SummerCon '89 report and the Phrack Pro-Phile for that volume. " +
      'The schematic makes the caution necessary, while the conference report makes the issue a useful social record. ' +
      'Cross-link: the issue calls Metal Shop Private a scene centre; the lab carries The Metal Shop.',
    caution: DEVICE_CAUTION,
  },
  29: {
    title: 'Issue 29 — bank files and the WELL',
    note:
      "Issue 29, dated November 17, 1989, is best known for the Legion of Doom's bank-information compilation and the group's electronic-fund-transfer article. " +
      "The issue also carries the second Internet Protocols chapter, The Well in a public-access Unix list and Phone Phanatic on eavesdropping myths. " +
      'The archive keeps the financial material behind a caution and does not reproduce its numbers. ' +
      'Cross-link: the issue lists the WELL; the lab carries The Well reconstruction.',
    caution: FRAUD_CAUTION,
  },
  30: {
    title: 'Issue 30 — Tymnet and VM/CMS',
    note:
      "Issue 30, dated December 24, 1989, carries Network Miscellany III, Synthecide on Tymnet, Goe on VM/CMS and Hobbit's DECnet 'Remote Turist TTY'. " +
      "Paul Saffo's 'Consensual Realities in Cyberspace' is an unusually reflective essay in the issue. " +
      'It is a good place to see the zine thinking about the network as a culture rather than only a target. ' +
      'Cross-link: the issue describes the WELL; the lab carries The Well.',
    caution: INTRUSION_CAUTION,
  },
  31: {
    title: 'Issue 31 — Markus Hess and Rolm',
    note:
      "Issue 31, dated May 28, 1990, carries a Pro-Phile of Markus Hess and DH's 'Hacking Rolm's CBXII'. " +
      'TAMS and Telenet security, a history of the Legion of Doom and a COSMOS overview fill out an issue that reads as a bridge between the phreaking era and the intrusion era. ' +
      'The archive treats the Hess profile as a period document, not an endorsement.',
    caution: PHONE_CAUTION,
  },
  32: {
    title: 'Issue 32 — the classic revival',
    note:
      "Issue 32, dated November 17, 1990, is branded 'Phrack Classic' and spotlights Knight Lightning. " +
      "Denning's 'Concerning Hackers Who Break Into Computer Systems', Jester Sluggo on ATM cards and Pain Hertz on SYSUAF.DAT make the issue a strong collision of academic, criminal and system-administration perspectives. " +
      'The archive keeps the ATM and VMS material under a caution. ' +
      'Cross-link: the credits name Metal Shop Private; the lab carries The Metal Shop.',
    caution: FRAUD_CAUTION,
  },
  33: {
    title: 'Issue 33 — the Internet guide',
    note:
      "Issue 33, dated September 15, 1991, carries The Gatsby's 'A Hacker's Guide to the Internet', a LATA reference list and an international toll-free code list. " +
      "Ninja Master on phreaking in Germany and The Not's TCP/IP tutorial start a thread that continues into the next issue. " +
      "The archive uses this issue as a bridge between the zine's telephone origins and its later network focus. " +
      "Cross-links: this issue distinguishes NSN (TCP/IP) from SPAN (DECnet); the lab's Tymnet-reachable NSN/SPAN/JPL-EAST-1 host is a fictional composite, not a documented mapping.",
    caution: PHONE_CAUTION,
  },
  34: {
    title: 'Issue 34 — WWIV and MILNET',
    note:
      "Issue 34, dated October 13, 1991, includes Inhuman's guide to WWIV, Night Ranger on voice mail, Robert Alien on the AT&T Mail Gateway and Brigadier General Swipe on MILNET. " +
      "The Not's second TCP/IP tutorial closes the pair begun in issue 33. " +
      'The issue is a compact survey of the systems that defined the early 1990s network. ' +
      'Cross-link: the credits name Metal Shop Private; the lab carries The Metal Shop.',
    caution: INTRUSION_CAUTION,
  },
  35: {
    title: 'Issue 35 — Volume 3 at its height',
    note:
      'Issue 35, dated November 17, 1991, is the anniversary issue that announces Diet Phrack 36 as the close of Volume 3. ' +
      "The contents include Chris Goggans in the Pro-Phile, Telenet/Sprintnet's PC Pursuit outdial directory, a sting-operations piece and a Social Security Numbers and Privacy article by Chris Hibbert of CPSR. " +
      'The mix of operational and civil-liberties material is unusually explicit for the period.',
    caution: PHONE_CAUTION,
  },
  36: {
    title: 'Issue 36 — the Diet issue',
    note:
      "Issue 36 is the Diet Phrack joke issue that closes Volume 3, with an introduction by Dr. Dude and Compaq Disk. " +
      "It carries 'In Living Computer', a history of the MOD scene, an ELITE-access piece by Lord Digital and Dead Lord, and Dr. Dude's search for special-access agents. " +
      'The slim contents make it a useful contrast with the larger issues around it, and the archive keeps the joke format intact. ' +
      'Cross-link: the credits name Metal Shop Private; the lab carries The Metal Shop.',
    caution: LANGUAGE_CAUTION,
  },
  37: {
    title: 'Issue 37 — radar and magnetic stripes',
    note:
      "Issue 37, dated March 1, 1992, opens Volume 4 with Rambone's Pirate's Cove, Dispater's 'Beating The Radar Rap' and a magnetic-stripe technology piece. " +
      "Black Kat's VAX/VMS guide and Dr. No-Good's VOS commands give the issue its administration counterweight. " +
      'The archive treats the radar and carding files as period documents and keeps their operational detail behind a caution.',
    caution: FRAUD_CAUTION,
  },
  38: {
    title: 'Issue 38 — radar, part 2',
    note:
      "Issue 38, dated April 26, 1992, closes Dispater's radar series and carries Network Miscellany IV by Datastream Cowboy. " +
      'The Pro-Phile on Aristotle, Wide Area Information Services by Mycroft and the third VAX/VMS guide fill out a deliberately broad issue. ' +
      'The archive keeps the radar material labelled because it is advice for evading detection, not a neutral technical essay. ' +
      'Cross-link: the issue repeats the WELL listing; the lab carries The Well.',
    caution: FRAUD_CAUTION,
  },
  39: {
    title: 'Issue 39 — Air Fone and DIALOG',
    note:
      "Issue 39, dated June 26, 1992, carries Brian Oblivion on the DIALOG Information Network, Centigram voice-mail consoles, Special Area Codes II and Leroy Donnelly's Air Fone frequencies. " +
      'The Pro-Phile on Shadow Hawk 1 and Network Miscellany V give the issue its usual social frame. ' +
      'The archive keeps the frequency and console files under a caution. ' +
      'Cross-link: the issue calls Metal Shop Private the birthplace of Phrack; the lab carries The Metal Shop.',
    caution: PHONE_CAUTION,
  },
  40: {
    title: 'Issue 40 — cellular telephony',
    note:
      "Issue 40, dated August 1, 1992, carries the second part of Brian Oblivion's cellular telephony series, Crimson Flash's 'The Fine Art of Telephony' and the complete run of Toucan Jones on BT Tymnet. " +
      "The Pro-Phile on Lex Luthor and Network Miscellany keep the issue in the zine's established format. " +
      'The cellular material is the reason the archive adds a caution here. ' +
      'Cross-link: the issue cites Metal Shop Private; the lab carries The Metal Shop.',
    caution: PHONE_CAUTION,
  },
  41: {
    title: 'Issue 41 — System 75 and DMS-10',
    note:
      "Issue 41, dated December 31, 1992, carries Scott Simpson's 'Hacking AT&T System 75' and cavalier's 'How To Build a DMS-10 Switch'. " +
      "The Pro-Phile, Network Miscellany and Pirate's Cove fill out an issue with a heavy hardware-and-switch focus. " +
      'The issue includes a period Pro-Phile whose handle is a racial slur; the archive leaves the source text unchanged and flags the language here. ' +
      'The switch-building and PBX-intrusion material is the reason the reader adds a caution.',
    caution: PHONE_LANGUAGE_CAUTION,
  },
  42: {
    title: 'Issue 42 — packet-switched security',
    note:
      'Issue 42, dated March 1, 1993, is edited by Erik Bloodaxe and carries Chris Goggans on packet-switched network security, Professor Falken on Tymnet diagnostic tools and an XRAY primer. ' +
      'The multi-part Sprintnet Directory by Skylar and a TP3010 debug-port command list make the issue a dense operational reference. ' +
      'The archive keeps the directory and diagnostic material behind a caution. ' +
      'Cross-link: the issue names Shadowland; the lab carries that board reconstruction.',
    caution: INTRUSION_CAUTION,
  },
  43: {
    title: 'Issue 43 — the conference issue',
    note:
      'Issue 43, dated July 1, 1993 and edited by Datastream Cowboy, is dominated by conference news and the long-running Loopback and Line Noise sections. ' +
      "The Pro-Phile on Doctor Who and the issue's retrospective material make it a useful record of the scene's social calendar. " +
      'The archive treats the conference reports as primary evidence of how the community presented itself. ' +
      'Cross-links: the retrospective names Sherwood Forest and Metal Shop Private; the lab carries both.',
    caution: PHONE_FRAUD_LANGUAGE_CAUTION,
  },
  44: {
    title: 'Issue 44 — the anniversary issue',
    note:
      "Issue 44, dated November 17, 1993, opens with Erik Bloodaxe's anniversary introduction and a note that the issue includes a uuencoded photo collection. " +
      "The 'Computer Cop Prophile' by The Grimmace, conference news and the usual Loopback and Line Noise sections fill a large file set. " +
      "The archive treats the anniversary framing and the photo files as part of the zine's self-presentation. " +
      'Cross-links: the issue names Metal Shop Private. The game\'s fictional NUA map attaches LBNL to NUA 41548; the raw issue lists 41548 under DIALOG.',
    caution: FRAUD_PHONE_LANGUAGE_CAUTION,
  },
  45: {
    title: 'Issue 45 — BBS on X.25',
    note:
      "Issue 45, dated March 30, 1994, opens Volume 5 with Seven Up's 'Running a BBS on X.25' and a Pro-Phile on Control C. " +
      "The issue's Loopback and Line Noise sections run through several parts, which makes it a good sample of the zine's late-period voice. " +
      "The X.25 piece is the direct ancestor of the lab's packet-switch directory. " +
      'Cross-link: the issue credits Knight Lightning as a Metal Shop Private co-sysop; the lab carries The Metal Shop.',
    caution: PHONE_FRAUD_CAUTION,
  },
  46: {
    title: 'Issue 46 — the pager issue',
    note:
      "Issue 46, dated September 20, 1994, carries Erik Bloodaxe's 'The Wonderful World of Pagers' and the usual Loopback, Line Noise and Pro-Phile sections. " +
      'The pager article is a compact guide to a technology that was already becoming infrastructure. ' +
      'The archive keeps its operational detail behind a caution. ' +
      'Cross-link: the issue names the WELL sysop; the lab carries The Well.',
    caution: FRAUD_INTRUSION_CAUTION,
  },
  47: {
    title: 'Issue 47 — the #hack FAQ',
    note:
      "Issue 47, dated April 15, 1995, serializes 'The #hack FAQ' by voyager across several parts. " +
      "The issue is less about new techniques than about codifying the channel's social rules, which makes it valuable for the archive's picture of IRC culture. " +
      'The Loopback and Line Noise sections carry the usual arguments about what the scene should be.',
    caution: PHONE_FRAUD_LANGUAGE_CAUTION,
  },
  48: {
    title: 'Issue 48 — cellular command modes',
    note:
      'Issue 48, dated September 1, 1996, opens Volume 7 with new editors and carries Cherokee on Motorola command mode, Damien Thorn on Tandy/Radio Shack cellular phones and Boss Hogg on the Craft Access Terminal. ' +
      "The issue's cellular focus reflects how much of the late-1990s scene had moved onto radio. " +
      'The archive keeps the terminal and command-mode detail behind a caution.',
    caution: PHONE_CAUTION,
  },
  49: {
    title: 'Issue 49 — Loki, Hades and the stack',
    note:
      "Issue 49, dated November 8, 1996, carries cavalier's introduction to telephony and PBX systems, 'Project Loki: ICMP Tunneling' by Alhambra and daemon9, and 'Project Hades: TCP weaknesses' by daemon9. " +
      "Aleph1's 'Smashing The Stack For Fun And Profit' and G. Gilliss's CGI vulnerabilities piece make the issue a clean statement of the zine's new technical direction. " +
      "The Pro-Phile on Mudge and the archive's caution frame the exploitation material as research history. " +
      "Cross-link: the issue's Boards Frequented list names Metal Shop; the lab carries The Metal Shop.",
    caution: EXPLOIT_CAUTION,
  },
  50: {
    title: 'Issue 50 — Linux and NT',
    note:
      "Issue 50, dated April 9, 1997, carries halflife on Linux TTY hijacking, route's 'Juggernaut', Alhambra on SNMP insecurities and Nihil on cracking NT passwords. " +
      "The Pro-Phile on Aleph1 anchors the issue in the zine's older editorial tradition. " +
      'The archive keeps the password and TTY material behind a caution.',
    caution: EXPLOIT_CAUTION,
  },
  51: {
    title: 'Issue 51 — file descriptors and LOKI2',
    note:
      "Issue 51, dated September 1, 1997, carries orabidoo's file-descriptor hijacking, route's LOKI2 implementation and a Juggernaut patchfile, plus halflife on shared-library redirection. " +
      "The Pro-Phile on Swamp Ratte and the Loopback sections keep the issue in the zine's established format. " +
      'The archive treats the implementation files as period research code. ' +
      'Cross-link: the issue cites Acronyms from Metal Shop Private; the lab carries The Metal Shop.',
    caution: EXPLOIT_CAUTION,
  },
  52: {
    title: 'Issue 52 — getting busted',
    note:
      'Issue 52, dated January 26, 1998, carries Agent Steal on what a hacker needs to know about getting busted, daemon9 on hardening the Linux kernel and the Linux pingd, plus a steganography-thumbprinting piece. ' +
      'The Pro-Phile on o0 and the Loopback sections give the issue its usual social frame. ' +
      'The archive keeps the legal and kernel material in context rather than excerpting it.',
    caution: LEGAL_INTRUSION_CAUTION,
  },
  53: {
    title: 'Issue 53 — routing and T/TCP',
    note:
      "Issue 53, dated July 8, 1998, carries krnl's overview of Internet routing, route on T/TCP vulnerabilities, markj8's stealthy Windows keylogger and K. Baranowski's Linux Trusted Path Execution redux. " +
      'The mix of routing theory and endpoint attacks shows the zine writing for a more professional readership. ' +
      'The archive keeps the keylogger and vulnerability material behind a caution.',
    caution: EXPLOIT_CAUTION,
  },
  54: {
    title: 'Issue 54 — random sources and OpenBSD',
    note:
      'Issue 54, dated December 25, 1998, carries Linux random-source bleaching, hardening OpenBSD for multiuser environments, scavenging connections on dynamic-IP networks and rfp on NT web technology vulnerabilities. ' +
      'The Pro-Phile on the parmaster and the Loopback sections fill out a compact issue. ' +
      'The archive treats the hardening pieces as especially useful evidence of defensive practice in the period.',
    caution: EXPLOIT_CAUTION,
  },
  55: {
    title: 'Issue 55 — libnet and frame pointers',
    note:
      'Issue 55, dated September 9, 1999, carries a tribute to W. Richard Stevens, route\'s Libnet reference manual, rfp on PERL CGI problems and klog\'s \'Frame Pointer Overwriting\'. ' +
      'The issue also includes Greg Hoglund on NT kernel internals, which the archive labels as period offensive research. ' +
      "The blend of tooling and low-level memory work is characteristic of the zine's late run.",
    caution: EXPLOIT_CAUTION,
  },
  56: {
    title: 'Issue 56 — StackGuard and C++ VPTRs',
    note:
      "Issue 56 carries Kil3r and Bulba's 'Bypassing StackGuard and StackShield', Project Area52, Silvio on shared-library redirection via ELF PLT infection and rix on smashing C++ VPTRs. " +
      'The issue is a compact survey of the mitigation-bypass research that defined the era. ' +
      'The archive keeps the exploitation detail behind a caution.',
    caution: EXPLOIT_CAUTION,
  },
  57: {
    title: 'Issue 57 — mail and policy',
    note:
      "Issue 57 is a slim issue with an editorial-policy statement and jwilkins's 'Taranis read your e-mail'. " +
      'The policy piece is unusually direct about what the zine would and would not publish, which makes the issue valuable for its editorial history. ' +
      'The archive keeps the complete policy text in the reader and uses this note only to frame it.',
    caution: INTRUSION_CAUTION,
  },
  58: {
    title: 'Issue 58 — PaX and kernel patching',
    note:
      "Issue 58 carries nergal's 'Advanced return-into-lib(c) exploits (PaX case study)', scut and grugq on runtime binary encryption, palmers's 'Advances in kernel hacking' and devik with sd on on-the-fly kernel patching. " +
      'The issue is a dense statement of the exploitation research of its moment, which the archive treats as primary technical history. ' +
      'The archive keeps the exploit detail behind a caution.',
    caution: EXPLOIT_CAUTION,
  },
  59: {
    title: 'Issue 59 — IDT and forensics',
    note:
      "Issue 59 carries kad's 'Handling the Interrupt Descriptor Table', palmers's second kernel-hacking installment, the grugq on defeating forensic analysis and riq with gera on format-string exploitation. " +
      "A runtime process-infection piece is among the issue's technical articles. " +
      'The issue is a compact survey of offense and anti-forensics in the same mailing. ' +
      'The archive keeps the code and the counter-forensic advice behind a caution.',
    caution: EXPLOIT_CAUTION,
  },
  60: {
    title: 'Issue 60 — kernel stacks and Cisco',
    note:
      "Issue 60 carries noir's 'Smashing The Kernel Stack For Fun And Profit', FX on Cisco IOS exploits, jbtzhm on static kernel patching and a Packet Storm toolz section. " +
      "The issue's mix of kernel and embedded-device work marks the zine's widening scope. " +
      'The archive treats the IOS material as period vulnerability research.',
    caution: EXPLOIT_CAUTION,
  },
  61: {
    title: 'Issue 61 — malloc and page faults',
    note:
      "Issue 61 carries jp's 'Advanced Doug Lea's malloc exploits', buffer on hijacking the Linux page-fault handler and mayhem's Cerberus ELF interface. " +
      "The Pro-Phile on digit and the toolz section keep the issue in the zine's established format. " +
      'The archive keeps the heap and fault-handler research behind a caution.',
    caution: EXPLOIT_CAUTION,
  },
  62: {
    title: 'Issue 62 — NT kernel backdoors',
    note:
      'Issue 62 is a slim issue with jamie butler and an anonymous author on bypassing Windows BO protection, and firew0rker on a kernel-mode backdoor for NT. ' +
      'The Pro-Phile on scut and the Loopback sections fill out the mailing. ' +
      'The archive treats the NT backdoor piece as period kernel-level research and labels it accordingly.',
    caution: EXPLOIT_CAUTION,
  },
  63: {
    title: 'Issue 63 — OSX and Windows CE',
    note:
      "Issue 63 carries Nemo's OSX heap-exploitation techniques, San on hacking Windows CE and jkong on FreeBSD kernel memory. " +
      "sherri sparks and jamie butler's detection piece and the Pro-Phile on Tiago fill out the issue. " +
      'The archive treats the heap and embedded-platform research as period technical history.',
    caution: EXPLOIT_CAUTION,
  },
  64: {
    title: 'Issue 64 — the new editors',
    note:
      "Issue 64 introduces the Circle of Lost Hackers as the zine's new editors after a long gap. " +
      "The issue carries Duvel's 'A brief history of the Underground scene', twiz and sgrakkyu's 'Attacking the Core: Kernel Exploitation Notes' and Tyler Durden's machine-code auditing piece. " +
      'The archive treats the scene history and the exploitation notes as separate kinds of evidence and labels both.',
    caution: EXPLOIT_CAUTION,
  },
  65: {
    title: 'Issue 65 — stealth hooking',
    note:
      'Issue 65 carries Mxatone and IvanLeFou on stealth kernel hooking, FelineMenace on UPnP NAT traversal and a System Management Mode piece by BSDaemon, coideloko and D0nand0n. ' +
      "halfdead's 'Mystifying the debugger for ultimate stealthness' and Julia's essay on assembly and RFCs appear among the issue's articles. " +
      'The archive keeps the hook and debugger material behind a caution.',
    caution: EXPLOIT_CAUTION,
  },
  66: {
    title: 'Issue 66 — BIOS and FreeBSD',
    note:
      'Issue 66 carries nemo on the Objective C runtime, Graeme on backdooring Juniper firewalls, huku on DLmalloc frees and a persistent BIOS-infection piece by aLS and Alfredo. ' +
      "argp and karl contribute FreeBSD kernel heap exploitation among the issue's articles. " +
      'The issue is a compact survey of the platforms the scene was turning to. ' +
      'The archive keeps the firmware and kernel material behind a caution.',
    caution: EXPLOIT_CAUTION,
  },
  67: {
    title: 'Issue 67 — kprobes and prison',
    note:
      "Issue 67 carries ElfMaster's kernel instrumentation with kprobes, TAp's 'How to make it in Prison' and FelineMenace's ProFTPD pre-authentication flaw. " +
      "The Pro-Phile on Punk and the returning Loopback keep the issue in the zine's established format. " +
      'The archive treats the kprobes piece as a bridge between debugging and kernel research.',
    caution: EXPLOIT_CAUTION,
  },
  68: {
    title: 'Issue 68 — white-box cracking',
    note:
      "Issue 68 carries sysk's 'Practical cracking of white-box implementations', an Android kernel-implant piece and the Pro-Phile on FX. " +
      'The issue also includes Happy Hacking, the reintroduced Linenoise and Loopback sections. ' +
      'The archive treats the white-box work as applied cryptanalysis and labels the kernel material separately. ' +
      'Cross-link: the issue mentions exchanges on Metal Shop BBS; the lab carries The Metal Shop.',
    caution: EXPLOIT_CAUTION,
  },
  69: {
    title: 'Issue 69 — the long-form return',
    note:
      'Issue 69 is a long-form return with a sixteen-item table of contents, including kernel rootkit research, Objective-C exploitation, Ruby on Rails application attacks and a hypervisor rootkit piece. ' +
      'The Pro-Phile, Phrack World News and Linenoise sections frame the technical articles as usual. ' +
      'The archive keeps the issue as a marker of the publication\'s later rhythm and labels the exploit material as research history.',
    caution: EXPLOIT_CAUTION,
  },
  70: {
    title: 'Issue 70 — browser engines',
    note:
      "Issue 70, dated October 5, 2021, carries saelo's JavaScriptCore case study of CVE-2016-4622, Team Shellphish on the Cyber Grand Challenge and a QEMU VM-escape case study. " +
      '.NET MSIL instrumentation, Java sandbox history and an iOS kernel-vulnerability decoding piece fill out a strong modern issue. ' +
      'The archive keeps the exploitation research behind a caution.',
    caution: EXPLOIT_CAUTION,
  },
  71: {
    title: 'Issue 71 — CET and PostgreSQL',
    note:
      'Issue 71 carries retr0id on MPEG-CENC, LMS on bypassing CET and BTI with functional oriented programming and Maksym Vatsyk on SELECT-only PostgreSQL injections. ' +
      'The Pro-Phile on BSDaemon and the Linenoise and Loopback sections give the issue its usual frame. ' +
      'The archive treats the mitigation-bypass and injection work as research history.',
    caution: EXPLOIT_CAUTION,
  },
  72: {
    title: 'Issue 72 — PHP and the CTF',
    note:
      "Issue 72 carries Orange Tsai's PHP CTF retrospective, mr_me on guarding the PHP temple and a North Korea APT file by Saber and cyb0rg. " +
      "dukpt's learning approach to CVE-2020-9273 and the Pro-Phile on Gera appear among the issue's articles. " +
      'The archive labels the APT material as period reporting rather than attribution.',
    caution: EXPLOIT_CAUTION,
  },
  73: {
    title: 'Issue 73 — containers and proofs',
    note:
      'Issue 73 carries andersonc0d3 on escaping a Docker container through vDSO and endrazine with veorq on undecidability and forged proofs. ' +
      "Jonathan Bar Or on TCC bypasses, noperator on weird machines and LiquidWorm's smart-device exposé appear among the issue's articles. " +
      'The archive keeps the container-escape and cryptographic-bypass material behind a caution.',
    caution: EXPLOIT_CAUTION,
  },
};

function buildPhrackNotes(): Record<string, EditorialNote> {
  const notes: Record<string, EditorialNote> = {};
  for (const doc of ARCHIVE_MANIFEST) {
    if (doc.collection !== 'PHRACK' || typeof doc.issue !== 'number') continue;
    const seed = PHRACK_ISSUES[doc.issue];
    if (!seed) continue;
    notes[doc.id] = {
      title: seed.title,
      note: seed.note,
      source: `Original editorial note — Matrix Breach Archive; issue text: ${doc.path}`,
      caution: seed.caution,
    };
  }
  return notes;
}

export const EDITORIAL_NOTES: Record<string, EditorialNote> = {
  ...buildPhrackNotes(),

  // The four Zooid files are Usenet posts from the 1993 "LOD is back" episode,
  // not technical-journal issues; the LOD fallback note promises per-document
  // caveats, so they carry their own notes (lore F-16).
  'zooid-0': {
    title: 'Usenet post — "LOD >IS< BACK"',
    note:
      'A May 27, 1993 alt.cyberpunk post from TDC of the Zoo of Ids announcing that the Legion of Doom was back. It is a scene announcement and reply magnet, not a technical journal issue.',
    source: 'Original editorial note — Matrix Breach Archive; Usenet post text: LOD/zooid0.txt',
    caution: 'Period scene claims from an unverified Usenet poster. Preserved as a historical artifact.',
  },
  'zooid-1': {
    title: 'Usenet reply — Erik Bloodaxe responds',
    note:
      'Chris Goggans (Erik Bloodaxe) replies to the May 1993 "LOD is back" announcement in comp.org.eff.talk, disputing the claim. It is a firsthand scene rebuttal, not a technical article.',
    source: 'Original editorial note — Matrix Breach Archive; Usenet post text: LOD/zooid1.txt',
    caution: 'Period scene dispute and personal claims, preserved unchanged.',
  },
  'zooid-2': {
    title: 'Usenet post — "Legion of Doom is NOT back!"',
    note:
      'A May 1993 post from TDC retracting the earlier announcement across several newsgroups. It belongs to the same Usenet exchange as the other Zooid files, not to the LOD/H Technical Journal.',
    source: 'Original editorial note — Matrix Breach Archive; Usenet post text: LOD/zooid2.txt',
    caution: 'Period scene notice, preserved as a historical artifact.',
  },
  'zooid-3': {
    title: 'Usenet post — LOD signed & public key',
    note:
      'A June 4, 1993 PGP-signed Usenet post from TDC carrying an LOD statement and public-key material. It is a signed scene announcement, not a kernel or technical journal article.',
    source: 'Original editorial note — Matrix Breach Archive; Usenet post text: LOD/zooid3.txt',
    caution: 'Period scene announcement and unverified cryptographic identity claims.',
  },

  // Collection-level fallbacks. The reader tries the document id first, then the
  // manifest collection name.
  PHRACK: {
    title: 'Phrack — the long-running phone and computer zine',
    note:
      'Phrack is the best-known survivor of the 1980s BBS zine scene. The archive holds issues across the publication\'s whole run; each entry records its own provenance, and the editorial notes describe what the issue contains and how to read it.',
    source: 'Original editorial note — Matrix Breach Archive; collection: PHRACK',
    caution:
      'Historical material about telephony and computer intrusion. Presented for study, not as instructions.',
  },
  LOD: {
    title: 'LOD/H Technical Journal',
    note:
      'The Legion of Doom/Hacker Technical Journal combined technical deep dives with scene politics. These issues survive mainly through later digital collections, so the archive labels them reconstructions. Where an article makes a claim that cannot be checked, the note says so instead of filling the gap.',
    source: 'Original editorial note — Matrix Breach Archive; collection: LOD',
    caution:
      'Includes period phone numbers and opinions that are historically interesting and not safe to act on.',
  },
  PRIVATELINE: {
    title: 'Private Line — a journal of inquiry into the telephone system',
    note:
      'Private Line was a bi-monthly telephone journal published and edited by Tom Farley from Carmichael, California, starting in June 1994. It combined footnoted articles on payphone mechanics, telco equipment, laws and industry interviews with editorial pages and subscriber notices. The archive holds issues from its first volume as plain-text transcriptions.',
    source: 'Original editorial note — Matrix Breach Archive; collection: PRIVATELINE',
    caution:
      'Period telephony material and scene notices. Preserved as a historical record, not as current information.',
  },
  TEXTFILE: {
    title: 'BBS textfiles — zines, newsletters and scene files',
    note:
      'A catch-all shelf for period textfiles that circulated on boards and mailing lists: amateur zines and newsletters (such as Astral Avenue and the other title-numbered files), manifestos, tutorials and scene publications saved as plain text. Provenance is uneven by nature, so every entry in this collection should be treated as an archival copy with a reconstructed source record.',
    source: 'Original editorial note — Matrix Breach Archive; collection: TEXTFILE',
    caution:
      'Contents are uncensored period material and may include slurs, bad advice, or criminal instructions.',
  },
  OTHER: {
    title: 'Uncatalogued archive material',
    note:
      'This document is waiting for a complete provenance record. The reader shows it so it is not lost, but its source and rights status have not been verified.',
    source: 'Original editorial note — Matrix Breach Archive; collection: OTHER',
  },
};
