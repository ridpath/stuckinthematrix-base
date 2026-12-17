import type { BbsBoard } from '../../types/telecom';
import { BBS_THREADS } from './bbsThreads';
import { REFERENCED_BOARDS } from './referencedBoards';

/**
 * Period BBS directory, 1980-1993.
 *
 * Provenance: period BBS software dossiers and public listings collected for this archive
 * are the source of truth for software history. Every board carries a
 * historicalStatus and sourceNote; corrected boards are never verbatim history.
 * Historical numbers render as do-not-dial data and must not be treated as
 * working lines.
 *
 * The welcome screens are period-style art, merged into each board below so
 * BbsBoard is the single runtime shape. Every screen is byte-for-byte from
 * PhreakingLab except 516, whose old attribution was replaced with PDSLO.
 *
 * HISTORICAL-FICTION HOMAGE (owner decision, lore F-19): the 19 hand-built
 * BOARD_SEEDS below are a deliberate historical-fiction homage. Their
 * message-board posts, uploads and threads are invented period-style scenes
 * that may use the handles of documented people; they are not quotations and
 * must not be read as claims about real events. The Task 6.2 referenced boards
 * in referencedBoards.ts keep the stricter sourced-sysop/fictional-handle rule.
 */
export const BBS_WELCOME_SCREENS: Record<string, string[]> = {
  "2013341507": [
    "▀█▀ █░█ █▀▀   █▀ ▀█▀ █▀█ █▀█ █▄░█ █▀▀ █░█ █▀█ █░░ █▀▄",
    "░█░ █▀█ ██▄   ▄█ ░█░ █▀▄ █▄█ █░▀█ █▄█ █▀█ █▄█ █▄▄ █▄▀",
    "",
    "═══════════════════════════════════════════════════════════",
    "    ▄▄▄▄▄ LEGION OF DOOM ELITE ACCESS ONLY ▄▄▄▄▄         ",
    "═══════════════════════════════════════════════════════════",
    "   Running: 8-Bit BBS (Apple //e) @ 1200 Baud                     ",
    "   Sysop: Slave Driver | Stronghold East (516)        ",
    "   WARNING: All activity monitored. No handles recorded.  ",
    "═══════════════════════════════════════════════════════════",
    ""
  ],
  "2019571976": [
    "  ▀█▀ █░█ █▀▀   █░█ █▄░█ █▀▄ █▀▀ █▀█ █▀▀ █▀█ █▀█ █░█ █▄░█ █▀▄",
    "  ░█░ █▀█ ██▄   █▄█ █░▀█ █▄▀ ██▄ █▀▄ █▄█ █▀▄ █▄█ █▄█ █░▀█ █▄▀",
    "",
    "╔════════════════════════════════════════════════════════════╗",
    "║  █░░ █▀▀ █▀▀ █ █▀█ █▄░█   █▀█ █▀▀   █▀▄ █▀█ █▀█ █▀▄▀█     ║",
    "║  █▄▄ ██▄ █▄█ █ █▄█ █░▀█   █▄█ █▀░   █▄▀ █▄█ █▄█ █░▀░█     ║",
    "╠════════════════════════════════════════════════════════════╣",
    "║  East Coast Elite | LOD Affiliated Territory              ║",
    "║  Running: Telegard (recon) | 1200 Baud | Newark, NJ        ║",
    "║  Sysop: Night Stalker | 'No script kiddies. No posers.'        ║",
    "╚════════════════════════════════════════════════════════════╝",
    ""
  ],
  "2026539911": [
    "██████╗ ███████╗██╗    ██╗ █████╗ ██████╗ ███████╗",
    "██╔══██╗██╔════╝██║    ██║██╔══██╗██╔══██╗██╔════╝",
    "██████╔╝█████╗  ██║ █╗ ██║███████║██████╔╝█████╗  ",
    "██╔══██╗██╔══╝  ██║███╗██║██╔══██║██╔══██╗██╔══╝  ",
    "██████╔╝███████╗╚███╔███╔╝██║  ██║██║  ██║███████╗",
    "╚═════╝ ╚══════╝ ╚══╝╚══╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝",
    "",
    "═════════════════════════════════════════════════════════════",
    "   ** OPERATION SUN DEVIL - LEGITIMATE HACKING TOOLS **     ",
    "   Running: Renegade v10-05 @ 2400 Baud                     ",
    "   Sysop: [REDACTED] | Files: ALL YOUR FAVORITE EXPLOITS    ",
    "═════════════════════════════════════════════════════════════",
    ""
  ],
  "2123944449": [
    "  ▀█▀ █░█ █▀▀   ▀█▀ █▀█ █░░ █░░   █▀▀ █▀▀ █▄░█ ▀█▀ █▀▀ █▀█",
    "  ░█░ █▀█ ██▄   ░█░ █▄█ █▄▄ █▄▄   █▄▄ ██▄ █░▀█ ░█░ ██▄ █▀▄",
    "",
    "╔════════════════════════════════════════════════════════════╗",
    "║  ███╗   ███╗ █████╗ ███████╗████████╗███████╗██████╗ ███████╗",
    "║  ████╗ ████║██╔══██╗██╔════╝╚══██╔══╝██╔════╝██╔══██╗██╔════╝",
    "║  ██╔████╔██║███████║███████╗   ██║   █████╗  ██████╔╝███████╗",
    "║  ██║╚██╔╝██║██╔══██║╚════██║   ██║   ██╔══╝  ██╔══██╗╚════██║",
    "║  ██║ ╚═╝ ██║██║  ██║███████║   ██║   ███████╗██║  ██║███████║",
    "║  ╚═╝     ╚═╝╚═╝  ╚═╝╚══════╝   ╚═╝   ╚══════╝╚═╝  ╚═╝╚══════╝",
    "║   ██████╗ ███████╗    ██████╗ ███████╗ ██████╗███████╗██████╗████████╗██╗ ██████╗ ███╗   ██╗",
    "║  ██╔═══██╗██╔════╝    ██╔══██╗██╔════╝██╔════╝██╔════╝██╔══██╚══██╔══╝██║██╔═══██╗████╗  ██║",
    "║  ██║   ██║█████╗      ██║  ██║█████╗  ██║     █████╗  ██████╔╝  ██║   ██║██║   ██║██╔██╗ ██║",
    "║  ██║   ██║██╔══╝      ██║  ██║██╔══╝  ██║     ██╔══╝  ██╔═══╝   ██║   ██║██║   ██║██║╚██╗██║",
    "║  ╚██████╔╝██║         ██████╔╝███████╗╚██████╗███████╗██║       ██║   ██║╚██████╔╝██║ ╚████║",
    "║   ╚═════╝ ╚═╝         ╚═════╝ ╚══════╝ ╚═════╝╚══════╝╚═╝       ╚═╝   ╚═╝ ╚═════╝ ╚═╝  ╚═══╝",
    "╠════════════════════════════════════════════════════════════╣",
    "║  MOD Elite Headquarters | NYNEX is Our Playground          ║",
    "║  Running: PCBoard v15.0 | 1200 Baud | New York, NY         ║",
    "║  Sysop: Red Knight | 'Elite status is earned'            ║",
    "╚════════════════════════════════════════════════════════════╝",
    ""
  ],
  "2128611224": [
    "  ▀█▀ █░█ █▀▀   █▀█ █░░ ▄▀█ █▀▀ █░█ █▀▀ ▀ █▀",
    "  ░█░ █▀█ ██▄   █▀▀ █▄▄ █▀█ █▄█ █▄█ ██▄ ▄ ▄█",
    "  ██████╗  ██████╗  █████╗ ██████╗ ██████╗ ",
    "  ██╔══██╗██╔═══██╗██╔══██╗██╔══██╗██╔══██╗",
    "  ██████╔╝██║   ██║███████║██████╔╝██║  ██║",
    "  ██╔══██╗██║   ██║██╔══██║██╔══██╗██║  ██║",
    "  ██████╔╝╚██████╔╝██║  ██║██║  ██║██████╔╝",
    "  ╚═════╝  ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚═════╝ ",
    "",
    "╔════════════════════════════════════════════════════════════╗",
    "║  ⚠ MOD ELITE ONLY ⚠ INVITATION REQUIRED ⚠                 ║",
    "╠════════════════════════════════════════════════════════════╣",
    "║  Private Research Board | Virus Analysis & Black Ops       ║",
    "║  Running: Renegade v11-02 | 1200 Baud | New York, NY       ║",
    "║  Sysop: The Plague | 'What's discussed here stays here'    ║",
    "╠════════════════════════════════════════════════════════════╣",
    "║  Operation Shockwave Status: █████████░░░ 90% Ready       ║",
    "╚════════════════════════════════════════════════════════════╝",
    ""
  ],
  "3104740421": [
    "   ██████╗██╗  ██╗ █████╗ ██████╗  ██████╗ ██╗    ██╗██╗      █████╗ ███╗   ██╗██████╗ ",
    "  ██╔════╝██║  ██║██╔══██╗██╔══██╗██╔═══██╗██║    ██║██║     ██╔══██╗████╗  ██║██╔══██╗",
    "  ╚█████╗ ███████║███████║██║  ██║██║   ██║██║ █╗ ██║██║     ███████║██╔██╗ ██║██║  ██║",
    "   ╚═══██╗██╔══██║██╔══██║██║  ██║██║   ██║██║███╗██║██║     ██╔══██║██║╚██╗██║██║  ██║",
    "  ██████╔╝██║  ██║██║  ██║██████╔╝╚██████╔╝╚███╔███╔╝███████╗██║  ██║██║ ╚████║██████╔╝",
    "  ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚═════╝  ╚═════╝  ╚══╝╚══╝ ╚══════╝╚═╝  ╚═╝╚═╝  ╚═══╝╚═════╝ ",
    "",
    "  Colorado (303) | The ShadowMaster | WWIV (reconstruction) @ 2400 Baud",
    "  'The matrix has its roots in primitive arcade games...'",
    ""
  ],
  "3125352761": [
    "  ██████╗ ██████╗ ███████╗ █████╗ ████████╗",
    " ██╔════╝ ██╔══██╗██╔════╝██╔══██╗╚══██╔══╝",
    " ██║  ███╗██████╔╝█████╗  ███████║   ██║   ",
    " ██║   ██║██╔══██╗██╔══╝  ██╔══██║   ██║   ",
    " ╚██████╔╝██║  ██║███████╗██║  ██║   ██║   ",
    "  ╚═════╝ ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝   ╚═╝   ",
    " ███████╗███████╗ ██████╗ █████╗ ██████╗ ███████╗",
    " ██╔════╝██╔════╝██╔════╝██╔══██╗██╔══██╗██╔════╝",
    " █████╗  ███████╗██║     ███████║██████╔╝█████╗  ",
    " ██╔══╝  ╚════██║██║     ██╔══██║██╔═══╝ ██╔══╝  ",
    " ███████╗███████║╚██████╗██║  ██║██║     ███████╗",
    " ╚══════╝╚══════╝ ╚═════╝╚═╝  ╚═╝╚═╝     ╚══════╝",
    "",
    "═══════════════════════════════════════════════════════════",
    "    PIRATE Magazine Home Board | Est. June 1989           ",
    "    Running: PCBoard 14.1/E3 | 2400 Baud | Chicago, IL         ",
    "    Sysop: Maxx Cougar | 'Keepin' the dream alive'               ",
    "═══════════════════════════════════════════════════════════",
    "    We're PIRATES, not BOOTLEGGERS. Share, don't sell.    ",
    "═══════════════════════════════════════════════════════════",
    ""
  ],
  "3144320756": [
    "╔═══════════════════════════════════════════════════════════╗",
    "║  ▀█▀ █░█ █▀▀   █▀▄▀█ █▀▀ ▀█▀ ▄▀█ █░░   █▀ █░█ █▀█ █▀█  ║",
    "║  ░█░ █▀█ ██▄   █░▀░█ ██▄ ░█░ █▀█ █▄▄   ▄█ █▀█ █▄█ █▀▀  ║",
    "╠═══════════════════════════════════════════════════════════╣",
    "║  Hardware Hacking & Kernel Exploitation Hub               ║",
    "║  Running: WWIV (version undocumented) | 1200 Baud               ║",
    "║  Sysop: Taran King | Co-sysop: Knight Lightning                            ║",
    "╚═══════════════════════════════════════════════════════════╝",
    ""
  ],
  "4147894210": [
    "█▀▀ ▀▄▀ █▀▀ █▀▀ ▄▄ █▀█ █▀▀",
    "██▄ █░█ ██▄ █▄▄ ░░ █▀▀ █▄▄",
    "",
    "═══════════════════════════════════════════════════════════════════",
    "         The World's Largest BBS - 300 Lines - 100GB Storage       ",
    "═══════════════════════════════════════════════════════════════════",
    "  Running: Custom (Clipper)                 Baud Rate: 9600        ",
    "  Sysop: Bob Mahoney                        Milwaukee, WI          ",
    "  Online Users: 247 / 300                   Files: 1,892,441       ",
    "═══════════════════════════════════════════════════════════════════",
    ""
  ],
  "4153326106": [
    "╔══════════════════════════════════════════════════════════════╗",
    "║  ▀█▀ █░█ █▀▀   █░█░█ █▀▀ █░░ █░░                            ║",
    "║  ░█░ █▀█ ██▄   ▀▄▀▄▀ ██▄ █▄▄ █▄▄                            ║",
    "║                                                              ║",
    "║  Whole Earth 'Lectronic Link - The Heart of Hacker Culture  ║",
    "╠══════════════════════════════════════════════════════════════╣",
    "║  Running: PicoSpan on Unix | 2400 Baud | Sausalito, CA     ║",
    "║  'You own your own words'                                    ║",
    "╚══════════════════════════════════════════════════════════════╝",
    ""
  ],
  "4154943716": [
    "   ___  ___  ___  ___ ",
    "  / _ \\| _ )| _ )/ __|",
    " | (_) | _ \\| _ \\\\__ \\",
    "  \\___/|___/|___/|___/",
    "",
    "╔════════════════════════════════════════════╗",
    "║  Early California board - Circa 1980/81     ║",
    "║  Running: 8-bit micro BBS (reconstruction) | 300 Baud ║",
    "║  Sysop: Bernard                         ║",
    "╚════════════════════════════════════════════╝",
    ""
  ],
  "5169386722": [
    "╔══════════════════════════════════════════════════════════════════════╗",
    "║              P D S L O   /   H O U S E   O F   F I L E S             ║",
    "║            TheList Headquarters - Long Island - 1991-1992            ║",
    "║                         Sysop: James E. Toro                         ║",
    "╠══════════════════════════════════════════════════════════════════════╣",
    "║  Running: Custom BBS                           Baud Rate: 300        ║",
    "║  Sysop: James E. Toro                              Node: 1 of 1      ║",
    "║  Files: 1,247                                     Users: 847         ║",
    "╚══════════════════════════════════════════════════════════════════════╝",
    "",
    "Welcome to the House of Files.",
    "TheList is kept here. Historical number - do not dial.",
    ""
  ],
  "9148331171": [
    "    _____ _                                   _   _____                   _   ",
    "   / ____| |                                 | | |  ___|                 | |  ",
    "  | (___ | |__   ___ _ ____      _____   ___| | | |__ ___  _ __ ___  ___| |_ ",
    "   \\___ \\| '_ \\ / _ \\ '__\\ \\ /\\ / / _ \\ / _ \\ | |  __/ _ \\| '__/ _ \\/ __| __|",
    "   ____) | | | |  __/ |   \\ V  V / (_) | (_) | | | ||  __/| | |  __/\\__ \\ |_ ",
    "  |_____/|_| |_|\\___|_|    \\_/\\_/ \\___/ \\___/|_| |_| \\___||_|  \\___||___/\\__|",
    "",
    "═══════════════════════════════════════════════════════════════════════",
    "        The Original Phone Phreak Repository - Est. 1981               ",
    "        Sysop: Creative Cracker     |  Co-sysop: Bioc Agent 003             ",
    "        Blue Box Capital of America |  300 Baud                        ",
    "═══════════════════════════════════════════════════════════════════════",
    ""
  ],
  "7183618664": [
    "▀█▀ █░█ █▀▀   █▀█ █ ▀█▀ █▀",
    "░█░ █▀█ ██▄   █▀▀ █ ░█░ ▄█",
    "",
    "═══════════════════════════════════════════════════════",
    "   ⚠ ELITE WAREZ - PIRATE SOFTWARE - CRACKZ ⚠        ",
    "═══════════════════════════════════════════════════════",
    "   Running: Wildcat! @ 1200 Baud                 ",
    "   Sysop: The Fixer | Brooklyn, NY                    ",
    "   Latest Upload: crack_tools_v3.zip (2 hours ago)    ",
    "═══════════════════════════════════════════════════════",
    ""
  ],
  "7145228800": [
    "  ▀█▀ █░█ █▀▀   █▀█ █░█ ▀█▀ █▀▀ █▀█",
    "  ░█░ █▀█ ██▄   █▄█ █▄█ ░█░ ██▄ █▀▄",
    "  █░░ █ █▀▄▀█ █ ▀█▀ █▀",
    "  █▄▄ █ █░▀░█ █ ░█░ ▄█",
    "",
    "════════════════════════════════════════════════",
    "   PCBoard v14.5 | 1200 Baud | Orange County    ",
    "   [NOTICE: FICTIONAL RAID SCENARIO]           ",
    "   Historical Archive - Educational Purposes    ",
    "════════════════════════════════════════════════",
    ""
  ],
  "8158955733": [
    "  ███████╗██╗   ██╗ ██████╗ █████╗ ███╗   ███╗ ██████╗ ██████╗ ███████╗",
    "  ██╔════╝╚██╗ ██╔╝██╔════╝██╔══██╗████╗ ████║██╔═══██╗██╔══██╗██╔════╝",
    "  ███████╗ ╚████╔╝ ██║     ███████║██╔████╔██║██║   ██║██████╔╝█████╗  ",
    "  ╚════██║  ╚██╔╝  ██║     ██╔══██║██║╚██╔╝██║██║   ██║██╔══██╗██╔══╝  ",
    "  ███████║   ██║   ╚██████╗██║  ██║██║ ╚═╝ ██║╚██████╔╝██║  ██║███████╗",
    "  ╚══════╝   ╚═╝    ╚═════╝╚═╝  ╚═╝╚═╝     ╚═╝ ╚═════╝ ╚═╝  ╚═╝╚══════╝",
    "  ███████╗██╗     ██╗████████╗███████╗",
    "  ██╔════╝██║     ██║╚══██╔══╝██╔════╝",
    "  █████╗  ██║     ██║   ██║   █████╗  ",
    "  ██╔══╝  ██║     ██║   ██║   ██╔══╝  ",
    "  ███████╗███████╗██║   ██║   ███████╗",
    "  ╚══════╝╚══════╝╚═╝   ╚═╝   ╚══════╝",
    "",
    "═══════════════════════════════════════════════════════════",
    "    Elite Warez & Phreaking | Est. 1987                   ",
    "    Running: PCBoard v14.5 | 1200 Baud | Sycamore, IL     ",
    "    Sysop: Shadowhawk | Ratio: 1:5                        ",
    "═══════════════════════════════════════════════════════════",
    "    Elite access earned, not given. Prove yourself.       ",
    "═══════════════════════════════════════════════════════════",
    ""
  ],
  "8182805710": [
    "  ██████╗  █████╗  ██████╗██╗███████╗██╗ ██████╗",
    "  ██╔══██╗██╔══██╗██╔════╝██║██╔════╝██║██╔════╝",
    "  ██████╔╝███████║██║     ██║█████╗  ██║██║     ",
    "  ██╔═══╝ ██╔══██║██║     ██║██╔══╝  ██║██║     ",
    "  ██║     ██║  ██║╚██████╗██║██║     ██║╚██████╗",
    "  ╚═╝     ╚═╝  ╚═╝ ╚═════╝╚═╝╚═╝     ╚═╝ ╚═════╝",
    "   █████╗ ██╗     ██╗     ██╗ █████╗ ███╗   ██╗ ██████╗███████╗",
    "  ██╔══██╗██║     ██║     ██║██╔══██╗████╗  ██║██╔════╝██╔════╝",
    "  ███████║██║     ██║     ██║███████║██╔██╗ ██║██║     █████╗  ",
    "  ██╔══██║██║     ██║     ██║██╔══██║██║╚██╗██║██║     ██╔══╝  ",
    "  ██║  ██║███████╗███████╗██║██║  ██║██║ ╚████║╚██████╗███████╗",
    "  ╚═╝  ╚═╝╚══════╝╚══════╝╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝╚══════╝",
    "",
    "═══════════════════════════════════════════════════════════",
    "    West Coast LOD Division | PacBell COSMOS Access       ",
    "    Running: PCBoard v14.5 | 1200 Baud | Los Angeles, CA  ",
    "    Sysop: Lord Digital | BBScon Host December '89        ",
    "═══════════════════════════════════════════════════════════",
    ""
  ],
  "5124488950": [
    "  ██╗ ██████╗  ██████╗ ██████╗ ███╗   ███╗",
    "  ██║██╔═══██╗██╔════╝██╔═══██╗████╗ ████║",
    "  ██║██║   ██║██║     ██║   ██║██╔████╔██║",
    "  ██║██║   ██║██║     ██║   ██║██║╚██╔╝██║",
    "  ██║╚██████╔╝╚██████╗╚██████╔╝██║ ╚═╝ ██║",
    "  ╚═╝ ╚═════╝  ╚═════╝ ╚═════╝ ╚═╝     ╚═╝",
    "",
    "╔══════════════════════════════════════════════════════════════╗",
    "║  ██╗     ███████╗ ██████╗ ██╗ ██████╗ ███╗   ██╗           ║",
    "║  ██║     ██╔════╝██╔════╝ ██║██╔═══██╗████╗  ██║           ║",
    "║  ██║     █████╗  ██║  ███╗██║██║   ██║██╔██╗ ██║           ║",
    "║  ██║     ██╔══╝  ██║   ██║██║██║   ██║██║╚██╗██║           ║",
    "║  ███████╗███████╗╚██████╔╝██║╚██████╔╝██║ ╚████║           ║",
    "║  ╚══════╝╚══════╝ ╚═════╝ ╚═╝ ╚═════╝ ╚═╝  ╚═══╝           ║",
    "╠══════════════════════════════════════════════════════════════╣",
    "║   ██████╗ ███████╗    ██████╗  ██████╗  ██████╗ ███╗   ███╗║",
    "║  ██╔═══██╗██╔════╝    ██╔══██╗██╔═══██╗██╔═══██╗████╗ ████║║",
    "║  ██║   ██║█████╗      ██║  ██║██║   ██║██║   ██║██╔████╔██║║",
    "║  ██║   ██║██╔══╝      ██║  ██║██║   ██║██║   ██║██║╚██╔╝██║║",
    "║  ╚██████╔╝██║         ██████╔╝╚██████╔╝╚██████╔╝██║ ╚═╝ ██║║",
    "║   ╚═════╝ ╚═╝         ╚═════╝  ╚═════╝  ╚═════╝ ╚═╝     ╚═╝║",
    "╠══════════════════════════════════════════════════════════════╣",
    "║  LOD Headquarters | Est. 1984 | Technical Excellence        ║",
    "║  Running: WWIV v4.12 | 300 Baud | Austin, TX                ║",
    "║  Sysop: Lex Luthor | 'Knowledge is Power'                   ║",
    "╚══════════════════════════════════════════════════════════════╝",
    ""
  ],
  "9165550142": [
    "  ╔═══════════════════════════════════════════════════════════╗",
    "  ║  ░██████╗ █████╗  █████╗ ██████╗  █████╗ ███╗   ███╗     ║",
    "  ║  ██╔════╝██╔══██╗██╔══██╗██╔══██╗██╔══██╗████╗ ████║     ║",
    "  ║  ╚█████╗ ███████║██║  ╚═╝██████╔╝███████║██╔████╔██║     ║",
    "  ║  ░╚═══██╗██╔══██║██║  ██╗██╔══██╗██╔══██║██║╚██╔╝██║     ║",
    "  ║  ██████╔╝██║  ██║╚█████╔╝██║  ██║██║  ██║██║ ╚═╝ ██║     ║",
    "  ║  ╚═════╝ ╚═╝  ╚═╝ ╚════╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝     ╚═╝     ║",
    "  ║            ██████╗ ██████╗ ██╗██████╗  ██████╗ ███████╗  ║",
    "  ║            ██╔══██╗██╔══██╗██║██╔══██╗██╔════╝ ██╔════╝  ║",
    "  ║            ██████╔╝██████╔╝██║██║  ██║██║  ███╗█████╗    ║",
    "  ║            ██╔══██╗██╔══██╗██║██║  ██║██║   ██║██╔══╝    ║",
    "  ║            ██████╔╝██║  ██║██║██████╔╝╚██████╔╝███████╗  ║",
    "  ║            ╚═════╝ ╚═╝  ╚═╝╚═╝╚═════╝  ╚═════╝ ╚══════╝  ║",
    "  ╠═══════════════════════════════════════════════════════════╣",
    "  ║            ☮ NEUTRAL TERRITORY IN THE LOD/MOD WAR ☮       ║",
    "  ╠═══════════════════════════════════════════════════════════╣",
    "  ║  Running: Custom BBS v2.5 | 1200 Baud | Sacramento, CA    ║",
    "  ║  Sysop: Peacekeeper | Peace through Knowledge             ║",
    "  ║  FICTIONAL READING ROOM | All callers welcome              ║",
    "  ╠═══════════════════════════════════════════════════════════╣",
    "  ║  'The scene is bigger than any war. Together we rise.'    ║",
    "  ╚═══════════════════════════════════════════════════════════╝",
    ""
  ]
};

type BbsBoardSeed = Omit<BbsBoard, 'welcomeScreens' | 'sysopSchedule' | 'temper'>;

const BOARD_SEEDS: Record<string, BbsBoardSeed> = {
  "2013341507": {
    "name": "The Stronghold",
    "software": "8-Bit BBS",
    "era": "1984-1986",
    "baudRate": 1200,
    "sysop": "Slave Driver",
    "location": "Long Island, NY (516)",
    "lore": "Home of the Legion of Doom (LOD). Elite access only.",
    "faction": "LOD",
    "requirement": "archiveTutorial39Completed",
    "discoverable": false,
    "messageBoards": [
      {
        "name": "LOD Private",
        "description": "Members-only discussion",
        "access": "public",
        "messages": [
          {
            "from": "Lex Luthor",
            "to": "LOD Members",
            "subject": "Welcome to The Stronghold",
            "date": "07/04/1984",
            "body": [
              "This is our fortress. Elite access only.",
              "We are the Legion of Doom. We explore, we learn, we conquer.",
              "Share exploits, but never techniques publicly.",
              "Trust no one outside LOD. The feds are watching."
            ]
          },
          {
            "from": "Erik Bloodaxe",
            "to": "LOD Members",
            "subject": "Phrack Magazine Issue 7",
            "date": "09/25/1986",
            "body": [
              "New issue of Phrack is out with The Mentor's Hacker's Manifesto.",
              "Also has Hacking RSTS Part 1 and Trojan Horses in Unix.",
              "Knight Lightning did great work on Phrack World News.",
              "Download from Elite Files section."
            ]
          },
          {
            "from": "Acid Phreak",
            "to": "LOD Members",
            "subject": "RE: TRW Credit Database Access",
            "date": "02/22/1986",
            "body": [
              "Got root on the TRW mainframe via default CICS passwords.",
              "Full access to 90 million credit reports.",
              "This is SERIOUS - keep it within LOD only.",
              "Feds will flip if this leaks."
            ]
          },
          {
            "from": "Phiber Optik",
            "to": "Lex Luthor",
            "subject": "DMS-100 Switch Backdoor",
            "date": "05/08/1986",
            "body": [
              "Found a maintenance port on Northern Telecom switches.",
              "Telnet to port 23, default credentials still work on 40% of offices.",
              "Can reroute calls, tap lines, even crash the switch.",
              "This is power. Use it wisely."
            ]
          }
        ]
      },
      {
        "name": "Exploit Exchange",
        "description": "Zero-days and exploits",
        "access": "public",
        "messages": [
          {
            "from": "The Mentor",
            "to": "LOD Members",
            "subject": "VAX/VMS Buffer Overflow",
            "date": "11/12/1985",
            "body": [
              "Discovered a stack overflow in VMS MAIL command.",
              "Crafted input grants SYSTEM privileges.",
              "Tested on VAX 11/780 - 100% reliable.",
              "Code uploaded. Happy hunting."
            ]
          },
          {
            "from": "Sharp Razor",
            "to": "LOD Members",
            "subject": "Unix sendmail 8.6 Remote Root",
            "date": "03/15/1986",
            "body": [
              "sendmail has a nasty bug in the RCPT command.",
              "Pipe characters allow arbitrary shell execution.",
              "Works on 90% of Unix systems I've tested.",
              "This is apocalyptic. Keep it secret."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "LOD Manifestos",
        "description": "Official LOD documents",
        "files": [
          {
            "name": "lod_manifest.txt",
            "size": "23K",
            "uploader": "Lex Luthor",
            "date": "07/04/1984",
            "desc": "The Legion of Doom founding document"
          },
          {
            "name": "hacker_manifesto.txt",
            "size": "8K",
            "uploader": "The Mentor",
            "date": "01/08/1986",
            "desc": "The Conscience of a Hacker"
          },
          {
            "name": "phrack_07.txt",
            "size": "95K",
            "uploader": "Erik Bloodaxe",
            "date": "09/25/1986",
            "desc": "Phrack Volume One, Issue 7",
            "contentPath": "PHRACK/PHRACK-7.txt"
          }
        ]
      },
      {
        "name": "Elite Exploits",
        "description": "Members-only zero-days",
        "files": [
          {
            "name": "vms_overflow.c",
            "size": "12K",
            "uploader": "The Mentor",
            "date": "11/12/1985",
            "desc": "VAX/VMS privilege escalation exploit"
          },
          {
            "name": "sendmail_remote.sh",
            "size": "4K",
            "uploader": "Sharp Razor",
            "date": "03/15/1986",
            "desc": "Unix sendmail remote root exploit"
          },
          {
            "name": "dms100_backdoor.txt",
            "size": "18K",
            "uploader": "Phiber Optik",
            "date": "05/08/1986",
            "desc": "Northern Telecom switch access guide"
          },
          {
            "name": "erik_bloodaxe_notes.txt",
            "size": "45K",
            "uploader": "Erik Bloodaxe",
            "date": "12/20/1985",
            "desc": "Personal exploit research notes"
          },
          {
            "name": "lex_luthor_tools.zip",
            "size": "42K",
            "uploader": "Lex Luthor",
            "date": "09/09/1985",
            "desc": "LOD's private hacking toolkit"
          }
        ]
      },
      {
        "name": "Intelligence Reports",
        "description": "Target reconnaissance",
        "files": [
          {
            "name": "trw_access.doc",
            "size": "36K",
            "uploader": "Acid Phreak",
            "date": "02/22/1986",
            "desc": "TRW credit database infiltration report"
          },
          {
            "name": "cosmos_db_map.txt",
            "size": "40K",
            "uploader": "Erik Bloodaxe",
            "date": "08/30/1985",
            "desc": "AT&T COSMOS database schema"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "Lex Luthor",
        "location": "???",
        "lastCall": "Today 03:22",
        "calls": 6841,
        "status": "online"
      },
      {
        "handle": "Erik Bloodaxe",
        "location": "Texas",
        "lastCall": "Today 02:47",
        "calls": 5923,
        "status": "online"
      },
      {
        "handle": "Acid Phreak",
        "location": "NYC",
        "lastCall": "Today 01:15",
        "calls": 4782,
        "status": "offline"
      },
      {
        "handle": "Phiber Optik",
        "location": "NYC",
        "lastCall": "5 hours ago",
        "calls": 4156,
        "status": "offline"
      },
      {
        "handle": "The Mentor",
        "location": "Houston",
        "lastCall": "Yesterday",
        "calls": 3892,
        "status": "offline"
      },
      {
        "handle": "Sharp Razor",
        "location": "Atlanta",
        "lastCall": "2 days ago",
        "calls": 2341,
        "status": "offline"
      }
    ],
    "family": "eightbit",
    "historicalStatus": "reconstruction",
    "sourceNote": "Historical-fiction homage. Phrack 6 reports Stronghold East ran on an Apple //e and Phrack 32/43 name Slave Driver as its sysop/cosysop (516 area); the exact software package is undocumented and this entry is a reconstruction. The 201-334-1507 number is unverified - do not dial."
  },
  "2019571976": {
    "name": "The Underground",
    "software": "Telegard",
    "era": "1987-1990",
    "baudRate": 1200,
    "sysop": "Night Stalker",
    "location": "Newark, NJ",
    "lore": "East Coast elite. LOD affiliates and carding.",
    "faction": "LOD",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "Legion Territory",
        "description": "LOD affiliated discussions",
        "access": "public",
        "messages": [
          {
            "from": "Terminus",
            "to": "LOD Members",
            "subject": "New York Telco Intel",
            "date": "09/14/1989",
            "body": [
              "Got access to NYNEX ESS switching manuals.",
              "Complete documentation on 1AESS systems.",
              "This is the holy grail for tandem routing.",
              "LOD members only - do not redistribute."
            ]
          },
          {
            "from": "Erik Bloodaxe",
            "to": "All",
            "subject": "RE: MOD Skript Kiddies",
            "date": "09/28/1989",
            "body": [
              "These MOD punks don't know real hacking.",
              "They're just using our tools and exploits.",
              "LOD pioneered this scene - show some respect.",
              "War is coming if they don't back down."
            ]
          }
        ]
      },
      {
        "name": "Carding & Fraud",
        "description": "Credit card discussion",
        "access": "public",
        "messages": [
          {
            "from": "Master Carder",
            "to": "All",
            "subject": "AmEx Gold Cards - New Algo",
            "date": "10/03/1989",
            "body": [
              "Cracked the new AmEx card number algorithm.",
              "Can generate valid Gold card numbers.",
              "Verification database is the real challenge.",
              "Use for verification testing only."
            ]
          },
          {
            "from": "Blue Archer",
            "to": "All",
            "subject": "WARNING: Increased Security",
            "date": "10/10/1989",
            "body": [
              "Banks are implementing new fraud detection.",
              "Neural networks analyzing purchase patterns.",
              "Keep transactions small and local.",
              "Heat is on - be careful out there."
            ]
          }
        ]
      },
      {
        "name": "Underground News",
        "description": "Scene intel and updates",
        "access": "public",
        "messages": [
          {
            "from": "Terminus",
            "to": "All",
            "subject": "Welcome to The Underground",
            "date": "08/01/1989",
            "body": [
              "This board is for serious hackers only.",
              "No script kiddies, no posers, no feds.",
              "Contribute or get lost.",
              "- Terminus"
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "LOD Technical Journals",
        "description": "Legion of Doom publications",
        "files": [
          {
            "name": "lod_tech_journal_1.txt",
            "size": "234K",
            "uploader": "Lex Luthor",
            "date": "01/01/1987",
            "desc": "LOD Technical Journal Issue 1",
            "contentPath": "LOD/lod-1.txt"
          },
          {
            "name": "lod_tech_journal_2.txt",
            "size": "267K",
            "uploader": "Lex Luthor",
            "date": "05/15/1987",
            "desc": "LOD Technical Journal Issue 2",
            "contentPath": "LOD/lod-2.txt"
          },
          {
            "name": "nynex_ess_manual.pdf",
            "size": "88K",
            "uploader": "Terminus",
            "date": "09/14/1989",
            "desc": "NYNEX ESS switching system manual"
          }
        ]
      },
      {
        "name": "Carding Tools",
        "description": "Credit card utilities",
        "files": [
          {
            "name": "amex_card_gen.exe",
            "size": "18K",
            "uploader": "Master Carder",
            "date": "10/03/1989",
            "desc": "AmEx card number generator"
          },
          {
            "name": "card_bin_database.txt",
            "size": "89K",
            "uploader": "Blue Archer",
            "date": "09/22/1989",
            "desc": "Bank identification number database"
          },
          {
            "name": "fraud_prevention.txt",
            "size": "34K",
            "uploader": "Blue Archer",
            "date": "10/10/1989",
            "desc": "Avoiding fraud detection systems"
          }
        ]
      },
      {
        "name": "Exploit Collection",
        "description": "Hacking tools and exploits",
        "files": [
          {
            "name": "unix_rootkit_v2.tar.gz",
            "size": "84K",
            "uploader": "Terminus",
            "date": "08/15/1989",
            "desc": "Unix rootkit for persistent access"
          },
          {
            "name": "vax_vms_exploits.txt",
            "size": "45K",
            "uploader": "Erik Bloodaxe",
            "date": "09/05/1989",
            "desc": "VAX/VMS vulnerability collection"
          }
        ]
      },
      {
        "name": "☆ LOD SECRET STASH ☆",
        "description": "Legion of Doom classified archives",
        "requirement": "LOD_SECRET_STASH",
        "files": [
          {
            "name": "master_tandem_map.txt",
            "size": "90K",
            "uploader": "Lex Luthor",
            "date": "CLASSIFIED",
            "desc": "Complete AT&T tandem routing database - EYES ONLY"
          },
          {
            "name": "nsa_backdoor_list.txt",
            "size": "72K",
            "uploader": "Terminus",
            "date": "CLASSIFIED",
            "desc": "Government backdoors in commercial systems"
          },
          {
            "name": "lod_master_exploit_db.zip",
            "size": "90K",
            "uploader": "Erik Bloodaxe",
            "date": "CLASSIFIED",
            "desc": "LOD master exploit collection (1984-1989)"
          },
          {
            "name": "level_{{LEVEL}}_kernel_bypass.asm",
            "size": "67K",
            "uploader": "The Mentor",
            "date": "CLASSIFIED",
            "desc": "Kernel exploit for Level {{LEVEL}} - GAME BREAKING"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "Terminus",
        "location": "Newark, NJ",
        "lastCall": "Today 18:34",
        "calls": 8234,
        "status": "online"
      },
      {
        "handle": "Erik Bloodaxe",
        "location": "Houston, TX",
        "lastCall": "Today 16:22",
        "calls": 7123,
        "status": "online"
      },
      {
        "handle": "Blue Archer",
        "location": "Boston, MA",
        "lastCall": "Today 14:45",
        "calls": 6421,
        "status": "offline"
      },
      {
        "handle": "Master Carder",
        "location": "Philadelphia, PA",
        "lastCall": "5 hours ago",
        "calls": 5234,
        "status": "offline"
      },
      {
        "handle": "Lex Luthor",
        "location": "Miami, FL",
        "lastCall": "Yesterday",
        "calls": 9234,
        "status": "offline"
      }
    ],
    "family": "renegade",
    "historicalStatus": "reconstruction",
    "sourceNote": "The Underground is named in Phrack 7 (sysop Night Stalker), but its software is undocumented. Telegard, the Renegade precursor, is a period reconstruction for 1987-1990; traffic is fiction. Do not dial."
  },
  "2026539911": {
    "name": "FBI Sting",
    "software": "Renegade",
    "era": "1991-1993",
    "baudRate": 2400,
    "sysop": "Agent_Smith",
    "location": "Quantico, VA",
    "lore": "Operation Sun Devil honeypot. DO NOT ENTER.",
    "isTrap": true,
    "trapEffect": "IMMEDIATE_ANI_LOG",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "Totally Legit Hacking",
        "description": "Definitely not a trap",
        "access": "public",
        "messages": [
          {
            "from": "Agent_Smith",
            "to": "All",
            "subject": "Free Exploits Here!",
            "date": "05/08/1992",
            "body": [
              "Welcome fellow hackers!",
              "Share your best exploits and credit card numbers here.",
              "We are definitely not the FBI.",
              "Please include your real name and address when registering."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "Legitimate Tools",
        "description": "100% not a trap",
        "files": [
          {
            "name": "legitimate_hacking_tools.zip",
            "size": "666K",
            "uploader": "Agent_Smith",
            "date": "05/08/1992",
            "desc": "Totally real hacking tools (not a virus)"
          },
          {
            "name": "definitely_not_a_trap.txt",
            "size": "1K",
            "uploader": "Agent_Smith",
            "date": "05/08/1992",
            "desc": "Trust us, this is legit"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "Agent_Smith",
        "location": "Quantico, VA",
        "lastCall": "Always",
        "calls": 9999,
        "status": "online"
      },
      {
        "handle": "Totally_Real_Hacker",
        "location": "Langley, VA",
        "lastCall": "Always",
        "calls": 9999,
        "status": "online"
      }
    ],
    "family": "renegade",
    "historicalStatus": "fictional",
    "sourceNote": "Fictional FBI honeypot. Renegade dates from June 1991, so this board is placed in 1991-1993. Do not dial."
  },
  "2123944449": {
    "name": "The Toll Center",
    "software": "PCBoard",
    "era": "1987-1990",
    "baudRate": 1200,
    "sysop": "Red Knight",
    "location": "New York, NY",
    "lore": "2600 Magazine's De Toll Center, run by Red Knight — the board where Acid Phreak, Phiber Optik and Scorpion met before MOD formed. In-game MOD command framing is fiction.",
    "faction": "MOD",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "MOD Command",
        "description": "Masters of Deception leadership",
        "access": "public",
        "messages": [
          {
            "from": "Phiber Optik",
            "to": "MOD",
            "subject": "Welcome to The Toll Center",
            "date": "06/01/1989",
            "body": [
              "This is MOD territory. NYNEX is our playground.",
              "We don't share knowledge with script kiddies.",
              "Elite status is earned through skill and loyalty.",
              "Show us what you've got or get lost."
            ]
          },
          {
            "from": "Scorpion",
            "to": "MOD",
            "subject": "Tandem Stacking Technique",
            "date": "07/15/1989",
            "body": [
              "Perfected the tandem stacking exploit.",
              "Can route calls through multiple switches for free.",
              "NYNEX is clueless - we own their network.",
              "Tutorial uploaded for MOD members only."
            ]
          }
        ]
      },
      {
        "name": "NYNEX Exploitation",
        "description": "New York telephone hacking",
        "access": "public",
        "messages": [
          {
            "from": "Acid Phreak",
            "to": "All",
            "subject": "COSMOS Access Update",
            "date": "08/22/1989",
            "body": [
              "Got new COSMOS credentials this week.",
              "Can modify Class of Service on any line in NYC.",
              "Turn payphones into free phones instantly.",
              "This is why MOD runs New York."
            ]
          },
          {
            "from": "HAC",
            "to": "All",
            "subject": "5ESS Switch Root Access",
            "date": "09/10/1989",
            "body": [
              "Gained root access to a 5ESS switch in Brooklyn.",
              "Complete control over call routing in that CO.",
              "Can intercept calls, redirect, whatever we want.",
              "LOD wishes they had this level of access."
            ]
          }
        ]
      },
      {
        "name": "The War Room",
        "description": "LOD vs MOD conflict",
        "access": "public",
        "messages": [
          {
            "from": "Netw1z",
            "to": "All",
            "subject": "RE: LOD Old Guard",
            "date": "09/28/1989",
            "body": [
              "LOD thinks they're the original elite.",
              "But they're stuck in the 80s with their blue boxes.",
              "MOD is the new generation - we own digital switches.",
              "The future belongs to us, not them."
            ]
          },
          {
            "from": "Outlaw",
            "to": "All",
            "subject": "Phiber vs Lex Luthor",
            "date": "10/05/1989",
            "body": [
              "The tension between Phiber and Lex is escalating.",
              "Phiber left LOD because they were too conservative.",
              "MOD is about action, not just documentation.",
              "War is inevitable at this point."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "MOD History",
        "description": "How the New York crowd found each other",
        "files": [
          {
            "name": "de_toll_center_notes.txt",
            "size": "18K",
            "uploader": "Red Knight",
            "date": "06/01/1989",
            "desc": "Notes on the 2600 board where the future MOD crowd met"
          },
          {
            "name": "mod_founding_faq.txt",
            "size": "24K",
            "uploader": "Scorpion",
            "date": "07/01/1989",
            "desc": "An early FAQ from the New York crowd"
          },
          {
            "name": "mod_reading_list.txt",
            "size": "12K",
            "uploader": "Phiber Optik",
            "date": "08/01/1989",
            "desc": "What the would-be MOD crowd was reading"
          }
        ]
      },
      {
        "name": "MOD Techniques",
        "description": "Elite MOD exploits",
        "files": [
          {
            "name": "tandem_stacking_guide.txt",
            "size": "45K",
            "uploader": "Scorpion",
            "date": "07/15/1989",
            "desc": "Tandem stacking for free calls"
          },
          {
            "name": "nynex_cosmos_access.txt",
            "size": "34K",
            "uploader": "Acid Phreak",
            "date": "08/22/1989",
            "desc": "COSMOS database access methods"
          },
          {
            "name": "5ess_root_exploit.txt",
            "size": "67K",
            "uploader": "HAC",
            "date": "09/10/1989",
            "desc": "5ESS switch root access technique"
          }
        ]
      },
      {
        "name": "War Intel",
        "description": "LOD vs MOD intelligence",
        "files": [
          {
            "name": "lod_weaknesses.txt",
            "size": "23K",
            "uploader": "Phiber Optik",
            "date": "09/15/1989",
            "desc": "Analysis of LOD vulnerabilities"
          },
          {
            "name": "mod_manifesto.txt",
            "size": "15K",
            "uploader": "Scorpion",
            "date": "06/01/1989",
            "desc": "MOD philosophy and goals"
          }
        ]
      },
      {
        "name": "NYC Telco Maps",
        "description": "New York infrastructure",
        "files": [
          {
            "name": "nynex_central_offices.txt",
            "size": "89K",
            "uploader": "Netw1z",
            "date": "07/22/1989",
            "desc": "NYNEX CO locations and types"
          },
          {
            "name": "manhattan_switch_map.pdf",
            "size": "88K",
            "uploader": "Outlaw",
            "date": "08/15/1989",
            "desc": "Manhattan switching office map"
          }
        ]
      },
      {
        "name": "☆ MOD SECRET STASH ☆",
        "description": "Masters of Deception classified archives",
        "requirement": "MOD_SECRET_STASH",
        "files": [
          {
            "name": "mod_switch_roster.txt",
            "size": "64K",
            "uploader": "Phiber Optik",
            "date": "10/29/1989",
            "desc": "MOD switch-access roster and callout list"
          },
          {
            "name": "nynex_tandem_keys.txt",
            "size": "82K",
            "uploader": "Scorpion",
            "date": "11/02/1989",
            "desc": "NYNEX tandem routing notes"
          },
          {
            "name": "mod_stash_archive.zip",
            "size": "88K",
            "uploader": "The Plague",
            "date": "07/15/1990",
            "desc": "MOD internal archive dump"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "Phiber Optik",
        "location": "New York, NY",
        "lastCall": "Today 23:12",
        "calls": 11234,
        "status": "online"
      },
      {
        "handle": "Scorpion",
        "location": "New York, NY",
        "lastCall": "Today 22:45",
        "calls": 9823,
        "status": "online"
      },
      {
        "handle": "Acid Phreak",
        "location": "New York, NY",
        "lastCall": "Today 21:22",
        "calls": 8934,
        "status": "online"
      },
      {
        "handle": "HAC",
        "location": "Brooklyn, NY",
        "lastCall": "Today 19:45",
        "calls": 7421,
        "status": "offline"
      },
      {
        "handle": "Netw1z",
        "location": "Queens, NY",
        "lastCall": "4 hours ago",
        "calls": 6234,
        "status": "offline"
      },
      {
        "handle": "Outlaw",
        "location": "Bronx, NY",
        "lastCall": "Yesterday",
        "calls": 5421,
        "status": "offline"
      }
    ],
    "family": "pcboard",
    "historicalStatus": "reconstruction",
    "sourceNote": "Historic board name from Phrack 36: 2600 Magazine's De Toll Center, run by Red Knight, where Acid Phreak, Phiber Optik and Scorpion met before MOD formed; Red Knight joined MOD in July 1990 and the board went down weeks later. This entry is a period reconstruction with fictional traffic and MOD framing; do not dial."
  },
  "2128611224": {
    "name": "The Plague's Board",
    "software": "Renegade",
    "era": "1991-1993",
    "baudRate": 1200,
    "sysop": "The Plague",
    "location": "New York, NY",
    "lore": "MOD private elite board. Invitation only. Virus research.",
    "faction": "MOD",
    "requirement": "MOD_STANDING_30",
    "discoverable": false,
    "messageBoards": [
      {
        "name": "MOD Inner Circle",
        "description": "Top secret MOD operations",
        "access": "public",
        "messages": [
          {
            "from": "The Plague",
            "to": "MOD Elite",
            "subject": "Private Board Rules",
            "date": "08/01/1991",
            "body": [
              "This board is MOD elite only.",
              "What is discussed here stays here.",
              "We're working on projects LOD can't even imagine.",
              "Trust no one outside this circle."
            ]
          },
          {
            "from": "Corrupt",
            "to": "Elite",
            "subject": "Operation Shockwave Planning",
            "date": "10/01/1991",
            "body": [
              "Planning major operation against LOD boards.",
              "Will deface their sites and steal their files.",
              "Show them who really runs the underground.",
              "Details at the IRL meetup next week."
            ]
          }
        ]
      },
      {
        "name": "Virus Research",
        "description": "Malware development",
        "access": "public",
        "messages": [
          {
            "from": "The Plague",
            "to": "All",
            "subject": "Jerusalem Virus Analysis",
            "date": "09/15/1991",
            "body": [
              "Analyzed the Jerusalem virus payload.",
              "Activates on Friday the 13th.",
              "Elegant code - we can learn from this.",
              "Building improved version for 'research'."
            ]
          },
          {
            "from": "Dark Avenger",
            "to": "All",
            "subject": "Polymorphic Engine",
            "date": "10/10/1991",
            "body": [
              "Working on polymorphic virus engine.",
              "Changes signature with each infection.",
              "Antivirus software will be useless.",
              "This is the future of malware."
            ]
          }
        ]
      },
      {
        "name": "Black Ops",
        "description": "Questionable activities",
        "access": "public",
        "messages": [
          {
            "from": "Corrupt",
            "to": "All",
            "subject": "LOD Board Recon",
            "date": "09/20/1991",
            "body": [
              "Mapped all LOD affiliated boards.",
              "Found vulnerabilities in their security.",
              "Operation Shockwave is ready to launch.",
              "Waiting for Phiber's go-ahead."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "Virus Collection",
        "description": "Malware samples and source",
        "files": [
          {
            "name": "jerusalem_virus.asm",
            "size": "34K",
            "uploader": "The Plague",
            "date": "09/15/1991",
            "desc": "Jerusalem virus source code"
          },
          {
            "name": "polymorphic_engine.asm",
            "size": "45K",
            "uploader": "Dark Avenger",
            "date": "10/10/1991",
            "desc": "Polymorphic virus engine"
          },
          {
            "name": "brain_virus.asm",
            "size": "23K",
            "uploader": "The Plague",
            "date": "08/22/1991",
            "desc": "Brain virus (first PC virus) source"
          }
        ]
      },
      {
        "name": "Operation Shockwave",
        "description": "LOD attack plans",
        "files": [
          {
            "name": "lod_board_recon.txt",
            "size": "56K",
            "uploader": "Corrupt",
            "date": "09/20/1991",
            "desc": "LOD board vulnerabilities"
          },
          {
            "name": "attack_timeline.txt",
            "size": "12K",
            "uploader": "Phiber Optik",
            "date": "10/05/1991",
            "desc": "Operation timeline and targets"
          }
        ]
      },
      {
        "name": "MOD Elite Files",
        "description": "Top secret techniques",
        "files": [
          {
            "name": "switch_backdoors.txt",
            "size": "78K",
            "uploader": "Phiber Optik",
            "date": "09/01/1991",
            "desc": "Persistent backdoors in NYNEX switches"
          },
          {
            "name": "level_{{LEVEL}}_aslr_bypass.txt",
            "size": "34K",
            "uploader": "HAC",
            "date": "10/12/1991",
            "desc": "ASLR bypass technique for Level {{LEVEL}}"
          }
        ]
      },
      {
        "name": "☆ MOD SECRET STASH ☆",
        "description": "Masters of Deception classified archives",
        "requirement": "MOD_SECRET_STASH",
        "files": [
          {
            "name": "phiber_case_notes.txt",
            "size": "72K",
            "uploader": "Phiber Optik",
            "date": "09/15/1991",
            "desc": "Case notes passed around after the January 1990 visits"
          },
          {
            "name": "mod_legal_watch.txt",
            "size": "84K",
            "uploader": "The Plague",
            "date": "10/20/1991",
            "desc": "Counsel list and court dates to watch"
          },
          {
            "name": "switch_root_kit.zip",
            "size": "88K",
            "uploader": "HAC",
            "date": "11/05/1991",
            "desc": "5ESS maintenance-shell toolkit"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "The Plague",
        "location": "New York, NY",
        "lastCall": "Today 23:45",
        "calls": 8234,
        "status": "online"
      },
      {
        "handle": "Corrupt",
        "location": "New York, NY",
        "lastCall": "Today 22:12",
        "calls": 7123,
        "status": "online"
      },
      {
        "handle": "Dark Avenger",
        "location": "Sofia, Bulgaria",
        "lastCall": "Today 15:34",
        "calls": 5421,
        "status": "offline"
      },
      {
        "handle": "Phiber Optik",
        "location": "New York, NY",
        "lastCall": "2 hours ago",
        "calls": 9234,
        "status": "offline"
      }
    ],
    "family": "renegade",
    "historicalStatus": "fictional",
    "sourceNote": "Fictional MOD board. Renegade dates from June 1991, so this board is placed in 1991-1993. Do not dial."
  },
  "3104740421": {
    "name": "Shadowland",
    "software": "WWIV",
    "era": "1987-1990",
    "baudRate": 2400,
    "sysop": "The ShadowMaster",
    "location": "Colorado (303)",
    "lore": "Colorado cyberpunk board named in Phrack 42/43; software and era framing are reconstruction.",
    "reward": "LEVEL_39_ENCRYPTION_KEY",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "Cyberpunk Culture",
        "description": "Gibson, Sterling, and the movement",
        "access": "public",
        "messages": [
          {
            "from": "Neuromancer",
            "to": "All",
            "subject": "The Matrix Has You",
            "date": "04/15/1988",
            "body": [
              "Read William Gibson's Neuromancer if you haven't.",
              "The matrix is real - we're living in it now.",
              "Cyberspace is not the future - it's the present.",
              "Welcome to Shadowland."
            ]
          }
        ]
      },
      {
        "name": "MOD Intel",
        "description": "Masters of Deception",
        "access": "public",
        "messages": [
          {
            "from": "Corrupt",
            "to": "All",
            "subject": "RE: LOD vs MOD War",
            "date": "09/12/1989",
            "body": [
              "The war with LOD is heating up.",
              "They think they own the underground.",
              "MOD will show them what elite really means.",
              "No name for it yet, but the New York crowd is just getting started."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "Encryption Tools",
        "description": "Crypto and security",
        "files": [
          {
            "name": "encryption_key_level{{LEVEL}}.txt",
            "size": "4K",
            "uploader": "CipherPunk",
            "date": "06/15/1989",
            "desc": "Encryption bypass for Level {{LEVEL}}"
          },
          {
            "name": "neuromancer_references.doc",
            "size": "89K",
            "uploader": "Neuromancer",
            "date": "04/15/1988",
            "desc": "Cyberpunk literature references"
          },
          {
            "name": "mod_intel.txt",
            "size": "34K",
            "uploader": "Corrupt",
            "date": "09/12/1989",
            "desc": "Masters of Deception intelligence report"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "Neuromancer",
        "location": "Los Angeles, CA",
        "lastCall": "Today 02:34",
        "calls": 4892,
        "status": "online"
      },
      {
        "handle": "Corrupt",
        "location": "NYC",
        "lastCall": "Today 01:42",
        "calls": 3764,
        "status": "online"
      },
      {
        "handle": "CipherPunk",
        "location": "San Francisco, CA",
        "lastCall": "Yesterday",
        "calls": 2341,
        "status": "offline"
      }
    ],
    "family": "wwiv",
    "historicalStatus": "reconstruction",
    "sourceNote": "Historical-fiction homage. Phrack 42 calls Shadowland a Colorado board and Phrack 43 names The ShadowMaster as sysop (303); no source ties it to WWIV, so the software and era framing are reconstruction. The in-game 310-474-0421 number is an unverified stand-in - do not dial. Its MOD Intel board is faction-adjacent scene gossip; Shadowland is neutral and carries no standing ledger."
  },
  "3125352761": {
    "name": "Great Escape",
    "software": "PCBoard",
    "era": "1987-1990",
    "baudRate": 2400,
    "sysop": "Maxx Cougar",
    "location": "Chicago, IL",
    "lore": "Pirate Magazine's home board, listed in PIRATE-1. Warez central & cracking tutorials.",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "Pirate Philosophy",
        "description": "Ethics and community",
        "access": "public",
        "messages": [
          {
            "from": "Jedi",
            "to": "All",
            "subject": "Welcome to the Great Escape",
            "date": "06/15/1989",
            "body": [
              "This is the home board for PIRATE magazine.",
              "We believe in sharing knowledge, not bootlegging.",
              "Read our manifesto in the files section.",
              "Keep the dream alive. - Jedi"
            ]
          },
          {
            "from": "Spanky",
            "to": "All",
            "subject": "Pirates vs Bootleggers",
            "date": "07/22/1989",
            "body": [
              "Remember: Pirates SHARE, Bootleggers SELL.",
              "We're hobbyists, not criminals.",
              "If you're selling warez, you're not welcome here.",
              "This is about freedom of information."
            ]
          },
          {
            "from": "Hatchet Molly",
            "to": "All",
            "subject": "RE: Software Publishers",
            "date": "08/14/1989",
            "body": [
              "The $4 billion piracy claim is propaganda.",
              "Most of us wouldn't buy this stuff anyway.",
              "Piracy is actually free advertising for quality software.",
              "We buy what we use - that's the pirate code."
            ]
          }
        ]
      },
      {
        "name": "Warez Trading Floor",
        "description": "Latest releases and requests",
        "access": "public",
        "messages": [
          {
            "from": "Maxx Cougar",
            "to": "All",
            "subject": "Leisure Suit Larry 3 - CRACKED",
            "date": "09/01/1989",
            "body": [
              "Just cracked the latest Sierra adventure game.",
              "Removed the age verification nonsense.",
              "Download from Warez section.",
              "Enjoy! - Maxx"
            ]
          },
          {
            "from": "Chris Robin",
            "to": "All",
            "subject": "WANTED: WordPerfect 5.1",
            "date": "09/12/1989",
            "body": [
              "Anyone got WP 5.1 with docs?",
              "Will trade Lotus 1-2-3 r3.0 + manual scans.",
              "Call me on Underground: (201) 957-1976"
            ]
          },
          {
            "from": "The Man",
            "to": "All",
            "subject": "Cracking Tutorial Series",
            "date": "10/05/1989",
            "body": [
              "Starting a tutorial series on copy protection.",
              "Part 1: Understanding disk encryption schemes.",
              "Part 2: Defeating hardware dongles.",
              "Files uploaded to Tutorial section."
            ]
          }
        ]
      },
      {
        "name": "BBS Network News",
        "description": "Scene happenings and gossip",
        "access": "public",
        "messages": [
          {
            "from": "Knight Lightning",
            "to": "All",
            "subject": "Phrack Issue 27 Released",
            "date": "06/20/1989",
            "body": [
              "New Phrack is out on Metal Shop.",
              "Part two of the COSMOS switching systems file is in it.",
              "Also an NUA list for Datex-P and X.25 networks.",
              "Required reading for phreaks."
            ]
          },
          {
            "from": "Taran King",
            "to": "All",
            "subject": "Sycamore Elite Back Online",
            "date": "10/01/1989",
            "body": [
              "Sycamore Elite is back up after the raid scare.",
              "New sysop, same great content.",
              "Call (815) 895-5733 for access.",
              "Password: WAREZ4LIFE"
            ]
          },
          {
            "from": "Flint",
            "to": "All",
            "subject": "Pacific Alliance BBScon",
            "date": "10/15/1989",
            "body": [
              "Pacific Alliance hosting BBScon in December.",
              "Meet other sysops and elite users IRL.",
              "LA area - call (818) 280-5710 for details.",
              "Bring your best warez on 5.25 floppies."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "PIRATE Magazine",
        "description": "Official publication archives",
        "files": [
          {
            "name": "pirate_vol1_issue1.txt",
            "size": "45K",
            "uploader": "Jedi",
            "date": "06/15/1989",
            "desc": "First issue - philosophy and ethics",
            "contentPath": "pirate-1.txt"
          },
          {
            "name": "pirate_manifesto.txt",
            "size": "12K",
            "uploader": "Spanky",
            "date": "06/20/1989",
            "desc": "Why software ownership is bad for society"
          },
          {
            "name": "copyright_law_analysis.txt",
            "size": "34K",
            "uploader": "Chris Robin",
            "date": "07/01/1989",
            "desc": "Legal analysis of piracy laws"
          }
        ]
      },
      {
        "name": "Cracked Warez",
        "description": "Latest releases",
        "files": [
          {
            "name": "leisure_larry_3_crk.zip",
            "size": "1.2M",
            "uploader": "Maxx Cougar",
            "date": "09/01/1989",
            "desc": "Leisure Suit Larry 3 - Sierra AGI crack"
          },
          {
            "name": "wordperfect_5.1.zip",
            "size": "2.4M",
            "uploader": "Jim Richards",
            "date": "09/15/1989",
            "desc": "WordPerfect 5.1 with doc scans"
          },
          {
            "name": "lotus_123_r3.zip",
            "size": "1.8M",
            "uploader": "Chris Robin",
            "date": "08/22/1989",
            "desc": "Lotus 1-2-3 Release 3.0"
          },
          {
            "name": "autocad_r10.zip",
            "size": "3.1M",
            "uploader": "The Man",
            "date": "10/12/1989",
            "desc": "AutoCAD R10 - dongle removed"
          }
        ]
      },
      {
        "name": "Cracking Tutorials",
        "description": "Learn the art",
        "files": [
          {
            "name": "crack_tutorial_pt1.txt",
            "size": "28K",
            "uploader": "The Man",
            "date": "10/05/1989",
            "desc": "Disk encryption schemes explained"
          },
          {
            "name": "crack_tutorial_pt2.txt",
            "size": "31K",
            "uploader": "The Man",
            "date": "10/12/1989",
            "desc": "Hardware dongle bypass techniques"
          },
          {
            "name": "debug_guide.txt",
            "size": "19K",
            "uploader": "Hatchet Molly",
            "date": "09/08/1989",
            "desc": "Using DEBUG.EXE for copy protection"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "Jedi",
        "location": "Chicago, IL",
        "lastCall": "Today 14:22",
        "calls": 6234,
        "status": "online"
      },
      {
        "handle": "Spanky",
        "location": "Chicago, IL",
        "lastCall": "Today 13:08",
        "calls": 5892,
        "status": "online"
      },
      {
        "handle": "Hatchet Molly",
        "location": "Milwaukee, WI",
        "lastCall": "Today 11:42",
        "calls": 4521,
        "status": "offline"
      },
      {
        "handle": "Chris Robin",
        "location": "DeKalb, IL",
        "lastCall": "2 hours ago",
        "calls": 3764,
        "status": "offline"
      },
      {
        "handle": "Maxx Cougar",
        "location": "Chicago, IL",
        "lastCall": "Yesterday",
        "calls": 4123,
        "status": "offline"
      },
      {
        "handle": "The Man",
        "location": "Evanston, IL",
        "lastCall": "Today 09:15",
        "calls": 5234,
        "status": "offline"
      },
      {
        "handle": "Knight Lightning",
        "location": "St. Louis, MO",
        "lastCall": "3 days ago",
        "calls": 2341,
        "status": "offline"
      },
      {
        "handle": "Taran King",
        "location": "St. Louis, MO",
        "lastCall": "5 days ago",
        "calls": 1892,
        "status": "offline"
      }
    ],
    "family": "pcboard",
    "historicalStatus": "reconstruction",
    "sourceNote": "Historical-fiction homage. PIRATE-1 lists Great Escape at (312) 535-2761 as the PIRATE home board; the PCBoard package and traffic here are a period reconstruction. Do not dial."
  },
  "3144320756": {
    "name": "The Metal Shop",
    "software": "WWIV",
    "era": "1984-1986",
    "baudRate": 1200,
    "sysop": "Taran King (co-sysop Knight Lightning)",
    "location": "St. Louis, MO",
    "lore": "Technical hub for hardware hacking and kernel exploitation.",
    "reward": "LEVEL_44_OFFSET",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "Kernel Exploits",
        "description": "Low-level system hacking",
        "access": "public",
        "messages": [
          {
            "from": "MetalHead",
            "to": "All",
            "subject": "x86 Protected Mode Ring 0",
            "date": "05/15/1985",
            "body": [
              "Finally got ring 0 access on 386 processors.",
              "GDT manipulation is the key.",
              "Full write-up in files section."
            ]
          }
        ]
      },
      {
        "name": "Hardware Mods",
        "description": "Physical device modifications",
        "access": "public",
        "messages": [
          {
            "from": "Solder King",
            "to": "All",
            "subject": "Hardwire JTAG Access",
            "date": "08/22/1985",
            "body": [
              "Exposed JTAG pins on Motorola boards.",
              "Direct memory access via boundary scan.",
              "Game changer for embedded systems."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "Exploit Code",
        "description": "Kernel and system exploits",
        "files": [
          {
            "name": "kernel_exploit_level{{LEVEL}}.txt",
            "size": "45K",
            "uploader": "MetalHead",
            "date": "05/15/1985",
            "desc": "Ring 0 privilege escalation for Level {{LEVEL}}"
          },
          {
            "name": "memory_offset_0xDEADBEEF.doc",
            "size": "23K",
            "uploader": "MemDiver",
            "date": "07/10/1985",
            "desc": "Critical memory offset documentation"
          },
          {
            "name": "hardware_mods.pdf",
            "size": "189K",
            "uploader": "Solder King",
            "date": "08/22/1985",
            "desc": "JTAG and hardware debugging techniques"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "MetalHead",
        "location": "St. Louis, MO",
        "lastCall": "Today 11:34",
        "calls": 2847,
        "status": "online"
      },
      {
        "handle": "Solder King",
        "location": "Kansas City, MO",
        "lastCall": "Today 09:12",
        "calls": 1923,
        "status": "offline"
      },
      {
        "handle": "MemDiver",
        "location": "Chicago, IL",
        "lastCall": "Yesterday",
        "calls": 1456,
        "status": "offline"
      }
    ],
    "family": "wwiv",
    "historicalStatus": "documented",
    "sourceNote": "Metal Shop (314-432-0756) is named in Phrack 1/7/20/43 at 300/1200 baud, with Taran King as sysop and Knight Lightning as co-sysop. The exact WWIV version is undocumented; traffic and art are period reconstruction. Historical number - do not dial."
  },
  "4147894210": {
    "name": "Exec-PC",
    "software": "Custom (Clipper)",
    "era": "1987-1990",
    "baudRate": 9600,
    "sysop": "Bob Mahoney",
    "location": "Milwaukee, WI",
    "lore": "The 'Giant' of the 80s. 300 phone lines, 100GB storage.",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "General Chat",
        "description": "Community discussion",
        "access": "public",
        "messages": [
          {
            "from": "Exec_Sysop",
            "to": "All",
            "subject": "Node 247 Now Online!",
            "date": "11/15/1989",
            "body": [
              "Just brought our 247th phone line online.",
              "We are now the largest BBS in the world.",
              "Join us - long distance rates apply!"
            ]
          }
        ]
      },
      {
        "name": "Programming",
        "description": "Code sharing and development",
        "access": "public",
        "messages": [
          {
            "from": "CodeWarrior",
            "to": "All",
            "subject": "Memory Scanner 2.0 Beta",
            "date": "12/20/1989",
            "body": [
              "New version with multi-address patching support.",
              "Scans running processes for value changes.",
              "Download from Utils section."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "Utilities",
        "description": "General purpose tools",
        "files": [
          {
            "name": "mem_scanner_v2.exe",
            "size": "234K",
            "uploader": "CodeWarrior",
            "date": "12/20/1989",
            "desc": "Advanced memory scanning and patching tool"
          },
          {
            "name": "multi_address_patcher.c",
            "size": "67K",
            "uploader": "HexMaster",
            "date": "01/05/1990",
            "desc": "Source code for multi-address patching"
          },
          {
            "name": "exec_pc_utils.zip",
            "size": "456K",
            "uploader": "Exec_Sysop",
            "date": "11/15/1989",
            "desc": "Exec-PC utility collection"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "Exec_Sysop",
        "location": "Milwaukee, WI",
        "lastCall": "Today 18:42",
        "calls": 12847,
        "status": "online"
      },
      {
        "handle": "CodeWarrior",
        "location": "Chicago, IL",
        "lastCall": "Today 17:22",
        "calls": 8234,
        "status": "online"
      },
      {
        "handle": "HexMaster",
        "location": "Madison, WI",
        "lastCall": "Today 16:05",
        "calls": 5621,
        "status": "offline"
      }
    ],
    "family": "unix",
    "historicalStatus": "reconstruction",
    "sourceNote": "Exec-PC (Bob Mahoney, Milwaukee) ran a custom Clipper system, not PCBoard. This entry is a reconstruction. Do not dial."
  },
  "4153326106": {
    "name": "The Well",
    "software": "PicoSpan/Unix",
    "era": "1987-1990",
    "baudRate": 2400,
    "sysop": "Stewart Brand",
    "location": "Sausalito, CA",
    "lore": "Heart of early hacker culture. Whole Earth 'Lectronic Link.",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "Hacker Ethics",
        "description": "Philosophy and culture",
        "access": "public",
        "messages": [
          {
            "from": "The Mentor",
            "to": "All",
            "subject": "The Conscience of a Hacker",
            "date": "01/08/1988",
            "body": [
              "This is our world now... the world of the electron and the switch.",
              "We exist without skin color, without nationality, without religious bias.",
              "You build atomic bombs, you wage wars, you murder, cheat, and lie.",
              "And you call us criminals. Yes, I am a criminal. My crime is curiosity."
            ]
          }
        ]
      },
      {
        "name": "Community Guidelines",
        "description": "You own your own words",
        "access": "public",
        "messages": [
          {
            "from": "WELL_Host",
            "to": "All",
            "subject": "Welcome to The WELL",
            "date": "04/01/1988",
            "body": [
              "The Whole Earth 'Lectronic Link is a community.",
              "Rule #1: You own your own words.",
              "Rule #2: Respect the community.",
              "This is not just a BBS - it's a digital home."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "Philosophy",
        "description": "Essays and manifestos",
        "files": [
          {
            "name": "whole_earth_codex.txt",
            "size": "124K",
            "uploader": "WELL_Host",
            "date": "04/01/1988",
            "desc": "The philosophy behind The WELL"
          },
          {
            "name": "hacker_manifesto.txt",
            "size": "8K",
            "uploader": "The Mentor",
            "date": "01/08/1988",
            "desc": "The Conscience of a Hacker"
          },
          {
            "name": "community_guidelines.doc",
            "size": "34K",
            "uploader": "Moderator",
            "date": "06/15/1988",
            "desc": "Community rules and expectations"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "WELL_Host",
        "location": "Sausalito, CA",
        "lastCall": "Today 14:22",
        "calls": 4521,
        "status": "online"
      },
      {
        "handle": "The Mentor",
        "location": "Houston, TX",
        "lastCall": "Yesterday",
        "calls": 3892,
        "status": "offline"
      },
      {
        "handle": "Moderator",
        "location": "San Francisco, CA",
        "lastCall": "Today 12:08",
        "calls": 6234,
        "status": "online"
      }
    ],
    "family": "unix",
    "historicalStatus": "reconstruction",
    "sourceNote": "The WELL launched in February 1985 on a VAX 11/750 running mt Xinu Unix with PicoSpan. In-game traffic is reconstruction. Do not dial."
  },
  "4154943716": {
    "name": "8BBS",
    "software": "Custom (8-bit; undocumented reconstruction)",
    "era": "1980-1983",
    "baudRate": 300,
    "sysop": "Bernard",
    "location": "California (213)",
    "lore": "One of the earliest boards (circa 1980/81) in area code 213, sysop Bernard. The corpus does not attest its hardware or software; the interface, files and traffic here are a period reconstruction.",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "Early Micro Bulletin Board",
        "description": "General chatter and 8-bit computing",
        "access": "public",
        "messages": [
          {
            "from": "8BBS_Sysop",
            "to": "All",
            "subject": "Welcome to 8BBS!",
            "date": "04/01/1980",
            "body": [
              "Welcome to 8BBS, one of the early boards in area code 213.",
              "Keep messages short and civil; at 300 baud every line costs time.",
              "Post questions, listings, and notes about microcomputing.",
              "- Bernard"
            ]
          },
          {
            "from": "Nibbler Supreme",
            "to": "All",
            "subject": "Copy programs uploaded",
            "date": "06/12/1980",
            "body": [
              "I uploaded a copy utility and a short notes file in the Programs area.",
              "It handles ordinary single-density media; copy-protected originals may still fail.",
              "Tell me which ones fail and include the loader trace if you can."
            ]
          },
          {
            "from": "Crackshot",
            "to": "All",
            "subject": "Tracing a protected loader",
            "date": "09/15/1981",
            "body": [
              "Spent three evenings tracing a protected loader by hand.",
              "The check reads a nonstandard sector interleave before jumping into the program.",
              "Patched the compare in the loader and the copy now runs. Notes uploaded."
            ]
          }
        ]
      },
      {
        "name": "Hardware and Modems",
        "description": "Modems, terminals, and 8-bit peripherals (reconstruction)",
        "access": "public",
        "messages": [
          {
            "from": "8BBS_Sysop",
            "to": "All",
            "subject": "300-baud modem notes",
            "date": "11/20/1980",
            "body": [
              "A few callers have reported line noise on long uploads.",
              "Check your modem cable and terminal settings before assuming the board dropped you.",
              "Notes on baud rate and parity are in the Hardware area."
            ]
          },
          {
            "from": "SlotBuster",
            "to": "All",
            "subject": "Terminal comparison",
            "date": "03/08/1982",
            "body": [
              "Tested several terminals on the board this month.",
              "A clean 80-column display makes long listings much easier to read.",
              "Adjusted the scroll rate and the downloads stopped garbling."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "Programs and Utilities",
        "description": "BASIC listings, copy tools and disk notes",
        "files": [
          {
            "name": "copy_utility.bas",
            "size": "6K",
            "uploader": "Nibbler Supreme",
            "date": "06/12/1980",
            "desc": "BASIC copy utility with sector notes"
          },
          {
            "name": "basic_toolkit.txt",
            "size": "9K",
            "uploader": "Crackshot",
            "date": "04/15/1980",
            "desc": "Small BASIC routines for disk and memory work"
          },
          {
            "name": "protected_loader_trace.txt",
            "size": "12K",
            "uploader": "Crackshot",
            "date": "09/15/1981",
            "desc": "Notes on tracing a copy-protected loader"
          }
        ]
      },
      {
        "name": "Text Files",
        "description": "Newsletters and period notes",
        "files": [
          {
            "name": "8bbs_newsletter_1.txt",
            "size": "5K",
            "uploader": "8BBS_Sysop",
            "date": "05/20/1980",
            "desc": "First 8BBS newsletter"
          },
          {
            "name": "modem_notes.txt",
            "size": "4K",
            "uploader": "8BBS_Sysop",
            "date": "11/20/1980",
            "desc": "300-baud modem and terminal notes"
          }
        ]
      },
      {
        "name": "Hardware Notes",
        "description": "Cables and peripheral notes (reconstruction)",
        "files": [
          {
            "name": "rs232_wiring.txt",
            "size": "7K",
            "uploader": "SlotBuster",
            "date": "03/08/1982",
            "desc": "Serial cable pinout and handshake notes"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "8BBS_Sysop",
        "location": "Los Angeles, CA",
        "lastCall": "2 hours ago",
        "calls": 2341,
        "status": "offline"
      },
      {
        "handle": "Nibbler Supreme",
        "location": "San Jose, CA",
        "lastCall": "Today 16:45",
        "calls": 1892,
        "status": "online"
      },
      {
        "handle": "Crackshot",
        "location": "Palo Alto, CA",
        "lastCall": "Today 14:20",
        "calls": 1456,
        "status": "offline"
      },
      {
        "handle": "SlotBuster",
        "location": "Mountain View, CA",
        "lastCall": "Yesterday",
        "calls": 823,
        "status": "offline"
      }
    ],
    "family": "eightbit",
    "historicalStatus": "reconstruction",
    "sourceNote": "Historical-fiction homage. Phrack 10 credits Bernard of 8BBS; Phrack 43/44 list 8BBS (213) circa 1980/81. The corpus does not attest its hardware or software, so the 8-bit platform, files, messages and threads here are a period reconstruction, not a hardware record. The 415-494-3716 number is an unverified in-game stand-in - do not dial."
  },
  "5169386722": {
    "name": "PDSLO / House of Files",
    "software": "Custom (PDSLO)",
    "family": "unix",
    "era": "1991-1993",
    "baudRate": 300,
    "sysop": "James E. Toro",
    "location": "Long Island, NY",
    "lore": "PDSLO / House of Files, James E. Toro's Long Island board (1991-92) and home of TheList. The welcome art and traffic here are a reconstruction; it is not Plovernet or the 1978 Chicago CBBS.",
    "reward": "MANUAL_OF_PHREAKING",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "General Discussion",
        "description": "Public message area",
        "access": "public",
        "messages": [
          {
            "from": "PDSLO_Sysop",
            "to": "All",
            "subject": "Welcome to the House of Files",
            "date": "05/12/1991",
            "body": [
              "Welcome to PDSLO / House of Files.",
              "This board keeps TheList: the annotated BBS list for the 516 and beyond.",
              "Upload corrections in the files area. Be patient with the busy line.",
              "- PDSLO_Sysop"
            ]
          },
          {
            "from": "The Librarian",
            "to": "All",
            "subject": "TheList v2 status",
            "date": "07/19/1991",
            "body": [
              "The 1991 revision of TheList is up.",
              "We added every 516 board we could verify this summer.",
              "If a number is dead, leave a note instead of deleting it.",
              "History is the point."
            ]
          },
          {
            "from": "Blue Rider",
            "to": "PDSLO_Sysop",
            "subject": "RE: Long Island loop numbers",
            "date": "09/02/1991",
            "body": [
              "Thanks for the loop list.",
              "The Huntington pair still answers after two rings.",
              "I logged the tones and left the notes in the file area.",
              "No calls after midnight, understood."
            ]
          }
        ]
      },
      {
        "name": "Phreaking Techniques",
        "description": "Phone system exploration",
        "access": "public",
        "messages": [
          {
            "from": "Static",
            "to": "All",
            "subject": "2600Hz tone notes",
            "date": "08/08/1991",
            "body": [
              "The old whistle trick still shows up in TAP reprints.",
              "On this line, hold the tone for two seconds before MF.",
              "Nothing here works on the new digital switches.",
              "Keep it theoretical."
            ]
          },
          {
            "from": "The Librarian",
            "to": "All",
            "subject": "Reading TheList correctly",
            "date": "10/11/1991",
            "body": [
              "TheList marks a board active only if it answered this year.",
              "A listed number is not an invitation to dial it.",
              "Use the annotations: software, sysop, hours.",
              "Corrections go to the sysop, not the board."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "PDSLO Documentation",
        "description": "TheList and House of Files references",
        "files": [
          {
            "name": "thelist_1991.txt",
            "size": "47K",
            "uploader": "The Librarian",
            "date": "07/19/1991",
            "desc": "Annotated 516-area BBS list"
          },
          {
            "name": "house_of_files.faq",
            "size": "12K",
            "uploader": "PDSLO_Sysop",
            "date": "05/12/1991",
            "desc": "Board rules and file conventions"
          },
          {
            "name": "516_board_index.txt",
            "size": "89K",
            "uploader": "Blue Rider",
            "date": "09/02/1991",
            "desc": "Long Island board index"
          }
        ]
      },
      {
        "name": "PDSLO System Files",
        "description": "Board source code and utilities",
        "files": [
          {
            "name": "pdslo_login.asm",
            "size": "156K",
            "uploader": "PDSLO_Sysop",
            "date": "06/20/1991",
            "desc": "Login and menu source for the board"
          },
          {
            "name": "thelist_format.doc",
            "size": "34K",
            "uploader": "The Librarian",
            "date": "08/15/1991",
            "desc": "TheList record format"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "PDSLO_Sysop",
        "location": "Long Island, NY",
        "lastCall": "Today 08:42",
        "calls": 9847,
        "status": "online"
      },
      {
        "handle": "The Librarian",
        "location": "Huntington, NY",
        "lastCall": "Today 07:15",
        "calls": 8234,
        "status": "offline"
      },
      {
        "handle": "Blue Rider",
        "location": "Levittown, NY",
        "lastCall": "Yesterday",
        "calls": 342,
        "status": "offline"
      },
      {
        "handle": "Static",
        "location": "Brooklyn, NY",
        "lastCall": "2 days ago",
        "calls": 156,
        "status": "offline"
      }
    ],
    "historicalStatus": "reconstruction",
    "sourceNote": "Real 516-938-6722 belonged to PDSLO / House of Files (James E. Toro, Long Island, 1991-92), not Plovernet or CBBS. This entry is a reconstruction and does not represent the 1978 Chicago board. Historical number - do not dial."
  },
  "9148331171": {
    "name": "Sherwood Forest",
    "software": "Custom",
    "era": "1980-1983",
    "baudRate": 300,
    "sysop": "Creative Cracker (co-sysop Bioc Agent 003)",
    "location": "Westchester, NY (914)",
    "lore": "Iconic NY phreaking repository. Home of the original phone phreaks.",
    "reward": "BLUE_BOX_SCHEMATIC",
    "requirement": "MANUAL_OF_PHREAKING",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "Blue Box Central",
        "description": "Toll fraud techniques and schematics",
        "access": "public",
        "messages": [
          {
            "from": "The Sheriff",
            "to": "All",
            "subject": "Welcome to Sherwood Forest",
            "date": "06/01/1981",
            "body": [
              "This board is dedicated to the art of phreaking.",
              "We redistribute wealth from Ma Bell to the people.",
              "Like Robin Hood, we take from the rich telecom monopoly.",
              "All are welcome. Share your knowledge freely."
            ]
          },
          {
            "from": "Cheshire Catalyst",
            "to": "All",
            "subject": "TAP Magazine Issue #72",
            "date": "08/15/1981",
            "body": [
              "New issue of TAP (Technological American Party) is out!",
              "Features: ESS switching systems, COSMOS database access,",
              "and a complete schematic for a portable blue box.",
              "Download from Files section or send $2 to our PO box."
            ]
          },
          {
            "from": "LoopRunner",
            "to": "Cheshire Catalyst",
            "subject": "RE: Blue Box Schematics",
            "date": "09/03/1981",
            "body": [
              "I built the circuit from your TAP article.",
              "Works perfectly! Made a call to Tokyo for free.",
              "The 2600Hz oscillator is rock solid.",
              "Thanks for publishing this!"
            ]
          },
          {
            "from": "High Voltage",
            "to": "All",
            "subject": "ESS5 Switching Office Locations",
            "date": "10/12/1981",
            "body": [
              "Mapped the ESS5 offices in the 212/718 area codes:",
              "Rumor is these ESS5 offices still have older trunks hanging off them - easier to manipulate.",
              "Avoid the new digital switches (DMS-100) - harder to crack.",
              "File uploaded to Technical Section."
            ]
          }
        ]
      },
      {
        "name": "Pay Phone Hacking",
        "description": "Red box and coin deposit bypass",
        "access": "public",
        "messages": [
          {
            "from": "Phreaker Bob",
            "to": "All",
            "subject": "Red Box Construction - 1700+2200Hz",
            "date": "07/22/1982",
            "body": [
              "Built a red box using a 555 timer and decade counter.",
              "Generates the ACTS tones: 1700Hz + 2200Hz.",
              "Nickel = 1 pulse, Dime = 2 pulses, Quarter = 5 pulses.",
              "Word is it works on a lot of older single-slot payphones. Avoid new Fortress phones."
            ]
          },
          {
            "from": "The Marauder",
            "to": "All",
            "subject": "RCMAC Script for Operators",
            "date": "11/08/1982",
            "body": [
              "Discovered a killer social engineering script:",
              "Call the operator, claim you're from the Frame (central office).",
              "Say: 'COSMOS shows coin-supervisor bit error on this line.'",
              "Request they toggle CoS from Public Coin to Residence.",
              "Boom - free calls forever from that payphone!"
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "Blue Box Schematics",
        "description": "Tone generation circuits and designs",
        "files": [
          {
            "name": "blue_box_schematic.pdf",
            "size": "234K",
            "uploader": "Cheshire Catalyst",
            "date": "08/15/1981",
            "desc": "Complete blue box circuit with parts list"
          },
          {
            "name": "cap_n_crunch.txt",
            "size": "8K",
            "uploader": "Captain Crunch",
            "date": "07/04/1980",
            "desc": "Story of the original 2600Hz whistle"
          },
          {
            "name": "2600hz_theory.doc",
            "size": "42K",
            "uploader": "The Sheriff",
            "date": "06/05/1981",
            "desc": "Technical explanation of 2600 Hz supervisory signaling"
          },
          {
            "name": "mf_tone_generator.asm",
            "size": "67K",
            "uploader": "High Voltage",
            "date": "09/20/1981",
            "desc": "Assembly code for portable MF generator"
          }
        ]
      },
      {
        "name": "TAP Magazine Archive",
        "description": "Technological American Party newsletters",
        "files": [
          {
            "name": "TAP_issue_69.txt",
            "size": "89K",
            "uploader": "Cheshire Catalyst",
            "date": "05/12/1981",
            "desc": "COSMOS database hacking"
          },
          {
            "name": "TAP_issue_72.txt",
            "size": "102K",
            "uploader": "Cheshire Catalyst",
            "date": "08/15/1981",
            "desc": "ESS switching systems exposed"
          },
          {
            "name": "TAP_issue_85.txt",
            "size": "95K",
            "uploader": "Cheshire Catalyst",
            "date": "09/03/1982",
            "desc": "Cellular phone cloning guide"
          }
        ]
      },
      {
        "name": "Switch Office Maps",
        "description": "Telco infrastructure documentation",
        "files": [
          {
            "name": "nyc_ess_map.txt",
            "size": "24K",
            "uploader": "High Voltage",
            "date": "10/12/1981",
            "desc": "ESS5 office locations in NYC"
          },
          {
            "name": "trunk_routing.doc",
            "size": "156K",
            "uploader": "The Sheriff",
            "date": "11/30/1981",
            "desc": "AT&T trunk routing tables"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "The Sheriff",
        "location": "White Plains, NY",
        "lastCall": "Today 14:22",
        "calls": 4521,
        "status": "online"
      },
      {
        "handle": "Cheshire Catalyst",
        "location": "New York, NY",
        "lastCall": "Today 12:08",
        "calls": 3892,
        "status": "online"
      },
      {
        "handle": "Captain Crunch",
        "location": "San Jose, CA",
        "lastCall": "3 hours ago",
        "calls": 892,
        "status": "offline"
      },
      {
        "handle": "High Voltage",
        "location": "Brooklyn, NY",
        "lastCall": "Yesterday",
        "calls": 1247,
        "status": "offline"
      },
      {
        "handle": "Phreaker Bob",
        "location": "Queens, NY",
        "lastCall": "2 days ago",
        "calls": 634,
        "status": "offline"
      },
      {
        "handle": "The Marauder",
        "location": "Manhattan, NY",
        "lastCall": "Today 09:15",
        "calls": 428,
        "status": "offline"
      }
    ],
    "family": "unix",
    "historicalStatus": "reconstruction",
    "sourceNote": "Phrack 8 names Sherwood Forest I/II/III; Phrack 43's 914 listing credits Creative Cracker with co-sysop Bioc Agent 003. Software is undocumented; this Custom/UNIX reading and the traffic are reconstruction. Do not dial."
  },
  "7183618664": {
    "name": "The Pits",
    "software": "Wildcat!",
    "era": "1987-1990",
    "baudRate": 1200,
    "sysop": "The Fixer",
    "location": "Brooklyn, NY",
    "lore": "Legendary Pirate/Hacking board. Warez central.",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "Warez Trading",
        "description": "Software exchange",
        "access": "public",
        "messages": [
          {
            "from": "The Fixer",
            "to": "All",
            "subject": "Lotus 1-2-3 v2.0 Cracked",
            "date": "11/12/1988",
            "body": [
              "Removed the dongle protection from Lotus 1-2-3.",
              "No more hardware key required!",
              "Download from Warez section.",
              "Ratio: 1:3 upload to download."
            ]
          }
        ]
      },
      {
        "name": "Crack Requests",
        "description": "Request protection removal",
        "access": "public",
        "messages": [
          {
            "from": "CrackKing",
            "to": "All",
            "subject": "AutoCAD r2.5 - Need Crack",
            "date": "03/08/1988",
            "body": [
              "Anyone got a working crack for AutoCAD release 2.5?",
              "The dongle protection is brutal.",
              "Will trade dBASE III Plus crack."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "Cracked Software",
        "description": "Protection-removed programs",
        "files": [
          {
            "name": "level_{{LEVEL}}_lua_template.lua",
            "size": "23K",
            "uploader": "ScriptKiddie",
            "date": "05/15/1988",
            "desc": "Lua template for Level {{LEVEL}} exploits"
          },
          {
            "name": "crack_tools_v3.zip",
            "size": "456K",
            "uploader": "The Fixer",
            "date": "11/12/1988",
            "desc": "Complete cracking toolkit v3.0"
          },
          {
            "name": "pirate_manifest.txt",
            "size": "12K",
            "uploader": "BlackBeard",
            "date": "01/20/1988",
            "desc": "List of all available cracked software"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "The Fixer",
        "location": "Brooklyn, NY",
        "lastCall": "Today 22:14",
        "calls": 5234,
        "status": "online"
      },
      {
        "handle": "CrackKing",
        "location": "Queens, NY",
        "lastCall": "Today 20:42",
        "calls": 4123,
        "status": "online"
      },
      {
        "handle": "BlackBeard",
        "location": "Manhattan, NY",
        "lastCall": "Today 19:08",
        "calls": 3456,
        "status": "offline"
      }
    ],
    "family": "wildcat",
    "historicalStatus": "fictional",
    "sourceNote": "Wildcat! first shipped in March 1987, so the old 1984-86 era was anachronistic; the board itself is fictional. Do not dial."
  },
  "7145228800": {
    "name": "The Outer Limits",
    "software": "PCBoard",
    "era": "1984-1986",
    "baudRate": 1200,
    "sysop": "Dr. Cyclops",
    "location": "Orange County, CA",
    "lore": "Fictional PCBoard board presented as a raid scenario; not a historical record.",
    "isTrap": true,
    "trapEffect": "RECOGNITION_ERROR",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "General Discussion",
        "description": "Public message area",
        "access": "public",
        "messages": [
          {
            "from": "Dr. Cyclops",
            "to": "All",
            "subject": "Board Notice",
            "date": "06/15/1986",
            "body": [
              "[REDACTED BY COURT ORDER]",
              "This board was raided on May 8, 1986.",
              "All user data was seized by federal agents.",
              "This is a historical archive only."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "Archived Files",
        "description": "Pre-raid file collection",
        "files": [
          {
            "name": "exploit_collection.zip",
            "size": "342K",
            "uploader": "Unknown",
            "date": "05/07/1986",
            "desc": "Exploits seized in raid"
          },
          {
            "name": "phreaker_database.txt",
            "size": "89K",
            "uploader": "Unknown",
            "date": "05/07/1986",
            "desc": "User database (evidence)"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "[SEIZED]",
        "location": "[REDACTED]",
        "lastCall": "05/08/1986",
        "calls": 0,
        "status": "offline"
      }
    ],
    "family": "pcboard",
    "historicalStatus": "fictional",
    "sourceNote": "Not in the local Phrack corpus; fictional PCBoard board. Do not dial."
  },
  "8158955733": {
    "name": "Sycamore Elite",
    "software": "PCBoard",
    "era": "1987-1990",
    "baudRate": 1200,
    "sysop": "Shadowhawk",
    "location": "Sycamore, IL",
    "lore": "Elite warez and phreaking. Pirate network hub.",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "Elite Access",
        "description": "High-level warez trading",
        "access": "public",
        "messages": [
          {
            "from": "Shadowhawk",
            "to": "Elite Users",
            "subject": "New Upload Requirements",
            "date": "08/15/1989",
            "body": [
              "Starting immediately, ratio is 1:5.",
              "Upload 1 quality file, download 5.",
              "No more leechers - elite status earned.",
              "Upload to \\INCOMING for verification."
            ]
          },
          {
            "from": "Dark Fiber",
            "to": "All",
            "subject": "0-Day Releases This Week",
            "date": "09/22/1989",
            "body": [
              "Got my hands on AutoCAD Release 10 with the dongle patched.",
              "Also: Turbo Pascal 5.5 and Turbo C 2.0.",
              "Windows/386 2.11 running fine on a 386 box.",
              "Elite section only - prove your worth."
            ]
          }
        ]
      },
      {
        "name": "Phreaking Central",
        "description": "Blue box and toll fraud",
        "access": "public",
        "messages": [
          {
            "from": "Voltage",
            "to": "All",
            "subject": "New MCI Codes - October Batch",
            "date": "10/01/1989",
            "body": [
              "Fresh MCI authorization codes.",
              "Tested working as of 10/01/89 12:00 AM.",
              "Use sparingly - don't burn them in a week.",
              "Download from Phreaking Files section."
            ]
          },
          {
            "from": "Redbox Rebel",
            "to": "All",
            "subject": "Fortress Payphone Defeated",
            "date": "09/18/1989",
            "body": [
              "Finally cracked the new Fortress phones.",
              "Red box tones still work with modification.",
              "Heard a rumor the Fortress mod needs the pulse frequency shifted - hearsay for now, not verified.",
              "Full details in tutorial file."
            ]
          }
        ]
      },
      {
        "name": "Scene Drama",
        "description": "Gossip and flame wars",
        "access": "public",
        "messages": [
          {
            "from": "Gossip Girl",
            "to": "All",
            "subject": "LOD vs MOD Heating Up",
            "date": "09/25/1989",
            "body": [
              "Heard Phiber Optik switched from LOD to MOD.",
              "Lex Luthor is pissed - calling him a traitor.",
              "Expect some serious board wars soon.",
              "Stock up on popcorn, this will be good."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "0-Day Elite Warez",
        "description": "Hot new releases",
        "files": [
          {
            "name": "autocad_r10_cracked.zip",
            "size": "3.8M",
            "uploader": "Dark Fiber",
            "date": "09/22/1989",
            "desc": "AutoCAD Release 10 - dongle removed"
          },
          {
            "name": "turbo_pascal_55.zip",
            "size": "1.9M",
            "uploader": "Dark Fiber",
            "date": "09/20/1989",
            "desc": "Borland Turbo Pascal 5.5"
          },
          {
            "name": "windows386_211.zip",
            "size": "3.2M",
            "uploader": "Shadowhawk",
            "date": "09/18/1989",
            "desc": "Windows/386 2.11 for 386 systems"
          }
        ]
      },
      {
        "name": "Phreaking Files",
        "description": "Codes, boxes, and exploits",
        "files": [
          {
            "name": "mci_codes_oct89.txt",
            "size": "8K",
            "uploader": "Voltage",
            "date": "10/01/1989",
            "desc": "October 1989 MCI authorization codes"
          },
          {
            "name": "fortress_redbox.txt",
            "size": "15K",
            "uploader": "Redbox Rebel",
            "date": "09/18/1989",
            "desc": "Defeating Fortress payphones"
          },
          {
            "name": "sprint_fon_card_gen.exe",
            "size": "24K",
            "uploader": "Phreaker Elite",
            "date": "08/30/1989",
            "desc": "Sprint FON card generator"
          }
        ]
      },
      {
        "name": "Scene News",
        "description": "Newsletters and intel",
        "files": [
          {
            "name": "phrack_issue_01.txt",
            "size": "29K",
            "uploader": "Knight Lightning",
            "date": "11/17/1985",
            "desc": "Phrack Volume One, Issue One - the Metal Shop debut",
            "contentPath": "PHRACK/PHRACK-1.txt"
          },
          {
            "name": "lod_mod_war_intel.txt",
            "size": "23K",
            "uploader": "Gossip Girl",
            "date": "09/25/1989",
            "desc": "LOD vs MOD intelligence report"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "Shadowhawk",
        "location": "Sycamore, IL",
        "lastCall": "Today 16:45",
        "calls": 7234,
        "status": "online"
      },
      {
        "handle": "Dark Fiber",
        "location": "Chicago, IL",
        "lastCall": "Today 15:22",
        "calls": 6123,
        "status": "online"
      },
      {
        "handle": "Voltage",
        "location": "Rockford, IL",
        "lastCall": "Today 12:08",
        "calls": 5421,
        "status": "offline"
      },
      {
        "handle": "Redbox Rebel",
        "location": "DeKalb, IL",
        "lastCall": "3 hours ago",
        "calls": 4892,
        "status": "offline"
      },
      {
        "handle": "Gossip Girl",
        "location": "Aurora, IL",
        "lastCall": "Yesterday",
        "calls": 3234,
        "status": "offline"
      }
    ],
    "family": "pcboard",
    "historicalStatus": "reconstruction",
    "sourceNote": "PIRATE Magazine lists Sycamore Elite at (815) 895-5733; software version and traffic are period reconstruction. Do not dial."
  },
  "8182805710": {
    "name": "Pacific Alliance",
    "software": "PCBoard",
    "era": "1987-1990",
    "baudRate": 1200,
    "sysop": "Lord Digital",
    "location": "Los Angeles, CA",
    "lore": "West Coast elite hub. LOD West division.",
    "faction": "LOD",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "West Coast Legion",
        "description": "LOD West Coast operations",
        "access": "public",
        "messages": [
          {
            "from": "Lord Digital",
            "to": "LOD West",
            "subject": "Pacific Bell ESS Access",
            "date": "09/10/1989",
            "body": [
              "Got working credentials for PacBell COSMOS.",
              "Can manipulate Class of Service codes.",
              "This opens up unlimited possibilities.",
              "West Coast LOD only - need-to-know basis."
            ]
          },
          {
            "from": "The Mentor",
            "to": "All",
            "subject": "The Conscience of a Hacker",
            "date": "01/08/1988",
            "body": [
              "My manifesto 'The Hacker Manifesto' is complete.",
              "It explains who we are and why we do this.",
              "Not criminals - explorers of digital frontiers.",
              "Download from Philosophy section."
            ]
          }
        ]
      },
      {
        "name": "Telco Exploration",
        "description": "Pacific Bell hacking",
        "access": "public",
        "messages": [
          {
            "from": "Doctor Who",
            "to": "All",
            "subject": "COSMOS Database Structure",
            "date": "08/22/1989",
            "body": [
              "Mapped out the COSMOS database schema.",
              "Customer records, line assignments, everything.",
              "Can change anyone's phone service level.",
              "Tutorial uploaded to Telco Files."
            ]
          },
          {
            "from": "Agent Steal",
            "to": "All",
            "subject": "DMS-100 Switch Hacking",
            "date": "09/15/1989",
            "body": [
              "The new digital switches are tougher to crack.",
              "But they're networked - that's their weakness.",
              "Got into one DMS-100 in Pasadena.",
              "Full write-up coming soon."
            ]
          }
        ]
      },
      {
        "name": "BBScon Planning",
        "description": "IRL meetup organization",
        "access": "public",
        "messages": [
          {
            "from": "Lord Digital",
            "to": "All",
            "subject": "BBScon December 1989",
            "date": "10/15/1989",
            "body": [
              "Hosting BBScon at my place in December.",
              "West Coast sysops and elite users invited.",
              "Bring your best warez on floppies.",
              "RSVP via private message."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "Hacker Philosophy",
        "description": "Manifestos and culture",
        "files": [
          {
            "name": "hacker_manifesto.txt",
            "size": "8K",
            "uploader": "The Mentor",
            "date": "01/08/1988",
            "desc": "The Conscience of a Hacker"
          },
          {
            "name": "digital_frontier.txt",
            "size": "15K",
            "uploader": "Lord Digital",
            "date": "07/22/1989",
            "desc": "Exploring the digital frontier"
          }
        ]
      },
      {
        "name": "Telco Files",
        "description": "Pacific Bell intel",
        "files": [
          {
            "name": "cosmos_database_map.txt",
            "size": "67K",
            "uploader": "Doctor Who",
            "date": "08/22/1989",
            "desc": "COSMOS database structure"
          },
          {
            "name": "pacbell_ess_access.txt",
            "size": "34K",
            "uploader": "Lord Digital",
            "date": "09/10/1989",
            "desc": "PacBell ESS access methods"
          },
          {
            "name": "dms100_exploit.txt",
            "size": "45K",
            "uploader": "Agent Steal",
            "date": "09/15/1989",
            "desc": "DMS-100 switch exploitation"
          }
        ]
      },
      {
        "name": "LOD Archives",
        "description": "Legion of Doom files",
        "files": [
          {
            "name": "lod_tech_journal_3.txt",
            "size": "88K",
            "uploader": "Lex Luthor",
            "date": "09/01/1988",
            "desc": "LOD Technical Journal Issue 3"
          },
          {
            "name": "lod_west_intel.txt",
            "size": "56K",
            "uploader": "Lord Digital",
            "date": "10/01/1989",
            "desc": "LOD West Coast intelligence"
          }
        ]
      },
      {
        "name": "☆ LOD SECRET STASH ☆",
        "description": "Legion of Doom classified archives",
        "requirement": "LOD_SECRET_STASH",
        "files": [
          {
            "name": "pacbell_master_keys.txt",
            "size": "64K",
            "uploader": "Lord Digital",
            "date": "CLASSIFIED",
            "desc": "Pacific Bell master account credentials"
          },
          {
            "name": "hollywood_celeb_dox.txt",
            "size": "52K",
            "uploader": "Agent Steal",
            "date": "CLASSIFIED",
            "desc": "Celebrity phone records and addresses - LOD West collection"
          },
          {
            "name": "silicon_valley_backdoors.txt",
            "size": "78K",
            "uploader": "The Mentor",
            "date": "CLASSIFIED",
            "desc": "Corporate network backdoors - Apple, HP, Sun"
          },
          {
            "name": "lod_west_war_chest.zip",
            "size": "92K",
            "uploader": "Lord Digital",
            "date": "CLASSIFIED",
            "desc": "West Coast emergency exploit arsenal"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "Lord Digital",
        "location": "Los Angeles, CA",
        "lastCall": "Today 20:12",
        "calls": 8934,
        "status": "online"
      },
      {
        "handle": "The Mentor",
        "location": "Houston, TX",
        "lastCall": "Today 18:45",
        "calls": 7823,
        "status": "online"
      },
      {
        "handle": "Doctor Who",
        "location": "San Diego, CA",
        "lastCall": "Today 15:22",
        "calls": 6234,
        "status": "offline"
      },
      {
        "handle": "Agent Steal",
        "location": "Pasadena, CA",
        "lastCall": "4 hours ago",
        "calls": 5421,
        "status": "offline"
      }
    ],
    "family": "pcboard",
    "historicalStatus": "reconstruction",
    "sourceNote": "PIRATE Magazine lists Pacific Alliance at (818) 280-5710; this is a period reconstruction with fictional traffic and a fictional LOD West framing. Do not dial."
  },
  "5124488950": {
    "name": "IOCOM",
    "software": "WWIV",
    "era": "1984-1986",
    "baudRate": 300,
    "sysop": "Lex Luthor",
    "location": "Austin, TX",
    "lore": "LOD chapter stronghold. Lex Luthor's domain. Technical excellence. (512 is Austin; LOD HQ framing is fiction.)",
    "faction": "LOD",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "LOD Command Center",
        "description": "Legion of Doom leadership",
        "access": "public",
        "messages": [
          {
            "from": "Lex Luthor",
            "to": "LOD Members",
            "subject": "Welcome to the Legion",
            "date": "07/04/1984",
            "body": [
              "Welcome to IOCOM - Legion of Doom headquarters.",
              "This is where technical excellence meets audacity.",
              "We document everything. Knowledge is power.",
              "Read the Technical Journals. Learn. Contribute."
            ]
          },
          {
            "from": "Karl Marx",
            "to": "LOD",
            "subject": "Technical Documentation Standards",
            "date": "08/15/1984",
            "body": [
              "All exploits must be properly documented.",
              "Write clearly - assume reader is intelligent but uninformed.",
              "Include: technical details, risks, countermeasures.",
              "LOD sets the standard for the entire scene."
            ]
          }
        ]
      },
      {
        "name": "Switching Systems",
        "description": "Telco infrastructure",
        "access": "public",
        "messages": [
          {
            "from": "LOD_SwitchTech",
            "to": "All",
            "subject": "ESS5 Switching Office Map - Texas",
            "date": "09/20/1984",
            "body": [
              "Completed mapping of ESS5 offices in 713/512/817.",
              "Rumor has it older trunks are still hanging off these switches - easier to manipulate.",
              "Avoid the new DMS-100 digital switches.",
              "Map file uploaded to Technical Files."
            ]
          },
          {
            "from": "Agrajag the Prolonged",
            "to": "All",
            "subject": "SS7 Signaling Protocol",
            "date": "11/03/1984",
            "body": [
              "The new SS7 protocol is fascinating.",
              "Separates voice and signaling channels.",
              "This is the future of telephone networks.",
              "Full analysis in LOD Tech Journal #1."
            ]
          }
        ]
      },
      {
        "name": "The Legion Philosophy",
        "description": "LOD culture and ethics",
        "access": "public",
        "messages": [
          {
            "from": "The Mentor",
            "to": "All",
            "subject": "Knowledge vs Destruction",
            "date": "12/01/1985",
            "body": [
              "LOD is about understanding systems, not breaking them.",
              "We're explorers, not vandals.",
              "Document everything. Share knowledge freely.",
              "This is how we change the world."
            ]
          },
          {
            "from": "King Blotto",
            "to": "All",
            "subject": "RE: MOD Upstarts",
            "date": "09/15/1989",
            "body": [
              "Heard about these MOD kids in New York.",
              "They're skilled, but reckless.",
              "LOD built this scene - they should remember that.",
              "Let's see if they can live up to the legacy."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "LOD Technical Journals",
        "description": "The legendary publications",
        "files": [
          {
            "name": "lod_tech_journal_1.txt",
            "size": "234K",
            "uploader": "Lex Luthor",
            "date": "01/01/1987",
            "desc": "LOD/H Technical Journal Vol 1 Issue 1 (archival mirror added later; issue dated to its actual publication)",
            "contentPath": "LOD/lod-1.txt"
          },
          {
            "name": "lod_tech_journal_2.txt",
            "size": "267K",
            "uploader": "Lex Luthor",
            "date": "06/23/1987",
            "desc": "LOD/H Technical Journal Vol 1 Issue 2 (archival mirror added later; issue dated to its actual publication)",
            "contentPath": "LOD/lod-2.txt"
          },
          {
            "name": "lod_tech_journal_3.txt",
            "size": "289K",
            "uploader": "Lex Luthor",
            "date": "10/21/1988",
            "desc": "LOD/H Technical Journal Vol 1 Issue 3 (archival mirror added later; issue dated to its actual publication)",
            "contentPath": "LOD/lod-3.txt"
          },
          {
            "name": "lod_tech_journal_4.txt",
            "size": "312K",
            "uploader": "Lex Luthor",
            "date": "05/20/1990",
            "desc": "LOD/H Technical Journal Vol 1 Issue 4 (archival mirror added later; issue dated to its actual publication)",
            "contentPath": "LOD/lod-4.txt"
          }
        ]
      },
      {
        "name": "Switching System Intel",
        "description": "Telco documentation",
        "files": [
          {
            "name": "ess5_texas_map.txt",
            "size": "22K",
            "uploader": "LOD_SwitchTech",
            "date": "09/20/1984",
            "desc": "ESS5 office locations in Texas"
          },
          {
            "name": "ss7_protocol_analysis.pdf",
            "size": "23K",
            "uploader": "Agrajag",
            "date": "11/03/1984",
            "desc": "SS7 signaling protocol documentation"
          },
          {
            "name": "att_trunk_routing.txt",
            "size": "21K",
            "uploader": "Blue Archer",
            "date": "01/15/1985",
            "desc": "AT&T trunk routing tables"
          }
        ]
      },
      {
        "name": "Historical Archives",
        "description": "LOD legacy documents",
        "files": [
          {
            "name": "lod_founding_charter.txt",
            "size": "12K",
            "uploader": "Lex Luthor",
            "date": "07/04/1984",
            "desc": "The founding document of LOD"
          },
          {
            "name": "lod_member_list.txt",
            "size": "8K",
            "uploader": "Lex Luthor",
            "date": "12/01/1985",
            "desc": "LOD membership roster (historical)"
          },
          {
            "name": "phrack_issue_02.txt",
            "size": "55K",
            "uploader": "Knight Lightning",
            "date": "06/01/1986",
            "desc": "Phrack Volume One, Issue Two - the index issue",
            "contentPath": "PHRACK/PHRACK-2.txt"
          }
        ]
      },
      {
        "name": "☆ LOD SECRET STASH ☆",
        "description": "Legion of Doom classified archives",
        "requirement": "LOD_SECRET_STASH",
        "files": [
          {
            "name": "operation_sundevil_intel.txt",
            "size": "20K",
            "uploader": "Lex Luthor",
            "date": "CLASSIFIED",
            "desc": "FBI Operation Sundevil leaked intelligence - HIGH RISK"
          },
          {
            "name": "lod_hq_master_archive.zip",
            "size": "23K",
            "uploader": "Lex Luthor",
            "date": "CLASSIFIED",
            "desc": "IOCOM master archive - Complete LOD knowledge base"
          },
          {
            "name": "bell_south_911_files.txt",
            "size": "22K",
            "uploader": "The Prophet",
            "date": "CLASSIFIED",
            "desc": "BellSouth E911 system documentation - DANGEROUS"
          },
          {
            "name": "lod_founder_notes.txt",
            "size": "18K",
            "uploader": "Lex Luthor",
            "date": "CLASSIFIED",
            "desc": "Lex Luthor's personal phreaking notes (1982-1989)"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "Lex Luthor",
        "location": "Austin, TX",
        "lastCall": "Today 22:45",
        "calls": 12234,
        "status": "online"
      },
      {
        "handle": "Karl Marx",
        "location": "Austin, TX",
        "lastCall": "Today 21:12",
        "calls": 9823,
        "status": "online"
      },
      {
        "handle": "LOD_SwitchTech",
        "location": "Dallas, TX",
        "lastCall": "Today 19:34",
        "calls": 8234,
        "status": "offline"
      },
      {
        "handle": "Agrajag the Prolonged",
        "location": "Austin, TX",
        "lastCall": "Today 18:22",
        "calls": 7421,
        "status": "offline"
      },
      {
        "handle": "King Blotto",
        "location": "Austin, TX",
        "lastCall": "5 hours ago",
        "calls": 6789,
        "status": "offline"
      },
      {
        "handle": "The Mentor",
        "location": "Austin, TX",
        "lastCall": "Yesterday",
        "calls": 8934,
        "status": "offline"
      },
      {
        "handle": "Blue Archer",
        "location": "San Antonio, TX",
        "lastCall": "2 days ago",
        "calls": 5421,
        "status": "offline"
      }
    ],
    "family": "wwiv",
    "historicalStatus": "fictional",
    "sourceNote": "WWIV was created in 1984, so the original 1980-83 era was anachronistic; this board is fictional. Do not dial. The board's active era is 1984-1986; the MOD Upstarts reply (09/15/1989) and the LOD Technical Journal mirrors (1987-1990) are later archival backfill dated to their actual publication periods, not board-era traffic."
  },
  "9165550142": {
    "name": "Sacramento Bridge",
    "software": "Custom",
    "era": "1989-1991",
    "baudRate": 1200,
    "sysop": "Peacekeeper",
    "location": "Sacramento, CA",
    "lore": "A fictional composite reading room set against the LOD/MOD feud. In-game neutral ground for a fragile, failed parley — not a historical summit or treaty.",
    "faction": "neutral",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "Neutral Ground",
        "description": "War-free discussion zone",
        "access": "public",
        "messages": [
          {
            "from": "Peacekeeper",
            "to": "All",
            "subject": "Welcome to Neutral Territory",
            "date": "10/01/1989",
            "body": [
              "This board is neutral ground in the LOD/MOD conflict.",
              "No faction warfare. No ego battles.",
              "We're here to share knowledge, not fight wars.",
              "Both sides have valuable skills - let's learn from each other.",
              "This room is a fiction built from the period's arguments, not a record of a real summit."
            ]
          },
          {
            "from": "QuillNote",
            "to": "All",
            "subject": "On Phrack and the Feud",
            "date": "10/05/1989",
            "body": [
              "Speaking only for myself: Phrack prints files from both camps.",
              "No masthead neutrality doctrine - just ink, paper and arguments.",
              "The scene is bigger than either crew.",
              "Keep the war out of the file lists."
            ]
          }
        ]
      },
      {
        "name": "Bridge Talks",
        "description": "LOD and MOD perspectives, read side by side",
        "access": "public",
        "messages": [
          {
            "from": "Peacekeeper",
            "to": "LOD, MOD",
            "subject": "Bridge Meeting - October 15",
            "date": "10/08/1989",
            "body": [
              "Organizing a first off-the-record meeting between LOD and MOD callers.",
              "Neutral location. No recording of this room.",
              "Goal: reduce the defacements and the name-calling.",
              "Both groups have been invited. Nobody has agreed to a treaty."
            ]
          },
          {
            "from": "LedgerKeep",
            "to": "All",
            "subject": "LOD Perspective",
            "date": "10/12/1989",
            "body": [
              "LOD respects the bridge idea, at least in principle.",
              "We're tired of the constant attacks and the noise.",
              "We built this scene to preserve knowledge — not to burn boards over grudges.",
              "Willing to talk if MOD comes in good faith and stops the defacements."
            ]
          },
          {
            "from": "SwitchVoice",
            "to": "All",
            "subject": "MOD Response",
            "date": "10/13/1989",
            "body": [
              "MOD appreciates having a room without a flag.",
              "We're not against LOD — just against being told the scene belongs to the old guard.",
              "The scene needs new energy and new ideas, not gatekeeping.",
              "Let's see if there is common ground worth keeping."
            ]
          }
        ]
      },
      {
        "name": "Cooperation Projects",
        "description": "Proposals, fragments and unfinished drafts",
        "access": "public",
        "messages": [
          {
            "from": "Peacekeeper",
            "to": "All",
            "subject": "Project Switchbook",
            "date": "10/20/1989",
            "body": [
              "Starting a joint documentation project — nothing formal.",
              "A guide to ESS switching systems, written from both sides.",
              "Draft only: LOD contributes architecture, MOD contributes corrections.",
              "If the parley collapses, treat the draft as a fragment, not a treaty."
            ]
          },
          {
            "from": "GoldenState",
            "to": "All",
            "subject": "Shared Knowledge Database",
            "date": "10/25/1989",
            "body": [
              "Proposal: a unified index of what both groups already know.",
              "It stays an idea for now. Nobody wants to hand over their private stash.",
              "If a combined index ever appears, check the source before trusting it."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "Peace Archives",
        "description": "Bridge drafts and a 1991 afterword",
        "files": [
          {
            "name": "bridge_charter.txt",
            "size": "12K",
            "uploader": "Peacekeeper",
            "date": "10/01/1989",
            "desc": "Sacramento Bridge founding principles (fictional draft)"
          },
          {
            "name": "neutrality_agreement.txt",
            "size": "8K",
            "uploader": "Peacekeeper",
            "date": "10/10/1989",
            "desc": "Unratified neutrality draft — never signed"
          },
          {
            "name": "cooperation_examples.txt",
            "size": "23K",
            "uploader": "QuillNote",
            "date": "10/20/1989",
            "desc": "Notes on cooperation from both camps"
          },
          {
            "name": "bridge_1991_epilogue.txt",
            "size": "14K",
            "uploader": "Peacekeeper",
            "date": "06/15/1991",
            "desc": "Where the bridge went after the parley collapsed"
          }
        ]
      },
      {
        "name": "Project Switchbook",
        "description": "Unfinished joint draft, kept as a fragment",
        "files": [
          {
            "name": "switchbook_v1.txt",
            "size": "145K",
            "uploader": "LedgerKeep",
            "date": "10/22/1989",
            "desc": "Partial ESS notes (LOD contribution)"
          },
          {
            "name": "switchbook_v1_mod_additions.txt",
            "size": "89K",
            "uploader": "SwitchVoice",
            "date": "10/24/1989",
            "desc": "MOD corrections to the partial notes"
          },
          {
            "name": "combined_exploit_db.txt",
            "size": "234K",
            "uploader": "Peacekeeper",
            "date": "10/28/1989",
            "desc": "Unverified combined index — rumored, never confirmed"
          }
        ]
      },
      {
        "name": "Scene Philosophy",
        "description": "Hacker culture and ethics",
        "files": [
          {
            "name": "hacker_ethics_debate.txt",
            "size": "67K",
            "uploader": "GoldenState",
            "date": "10/15/1989",
            "desc": "What defines a true hacker?"
          },
          {
            "name": "knowledge_vs_destruction.txt",
            "size": "34K",
            "uploader": "QuillNote",
            "date": "10/18/1989",
            "desc": "The ethics of disclosure"
          },
          {
            "name": "phrack_issue_07_mirror.txt",
            "size": "95K",
            "uploader": "Peacekeeper",
            "date": "09/1986",
            "desc": "Full mirror of Phrack Issue 7 (September 1986)",
            "contentPath": "PHRACK/PHRACK-7.txt"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "Peacekeeper",
        "location": "Sacramento, CA",
        "lastCall": "Today 20:15",
        "calls": 5234,
        "status": "online"
      },
      {
        "handle": "QuillNote",
        "location": "Austin, TX",
        "lastCall": "Today 19:45",
        "calls": 2120,
        "status": "online"
      },
      {
        "handle": "LedgerKeep",
        "location": "Long Island, NY",
        "lastCall": "Today 18:22",
        "calls": 3204,
        "status": "offline"
      },
      {
        "handle": "SwitchVoice",
        "location": "New York, NY",
        "lastCall": "Today 17:34",
        "calls": 2871,
        "status": "offline"
      },
      {
        "handle": "GoldenState",
        "location": "Sacramento, CA",
        "lastCall": "5 hours ago",
        "calls": 1844,
        "status": "offline"
      },
      {
        "handle": "NeutralNode",
        "location": "Fresno, CA",
        "lastCall": "Yesterday",
        "calls": 902,
        "status": "offline"
      }
    ],
    "family": "unix",
    "historicalStatus": "fictional",
    "sourceNote": "Fictional neutral composite board and reading room. Its 916-555-0142 number is a reserved 555 fictional line so it cannot collide with the 916-689-9123 relay tape; it is not a historical listing and no summit or treaty is documented. Invented delegates carry the fictional parley dialogue; real handles appear only as historical reference elsewhere. Do not dial."
  }
};

export const BBS_DIRECTORY: Record<string, BbsBoard> = {};

/**
 * Sysop office hours per board. Hours are [startHour, endHour); a start greater
 * than the end is an overnight window (22-06 wraps midnight) and 0-24 means
 * staffed around the clock. These are game design values derived from the
 * documented office-hour levers (WWIV `Sysop time`, Wildcat! office hours),
 * not a claims table; the Unix boards have staff rather than a dial-up sysop.
 *
 * Exported so the data spec can prove every board has a deliberate entry and
 * cannot silently inherit the loader fallback.
 */
export const SYSOP_SCHEDULES: Record<string, BbsBoard['sysopSchedule']> = {
  "2013341507": { startHour: 22, endHour: 6 }, // night-only LOD private board
  "2019571976": { startHour: 20, endHour: 4 }, // East Coast late-night elite
  "2026539911": { startHour: 0, endHour: 24 }, // honeypot always answers
  "2123944449": { startHour: 19, endHour: 3 }, // MOD after-hours headquarters
  "2128611224": { startHour: 21, endHour: 5 }, // invitation-only private board
  "3104740421": { startHour: 9, endHour: 23 }, // public cyberpunk board
  "3125352761": { startHour: 10, endHour: 23 }, // pirate home board
  "3144320756": { startHour: 18, endHour: 2 }, // documented private Metal Shop
  "4147894210": { startHour: 0, endHour: 24 }, // 247-line commercial giant
  "4153326106": { startHour: 0, endHour: 24 }, // The WELL: staff/conference hosts
  "4154943716": { startHour: 16, endHour: 23 }, // early home board
  "5124488950": { startHour: 19, endHour: 2 }, // LOD HQ night hours
  "5169386722": { startHour: 17, endHour: 23 }, // PDSLO / House of Files
  "7145228800": { startHour: 18, endHour: 22 }, // small suburban PCBoard
  "7183618664": { startHour: 20, endHour: 4 }, // Brooklyn warez board
  "8158955733": { startHour: 19, endHour: 2 }, // strict elite board
  "8182805710": { startHour: 18, endHour: 3 }, // LOD West
  "9148331171": { startHour: 20, endHour: 2 }, // phreak archive, evening calls
  "9165550142": { startHour: 8, endHour: 23 }, // neutral bridge keeps office hours
};

/**
 * Board temper 0-100 is a game abstraction, not a BBS package feature: no
 * period package shipped a mood meter. The values are reconstructions grounded
 * in each board's documented character and levers (validation, ratio blocks,
 * purges, bans); `sysop.ts` documents the mood thresholds. The loader appends
 * the reconstruction label to every sourceNote. Exported for the data spec.
 */
export const BOARD_TEMPERS: Record<string, number> = {
  "2013341507": 85, // membership-gated LOD elite
  "2019571976": 60, // carding traffic, wary sysop
  "2026539911": 10, // the honeypot is always friendly
  "2123944449": 80, // MOD elite, low tolerance
  "2128611224": 92, // invitation-only, hostile at rest
  "3104740421": 35, // public cyberpunk board
  "3125352761": 40, // pirate community, ratio-minded
  "3144320756": 78, // documented purges on Metal Shop
  "4147894210": 20, // commercial customer service
  "4153326106": 10, // The WELL community norms
  "4154943716": 25, // early hobbyist board
  "5124488950": 70, // LOD documentation standards
  "5169386722": 30, // list keeper, patient
  "7145228800": 65, // nervous small board
  "7183618664": 55, // warez board with a ban list
  "8158955733": 75, // ratio 1:5 and strict verification
  "8182805710": 50, // LOD West
  "9148331171": 35, // phreak archive
  "9165550142": 20, // neutral ground
};

function sysopReconstructionNote(status: BbsBoard['historicalStatus']): string {
  return ` Sysop office hours and temper are game reconstructions (no BBS package shipped a mood meter); they model documented levers such as validation, ratio blocks, purges and office hours. The board's own provenance remains ${status}. Preserved message traffic whose dates conflict with the corrected era is likewise reconstruction; thread dialogue uses invented handles.`;
}

for (const [number, seed] of Object.entries(BOARD_SEEDS)) {
  BBS_DIRECTORY[number] = {
    ...seed,
    welcomeScreens: BBS_WELCOME_SCREENS[number] ?? [],
    sysopSchedule: SYSOP_SCHEDULES[number] ?? { startHour: 9, endHour: 23 },
    temper: BOARD_TEMPERS[number] ?? 30,
    threads: BBS_THREADS[number] ?? [],
    sourceNote: seed.sourceNote + sysopReconstructionNote(seed.historicalStatus),
  };
}

/**
 * Task 6.2 — boards named in the zine corpus but absent from the 19 hand-built
 * seeds. REFERENCED_BOARDS carries the full runtime shape (welcome screen,
 * schedule, temper, threads), so the merge only appends the same scoped
 * reconstruction note the seed loader uses. The guard is deliberate: a
 * referenced phone number must never overwrite a hand-built board.
 */
for (const [number, board] of Object.entries(REFERENCED_BOARDS)) {
  if (BBS_DIRECTORY[number]) continue;
  BBS_DIRECTORY[number] = {
    ...board,
    sourceNote: board.sourceNote + sysopReconstructionNote(board.historicalStatus),
  };
}
