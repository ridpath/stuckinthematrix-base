import type { BbsBoard } from '../../types/telecom';

/**
 * Task 6.2 — full BBS lines for the boards named in the zine corpus.
 *
 * Build list: the ten `kind: 'bbs'` Task 6.1 review decisions left
 * `unavailable`. Each board is keyed by the phone number the corpus prints, so
 * the promoted reference resolves in BBS_DIRECTORY after the merge. Those
 * numbers are historical listings, not live lines.
 *
 * Provenance: for every board the corpus gives the name and number, and where a
 * listing names a sysop handie it is recorded as sourced metadata. Software,
 * welcome art, files, messages and threads are period-style reconstruction and
 * the sourceNote says so. Sourced sysop handies never author invented dialogue
 * on these referenced boards: messages, uploads and thread posts use fictional
 * co-sysop/caller handles. (The 19 hand-built seed boards in bbsDirectory.ts
 * are separately declared a historical-fiction homage; that exception does not
 * apply to this module.)
 *
 * This module deliberately does not import bbsDirectory.ts: the directory
 * imports this file and merges it after the hand-built seeds behind a guard.
 */
export const REFERENCED_BOARDS: Record<string, BbsBoard> = {
  "5169352481": {
    "name": "Plovernet",
    "connectAudio": "/audio/bbs_plovernet.mp3",
    "software": "WWIV-family",
    "family": "wwiv",
    "era": "1984-1986",
    "baudRate": 300,
    "sysop": "Quasi Moto",
    "location": "Long Island, NY",
    "lore": "Quasi Moto's Long Island hub, the busiest board of early 1984 and the network where LOD/H formed under founding member Lex Luthor. LDX stopped connecting callers to the 516 line before the carriers had a name for what a busy signal could cost them.",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "Main Board",
        "description": "Open traffic on the network's home node",
        "access": "public",
        "messages": [
          {
            "from": "NodeRunner",
            "to": "All",
            "subject": "Welcome to Plovernet",
            "date": "02/11/1984",
            "body": [
              "Node one is up on the 516 line.",
              "Keep the message base clean and put network questions in the notes area.",
              "If the line is busy, wait. It is busy for a reason."
            ]
          },
          {
            "from": "CarrierWhistle",
            "to": "All",
            "subject": "LDX blocked the line again",
            "date": "03/02/1984",
            "body": [
              "Three calls in a row died before the first ring.",
              "The long-distance service will not complete the number anymore.",
              "Log the time and the exchange if it happens to you."
            ]
          },
          {
            "from": "The Ferryman",
            "to": "All",
            "subject": "Node rules",
            "date": "03/05/1984",
            "body": [
              "No live numbers in the public base.",
              "Upload only text you can explain. No binaries on this node.",
              "The board stays open while the line stays quiet."
            ]
          }
        ]
      },
      {
        "name": "Network Notes",
        "description": "Node lists, schedules and carrier complaints",
        "access": "public",
        "messages": [
          {
            "from": "PulseDial",
            "to": "All",
            "subject": "New node in the 305",
            "date": "06/18/1984",
            "body": [
              "A second node came up this week.",
              "It carries the same message base as the home line.",
              "Ask the sysop for the dial schedule before you try it."
            ]
          },
          {
            "from": "BlueStatic",
            "to": "All",
            "subject": "Long-distance bills",
            "date": "09/09/1984",
            "body": [
              "The last statement was three pages long.",
              "If you are calling from out of state, keep a log.",
              "The carrier is starting to ask questions about the traffic."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "Network Documentation",
        "description": "Node lists, rules and carrier notes",
        "files": [
          {
            "name": "plovernet_nodes.txt",
            "size": "18K",
            "uploader": "NodeRunner",
            "date": "02/20/1984",
            "desc": "Node list and dial-in hours"
          },
          {
            "name": "ldx_block_log.txt",
            "size": "6K",
            "uploader": "CarrierWhistle",
            "date": "03/02/1984",
            "desc": "Notes on LDX call blocking"
          },
          {
            "name": "net_etiquette.doc",
            "size": "12K",
            "uploader": "The Ferryman",
            "date": "03/05/1984",
            "desc": "Rules for hub traffic"
          }
        ]
      },
      {
        "name": "Phreak Notes",
        "description": "Theory and local-loop observations",
        "files": [
          {
            "name": "2600_theory.txt",
            "size": "24K",
            "uploader": "BlueStatic",
            "date": "07/14/1984",
            "desc": "Tone theory, no live switch data"
          },
          {
            "name": "loop_notes.txt",
            "size": "9K",
            "uploader": "PulseDial",
            "date": "08/02/1984",
            "desc": "Local loop observations"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "NodeRunner",
        "location": "Long Island, NY",
        "lastCall": "Today 21:14",
        "calls": 4211,
        "status": "online"
      },
      {
        "handle": "CarrierWhistle",
        "location": "Queens, NY",
        "lastCall": "Yesterday",
        "calls": 1873,
        "status": "offline"
      },
      {
        "handle": "BlueStatic",
        "location": "Brooklyn, NY",
        "lastCall": "2 days ago",
        "calls": 942,
        "status": "offline"
      },
      {
        "handle": "PulseDial",
        "location": "Newark, NJ",
        "lastCall": "3 days ago",
        "calls": 611,
        "status": "offline"
      }
    ],
    "welcomeScreens": [
        "╔══════════════════════════════════════════════════════════╗",
        "║   ██████╗ ██╗      ██████╗ ██╗   ██╗███████╗██████╗     ║",
        "║   ██╔══██╗██║     ██╔═══██╗██║   ██║██╔════╝██╔══██╗    ║",
        "║   ██████╔╝██║     ██║   ██║██║   ██║█████╗  ██████╔╝    ║",
        "║   ██╔═══╝ ██║     ██║   ██║╚██╗ ██╔╝██╔══╝  ██╔══██╗    ║",
        "║   ██║     ███████╗╚██████╔╝ ╚████╔╝ ███████╗██║  ██║    ║",
        "║   ╚═╝     ╚══════╝ ╚═════╝   ╚═══╝  ╚══════╝╚═╝  ╚═╝    ║",
        "╠══════════════════════════════════════════════════════════╣",
        "║  Long Island hub | LOD/H territory | 300 Baud            ║",
        "║  Sysop: Quasi Moto | Node 1 of 2                         ║",
        "║  'The line is busy because the scene is here.'           ║",
        "╚══════════════════════════════════════════════════════════╝",
        "",
        "Historical number - do not dial. Reconstruction, not a live line.",
        ""
    ],
    "historicalStatus": "reconstruction",
    "sourceNote": "LOD/H Technical Journal 4 (lines 2075-2087) records Quasi Moto putting up the Long Island board named PLOVERNET, dates it to January 1984 and prints 516-935-2481; Phrack 6 (line 126) names Lex Luthor as the founding member of LOD/H, which formed on Plovernet, and Phrack 43's sysop table (line 16408) lists Plover-NET with Quasi Moto as sysop. Quasi Moto is the documented sysop; the WWIV-family package, the Ferryman co-sysop handle, welcome art, files, messages and threads are a period-style reconstruction, and all dialogue uses invented handles. Historical number - do not dial. Plovernet is intentionally left untagged/neutral in the standing ledger as the shared historical origin node for LOD/H.",
    "threads": [
      {
        "title": "LDX is blocking the hub line",
        "posts": [
          {
            "from": "FerryWatcher",
            "date": "03/04/1984",
            "body": [
              "The call completed on the fourth try this morning.",
              "By evening the trunk refused it again.",
              "If LDX is screening the number, the node list is the first thing to fix."
            ]
          },
          {
            "from": "ToneMatrix",
            "date": "03/06/1984",
            "body": [
              "It is not a fault on our end. The carrier is treating the line as a billing problem.",
              "Keep the public base free of guesses about why.",
              "The sysop has the logs."
            ]
          },
          {
            "from": "LineNoise",
            "date": "03/07/1984",
            "body": [
              "Same from the 212 side.",
              "A different exchange answers, then drops before the handshake.",
              "I wrote the times down and left them in the notes area."
            ]
          }
        ]
      },
      {
        "title": "New node application",
        "posts": [
          {
            "from": "NodeScout",
            "date": "05/12/1984",
            "body": [
              "We have a spare 300-baud modem and a second line in the 305.",
              "The machine can hold the text base overnight.",
              "What does the hub need before a node is listed?"
            ]
          },
          {
            "from": "PacketPilot",
            "date": "05/14/1984",
            "body": [
              "A node needs the same message base and a schedule nobody argues about.",
              "Do not list a number until the line answers for a full week.",
              "After that the sysop adds it to the node file."
            ]
          }
        ]
      },
      {
        "title": "Keep the file area clean",
        "posts": [
          {
            "from": "FileFerry",
            "date": "10/02/1984",
            "body": [
              "Two uploads this week were the same text under different names.",
              "Check the index before you upload.",
              "The board has limited space and a long memory."
            ]
          },
          {
            "from": "TapeLoop",
            "date": "10/04/1984",
            "body": [
              "I pulled the duplicate and left a note.",
              "The list of live numbers stays out of the public base.",
              "Everything else is fair game for discussion."
            ]
          }
        ]
      }
    ],
    "sysopSchedule": { "startHour": 18, "endHour": 2 },
    "temper": 45
  },

  "3143948259": {
    "name": "Metal Shop Brewery",
    "connectAudio": "/audio/bbs_metal_shop_brewery.mp3",
    "software": "PCBoard",
    "family": "pcboard",
    "era": "1987-1990",
    "baudRate": 1200,
    "sysop": "Beer Wolf",
    "location": "St. Louis, MO",
    "lore": "Beer Wolf's Metal Shop sister board, listed in Phrack 20's sysop roll. Phrack 4 describes the Brewery as mainly an IBM pirate board running under DoubleDos, one step sideways from Metal Shop Private.",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "Brewery Lobby",
        "description": "Open traffic and board news",
        "access": "public",
        "messages": [
          {
            "from": "MaltLoop",
            "to": "All",
            "subject": "The Brewery is still standing",
            "date": "06/14/1988",
            "body": [
              "The board came back up after the move.",
              "Same number, same file base, faster line.",
              "New callers get read-only until they leave a real intro."
            ]
          },
          {
            "from": "KegTap",
            "to": "All",
            "subject": "DoubleDos notes",
            "date": "07/02/1988",
            "body": [
              "The multitasker notes in the file area are worth reading before you upload.",
              "Two things running at once does not mean two free drives.",
              "Ask first if you are not sure."
            ]
          },
          {
            "from": "MashTun",
            "to": "All",
            "subject": "Phrack 20 and the sysop list",
            "date": "10/14/1988",
            "body": [
              "Phrack 20 prints the Brewery number next to the Private board.",
              "That listing is history now, not an invitation.",
              "Keep the file requests in the proper area."
            ]
          }
        ]
      },
      {
        "name": "File Requests",
        "description": "Wants, trades and upload notes",
        "access": "public",
        "messages": [
          {
            "from": "WortHog",
            "to": "All",
            "subject": "Looking for a clean disk image",
            "date": "08/09/1988",
            "body": [
              "The last copy of the disk had bad sectors.",
              "If someone has a verified image, leave a note.",
              "No live numbers, no account talk."
            ]
          },
          {
            "from": "BarrelRider",
            "to": "WortHog",
            "subject": "RE: clean disk image",
            "date": "08/11/1988",
            "body": [
              "I have one that reads under DoubleDos.",
              "It will go up after the nightly purge.",
              "Check the upload log."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "Brewery Administration",
        "description": "Rules, status and the Phrack index",
        "files": [
          {
            "name": "brewery_rules.txt",
            "size": "8K",
            "uploader": "MashTun",
            "date": "06/14/1988",
            "desc": "Validation and upload rules"
          },
          {
            "name": "phrack20_index.txt",
            "size": "21K",
            "uploader": "MaltLoop",
            "date": "10/14/1988",
            "desc": "Index of the Phrack 20 files"
          }
        ]
      },
      {
        "name": "IBM Pirate Shelf",
        "description": "DOS utilities and period disk notes",
        "files": [
          {
            "name": "double_dos_notes.txt",
            "size": "14K",
            "uploader": "KegTap",
            "date": "07/02/1988",
            "desc": "Multitasker notes for the Brewery node"
          },
          {
            "name": "disk_verify.com",
            "size": "32K",
            "uploader": "WortHog",
            "date": "08/09/1988",
            "desc": "Disk verification utility"
          },
          {
            "name": "brewery_catalog.txt",
            "size": "47K",
            "uploader": "BarrelRider",
            "date": "09/01/1988",
            "desc": "Annotated upload catalog"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "MaltLoop",
        "location": "St. Louis, MO",
        "lastCall": "Today 19:42",
        "calls": 2311,
        "status": "online"
      },
      {
        "handle": "KegTap",
        "location": "St. Louis, MO",
        "lastCall": "Yesterday",
        "calls": 1477,
        "status": "offline"
      },
      {
        "handle": "WortHog",
        "location": "Belleville, IL",
        "lastCall": "2 days ago",
        "calls": 890,
        "status": "offline"
      },
      {
        "handle": "BarrelRider",
        "location": "St. Charles, MO",
        "lastCall": "4 days ago",
        "calls": 504,
        "status": "offline"
      }
    ],
    "welcomeScreens": [
        "╔══════════════════════════════════════════════════════════╗",
        "║   ███╗   ███╗███████╗████████╗ █████╗ ██╗                ║",
        "║   ████╗ ████║██╔════╝╚══██╔══╝██╔══██╗██║                ║",
        "║   ██╔████╔██║█████╗     ██║   ███████║██║                ║",
        "║   ██║╚██╔╝██║██╔══╝     ██║   ██╔══██║██║                ║",
        "║   ██║ ╚═╝ ██║███████╗   ██║   ██║  ██║███████╗           ║",
        "║   ╚═╝     ╚═╝╚══════╝   ╚═╝   ╚═╝  ╚═╝╚══════╝           ║",
        "║                  S H O P   B R E W E R Y                 ║",
        "╠══════════════════════════════════════════════════════════╣",
        "║  Running: PCBoard | 1200 Baud | St. Louis, MO            ║",
        "║  Sysop: Beer Wolf | Sister node to Metal Shop Private    ║",
        "╚══════════════════════════════════════════════════════════╝",
        "",
        "Historical number - do not dial. Reconstruction, not a live line.",
        ""
    ],
    "historicalStatus": "reconstruction",
    "sourceNote": "Phrack 20's sysop list (line 493) prints Metal Shop Brewery at 314-394-8259, sysop Beer Wolf, and Phrack 4 describes it as mainly an IBM pirate board on DoubleDos. The PCBoard package, welcome art and file base are a period-style reconstruction; the name, number and sysop handie are the sourced facts, but the sourced handie appears only in the sysop field and welcome screen - every message, upload and thread is written under an invented handle. Historical number - do not dial.",
    "threads": [
      {
        "title": "DoubleDos and the late shift",
        "posts": [
          {
            "from": "BottleCap",
            "date": "07/08/1988",
            "body": [
              "The multitasker makes the nightly purge less painful.",
              "One task runs the board while the other copies the upload shelf.",
              "Do not run a disk utility at the same time. I learned that the hard way."
            ]
          },
          {
            "from": "Ferment",
            "date": "07/09/1988",
            "body": [
              "The trick is to leave the second task idle until after midnight.",
              "The board is stable when the file copy starts late.",
              "Write it up for the notes area."
            ]
          }
        ]
      },
      {
        "title": "Validation queue for new callers",
        "posts": [
          {
            "from": "BarleyNode",
            "date": "08/22/1988",
            "body": [
              "Three new accounts are waiting on a real intro.",
              "One posted nothing but a wanted list.",
              "Read-only until someone vouches."
            ]
          },
          {
            "from": "CaskLine",
            "date": "08/23/1988",
            "body": [
              "The voucher list is in the admin file.",
              "A caller who uploads a clean utility gets promoted the same night.",
              "No exceptions for handles from other boards."
            ]
          },
          {
            "from": "HopRoute",
            "date": "08/25/1988",
            "body": [
              "I will vouch for the caller from the 618 side.",
              "The intro was short but the upload checked out."
            ]
          }
        ]
      },
      {
        "title": "Phrack 20 is out",
        "posts": [
          {
            "from": "BrewLine",
            "date": "10/14/1988",
            "body": [
              "Issue twenty landed on the shelf this morning.",
              "The Metal Shop files are the best part.",
              "Read it before the shelf closes."
            ]
          },
          {
            "from": "BottleCap",
            "date": "10/15/1988",
            "body": [
              "The sysop list is a snapshot, not a phone book.",
              "Do not call the numbers in it.",
              "Archive the text and leave the line alone."
            ]
          }
        ]
      }
    ],
    "sysopSchedule": { "startHour": 19, "endHour": 2 },
    "temper": 55
  },

  "2013664431": {
    "name": "The Private Sector",
    "connectAudio": "/audio/bbs_private_sector.mp3",
    "software": "WWIV",
    "family": "wwiv",
    "era": "1987-1990",
    "baudRate": 1200,
    "sysop": "Private Sector",
    "location": "New Jersey",
    "lore": "A New Jersey elite board on Phrack 20's sysop roll, already marked temporarily down in October 1988. The listing is the record; the line is not.",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "General",
        "description": "Open traffic while the board is up",
        "access": "public",
        "messages": [
          {
            "from": "JerseyGhost",
            "to": "All",
            "subject": "Down again",
            "date": "09/28/1988",
            "body": [
              "The node dropped around midnight and has not come back.",
              "If you see a carrier, leave the time in the notes.",
              "Do not page the sysop about it twice."
            ]
          },
          {
            "from": "VaultLine",
            "to": "All",
            "subject": "Where the regulars went",
            "date": "10/03/1988",
            "body": [
              "Most of the old crowd is on the 201 board that stayed up.",
              "The Private Sector is still the archive, even when the line is dead.",
              "Keep the message base readable for when it returns."
            ]
          }
        ]
      },
      {
        "name": "Sysop Desk",
        "description": "Rules and account questions",
        "access": "public",
        "messages": [
          {
            "from": "Deadbolt",
            "to": "All",
            "subject": "Account notes",
            "date": "08/16/1988",
            "body": [
              "New accounts are validated on the weekend.",
              "Put a working contact in the questionnaire, not a board number.",
              "The line is not a switchboard."
            ]
          },
          {
            "from": "ModemMason",
            "to": "Deadbolt",
            "subject": "RE: account notes",
            "date": "08/18/1988",
            "body": [
              "Understood. The contact field is filled in.",
              "The board was stable at 1200 until the storm.",
              "I will leave the line alone until you post status."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "Sector Library",
        "description": "Board records and regional notes",
        "files": [
          {
            "name": "sector_status.txt",
            "size": "5K",
            "uploader": "Deadbolt",
            "date": "09/28/1988",
            "desc": "Current node status and hours"
          },
          {
            "name": "201_boards.txt",
            "size": "39K",
            "uploader": "VaultLine",
            "date": "07/12/1988",
            "desc": "Annotated 201-area board list"
          },
          {
            "name": "wwiv_doors.doc",
            "size": "27K",
            "uploader": "ModemMason",
            "date": "06/22/1988",
            "desc": "Door setup notes for the node"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "JerseyGhost",
        "location": "Newark, NJ",
        "lastCall": "Today 16:08",
        "calls": 3188,
        "status": "online"
      },
      {
        "handle": "VaultLine",
        "location": "Trenton, NJ",
        "lastCall": "Yesterday",
        "calls": 2044,
        "status": "offline"
      },
      {
        "handle": "ModemMason",
        "location": "Edison, NJ",
        "lastCall": "3 days ago",
        "calls": 776,
        "status": "offline"
      }
    ],
    "welcomeScreens": [
        "╔══════════════════════════════════════════════════════════╗",
        "║   ██████╗ ██████╗ ██╗██╗   ██╗ █████╗ ████████╗███████╗ ║",
        "║   ██╔══██╗██╔══██╗██║██║   ██║██╔══██╗╚══██╔══╝██╔════╝ ║",
        "║   ██████╔╝██████╔╝██║██║   ██║███████║   ██║   █████╗   ║",
        "║   ██╔═══╝ ██╔══██╗██║╚██╗ ██╔╝██╔══██║   ██║   ██╔══╝   ║",
        "║   ██║     ██║  ██║██║ ╚████╔╝ ██║  ██║   ██║   ███████╗ ║",
        "║   ╚═╝     ╚═╝  ╚═╝╚═╝  ╚═══╝  ╚═╝  ╚═╝   ╚═╝   ╚══════╝ ║",
        "║                    S E C T O R                           ║",
        "╠══════════════════════════════════════════════════════════╣",
        "║  Running: WWIV | 1200 Baud | New Jersey                  ║",
        "║  Sysop: Private Sector | Status: TEMPORARILY DOWN        ║",
        "╚══════════════════════════════════════════════════════════╝",
        "",
        "Historical number - do not dial. Reconstruction, not a live line.",
        ""
    ],
    "historicalStatus": "reconstruction",
    "sourceNote": "Phrack 20's sysop list (line 494) prints The Private Sector at 201-366-4431, sysop Private Sector, marked temporarily down. The WWIV package, welcome art and file base are a period-style reconstruction; the name, number, sysop handie and the down status are the sourced facts, but the sourced handie appears only in the sysop field and welcome screen - every message, upload and thread is written under an invented handle. Historical number - do not dial.",
    "threads": [
      {
        "title": "Board is down again",
        "posts": [
          {
            "from": "Turnstile",
            "date": "10/02/1988",
            "body": [
              "Third night with no carrier.",
              "The line answers but the node never picks up.",
              "I left the times in the status file."
            ]
          },
          {
            "from": "NightLedger",
            "date": "10/03/1988",
            "body": [
              "The sysop posted that the node is being rebuilt.",
              "Calling it every hour will not make the rebuild faster.",
              "Wait for the status file to change."
            ]
          }
        ]
      },
      {
        "title": "Where the regulars moved",
        "posts": [
          {
            "from": "RedactedCall",
            "date": "10/06/1988",
            "body": [
              "Most of the old message traffic moved to the 201 board that is still up.",
              "The Private Sector archive is the part worth waiting for.",
              "Do not repost the old numbers in the open."
            ]
          },
          {
            "from": "Extension",
            "date": "10/07/1988",
            "body": [
              "The archive is mirrored on a private node.",
              "Ask the sysop by board mail when the line returns.",
              "No public list of the mirror."
            ]
          }
        ]
      },
      {
        "title": "New user questions",
        "posts": [
          {
            "from": "HoldTone",
            "date": "08/20/1988",
            "body": [
              "The questionnaire asks for a contact that is not a board number.",
              "What counts as a contact?",
              "I do not want to get rejected for a bad answer."
            ]
          },
          {
            "from": "Turnstile",
            "date": "08/21/1988",
            "body": [
              "A voice number or a mail drop the sysop can verify.",
              "Not another board and not a pager you do not own.",
              "Answer honestly and wait for the weekend."
            ]
          }
        ]
      }
    ],
    "sysopSchedule": { "startHour": 20, "endHour": 3 },
    "temper": 65
  },

  "2196591503": {
    "name": "ShadowSpawn",
    "connectAudio": "/audio/bbs_shadowspawn.mp3",
    "software": "WWIV",
    "family": "wwiv",
    "era": "1987-1990",
    "baudRate": 1200,
    "sysop": "The Psychic Warlord",
    "location": "Indiana",
    "lore": "An Indiana elite board with a locked front door and a two-word login notice, listed in Phrack 20. The sysop's handle is the only name the corpus gives.",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "Threshold",
        "description": "The public room before validation",
        "access": "public",
        "messages": [
          {
            "from": "GrimLamp",
            "to": "All",
            "subject": "The door is locked for a reason",
            "date": "05/17/1988",
            "body": [
              "New callers see the threshold and nothing else.",
              "Leave an intro and a contact in the questionnaire.",
              "The sysop decides who gets the key."
            ]
          },
          {
            "from": "VelvetNull",
            "to": "All",
            "subject": "Login notice changed",
            "date": "06/09/1988",
            "body": [
              "The front page has a new two-word notice.",
              "It is a greeting, not a password to share.",
              "Do not post it on other boards."
            ]
          },
          {
            "from": "KeyBearer",
            "to": "All",
            "subject": "House rules",
            "date": "07/01/1988",
            "body": [
              "No live numbers. No account talk. No pages after four.",
              "The board goes dark when the line gets noisy.",
              "That is not a threat. It is a schedule."
            ]
          }
        ]
      },
      {
        "name": "Locked Room",
        "description": "Validated callers only",
        "access": "public",
        "messages": [
          {
            "from": "WarlockWannabe",
            "to": "Elite",
            "subject": "Key rotation",
            "date": "08/12/1988",
            "body": [
              "The room key rotates on the first weekend of the month.",
              "If your account stops opening the door, it is not a bug.",
              "Ask on the threshold."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "Threshold Files",
        "description": "Rules and public notes",
        "files": [
          {
            "name": "shadowspawn_rules.txt",
            "size": "7K",
            "uploader": "KeyBearer",
            "date": "07/01/1988",
            "desc": "Door policy and validation rules"
          },
          {
            "name": "login_notice.txt",
            "size": "3K",
            "uploader": "VelvetNull",
            "date": "06/09/1988",
            "desc": "History of the front-door notice"
          }
        ]
      },
      {
        "name": "Locked Shelf",
        "description": "Validated callers only",
        "files": [
          {
            "name": "occult_texts.zip",
            "size": "188K",
            "uploader": "GrimLamp",
            "date": "09/02/1988",
            "desc": "Period occult zines and text files"
          },
          {
            "name": "midnight_notes.txt",
            "size": "11K",
            "uploader": "WarlockWannabe",
            "date": "09/19/1988",
            "desc": "Late-night board notes"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "GrimLamp",
        "location": "Indianapolis, IN",
        "lastCall": "Today 22:51",
        "calls": 1934,
        "status": "online"
      },
      {
        "handle": "VelvetNull",
        "location": "Fort Wayne, IN",
        "lastCall": "Yesterday",
        "calls": 1208,
        "status": "offline"
      },
      {
        "handle": "WarlockWannabe",
        "location": "Bloomington, IN",
        "lastCall": "5 days ago",
        "calls": 433,
        "status": "offline"
      }
    ],
    "welcomeScreens": [
        "╔══════════════════════════════════════════════════════════╗",
        "║   ███████╗██╗  ██╗ █████╗ ██████╗  ██████╗ ██╗    ██╗   ║",
        "║   ██╔════╝██║  ██║██╔══██╗██╔══██╗██╔═══██╗██║    ██║   ║",
        "║   ███████╗███████║███████║██║  ██║██║   ██║██║ █╗ ██║   ║",
        "║   ╚════██║██╔══██║██╔══██║██║  ██║██║   ██║██║███╗██║   ║",
        "║   ███████║██║  ██║██║  ██║██████╔╝╚██████╔╝╚███╔███╔╝   ║",
        "║   ╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝╚═════╝  ╚═════╝  ╚══╝╚══╝    ║",
        "║                    S P A W N                             ║",
        "╠══════════════════════════════════════════════════════════╣",
        "║  Running: WWIV | 1200 Baud | Indiana                     ║",
        "║  Sysop: The Psychic Warlord | Validated callers only     ║",
        "╚══════════════════════════════════════════════════════════╝",
        "",
        "Historical number - do not dial. Reconstruction, not a live line.",
        ""
    ],
    "historicalStatus": "reconstruction",
    "sourceNote": "Phrack 20's sysop list (line 498) prints ShadowSpawn at 219-659-1503 with a login notice and sysop The Psychic Warlord. The WWIV package, welcome art and file base are a period-style reconstruction; the login string printed in the listing is documented but is not reproduced as a game gate. The sourced handie appears only in the sysop field and welcome screen - every message, upload and thread is written under an invented handle. Historical number - do not dial.",
    "threads": [
      {
        "title": "The login string is not a password",
        "posts": [
          {
            "from": "CandleWire",
            "date": "07/15/1988",
            "body": [
              "New callers keep posting the front-door notice as if it were a key.",
              "It is a greeting. The sysop validates the account by hand.",
              "Stop sharing it."
            ]
          },
          {
            "from": "SableNode",
            "date": "07/16/1988",
            "body": [
              "The notice changes when the sysop gets bored.",
              "If you copied it from another board, it is already out of date.",
              "Read the threshold."
            ]
          }
        ]
      },
      {
        "title": "Invite rotation",
        "posts": [
          {
            "from": "HexDoor",
            "date": "08/05/1988",
            "body": [
              "Two accounts were removed from the locked room this month.",
              "The invite list is not a permanent status.",
              "Do not ask a validated caller to vouch for you twice."
            ]
          },
          {
            "from": "ThresholdKeeper",
            "date": "08/06/1988",
            "body": [
              "The rotation is posted on the first weekend.",
              "A vouch only counts if the caller has been active for a month.",
              "That is the whole policy."
            ]
          }
        ]
      },
      {
        "title": "Why the board goes dark at four",
        "posts": [
          {
            "from": "VelvetKey",
            "date": "09/09/1988",
            "body": [
              "The line drops every night around four.",
              "It is not a crash. The sysop takes the board down for the phone line.",
              "Keep your calls before midnight."
            ]
          },
          {
            "from": "CandleWire",
            "date": "09/10/1988",
            "body": [
              "The schedule is in the rules file.",
              "Calling during the dark hours just gets you a busy signal.",
              "Plan around it."
            ]
          }
        ]
      }
    ],
    "sysopSchedule": { "startHour": 21, "endHour": 4 },
    "temper": 70
  },

  "3047442253": {
    "name": "Pirate 80",
    "connectAudio": "/audio/bbs_pirate_80.mp3",
    "software": "PCBoard",
    "family": "pcboard",
    "era": "1987-1990",
    "baudRate": 1200,
    "sysop": "Scan Man",
    "location": "West Virginia",
    "lore": "Scan Man's 304-area node on Phrack 20's sysop roll, named after the pirate boards of the earlier Phrack lists and still trading files when the issue went out.",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "Main Deck",
        "description": "Open traffic and board news",
        "access": "public",
        "messages": [
          {
            "from": "DeckHand",
            "to": "All",
            "subject": "Welcome aboard",
            "date": "04/12/1988",
            "body": [
              "The board is up on the new line.",
              "Keep the upload descriptions honest and the ratio clean.",
              "New callers are read-only for a week."
            ]
          },
          {
            "from": "Broadside",
            "to": "All",
            "subject": "Phrack 20 list",
            "date": "10/13/1988",
            "body": [
              "The sysop list is out and the board is on it.",
              "That means more callers, not more access.",
              "Do not give the file password to strangers."
            ]
          },
          {
            "from": "Quartermaster",
            "to": "All",
            "subject": "Purge night",
            "date": "09/01/1988",
            "body": [
              "The file base gets purged on the first of the month.",
              "Anything without a description goes first.",
              "Save what you want before midnight."
            ]
          }
        ]
      },
      {
        "name": "Uploads",
        "description": "Upload notes and requests",
        "access": "public",
        "messages": [
          {
            "from": "Buccaneer",
            "to": "All",
            "subject": "Request: terminal program",
            "date": "06/06/1988",
            "body": [
              "Looking for a terminal program that handles 1200 on a clone.",
              "The one on the shelf keeps dropping characters.",
              "Leave a note if you have a tested copy."
            ]
          },
          {
            "from": "DeckHand",
            "to": "Buccaneer",
            "subject": "RE: terminal program",
            "date": "06/08/1988",
            "body": [
              "The second copy on the shelf works.",
              "Check the description before you download it.",
              "The bad one is still there for comparison."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "Deck Library",
        "description": "Board rules and regional notes",
        "files": [
          {
            "name": "pirate80_rules.txt",
            "size": "9K",
            "uploader": "Quartermaster",
            "date": "04/12/1988",
            "desc": "Ratio and upload rules"
          },
          {
            "name": "304_codes.txt",
            "size": "26K",
            "uploader": "Broadside",
            "date": "05/20/1988",
            "desc": "Annotated 304-area board list"
          },
          {
            "name": "phreak_archive.zip",
            "size": "204K",
            "uploader": "Buccaneer",
            "date": "08/15/1988",
            "desc": "Period phreak text archive"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "DeckHand",
        "location": "Charleston, WV",
        "lastCall": "Today 18:22",
        "calls": 2740,
        "status": "online"
      },
      {
        "handle": "Broadside",
        "location": "Huntington, WV",
        "lastCall": "Yesterday",
        "calls": 1511,
        "status": "offline"
      },
      {
        "handle": "Buccaneer",
        "location": "Parkersburg, WV",
        "lastCall": "3 days ago",
        "calls": 688,
        "status": "offline"
      }
    ],
    "welcomeScreens": [
        "╔══════════════════════════════════════════════════════════╗",
        "║   ██████╗ ██╗██████╗  █████╗ ████████╗███████╗           ║",
        "║   ██╔══██╗██║██╔══██╗██╔══██╗╚══██╔══╝██╔════╝           ║",
        "║   ██████╔╝██║██████╔╝███████║   ██║   █████╗             ║",
        "║   ██╔═══╝ ██║██╔══██╗██╔══██║   ██║   ██╔══╝             ║",
        "║   ██║     ██║██║  ██║██║  ██║   ██║   ███████╗           ║",
        "║   ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝   ╚═╝   ╚══════╝           ║",
        "║                        8 0                               ║",
        "╠══════════════════════════════════════════════════════════╣",
        "║  Running: PCBoard | 1200 Baud | West Virginia            ║",
        "║  Sysop: Scan Man | Ratio 1:3 | Purge first of month      ║",
        "╚══════════════════════════════════════════════════════════╝",
        "",
        "Historical number - do not dial. Reconstruction, not a live line.",
        ""
    ],
    "historicalStatus": "reconstruction",
    "sourceNote": "Phrack 20's sysop list (line 503) prints Pirate 80 at 304-744-2253, sysop Scan Man. The PCBoard package, welcome art and file base are a period-style reconstruction; the name, number and sysop handie are the sourced facts, but the sourced handie appears only in the sysop field and welcome screen - every message, upload and thread is written under an invented handle. Historical number - do not dial.",
    "threads": [
      {
        "title": "Upload ratio",
        "posts": [
          {
            "from": "PowderMonkey",
            "date": "05/08/1988",
            "body": [
              "The ratio moved to one in three this month.",
              "One kilobyte up for every three down.",
              "That is still generous compared with the 718 boards."
            ]
          },
          {
            "from": "JollyModem",
            "date": "05/09/1988",
            "body": [
              "The ratio is in the rules file.",
              "If you cannot upload, download the small files first.",
              "The board does not make exceptions for handles."
            ]
          }
        ]
      },
      {
        "title": "Cutlass's purge night",
        "posts": [
          {
            "from": "Cutlass",
            "date": "09/02/1988",
            "body": [
              "Half the shelf disappeared at midnight.",
              "Anything without a description went first.",
              "The sysop warned about it for two weeks."
            ]
          },
          {
            "from": "MastStep",
            "date": "09/03/1988",
            "body": [
              "The good stuff survived.",
              "Write a real description next time and it will stay.",
              "That is the whole lesson."
            ]
          }
        ]
      },
      {
        "title": "Phrack 20 list",
        "posts": [
          {
            "from": "HoldFast",
            "date": "10/14/1988",
            "body": [
              "The sysop list is out.",
              "The board number is in it, so expect a crowd tonight.",
              "Keep the file password off the public base."
            ]
          },
          {
            "from": "PowderMonkey",
            "date": "10/15/1988",
            "body": [
              "A crowd is fine. A crowd that posts live numbers is not.",
              "The sysop will lock the upload area if it gets sloppy.",
              "Warn the new callers."
            ]
          }
        ]
      }
    ],
    "sysopSchedule": { "startHour": 19, "endHour": 2 },
    "temper": 50
  },

  "3053956906": {
    "name": "Digital Logic's Data Service",
    "connectAudio": "/audio/bbs_digital_logic.mp3",
    "software": "WWIV",
    "family": "wwiv",
    "era": "1987-1990",
    "baudRate": 2400,
    "sysop": "Digital Logic",
    "location": "Miami, FL",
    "lore": "Digital Logic's Miami node, printed as a contact board in Phrack 16 and listed again in Phrack 20's sysop roll. A data service first, a message board second.",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "Data Line",
        "description": "Open traffic and service notes",
        "access": "public",
        "messages": [
          {
            "from": "GateArray",
            "to": "All",
            "subject": "2400 on a noisy line",
            "date": "03/11/1988",
            "body": [
              "The new line holds 2400 most nights.",
              "If you get garbage, drop to 1200 and try again.",
              "The carrier is the weak point, not the board."
            ]
          },
          {
            "from": "BitMask",
            "to": "All",
            "subject": "Contact list update",
            "date": "04/02/1988",
            "body": [
              "The contact list in the file area is current as of this week.",
              "Do not add a number unless the line answered twice.",
              "The sysop checks before the next revision."
            ]
          },
          {
            "from": "NodeOperator",
            "to": "All",
            "subject": "Welcome to the Data Service",
            "date": "05/01/1988",
            "body": [
              "This node is for data and text traffic.",
              "No live numbers in the public base.",
              "New accounts are validated after a real intro."
            ]
          }
        ]
      },
      {
        "name": "New User",
        "description": "Questionnaire and validation",
        "access": "public",
        "messages": [
          {
            "from": "MiamiVice",
            "to": "All",
            "subject": "New handle",
            "date": "06/19/1988",
            "body": [
              "New caller here. The questionnaire asks for a contact that is not a board.",
              "What does the sysop accept?",
              "I do not want to lose the account over a bad answer."
            ]
          },
          {
            "from": "GateArray",
            "to": "MiamiVice",
            "subject": "RE: new handle",
            "date": "06/20/1988",
            "body": [
              "A voice number or a mail drop you actually control.",
              "The sysop checks it before validation.",
              "Be patient. The weekend queue is long."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "Service Files",
        "description": "Contact lists and node documentation",
        "files": [
          {
            "name": "dlog_service.txt",
            "size": "10K",
            "uploader": "NodeOperator",
            "date": "05/01/1988",
            "desc": "Node rules and service hours"
          },
          {
            "name": "305_contacts.txt",
            "size": "34K",
            "uploader": "BitMask",
            "date": "04/02/1988",
            "desc": "Annotated contact list"
          },
          {
            "name": "2400_tuning.doc",
            "size": "19K",
            "uploader": "GateArray",
            "date": "03/11/1988",
            "desc": "Modem tuning notes for the node"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "GateArray",
        "location": "Miami, FL",
        "lastCall": "Today 20:06",
        "calls": 3520,
        "status": "online"
      },
      {
        "handle": "BitMask",
        "location": "Hialeah, FL",
        "lastCall": "Yesterday",
        "calls": 1966,
        "status": "offline"
      },
      {
        "handle": "MiamiVice",
        "location": "Fort Lauderdale, FL",
        "lastCall": "4 days ago",
        "calls": 412,
        "status": "offline"
      }
    ],
    "welcomeScreens": [
        "╔══════════════════════════════════════════════════════════╗",
        "║   ██████╗  █████╗ ████████╗ █████╗                       ║",
        "║   ██╔══██╗██╔══██╗╚══██╔══╝██╔══██╗                      ║",
        "║   ██║  ██║███████║   ██║   ███████║                      ║",
        "║   ██║  ██║██╔══██║   ██║   ██╔══██║                      ║",
        "║   ██████╔╝██║  ██║   ██║   ██║  ██║                      ║",
        "║   ╚═════╝ ╚═╝  ╚═╝   ╚═╝   ╚═╝  ╚═╝                      ║",
        "║              D I G I T A L   L O G I C                   ║",
        "╠══════════════════════════════════════════════════════════╣",
        "║  Running: WWIV | 2400 Baud | Miami, FL                   ║",
        "║  Sysop: Digital Logic | Data service and message base    ║",
        "╚══════════════════════════════════════════════════════════╝",
        "",
        "Historical number - do not dial. Reconstruction, not a live line.",
        ""
    ],
    "historicalStatus": "reconstruction",
    "sourceNote": "Phrack 16's contact list (line 652) and Phrack 20's sysop list (line 504) both print Digital Logic at 305-395-6906, with Phrack 20 naming the Data Service. The WWIV package, welcome art and file base are a period-style reconstruction; the name, number and sysop handie are the sourced facts, but the sourced handie appears only in the sysop field and welcome screen - every message, upload and thread is written under an invented handle. Historical number - do not dial.",
    "threads": [
      {
        "title": "2400 baud on a noisy line",
        "posts": [
          {
            "from": "FlipFlop",
            "date": "03/14/1988",
            "body": [
              "The line trains at 2400 but drops to 1200 after midnight.",
              "The carrier is adding noise somewhere south of the exchange.",
              "Log the times if you see it."
            ]
          },
          {
            "from": "ChipSelect",
            "date": "03/15/1988",
            "body": [
              "Same here. A second call usually holds.",
              "Do not redial in a loop. The board logs it.",
              "Use the fallback speed and leave a note."
            ]
          }
        ]
      },
      {
        "title": "Contact list updates",
        "posts": [
          {
            "from": "BusRider",
            "date": "04/05/1988",
            "body": [
              "Two numbers on the contact list no longer answer.",
              "The list is annotated, so mark them dead instead of deleting them.",
              "The history matters."
            ]
          },
          {
            "from": "ParityBit",
            "date": "04/06/1988",
            "body": [
              "I marked one dead and added a new node in the 407.",
              "The sysop checks both before the next revision.",
              "Keep the format consistent."
            ]
          }
        ]
      },
      {
        "title": "New: DIGIT",
        "posts": [
          {
            "from": "ClockCycle",
            "date": "06/01/1988",
            "body": [
              "The new-user notice changed to DIGIT this week.",
              "It is a label, not a password.",
              "Read the questionnaire before you answer."
            ]
          },
          {
            "from": "FlipFlop",
            "date": "06/02/1988",
            "body": [
              "The sysop rotates the notice to keep the bots out.",
              "If you copied an old one, it will not work.",
              "That is the point."
            ]
          }
        ]
      }
    ],
    "sysopSchedule": { "startHour": 18, "endHour": 2 },
    "temper": 45
  },

  "3136419649": {
    "name": "Phantasie Realm",
    "connectAudio": "/audio/bbs_phantasie_realm.mp3",
    "software": "PCBoard",
    "family": "pcboard",
    "era": "1987-1990",
    "baudRate": 1200,
    "sysop": "Ctrl C",
    "location": "Detroit, MI",
    "lore": "Ctrl C's Detroit fantasy board, listed in Phrack 20 with a two-step new-user login. The realm is mostly files and message traffic; the door games are the reason callers stay.",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "Realm Gate",
        "description": "Open traffic and board news",
        "access": "public",
        "messages": [
          {
            "from": "GriffonRider",
            "to": "All",
            "subject": "The gate is open",
            "date": "02/07/1988",
            "body": [
              "New callers start at the gate.",
              "Use the NEW login for the first call and answer the questionnaire.",
              "The second login gets you into the message base."
            ]
          },
          {
            "from": "SpellFile",
            "to": "All",
            "subject": "Map corrections",
            "date": "03/19/1988",
            "body": [
              "The realm map in the file area is missing the west corridor.",
              "I uploaded a corrected copy.",
              "Use the new one for the door game."
            ]
          },
          {
            "from": "ScrollKeeper",
            "to": "All",
            "subject": "Realm rules",
            "date": "04/01/1988",
            "body": [
              "No live numbers. No account talk. No pages after three.",
              "The door games reset on the first of the month.",
              "Play fair and the realm stays open."
            ]
          }
        ]
      },
      {
        "name": "Quest Board",
        "description": "Door-game talk and hints",
        "access": "public",
        "messages": [
          {
            "from": "DungeonSysop",
            "to": "All",
            "subject": "Door reset schedule",
            "date": "05/05/1988",
            "body": [
              "The fantasy door resets at midnight on the first.",
              "Turns do not carry over.",
              "Do not ask for extra turns."
            ]
          },
          {
            "from": "GriffonRider",
            "to": "All",
            "subject": "West corridor hint",
            "date": "05/08/1988",
            "body": [
              "The west corridor is not a dead end.",
              "Read the map before you spend a turn.",
              "The answer is in the file, not in a sysop page."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "Realm Library",
        "description": "Maps, rules and game documentation",
        "files": [
          {
            "name": "phantasie_map.txt",
            "size": "16K",
            "uploader": "SpellFile",
            "date": "03/19/1988",
            "desc": "Corrected realm map"
          },
          {
            "name": "realm_rules.doc",
            "size": "11K",
            "uploader": "ScrollKeeper",
            "date": "04/01/1988",
            "desc": "Board rules and reset schedule"
          },
          {
            "name": "login_steps.txt",
            "size": "4K",
            "uploader": "GriffonRider",
            "date": "02/07/1988",
            "desc": "Two-step new-user login notes"
          }
        ]
      },
      {
        "name": "Door Files",
        "description": "Door-game data and documentation",
        "files": [
          {
            "name": "fantasy_door.zip",
            "size": "142K",
            "uploader": "DungeonSysop",
            "date": "05/05/1988",
            "desc": "Door game archive for the realm node"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "GriffonRider",
        "location": "Detroit, MI",
        "lastCall": "Today 17:33",
        "calls": 2601,
        "status": "online"
      },
      {
        "handle": "SpellFile",
        "location": "Dearborn, MI",
        "lastCall": "Yesterday",
        "calls": 1330,
        "status": "offline"
      },
      {
        "handle": "DungeonSysop",
        "location": "Warren, MI",
        "lastCall": "2 days ago",
        "calls": 907,
        "status": "offline"
      }
    ],
    "welcomeScreens": [
        "╔══════════════════════════════════════════════════════════╗",
        "║   ██████╗ ██╗  ██╗ █████╗ ███╗   ██╗████████╗           ║",
        "║   ██╔══██╗██║  ██║██╔══██╗████╗  ██║╚══██╔══╝           ║",
        "║   ██████╔╝███████║███████║██╔██╗ ██║   ██║              ║",
        "║   ██╔═══╝ ██╔══██║██╔══██║██║╚██╗██║   ██║              ║",
        "║   ██║     ██║  ██║██║  ██║██║ ╚████║   ██║              ║",
        "║   ╚═╝     ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝   ╚═╝              ║",
        "║               P H A N T A S I E   R E A L M              ║",
        "╠══════════════════════════════════════════════════════════╣",
        "║  Running: PCBoard | 1200 Baud | Detroit, MI              ║",
        "║  Sysop: Ctrl C | NEW first login / CANON second login    ║",
        "╚══════════════════════════════════════════════════════════╝",
        "",
        "Historical number - do not dial. Reconstruction, not a live line.",
        ""
    ],
    "historicalStatus": "reconstruction",
    "sourceNote": "Phrack 20's sysop list (line 505) prints Phantasie Realm at 313-641-9649 with a two-step login and sysop Ctrl C. The PCBoard package, welcome art and file base are a period-style reconstruction; the name, number, login labels and sysop handie are the sourced facts, but the sourced handie appears only in the sysop field and welcome screen - every message, upload and thread is written under an invented handle. Historical number - do not dial.",
    "threads": [
      {
        "title": "Second login is CANON",
        "posts": [
          {
            "from": "ManaLine",
            "date": "02/12/1988",
            "body": [
              "New callers keep using the first login label for the second call.",
              "The second login is CANON.",
              "The gate notice is not the same as the account step."
            ]
          },
          {
            "from": "WyrmNode",
            "date": "02/13/1988",
            "body": [
              "The labels are printed in the listing.",
              "Use NEW for the first call and answer the questionnaire.",
              "After validation the account menu opens."
            ]
          }
        ]
      },
      {
        "title": "Map corrections",
        "posts": [
          {
            "from": "Tapestry",
            "date": "03/21/1988",
            "body": [
              "The west corridor is on the new map.",
              "The old file sent players into a dead end.",
              "Use the corrected copy."
            ]
          },
          {
            "from": "QuestLog",
            "date": "03/22/1988",
            "body": [
              "The door reset does not clear the map file.",
              "The correction stays until someone overwrites it.",
              "Keep the old copy out of the upload area."
            ]
          }
        ]
      },
      {
        "title": "Detroit node meet",
        "posts": [
          {
            "from": "TavernKeeper",
            "date": "07/16/1988",
            "body": [
              "A few callers are meeting at the usual place on Saturday.",
              "No board business, just the door game and a modem demo.",
              "Ask the sysop for the details if you are local."
            ]
          },
          {
            "from": "ManaLine",
            "date": "07/17/1988",
            "body": [
              "Bring a spare serial cable.",
              "The last meet lost an hour to a bad connector.",
              "Keep it small."
            ]
          }
        ]
      }
    ],
    "sysopSchedule": { "startHour": 20, "endHour": 3 },
    "temper": 50
  },

  "8067990016": {
    "name": "Phreak Klass Room 2600",
    "connectAudio": "/audio/bbs_phreak_klass_2600.mp3",
    "software": "WWIV",
    "family": "wwiv",
    "era": "1987-1990",
    "baudRate": 1200,
    "sysop": "The Egyptian Lover",
    "location": "Texas Panhandle",
    "lore": "A 2600 classroom board on the 806 line, listed in Phrack 20 with a posted class password. The sysop runs it like a night school for phone phreaks.",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "Classroom",
        "description": "Open lessons and board news",
        "access": "public",
        "messages": [
          {
            "from": "DeskPhone",
            "to": "All",
            "subject": "Class is in session",
            "date": "01/19/1988",
            "body": [
              "The board is a classroom, not a switchboard.",
              "Read the syllabus before you post a question.",
              "Live numbers are out of bounds."
            ]
          },
          {
            "from": "PayphoneKid",
            "to": "All",
            "subject": "The class password",
            "date": "02/02/1988",
            "body": [
              "The password is printed in the listing for a reason.",
              "Do not change it and do not post it on other boards.",
              "It keeps the bots out, not the students."
            ]
          },
          {
            "from": "LessonPlanner",
            "to": "All",
            "subject": "Night school rules",
            "date": "03/01/1988",
            "body": [
              "Lessons are text. No live demonstration.",
              "Homework goes in the file area, not the message base.",
              "Class ends at midnight."
            ]
          }
        ]
      },
      {
        "name": "Homework",
        "description": "Student notes and corrections",
        "access": "public",
        "messages": [
          {
            "from": "ClassClown2600",
            "to": "All",
            "subject": "Lesson two correction",
            "date": "04/11/1988",
            "body": [
              "The class handout has the tone order backwards.",
              "The corrected version is in the file area.",
              "Read both before the next lesson."
            ]
          },
          {
            "from": "DeskPhone",
            "to": "ClassClown2600",
            "subject": "RE: lesson two correction",
            "date": "04/12/1988",
            "body": [
              "Thanks for the catch.",
              "The syllabus is fixed for the next class.",
              "Leave the old handout for the archive."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "Class Materials",
        "description": "Syllabus, readers and corrections",
        "files": [
          {
            "name": "class_syllabus.txt",
            "size": "13K",
            "uploader": "LessonPlanner",
            "date": "03/01/1988",
            "desc": "Night-school syllabus"
          },
          {
            "name": "2600_reader.txt",
            "size": "58K",
            "uploader": "DeskPhone",
            "date": "01/19/1988",
            "desc": "Collected 2600 reader text"
          },
          {
            "name": "payphone_map.txt",
            "size": "22K",
            "uploader": "PayphoneKid",
            "date": "02/02/1988",
            "desc": "Payphone locations and line notes"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "DeskPhone",
        "location": "Amarillo, TX",
        "lastCall": "Today 19:11",
        "calls": 2140,
        "status": "online"
      },
      {
        "handle": "PayphoneKid",
        "location": "Lubbock, TX",
        "lastCall": "Yesterday",
        "calls": 1205,
        "status": "offline"
      },
      {
        "handle": "ClassClown2600",
        "location": "Wichita Falls, TX",
        "lastCall": "3 days ago",
        "calls": 517,
        "status": "offline"
      }
    ],
    "welcomeScreens": [
        "╔══════════════════════════════════════════════════════════╗",
        "║   ██╗  ██╗ █████╗  ██████╗  ██████╗ ██╗  ██╗             ║",
        "║   ██║  ██║██╔══██╗██╔═══██╗██╔═══██╗██║  ██║             ║",
        "║   ███████║███████║██║   ██║██║   ██║███████║             ║",
        "║   ██╔══██║██╔══██║██║   ██║██║   ██║██╔══██║             ║",
        "║   ██║  ██║██║  ██║╚██████╔╝╚██████╔╝██║  ██║             ║",
        "║   ╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝  ╚═════╝ ╚═╝  ╚═╝             ║",
        "║            P H R E A K   K L A S S   R O O M             ║",
        "╠══════════════════════════════════════════════════════════╣",
        "║  Running: WWIV | 1200 Baud | Texas Panhandle             ║",
        "║  Sysop: The Egyptian Lover | Class password: EDUCATE     ║",
        "╚══════════════════════════════════════════════════════════╝",
        "",
        "Historical number - do not dial. Reconstruction, not a live line.",
        ""
    ],
    "historicalStatus": "reconstruction",
    "sourceNote": "Phrack 20's sysop list (line 510) prints Phreak Klass Room 2600 at 806-799-0016 with a posted class password and sysop The Egyptian Lover; Phrack 12 mentions the class earlier. The WWIV package, welcome art and file base are a period-style reconstruction; the name, number, password label and sysop handie are the sourced facts, but the sourced handie appears only in the sysop field and welcome screen - every message, upload and thread is written under an invented handle. Historical number - do not dial.",
    "threads": [
      {
        "title": "Password is posted, keep it that way",
        "posts": [
          {
            "from": "ClassBell",
            "date": "02/06/1988",
            "body": [
              "The class password is printed in the listing.",
              "That is deliberate. It is not a secret handshake.",
              "Do not change it and do not mail it around."
            ]
          },
          {
            "from": "HomeworkTone",
            "date": "02/07/1988",
            "body": [
              "A caller changed the notice last month and locked out the regulars.",
              "The sysop restored it the same night.",
              "Leave the front door alone."
            ]
          }
        ]
      },
      {
        "title": "Class schedule",
        "posts": [
          {
            "from": "ChalkBoard",
            "date": "03/05/1988",
            "body": [
              "Lesson three is up in the file area.",
              "Read it before Wednesday and post questions in the classroom.",
              "No live demonstration, as usual."
            ]
          },
          {
            "from": "FieldTrip",
            "date": "03/06/1988",
            "body": [
              "The payphone map is a lesson aid, not a target list.",
              "If a line is dead, mark it dead.",
              "Do not add numbers you have not verified."
            ]
          }
        ]
      },
      {
        "title": "Field trip notes",
        "posts": [
          {
            "from": "BellSystem",
            "date": "08/13/1988",
            "body": [
              "The class field trip notes are in the file area.",
              "Mostly payphone hardware and line observations.",
              "No live switch data."
            ]
          },
          {
            "from": "ChalkBoard",
            "date": "08/14/1988",
            "body": [
              "The notes are good but the photos are not period.",
              "Keep the text and drop the rest.",
              "The archive values accuracy."
            ]
          }
        ]
      }
    ],
    "sysopSchedule": { "startHour": 19, "endHour": 2 },
    "temper": 40
  },

  "9147254060": {
    "name": "OSUNY",
    "connectAudio": "/audio/bbs_osuny.mp3",
    "software": "Custom (OSUNY)",
    "family": "unix",
    "era": "1987-1990",
    "baudRate": 1200,
    "sysop": "Tom Tone & Milo Phonbil",
    "location": "Westchester County, NY",
    "lore": "The legendary 914 phreak board run by Tom Tone and Milo Phonbil in 1982/83, listed again in Phrack 16 under the same name. This 1987-1990 Custom/unix entry is a later-revival reconstruction, not a capture of the original Ohio Scientific system.",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "Lobby",
        "description": "Open traffic on the main system",
        "access": "public",
        "messages": [
          {
            "from": "HudsonPulse",
            "to": "All",
            "subject": "The 914 scene is quiet",
            "date": "04/04/1987",
            "body": [
              "Most of the old callers moved to the city boards.",
              "The archive here is still the best in the county.",
              "Keep the public base readable."
            ]
          },
          {
            "from": "SleepyHollow",
            "to": "All",
            "subject": "Archive requests",
            "date": "06/21/1987",
            "body": [
              "Two text files from the early days are missing.",
              "If you have a clean copy, upload it with a note.",
              "The sysop will check it before it goes in the archive."
            ]
          },
          {
            "from": "The Archivist",
            "to": "All",
            "subject": "Board rules",
            "date": "08/01/1987",
            "body": [
              "No live numbers. No account talk. No pages after five.",
              "The archive is the point.",
              "Leave the line cleaner than you found it."
            ]
          }
        ]
      },
      {
        "name": "914 Notes",
        "description": "Regional board and loop notes",
        "access": "public",
        "messages": [
          {
            "from": "TappCarrier",
            "to": "All",
            "subject": "Loop noise at night",
            "date": "09/12/1987",
            "body": [
              "The line picks up noise after ten.",
              "A second call usually clears it.",
              "Log the exchange if it keeps happening."
            ]
          },
          {
            "from": "HudsonPulse",
            "to": "TappCarrier",
            "subject": "RE: loop noise at night",
            "date": "09/13/1987",
            "body": [
              "Same here. It is the old pair, not the board.",
              "The phone company will not roll a truck for one noisy line.",
              "Keep the calls short."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "OSUNY Archive",
        "description": "Text archive and county board lists",
        "files": [
          {
            "name": "osuny_index.txt",
            "size": "44K",
            "uploader": "The Archivist",
            "date": "08/01/1987",
            "desc": "Master index of the archive"
          },
          {
            "name": "914_loop_notes.txt",
            "size": "17K",
            "uploader": "TappCarrier",
            "date": "09/12/1987",
            "desc": "Local loop observations"
          },
          {
            "name": "nynex_notes.txt",
            "size": "29K",
            "uploader": "SleepyHollow",
            "date": "07/30/1987",
            "desc": "Period phone-company notes"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "HudsonPulse",
        "location": "Yonkers, NY",
        "lastCall": "Today 21:40",
        "calls": 3312,
        "status": "online"
      },
      {
        "handle": "SleepyHollow",
        "location": "Tarrytown, NY",
        "lastCall": "Yesterday",
        "calls": 1804,
        "status": "offline"
      },
      {
        "handle": "TappCarrier",
        "location": "White Plains, NY",
        "lastCall": "2 days ago",
        "calls": 955,
        "status": "offline"
      }
    ],
    "welcomeScreens": [
        "  ██████╗ ███████╗██╗   ██╗███╗   ██╗██╗   ██╗",
        "  ██╔═══██╗██╔════╝██║   ██║████╗  ██║╚██╗ ██╔╝",
        "  ██║   ██║███████╗██║   ██║██╔██╗ ██║ ╚████╔╝ ",
        "  ██║   ██║╚════██║██║   ██║██║╚██╗██║  ╚██╔╝  ",
        "  ╚██████╔╝███████║╚██████╔╝██║ ╚████║   ██║   ",
        "   ╚═════╝ ╚══════╝ ╚═════╝ ╚═╝  ╚═══╝   ╚═╝   ",
        "",
        "OSUNY BBS - Westchester County, NY",
        "Running: Custom (OSUNY) | 1200 Baud",
        "Sysop: Tom Tone & Milo Phonbil | Archive first, messages second",
        "",
        "Historical number - do not dial. Reconstruction, not a live line.",
        ""
    ],
    "historicalStatus": "reconstruction",
    "sourceNote": "Phrack 43's sysop table (line 16402) and message-set header (line 16603) name Tom Tone and Milo Phonbil as OSUNY's 1982/83 sysops, both TAP writers; Phrack 28 (line 142) documents OSUNY on an Ohio Scientific. This entry is keyed to the 914-725-4060 listing in Phrack 16 (line 654), and its 1987-1990 Custom/unix presentation is a later-revival reconstruction against that documented 1982/83 board, not a capture of it. Welcome art, the Archivist co-sysop handle, files, messages and threads are period-style reconstruction, and all dialogue uses invented handles. Historical number - do not dial.",
    "threads": [
      {
        "title": "The 914 scene is quiet",
        "posts": [
          {
            "from": "OssiningGhost",
            "date": "05/02/1987",
            "body": [
              "The old crowd is smaller but the archive is still here.",
              "Most nights it is three callers and a lot of text.",
              "That is fine by me."
            ]
          },
          {
            "from": "Switchboard",
            "date": "05/03/1987",
            "body": [
              "The city boards get the traffic now.",
              "This one keeps the history.",
              "Do not confuse quiet with dead."
            ]
          }
        ]
      },
      {
        "title": "Archive requests",
        "posts": [
          {
            "from": "Relay",
            "date": "06/25/1987",
            "body": [
              "I have a clean copy of the county board list from 1984.",
              "It is text only and the numbers are marked historical.",
              "Where should it go?"
            ]
          },
          {
            "from": "ArchiveRat",
            "date": "06/26/1987",
            "body": [
              "Put it in the archive upload area with a description.",
              "The sysop checks it before indexing.",
              "Do not post the list in the message base."
            ]
          }
        ]
      },
      {
        "title": "Line noise at night",
        "posts": [
          {
            "from": "HudsonLine",
            "date": "09/15/1987",
            "body": [
              "The noise is back after ten.",
              "A second call clears it for a while.",
              "The old pair is the problem."
            ]
          },
          {
            "from": "Switchboard",
            "date": "09/16/1987",
            "body": [
              "Call before ten if you need a clean transfer.",
              "There is no point paging the sysop about the phone company.",
              "Keep a log instead."
            ]
          }
        ]
      }
    ],
    "sysopSchedule": { "startHour": 21, "endHour": 5 },
    "temper": 60
  },

  "3016687657": {
    "name": "The Free World II",
    "connectAudio": "/audio/bbs_free_world_ii.mp3",
    "software": "WWIV",
    "family": "wwiv",
    "era": "1987-1990",
    "baudRate": 1200,
    "sysop": "Major Havoc",
    "location": "Maryland",
    "lore": "Major Havoc's 301 contact board, where Phrack 15's Disk Jockey and Phrack 16's Cosmos Kid could be reached. A mail drop more than a marketplace, and the sysop intends to keep it that way.",
    "discoverable": true,
    "messageBoards": [
      {
        "name": "Open Line",
        "description": "Open traffic and board news",
        "access": "public",
        "messages": [
          {
            "from": "PotomacStatic",
            "to": "All",
            "subject": "Contact board, not a storefront",
            "date": "03/08/1987",
            "body": [
              "This board exists so people can reach each other.",
              "It is not a place to post transactions.",
              "Keep the open line boring."
            ]
          },
          {
            "from": "BeltwayNode",
            "to": "All",
            "subject": "Phrack mail drop",
            "date": "04/19/1987",
            "body": [
              "The Phrack contact traffic goes through the private area.",
              "Do not post article drafts in the open.",
              "The sysop forwards what needs forwarding."
            ]
          },
          {
            "from": "The Gatekeeper",
            "to": "All",
            "subject": "House rules",
            "date": "05/01/1987",
            "body": [
              "No live numbers. No account talk. No pages after four.",
              "A contact board that draws heat is no use to anyone.",
              "The door closes if the open line gets loud."
            ]
          }
        ]
      },
      {
        "name": "Contacts",
        "description": "Validated callers' mail drop",
        "access": "public",
        "messages": [
          {
            "from": "FreeCaller",
            "to": "Elite",
            "subject": "New mail drop",
            "date": "10/02/1987",
            "body": [
              "The new drop is open.",
              "Use the private area to ask for the routing.",
              "Do not post it in the open."
            ]
          }
        ]
      }
    ],
    "fileSections": [
      {
        "name": "Board Records",
        "description": "Rules, status and regional contacts",
        "files": [
          {
            "name": "freeworld_status.txt",
            "size": "6K",
            "uploader": "The Gatekeeper",
            "date": "05/01/1987",
            "desc": "Node status and hours"
          },
          {
            "name": "301_contacts.txt",
            "size": "31K",
            "uploader": "BeltwayNode",
            "date": "04/19/1987",
            "desc": "Annotated 301-area contact list"
          },
          {
            "name": "carding_warning.txt",
            "size": "8K",
            "uploader": "PotomacStatic",
            "date": "06/12/1987",
            "desc": "Why the open line stays clean"
          }
        ]
      }
    ],
    "users": [
      {
        "handle": "PotomacStatic",
        "location": "Baltimore, MD",
        "lastCall": "Today 15:47",
        "calls": 2884,
        "status": "online"
      },
      {
        "handle": "BeltwayNode",
        "location": "Silver Spring, MD",
        "lastCall": "Yesterday",
        "calls": 1602,
        "status": "offline"
      },
      {
        "handle": "FreeCaller",
        "location": "Annapolis, MD",
        "lastCall": "4 days ago",
        "calls": 733,
        "status": "offline"
      }
    ],
    "welcomeScreens": [
        "╔══════════════════════════════════════════════════════════╗",
        "║   ███████╗██████╗ ███████╗███████╗                       ║",
        "║   ██╔════╝██╔══██╗██╔════╝██╔════╝                       ║",
        "║   █████╗  ██████╔╝█████╗  █████╗                         ║",
        "║   ██╔══╝  ██╔══██╗██╔══╝  ██╔══╝                         ║",
        "║   ██║     ██║  ██║███████╗███████╗                       ║",
        "║   ╚═╝     ╚═╝  ╚═╝╚══════╝╚══════╝                       ║",
        "║              W O R L D   I I                             ║",
        "╠══════════════════════════════════════════════════════════╣",
        "║  Running: WWIV | 1200 Baud | Maryland                    ║",
        "║  Sysop: Major Havoc | Contact board, open line clean     ║",
        "╚══════════════════════════════════════════════════════════╝",
        "",
        "Historical number - do not dial. Reconstruction, not a live line.",
        ""
    ],
    "historicalStatus": "reconstruction",
    "sourceNote": "Phrack 15 (line 665) prints The Free World II at 301-668-7657 as a contact board, Phrack 16 (line 40) repeats the same number, and Phrack 43's sysop list (line 16461) names Major Havoc as the sysop. The WWIV package, the Gatekeeper co-sysop handle, welcome art, files, messages and threads are a period-style reconstruction; all dialogue uses invented handles. Historical number - do not dial.",
    "threads": [
      {
        "title": "Contact board, not a storefront",
        "posts": [
          {
            "from": "MarylandModem",
            "date": "06/15/1987",
            "body": [
              "Two new callers treated the open line like a market.",
              "The sysop deleted the posts and left the accounts read-only.",
              "That is the policy."
            ]
          },
          {
            "from": "Chesapeake",
            "date": "06/16/1987",
            "body": [
              "The board is a mail drop.",
              "If you need to reach someone, ask in the private area.",
              "Do not post live numbers."
            ]
          }
        ]
      },
      {
        "title": "Phrack mail drop",
        "posts": [
          {
            "from": "Area301",
            "date": "07/02/1987",
            "body": [
              "The Phrack mail drop is working again.",
              "Articles go through the private area, not the open line.",
              "The sysop forwards them when the issue closes."
            ]
          },
          {
            "from": "MailDrop",
            "date": "07/03/1987",
            "body": [
              "The last batch went out on time.",
              "Keep the drafts off the public base.",
              "A contact board survives by being boring."
            ]
          }
        ]
      },
      {
        "title": "Line hours",
        "posts": [
          {
            "from": "TollFree",
            "date": "11/08/1987",
            "body": [
              "The board is up most evenings but the line drops after four.",
              "The sysop will not page for a busy signal.",
              "Call earlier if you need a clean transfer."
            ]
          },
          {
            "from": "MarylandModem",
            "date": "11/09/1987",
            "body": [
              "Four is the cutoff, same as the rules file.",
              "The line is quieter before ten.",
              "Plan around it."
            ]
          }
        ]
      }
    ],
    "sysopSchedule": { "startHour": 20, "endHour": 4 },
    "temper": 55
  }
};
