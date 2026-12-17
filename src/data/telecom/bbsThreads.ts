import type { BbsThread } from '../../types/telecom';

export type { BbsThread };

/**
 * Era-correct threads for the 19 boards, keyed by phone number (the same key as
 * BBS_DIRECTORY). Each board has at least three threads.
 *
 * Provenance rules (dossier 5.4 / SPEC 5.4):
 * - Board names, sysops and documented events are setting, not quotes. Every
 *   post is written under an invented handle; no real person is put on record.
 * - Dates fall inside the board's corrected `era`. Where a preserved message
 *   date conflicts with the corrected era, the board sourceNote marks the
 *   traffic as reconstruction instead of silently keeping a wrong date.
 * - The cultures are period texture: membership and Phrack distribution on
 *   Metal Shop, Apple //e and advisor politics on Stronghold, carding heat and
 *   law-enforcement interest on The Underground, TAP/2600 culture on Sherwood
 *   Forest, conferences and real-name norms on The WELL.
 */
export const BBS_THREADS: Record<string, BbsThread[]> = {
  /* 1984-1986, Apple //e, LOD elite: membership, Phrack, account disputes. */
  "2013341507": [
    {
      "title": "Validation: advisors vote on Sunday",
      "posts": [
        {
          "from": "IronOrchard",
          "date": "09/18/1984",
          "body": [
            "New callers are read-only until the advisor list votes.",
            "Upload one disk image, answer the questionnaire, then wait.",
            "Do not page the sysop about validation. He reads the log when he reads it."
          ]
        },
        {
          "from": "AppleClerk",
          "date": "09/20/1984",
          "body": [
            "Two advisors have to vouch before the account is promoted.",
            "A vouched account gets the //e file area and the elite shelf.",
            "Guests stay in the lobby conference. No exceptions."
          ]
        },
        {
          "from": "NightCart",
          "date": "09/21/1984",
          "body": [
            "I voted for the two callers from the Michigan node.",
            "The third one only posted a want ad, so the vote is still open."
          ]
        }
      ]
    },
    {
      "title": "Phrack issue six is on the private shelf",
      "posts": [
        {
          "from": "FujiWizard",
          "date": "06/12/1986",
          "body": [
            "Issue six is in the private area under PHRAK06.DSK.",
            "Distribution stays inside this board. Do not repost it to a public node.",
            "If the file vanishes, the shelf closes until the next issue."
          ]
        },
        {
          "from": "DosRider",
          "date": "06/14/1986",
          "body": [
            "Copied it to a fresh disk at 300 baud and it read fine.",
            "The index needs a correction: issue five is misfiled in the archive."
          ]
        }
      ]
    },
    {
      "title": "Disabled account appeal",
      "posts": [
        {
          "from": "AppleClerk",
          "date": "07/12/1985",
          "body": [
            "The account was disabled for repeated hourly pages, not for the upload.",
            "The advisor vote is still on file. An appeal goes to the sysop by board mail.",
            "Paging again tonight will only extend the disable."
          ]
        },
        {
          "from": "IronOrchard",
          "date": "07/13/1985",
          "body": [
            "I can confirm the upload was clean.",
            "The page log is the problem. Write the appeal and wait for Sunday."
          ]
        }
      ]
    }
  ],

  /* 1987-1990, Telegard-style, carding traffic and law-enforcement heat. */
  "2019571976": [
    {
      "title": "Carding traffic is drawing heat",
      "posts": [
        {
          "from": "JerseyStatic",
          "date": "06/12/1989",
          "body": [
            "The carding sub is getting too loud. People are posting order stories in the open.",
            "Keep transaction talk in the private area or there will be no board left to argue on.",
            "If a caller starts asking for verification services, log it and tell the sysop."
          ]
        },
        {
          "from": "TinFoil",
          "date": "06/13/1989",
          "body": [
            "Agreed. Two new accounts did nothing but ask for dumps in the lobby.",
            "I flagged both handles. The sysop reads the flags before validation."
          ]
        },
        {
          "from": "ModemMule",
          "date": "06/14/1989",
          "body": [
            "The phone company does not need a reason to look at a busy line.",
            "Short calls, local calls, and no receipts. That is all I will say here."
          ]
        }
      ]
    },
    {
      "title": "New upload rules for the carding area",
      "posts": [
        {
          "from": "GardenState",
          "date": "07/03/1989",
          "body": [
            "Starting this week, the carding area requires two verified uploads.",
            "Anything with a live account number gets deleted and the uploader gets a warning.",
            "The point is the method talk, not a shopping list."
          ]
        },
        {
          "from": "PayphonePete",
          "date": "07/05/1989",
          "body": [
            "The ratio is fine by me. It is the verification queue that is slow.",
            "I have a text file on merchant terminals that has been waiting four days."
          ]
        }
      ]
    },
    {
      "title": "What to do if a call feels wrong",
      "posts": [
        {
          "from": "JerseyStatic",
          "date": "08/19/1989",
          "body": [
            "If a caller asks who runs the board or what other boards you call, do not answer.",
            "Note the time and drop carrier. The sysop can compare it with the log.",
            "Nobody here needs your real name to talk about a switch map."
          ]
        },
        {
          "from": "TinFoil",
          "date": "08/20/1989",
          "body": [
            "Had one of those last week. Asked for my voice number twice.",
            "I logged off and did not call back for three days. The line felt normal after that."
          ]
        }
      ]
    }
  ],

  /* 1991-1993, fictional FBI honeypot: paranoia and too-good-to-be-true files. */
  "2026539911": [
    {
      "title": "Is this board for real?",
      "posts": [
        {
          "from": "WaryCaller",
          "date": "05/12/1992",
          "body": [
            "First call here. The welcome screen promises a full exploit archive for free.",
            "Nothing on a BBS is free. What is the catch?",
            "Also, why does registration ask for a home address?"
          ]
        },
        {
          "from": "Newbie1992",
          "date": "05/13/1992",
          "body": [
            "The sysop says it is a research project.",
            "I uploaded a text file and got immediate access to everything. No validation at all.",
            "That has never happened on any other board I have called."
          ]
        },
        {
          "from": "TotallyNotFed",
          "date": "05/13/1992",
          "body": [
            "Relax. We are all friends here.",
            "Please include your full name, address and daytime phone in the next message.",
            "It helps us verify that you are a serious researcher."
          ]
        }
      ]
    },
    {
      "title": "Registration asks for too much",
      "posts": [
        {
          "from": "SuspiciousSam",
          "date": "05/14/1992",
          "body": [
            "The new-user questionnaire wants a driver's licence number.",
            "No legitimate sysop needs that. A handle and a password is the normal ask.",
            "I am not filling it in. Has anyone else stopped at the same screen?"
          ]
        },
        {
          "from": "FreeStuff",
          "date": "05/15/1992",
          "body": [
            "I filled it in and got a 900K file called ALLTOOLS.ZIP.",
            "It will not unpack. The README says to call a 1-800 number for the password.",
            "That is not how a file area works."
          ]
        }
      ]
    },
    {
      "title": "Free exploit archive - trust me",
      "posts": [
        {
          "from": "TotallyNotFed",
          "date": "05/20/1992",
          "body": [
            "The archive is legitimate. The password is available to registered callers.",
            "Call the support line and mention this board.",
            "We are very interested in what our callers know."
          ]
        },
        {
          "from": "WaryCaller",
          "date": "05/21/1992",
          "body": [
            "I have seen quieter sales pitches from used-car lots.",
            "Logging off for good. If anyone needs me, I am on a board that does not ask for my licence."
          ]
        }
      ]
    }
  ],

  /* 1987-1990, MOD faction fiction: switch access, validation, the board war. */
  "2123944449": [
    {
      "title": "Switch maps: do not post them in the open",
      "posts": [
        {
          "from": "QueensSwitch",
          "date": "06/20/1989",
          "body": [
            "The new CO map is in the elite area, not the lobby.",
            "A map in the open is a gift to anyone watching the board.",
            "If you need it and cannot see it, earn the access level first."
          ]
        },
        {
          "from": "TandemTom",
          "date": "06/21/1989",
          "body": [
            "I moved the old 1987 map to the archive and marked it obsolete.",
            "Use the June revision. The trunk groups changed after the cutover."
          ]
        }
      ]
    },
    {
      "title": "Validation challenge this week",
      "posts": [
        {
          "from": "BronxLoop",
          "date": "07/09/1989",
          "body": [
            "Three accounts are up for elite promotion.",
            "The challenge is a written explanation of a tandem route, not a phone number.",
            "Hand it to an officer in board mail. Do not post the answer."
          ]
        },
        {
          "from": "EssexExile",
          "date": "07/11/1989",
          "body": [
            "Two of the three wrote real explanations. The third copied a file from another board.",
            "That one stays at the lower level. Plagiarism is not a skill."
          ]
        }
      ]
    },
    {
      "title": "The LOD/MOD war is not a game",
      "posts": [
        {
          "from": "NightOperator",
          "date": "09/30/1989",
          "body": [
            "Someone defaced a board we share a caller base with.",
            "This is not a scoreboard. Real people get calls from real investigators.",
            "Keep the war in the war conference and keep the phone lines quiet."
          ]
        },
        {
          "from": "QueensSwitch",
          "date": "10/01/1989",
          "body": [
            "Seconded. The officers are talking. Until they finish, no raids, no defacements.",
            "Anyone who ignores this loses the elite account, not just the argument."
          ]
        }
      ]
    }
  ],

  /* 1991-1993, fictional MOD invite-only board: membership and virus research. */
  "2128611224": [
    {
      "title": "Invitation only - no exceptions",
      "posts": [
        {
          "from": "CultureJar",
          "date": "08/12/1991",
          "body": [
            "The new caller list is closed until the next meeting.",
            "Do not give the number to friends. A referral is a vote, and votes are counted.",
            "Anyone who posts the number in a public board will be removed."
          ]
        },
        {
          "from": "HexAddict",
          "date": "08/14/1991",
          "body": [
            "Two referrals this month. Both validated by two members.",
            "One account was recycled from a public board. That referral is under review."
          ]
        }
      ]
    },
    {
      "title": "Virus samples: handle with care",
      "posts": [
        {
          "from": "VirusVagrant",
          "date": "09/22/1991",
          "body": [
            "The sample shelf is air-gapped from the message base for a reason.",
            "Do not run anything on a board machine. Do not upload a sample without a checksum.",
            "If you want to study it, ask first and use a scratch disk."
          ]
        },
        {
          "from": "CleanRoom",
          "date": "09/24/1991",
          "body": [
            "I pulled the Friday sample after it overwrote a test boot sector.",
            "It is back in the vault. The checksum file is updated.",
            "No debate: samples do not belong in the general download area."
          ]
        }
      ]
    },
    {
      "title": "Board security audit",
      "posts": [
        {
          "from": "HexAddict",
          "date": "11/05/1991",
          "body": [
            "Changed every officer password after the last purge.",
            "The old call-back list is retired. New callers use board mail only.",
            "If a caller asks about the old list, note the handle and tell an officer."
          ]
        },
        {
          "from": "CultureJar",
          "date": "11/06/1991",
          "body": [
            "Also turned off the public new-user prompt.",
            "The board should look dead to a stranger until a member vouches for them."
          ]
        }
      ]
    }
  ],

  /* 1987-1990, WWIV reconstruction: cyberpunk reading, mods, encryption files. */
  "3104740421": [
    {
      "title": "WWIV mods for the new menu",
      "posts": [
        {
          "from": "RainCircuit",
          "date": "04/18/1988",
          "body": [
            "The new menu mod is in the utility area under NEON.ZIP.",
            "It adds a status line and a colour palette, but it needs the 4.12 chain.",
            "Back up your config before you run it."
          ]
        },
        {
          "from": "SprawlKid",
          "date": "04/20/1988",
          "body": [
            "Ran it on a test node. The status line works, the palette does not.",
            "The author says the colour codes are for ANSI only. My caller is on a VT100."
          ]
        }
      ]
    },
    {
      "title": "Reading list: Neuromancer and Mirrorshades",
      "posts": [
        {
          "from": "DeckRunner",
          "date": "06/02/1988",
          "body": [
            "Finished Neuromancer last night. The deck and the matrix are the best part.",
            "The Mirrorshades anthology is tighter, but Neuromancer has the better atmosphere.",
            "What else belongs on the shelf next to these?"
          ]
        },
        {
          "from": "RainCircuit",
          "date": "06/04/1988",
          "body": [
            "Try the Mirrorshades anthology. It is the movement in one volume.",
            "Also read the older phone-network books. The fiction is better when the switches are real."
          ]
        }
      ]
    },
    {
      "title": "Encryption files updated",
      "posts": [
        {
          "from": "SprawlKid",
          "date": "09/14/1989",
          "body": [
            "The crypto notes are updated with the new key schedule.",
            "No executable in the archive. Source and text only.",
            "If you find an error, post it here instead of editing the file."
          ]
        },
        {
          "from": "DeckRunner",
          "date": "09/16/1989",
          "body": [
            "The key schedule example has a typo in step four.",
            "The rest matches the printed reference in the file area."
          ]
        }
      ]
    }
  ],

  /* 1987-1990, WWIV pirate fiction: PIRATE magazine, ratio, crack requests. */
  "3125352761": [
    {
      "title": "PIRATE issue one is out",
      "posts": [
        {
          "from": "FloppyJack",
          "date": "06/20/1989",
          "body": [
            "Issue one is on the magazine shelf, 45K text.",
            "The cover story is about sharing versus selling. Read it before you ask for a trade.",
            "The editors want submissions, not just complaints."
          ]
        },
        {
          "from": "CopyParty",
          "date": "06/22/1989",
          "body": [
            "The piece on copy protection is the best thing in the issue.",
            "It explains the disk-level tricks without turning into a shopping list."
          ]
        }
      ]
    },
    {
      "title": "Ratio check: uploads before downloads",
      "posts": [
        {
          "from": "SixteenColors",
          "date": "07/30/1989",
          "body": [
            "The file area is now enforcing a 1:3 ratio.",
            "One good upload earns three downloads. A text file counts if it is real documentation.",
            "Leechers get an error message, not a debate."
          ]
        },
        {
          "from": "FloppyJack",
          "date": "07/31/1989",
          "body": [
            "Uploaded the WordPerfect docs as scans. The upload queue accepted them.",
            "If the ratio still says zero, wait for the nightly pass before paging the sysop."
          ]
        }
      ]
    },
    {
      "title": "Crack requests belong in the request area",
      "posts": [
        {
          "from": "CrackedCup",
          "date": "09/05/1989",
          "body": [
            "Three requests in the general conference this week.",
            "The request area exists so the general feed stays readable.",
            "Include the program version and the protection type, not just a title."
          ]
        },
        {
          "from": "CopyParty",
          "date": "09/06/1989",
          "body": [
            "And if nobody answers in a week, bump the request once.",
            "Bumping it every hour gets the request deleted."
          ]
        }
      ]
    }
  ],

  /* 1984-1986, documented WWIV Metal Shop: private membership, Phrack, purges. */
  "3144320756": [
    {
      "title": "Membership validation: no guests in the private area",
      "posts": [
        {
          "from": "Anvil",
          "date": "02/11/1985",
          "body": [
            "The private area is for validated members only.",
            "Validation means a real upload, a working handle and a voucher from an existing member.",
            "The sysop reads every voucher. Do not send one for a friend who has not called yet."
          ]
        },
        {
          "from": "BaudRunner",
          "date": "02/13/1985",
          "body": [
            "The validation queue is at nine. The voucher rule is why.",
            "If you are waiting, use the public files and the lobby conference."
          ]
        }
      ]
    },
    {
      "title": "Phrack distribution route",
      "posts": [
        {
          "from": "TorchTip",
          "date": "05/20/1986",
          "body": [
            "The new Phrack issue is in the private shelf.",
            "The route list is on paper, not on the board. Ask an officer if you carry it forward.",
            "Do not upload the issue to a public node or a pay board."
          ]
        },
        {
          "from": "StLouisStatic",
          "date": "05/22/1986",
          "body": [
            "Copied it for the two local nodes on the route.",
            "Both confirmed at 1200 baud. The file is intact."
          ]
        }
      ]
    },
    {
      "title": "Purge list posted - inactive accounts",
      "posts": [
        {
          "from": "PurgeWatch",
          "date": "01/03/1986",
          "body": [
            "The purge ran on the second. Inactive accounts older than sixty days are gone.",
            "Validated members who uploaded or posted this quarter were kept.",
            "The list is in the sysop conference. Do not repost handles in the lobby."
          ]
        },
        {
          "from": "Anvil",
          "date": "01/04/1986",
          "body": [
            "A few good callers were caught by the inactivity rule.",
            "They can re-apply with the same voucher. The purge is about dead accounts, not grudges."
          ]
        }
      ]
    }
  ],

  /* 1987-1990, custom Clipper: the giant multi-line board; files and hours. */
  "4147894210": [
    {
      "title": "247th line is live",
      "posts": [
        {
          "from": "Line248",
          "date": "11/16/1989",
          "body": [
            "The 247th line went live this morning.",
            "The queue is shorter already. Long-distance callers should still use the off-peak window.",
            "The sysop says 250 lines is the ceiling for this year."
          ]
        },
        {
          "from": "NodeWatcher",
          "date": "11/17/1989",
          "body": [
            "I watched the busy count all evening. It peaked at 214.",
            "The new line is taking the overflow. No more busy signal at nine."
          ]
        }
      ]
    },
    {
      "title": "File area etiquette on a busy board",
      "posts": [
        {
          "from": "FileClerk",
          "date": "12/02/1989",
          "body": [
            "With this many callers, the file area rules matter.",
            "Describe your upload in the description field. A bare filename gets moved to the holding area.",
            "Do not queue more than ten files at once. The queue is shared."
          ]
        },
        {
          "from": "Line248",
          "date": "12/03/1989",
          "body": [
            "Also, check the duplicate list before uploading a utility.",
            "We have four copies of the same memory scanner under different names."
          ]
        }
      ]
    },
    {
      "title": "Long-distance callers: best hours",
      "posts": [
        {
          "from": "NodeWatcher",
          "date": "01/10/1990",
          "body": [
            "The cheapest window is after 11 PM local.",
            "The board is busiest between 8 and 10, so the wait is longer and the rates are higher.",
            "If you are calling from out of state, plan the download queue for late night."
          ]
        },
        {
          "from": "FileClerk",
          "date": "01/11/1990",
          "body": [
            "The system keeps a per-node count in the log.",
            "Ask the sysop for the current peak report if you want exact numbers."
          ]
        }
      ]
    }
  ],

  /* 1985-1990, The WELL: conferences, real-name norms, Unix tools. */
  "4153326106": [
    {
      "title": "Real names in conferences",
      "posts": [
        {
          "from": "Riverbend",
          "date": "05/14/1987",
          "body": [
            "The convention here is to sign your posts with the name you use in the directory.",
            "Handles are fine in the tech conferences, but the community ones expect a person behind the words.",
            "It makes the arguments slower and better."
          ]
        },
        {
          "from": "ConferenceHost",
          "date": "05/15/1987",
          "body": [
            "The host can lock a topic, not a personality.",
            "If a thread turns into name-calling, take it to mail.",
            "You own your own words. That is the whole rule."
          ]
        },
        {
          "from": "Termcap",
          "date": "05/17/1987",
          "body": [
            "New here. I appreciate the norm, even if it took me a day to find the directory command.",
            "I am happy to use my real name in the local conferences."
          ]
        }
      ]
    },
    {
      "title": "rn versus vi for reading threads",
      "posts": [
        {
          "from": "BerkeleyUnix",
          "date": "08/03/1988",
          "body": [
            "I use rn because it threads and kills files in one pass.",
            "vi is fine for writing, but scrolling a conference with it is misery.",
            "What are the rest of you using on the VAX?"
          ]
        },
        {
          "from": "Termcap",
          "date": "08/05/1988",
          "body": [
            "rn here too, with a tiny .newsrc that I guard like a passport.",
            "The PicoSpan interface is still better for browsing than either."
          ]
        }
      ]
    },
    {
      "title": "Conference host nominations",
      "posts": [
        {
          "from": "Riverbend",
          "date": "02/12/1989",
          "body": [
            "Two conferences need hosts: one on Unix tools, one on writing.",
            "A host sets the topic, welcomes new callers and keeps the peace.",
            "Nominations go to the staff conference, not this thread."
          ]
        },
        {
          "from": "ConferenceHost",
          "date": "02/14/1989",
          "body": [
            "I will take the Unix tools conference if nobody else wants it.",
            "The writing conference needs someone who actually writes, which rules me out."
          ]
        }
      ]
    }
  ],

  /* 1980-1983, early 8-bit board: copy programs, BASIC listings, 300 baud. */
  "4154943716": [
    {
      "title": "Copy programs for early micros",
      "posts": [
        {
          "from": "TapeNibbler",
          "date": "05/22/1980",
          "body": [
            "The new copy program is in the utility area under COPYUTIL.BAS.",
            "It handles single-density media and prints a sector map as it runs.",
            "If a disk will not copy, describe the protection instead of sending a bad image."
          ]
        },
        {
          "from": "BitCrate",
          "date": "05/24/1980",
          "body": [
            "Tried it on three programs. Two copied, one failed at track 17.",
            "The failure looks like a spiral track. I will post the loader trace this weekend."
          ]
        }
      ]
    },
    {
      "title": "300 baud etiquette",
      "posts": [
        {
          "from": "PortEight",
          "date": "11/14/1980",
          "body": [
            "At 300 baud every line costs time. Keep posts short.",
            "Do not upload a large image without a description.",
            "The sysop reads the log by candlelight and would like fewer retries."
          ]
        },
        {
          "from": "SectorZero",
          "date": "11/16/1980",
          "body": [
            "Also, if a file transfer fails, do not restart it five times.",
            "Check the cable first. Half the failed transfers here are a loose serial connector."
          ]
        }
      ]
    },
    {
      "title": "Terminal speed notes",
      "posts": [
        {
          "from": "BitCrate",
          "date": "03/10/1982",
          "body": [
            "Raised the serial rate and adjusted the terminal settings.",
            "Listings scroll much faster now, though some older capture routines still expect the slower rate.",
            "Keep a copy of the original settings around for old programs."
          ]
        },
        {
          "from": "TapeNibbler",
          "date": "03/12/1982",
          "body": [
            "Same result here. The faster link is great for reading, awkward for old transfer tools.",
            "Notes are in the hardware section under RS232.TXT."
          ]
        }
      ]
    }
  ],

  /* 1984-1986, fictional LOD HQ: technical documentation and Texas switches. */
  "5124488950": [
    {
      "title": "Technical journal submissions",
      "posts": [
        {
          "from": "Codex",
          "date": "08/20/1984",
          "body": [
            "The next journal needs three more articles.",
            "Write for an intelligent reader who has never seen the system. Diagrams help.",
            "Submit text and source separately. No executables in board mail."
          ]
        },
        {
          "from": "LonestarLoop",
          "date": "08/22/1984",
          "body": [
            "I have a piece on ESS5 office layout half finished.",
            "It needs a map and a section on what changed after the cutover."
          ]
        }
      ]
    },
    {
      "title": "ESS map corrections for Texas",
      "posts": [
        {
          "from": "SwitchMap",
          "date": "09/28/1984",
          "body": [
            "The 713 map is missing two offices and has one listed twice.",
            "Corrections are in the technical area as TEXFIX2.TXT.",
            "The duplicate entry is the reason a route looked shorter than it was."
          ]
        },
        {
          "from": "HoustonRelay",
          "date": "09/30/1984",
          "body": [
            "Confirmed both offices yesterday. The map is right now.",
            "The old entry should stay in the archive for comparison, not be deleted."
          ]
        }
      ]
    },
    {
      "title": "Membership and documentation standards",
      "posts": [
        {
          "from": "Codex",
          "date": "12/12/1985",
          "body": [
            "A new member is not full membership until they document something.",
            "It can be a correction, a map note or a careful explanation of a system.",
            "The point is the archive, not the ego."
          ]
        },
        {
          "from": "BayouNode",
          "date": "12/14/1985",
          "body": [
            "I submitted a short piece on trunk routing and it was accepted.",
            "The editing was heavier than I expected, but the result is readable."
          ]
        }
      ]
    }
  ],

  /* 1991-1993, PDSLO / House of Files: TheList, 516 verification, preservation. */
  "5169386722": [
    {
      "title": "TheList corrections thread",
      "posts": [
        {
          "from": "ListKeeper2",
          "date": "06/02/1991",
          "body": [
            "Post corrections here, not in the file area.",
            "Include the number, the board name and what answered when you called.",
            "A number that rings twice and drops is not active. Mark it as unverified."
          ]
        },
        {
          "from": "SuffolkModem",
          "date": "06/04/1991",
          "body": [
            "The Huntington entry is still good. Answered on the second ring at 1200.",
            "The Islip entry is dead. I tried three times across two weeks."
          ]
        }
      ]
    },
    {
      "title": "516 loop numbers - verification rules",
      "posts": [
        {
          "from": "LoopTracer",
          "date": "08/14/1991",
          "body": [
            "Loop numbers change hands fast. Do not copy an old list into the new revision.",
            "Test locally, note the date, and leave the old record in the history file.",
            "The list is a record of what answered, not a wish list."
          ]
        },
        {
          "from": "ArchiveRat",
          "date": "08/16/1991",
          "body": [
            "I have the 1989 revision scanned and indexed.",
            "Comparing it with this summer shows four boards that moved and two that came back."
          ]
        }
      ]
    },
    {
      "title": "Preserving dead boards",
      "posts": [
        {
          "from": "ArchiveRat",
          "date": "10/20/1991",
          "body": [
            "A dead number is still history. Keep the entry and the last-known software.",
            "Deleting a dead board makes the next list look cleaner and less true.",
            "If you have a screen capture or a welcome file, upload it to the archive."
          ]
        },
        {
          "from": "ListKeeper2",
          "date": "10/22/1991",
          "body": [
            "Agreed. The archive is the point of the House of Files.",
            "The current list marks status separately from the historical record."
          ]
        }
      ]
    }
  ],

  /* 1984-1986, fictional raided PCBoard. Threads all predate the 1987 raid. */
  "7145228800": [
    {
      "title": "New uploads before the weekend",
      "posts": [
        {
          "from": "OrangeCounty",
          "date": "04/12/1986",
          "body": [
            "The upload queue is empty and the weekend is coming.",
            "If you have a utility, a text file or a good disk image, put it in the incoming area.",
            "The sysop verifies on Saturday morning."
          ]
        },
        {
          "from": "NodeZero",
          "date": "04/14/1986",
          "body": [
            "Added a text file on serial cables and one on DOS patches.",
            "Both are plain text, no executables. The queue shows them as pending."
          ]
        }
      ]
    },
    {
      "title": "Keep the file area clean",
      "posts": [
        {
          "from": "NodeZero",
          "date": "05/03/1986",
          "body": [
            "Three duplicates in the utility area this week.",
            "Check the index before uploading. The sysop deletes duplicates without warning.",
            "A clean archive is easier to search and easier to defend."
          ]
        },
        {
          "from": "CourtOrder",
          "date": "05/05/1986",
          "body": [
            "Also, label anything with a source and a date.",
            "An unlabeled file is a rumor. A labeled file is documentation."
          ]
        }
      ]
    },
    {
      "title": "If a page goes unanswered",
      "posts": [
        {
          "from": "RaidWatch",
          "date": "06/21/1986",
          "body": [
            "The sysop is not here every hour.",
            "Leave a note in the sysop conference and log off. Repeated pages just fill the log.",
            "If the board feels slow, it is probably the phone line, not a raid."
          ]
        },
        {
          "from": "OrangeCounty",
          "date": "06/22/1986",
          "body": [
            "The line was noisy all week. The phone company says it is a pair problem.",
            "Nothing to do with the board. Keep the login attempts to one per call."
          ]
        }
      ]
    }
  ],

  /* 1987-1990, Wildcat! warez fiction: BADNAMES, ratio, cracks. */
  "7183618664": [
    {
      "title": "BADNAMES list updated",
      "posts": [
        {
          "from": "BrooklynFix",
          "date": "03/11/1988",
          "body": [
            "The sysop updated the bad-name list after the lobby spam.",
            "A name on the list logs off immediately. No warning, no debate.",
            "If you changed handles to get around it, the new one will follow the old one out."
          ]
        },
        {
          "from": "LateNightCaller",
          "date": "03/13/1988",
          "body": [
            "Two handles got added for uploading the same fake crack five times.",
            "The file was a text file with a rude message. Not clever."
          ]
        }
      ]
    },
    {
      "title": "Ratio: 1:3, no exceptions",
      "posts": [
        {
          "from": "DongleBuster",
          "date": "06/19/1988",
          "body": [
            "Upload one file, download three. That is the rule.",
            "The ratio counts bytes, not file count, so a 2M upload earns more than three small text files.",
            "The sysop does not reset ratios for friends."
          ]
        },
        {
          "from": "BbsPirate",
          "date": "06/21/1988",
          "body": [
            "The byte rule is fair but it makes the text area useless for credit.",
            "I uploaded three manuals and got barely one download back."
          ]
        }
      ]
    },
    {
      "title": "Crack of the week: dBASE III",
      "posts": [
        {
          "from": "BbsPirate",
          "date": "09/27/1989",
          "body": [
            "The new dBASE III upload is in the cracked area.",
            "The protection was a manual lookup, so the patch is a text file with the answers.",
            "Test it before you trade it onward."
          ]
        },
        {
          "from": "BrooklynFix",
          "date": "09/28/1989",
          "body": [
            "Tested it. The first two prompts work, the third asks for a disk check.",
            "The patch notes are incomplete. I left a note in the upload comments."
          ]
        }
      ]
    }
  ],

  /* 1987-1990, fictional strict PCBoard: ratio 1:5, elite validation. */
  "8158955733": [
    {
      "title": "Ratio 1:5 starts Monday",
      "posts": [
        {
          "from": "CornfieldElite",
          "date": "08/16/1989",
          "body": [
            "Starting Monday, the elite area enforces a 1:5 ratio.",
            "One verified upload earns five downloads. Unverified files do not count.",
            "The ratio is per caller, not per handle. Multiple accounts will be merged."
          ]
        },
        {
          "from": "RatioKeeper",
          "date": "08/18/1989",
          "body": [
            "The verifier checks checksums before credit is granted.",
            "If your upload is a duplicate, you get nothing and the file is removed.",
            "Read the upload rules before you spend an hour on a transfer."
          ]
        }
      ]
    },
    {
      "title": "0-day upload verification",
      "posts": [
        {
          "from": "ZeroDayZed",
          "date": "09/23/1989",
          "body": [
            "The new upload is a pre-release build with a mismatched disk label.",
            "It runs, but the version string says beta 2.",
            "Do not label it final until the verifier confirms the build."
          ]
        },
        {
          "from": "DiskJockey",
          "date": "09/24/1989",
          "body": [
            "Confirmed beta 2. The archive now says BETA2 in the description.",
            "Accuracy is worth more than a fast upload here."
          ]
        }
      ]
    },
    {
      "title": "Elite validation: what the sysop expects",
      "posts": [
        {
          "from": "RatioKeeper",
          "date": "10/06/1989",
          "body": [
            "Elite access is not a reward for calling every day.",
            "It means clean uploads, no ratio games and no posting the private numbers.",
            "The sysop reads the log before the vote, not just the voucher."
          ]
        },
        {
          "from": "CornfieldElite",
          "date": "10/07/1989",
          "body": [
            "Two callers were promoted this week. Both had months of clean uploads.",
            "One was turned down for a bad-name history. The history followed the handle."
          ]
        }
      ]
    }
  ],

  /* 1987-1990, fictional LOD West PCBoard: BBScon, PacBell, node list. */
  "8182805710": [
    {
      "title": "BBScon December - room and ride thread",
      "posts": [
        {
          "from": "WestCoastNode",
          "date": "10/16/1989",
          "body": [
            "The December meet is in Los Angeles, as posted on the welcome screen.",
            "If you need a ride from the airport, post the arrival time and the node you are coming from.",
            "Do not post a home address in the open. Use board mail for that."
          ]
        },
        {
          "from": "BbsconGoer",
          "date": "10/18/1989",
          "body": [
            "Coming in Friday night. I can bring a car and two spare seats.",
            "I will also bring a box of 5.25 disks for the swap table."
          ]
        }
      ]
    },
    {
      "title": "PacBell COSMOS notes - keep them local",
      "posts": [
        {
          "from": "PacBellKid",
          "date": "09/12/1989",
          "body": [
            "The newest COSMOS notes are in the telco area.",
            "They stay on this board. Do not trade them to the East Coast boards.",
            "The notes are old enough that the procedures changed, so read the date first."
          ]
        },
        {
          "from": "SanGabriel",
          "date": "09/14/1989",
          "body": [
            "The section on class-of-service codes is already out of date.",
            "I marked the pages with the newer references. Do not mix them."
          ]
        }
      ]
    },
    {
      "title": "West Coast node list update",
      "posts": [
        {
          "from": "SanGabriel",
          "date": "11/02/1989",
          "body": [
            "The node list is updated with three new boards and one dead number.",
            "The dead number belongs to a board that moved, not one that closed.",
            "If you have a correction, send it to the sysop, not the lobby."
          ]
        },
        {
          "from": "WestCoastNode",
          "date": "11/03/1989",
          "body": [
            "The list is also in the file area as NODES89.TXT.",
            "The private boards are marked by initials only. That is deliberate."
          ]
        }
      ]
    },
    {
      "title": "The war is not a game - LOD answer to the New York noise",
      "posts": [
        {
          "from": "WestCoastNode",
          "date": "02/12/1990",
          "body": [
            "The New York crowd keeps posting about burning our boards.",
            "Defacement is not a skill and it is not a statement. It just gets boards seized.",
            "LOD's answer stays the same: document the systems, keep the archive clean, do not hand the press a cartoon."
          ]
        },
        {
          "from": "ArchiveMule",
          "date": "02/14/1990",
          "body": [
            "The Technical Journals are still the best thing this scene produced.",
            "If MOD wants to be taken seriously, write something worth reading instead of wiping a login screen.",
            "We are not saints. But we do not call vandalism a revolution."
          ]
        },
        {
          "from": "PacBellKid",
          "date": "03/01/1990",
          "body": [
            "The raids this week are not a board war. They are cops with a warrant list.",
            "Keep your notes local and stop posting live numbers in the public base.",
            "The people who get hurt are the ones who left paper trails."
          ]
        }
      ]
    }
  ],

  /* 1980-1983, Sherwood Forest: phreak boards, TAP/2600 culture. */
  "9148331171": [
    {
      "title": "TAP issue 72 arrived",
      "posts": [
        {
          "from": "TAPReader",
          "date": "08/20/1981",
          "body": [
            "The new TAP is in the archive, issue 72.",
            "The best piece is the history of the 2600 tone, not the schematic.",
            "Read it as history. The network is already changing."
          ]
        },
        {
          "from": "MerryTone",
          "date": "08/22/1981",
          "body": [
            "The switching-system article is the useful one.",
            "It explains why the older offices behaved differently from the new digital ones.",
            "That is the kind of detail that makes the archive worth keeping."
          ]
        }
      ]
    },
    {
      "title": "2600 Hz: theory only in this conference",
      "posts": [
        {
          "from": "PhreakLibrarian",
          "date": "10/01/1981",
          "body": [
            "This conference is for theory and archives, not for live operations.",
            "Discuss the tone, the history and the way the network changed.",
            "Do not post a working route or a live number. The sysop will remove it."
          ]
        },
        {
          "from": "TAPReader",
          "date": "10/03/1981",
          "body": [
            "Agreed. The archive is already full of old schematics.",
            "Adding another live target just gives the phone company a reason to read the board."
          ]
        }
      ]
    },
    {
      "title": "Blue box builders: parts sources",
      "posts": [
        {
          "from": "MerryTone",
          "date": "02/11/1982",
          "body": [
            "The parts list in the file area is current for the oscillator and the keypad.",
            "Two of the suppliers raised prices this month. The notes mention the cheaper alternative.",
            "Build carefully. A sloppy box is a quick way to get noticed."
          ]
        },
        {
          "from": "PhreakLibrarian",
          "date": "02/13/1982",
          "body": [
            "I filed the old parts list under ARCHIVE so nobody orders from a dead supplier.",
            "The new list is in the technical section. Compare before you buy."
          ]
        }
      ]
    }
  ],

  /* 1989-1991, fictional neutral reading room: bridge rules, failed parley, fragments. */
  "9165550142": [
    {
      "title": "Bridge rules: no faction recruiting",
      "posts": [
        {
          "from": "BridgeKeeper",
          "date": "10/02/1989",
          "body": [
            "This is neutral ground. Recruiting for LOD or MOD here gets a warning, then a ban.",
            "Arguments about the war belong in the war conference. Technical posts belong here.",
            "The point is to keep one line where people can talk without a flag."
          ]
        },
        {
          "from": "BridgeWatcher",
          "date": "10/03/1989",
          "body": [
            "The rule is working. Two callers who would not speak on their own boards are posting here.",
            "Keep it civil and the bridge stays open."
          ]
        }
      ]
    },
    {
      "title": "Peace talks - what each side wants",
      "posts": [
        {
          "from": "PeaceModem",
          "date": "10/09/1989",
          "body": [
            "The LOD callers want the board defacements to stop.",
            "The MOD callers want the old guard to stop treating them like kids.",
            "Both are asking for respect, which is cheaper than a war."
          ]
        },
        {
          "from": "WestBridge",
          "date": "10/10/1989",
          "body": [
            "The meeting is off the record. No logs, no screenshots, no board posts afterward.",
            "There is an old relay tape on the Sacramento phone bridge, but that is a different line — a carrier recording, not this room.",
            "If it works, the bridge gets a joint documentation project."
          ]
        }
      ]
    },
    {
      "title": "Shared documentation project",
      "posts": [
        {
          "from": "WestBridge",
          "date": "10/21/1989",
          "body": [
            "Project Switchbook is live. One document, two contributors per section.",
            "If you can write a clear explanation of a system, you can join.",
            "Faction does not matter here. Accuracy does."
          ]
        },
        {
          "from": "BridgeKeeper",
          "date": "10/23/1989",
          "body": [
            "First draft is in the file area. Corrections go in the comments, not in a flame thread.",
            "Half the MOD corrections never arrived. The file area copy is incomplete; treat it as a fragment."
          ]
        }
      ]
    },
    {
      "title": "After the bridge: 1991",
      "posts": [
        {
          "from": "WestBridge",
          "date": "06/15/1991",
          "body": [
            "The parley did not hold.",
            "The 1990 raids scared everyone off the phone, and the talk from New York about Operation Shockwave finished what the meetings could not save.",
            "There was never a treaty. The neutrality_agreement.txt in the files is an unsigned draft."
          ]
        },
        {
          "from": "BridgeKeeper",
          "date": "06/16/1991",
          "body": [
            "No formal summit, no joint archive, no combined exploit database worth the name.",
            "The bridge stays up as a reading room: both perspectives are still posted, and nobody has to swear to either flag.",
            "Read both sides. Refuse the pressure. Sign the charter if you want a side of your own."
          ]
        }
      ]
    }
  ]
};
