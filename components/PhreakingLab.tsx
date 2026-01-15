
import React, { useState, useEffect, useRef } from 'react';
import { synth } from '../utils/audioSynth';

interface PhreakingLabProps {
  onSuccess: () => void;
  onClose: () => void;
  onApplyHack: (key: string, value: any) => void;
  gameState: any;
}

type BoxType = 'blue' | 'red' | 'silver' | 'beige';
type ConnectionState = 'idle' | 'dial_tone' | 'trunk_seized' | 'dialing' | 'ringing' | 'connected' | 'operator' | 'ani_readback' | 'party_line';

const MF_FREQS: Record<string, [number, number]> = {
    '1': [700, 900], '2': [700, 1100], '3': [900, 1100],
    '4': [700, 1300], '5': [900, 1300], '6': [1100, 1300],
    '7': [700, 1500], '8': [900, 1500], '9': [1100, 1500],
    '0': [1300, 1500], 
    'KP': [1100, 1700], 'ST': [1500, 1700], // Key Pulse / Start
    '2600': [2600, 0] // Supervisor
};

const DTMF_FREQS: Record<string, [number, number]> = {
    '1': [697, 1209], '2': [697, 1336], '3': [697, 1477], 'A': [697, 1633],
    '4': [770, 1209], '5': [770, 1336], '6': [770, 1477], 'B': [770, 1633],
    '7': [852, 1209], '8': [852, 1336], '9': [852, 1477], 'C': [852, 1633],
    '*': [941, 1209], '0': [941, 1336], '#': [941, 1477], 'D': [941, 1633]
};

const RED_BOX_FREQS = {
    'nickel': 1, 'dime': 2, 'quarter': 5 // Pulses of 1700+2200Hz
};

// JUKEBOX EASTER EGGS - Famous Phone Numbers  
const JUKEBOX_EGGS: Record<string, { track: string, buff: string, duration: number, title: string }> = {
    "8675309": { track: "/audio/jenny.mp3", buff: "SOC_ENG_UNLOCKED", duration: 300, title: "Jenny (867-5309)" },
    "6345789": { track: "/audio/pickett.mp3", buff: "INVULNERABILITY", duration: 300, title: "634-5789" },
    "7779311": { track: "/audio/purple.mp3", buff: "PTR_HIGHLIGHT", duration: 120, title: "777-9311" },
    "2813308004": { track: "/audio/mike_jones.mp3", buff: "HEAT_RESET", duration: 0, title: "281-330-8004" },
    "18002665232": { track: "/audio/hotline.mp3", buff: "TRACE_IMMUNITY", duration: 180, title: "Hotline Bling" }
};

// HISTORICAL BRIDGES - Conference loops and numbers
const HISTORICAL_BRIDGES: Record<string, { location: string, title: string, effect: string }> = {
    "9166899123": { location: "Sacramento", title: "916 Bridge", effect: "SIGNAL_DIVERT_3MIN" },
    "2136214321": { location: "Los Angeles", title: "LA Loop", effect: "HEAT_MASK_3MIN" },
    "6046862111": { location: "Vancouver", title: "Vancouver Bridge", effect: "INTL_ESCAPE" },
    "6020924952": { location: "Phoenix", title: "WarGames IMSAI", effect: "HEAT_REDUCE_50" }
};

// EMERGENCY SERVICES - Free calls (no payment required)
const EMERGENCY_SERVICES: Record<string, { service: string, audio?: string, heat: number }> = {
    "911": { service: "Emergency Dispatcher", audio: "/audio/911_emergency.mp3", heat: 25 },
    "0": { service: "Operator", audio: "/audio/operator.wav", heat: 0 }
};

// HVT GOVERNMENT DIRECTORY - High-Value Target Numbers
const HVT_DIRECTORY: Record<string, { agency: string, title: string, heat: number, audio?: string, action: string }> = {
    "2024561414": { agency: "White House", title: "POTUS Switchboard", heat: 15, audio: "/audio/operator.wav", action: "CONGESTION" },
    "7194742111": { agency: "NORAD", title: "Cheyenne Mountain", heat: 20, audio: "/audio/norad_handshake.mp3", action: "ENCRYPTED" },
    "6326681": { agency: "NORAD (Legacy)", title: "Red Phone 1955", heat: 10, audio: "/audio/redphone_static.mp3", action: "GHOST" },
    "3016886311": { agency: "NSA", title: "Fort Meade", heat: 30, audio: "/audio/nsa_intercept.mp3", action: "INTERCEPT" },
    "2023243000": { agency: "FBI", title: "J. Edgar Hoover Bldg", heat: 25, audio: "/audio/semiangryoperator.wav", action: "SUSPICION" },
    "8004249090": { agency: "Secret Service", title: "Historical Trace Line", heat: 100, audio: "/audio/fbiopenup.mp3", action: "INSTANT_RAID" }
};

// X.25 PACKET SWITCHING NETWORKS - PAD (Packet Assembler/Disassembler) Directory
type X25Network = 'telenet' | 'tymnet' | 'sprintnet' | 'autodin';

type X25File = {
    name: string;
    size: string;
    date: string;
    content: string[];
    restricted?: boolean;
};

type X25Target = {
    nua: string;
    entity: string;
    location: string;
    system: string;
    files: X25File[];
    welcomeMsg: string[];
    heat: number;
    achievement?: string;
};

type X25PAD = {
    number: string;
    network: X25Network;
    name: string;
    handshake: string;
    promptChar: string;
    targets: X25Target[];
    discoverable: boolean;
};

const X25_DIRECTORY: Record<string, X25PAD> = {
    "8003360437": {
        number: "8003360437",
        network: "telenet",
        name: "Telenet PAD",
        handshake: "double_enter",
        promptChar: "@",
        discoverable: true,
        targets: [
            {
                nua: "30122",
                entity: "NASA Goddard Space Flight Center",
                location: "Greenbelt, MD",
                system: "VAX/VMS 4.7",
                heat: 15,
                achievement: "GSFC_ACCESS",
                welcomeMsg: [
                    "GODDARD SPACE FLIGHT CENTER",
                    "VAX/VMS Version 4.7",
                    "Authorized Personnel Only",
                    "Username:"
                ],
                files: [
                    {
                        name: "GSFC_MEMMAP.DAT",
                        size: "12K",
                        date: "05-MAR-1989",
                        restricted: true,
                        content: [
                            "=== GODDARD MEMORY ALLOCATION MAP ===",
                            "",
                            "Mission Critical Systems:",
                            "  TDRSS Comm Array:    0x4A8C2000",
                            "  Hubble Telemetry:    0x5B9D3100",
                            "  Solar Dynamics:      0x6CAE4200",
                            "",
                            ">> Level 35 Hint: Buffer at 0x4A8C2000",
                            ">> Target: TDRSS control routine",
                            ">> Vulnerability: Unchecked memcpy in packet handler"
                        ]
                    },
                    {
                        name: "VAX_KERNEL.ASM",
                        size: "45K",
                        date: "12-JAN-1989",
                        restricted: true,
                        content: [
                            ";; VAX/VMS Kernel Assembly Listing",
                            ";; Goddard Space Flight Center",
                            "",
                            "PROC_INIT:",
                            "  PUSHL R0",
                            "  MOVL [ESI+0x12], EAX  ; <-- Level 37 vulnerability",
                            "  CMPL EAX, #0xFF",
                            "  JE ERROR_HANDLER",
                            "",
                            ">> Level 37 Hint: Register manipulation",
                            ">> ESI+0x12 contains process privilege level",
                            ">> No bounds check before kernel call"
                        ]
                    },
                    {
                        name: "PROJECTS.LST",
                        size: "8K",
                        date: "20-FEB-1989",
                        content: [
                            "Active Missions:",
                            "- COBE (Cosmic Background Explorer)",
                            "- HST (Hubble Space Telescope) [Pre-Launch]",
                            "- TDRSS (Tracking & Data Relay)",
                            "- IUE (International Ultraviolet Explorer)"
                        ]
                    }
                ]
            },
            {
                nua: "41548",
                entity: "Lawrence Berkeley Laboratory",
                location: "Berkeley, CA",
                system: "BSD 4.3",
                heat: 12,
                welcomeMsg: [
                    "Lawrence Berkeley Laboratory",
                    "BSD UNIX 4.3 (lbl-csam)",
                    "login:"
                ],
                files: [
                    {
                        name: "RESEARCH.TXT",
                        size: "15K",
                        date: "18-APR-1989",
                        content: [
                            "Current Research Projects:",
                            "- Advanced Light Source (ALS)",
                            "- Human Genome Project",
                            "- Superconducting Super Collider",
                            "",
                            "Computing Resources:",
                            "- Cray X-MP/48",
                            "- VAX 8650 cluster",
                            "- Connection to NSFnet"
                        ]
                    }
                ]
            }
        ]
    },
    "8003360149": {
        number: "8003360149",
        network: "tymnet",
        name: "Tymnet PAD",
        handshake: "terminal_identifier",
        promptChar: "",
        discoverable: true,
        targets: [
            {
                nua: "nsn",
                entity: "NASA Science Network",
                location: "Distributed",
                system: "SPAN Gateway",
                heat: 18,
                achievement: "NSN_EXPLORER",
                welcomeMsg: [
                    "NASA SCIENCE NETWORK (NSN)",
                    "Space Physics Analysis Network",
                    "Node: JPL-EAST-1",
                    ""
                ],
                files: [
                    {
                        name: "VOYAGER.DAT",
                        size: "28K",
                        date: "06-AUG-1989",
                        content: [
                            "Voyager 2 Neptune Encounter",
                            "Status: Active - Distance: 4.5 billion km",
                            "Last Transmission: 23:14:08 UTC",
                            "Signal Strength: -161 dBm",
                            "",
                            "Mission Elapsed Time: 12 years, 23 days"
                        ]
                    },
                    {
                        name: "SPAN_NODES.TXT",
                        size: "6K",
                        date: "15-MAY-1989",
                        content: [
                            "Active SPAN Nodes:",
                            "  JPL::JPLPDS - Planetary Data System",
                            "  GSFC::NCCS - Network Control Center",
                            "  ARC::NASAMAIL - NASA Mail Gateway",
                            "  JSC::MOCR - Mission Operations"
                        ]
                    }
                ]
            }
        ]
    },
    "8008214559": {
        number: "8008214559",
        network: "sprintnet",
        name: "SprintNet (Telenet) PAD",
        handshake: "terminal_type",
        promptChar: "TERMINAL>",
        discoverable: true,
        targets: [
            {
                nua: "21255",
                entity: "Citibank International",
                location: "New York, NY",
                system: "IBM 3090 MVS",
                heat: 25,
                achievement: "BANKING_INTRUSION",
                welcomeMsg: [
                    "CITIBANK INTERNATIONAL GATEWAY",
                    "IBM 3090 - MVS/ESA",
                    "Authorized Access Only",
                    "TSO LOGON:"
                ],
                files: [
                    {
                        name: "SWIFT.LOG",
                        size: "156K",
                        date: "28-SEP-1989",
                        restricted: true,
                        content: [
                            "=== SWIFT Transaction Log ===",
                            "[09:23:14] TRANSFER $2.4M USD -> Zurich",
                            "[09:45:32] TRANSFER $890K GBP -> London",
                            "[10:12:08] TRANSFER $1.2M DEM -> Frankfurt",
                            "",
                            ">> Level 39 Hint: Transaction validation",
                            ">> SWIFT msg buffer overflows at 512 bytes",
                            ">> No checksum on receiving end"
                        ]
                    }
                ]
            }
        ]
    }
};

// X.25 WARDIALER TARGETS - Modem pools discoverable via area code scanning
type X25WardialTarget = {
    prefix: string;
    entity: string;
    type: 'modem_pool' | 'pad' | 'bbs';
    response: string;
    hitRate: number;
    achievement?: string;
};

const X25_WARDIALER_TARGETS: Record<string, X25WardialTarget> = {
    "213620": { prefix: "213620", entity: "Jet Propulsion Laboratory", type: "modem_pool", response: "JPL DIAL-IN SYSTEM\r\nUsername:", hitRate: 0.02, achievement: "JPL_DISCOVERY" },
    "415857": { prefix: "415857", entity: "Hewlett-Packard Corp", type: "modem_pool", response: "HEWLETT-PACKARD 3000 MPE V\r\n:", hitRate: 0.03 },
    "301921": { prefix: "301921", entity: "NIST Time/Frequency", type: "modem_pool", response: "NIST ATOMIC CLOCK\r\n*tick* *tick* *tick*", hitRate: 0.05 },
    "212394": { prefix: "212394", entity: "NY Tandem Switch (MOD)", type: "modem_pool", response: "NYNEX 5ESS v5.2\r\n>", hitRate: 0.01, achievement: "MOD_TERRITORY" }
};

// BBS DIRECTORY - Historical Bulletin Board Systems (1980-1990)
type BBSMessage = {
    from: string;
    to: string;
    subject: string;
    date: string;
    body: string[];
};

type BBSMessageBoard = {
    name: string;
    description: string;
    access: 'public' | 'elite' | 'sysop';
    messages: BBSMessage[];
};

type BBSFile = {
    name: string;
    size: string;
    uploader: string;
    date: string;
    desc: string;
    contentPath?: string; // Path to actual file in /docs for readable files
};

type BBSFileSection = {
    name: string;
    description: string;
    files: BBSFile[];
    requirement?: string; // Achievement or condition required to access
};

type BBSUser = {
    handle: string;
    location: string;
    lastCall: string;
    calls: number;
    status: 'online' | 'offline';
};

type BBSEntry = {
    name: string;
    software: string;
    era: '1980-1983' | '1984-1986' | '1987-1990';
    baudRate: 300 | 1200 | 2400 | 9600;
    lore: string;
    reward?: string;
    faction?: 'LOD' | 'MOD' | 'neutral';
    sysop: string;
    location: string;
    messageBoards: BBSMessageBoard[];
    fileSections: BBSFileSection[];
    users: BBSUser[];
    requirement?: string;
    isTrap?: boolean;
    trapEffect?: string;
    discoverable?: boolean;
};

const BBS_DIRECTORY: Record<string, BBSEntry> = {
    "5169386722": {
        name: "Plovernet",
        software: "RBBS-PC",
        era: "1980-1983",
        baudRate: 300,
        sysop: "Ward Christensen",
        location: "Chicago, IL",
        lore: "The 'Grandfather' of hacker boards. Ward Christensen's creation.",
        reward: "MANUAL_OF_PHREAKING",
        discoverable: true,
        messageBoards: [
            {
                name: "General Discussion",
                description: "Public message area",
                access: "public",
                messages: [
                    {
                        from: "Ward Christensen",
                        to: "All",
                        subject: "Welcome to CBBS/Plovernet",
                        date: "11/08/1978",
                        body: [
                            "Welcome to the world's first BBS.",
                            "This system runs CBBS (Computerized Bulletin Board System).",
                            "Feel free to leave messages and share files.",
                            "- Ward"
                        ]
                    },
                    {
                        from: "Randy Suess",
                        to: "All",
                        subject: "S-100 Bus Modifications",
                        date: "02/14/1979",
                        body: [
                            "Has anyone tried the new Cromemco Z-2D?",
                            "I'm looking for advice on expansion cards.",
                            "Call me at the CACHE user group meeting.",
                            "73, Randy"
                        ]
                    },
                    {
                        from: "Tom Jennings",
                        to: "Ward",
                        subject: "RE: Modem Protocols",
                        date: "05/22/1981",
                        body: [
                            "Your XMODEM protocol is brilliant!",
                            "I'm implementing it in my FidoNet project.",
                            "This will revolutionize file transfers.",
                            "Thanks for making it public domain."
                        ]
                    }
                ]
            },
            {
                name: "Phreaking Techniques",
                description: "Phone system exploration",
                access: "public",
                messages: [
                    {
                        from: "Captain Crunch",
                        to: "All",
                        subject: "2600Hz Tone Generation",
                        date: "07/04/1980",
                        body: [
                            "The AT&T trunk seizure tone is exactly 2600Hz.",
                            "A toy whistle from Cap'n Crunch cereal works perfectly.",
                            "Hold it for 2-3 seconds to seize the line.",
                            "Then use MF tones to route your call."
                        ]
                    },
                    {
                        from: "Joybubbles",
                        to: "All",
                        subject: "Loop-Around Pairs",
                        date: "03/17/1981",
                        body: [
                            "Found a great loop in the 213 area code:",
                            "Dial 213-xxx-9998 and 213-xxx-9999 simultaneously.",
                            "You can talk to yourself or test equipment.",
                            "Bell uses these for line testing."
                        ]
                    }
                ]
            }
        ],
        fileSections: [
            {
                name: "Phreaking Documentation",
                description: "Technical manuals and guides",
                files: [
                    { name: "phreaking_manual.txt", size: "47K", uploader: "Cap'n Crunch", date: "09/12/1980", desc: "Complete guide to phone phreaking" },
                    { name: "mf_frequencies.doc", size: "12K", uploader: "Joybubbles", date: "11/03/1980", desc: "Multi-frequency tone chart" },
                    { name: "blue_box_theory.pdf", size: "89K", uploader: "Cheshire Catalyst", date: "06/15/1981", desc: "Blue box construction guide" }
                ]
            },
            {
                name: "CBBS Software",
                description: "BBS source code and utilities",
                files: [
                    { name: "cbbs_v4.0.asm", size: "156K", uploader: "Ward Christensen", date: "01/20/1982", desc: "CBBS source code in 8080 assembly" },
                    { name: "xmodem.c", size: "34K", uploader: "Ward Christensen", date: "08/02/1981", desc: "XMODEM file transfer protocol" }
                ]
            }
        ],
        users: [
            { handle: "Ward Christensen", location: "Chicago, IL", lastCall: "Today 08:42", calls: 9847, status: "online" },
            { handle: "Randy Suess", location: "Chicago, IL", lastCall: "Today 07:15", calls: 8234, status: "offline" },
            { handle: "Captain Crunch", location: "San Jose, CA", lastCall: "Yesterday", calls: 342, status: "offline" },
            { handle: "Joybubbles", location: "Memphis, TN", lastCall: "2 days ago", calls: 156, status: "offline" }
        ]
    },
    "9148331171": {
        name: "Sherwood Forest",
        software: "Custom",
        era: "1980-1983",
        baudRate: 300,
        sysop: "The Sheriff",
        location: "White Plains, NY",
        lore: "Iconic NY phreaking repository. Home of the original phone phreaks.",
        reward: "BLUE_BOX_SCHEMATIC",
        requirement: "MANUAL_OF_PHREAKING",
        discoverable: true,
        messageBoards: [
            {
                name: "Blue Box Central",
                description: "Toll fraud techniques and schematics",
                access: "public",
                messages: [
                    {
                        from: "The Sheriff",
                        to: "All",
                        subject: "Welcome to Sherwood Forest",
                        date: "06/01/1981",
                        body: [
                            "This board is dedicated to the art of phreaking.",
                            "We redistribute wealth from Ma Bell to the people.",
                            "Like Robin Hood, we take from the rich telecom monopoly.",
                            "All are welcome. Share your knowledge freely."
                        ]
                    },
                    {
                        from: "Cheshire Catalyst",
                        to: "All",
                        subject: "TAP Magazine Issue #72",
                        date: "08/15/1981",
                        body: [
                            "New issue of TAP (Technological American Party) is out!",
                            "Features: ESS switching systems, COSMOS database access,",
                            "and a complete schematic for a portable blue box.",
                            "Download from Files section or send $2 to our PO box."
                        ]
                    },
                    {
                        from: "Mark Bernay",
                        to: "Cheshire Catalyst",
                        subject: "RE: Blue Box Schematics",
                        date: "09/03/1981",
                        body: [
                            "I built the circuit from your TAP article.",
                            "Works perfectly! Made a call to Tokyo for free.",
                            "The 2600Hz oscillator is rock solid.",
                            "Thanks for publishing this!"
                        ]
                    },
                    {
                        from: "High Voltage",
                        to: "All",
                        subject: "ESS5 Switching Office Locations",
                        date: "10/12/1981",
                        body: [
                            "Mapped the ESS5 offices in the 212/718 area codes:",
                            "These use the older relay systems - easier to manipulate.",
                            "Avoid the new digital switches (DMS-100) - harder to crack.",
                            "File uploaded to Technical Section."
                        ]
                    }
                ]
            },
            {
                name: "Pay Phone Hacking",
                description: "Red box and coin deposit bypass",
                access: "public",
                messages: [
                    {
                        from: "Phreaker Bob",
                        to: "All",
                        subject: "Red Box Construction - 1700+2200Hz",
                        date: "07/22/1982",
                        body: [
                            "Built a red box using a 555 timer and decade counter.",
                            "Generates the ACTS tones: 1700Hz + 2200Hz.",
                            "Nickel = 1 pulse, Dime = 2 pulses, Quarter = 5 pulses.",
                            "Works on 90% of payphones. Avoid new Fortress phones."
                        ]
                    },
                    {
                        from: "The Marauder",
                        to: "All",
                        subject: "RCMAC Script for Operators",
                        date: "11/08/1982",
                        body: [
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
        fileSections: [
            {
                name: "Blue Box Schematics",
                description: "Tone generation circuits and designs",
                files: [
                    { name: "blue_box_schematic.pdf", size: "234K", uploader: "Cheshire Catalyst", date: "08/15/1981", desc: "Complete blue box circuit with parts list" },
                    { name: "cap_n_crunch.txt", size: "8K", uploader: "Captain Crunch", date: "07/04/1980", desc: "Story of the original 2600Hz whistle" },
                    { name: "2600hz_theory.doc", size: "42K", uploader: "The Sheriff", date: "06/05/1981", desc: "Technical explanation of trunk seizure" },
                    { name: "mf_tone_generator.asm", size: "67K", uploader: "High Voltage", date: "09/20/1981", desc: "Assembly code for portable MF generator" }
                ]
            },
            {
                name: "TAP Magazine Archive",
                description: "Technological American Party newsletters",
                files: [
                    { name: "TAP_issue_69.txt", size: "89K", uploader: "Cheshire Catalyst", date: "05/12/1981", desc: "COSMOS database hacking" },
                    { name: "TAP_issue_72.txt", size: "102K", uploader: "Cheshire Catalyst", date: "08/15/1981", desc: "ESS switching systems exposed" },
                    { name: "TAP_issue_85.txt", size: "95K", uploader: "Cheshire Catalyst", date: "09/03/1982", desc: "Cellular phone cloning guide" }
                ]
            },
            {
                name: "Switch Office Maps",
                description: "Telco infrastructure documentation",
                files: [
                    { name: "nyc_ess_map.txt", size: "24K", uploader: "High Voltage", date: "10/12/1981", desc: "ESS5 office locations in NYC" },
                    { name: "trunk_routing.doc", size: "156K", uploader: "The Sheriff", date: "11/30/1981", desc: "AT&T trunk routing tables" }
                ]
            }
        ],
        users: [
            { handle: "The Sheriff", location: "White Plains, NY", lastCall: "Today 14:22", calls: 4521, status: "online" },
            { handle: "Cheshire Catalyst", location: "New York, NY", lastCall: "Today 12:08", calls: 3892, status: "online" },
            { handle: "Captain Crunch", location: "San Jose, CA", lastCall: "3 hours ago", calls: 892, status: "offline" },
            { handle: "High Voltage", location: "Brooklyn, NY", lastCall: "Yesterday", calls: 1247, status: "offline" },
            { handle: "Phreaker Bob", location: "Queens, NY", lastCall: "2 days ago", calls: 634, status: "offline" },
            { handle: "The Marauder", location: "Manhattan, NY", lastCall: "Today 09:15", calls: 428, status: "offline" }
        ]
    },
    "4154943716": {
        name: "8BBS",
        software: "8-Bit BBS",
        era: "1980-1983",
        baudRate: 300,
        sysop: "The Woz",
        location: "Cupertino, CA",
        lore: "The haunt of early Apple II hackers. Woz was here.",
        reward: "WOZNIAK_DISCIPLE",
        discoverable: true,
        messageBoards: [
            {
                name: "Apple II Underground",
                description: "Disk cracking and hardware mods",
                access: "public",
                messages: [
                    {
                        from: "The Woz",
                        to: "All",
                        subject: "Welcome to 8BBS!",
                        date: "04/01/1980",
                        body: [
                            "This BBS runs on an Apple II with a Sup'R'Terminal card.",
                            "Share your disk cracks, copy protection bypasses, and hardware hacks.",
                            "Remember: knowledge should be free!",
                            "- Steve W."
                        ]
                    },
                    {
                        from: "Nibbler Supreme",
                        to: "All",
                        subject: "LOCKSMITH 5.0 Released!",
                        date: "06/12/1980",
                        body: [
                            "The ultimate disk copy program is here.",
                            "Defeats most copy protection including spiral tracks.",
                            "Download from the Utils section.",
                            "No more paying $40 for games!"
                        ]
                    },
                    {
                        from: "Crackshot",
                        to: "All",
                        subject: "Wizardry copy protection cracked",
                        date: "09/15/1981",
                        body: [
                            "Spent 3 days tracing the protection routine.",
                            "They use a custom RWTS with half-track reads.",
                            "Patched 4 bytes at $B800 - boom, copyable.",
                            "Deprotected disk uploaded. Enjoy!"
                        ]
                    }
                ]
            },
            {
                name: "Hardware Modifications",
                description: "Apple II expansion and enhancement",
                access: "public",
                messages: [
                    {
                        from: "The Woz",
                        to: "All",
                        subject: "Disk II Speed Modification",
                        date: "11/20/1980",
                        body: [
                            "You can speed up the Disk II drive by 30%:",
                            "Replace the crystal oscillator with a 2.2MHz unit.",
                            "Requires slight RWTS timing adjustments.",
                            "Detailed guide uploaded to Hardware section."
                        ]
                    },
                    {
                        from: "SlotBuster",
                        to: "All",
                        subject: "80-Column Card Comparison",
                        date: "03/08/1982",
                        body: [
                            "Tested 5 different 80-column cards for the //e:",
                            "Winner: Videx VideoTerm - crisp display, fast scrolling.",
                            "Runner-up: Sup'R'Terminal - cheaper, good quality.",
                            "Avoid the Wesper card - terrible ghosting."
                        ]
                    }
                ]
            }
        ],
        fileSections: [
            {
                name: "Disk Utilities",
                description: "Copy programs and disk tools",
                files: [
                    { name: "locksmith_5.0.dsk", size: "143K", uploader: "Nibbler Supreme", date: "06/12/1980", desc: "Advanced disk copy program" },
                    { name: "copy_ii_plus.dsk", size: "124K", uploader: "Crackshot", date: "08/22/1980", desc: "Bit-copy utility with nibble editor" },
                    { name: "disk_utility_v1.dsk", size: "89K", uploader: "The Woz", date: "04/15/1980", desc: "DOS 3.3 disk repair and analysis" }
                ]
            },
            {
                name: "Deprotected Software",
                description: "Games with copy protection removed",
                files: [
                    { name: "wizardry_crack.dsk", size: "112K", uploader: "Crackshot", date: "09/15/1981", desc: "Wizardry with protection removed" },
                    { name: "choplifter_crack.dsk", size: "48K", uploader: "Blade Runner", date: "12/03/1981", desc: "Choplifter deprotected version" },
                    { name: "apple_dos_3.3_crack.txt", size: "14K", uploader: "The Woz", date: "05/20/1980", desc: "How to crack DOS 3.3 protection schemes" }
                ]
            },
            {
                name: "Hardware Schematics",
                description: "Expansion card designs and mods",
                files: [
                    { name: "woz_notes.txt", size: "34K", uploader: "The Woz", date: "04/01/1980", desc: "Personal notes on Disk II controller design" },
                    { name: "80col_schematic.pdf", size: "156K", uploader: "SlotBuster", date: "03/08/1982", desc: "80-column card circuit diagram" }
                ]
            }
        ],
        users: [
            { handle: "The Woz", location: "Cupertino, CA", lastCall: "2 hours ago", calls: 2341, status: "offline" },
            { handle: "Nibbler Supreme", location: "San Jose, CA", lastCall: "Today 16:45", calls: 1892, status: "online" },
            { handle: "Crackshot", location: "Palo Alto, CA", lastCall: "Today 14:20", calls: 1456, status: "offline" },
            { handle: "SlotBuster", location: "Mountain View, CA", lastCall: "Yesterday", calls: 823, status: "offline" },
            { handle: "Blade Runner", location: "Berkeley, CA", lastCall: "3 days ago", calls: 567, status: "offline" }
        ]
    },
    "2013341507": {
        name: "The Stronghold",
        software: "PCBoard",
        era: "1984-1986",
        baudRate: 1200,
        sysop: "Lex Luthor",
        location: "Undisclosed",
        lore: "Home of the Legion of Doom (LOD). Elite access only.",
        reward: "LOD_MEMBERSHIP",
        requirement: "archiveTutorial39Completed",
        discoverable: false,
        messageBoards: [
            {
                name: "LOD Private",
                description: "Members-only discussion",
                access: "elite",
                messages: [
                    {
                        from: "Lex Luthor",
                        to: "LOD Members",
                        subject: "Welcome to The Stronghold",
                        date: "07/04/1984",
                        body: [
                            "This is our fortress. Elite access only.",
                            "We are the Legion of Doom. We explore, we learn, we conquer.",
                            "Share exploits, but never techniques publicly.",
                            "Trust no one outside LOD. The feds are watching."
                        ]
                    },
                    {
                        from: "Erik Bloodaxe",
                        to: "LOD Members",
                        subject: "Phrack Magazine Issue 7",
                        date: "10/15/1985",
                        body: [
                            "New issue of Phrack is out with our LOD manifesto.",
                            "Article on COSMOS phone switching systems - pure gold.",
                            "Knight Lightning did great work on the layout.",
                            "Download from Elite Files section."
                        ]
                    },
                    {
                        from: "Acid Phreak",
                        to: "LOD Members",
                        subject: "RE: TRW Credit Database Access",
                        date: "02/22/1986",
                        body: [
                            "Got root on the TRW mainframe via default CICS passwords.",
                            "Full access to 90 million credit reports.",
                            "This is SERIOUS - keep it within LOD only.",
                            "Feds will flip if this leaks."
                        ]
                    },
                    {
                        from: "Phiber Optik",
                        to: "Lex Luthor",
                        subject: "DMS-100 Switch Backdoor",
                        date: "05/08/1986",
                        body: [
                            "Found a maintenance port on Northern Telecom switches.",
                            "Telnet to port 23, default credentials still work on 40% of offices.",
                            "Can reroute calls, tap lines, even crash the switch.",
                            "This is power. Use it wisely."
                        ]
                    }
                ]
            },
            {
                name: "Exploit Exchange",
                description: "Zero-days and exploits",
                access: "elite",
                messages: [
                    {
                        from: "The Mentor",
                        to: "LOD Members",
                        subject: "VAX/VMS Buffer Overflow",
                        date: "11/12/1985",
                        body: [
                            "Discovered a stack overflow in VMS MAIL command.",
                            "Crafted input grants SYSTEM privileges.",
                            "Tested on VAX 11/780 - 100% reliable.",
                            "Code uploaded. Happy hunting."
                        ]
                    },
                    {
                        from: "Sharp Razor",
                        to: "LOD Members",
                        subject: "Unix sendmail 8.6 Remote Root",
                        date: "03/15/1986",
                        body: [
                            "sendmail has a nasty bug in the RCPT command.",
                            "Pipe characters allow arbitrary shell execution.",
                            "Works on 90% of Unix systems I've tested.",
                            "This is apocalyptic. Keep it secret."
                        ]
                    }
                ]
            }
        ],
        fileSections: [
            {
                name: "LOD Manifestos",
                description: "Official LOD documents",
                files: [
                    { name: "lod_manifest.txt", size: "23K", uploader: "Lex Luthor", date: "07/04/1984", desc: "The Legion of Doom founding document" },
                    { name: "hacker_manifesto.txt", size: "8K", uploader: "The Mentor", date: "01/08/1986", desc: "The Conscience of a Hacker" },
                    { name: "phrack_07.txt", size: "124K", uploader: "Erik Bloodaxe", date: "10/15/1985", desc: "Phrack issue #7 with LOD feature", contentPath: "PHRACK/PHRACK-7.txt" }
                ]
            },
            {
                name: "Elite Exploits",
                description: "Members-only zero-days",
                files: [
                    { name: "vms_overflow.c", size: "12K", uploader: "The Mentor", date: "11/12/1985", desc: "VAX/VMS privilege escalation exploit" },
                    { name: "sendmail_remote.sh", size: "4K", uploader: "Sharp Razor", date: "03/15/1986", desc: "Unix sendmail remote root exploit" },
                    { name: "dms100_backdoor.txt", size: "18K", uploader: "Phiber Optik", date: "05/08/1986", desc: "Northern Telecom switch access guide" },
                    { name: "erik_bloodaxe_notes.txt", size: "45K", uploader: "Erik Bloodaxe", date: "12/20/1985", desc: "Personal exploit research notes" },
                    { name: "lex_luthor_tools.zip", size: "234K", uploader: "Lex Luthor", date: "09/09/1985", desc: "LOD's private hacking toolkit" }
                ]
            },
            {
                name: "Intelligence Reports",
                description: "Target reconnaissance",
                files: [
                    { name: "trw_access.doc", size: "67K", uploader: "Acid Phreak", date: "02/22/1986", desc: "TRW credit database infiltration report" },
                    { name: "cosmos_db_map.txt", size: "89K", uploader: "Erik Bloodaxe", date: "08/30/1985", desc: "AT&T COSMOS database schema" }
                ]
            }
        ],
        users: [
            { handle: "Lex Luthor", location: "???", lastCall: "Today 03:22", calls: 6841, status: "online" },
            { handle: "Erik Bloodaxe", location: "Texas", lastCall: "Today 02:47", calls: 5923, status: "online" },
            { handle: "Acid Phreak", location: "NYC", lastCall: "Today 01:15", calls: 4782, status: "offline" },
            { handle: "Phiber Optik", location: "NYC", lastCall: "5 hours ago", calls: 4156, status: "offline" },
            { handle: "The Mentor", location: "Houston", lastCall: "Yesterday", calls: 3892, status: "offline" },
            { handle: "Sharp Razor", location: "Atlanta", lastCall: "2 days ago", calls: 2341, status: "offline" }
        ]
    },
    "3144320756": {
        name: "The Metal Shop",
        software: "WWIV",
        era: "1984-1986",
        baudRate: 2400,
        sysop: "[REDACTED]",
        location: "St. Louis, MO",
        lore: "Technical hub for hardware hacking and kernel exploitation.",
        reward: "LEVEL_44_OFFSET",
        discoverable: true,
        messageBoards: [
            { name: "Kernel Exploits", description: "Low-level system hacking", access: "public", messages: [
                { from: "MetalHead", to: "All", subject: "x86 Protected Mode Ring 0", date: "05/15/1985", body: ["Finally got ring 0 access on 386 processors.", "GDT manipulation is the key.", "Full write-up in files section."] }
            ]},
            { name: "Hardware Mods", description: "Physical device modifications", access: "public", messages: [
                { from: "Solder King", to: "All", subject: "Hardwire JTAG Access", date: "08/22/1985", body: ["Exposed JTAG pins on Motorola boards.", "Direct memory access via boundary scan.", "Game changer for embedded systems."] }
            ]}
        ],
        fileSections: [
            { name: "Exploit Code", description: "Kernel and system exploits", files: [
                { name: "kernel_exploit_level44.txt", size: "45K", uploader: "MetalHead", date: "05/15/1985", desc: "Ring 0 privilege escalation for Level 44" },
                { name: "memory_offset_0xDEADBEEF.doc", size: "23K", uploader: "MemDiver", date: "07/10/1985", desc: "Critical memory offset documentation" },
                { name: "hardware_mods.pdf", size: "189K", uploader: "Solder King", date: "08/22/1985", desc: "JTAG and hardware debugging techniques" }
            ]}
        ],
        users: [
            { handle: "MetalHead", location: "St. Louis, MO", lastCall: "Today 11:34", calls: 2847, status: "online" },
            { handle: "Solder King", location: "Kansas City, MO", lastCall: "Today 09:12", calls: 1923, status: "offline" },
            { handle: "MemDiver", location: "Chicago, IL", lastCall: "Yesterday", calls: 1456, status: "offline" }
        ]
    },
    "4147894210": {
        name: "Exec-PC",
        software: "PCBoard",
        era: "1987-1990",
        baudRate: 9600,
        sysop: "Bob Mahoney",
        location: "Milwaukee, WI",
        lore: "The 'Giant' of the 80s. 300 phone lines, 100GB storage.",
        reward: "MEM_SCANNER_V2",
        discoverable: true,
        messageBoards: [
            { name: "General Chat", description: "Community discussion", access: "public", messages: [
                { from: "Bob Mahoney", to: "All", subject: "Node 247 Now Online!", date: "11/15/1989", body: ["Just brought our 247th phone line online.", "We are now the largest BBS in the world.", "Join us - long distance rates apply!"] }
            ]},
            { name: "Programming", description: "Code sharing and development", access: "public", messages: [
                { from: "CodeWarrior", to: "All", subject: "Memory Scanner 2.0 Beta", date: "12/20/1989", body: ["New version with multi-address patching support.", "Scans running processes for value changes.", "Download from Utils section."] }
            ]}
        ],
        fileSections: [
            { name: "Utilities", description: "General purpose tools", files: [
                { name: "mem_scanner_v2.exe", size: "234K", uploader: "CodeWarrior", date: "12/20/1989", desc: "Advanced memory scanning and patching tool" },
                { name: "multi_address_patcher.c", size: "67K", uploader: "HexMaster", date: "01/05/1990", desc: "Source code for multi-address patching" },
                { name: "exec_pc_utils.zip", size: "456K", uploader: "Bob Mahoney", date: "11/15/1989", desc: "Exec-PC utility collection" }
            ]}
        ],
        users: [
            { handle: "Bob Mahoney", location: "Milwaukee, WI", lastCall: "Today 18:42", calls: 12847, status: "online" },
            { handle: "CodeWarrior", location: "Chicago, IL", lastCall: "Today 17:22", calls: 8234, status: "online" },
            { handle: "HexMaster", location: "Madison, WI", lastCall: "Today 16:05", calls: 5621, status: "offline" }
        ]
    },
    "4153326106": {
        name: "The Well",
        software: "Custom/UNIX",
        era: "1987-1990",
        baudRate: 2400,
        sysop: "Stewart Brand",
        location: "Sausalito, CA",
        lore: "Heart of early hacker culture. Whole Earth 'Lectronic Link.",
        reward: "COMMUNITY_MASK",
        discoverable: true,
        messageBoards: [
            { name: "Hacker Ethics", description: "Philosophy and culture", access: "public", messages: [
                { from: "The Mentor", to: "All", subject: "The Conscience of a Hacker", date: "01/08/1986", body: ["This is our world now... the world of the electron and the switch.", "We exist without skin color, without nationality, without religious bias.", "You build atomic bombs, you wage wars, you murder, cheat, and lie.", "And you call us criminals. Yes, I am a criminal. My crime is curiosity."] }
            ]},
            { name: "Community Guidelines", description: "You own your own words", access: "public", messages: [
                { from: "Stewart Brand", to: "All", subject: "Welcome to The WELL", date: "04/01/1985", body: ["The Whole Earth 'Lectronic Link is a community.", "Rule #1: You own your own words.", "Rule #2: Respect the community.", "This is not just a BBS - it's a digital home."] }
            ]}
        ],
        fileSections: [
            { name: "Philosophy", description: "Essays and manifestos", files: [
                { name: "whole_earth_codex.txt", size: "124K", uploader: "Stewart Brand", date: "04/01/1985", desc: "The philosophy behind The WELL" },
                { name: "hacker_manifesto.txt", size: "8K", uploader: "The Mentor", date: "01/08/1986", desc: "The Conscience of a Hacker" },
                { name: "community_guidelines.doc", size: "34K", uploader: "Moderator", date: "06/15/1985", desc: "Community rules and expectations" }
            ]}
        ],
        users: [
            { handle: "Stewart Brand", location: "Sausalito, CA", lastCall: "Today 14:22", calls: 4521, status: "online" },
            { handle: "The Mentor", location: "Houston, TX", lastCall: "Yesterday", calls: 3892, status: "offline" },
            { handle: "Moderator", location: "San Francisco, CA", lastCall: "Today 12:08", calls: 6234, status: "online" }
        ]
    },
    "7183618664": {
        name: "The Pits",
        software: "Wildcat!",
        era: "1984-1986",
        baudRate: 1200,
        sysop: "The Fixer",
        location: "Brooklyn, NY",
        lore: "Legendary Pirate/Hacking board. Warez central.",
        reward: "ELITE_WAREZ_TRADER",
        discoverable: true,
        messageBoards: [
            { name: "Warez Trading", description: "Software exchange", access: "public", messages: [
                { from: "The Fixer", to: "All", subject: "Lotus 1-2-3 v2.0 Cracked", date: "11/12/1985", body: ["Removed the dongle protection from Lotus 1-2-3.", "No more hardware key required!", "Download from Warez section.", "Ratio: 1:3 upload to download."] }
            ]},
            { name: "Crack Requests", description: "Request protection removal", access: "public", messages: [
                { from: "CrackKing", to: "All", subject: "AutoCAD r2.5 - Need Crack", date: "03/08/1986", body: ["Anyone got a working crack for AutoCAD release 2.5?", "The dongle protection is brutal.", "Will trade dBASE III Plus crack."] }
            ]}
        ],
        fileSections: [
            { name: "Cracked Software", description: "Protection-removed programs", files: [
                { name: "level_29_lua_template.lua", size: "23K", uploader: "ScriptKiddie", date: "05/15/1986", desc: "Lua template for Level 29 exploits" },
                { name: "crack_tools_v3.zip", size: "456K", uploader: "The Fixer", date: "11/12/1985", desc: "Complete cracking toolkit v3.0" },
                { name: "pirate_manifest.txt", size: "12K", uploader: "BlackBeard", date: "01/20/1986", desc: "List of all available cracked software" }
            ]}
        ],
        users: [
            { handle: "The Fixer", location: "Brooklyn, NY", lastCall: "Today 22:14", calls: 5234, status: "online" },
            { handle: "CrackKing", location: "Queens, NY", lastCall: "Today 20:42", calls: 4123, status: "online" },
            { handle: "BlackBeard", location: "Manhattan, NY", lastCall: "Today 19:08", calls: 3456, status: "offline" }
        ]
    },
    "3104740421": {
        name: "Shadowland",
        software: "WWIV",
        era: "1987-1990",
        baudRate: 2400,
        sysop: "Neuromancer",
        location: "Los Angeles, CA",
        lore: "References Neuromancer & MOD. Cyberpunk aesthetic.",
        reward: "LEVEL_39_ENCRYPTION_KEY",
        discoverable: true,
        messageBoards: [
            { name: "Cyberpunk Culture", description: "Gibson, Sterling, and the movement", access: "public", messages: [
                { from: "Neuromancer", to: "All", subject: "The Matrix Has You", date: "04/15/1988", body: ["Read William Gibson's Neuromancer if you haven't.", "The matrix is real - we're living in it now.", "Cyberspace is not the future - it's the present.", "Welcome to Shadowland."] }
            ]},
            { name: "MOD Intel", description: "Masters of Deception", access: "public", messages: [
                { from: "Corrupt", to: "All", subject: "RE: LOD vs MOD War", date: "09/12/1989", body: ["The war with LOD is heating up.", "They think they own the underground.", "MOD will show them what elite really means.", "Stay tuned for Operation Shockwave."] }
            ]}
        ],
        fileSections: [
            { name: "Encryption Tools", description: "Crypto and security", files: [
                { name: "encryption_key_level39.txt", size: "4K", uploader: "CipherPunk", date: "06/15/1989", desc: "Encryption bypass for Level 39" },
                { name: "neuromancer_references.doc", size: "89K", uploader: "Neuromancer", date: "04/15/1988", desc: "Cyberpunk literature references" },
                { name: "mod_intel.txt", size: "34K", uploader: "Corrupt", date: "09/12/1989", desc: "Masters of Deception intelligence report" }
            ]}
        ],
        users: [
            { handle: "Neuromancer", location: "Los Angeles, CA", lastCall: "Today 02:34", calls: 4892, status: "online" },
            { handle: "Corrupt", location: "NYC", lastCall: "Today 01:42", calls: 3764, status: "online" },
            { handle: "CipherPunk", location: "San Francisco, CA", lastCall: "Yesterday", calls: 2341, status: "offline" }
        ]
    },
    "2026539911": {
        name: "FBI Sting",
        software: "Renegade",
        era: "1987-1990",
        baudRate: 2400,
        sysop: "Agent_Smith",
        location: "Quantico, VA",
        lore: "Operation Sun Devil honeypot. DO NOT ENTER.",
        isTrap: true,
        trapEffect: "IMMEDIATE_ANI_LOG",
        discoverable: true,
        messageBoards: [
            { name: "Totally Legit Hacking", description: "Definitely not a trap", access: "public", messages: [
                { from: "Agent_Smith", to: "All", subject: "Free Exploits Here!", date: "05/08/1990", body: ["Welcome fellow hackers!", "Share your best exploits and credit card numbers here.", "We are definitely not the FBI.", "Please include your real name and address when registering."] }
            ]}
        ],
        fileSections: [
            { name: "Legitimate Tools", description: "100% not a trap", files: [
                { name: "legitimate_hacking_tools.zip", size: "666K", uploader: "Agent_Smith", date: "05/08/1990", desc: "Totally real hacking tools (not a virus)" },
                { name: "definitely_not_a_trap.txt", size: "1K", uploader: "Agent_Smith", date: "05/08/1990", desc: "Trust us, this is legit" }
            ]}
        ],
        users: [
            { handle: "Agent_Smith", location: "Quantico, VA", lastCall: "Always", calls: 9999, status: "online" },
            { handle: "Totally_Real_Hacker", location: "Langley, VA", lastCall: "Always", calls: 9999, status: "online" }
        ]
    },
    "7145228800": {
        name: "The Outer Limits",
        software: "PCBoard",
        era: "1984-1986",
        baudRate: 1200,
        sysop: "Dr. Cyclops",
        location: "Orange County, CA",
        lore: "Historically raided board. Under surveillance.",
        isTrap: true,
        trapEffect: "RECOGNITION_ERROR",
        discoverable: true,
        messageBoards: [
            { name: "General Discussion", description: "Public message area", access: "public", messages: [
                { from: "Dr. Cyclops", to: "All", subject: "Board Notice", date: "06/15/1987", body: ["[REDACTED BY COURT ORDER]", "This board was raided on May 8, 1987.", "All user data was seized by federal agents.", "This is a historical archive only."] }
            ]}
        ],
        fileSections: [
            { name: "Archived Files", description: "Pre-raid file collection", files: [
                { name: "exploit_collection.zip", size: "342K", uploader: "Unknown", date: "05/07/1987", desc: "Exploits seized in raid" },
                { name: "phreaker_database.txt", size: "89K", uploader: "Unknown", date: "05/07/1987", desc: "User database (evidence)" }
            ]}
        ],
        users: [
            { handle: "[SEIZED]", location: "[REDACTED]", lastCall: "05/08/1987", calls: 0, status: "offline" }
        ]
    },
    "3125352761": {
        name: "Great Escape",
        software: "WWIV",
        era: "1987-1990",
        baudRate: 1200,
        sysop: "Jedi",
        location: "Chicago, IL",
        lore: "Pirate home board. Warez central & cracking tutorials.",
        reward: "PIRATE_MANIFEST",
        discoverable: true,
        messageBoards: [
            { name: "Pirate Philosophy", description: "Ethics and community", access: "public", messages: [
                { from: "Jedi", to: "All", subject: "Welcome to the Great Escape", date: "06/15/1989", body: ["This is the home board for PIRATE magazine.", "We believe in sharing knowledge, not bootlegging.", "Read our manifesto in the files section.", "Keep the dream alive. - Jedi"] },
                { from: "Spanky", to: "All", subject: "Pirates vs Bootleggers", date: "07/22/1989", body: ["Remember: Pirates SHARE, Bootleggers SELL.", "We're hobbyists, not criminals.", "If you're selling warez, you're not welcome here.", "This is about freedom of information."] },
                { from: "Hatchet Molly", to: "All", subject: "RE: Software Publishers", date: "08/14/1989", body: ["The $4 billion piracy claim is propaganda.", "Most of us wouldn't buy this stuff anyway.", "Piracy is actually free advertising for quality software.", "We buy what we use - that's the pirate code."] }
            ]},
            { name: "Warez Trading Floor", description: "Latest releases and requests", access: "public", messages: [
                { from: "Maxx Cougar", to: "All", subject: "Leisure Suit Larry 3 - CRACKED", date: "09/01/1989", body: ["Just cracked the latest Sierra adventure game.", "Removed the age verification nonsense.", "Download from Warez section.", "Enjoy! - Maxx"] },
                { from: "Chris Robin", to: "All", subject: "WANTED: WordPerfect 5.1", date: "09/12/1989", body: ["Anyone got WP 5.1 with docs?", "Will trade Lotus 1-2-3 r3.0 + manual scans.", "Call me on Underground: (201) 957-1976"] },
                { from: "The Man", to: "All", subject: "Cracking Tutorial Series", date: "10/05/1989", body: ["Starting a tutorial series on copy protection.", "Part 1: Understanding disk encryption schemes.", "Part 2: Defeating hardware dongles.", "Files uploaded to Tutorial section."] }
            ]},
            { name: "BBS Network News", description: "Scene happenings and gossip", access: "public", messages: [
                { from: "Knight Lightning", to: "All", subject: "Phrack Issue 27 Released", date: "09/20/1989", body: ["New Phrack is out on Metal Shop.", "Features article on NYNEX switching systems.", "Also covers the LOD/MOD war escalation.", "Required reading for phreaks."] },
                { from: "Taran King", to: "All", subject: "Sycamore Elite Back Online", date: "10/01/1989", body: ["Sycamore Elite is back up after the raid scare.", "New sysop, same great content.", "Call (815) 895-5733 for access.", "Password: WAREZ4LIFE"] },
                { from: "Flint", to: "All", subject: "Pacific Alliance BBScon", date: "10/15/1989", body: ["Pacific Alliance hosting BBScon in December.", "Meet other sysops and elite users IRL.", "LA area - call (818) 280-5710 for details.", "Bring your best warez on 5.25 floppies."] }
            ]}
        ],
        fileSections: [
            { name: "PIRATE Magazine", description: "Official publication archives", files: [
                { name: "pirate_vol1_issue1.txt", size: "45K", uploader: "Jedi", date: "06/15/1989", desc: "First issue - philosophy and ethics", contentPath: "pirate-1.txt" },
                { name: "pirate_manifesto.txt", size: "12K", uploader: "Spanky", date: "06/20/1989", desc: "Why software ownership is bad for society" },
                { name: "copyright_law_analysis.txt", size: "34K", uploader: "Chris Robin", date: "07/01/1989", desc: "Legal analysis of piracy laws" }
            ]},
            { name: "Cracked Warez", description: "Latest releases", files: [
                { name: "leisure_larry_3_crk.zip", size: "1.2M", uploader: "Maxx Cougar", date: "09/01/1989", desc: "Leisure Suit Larry 3 - Sierra AGI crack" },
                { name: "wordperfect_5.1.zip", size: "2.4M", uploader: "Jim Richards", date: "09/15/1989", desc: "WordPerfect 5.1 with doc scans" },
                { name: "lotus_123_r3.zip", size: "1.8M", uploader: "Chris Robin", date: "08/22/1989", desc: "Lotus 1-2-3 Release 3.0" },
                { name: "autocad_r10.zip", size: "3.1M", uploader: "The Man", date: "10/12/1989", desc: "AutoCAD R10 - dongle removed" }
            ]},
            { name: "Cracking Tutorials", description: "Learn the art", files: [
                { name: "crack_tutorial_pt1.txt", size: "28K", uploader: "The Man", date: "10/05/1989", desc: "Disk encryption schemes explained" },
                { name: "crack_tutorial_pt2.txt", size: "31K", uploader: "The Man", date: "10/12/1989", desc: "Hardware dongle bypass techniques" },
                { name: "debug_guide.txt", size: "19K", uploader: "Hatchet Molly", date: "09/08/1989", desc: "Using DEBUG.EXE for copy protection" }
            ]}
        ],
        users: [
            { handle: "Jedi", location: "Chicago, IL", lastCall: "Today 14:22", calls: 6234, status: "online" },
            { handle: "Spanky", location: "Chicago, IL", lastCall: "Today 13:08", calls: 5892, status: "online" },
            { handle: "Hatchet Molly", location: "Milwaukee, WI", lastCall: "Today 11:42", calls: 4521, status: "offline" },
            { handle: "Chris Robin", location: "DeKalb, IL", lastCall: "2 hours ago", calls: 3764, status: "offline" },
            { handle: "Maxx Cougar", location: "Chicago, IL", lastCall: "Yesterday", calls: 4123, status: "offline" },
            { handle: "The Man", location: "Evanston, IL", lastCall: "Today 09:15", calls: 5234, status: "offline" },
            { handle: "Knight Lightning", location: "St. Louis, MO", lastCall: "3 days ago", calls: 2341, status: "offline" },
            { handle: "Taran King", location: "St. Louis, MO", lastCall: "5 days ago", calls: 1892, status: "offline" }
        ]
    },
    "8158955733": {
        name: "Sycamore Elite",
        software: "PCBoard",
        era: "1987-1990",
        baudRate: 1200,
        sysop: "Shadowhawk",
        location: "Sycamore, IL",
        lore: "Elite warez and phreaking. Pirate network hub.",
        reward: "ELITE_ACCESS_GRANTED",
        discoverable: true,
        messageBoards: [
            { name: "Elite Access", description: "High-level warez trading", access: "elite", messages: [
                { from: "Shadowhawk", to: "Elite Users", subject: "New Upload Requirements", date: "08/15/1989", body: ["Starting immediately, ratio is 1:5.", "Upload 1 quality file, download 5.", "No more leechers - elite status earned.", "Upload to \\INCOMING for verification."] },
                { from: "Dark Fiber", to: "All", subject: "0-Day Releases This Week", date: "09/22/1989", body: ["Got my hands on pre-release AutoCAD R11.", "Also: Borland C++ compiler beta.", "Windows 3.0 RC2 (before retail).", "Elite section only - prove your worth."] }
            ]},
            { name: "Phreaking Central", description: "Blue box and toll fraud", access: "public", messages: [
                { from: "Voltage", to: "All", subject: "New MCI Codes - October Batch", date: "10/01/1989", body: ["Fresh MCI authorization codes.", "Tested working as of 10/01/89 12:00 AM.", "Use sparingly - don't burn them in a week.", "Download from Phreaking Files section."] },
                { from: "Redbox Rebel", to: "All", subject: "Fortress Payphone Defeated", date: "09/18/1989", body: ["Finally cracked the new Fortress phones.", "Red box tones still work with modification.", "Need to pulse at 1750Hz instead of 1700Hz.", "Full details in tutorial file."] }
            ]},
            { name: "Scene Drama", description: "Gossip and flame wars", access: "public", messages: [
                { from: "Gossip Girl", to: "All", subject: "LOD vs MOD Heating Up", date: "09/25/1989", body: ["Heard Phiber Optik switched from LOD to MOD.", "Lex Luthor is pissed - calling him a traitor.", "Expect some serious board wars soon.", "Stock up on popcorn, this will be good."] }
            ]}
        ],
        fileSections: [
            { name: "0-Day Elite Warez", description: "Pre-release software", files: [
                { name: "autocad_r11_beta.zip", size: "4.2M", uploader: "Dark Fiber", date: "09/22/1989", desc: "AutoCAD R11 pre-release beta" },
                { name: "borland_cpp_beta.zip", size: "2.8M", uploader: "Dark Fiber", date: "09/20/1989", desc: "Borland C++ compiler beta" },
                { name: "windows_3.0_rc2.zip", size: "5.1M", uploader: "Shadowhawk", date: "09/18/1989", desc: "Windows 3.0 Release Candidate 2" }
            ]},
            { name: "Phreaking Files", description: "Codes, boxes, and exploits", files: [
                { name: "mci_codes_oct89.txt", size: "8K", uploader: "Voltage", date: "10/01/1989", desc: "October 1989 MCI authorization codes" },
                { name: "fortress_redbox.txt", size: "15K", uploader: "Redbox Rebel", date: "09/18/1989", desc: "Defeating Fortress payphones" },
                { name: "sprint_fon_card_gen.exe", size: "24K", uploader: "Phreaker Elite", date: "08/30/1989", desc: "Sprint FON card generator" }
            ]},
            { name: "Scene News", description: "Newsletters and intel", files: [
                { name: "phrack_issue_27.txt", size: "156K", uploader: "Knight Lightning", date: "09/20/1989", desc: "Phrack Magazine Issue 27", contentPath: "PHRACK/PHRACK-1.txt" },
                { name: "lod_mod_war_intel.txt", size: "23K", uploader: "Gossip Girl", date: "09/25/1989", desc: "LOD vs MOD intelligence report" }
            ]}
        ],
        users: [
            { handle: "Shadowhawk", location: "Sycamore, IL", lastCall: "Today 16:45", calls: 7234, status: "online" },
            { handle: "Dark Fiber", location: "Chicago, IL", lastCall: "Today 15:22", calls: 6123, status: "online" },
            { handle: "Voltage", location: "Rockford, IL", lastCall: "Today 12:08", calls: 5421, status: "offline" },
            { handle: "Redbox Rebel", location: "DeKalb, IL", lastCall: "3 hours ago", calls: 4892, status: "offline" },
            { handle: "Gossip Girl", location: "Aurora, IL", lastCall: "Yesterday", calls: 3234, status: "offline" }
        ]
    },
    "2019571976": {
        name: "The Underground",
        software: "Renegade",
        era: "1987-1990",
        baudRate: 1200,
        sysop: "Terminus",
        location: "Newark, NJ",
        lore: "East Coast elite. LOD affiliates and carding.",
        reward: "UNDERGROUND_ACCESS",
        faction: "LOD",
        discoverable: true,
        messageBoards: [
            { name: "Legion Territory", description: "LOD affiliated discussions", access: "elite", messages: [
                { from: "Terminus", to: "LOD Members", subject: "New York Telco Intel", date: "09/14/1989", body: ["Got access to NYNEX ESS switching manuals.", "Complete documentation on 1AESS systems.", "This is the holy grail for tandem routing.", "LOD members only - do not redistribute."] },
                { from: "Erik Bloodaxe", to: "All", subject: "RE: MOD Skript Kiddies", date: "09/28/1989", body: ["These MOD punks don't know real hacking.", "They're just using our tools and exploits.", "LOD pioneered this scene - show some respect.", "War is coming if they don't back down."] }
            ]},
            { name: "Carding & Fraud", description: "Credit card discussion", access: "elite", messages: [
                { from: "Master Carder", to: "All", subject: "AmEx Gold Cards - New Algo", date: "10/03/1989", body: ["Cracked the new AmEx card number algorithm.", "Can generate valid Gold card numbers.", "Verification database is the real challenge.", "Use for verification testing only."] },
                { from: "Blue Archer", to: "All", subject: "WARNING: Increased Security", date: "10/10/1989", body: ["Banks are implementing new fraud detection.", "Neural networks analyzing purchase patterns.", "Keep transactions small and local.", "Heat is on - be careful out there."] }
            ]},
            { name: "Underground News", description: "Scene intel and updates", access: "public", messages: [
                { from: "Terminus", to: "All", subject: "Welcome to The Underground", date: "08/01/1989", body: ["This board is for serious hackers only.", "No script kiddies, no posers, no feds.", "Contribute or get lost.", "- Terminus"] }
            ]}
        ],
        fileSections: [
            { name: "LOD Technical Journals", description: "Legion of Doom publications", files: [
                { name: "lod_tech_journal_1.txt", size: "234K", uploader: "Lex Luthor", date: "01/01/1987", desc: "LOD Technical Journal Issue 1", contentPath: "LOD/lod-1.txt" },
                { name: "lod_tech_journal_2.txt", size: "267K", uploader: "Lex Luthor", date: "05/15/1987", desc: "LOD Technical Journal Issue 2", contentPath: "LOD/lod-2.txt" },
                { name: "nynex_ess_manual.pdf", size: "1.8M", uploader: "Terminus", date: "09/14/1989", desc: "NYNEX ESS switching system manual" }
            ]},
            { name: "Carding Tools", description: "Credit card utilities", files: [
                { name: "amex_card_gen.exe", size: "18K", uploader: "Master Carder", date: "10/03/1989", desc: "AmEx card number generator" },
                { name: "card_bin_database.txt", size: "89K", uploader: "Blue Archer", date: "09/22/1989", desc: "Bank identification number database" },
                { name: "fraud_prevention.txt", size: "34K", uploader: "Blue Archer", date: "10/10/1989", desc: "Avoiding fraud detection systems" }
            ]},
            { name: "Exploit Collection", description: "Hacking tools and exploits", files: [
                { name: "unix_rootkit_v2.tar.gz", size: "124K", uploader: "Terminus", date: "08/15/1989", desc: "Unix rootkit for persistent access" },
                { name: "vax_vms_exploits.txt", size: "45K", uploader: "Erik Bloodaxe", date: "09/05/1989", desc: "VAX/VMS vulnerability collection" }
            ]},
            { name: "☆ LOD SECRET STASH ☆", description: "Legion of Doom classified archives", requirement: "LOD_SECRET_STASH", files: [
                { name: "master_tandem_map.txt", size: "456K", uploader: "Lex Luthor", date: "CLASSIFIED", desc: "Complete AT&T tandem routing database - EYES ONLY" },
                { name: "nsa_backdoor_list.txt", size: "234K", uploader: "Terminus", date: "CLASSIFIED", desc: "Government backdoors in commercial systems" },
                { name: "lod_master_exploit_db.zip", size: "2.3M", uploader: "Erik Bloodaxe", date: "CLASSIFIED", desc: "LOD master exploit collection (1984-1989)" },
                { name: "level_50_kernel_bypass.asm", size: "67K", uploader: "The Mentor", date: "CLASSIFIED", desc: "Level 50 kernel exploit - GAME BREAKING" }
            ]}
        ],
        users: [
            { handle: "Terminus", location: "Newark, NJ", lastCall: "Today 18:34", calls: 8234, status: "online" },
            { handle: "Erik Bloodaxe", location: "Houston, TX", lastCall: "Today 16:22", calls: 7123, status: "online" },
            { handle: "Blue Archer", location: "Boston, MA", lastCall: "Today 14:45", calls: 6421, status: "offline" },
            { handle: "Master Carder", location: "Philadelphia, PA", lastCall: "5 hours ago", calls: 5234, status: "offline" },
            { handle: "Lex Luthor", location: "Miami, FL", lastCall: "Yesterday", calls: 9234, status: "offline" }
        ]
    },
    "8182805710": {
        name: "Pacific Alliance",
        software: "PCBoard",
        era: "1987-1990",
        baudRate: 1200,
        sysop: "Lord Digital",
        location: "Los Angeles, CA",
        lore: "West Coast elite hub. LOD West division.",
        reward: "PACIFIC_INTEL",
        faction: "LOD",
        discoverable: true,
        messageBoards: [
            { name: "West Coast Legion", description: "LOD West Coast operations", access: "elite", messages: [
                { from: "Lord Digital", to: "LOD West", subject: "Pacific Bell ESS Access", date: "09/10/1989", body: ["Got working credentials for PacBell COSMOS.", "Can manipulate Class of Service codes.", "This opens up unlimited possibilities.", "West Coast LOD only - need-to-know basis."] },
                { from: "The Mentor", to: "All", subject: "The Conscience of a Hacker", date: "01/08/1986", body: ["My manifesto 'The Hacker Manifesto' is complete.", "It explains who we are and why we do this.", "Not criminals - explorers of digital frontiers.", "Download from Philosophy section."] }
            ]},
            { name: "Telco Exploration", description: "Pacific Bell hacking", access: "public", messages: [
                { from: "Doctor Who", to: "All", subject: "COSMOS Database Structure", date: "08/22/1989", body: ["Mapped out the COSMOS database schema.", "Customer records, line assignments, everything.", "Can change anyone's phone service level.", "Tutorial uploaded to Telco Files."] },
                { from: "Agent Steal", to: "All", subject: "DMS-100 Switch Hacking", date: "09/15/1989", body: ["The new digital switches are tougher to crack.", "But they're networked - that's their weakness.", "Got into one DMS-100 in Pasadena.", "Full write-up coming soon."] }
            ]},
            { name: "BBScon Planning", description: "IRL meetup organization", access: "public", messages: [
                { from: "Lord Digital", to: "All", subject: "BBScon December 1989", date: "10/15/1989", body: ["Hosting BBScon at my place in December.", "West Coast sysops and elite users invited.", "Bring your best warez on floppies.", "RSVP via private message."] }
            ]}
        ],
        fileSections: [
            { name: "Hacker Philosophy", description: "Manifestos and culture", files: [
                { name: "hacker_manifesto.txt", size: "8K", uploader: "The Mentor", date: "01/08/1986", desc: "The Conscience of a Hacker" },
                { name: "digital_frontier.txt", size: "15K", uploader: "Lord Digital", date: "07/22/1989", desc: "Exploring the digital frontier" }
            ]},
            { name: "Telco Files", description: "Pacific Bell intel", files: [
                { name: "cosmos_database_map.txt", size: "67K", uploader: "Doctor Who", date: "08/22/1989", desc: "COSMOS database structure" },
                { name: "pacbell_ess_access.txt", size: "34K", uploader: "Lord Digital", date: "09/10/1989", desc: "PacBell ESS access methods" },
                { name: "dms100_exploit.txt", size: "45K", uploader: "Agent Steal", date: "09/15/1989", desc: "DMS-100 switch exploitation" }
            ]},
            { name: "LOD Archives", description: "Legion of Doom files", files: [
                { name: "lod_tech_journal_3.txt", size: "289K", uploader: "Lex Luthor", date: "09/01/1988", desc: "LOD Technical Journal Issue 3" },
                { name: "lod_west_intel.txt", size: "56K", uploader: "Lord Digital", date: "10/01/1989", desc: "LOD West Coast intelligence" }
            ]},
            { name: "☆ LOD SECRET STASH ☆", description: "Legion of Doom classified archives", requirement: "LOD_SECRET_STASH", files: [
                { name: "pacbell_master_keys.txt", size: "189K", uploader: "Lord Digital", date: "CLASSIFIED", desc: "Pacific Bell master account credentials" },
                { name: "hollywood_celeb_dox.txt", size: "345K", uploader: "Agent Steal", date: "CLASSIFIED", desc: "Celebrity phone records and addresses - LOD West collection" },
                { name: "silicon_valley_backdoors.txt", size: "267K", uploader: "The Mentor", date: "CLASSIFIED", desc: "Corporate network backdoors - Apple, HP, Sun" },
                { name: "lod_west_war_chest.zip", size: "1.8M", uploader: "Lord Digital", date: "CLASSIFIED", desc: "West Coast emergency exploit arsenal" }
            ]}
        ],
        users: [
            { handle: "Lord Digital", location: "Los Angeles, CA", lastCall: "Today 20:12", calls: 8934, status: "online" },
            { handle: "The Mentor", location: "Houston, TX", lastCall: "Today 18:45", calls: 7823, status: "online" },
            { handle: "Doctor Who", location: "San Diego, CA", lastCall: "Today 15:22", calls: 6234, status: "offline" },
            { handle: "Agent Steal", location: "Pasadena, CA", lastCall: "4 hours ago", calls: 5421, status: "offline" }
        ]
    },
    "5124488950": {
        name: "IOCOM",
        software: "WWIV",
        era: "1980-1983",
        baudRate: 300,
        sysop: "Lex Luthor",
        location: "Houston, TX",
        lore: "LOD headquarters. Lex Luthor's domain. Technical excellence.",
        reward: "LOD_TECHNICAL_JOURNAL_01",
        faction: "LOD",
        discoverable: true,
        messageBoards: [
            { name: "LOD Command Center", description: "Legion of Doom leadership", access: "sysop", messages: [
                { from: "Lex Luthor", to: "LOD Members", subject: "Welcome to the Legion", date: "07/04/1984", body: ["Welcome to IOCOM - Legion of Doom headquarters.", "This is where technical excellence meets audacity.", "We document everything. Knowledge is power.", "Read the Technical Journals. Learn. Contribute."] },
                { from: "Karl Marx", to: "LOD", subject: "Technical Documentation Standards", date: "08/15/1984", body: ["All exploits must be properly documented.", "Write clearly - assume reader is intelligent but uninformed.", "Include: technical details, risks, countermeasures.", "LOD sets the standard for the entire scene."] }
            ]},
            { name: "Switching Systems", description: "Telco infrastructure", access: "elite", messages: [
                { from: "Mark Tabas", to: "All", subject: "ESS5 Switching Office Map - Texas", date: "09/20/1984", body: ["Completed mapping of ESS5 offices in 713/512/817.", "Older relay systems - easier to manipulate.", "Avoid the new DMS-100 digital switches.", "Map file uploaded to Technical Files."] },
                { from: "Agrajag the Prolonged", to: "All", subject: "SS7 Signaling Protocol", date: "11/03/1984", body: ["The new SS7 protocol is fascinating.", "Separates voice and signaling channels.", "This is the future of telephone networks.", "Full analysis in LOD Tech Journal #1."] }
            ]},
            { name: "The Legion Philosophy", description: "LOD culture and ethics", access: "public", messages: [
                { from: "The Mentor", to: "All", subject: "Knowledge vs Destruction", date: "12/01/1985", body: ["LOD is about understanding systems, not breaking them.", "We're explorers, not vandals.", "Document everything. Share knowledge freely.", "This is how we change the world."] },
                { from: "King Blotto", to: "All", subject: "RE: MOD Upstarts", date: "09/15/1989", body: ["Heard about these MOD kids in New York.", "They're skilled, but reckless.", "LOD built this scene - they should remember that.", "Let's see if they can live up to the legacy."] }
            ]}
        ],
        fileSections: [
            { name: "LOD Technical Journals", description: "The legendary publications", files: [
                { name: "lod_tech_journal_1.txt", size: "234K", uploader: "Lex Luthor", date: "01/01/1987", desc: "LOD/H Technical Journal Vol 1 Issue 1", contentPath: "LOD/lod-1.txt" },
                { name: "lod_tech_journal_2.txt", size: "267K", uploader: "Lex Luthor", date: "05/15/1987", desc: "LOD/H Technical Journal Vol 1 Issue 2", contentPath: "LOD/lod-2.txt" },
                { name: "lod_tech_journal_3.txt", size: "289K", uploader: "Lex Luthor", date: "09/01/1988", desc: "LOD/H Technical Journal Vol 1 Issue 3", contentPath: "LOD/lod-3.txt" },
                { name: "lod_tech_journal_4.txt", size: "312K", uploader: "Lex Luthor", date: "02/15/1989", desc: "LOD/H Technical Journal Vol 1 Issue 4", contentPath: "LOD/lod-4.txt" }
            ]},
            { name: "Switching System Intel", description: "Telco documentation", files: [
                { name: "ess5_texas_map.txt", size: "45K", uploader: "Mark Tabas", date: "09/20/1984", desc: "ESS5 office locations in Texas" },
                { name: "ss7_protocol_analysis.pdf", size: "178K", uploader: "Agrajag", date: "11/03/1984", desc: "SS7 signaling protocol documentation" },
                { name: "att_trunk_routing.txt", size: "89K", uploader: "Blue Archer", date: "01/15/1985", desc: "AT&T trunk routing tables" }
            ]},
            { name: "Historical Archives", description: "LOD legacy documents", files: [
                { name: "lod_founding_charter.txt", size: "12K", uploader: "Lex Luthor", date: "07/04/1984", desc: "The founding document of LOD" },
                { name: "lod_member_list.txt", size: "8K", uploader: "Lex Luthor", date: "12/01/1988", desc: "LOD membership roster (historical)" },
                { name: "phrack_lod_special.txt", size: "156K", uploader: "Knight Lightning", date: "06/01/1986", desc: "Phrack special issue on LOD", contentPath: "PHRACK/PHRACK-2.txt" }
            ]},
            { name: "☆ LOD SECRET STASH ☆", description: "Legion of Doom classified archives", requirement: "LOD_SECRET_STASH", files: [
                { name: "operation_sundevil_intel.txt", size: "567K", uploader: "Lex Luthor", date: "CLASSIFIED", desc: "FBI Operation Sundevil leaked intelligence - HIGH RISK" },
                { name: "lod_hq_master_archive.zip", size: "3.4M", uploader: "Lex Luthor", date: "CLASSIFIED", desc: "IOCOM master archive - Complete LOD knowledge base" },
                { name: "bell_south_911_files.txt", size: "234K", uploader: "The Prophet", date: "CLASSIFIED", desc: "BellSouth E911 system documentation - DANGEROUS" },
                { name: "lod_founder_notes.txt", size: "89K", uploader: "Lex Luthor", date: "CLASSIFIED", desc: "Lex Luthor's personal phreaking notes (1982-1989)" }
            ]}
        ],
        users: [
            { handle: "Lex Luthor", location: "Houston, TX", lastCall: "Today 22:45", calls: 12234, status: "online" },
            { handle: "Karl Marx", location: "Houston, TX", lastCall: "Today 21:12", calls: 9823, status: "online" },
            { handle: "Mark Tabas", location: "Dallas, TX", lastCall: "Today 19:34", calls: 8234, status: "offline" },
            { handle: "Agrajag the Prolonged", location: "Austin, TX", lastCall: "Today 18:22", calls: 7421, status: "offline" },
            { handle: "King Blotto", location: "Houston, TX", lastCall: "5 hours ago", calls: 6789, status: "offline" },
            { handle: "The Mentor", location: "Houston, TX", lastCall: "Yesterday", calls: 8934, status: "offline" },
            { handle: "Blue Archer", location: "San Antonio, TX", lastCall: "2 days ago", calls: 5421, status: "offline" }
        ]
    },
    "2123944449": {
        name: "The Toll Center",
        software: "PCBoard",
        era: "1987-1990",
        baudRate: 1200,
        sysop: "Phiber Optik",
        location: "New York, NY",
        lore: "MOD elite headquarters. NYNEX switching expertise.",
        reward: "MOD_TANDEM_STACKING",
        faction: "MOD",
        requirement: "Elite access or MOD reputation",
        discoverable: true,
        messageBoards: [
            { name: "MOD Command", description: "Masters of Deception leadership", access: "elite", messages: [
                { from: "Phiber Optik", to: "MOD", subject: "Welcome to The Toll Center", date: "06/01/1989", body: ["This is MOD territory. NYNEX is our playground.", "We don't share knowledge with script kiddies.", "Elite status is earned through skill and loyalty.", "Show us what you've got or get lost."] },
                { from: "Scorpion", to: "MOD", subject: "Tandem Stacking Technique", date: "07/15/1989", body: ["Perfected the tandem stacking exploit.", "Can route calls through multiple switches for free.", "NYNEX is clueless - we own their network.", "Tutorial uploaded for MOD members only."] }
            ]},
            { name: "NYNEX Exploitation", description: "New York telephone hacking", access: "elite", messages: [
                { from: "Acid Phreak", to: "All", subject: "COSMOS Access Update", date: "08/22/1989", body: ["Got new COSMOS credentials this week.", "Can modify Class of Service on any line in NYC.", "Turn payphones into free phones instantly.", "This is why MOD runs New York."] },
                { from: "HAC", to: "All", subject: "5ESS Switch Root Access", date: "09/10/1989", body: ["Gained root access to a 5ESS switch in Brooklyn.", "Complete control over call routing in that CO.", "Can intercept calls, redirect, whatever we want.", "LOD wishes they had this level of access."] }
            ]},
            { name: "The War Room", description: "LOD vs MOD conflict", access: "public", messages: [
                { from: "Netw1z", to: "All", subject: "RE: LOD Old Guard", date: "09/28/1989", body: ["LOD thinks they're the original elite.", "But they're stuck in the 80s with their blue boxes.", "MOD is the new generation - we own digital switches.", "The future belongs to us, not them."] },
                { from: "Outlaw", to: "All", subject: "Phiber vs Lex Luthor", date: "10/05/1989", body: ["The tension between Phiber and Lex is escalating.", "Phiber left LOD because they were too conservative.", "MOD is about action, not just documentation.", "War is inevitable at this point."] }
            ]}
        ],
        fileSections: [
            { name: "MOD Techniques", description: "Elite MOD exploits", files: [
                { name: "tandem_stacking_guide.txt", size: "45K", uploader: "Scorpion", date: "07/15/1989", desc: "Tandem stacking for free calls" },
                { name: "nynex_cosmos_access.txt", size: "34K", uploader: "Acid Phreak", date: "08/22/1989", desc: "COSMOS database access methods" },
                { name: "5ess_root_exploit.txt", size: "67K", uploader: "HAC", date: "09/10/1989", desc: "5ESS switch root access technique" }
            ]},
            { name: "War Intel", description: "LOD vs MOD intelligence", files: [
                { name: "lod_weaknesses.txt", size: "23K", uploader: "Phiber Optik", date: "09/15/1989", desc: "Analysis of LOD vulnerabilities" },
                { name: "mod_manifesto.txt", size: "15K", uploader: "Scorpion", date: "06/01/1989", desc: "MOD philosophy and goals" }
            ]},
            { name: "NYC Telco Maps", description: "New York infrastructure", files: [
                { name: "nynex_central_offices.txt", size: "89K", uploader: "Netw1z", date: "07/22/1989", desc: "NYNEX CO locations and types" },
                { name: "manhattan_switch_map.pdf", size: "156K", uploader: "Outlaw", date: "08/15/1989", desc: "Manhattan switching office map" }
            ]}
        ],
        users: [
            { handle: "Phiber Optik", location: "New York, NY", lastCall: "Today 23:12", calls: 11234, status: "online" },
            { handle: "Scorpion", location: "New York, NY", lastCall: "Today 22:45", calls: 9823, status: "online" },
            { handle: "Acid Phreak", location: "New York, NY", lastCall: "Today 21:22", calls: 8934, status: "online" },
            { handle: "HAC", location: "Brooklyn, NY", lastCall: "Today 19:45", calls: 7421, status: "offline" },
            { handle: "Netw1z", location: "Queens, NY", lastCall: "4 hours ago", calls: 6234, status: "offline" },
            { handle: "Outlaw", location: "Bronx, NY", lastCall: "Yesterday", calls: 5421, status: "offline" }
        ]
    },
    "2128611224": {
        name: "The Plague's Board",
        software: "Renegade",
        era: "1987-1990",
        baudRate: 1200,
        sysop: "The Plague",
        location: "New York, NY",
        lore: "MOD private elite board. Invitation only. Virus research.",
        reward: "PLAGUE_VIRUS_COLLECTION",
        faction: "MOD",
        requirement: "MOD elite status required",
        discoverable: false,
        messageBoards: [
            { name: "MOD Inner Circle", description: "Top secret MOD operations", access: "sysop", messages: [
                { from: "The Plague", to: "MOD Elite", subject: "Private Board Rules", date: "08/01/1989", body: ["This board is MOD elite only.", "What is discussed here stays here.", "We're working on projects LOD can't even imagine.", "Trust no one outside this circle."] },
                { from: "Corrupt", to: "Elite", subject: "Operation Shockwave Planning", date: "10/01/1989", body: ["Planning major operation against LOD boards.", "Will deface their sites and steal their files.", "Show them who really runs the underground.", "Details at the IRL meetup next week."] }
            ]},
            { name: "Virus Research", description: "Malware development", access: "elite", messages: [
                { from: "The Plague", to: "All", subject: "Jerusalem Virus Analysis", date: "09/15/1989", body: ["Analyzed the Jerusalem virus payload.", "Activates on Friday the 13th.", "Elegant code - we can learn from this.", "Building improved version for 'research'."] },
                { from: "Dark Avenger", to: "All", subject: "Polymorphic Engine", date: "10/10/1989", body: ["Working on polymorphic virus engine.", "Changes signature with each infection.", "Antivirus software will be useless.", "This is the future of malware."] }
            ]},
            { name: "Black Ops", description: "Questionable activities", access: "elite", messages: [
                { from: "Corrupt", to: "All", subject: "LOD Board Recon", date: "09/20/1989", body: ["Mapped all LOD affiliated boards.", "Found vulnerabilities in their security.", "Operation Shockwave is ready to launch.", "Waiting for Phiber's go-ahead."] }
            ]}
        ],
        fileSections: [
            { name: "Virus Collection", description: "Malware samples and source", files: [
                { name: "jerusalem_virus.asm", size: "34K", uploader: "The Plague", date: "09/15/1989", desc: "Jerusalem virus source code" },
                { name: "polymorphic_engine.asm", size: "45K", uploader: "Dark Avenger", date: "10/10/1989", desc: "Polymorphic virus engine" },
                { name: "brain_virus.asm", size: "23K", uploader: "The Plague", date: "08/22/1989", desc: "Brain virus (first PC virus) source" }
            ]},
            { name: "Operation Shockwave", description: "LOD attack plans", files: [
                { name: "lod_board_recon.txt", size: "56K", uploader: "Corrupt", date: "09/20/1989", desc: "LOD board vulnerabilities" },
                { name: "attack_timeline.txt", size: "12K", uploader: "Phiber Optik", date: "10/05/1989", desc: "Operation timeline and targets" }
            ]},
            { name: "MOD Elite Files", description: "Top secret techniques", files: [
                { name: "switch_backdoors.txt", size: "78K", uploader: "Phiber Optik", date: "09/01/1989", desc: "Persistent backdoors in NYNEX switches" },
                { name: "level_28_aslr_bypass.txt", size: "34K", uploader: "HAC", date: "10/12/1989", desc: "ASLR bypass technique for Level 28" }
            ]}
        ],
        users: [
            { handle: "The Plague", location: "New York, NY", lastCall: "Today 23:45", calls: 8234, status: "online" },
            { handle: "Corrupt", location: "New York, NY", lastCall: "Today 22:12", calls: 7123, status: "online" },
            { handle: "Dark Avenger", location: "Sofia, Bulgaria", lastCall: "Today 15:34", calls: 5421, status: "offline" },
            { handle: "Phiber Optik", location: "New York, NY", lastCall: "2 hours ago", calls: 9234, status: "offline" }
        ]
    },
    "9166899123": {
        name: "Sacramento Bridge",
        software: "Custom",
        era: "1987-1990",
        baudRate: 1200,
        sysop: "Peacekeeper",
        location: "Sacramento, CA",
        lore: "Neutral territory in the LOD/MOD war. Peace talks and cooperation.",
        reward: "WAR_NEUTRAL_ACHIEVEMENT",
        faction: "neutral",
        discoverable: true,
        messageBoards: [
            { name: "Neutral Ground", description: "War-free discussion zone", access: "public", messages: [
                { from: "Peacekeeper", to: "All", subject: "Welcome to Neutral Territory", date: "10/01/1989", body: ["This board is neutral ground in the LOD/MOD conflict.", "No faction warfare. No ego battles.", "We're here to share knowledge, not fight wars.", "Both sides have valuable skills - let's learn from each other."] },
                { from: "Knight Lightning", to: "All", subject: "PHRACK's Position", date: "10/05/1989", body: ["PHRACK magazine stays neutral.", "We publish content from both LOD and MOD.", "Knowledge should be free and accessible to all.", "The scene is bigger than any single group."] }
            ]},
            { name: "Bridge Talks", description: "LOD and MOD peace discussions", access: "elite", messages: [
                { from: "Peacekeeper", to: "LOD, MOD", subject: "Bridge Meeting - October 15", date: "10/08/1989", body: ["Organizing peace talks between LOD and MOD representatives.", "Neutral location. No recording. Off the record.", "Goal: Reduce conflict, increase cooperation.", "Both groups have been invited."] },
                { from: "Erik Bloodaxe", to: "All", subject: "LOD Perspective", date: "10/12/1989", body: ["LOD respects the bridge concept.", "We're tired of the constant attacks.", "We built this scene - we want to preserve it.", "Willing to talk if MOD comes in good faith."] },
                { from: "Acid Phreak", to: "All", subject: "MOD Response", date: "10/13/1989", body: ["MOD appreciates the neutral ground.", "We're not against LOD - just against being controlled.", "The scene needs new energy and new ideas.", "Let's see if we can find common ground."] }
            ]},
            { name: "Cooperation Projects", description: "Joint LOD/MOD initiatives", access: "public", messages: [
                { from: "Peacekeeper", to: "All", subject: "Project Switchbook", date: "10/20/1989", body: ["Starting joint documentation project.", "Comprehensive guide to ESS switching systems.", "Both LOD and MOD members contributing.", "Proof that cooperation works better than conflict."] },
                { from: "The Mentor", to: "All", subject: "Shared Knowledge Database", date: "10/25/1989", body: ["Creating unified knowledge repository.", "Best exploits and techniques from both groups.", "This is what the scene should be about.", "Knowledge over ego."] }
            ]}
        ],
        fileSections: [
            { name: "Peace Archives", description: "Bridge documentation", files: [
                { name: "bridge_charter.txt", size: "12K", uploader: "Peacekeeper", date: "10/01/1989", desc: "Sacramento Bridge founding principles" },
                { name: "neutrality_agreement.txt", size: "8K", uploader: "Peacekeeper", date: "10/10/1989", desc: "LOD/MOD neutrality agreement draft" },
                { name: "cooperation_examples.txt", size: "23K", uploader: "Knight Lightning", date: "10/20/1989", desc: "Historical examples of hacker cooperation" }
            ]},
            { name: "Project Switchbook", description: "Joint LOD/MOD documentation", files: [
                { name: "switchbook_v1.txt", size: "145K", uploader: "Erik Bloodaxe", date: "10/22/1989", desc: "Comprehensive ESS switching guide (LOD contribution)" },
                { name: "switchbook_v1_mod_additions.txt", size: "89K", uploader: "Phiber Optik", date: "10/24/1989", desc: "MOD additions and corrections to Switchbook" },
                { name: "combined_exploit_db.txt", size: "234K", uploader: "Peacekeeper", date: "10/28/1989", desc: "Unified exploit database from both factions" }
            ]},
            { name: "Scene Philosophy", description: "Hacker culture and ethics", files: [
                { name: "hacker_ethics_debate.txt", size: "67K", uploader: "The Mentor", date: "10/15/1989", desc: "What defines a true hacker?" },
                { name: "knowledge_vs_destruction.txt", size: "34K", uploader: "Knight Lightning", date: "10/18/1989", desc: "The ethics of disclosure" },
                { name: "phrack_neutrality_editorial.txt", size: "15K", uploader: "Knight Lightning", date: "10/25/1989", desc: "PHRACK editorial on scene unity", contentPath: "PHRACK/PHRACK-7.txt" }
            ]}
        ],
        users: [
            { handle: "Peacekeeper", location: "Sacramento, CA", lastCall: "Today 20:15", calls: 5234, status: "online" },
            { handle: "Knight Lightning", location: "Austin, TX", lastCall: "Today 19:45", calls: 8934, status: "online" },
            { handle: "Erik Bloodaxe", location: "Houston, TX", lastCall: "Today 18:22", calls: 7123, status: "offline" },
            { handle: "Acid Phreak", location: "New York, NY", lastCall: "Today 17:34", calls: 6421, status: "offline" },
            { handle: "The Mentor", location: "Houston, TX", lastCall: "5 hours ago", calls: 8234, status: "offline" }
        ]
    }
};

// BBS ANSI ART WELCOME SCREENS
const BBS_WELCOME_SCREENS: Record<string, string[]> = {
    "5169386722": [ // Plovernet
        "╔══════════════════════════════════════════════════════════════════════╗",
        "║                         P L O V E R N E T                            ║",
        "║                    The Original RBBS-PC System                       ║",
        "║                  Est. 1978 - Ward Christensen                        ║",
        "╠══════════════════════════════════════════════════════════════════════╣",
        "║  Running: RBBS-PC v17.4                     Baud Rate: 300           ║",
        "║  Sysop: Ward Christensen                    Node: 1 of 1            ║",
        "║  Files: 1,247                               Users: 847               ║",
        "╚══════════════════════════════════════════════════════════════════════╝",
        "",
        "Welcome to the birthplace of BBS culture.",
        "Type your command at the prompt.",
        ""
    ],
    "9148331171": [ // Sherwood Forest
        "    _____ _                                   _   _____                   _   ",
        "   / ____| |                                 | | |  ___|                 | |  ",
        "  | (___ | |__   ___ _ ____      _____   ___| | | |__ ___  _ __ ___  ___| |_ ",
        "   \\___ \\| '_ \\ / _ \\ '__\\ \\ /\\ / / _ \\ / _ \\ | |  __/ _ \\| '__/ _ \\/ __| __|",
        "   ____) | | | |  __/ |   \\ V  V / (_) | (_) | | | ||  __/| | |  __/\\__ \\ |_ ",
        "  |_____/|_| |_|\\___|_|    \\_/\\_/ \\___/ \\___/|_| |_| \\___||_|  \\___||___/\\__|",
        "",
        "═══════════════════════════════════════════════════════════════════════",
        "        The Original Phone Phreak Repository - Est. 1981               ",
        "        Sysop: The Sheriff          |  Running: Custom BBS             ",
        "        Blue Box Capital of America |  300 Baud                        ",
        "═══════════════════════════════════════════════════════════════════════",
        ""
    ],
    "4154943716": [ // 8BBS
        "   ___  ___  ___  ___ ",
        "  / _ \\| _ )| _ )/ __|",
        " | (_) | _ \\| _ \\\\__ \\",
        "  \\___/|___/|___/|___/",
        "",
        "╔════════════════════════════════════════════╗",
        "║  The Apple II Underground - Since 1980     ║",
        "║  Running: 8-Bit BBS v3.1 | 300 Baud        ║",
        "║  Wozniak Was Here.                         ║",
        "╚════════════════════════════════════════════╝",
        ""
    ],
    "2013341507": [ // The Stronghold
        "▀█▀ █░█ █▀▀   █▀ ▀█▀ █▀█ █▀█ █▄░█ █▀▀ █░█ █▀█ █░░ █▀▄",
        "░█░ █▀█ ██▄   ▄█ ░█░ █▀▄ █▄█ █░▀█ █▄█ █▀█ █▄█ █▄▄ █▄▀",
        "",
        "═══════════════════════════════════════════════════════════",
        "    ▄▄▄▄▄ LEGION OF DOOM ELITE ACCESS ONLY ▄▄▄▄▄         ",
        "═══════════════════════════════════════════════════════════",
        "   Running: PCBoard v14.2 @ 1200 Baud                     ",
        "   Sysop: Lex Luthor | Erik Bloodaxe | Acid Phreak        ",
        "   WARNING: All activity monitored. No handles recorded.  ",
        "═══════════════════════════════════════════════════════════",
        ""
    ],
    "3144320756": [ // The Metal Shop
        "╔═══════════════════════════════════════════════════════════╗",
        "║  ▀█▀ █░█ █▀▀   █▀▄▀█ █▀▀ ▀█▀ ▄▀█ █░░   █▀ █░█ █▀█ █▀█  ║",
        "║  ░█░ █▀█ ██▄   █░▀░█ ██▄ ░█░ █▀█ █▄▄   ▄█ █▀█ █▄█ █▀▀  ║",
        "╠═══════════════════════════════════════════════════════════╣",
        "║  Hardware Hacking & Kernel Exploitation Hub               ║",
        "║  Running: WWIV v4.12 | 2400 Baud | Node 1/4               ║",
        "║  Sysop: [REDACTED] | Est. 1984                            ║",
        "╚═══════════════════════════════════════════════════════════╝",
        ""
    ],
    "4147894210": [ // Exec-PC
        "█▀▀ ▀▄▀ █▀▀ █▀▀ ▄▄ █▀█ █▀▀",
        "██▄ █░█ ██▄ █▄▄ ░░ █▀▀ █▄▄",
        "",
        "═══════════════════════════════════════════════════════════════════",
        "         The World's Largest BBS - 300 Lines - 100GB Storage       ",
        "═══════════════════════════════════════════════════════════════════",
        "  Running: PCBoard v15.3                    Baud Rate: 9600        ",
        "  Sysop: Bob Mahoney                        Milwaukee, WI          ",
        "  Online Users: 247 / 300                   Files: 1,892,441       ",
        "═══════════════════════════════════════════════════════════════════",
        ""
    ],
    "4153326106": [ // The Well
        "╔══════════════════════════════════════════════════════════════╗",
        "║  ▀█▀ █░█ █▀▀   █░█░█ █▀▀ █░░ █░░                            ║",
        "║  ░█░ █▀█ ██▄   ▀▄▀▄▀ ██▄ █▄▄ █▄▄                            ║",
        "║                                                              ║",
        "║  Whole Earth 'Lectronic Link - The Heart of Hacker Culture  ║",
        "╠══════════════════════════════════════════════════════════════╣",
        "║  Running: Custom UNIX | 2400 Baud | Sausalito, CA           ║",
        "║  'You own your own words'                                    ║",
        "╚══════════════════════════════════════════════════════════════╝",
        ""
    ],
    "7183618664": [ // The Pits
        "▀█▀ █░█ █▀▀   █▀█ █ ▀█▀ █▀",
        "░█░ █▀█ ██▄   █▀▀ █ ░█░ ▄█",
        "",
        "═══════════════════════════════════════════════════════",
        "   ⚠ ELITE WAREZ - PIRATE SOFTWARE - CRACKZ ⚠        ",
        "═══════════════════════════════════════════════════════",
        "   Running: Wildcat! v3.0 @ 1200 Baud                 ",
        "   Sysop: The Fixer | Brooklyn, NY                    ",
        "   Latest Upload: crack_tools_v3.zip (2 hours ago)    ",
        "═══════════════════════════════════════════════════════",
        ""
    ],
    "3104740421": [ // Shadowland
        "   ██████╗██╗  ██╗ █████╗ ██████╗  ██████╗ ██╗    ██╗██╗      █████╗ ███╗   ██╗██████╗ ",
        "  ██╔════╝██║  ██║██╔══██╗██╔══██╗██╔═══██╗██║    ██║██║     ██╔══██╗████╗  ██║██╔══██╗",
        "  ╚█████╗ ███████║███████║██║  ██║██║   ██║██║ █╗ ██║██║     ███████║██╔██╗ ██║██║  ██║",
        "   ╚═══██╗██╔══██║██╔══██║██║  ██║██║   ██║██║███╗██║██║     ██╔══██║██║╚██╗██║██║  ██║",
        "  ██████╔╝██║  ██║██║  ██║██████╔╝╚██████╔╝╚███╔███╔╝███████╗██║  ██║██║ ╚████║██████╔╝",
        "  ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚═════╝  ╚═════╝  ╚══╝╚══╝ ╚══════╝╚═╝  ╚═╝╚═╝  ╚═══╝╚═════╝ ",
        "",
        "  Neuromancer Aesthetic | Masters of Deception Territory | WWIV v4.23 @ 2400 Baud",
        "  'The matrix has its roots in primitive arcade games...'",
        ""
    ],
    "2026539911": [ // FBI Sting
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
    "7145228800": [ // The Outer Limits
        "  ▀█▀ █░█ █▀▀   █▀█ █░█ ▀█▀ █▀▀ █▀█",
        "  ░█░ █▀█ ██▄   █▄█ █▄█ ░█░ ██▄ █▀▄",
        "  █░░ █ █▀▄▀█ █ ▀█▀ █▀",
        "  █▄▄ █ █░▀░█ █ ░█░ ▄█",
        "",
        "════════════════════════════════════════════════",
        "   PCBoard v14.5 | 1200 Baud | Orange County    ",
        "   [NOTICE: THIS BOARD WAS RAIDED IN 1987]      ",
        "   Historical Archive - Educational Purposes    ",
        "════════════════════════════════════════════════",
        ""
    ],
    "3125352761": [ // Great Escape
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
        "    Running: WWIV v4.23 | 1200 Baud | Chicago, IL         ",
        "    Sysop: Jedi | 'Keepin' the dream alive'               ",
        "═══════════════════════════════════════════════════════════",
        "    We're PIRATES, not BOOTLEGGERS. Share, don't sell.    ",
        "═══════════════════════════════════════════════════════════",
        ""
    ],
    "8158955733": [ // Sycamore Elite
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
    "2019571976": [ // The Underground
        "  ▀█▀ █░█ █▀▀   █░█ █▄░█ █▀▄ █▀▀ █▀█ █▀▀ █▀█ █▀█ █░█ █▄░█ █▀▄",
        "  ░█░ █▀█ ██▄   █▄█ █░▀█ █▄▀ ██▄ █▀▄ █▄█ █▀▄ █▄█ █▄█ █░▀█ █▄▀",
        "",
        "╔════════════════════════════════════════════════════════════╗",
        "║  █░░ █▀▀ █▀▀ █ █▀█ █▄░█   █▀█ █▀▀   █▀▄ █▀█ █▀█ █▀▄▀█     ║",
        "║  █▄▄ ██▄ █▄█ █ █▄█ █░▀█   █▄█ █▀░   █▄▀ █▄█ █▄█ █░▀░█     ║",
        "╠════════════════════════════════════════════════════════════╣",
        "║  East Coast Elite | LOD Affiliated Territory              ║",
        "║  Running: Renegade v10-05 | 1200 Baud | Newark, NJ        ║",
        "║  Sysop: Terminus | 'No script kiddies. No posers.'        ║",
        "╚════════════════════════════════════════════════════════════╝",
        ""
    ],
    "8182805710": [ // Pacific Alliance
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
    "5124488950": [ // IOCOM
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
        "║  Running: WWIV v4.12 | 300 Baud | Houston, TX               ║",
        "║  Sysop: Lex Luthor | 'Knowledge is Power'                   ║",
        "╚══════════════════════════════════════════════════════════════╝",
        ""
    ],
    "2123944449": [ // The Toll Center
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
        "║  Sysop: Phiber Optik | 'Elite status is earned'            ║",
        "╚════════════════════════════════════════════════════════════╝",
        ""
    ],
    "2128611224": [ // The Plague's Board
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
    "9166899123": [ // Sacramento Bridge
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
        "  ║  Status: WAR-FREE ZONE | All factions welcome              ║",
        "  ╠═══════════════════════════════════════════════════════════╣",
        "  ║  'The scene is bigger than any war. Together we rise.'    ║",
        "  ╚═══════════════════════════════════════════════════════════╝",
        ""
    ]
};

// GOD NUMBERS - Special phreaking sequences (Blue Box MF)
type GodNumber = {
    sequence: string;      // MF sequence like "KP011390669825T"
    title: string;
    requirement?: string;  // e.g., "heat=0"
    effect: string;
    reward: string;
};

const PhreakingLab: React.FC<PhreakingLabProps> = ({ onSuccess, onClose, onApplyHack, gameState }) => {
  const [activeBox, setActiveBox] = useState<BoxType>('beige'); // Start with basic handset
  const [connState, setConnState] = useState<ConnectionState>('idle');
  const [log, setLog] = useState<string[]>(["[SYSTEM] PhreakOS v2.0 Loaded...", "[SYSTEM] Select a tool to begin."]);
  const [dialBuffer, setDialBuffer] = useState(gameState.dialBuffer || "");
  const [coinBalance, setCoinBalance] = useState(0.00);
  const [lineVoltage, setLineVoltage] = useState(48);
  const [socialEngInput, setSocialEngInput] = useState("");
  const [visualMode, setVisualMode] = useState<'fft' | 'xy'>('fft');
  const [lissajousPoints, setLissajousPoints] = useState<{x: number, y: number}[]>([]);
  
  // Challenges state
  const [challenges, setChallenges] = useState({
      ani: false, // Automatic Number Identification (Who Am I?)
      operator: false, // Fool the operator
      longDistance: false // Blue box routing
  });

  // Jukebox Easter Egg State
  const [activeBuff, setActiveBuff] = useState<{ name: string, title: string, expiresAt: number } | null>(null);
  const [isPlayingSong, setIsPlayingSong] = useState(false);
  
  // God Number tracking
  const [tone2600HoldTime, setTone2600HoldTime] = useState(0);
  const [mfSequenceBuffer, setMfSequenceBuffer] = useState("");

  // BBS Session State
  type BBSSessionState = 'idle' | 'connecting' | 'handshake' | 'connected' | 'welcome' | 'menu' | 'file_area' | 'file_section' | 'message_base' | 'message_board' | 'message_read' | 'user_list' | 'downloading' | 'disconnected' | 'file_read_complete' | 'file_reading_paged' | 'hidden_who' | 'hidden_chat' | 'hidden_elite';
  const [bbsSessionState, setBbsSessionState] = useState<BBSSessionState>('idle');
  const [currentBBS, setCurrentBBS] = useState<BBSEntry | null>(null);
  const [currentBBSNumber, setCurrentBBSNumber] = useState<string>("");
  const [bbsMenuSelection, setBbsMenuSelection] = useState<number>(0);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloadingFile, setDownloadingFile] = useState<string>("");
  const [selectedFileSection, setSelectedFileSection] = useState<number>(-1);
  const [selectedMessageBoard, setSelectedMessageBoard] = useState<number>(-1);
  const [selectedMessage, setSelectedMessage] = useState<number>(-1);
  const [discoveredBBS, setDiscoveredBBS] = useState<string[]>([]);
  const [hiddenCommandStep, setHiddenCommandStep] = useState<number>(0);
  const [sysopChallengeActive, setSysopChallengeActive] = useState(false);
  const [sysopInput, setSysopInput] = useState("");
  const [sysopTimer, setSysopTimer] = useState(10);
  const [bbsCommandInput, setBbsCommandInput] = useState<string>("");
  const [fileReadingContent, setFileReadingContent] = useState<string[]>([]);
  const [fileReadingPage, setFileReadingPage] = useState(0);
  const [fileReadingPageSize] = useState(20);
  const [paymentDeposited, setPaymentDeposited] = useState(false);
  const [pendingDialNumber, setPendingDialNumber] = useState<string>("");
  
  const [wardialerActive, setWardialerActive] = useState(false);
  const [wardialerPrefix, setWardialerPrefix] = useState("");
  const [wardialerProgress, setWardialerProgress] = useState(0);
  const [wardialerCurrent, setWardialerCurrent] = useState("");
  const [wardialerFound, setWardialerFound] = useState<string[]>([]);
  const wardialerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // X.25 Packet-Switching Network State
  type X25SessionState = 'idle' | 'pad_connected' | 'handshake_wait' | 'terminal_prompt' | 'nua_prompt' | 'connecting_nua' | 'target_connected' | 'file_access';
  const [isX25Active, setIsX25Active] = useState(false);
  const [currentNetwork, setCurrentNetwork] = useState<X25Network | null>(null);
  const [currentPAD, setCurrentPAD] = useState<X25PAD | null>(null);
  const [x25SessionState, setX25SessionState] = useState<X25SessionState>('idle');
  const [currentX25Target, setCurrentX25Target] = useState<X25Target | null>(null);
  const [x25CommandInput, setX25CommandInput] = useState<string>("");
  const [x25SessionStart, setX25SessionStart] = useState<number>(0);
  const [x25Buffer, setX25Buffer] = useState<string>("");
  const [discoveredNUAs, setDiscoveredNUAs] = useState<string[]>([]);
  const x25TimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const ctxRef = useRef<AudioContext | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null); // For operator/system voice clips
  const tone2600TimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const frequencyDataRef = useRef<Uint8Array | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const crossTalkIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hvtHangupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const interceptionBeepRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const dial911CountRef = useRef<number>(0);
  const highRiskStartTimeRef = useRef<number>(0);
  
  const [frequencyBars, setFrequencyBars] = useState<number[]>(new Array(20).fill(0));



  useEffect(() => {
    ctxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    if (ctxRef.current) {
      analyserRef.current = ctxRef.current.createAnalyser();
      analyserRef.current.fftSize = 64;
      frequencyDataRef.current = new Uint8Array(analyserRef.current.frequencyBinCount);
      
      gainNodeRef.current = ctxRef.current.createGain();
      gainNodeRef.current.gain.value = 0.1;
      gainNodeRef.current.connect(analyserRef.current);
      analyserRef.current.connect(ctxRef.current.destination);
    }
    
    return () => { 
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (wardialerIntervalRef.current) clearInterval(wardialerIntervalRef.current);
      ctxRef.current?.close(); 
    };
  }, []);
  
  useEffect(() => {
    const updateVisualization = () => {
      if (analyserRef.current && frequencyDataRef.current) {
        analyserRef.current.getByteFrequencyData(frequencyDataRef.current);
        
        if (visualMode === 'fft') {
          const bars: number[] = [];
          const dataPoints = frequencyDataRef.current.length;
          const barsCount = 20;
          const step = Math.floor(dataPoints / barsCount);
          
          for (let i = 0; i < barsCount; i++) {
            const start = i * step;
            const end = start + step;
            let sum = 0;
            for (let j = start; j < end && j < dataPoints; j++) {
              sum += frequencyDataRef.current[j];
            }
            const avg = sum / step;
            bars.push(Math.min(100, (avg / 255) * 100));
          }
          
          setFrequencyBars(bars);
        } else if (visualMode === 'xy') {
          const points: {x: number, y: number}[] = [];
          const step = 4;
          
          for (let i = 0; i < frequencyDataRef.current.length - 1; i += step) {
            const x = (frequencyDataRef.current[i] / 255) * 2 - 1;
            const y = (frequencyDataRef.current[i + 1] / 255) * 2 - 1;
            points.push({x, y});
          }
          
          setLissajousPoints(points.slice(-30));
        }
      }
      animationFrameRef.current = requestAnimationFrame(updateVisualization);
    };
    
    updateVisualization();
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [visualMode]);

  const addLog = (msg: string) => {
      setLog(prev => [...prev.slice(-12), msg]);
  };
  
  useEffect(() => {
    onApplyHack('dialBuffer', dialBuffer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dialBuffer]);

  // Check if number requires payment (red box quarter deposit)
  const requiresPayment = (number: string): boolean => {
      // Free calls - no payment required
      if (number === '911' || number === '0') return false; // Emergency/operator
      if (number.startsWith('800') || number.startsWith('888') || number.startsWith('877')) return false; // Toll-free
      if (discoveredBBS.includes(number)) return false; // Wardialed/discovered BBS
      if (number.length < 7) return false; // Short codes typically free
      
      // Everything else requires payment
      return true;
  };
  
  // God-Tier Red Box ACTS Tone Generator
  // High-fidelity Automated Coin Toll Service (ACTS) bypass simulation
  // Uses sample-accurate scheduling to prevent timing jitter
  const playRedBoxTones = (pulseCount: number, duration: number, gap: number) => {
      if (!ctxRef.current) {
          // Initialize AudioContext if not already created
          if (typeof AudioContext !== 'undefined') {
              ctxRef.current = new AudioContext();
          } else {
              console.error('[RED BOX] AudioContext not available');
              return;
          }
      }
      
      const now = ctxRef.current.currentTime;
      
      // Generate precision-scheduled dual-tone bursts
      for (let i = 0; i < pulseCount; i++) {
          // Calculate exact start and stop times (sample-accurate)
          const startTime = now + (i * (duration + gap));
          const stopTime = startTime + duration;
          
          // Dual oscillators for 1700Hz and 2200Hz (ACTS standard)
          [1700, 2200].forEach(freq => {
              const osc = ctxRef.current!.createOscillator();
              const gain = ctxRef.current!.createGain();
              
              osc.type = 'sine';
              osc.frequency.setValueAtTime(freq, startTime);
              
              // Envelope: 5ms ramp up/down to simulate analog physical relays
              gain.gain.setValueAtTime(0, startTime);
              gain.gain.linearRampToValueAtTime(0.1, startTime + 0.005);
              gain.gain.setValueAtTime(0.1, stopTime - 0.005);
              gain.gain.linearRampToValueAtTime(0, stopTime);
              
              osc.connect(gain);
              gain.connect(ctxRef.current!.destination);
              
              osc.start(startTime);
              osc.stop(stopTime);
          });
      }
  };
  
  const playRedBoxQuarter = () => {
      if (!ctxRef.current && typeof AudioContext !== 'undefined') {
          ctxRef.current = new AudioContext();
      }
      if (!ctxRef.current) return;
      
      addLog(">> [RED BOX] Depositing 25¢...");
      
      // Quarter: 5 pulses, 33ms on, 33ms gap (ACTS specification)
      playRedBoxTones(5, 0.033, 0.033);
      
      // Total duration = 5 * (33ms + 33ms) = 330ms
      setTimeout(() => {
          addLog(">> [RED BOX] Payment accepted");
          setPaymentDeposited(true);
          
          // Auto-process pending number after payment
          if (pendingDialNumber) {
              const numberToProcess = pendingDialNumber;
              setPendingDialNumber("");
              
              setTimeout(() => {
                  processDialedNumber(numberToProcess);
              }, 100);
          }
      }, 350); // 330ms + 20ms buffer
  };
  
  // Process a dialed number (used both for regular dialing and after Red Box payment)
  const processDialedNumber = (number: string) => {
      addLog(">> [PAYPHONE] Payment accepted - connecting...");
      addLog(">> Dialing: " + number);
      
      // JUKEBOX EASTER EGGS
      const jukeboxMatch = Object.entries(JUKEBOX_EGGS).find(([num]) => number.endsWith(num));
      if (jukeboxMatch) {
          const [_, egg] = jukeboxMatch;
          setLineVoltage(90);
          setConnState('ringing');
          addLog(">> RINGING... (90V)");
          setTimeout(() => {
              setLineVoltage(10);
              setConnState('connected');
              addLog(`>> JUKEBOX SIGINT: ${egg.title}`);
              playSongClip(egg.track, egg.title, egg.buff, egg.duration);
          }, 1000);
          return;
      }
      
      // HISTORICAL BRIDGES
      const bridgeMatch = Object.entries(HISTORICAL_BRIDGES).find(([num]) => number.endsWith(num));
      if (bridgeMatch) {
          const [_, bridge] = bridgeMatch;
          setLineVoltage(90);
          setConnState('ringing');
          addLog(">> RINGING... (90V)");
          setTimeout(() => {
              setLineVoltage(10);
              setConnState('party_line');
              startCrossTalk();
              addLog(`>> ${bridge.title} [${bridge.location}] CONNECTED`);
              addLog(`>> [Crosstalk]: ...VAX/VMS backdoor...`);
              addLog(`>> [Crosstalk]: ...selling blue boxes for $150...`);
              
              if (bridge.effect === 'HEAT_REDUCE_50') {
                  addLog(">> WarGames WOPR: 'SHALL WE PLAY A GAME?'");
                  addLog(">> HEAT REDUCED BY 50%");
                  onApplyHack('watchdogHeat', 0);
                  playVoiceClip('/audio/wopr.mp3');
              } else if (bridge.effect === 'HEAT_MASK_3MIN') {
                  addLog(">> LA LOOP: Signal masked for 3 minutes");
                  const buffData = { name: 'HEAT_MASK', title: 'LA Loop', expiresAt: Date.now() + 180000 };
                  onApplyHack('activeBuff', buffData);
              } else if (bridge.effect === 'SIGNAL_DIVERT_3MIN') {
                  addLog(">> 916 BRIDGE: Signal diverted");
                  playVoiceClip('/audio/916bridge.wav');
                  const buffData = { name: 'SIGNAL_DIVERT', title: 'Sacramento Bridge', expiresAt: Date.now() + 180000 };
                  onApplyHack('activeBuff', buffData);
                  onApplyHack('phreakingUnlocks', { ...(gameState.phreakingUnlocks || {}), sacramentoBridgeDialed: true });
              }
          }, 1000);
          return;
      }
      
      // EMERGENCY SERVICES
      const emergencyMatch = EMERGENCY_SERVICES[number];
      if (emergencyMatch) {
          setLineVoltage(90);
          setConnState('ringing');
          addLog(">> RINGING... (90V)");
          
          setTimeout(() => {
              setLineVoltage(10);
              setConnState('connected');
              addLog(`>> [${emergencyMatch.service.toUpperCase()}] CONNECTED`);
              addLog(">> ");
              
              if (number === '911') {
                  playVoiceClip(emergencyMatch.audio || '/audio/operator.mp3');
                  addLog(">> DISPATCHER: 'Nine-one-one, what's your emergency?'");
                  addLog(">> ");
                  addLog(">> [!!!] WARNING: Prank 911 calls are traceable [!!!]");
                  const heatIncrease = emergencyMatch.heat;
                  const newHeat = Math.min(100, (gameState.watchdogHeat || 0) + heatIncrease);
                  onApplyHack('watchdogHeat', newHeat);
                  addLog(`>> [!!!] WATCHDOG HEAT +${heatIncrease}% [!!!]`);
                  addLog(">> ");
                  addLog(">> [Hang up now to avoid ANI trace]");
                  
                  setTimeout(() => {
                      if (connState === 'connected') {
                          addLog(">> ");
                          addLog(">> [!!!] ANI TRACE COMPLETE [!!!]");
                          addLog(">> DISPATCHER: 'We have your location. Officers dispatched.'");
                          triggerNetworkError('RAID');
                      }
                  }, 8000);
              } else if (number === '0') {
                  playVoiceClip(emergencyMatch.audio || '/audio/operator.mp3');
                  addLog(">> OPERATOR: 'How may I help you?'");
                  addLog(">> ");
                  addLog(">> [INFO] Operator services are free of charge");
                  addLog(">> [INFO] For long distance, press 2600Hz to seize trunk");
                  
                  setTimeout(() => {
                      setConnState('dial_tone');
                      playTone([480, 620], 0.5);
                  }, 5000);
              }
          }, 1500);
          return;
      }
      
      // HVT DIRECTORY
      const hvtMatch = Object.entries(HVT_DIRECTORY).find(([num]) => number.endsWith(num));
      if (hvtMatch) {
          const [_, hvt] = hvtMatch;
          setLineVoltage(90);
          setConnState('ringing');
          addLog(">> RINGING... (90V)");
          setTimeout(() => {
              setLineVoltage(10);
              setConnState('connected');
              addLog(`>> [HVT: ${hvt.agency}] ${hvt.title}`);
              addLog(`>> ${hvt.action} - CONNECTION TERMINATED`);
              if (hvt.audio) playVoiceClip(hvt.audio);
              const heatIncrease = hvt.heat;
              const newHeat = Math.min(100, (gameState.watchdogHeat || 0) + heatIncrease);
              onApplyHack('watchdogHeat', newHeat);
              addLog(`>> [ALERT] WATCHDOG HEAT +${heatIncrease}%`);
          }, 1500);
          return;
      }
      
      // X.25 PACKET-SWITCHING NETWORK PADs
      const x25Match = X25_DIRECTORY[number];
      if (x25Match) {
          setLineVoltage(90);
          setConnState('ringing');
          addLog(">> RINGING... (90V)");
          setTimeout(() => {
              setLineVoltage(10);
              setConnState('connected');
              setIsX25Active(true);
              setCurrentNetwork(x25Match.network);
              setCurrentPAD(x25Match);
              setX25SessionStart(Date.now());
              setX25SessionState('pad_connected');
              
              addLog(`>> [CARRIER DETECTED]`);
              
              playModemHandshake(2400, () => {
                  addLog(">> [CONNECTION ESTABLISHED]");
                  addLog(">> ");
                  addLog(`>> ${x25Match.name.toUpperCase()}`);
                  addLog(`>> ${x25Match.network.toUpperCase()} Public Data Network`);
                  addLog(">> ");
                  
                  if (x25Match.handshake === 'double_enter') {
                      addLog(">> [Press ENTER twice for @ prompt]");
                      setX25SessionState('handshake_wait');
                  } else if (x25Match.handshake === 'terminal_identifier') {
                      addLog(">> terminal identifier?");
                      setX25SessionState('terminal_prompt');
                  } else if (x25Match.handshake === 'terminal_type') {
                      addLog(">> TERMINAL>");
                      addLog(">> ENTER TERMINAL TYPE:");
                      setX25SessionState('terminal_prompt');
                  }
                  
                  if (!discoveredNUAs.includes(number)) {
                      setDiscoveredNUAs(prev => [...prev, number]);
                      onApplyHack('phreakingUnlocks', { 
                          ...(gameState.phreakingUnlocks || {}), 
                          x25Discovered: true 
                      });
                      
                      setTimeout(() => {
                          addLog(">> ");
                          addLog(">> ═══════════════════════════════════════════════════════");
                          addLog(">> [ANALYST] First X.25 packet-switching network discovered!");
                          addLog(">> ");
                          addLog(">> [MORPHEUS] 'You've found the real backbone of the network.'");
                          addLog(">> [MORPHEUS] 'PADs connect to NUAs - Network User Addresses.'");
                          addLog(">> [MORPHEUS] 'NASA, banks, research labs... all accessible.'");
                          addLog(">> ");
                          addLog(">> [TIP] Use 'help' command at @ prompt to list NUAs");
                          addLog(">> [TIP] Connect with: c <NUA>");
                          addLog(">> [TIP] X.25 sessions freeze your watchdog heat");
                          addLog(">> ");
                          addLog(">> [REFERENCE] See Lena151 Tutorial 21: Packet Switching");
                          addLog(">> ═══════════════════════════════════════════════════════");
                          addLog(">> ");
                      }, 1000);
                  }
                  
                  setX25TimeoutRef.current = setTimeout(() => {
                      if (isX25Active) {
                          addLog(">> ");
                          addLog(">> [SESSION TIMEOUT - 15 minutes]");
                          addLog(">> [DISCONNECTED]");
                          resetX25Session();
                      }
                  }, 900000);
              });
          }, 1500);
          return;
      }
      
      // BBS DIRECTORY
      const bbsMatch = Object.entries(BBS_DIRECTORY).find(([num]) => number === num);
      if (bbsMatch) {
          const [bbsNumber, bbs] = bbsMatch;
          setLineVoltage(90);
          setConnState('ringing');
          addLog(">> RINGING... (90V)");
          setTimeout(() => {
              setLineVoltage(10);
              setConnState('connected');
              setCurrentBBS(bbs);
              setCurrentBBSNumber(bbsNumber);
              setBbsSessionState('connecting');
              
              setTimeout(() => {
                  addLog(">> ");
                  addLog(">> [CARRIER DETECTED]");
                  addLog(`>> Negotiating protocols... ${bbs.baudRate}/N/8/1`);
                  
                  // Play modem handshake sound based on BBS baud rate
                  playModemHandshake(bbs.baudRate, () => {
                      setBbsSessionState('connected');
                      addLog(">> [CONNECTION ESTABLISHED]");
                      addLog(">> ");
                      if (bbs.art) {
                          bbs.art.forEach(line => addLog(line));
                          addLog(">> ");
                      }
                      addLog(`>> Welcome to ${bbs.name}`);
                      addLog(`>> ${bbs.location} | ${bbs.sysop}`);
                      addLog(">> ");
                      addLog(bbs.motd);
                      addLog(">> ");
                      addLog(">> [Press any key to continue]");
                      setBbsSessionState('welcome');
                      
                      const heatIncrease = bbs.heat;
                      const newHeat = Math.min(100, (gameState.watchdogHeat || 0) + heatIncrease);
                      onApplyHack('watchdogHeat', newHeat);
                  });
              }, 500);
          }, 1500);
          return;
      }
      
      // Default: No match
      addLog(">> Number not recognized: " + number);
      addLog(">> [RECORDING]: 'The number you have dialed is not in service.'");
      setTimeout(() => {
          setConnState('dial_tone');
      }, 2000);
  };
  
  const playTone = (freqs: [number, number], duration: number = 0.2, type: 'sine' | 'triangle' = 'sine', tolerance: number = 5) => {
      if (!ctxRef.current || !gainNodeRef.current) return;
      const osc1 = ctxRef.current.createOscillator();
      const osc2 = ctxRef.current.createOscillator();
      
      const drift1 = (Math.random() - 0.5) * 2 * tolerance;
      const drift2 = (Math.random() - 0.5) * 2 * tolerance;
      
      osc1.type = type;
      osc2.type = type;
      osc1.frequency.value = freqs[0] + drift1;
      
      if (freqs[1] > 0) {
          osc2.frequency.value = freqs[1] + drift2;
          osc2.connect(gainNodeRef.current);
          osc2.start();
          osc2.stop(ctxRef.current.currentTime + duration);
      }

      osc1.connect(gainNodeRef.current);
      
      osc1.start();
      osc1.stop(ctxRef.current.currentTime + duration);
  };
  
  // High-pass filter for 1970s telephone effect
  const applyTelephoneFilter = (audio: HTMLAudioElement) => {
      if (!ctxRef.current) return;
      
      try {
          const source = ctxRef.current.createMediaElementSource(audio);
          const highpass = ctxRef.current.createBiquadFilter();
          highpass.type = 'highpass';
          highpass.frequency.value = 300; // Cut below 300Hz for tinny phone effect
          
          source.connect(highpass);
          highpass.connect(ctxRef.current.destination);
      } catch (e) {
          // Already connected, ignore
      }
  };
  
  // Play voice clip with telephone filter and auto-cleanup
  const playVoiceClip = (audioFile: string, onEnded?: () => void) => {
      // Stop any existing voice clips
      if (voiceAudioRef.current) {
          voiceAudioRef.current.pause();
          voiceAudioRef.current = null;
      }
      
      const audio = new Audio(audioFile);
      audio.volume = 0.4;
      voiceAudioRef.current = audio;
      
      applyTelephoneFilter(audio);
      
      audio.onended = () => {
          voiceAudioRef.current = null;
          if (onEnded) onEnded();
      };
      
      audio.play().catch(err => {
          console.error(`[AUDIO] Failed to play ${audioFile}:`, err);
      });
  };
  
  // Play modem handshake audio based on baud rate
  const playModemHandshake = (baudRate: 300 | 1200 | 2400 | 9600, onComplete: () => void) => {
      let audioFile = '/audio/modem_2400.mp3';
      if (baudRate === 300) audioFile = '/audio/modem_300..mp3';
      
      const modemAudio = new Audio(audioFile);
      modemAudio.volume = 0.35;
      
      let completed = false;
      const complete = () => {
          if (!completed) {
              completed = true;
              onComplete();
          }
      };
      
      modemAudio.play().catch(err => {
          console.log('[MODEM] Audio file not found:', err);
          complete();
      });
      
      modemAudio.onended = () => {
          complete();
      };
      
      // Fallback if audio doesn't load or fails to play
      setTimeout(() => {
          complete();
      }, baudRate === 300 ? 6000 : 3000);
  };
  
  // Display BBS welcome screen with baud rate throttling
  const displayBBSWelcome = (bbs: BBSEntry, number: string) => {
      const welcomeScreen = BBS_WELCOME_SCREENS[number];
      if (!welcomeScreen) {
          addLog(">> BBS ERROR: WELCOME SCREEN NOT FOUND");
          return;
      }
      
      // Calculate line delay based on baud rate
      const lineDelay = bbs.baudRate === 300 ? 200 : (bbs.baudRate === 1200 ? 100 : (bbs.baudRate === 2400 ? 50 : 25));
      
      // Clear log for BBS session
      setLog(["[SYSTEM] PhreakOS v2.0 Loaded...", "[SYSTEM] Connected to BBS."]);
      
      let lineIndex = 0;
      
      const typeInterval = setInterval(() => {
          if (lineIndex >= welcomeScreen.length) {
              clearInterval(typeInterval);
              addLog(">> ");
              addLog("═════════════════════════════════════════════════════════");
              addLog("  [1] FILE AREA    [2] MESSAGE BASE    [3] USER LIST");
              addLog("  [4] LOGOFF");
              addLog("═════════════════════════════════════════════════════════");
              addLog(">> Command: _");
              return;
          }
          
          addLog(welcomeScreen[lineIndex]);
          lineIndex++;
      }, lineDelay);
  };
  
  // Trigger sysop break-in challenge
  const triggerSysopChallenge = () => {
      setSysopChallengeActive(true);
      setSysopTimer(10);
      addLog(">> ");
      addLog(">> !!!! SYSOP BREAK-IN !!!!");
      addLog(">> ");
      addLog(">> SYSOP: 'I don't recognize your ANI. Who gave you the login?'");
      addLog(">> [SE CHALLENGE] Type a historical hacker name (10 seconds):");
      addLog(">> (Lex Luthor, Erik Bloodaxe, The Mentor, Phiber Optik, Acid Phreak)");
      addLog(">> ");
      
      const timerInterval = setInterval(() => {
          setSysopTimer(prev => {
              if (prev <= 1) {
                  clearInterval(timerInterval);
                  if (sysopChallengeActive) {
                      addLog(">> SYSOP: 'Time's up. Initiating remote trace.'");
                      addLog(">> [!!!] WATCHDOG HEAT +45% [!!!]");
                      const newHeat = Math.min(100, (gameState.watchdogHeat || 0) + 45);
                      onApplyHack('watchdogHeat', newHeat);
                      setSysopChallengeActive(false);
                      setBbsSessionState('disconnected');
                      setConnState('dial_tone');
                  }
                  return 0;
              }
              return prev - 1;
          });
      }, 1000);
  };
  
  // Handle sysop challenge response
  const handleSysopResponse = () => {
      const input = sysopInput.toLowerCase();
      const validNames = ['lex luthor', 'erik bloodaxe', 'the mentor', 'phiber optik', 'acid phreak'];
      
      if (validNames.some(name => input.includes(name.toLowerCase().replace(' ', '')))) {
          addLog(`>> YOU: "${sysopInput}"`);
          addLog(">> SYSOP: 'Ah yes, good friend of mine. Come on in.'");
          addLog(">> [SUCCESS] Elite access granted.");
          setSysopChallengeActive(false);
          setSysopInput("");
          if (currentBBS) {
              displayBBSWelcome(currentBBS, currentBBSNumber);
          }
      } else {
          addLog(`>> YOU: "${sysopInput}"`);
          addLog(">> SYSOP: 'Never heard of them. You're a fed, aren't you?'");
          addLog(">> [FAIL] Remote trace initiated.");
          addLog(">> [!!!] WATCHDOG HEAT +45% [!!!]");
          const newHeat = Math.min(100, (gameState.watchdogHeat || 0) + 45);
          onApplyHack('watchdogHeat', newHeat);
          setSysopChallengeActive(false);
          setSysopInput("");
          setBbsSessionState('disconnected');
          setConnState('dial_tone');
      }
  };
  
  // X.25 PACKET-SWITCHING NETWORK FUNCTIONS
  
  const resetX25Session = () => {
      setIsX25Active(false);
      setCurrentNetwork(null);
      setCurrentPAD(null);
      setX25SessionState('idle');
      setCurrentX25Target(null);
      setX25CommandInput("");
      setX25Buffer("");
      if (x25TimeoutRef.current) {
          clearTimeout(x25TimeoutRef.current);
          x25TimeoutRef.current = null;
      }
  };
  
  const handleX25Command = (input: string) => {
      if (!currentPAD || !isX25Active) return;
      
      const cmd = input.trim();
      
      if (cmd.toLowerCase() === 'disconnect' || cmd.toLowerCase() === 'disc') {
          addLog(">> ");
          addLog(">> [DISCONNECTED]");
          addLog(">> ");
          resetX25Session();
          setConnState('dial_tone');
          playTone([480, 620], 0.5);
          return;
      }
      
      if (cmd.toLowerCase() === 'help' && x25SessionState === 'nua_prompt') {
          addLog(">> ");
          addLog(">> AVAILABLE NUAs:");
          currentPAD.targets.forEach(target => {
              addLog(`>>   ${target.nua.padEnd(10)} - ${target.entity}`);
          });
          addLog(">> ");
          addLog(`>> ${currentPAD.promptChar} `);
          return;
      }
      
      if (x25SessionState === 'handshake_wait') {
          if (currentNetwork === 'telenet') {
              if (cmd === '') {
                  const enterCount = (x25Buffer.match(/\n/g) || []).length + 1;
                  setX25Buffer(prev => prev + '\n');
                  
                  if (enterCount >= 2) {
                      addLog(">> ");
                      addLog(">> @ ");
                      addLog(">> ");
                      setX25SessionState('nua_prompt');
                      setX25Buffer("");
                  }
              } else {
                  setX25Buffer("");
              }
          }
          return;
      }
      
      if (x25SessionState === 'terminal_prompt') {
          if (currentNetwork === 'tymnet') {
              if (cmd.toLowerCase() === 'a') {
                  addLog(">> a");
                  addLog(">> ");
                  addLog(">> please log in: ");
                  setX25SessionState('nua_prompt');
              } else {
                  addLog(`>> ${cmd}`);
                  addLog(">> invalid");
                  addLog(">> terminal identifier?");
              }
          } else if (currentNetwork === 'sprintnet') {
              addLog(`>> ${cmd}`);
              addLog(">> ");
              addLog(">> @ ");
              setX25SessionState('nua_prompt');
          }
          return;
      }
      
      if (x25SessionState === 'nua_prompt') {
          const nuaMatch = cmd.match(/^c\s+(.+)$/i);
          if (nuaMatch) {
              const nua = nuaMatch[1].replace(/\s+/g, '');
              connectToNUA(nua);
          } else {
              addLog(`>> ${cmd}`);
              addLog(">> INVALID COMMAND");
              addLog(`>> ${currentPAD.promptChar} `);
          }
          return;
      }
      
      if (x25SessionState === 'target_connected') {
          addLog(`>> ${cmd}`);
          addLog(">> ACCESS DENIED - Authentication required");
          addLog(">> ");
          return;
      }
  };
  
  const connectToNUA = (nua: string) => {
      if (!currentPAD) return;
      
      const target = currentPAD.targets.find(t => t.nua.toLowerCase() === nua.toLowerCase());
      
      if (!target) {
          addLog(`>> c ${nua}`);
          addLog(">> ");
          addLog(">> NETWORK ERROR: NUA NOT REACHABLE");
          addLog(">> ");
          addLog(`>> ${currentPAD.promptChar} `);
          return;
      }
      
      addLog(`>> c ${nua}`);
      addLog(">> ");
      addLog(">> CONNECTING...");
      setX25SessionState('connecting_nua');
      
      setTimeout(() => {
          addLog(">> CALL CONNECTED");
          addLog(">> ");
          
          displayPacketChunked(target.welcomeMsg, () => {
              setCurrentX25Target(target);
              setX25SessionState('target_connected');
              
              const heatIncrease = target.heat;
              const currentHeat = gameState.watchdogHeat || 0;
              
              if (!gameState.x25HeatFrozen) {
                  addLog(">> ");
                  addLog(`>> [WATCHDOG HEAT FROZEN at ${currentHeat}%]`);
                  addLog(">> [X.25 session masks your location]");
                  onApplyHack('x25HeatFrozen', true);
                  onApplyHack('x25FrozenHeatLevel', currentHeat);
              }
              
              if (target.achievement) {
                  onApplyHack('achievements', [...(gameState.achievements || []), target.achievement]);
              }
          });
      }, 1500);
  };
  
  const displayPacketChunked = (lines: string[], onComplete: () => void) => {
      const CHUNK_SIZE = 128;
      const CHUNK_DELAY = 200;
      
      const fullText = lines.join('\n');
      const chunks: string[] = [];
      
      for (let i = 0; i < fullText.length; i += CHUNK_SIZE) {
          chunks.push(fullText.substring(i, i + CHUNK_SIZE));
      }
      
      let chunkIndex = 0;
      
      const sendChunk = () => {
          if (chunkIndex >= chunks.length) {
              onComplete();
              return;
          }
          
          playTone([2400, 0], 0.05);
          
          const chunk = chunks[chunkIndex];
          const chunkLines = chunk.split('\n');
          
          chunkLines.forEach(line => {
              if (line) addLog(`>> ${line}`);
          });
          
          chunkIndex++;
          setTimeout(sendChunk, CHUNK_DELAY);
      };
      
      sendChunk();
  };
  
  // WARDIALER - Auto-scan phone numbers to discover BBS boards
  const startWardialer = (areaCode: string) => {
      if (areaCode.length !== 3) {
          addLog(">> ERROR: Enter 3-digit area code (e.g., 516, 212, 415)");
          return;
      }
      
      // Find all BBS numbers in this area code
      const matchingBBSNumbers = Object.keys(BBS_DIRECTORY).filter(num => 
          num.startsWith(areaCode) && BBS_DIRECTORY[num].discoverable
      );
      
      // Find X.25 wardialer targets in this area code
      const matchingX25Prefixes = Object.keys(X25_WARDIALER_TARGETS).filter(prefix => 
          prefix.startsWith(areaCode)
      );
      
      if (matchingBBSNumbers.length === 0 && matchingX25Prefixes.length === 0) {
          addLog(">> ");
          addLog(`>> WARDIALER: No discoverable systems in area code ${areaCode}`);
          addLog(">> Try: 516, 914, 415, 201, 212, 213, 218, 713, 305, 312, 301, 408, 617, 214, 303, 206, 404, 503, 602, 510, 916, 818");
          addLog(">> ");
          return;
      }
      
      const matchingNumbers = [...matchingBBSNumbers, ...matchingX25Prefixes];
      
      setWardialerActive(true);
      setWardialerPrefix(areaCode);
      setWardialerProgress(0);
      setWardialerFound([]);
      addLog(">> ");
      addLog(">> WARDIALER ACTIVATED");
      addLog(`>> Scanning area code: ${areaCode}`);
      addLog(`>> Estimated systems: ${matchingNumbers.length}`);
      addLog(">> [WARN] High-speed scanning will increase heat");
      addLog(">> ");
      
      let scanned = 0;
      const totalNumbers = 10000; // Scan through exchanges
      const scanSpeed = 50; // ms per number
      
      // Pre-shuffle matching numbers with random filler for realistic discovery
      const scanQueue = [...matchingNumbers];
      const scansPerBBS = Math.floor(totalNumbers / matchingNumbers.length);
      
      wardialerIntervalRef.current = setInterval(() => {
          scanned += 1;
          
          // Generate sequential exchange-suffix for visual effect
          const exchange = String(Math.floor(scanned / 10000)).padStart(3, '0');
          const suffix = String(scanned % 10000).padStart(4, '0');
          const testNumber = areaCode + exchange + suffix;
          setWardialerCurrent(testNumber);
          setWardialerProgress(Math.floor((scanned / totalNumbers) * 100));
          
          playTone(DTMF_FREQS[suffix[3]], 0.05);
          
          // Check for X.25 prefix matches (e.g., 213620XXXX should match prefix "213620")
          const x25PrefixMatch = matchingX25Prefixes.find(prefix => testNumber.startsWith(prefix));
          if (x25PrefixMatch && scanQueue.includes(x25PrefixMatch)) {
              const x25Target = X25_WARDIALER_TARGETS[x25PrefixMatch];
              const hitChance = Math.random();
              
              if (hitChance < x25Target.hitRate) {
                  scanQueue.splice(scanQueue.indexOf(x25PrefixMatch), 1);
                  addLog(`>> [HIT] ${testNumber} - ${x25Target.type.toUpperCase()} CARRIER DETECTED`);
                  addLog(`>>       ${x25Target.entity}`);
                  addLog(`>>       Response: "${x25Target.response.substring(0, 40)}..."`);
                  setWardialerFound(prev => [...prev, testNumber]);
                  
                  if (x25Target.achievement) {
                      onApplyHack('achievements', [...(gameState.achievements || []), x25Target.achievement]);
                  }
              }
          }
          
          // Check if we should "discover" a BBS at this scan iteration
          // Distribute discoveries throughout the scan evenly
          const shouldDiscover = scanQueue.length > 0 && (scanned % scansPerBBS === 0 || Math.random() < 0.001);
          if (shouldDiscover) {
              const foundNumber = scanQueue.shift()!;
              
              // Check if it's a BBS
              if (BBS_DIRECTORY[foundNumber]) {
                  const bbsEntry = BBS_DIRECTORY[foundNumber];
                  addLog(`>> [HIT] ${foundNumber} - CARRIER DETECTED`);
                  addLog(`>>       ${bbsEntry.name} (${bbsEntry.baudRate} baud)`);
                  addLog(`>>       ${bbsEntry.location} | ${bbsEntry.sysop}`);
                  setWardialerFound(prev => [...prev, foundNumber]);
                  
                  if (!discoveredBBS.includes(foundNumber)) {
                      setDiscoveredBBS(prev => [...prev, foundNumber]);
                  }
              }
          }
          
          // Heat increase every 500 scans
          if (scanned % 500 === 0) {
              const heatIncrease = 10;
              const newHeat = Math.min(100, (gameState.watchdogHeat || 0) + heatIncrease);
              onApplyHack('watchdogHeat', newHeat);
              addLog(`>> [${scanned}/${totalNumbers}] +${heatIncrease}% HEAT`);
          }
          
          // Complete when all numbers scanned OR all targets found
          const allFound = scanQueue.length === 0;
          if (scanned >= totalNumbers || allFound) {
              if (wardialerIntervalRef.current) clearInterval(wardialerIntervalRef.current);
              setWardialerActive(false);
              addLog(">> ");
              addLog(">> WARDIALER COMPLETE");
              addLog(`>> Total scanned: ${scanned.toLocaleString()}`);
              addLog(`>> Systems found: ${wardialerFound.length}/${matchingNumbers.length}`);
              if (wardialerFound.length > 0) {
                  addLog(">> ");
                  addLog(">> DISCOVERED SYSTEMS:");
                  wardialerFound.forEach(num => {
                      if (BBS_DIRECTORY[num]) {
                          addLog(`>>   ${num} - BBS: ${BBS_DIRECTORY[num].name}`);
                      } else {
                          const prefix = Object.keys(X25_WARDIALER_TARGETS).find(p => num.startsWith(p));
                          if (prefix) {
                              const x25 = X25_WARDIALER_TARGETS[prefix];
                              addLog(`>>   ${num} - ${x25.type.toUpperCase()}: ${x25.entity}`);
                          }
                      }
                  });
              }
              addLog(">> ");
          }
      }, scanSpeed);
  };
  
  const stopWardialer = () => {
      if (wardialerIntervalRef.current) {
          clearInterval(wardialerIntervalRef.current);
          wardialerIntervalRef.current = null;
      }
      setWardialerActive(false);
      addLog(">> WARDIALER STOPPED");
  };
  
  // Trigger network error audio with state changes
  const triggerNetworkError = (errorType: string) => {
      switch(errorType) {
          case 'CONGESTION':
              playVoiceClip('/audio/weresorryallcircuits.mp3', () => {
                  setConnState('dial_tone');
              });
              addLog(">> EXCHANGE CONGESTION: TRUNK_BUSY");
              break;
              
          case 'RAID':
              // FBI RAID - Mute everything, screen shake, force close
              if (audioRef.current) {
                  audioRef.current.pause();
                  audioRef.current = null;
              }
              stopCrossTalk();
              playVoiceClip('/audio/fbiopenup.mp3', () => {
                  onApplyHack('agentInterdictionActive', true);
                  onApplyHack('phreakingActive', false);
              });
              addLog(">> [!!!] FBI RAID DETECTED [!!!]");
              addLog(">> DISCONNECTING IMMEDIATELY...");
              // Screen shake
              document.body.classList.add('shake');
              setTimeout(() => document.body.classList.remove('shake'), 500);
              break;
              
          case 'INVALID_DIAL':
              playVoiceClip('/audio/busysound.mp3', () => {
                  setConnState('dial_tone');
              });
              addLog(">> [ERR] LINE_BUSY_NO_ROUTE");
              setDialBuffer("");
              break;
              
          case 'SUSPICION':
              playVoiceClip('/audio/semiangryoperator.wav');
              addLog(">> [WARN] OPERATOR_SUSPICION_HIGH");
              const newHeat = Math.min(100, (gameState.watchdogHeat || 0) + 15);
              onApplyHack('watchdogHeat', newHeat);
              break;
              
          case 'ENCRYPTED':
              playVoiceClip('/audio/norad_handshake.mp3');
              addLog(">> [WARN] ENCRYPTED_TANDEM_DETECTED");
              addLog(">> Military-grade encryption active. Connection terminated.");
              setTimeout(() => setConnState('dial_tone'), 3000);
              break;
              
          case 'GHOST':
              playVoiceClip('/audio/redphone_static.mp3');
              addLog(">> [ANOMALY] TEMPORAL ECHO DETECTED");
              addLog(">> Line disconnected since 1955...");
              break;
              
          case 'INTERCEPT':
              playVoiceClip('/audio/nsa_intercept.mp3');
              addLog(">> [!!!] SIGNAL INTERCEPTED [!!!]");
              addLog(">> NSA Fort Meade monitoring active");
              // Start interception beep every 5 seconds
              if (interceptionBeepRef.current) clearInterval(interceptionBeepRef.current);
              interceptionBeepRef.current = setInterval(() => {
                  playTone([2600, 0], 0.1); // Digital beep
              }, 5000);
              // Screen shake
              document.body.classList.add('shake');
              setTimeout(() => document.body.classList.remove('shake'), 300);
              // Triple heat accumulation speed
              const nsaHeatIncrease = (gameState.watchdogHeat || 0) + 30;
              onApplyHack('watchdogHeat', Math.min(100, nsaHeatIncrease));
              break;
              
          case 'INSTANT_RAID':
              // Secret Service - immediate capture
              triggerNetworkError('RAID');
              break;
      }
  };
  
  // Stop all voice/system audio on hang-up
  const cleanupAudio = () => {
      if (voiceAudioRef.current) {
          voiceAudioRef.current.pause();
          voiceAudioRef.current = null;
      }
      if (interceptionBeepRef.current) {
          clearInterval(interceptionBeepRef.current);
          interceptionBeepRef.current = null;
      }
      if (hvtHangupTimerRef.current) {
          clearTimeout(hvtHangupTimerRef.current);
          hvtHangupTimerRef.current = null;
      }
  };
  
  // Check if dialed number uses high-risk Washington DC area codes
  const isHighRiskAreaCode = (dialBuffer: string): boolean => {
      const areaCode = dialBuffer.substring(0, 3);
      return ['202', '301', '703'].includes(areaCode);
  };
  
  // Apply heat with area code multiplier if in high-risk zone
  const applyHeatIncrease = (baseHeat: number): number => {
      const multiplier = highRiskStartTimeRef.current > 0 ? 2 : 1;
      return baseHeat * multiplier;
  };
  
  const startCrossTalk = () => {
      if (crossTalkIntervalRef.current) return;
      
      crossTalkIntervalRef.current = setInterval(() => {
          if (!ctxRef.current || !gainNodeRef.current) return;
          
          if (Math.random() > 0.6) {
              const crossTalkGain = ctxRef.current.createGain();
              crossTalkGain.gain.value = 0.02;
              crossTalkGain.connect(gainNodeRef.current);
              
              const noise = ctxRef.current.createBufferSource();
              const bufferSize = ctxRef.current.sampleRate * 0.1;
              const buffer = ctxRef.current.createBuffer(1, bufferSize, ctxRef.current.sampleRate);
              const data = buffer.getChannelData(0);
              for (let i = 0; i < bufferSize; i++) {
                  data[i] = Math.random() * 2 - 1;
              }
              noise.buffer = buffer;
              noise.connect(crossTalkGain);
              noise.start();
              noise.stop(ctxRef.current.currentTime + 0.1);
          }
          
          if (Math.random() > 0.8) {
              const freq = [300, 600, 900, 1200, 1800][Math.floor(Math.random() * 5)];
              playTone([freq, 0], 0.05, 'sine', 10);
          }
      }, 800);
  };
  
  const stopCrossTalk = () => {
      if (crossTalkIntervalRef.current) {
          clearInterval(crossTalkIntervalRef.current);
          crossTalkIntervalRef.current = null;
      }
  };

  const playSongClip = (track: string, title: string, buff: string, duration: number) => {
      if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current = null;
      }

      console.log('[JUKEBOX] Attempting to play:', track);
      const audio = new Audio(track);
      audio.volume = 0.3;
      audioRef.current = audio;
      
      setIsPlayingSong(true);
      addLog(`>> SIGINT DETECTED: Playing ${title}`);
      
      console.log('[JUKEBOX] Audio element created, calling play()...');
      audio.play().then(() => {
          console.log('[JUKEBOX] Playback started successfully!');
          addLog(`>> BUFF ACTIVATED: ${buff}`);
          
          if (duration > 0) {
              const expiresAt = Date.now() + (duration * 1000);
              const buffData = { name: buff, title, expiresAt };
              setActiveBuff(buffData);
              onApplyHack('activeBuff', buffData);
              
              setTimeout(() => {
                  setActiveBuff(null);
                  onApplyHack('activeBuff', undefined);
                  addLog(`>> BUFF EXPIRED: ${buff}`);
              }, duration * 1000);
          } else {
              // Instant buff (HEAT_RESET)
              const buffData = { name: buff, title, expiresAt: Date.now() + 5000 };
              setActiveBuff(buffData);
              onApplyHack('activeBuff', buffData);
              
              // Apply instant buff effects
              if (buff === 'HEAT_RESET') {
                  onApplyHack('compliance', 0);
                  onApplyHack('agentInterdictionActive', false);
                  addLog(`>> HEAT RESET: Compliance zeroed.`);
              }
              
              setTimeout(() => {
                  setActiveBuff(null);
                  onApplyHack('activeBuff', undefined);
              }, 5000);
          }
      }).catch(err => {
          addLog(`>> ERROR: Audio file not found (${track})`);
          console.error('Audio playback failed:', err);
      });

      audio.onended = () => {
          setIsPlayingSong(false);
          addLog(`>> Song ended. ${buff} still active.`);
      };
  };

  // --- ACTIONS ---

  const handleHookSwitch = () => {
      if (connState === 'idle') {
          setConnState('dial_tone');
          setLineVoltage(10);
          setBbsSessionState('idle');
          addLog(">> Off-Hook. Line Voltage: 10V (Active)");
          playTone([350, 440], 1.5); 
      } else {
          stopCrossTalk();
          cleanupAudio();
          
          // Hang up BBS if connected
          if (currentBBS && bbsSessionState !== 'idle' && bbsSessionState !== 'disconnected') {
              addLog(">> [CARRIER LOST] - Line disconnected");
              setBbsSessionState('disconnected');
              setCurrentBBS(null);
              setCurrentBBSNumber("");
          }
          
          // Disconnect X.25 session if active
          if (isX25Active) {
              addLog(">> [X.25 DISCONNECTED]");
              if (gameState.x25HeatFrozen) {
                  const frozenHeat = gameState.x25FrozenHeatLevel || 0;
                  addLog(`>> [WATCHDOG HEAT RESTORED to ${frozenHeat}%]`);
                  onApplyHack('x25HeatFrozen', false);
              }
              resetX25Session();
          }
          
          setConnState('idle');
          setDialBuffer("");
          setCoinBalance(0);
          setLineVoltage(48);
          highRiskStartTimeRef.current = 0;
          dial911CountRef.current = 0;
          addLog(">> On-Hook. Line Voltage: 48V (Idle)");
      }
  };

  const handleKeypad = (key: string) => {
      if (connState === 'idle') return;

      // BBS WELCOME SCREEN - Transition to menu on any key press (must be first)
      if (bbsSessionState === 'welcome' && currentBBS) {
          setBbsSessionState('menu');
          addLog(">> ");
          addLog("═════════════════════════════════════════════════════════");
          addLog("  [1] FILE AREA    [2] MESSAGE BASE    [3] USER LIST");
          addLog("  [4] LOGOFF");
          addLog("═════════════════════════════════════════════════════════");
          addLog(">> Command: _");
          return;
      }

      // RED BOX - Quarter deposit (Q key) when in dial_tone state
      if (key.toUpperCase() === 'Q' && connState === 'dial_tone' && bbsSessionState === 'idle') {
          playRedBoxQuarter();
          return;
      }

      // Logic based on active box
      if (activeBox === 'blue') {
          if (connState !== 'trunk_seized' && key !== '2600') {
              // Standard MF tones only work after trunk seizure for routing
              // But user might be dialing normally first?
              // For simulation simplicity: Blue Box requires 2600 first
          }
          
          if (key === '2600') {
              playTone([2600, 0], 1.0);
              setConnState('trunk_seized');
              setDialBuffer("");
              setMfSequenceBuffer("");
              addLog(">> 2600Hz Chirp sent. Trunk Seized.");
              addLog(">> Waiting for KP + Routing + ST...");
              
              // Start 2600Hz hold timer for Cap'n Crunch achievement
              if (tone2600TimerRef.current) clearInterval(tone2600TimerRef.current);
              setTone2600HoldTime(0);
              tone2600TimerRef.current = setInterval(() => {
                  setTone2600HoldTime(prev => {
                      const newTime = prev + 0.1;
                      if (newTime >= 7.0 && newTime < 7.1) {
                          addLog(">> CAP'N CRUNCH UNLOCK: Perfect 7-second tone!");
                          onApplyHack('heatReductionMultiplier', 0.8);
                          onApplyHack('phreakingUnlocks', { capnCrunchUnlocked: true, zeroDay2112: false, matrixHardlineUsed: false });
                          if (tone2600TimerRef.current) clearInterval(tone2600TimerRef.current);
                      }
                      return newTime;
                  });
              }, 100);
              return;
          }

          if (connState === 'trunk_seized') {
              const mf = MF_FREQS[key];
              if (mf) {
                  playTone(mf, 0.15);
                  // Stop 2600Hz hold timer on any key
                  if (tone2600TimerRef.current) {
                      clearInterval(tone2600TimerRef.current);
                      tone2600TimerRef.current = null;
                  }
                  
                  if (key === 'KP') {
                      setDialBuffer("");
                      setMfSequenceBuffer("KP");
                      addLog(">> Key Pulse (KP). Routing Logic Reset.");
                  } else if (key === 'ST') {
                      const fullSeq = mfSequenceBuffer + dialBuffer + "ST";
                      addLog(`>> Start (ST). Routing to: ${dialBuffer}`);
                      
                      // GOD NUMBER: Wozniak Vatican (KP+011+39+06+6982+ST)
                      if (dialBuffer === '01139066982') {
                          setConnState('connected');
                          addLog(">> VATICAN OPERATOR: 'Pronto?'");
                          addLog(">> [THE WOZ]: 'Hello, this is Henry Kissinger calling...'");
                          addLog(">> GOD NUMBER UNLOCKED: HEAT ZEROED");
                          onApplyHack('watchdogHeat', 0);
                          onApplyHack('compliance', 0);
                          
                          // Play Wozniak Vatican audio clip
                          const vaticanAudio = new Audio('/audio/vatican.mp3');
                          vaticanAudio.volume = 0.3;
                          vaticanAudio.play().catch(err => {
                              console.log('[VATICAN] Audio file not found:', err);
                          });
                      }
                      // GOD NUMBER: Project 2112 Loop-Around (KP+2112+ST)
                      else if (dialBuffer === '2112') {
                          // REQUIREMENT: Only accessible when watchdogHeat is exactly 0
                          if ((gameState.watchdogHeat || 0) === 0) {
                              setConnState('connected');
                              addLog(">> LOOP-AROUND: 2112 BRIDGE CONNECTED");
                              addLog(">> [Overfien]: '...yeah that Level 40 exploit is wild.'");
                              addLog(">> [Vulgar]: 'Did you see the offset? 0xDEADBEEF+0x1337'");
                              addLog(">> ZERO-DAY INJECTED: Check Live_Monitor.sys notes");
                              onApplyHack('phreakingUnlocks', { capnCrunchUnlocked: false, zeroDay2112: true, matrixHardlineUsed: false });
                              
                              // Play Project 2112 Loop-Around audio clip
                              const loopAudio = new Audio('/audio/2112.mp3');
                              loopAudio.volume = 0.3;
                              loopAudio.play().catch(err => {
                                  console.log('[2112] Audio file not found:', err);
                              });
                          } else {
                              addLog(">> ACCESS DENIED: HEAT SIGNATURE DETECTED");
                              addLog(">> PROJECT 2112 REQUIRES 0% HEAT");
                              setConnState('dial_tone');
                          }
                      }
                      // GOD NUMBER: Matrix Hardline Escape (KP+313+ST)
                      else if (dialBuffer === '313') {
                          setConnState('connected');
                          addLog(">> HARDLINE ESTABLISHED: DETROIT JUNCTION");
                          addLog(">> TRACE DETECTED... CUT THE LINE NOW!");
                          addLog(">> INSTANT ESCAPE: Agent Interdiction Disabled");
                          onApplyHack('agentInterdictionActive', false);
                          onApplyHack('watchdogHeat', 0);
                          onApplyHack('phreakingUnlocks', { capnCrunchUnlocked: false, zeroDay2112: false, matrixHardlineUsed: true });
                          
                          // Play Matrix Hardline audio clip
                          const hardlineAudio = new Audio('/audio/hardline.mp3');
                          hardlineAudio.volume = 0.35;
                          hardlineAudio.play().catch(err => {
                              console.log('[HARDLINE] Audio file not found:', err);
                          });
                      }
                      // INWARD OPERATOR (061) - Barrier Bypass (KP+061+[LevelID]+ST)
                      else if (dialBuffer.startsWith('061')) {
                          const levelID = dialBuffer.substring(3);
                          const currentLevelID = String(gameState.level).padStart(2, '0');
                          if (levelID === currentLevelID || levelID === String(gameState.level)) {
                              setConnState('connected');
                              addLog(">> INWARD OPERATOR: ROUTING OVERRIDE");
                              addLog(`>> LEVEL ${gameState.level} BARRIERS: DISABLED`);
                              addLog(">> PHYSICAL BYPASS ACTIVATED");
                              // Disable all firewalls/barriers in current level
                              onApplyHack('doorLocked', false);
                              onApplyHack('mutexLocked', false);
                              // Remove firewall hazards temporarily
                              const filteredHazards = gameState.hazards.filter((h: any) => h.type !== 'firewall');
                              onApplyHack('hazards', filteredHazards);
                          } else {
                              addLog(`>> INWARD OPERATOR: WRONG LEVEL ID`);
                              addLog(`>> EXPECTED: ${currentLevelID}, GOT: ${levelID}`);
                              setConnState('dial_tone');
                          }
                      }
                      // Standard: Long Distance Success
                      else if (dialBuffer === '5550199') {
                          setChallenges(p => ({...p, longDistance: true}));
                          setConnState('connected');
                          addLog(">> TOLL BYPASS SUCCESSFUL. CONNECTED TO LONDON MAIN.");
                      } else {
                          addLog(">> Routing failed. Invalid Number.");
                          setConnState('dial_tone');
                      }
                      setDialBuffer("");
                      setMfSequenceBuffer("");
                  } else {
                      setDialBuffer(prev => prev + key);
                      setMfSequenceBuffer(prev => prev + key);
                  }
              }
          }
      } 
      
      // BBS MENU NAVIGATION - Handle 1-4 commands when in BBS session
      if (bbsSessionState === 'menu' && currentBBS && ['1', '2', '3', '4'].includes(key)) {
          const cmdNum = parseInt(key);
          setBbsMenuSelection(cmdNum);
          
          if (cmdNum === 1) {
              setBbsSessionState('file_area');
              setSelectedFileSection(-1);
              addLog(">> ");
              addLog(">> FILE AREA - SECTIONS");
              addLog("═════════════════════════════════════════════════════════");
              const accessibleSections = currentBBS.fileSections.filter(section => {
                  if (!section.requirement) return true;
                  return (gameState.achievements || []).includes(section.requirement);
              });
              accessibleSections.forEach((section, idx) => {
                  const originalIdx = currentBBS.fileSections.indexOf(section);
                  addLog(`  [${originalIdx + 1}] ${section.name}`);
                  addLog(`      ${section.description}`);
                  addLog(`      Files: ${section.files.length}`);
              });
              addLog("═════════════════════════════════════════════════════════");
              addLog(">> Enter section number to browse, or [M]enu to return");
              addLog(">> Command: _");
          } else if (cmdNum === 2) {
              setBbsSessionState('message_base');
              setSelectedMessageBoard(-1);
              setSelectedMessage(-1);
              addLog(">> ");
              addLog(">> MESSAGE BASE - BOARDS");
              addLog("═════════════════════════════════════════════════════════");
              currentBBS.messageBoards.forEach((board, idx) => {
                  addLog(`  [${idx + 1}] ${board.name} ${board.access === 'elite' ? '[ELITE]' : board.access === 'sysop' ? '[SYSOP]' : ''}`);
                  addLog(`      ${board.description}`);
                  addLog(`      Messages: ${board.messages.length}`);
              });
              addLog("═════════════════════════════════════════════════════════");
              addLog(">> Enter board number to read, or [M]enu to return");
              addLog(">> Command: _");
          } else if (cmdNum === 3) {
              setBbsSessionState('user_list');
              addLog(">> ");
              addLog(">> USER LIST");
              addLog("═════════════════════════════════════════════════════════");
              currentBBS.users.forEach((user) => {
                  const statusStr = user.status === 'online' ? '[ONLINE]' : '[-----]';
                  addLog(`  ${statusStr} ${user.handle.padEnd(20)} ${user.location}`);
                  addLog(`           Calls: ${user.calls}  Last: ${user.lastCall}`);
              });
              addLog("═════════════════════════════════════════════════════════");
              addLog(">> Press [M] to return to menu");
              addLog(">> Command: _");
          } else if (cmdNum === 4) {
              addLog(">> ");
              addLog(">> LOGGING OFF...");
              addLog(">> Thank you for calling " + currentBBS.name);
              addLog(">> [CARRIER LOST]");
              setBbsSessionState('disconnected');
              setCurrentBBS(null);
              setCurrentBBSNumber("");
              setConnState('dial_tone');
              setDialBuffer("");
          }
          return;
      }
      
      // BBS FILE SECTION SELECTION - Handle numeric selection in file area
      if (bbsSessionState === 'file_area' && currentBBS && key.match(/^\d$/)) {
          const sectionIdx = parseInt(key) - 1;
          if (sectionIdx >= 0 && sectionIdx < currentBBS.fileSections.length) {
              const section = currentBBS.fileSections[sectionIdx];
              
              // Check if section has requirement
              if (section.requirement && !(gameState.achievements || []).includes(section.requirement)) {
                  addLog(">> ");
                  addLog(">> [ACCESS DENIED]");
                  addLog(">> This section requires special access privileges.");
                  addLog(">> ");
                  return;
              }
              
              setSelectedFileSection(sectionIdx);
              setBbsSessionState('file_section');
              addLog(">> ");
              addLog(`>> ${section.name.toUpperCase()}`);
              addLog("═════════════════════════════════════════════════════════");
              section.files.forEach((file, idx) => {
                  const action = file.contentPath ? '[R]ead' : '[D]ownload';
                  addLog(`  [${idx + 1}] ${file.name.padEnd(25)} ${file.size.padStart(8)} ${action}`);
                  addLog(`      Uploaded: ${file.date}  By: ${file.uploader}`);
                  addLog(`      ${file.desc}`);
                  addLog("");
              });
              addLog("═════════════════════════════════════════════════════════");
              addLog(">> Enter file number, or [B]ack to sections");
              addLog(">> Command: _");
          }
          return;
      }
      
      // BBS FILE READ/DOWNLOAD - Handle numeric selection in file section
      if (bbsSessionState === 'file_section' && currentBBS && selectedFileSection >= 0 && key.match(/^\d$/)) {
          const section = currentBBS.fileSections[selectedFileSection];
          const fileIdx = parseInt(key) - 1;
          if (fileIdx >= 0 && fileIdx < section.files.length) {
              const file = section.files[fileIdx];
              
              // If file has content path, READ it instead of downloading
              if (file.contentPath) {
                  setBbsSessionState('reading');
                  addLog(">> ");
                  addLog(`>> READING: ${file.name}`);
                  addLog(">> ");
                  
                  // Fetch file content from /docs directory
                  fetch(`/docs/${file.contentPath}`)
                      .then(response => response.text())
                      .then(content => {
                          // Strip email addresses (pattern: word@domain.ext)
                          const cleanedContent = content.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, '[email removed]');
                          
                          // Store content for paginated reading (max 500 lines)
                          const lines = cleanedContent.split('\n').slice(0, 500).map(line => line.substring(0, 120));
                          setFileReadingContent(lines);
                          setFileReadingPage(0);
                          setBbsSessionState('file_reading_paged');
                          
                          // Display first page
                          const firstPage = lines.slice(0, fileReadingPageSize);
                          firstPage.forEach(line => addLog(line));
                          
                          addLog(">> ");
                          if (lines.length > fileReadingPageSize) {
                              addLog(`>> [Page 1/${Math.ceil(lines.length / fileReadingPageSize)}] Press [SPACE] for more, [Q] to quit`);
                          } else {
                              addLog(">> [END OF FILE] Press [Q] to return...");
                          }
                      })
                      .catch(err => {
                          addLog(">> [ERROR] File not found on server");
                          addLog(`>> ${err.message}`);
                          addLog(">> Press any key to return to file list...");
                          setBbsSessionState('file_read_complete');
                      });
              } else {
                  // DOWNLOAD simulation for binary/warez files
                  setDownloadingFile(file.name);
                  setBbsSessionState('downloading');
                  addLog(">> ");
                  addLog(`>> DOWNLOADING: ${file.name}`);
                  addLog(">> Size: " + file.size);
                  addLog(">> Protocol: XMODEM-1K");
                  addLog(">> ");
                  
                  let progress = 0;
                  const downloadInterval = setInterval(() => {
                      progress += 10;
                      setDownloadProgress(progress);
                      
                      if (progress >= 100) {
                          clearInterval(downloadInterval);
                          addLog(`>> TRANSFER COMPLETE: ${file.name}`);
                          addLog(">> [SUCCESS] File saved to /downloads/");
                          
                          const heatIncrease = 5;
                          const newHeat = Math.min(100, (gameState.watchdogHeat || 0) + heatIncrease);
                          onApplyHack('watchdogHeat', newHeat);
                          addLog(`>> [!!!] WATCHDOG HEAT +${heatIncrease}% [!!!]`);
                          
                          // FACTION REPUTATION TRACKING
                          if (currentBBS.faction) {
                              const currentLODRep = gameState.lodReputation || 0;
                              const currentMODRep = gameState.modReputation || 0;
                              
                              if (currentBBS.faction === 'LOD') {
                                  const newLODRep = Math.min(100, currentLODRep + 10);
                                  const newMODRep = Math.max(-100, currentMODRep - 5);
                                  onApplyHack('lodReputation', newLODRep);
                                  onApplyHack('modReputation', newMODRep);
                                  addLog(`>> [FACTION] LOD +10 reputation (${newLODRep}/100)`);
                                  if (newMODRep < currentMODRep) {
                                      addLog(`>> [FACTION] MOD -5 reputation (${newMODRep}/100)`);
                                  }
                                  
                                  // SECRET FILE DROP TRACKING
                                  const lodDownloads = (gameState.lodDownloadCount || 0) + 1;
                                  onApplyHack('lodDownloadCount', lodDownloads);
                                  
                                  if (lodDownloads === 5 && !(gameState.achievements || []).includes('LOD_SECRET_STASH')) {
                                      setTimeout(() => {
                                          addLog(">> ");
                                          addLog(">> ══════════════════════════════════════════════════════");
                                          addLog(">> [!!!] SYSTEM MESSAGE FROM LEX LUTHOR [!!!]");
                                          addLog(">> ══════════════════════════════════════════════════════");
                                          addLog(">> ");
                                          addLog(">> 'You've proven yourself loyal to the Legion of Doom.'");
                                          addLog(">> 'Five downloads shows dedication to our cause.'");
                                          addLog(">> 'Access granted to LOD SECRET STASH.'");
                                          addLog(">> ");
                                          addLog(">> Hidden file sections now visible on all LOD boards:");
                                          addLog(">> • The Underground (201-957-1976)");
                                          addLog(">> • Pacific Alliance (818-280-5710)");
                                          addLog(">> • IOCOM (512-448-8950)");
                                          addLog(">> ");
                                          addLog(">> ══════════════════════════════════════════════════════");
                                          addLog(">> ");
                                          onApplyHack('achievements', [...(gameState.achievements || []), 'LOD_SECRET_STASH']);
                                      }, 1000);
                                  }
                              } else if (currentBBS.faction === 'MOD') {
                                  const newMODRep = Math.min(100, currentMODRep + 10);
                                  const newLODRep = Math.max(-100, currentLODRep - 5);
                                  onApplyHack('modReputation', newMODRep);
                                  onApplyHack('lodReputation', newLODRep);
                                  addLog(`>> [FACTION] MOD +10 reputation (${newMODRep}/100)`);
                                  if (newLODRep < currentLODRep) {
                                      addLog(`>> [FACTION] LOD -5 reputation (${newLODRep}/100)`);
                                  }
                              }
                          }
                          
                          if (currentBBS.reward) {
                              setTimeout(() => {
                                  addLog(`>> [REWARD] ${currentBBS.reward} UNLOCKED`);
                                  
                                  if (currentBBS.reward === 'MANUAL_OF_PHREAKING') {
                                      onApplyHack('phreakingUnlocks', { 
                                          ...(gameState.phreakingUnlocks || {}), 
                                          manualOfPhreaking: true 
                                      });
                                      addLog(">> +20% Blue Box effectiveness");
                                  } else if (currentBBS.reward === 'BLUE_BOX_SCHEMATIC') {
                                      onApplyHack('phreakingUnlocks', { 
                                          ...(gameState.phreakingUnlocks || {}), 
                                          blueBoxSchematic: true 
                                      });
                                      addLog(">> Blue Box precision improved");
                                  } else if (currentBBS.reward === 'LEVEL_44_OFFSET') {
                                      onApplyHack('intel', [...(gameState.intel || []), 'LEVEL_44_KERNEL_OFFSET']);
                                      addLog(">> Intel added: Level 44 kernel exploit offset");
                                  } else if (currentBBS.reward === 'LEVEL_39_ENCRYPTION_KEY') {
                                      onApplyHack('intel', [...(gameState.intel || []), 'LEVEL_39_ENCRYPTION']);
                                      addLog(">> Intel added: Level 39 encryption bypass key");
                                  } else if (currentBBS.reward === 'WAR_NEUTRAL_ACHIEVEMENT') {
                                      onApplyHack('achievements', [...(gameState.achievements || []), 'WAR_NEUTRAL']);
                                      addLog(">> ☮ Achievement Unlocked: WAR NEUTRAL ☮");
                                      addLog(">> 'Knowledge transcends faction warfare'");
                                      addLog(">> Bonus: -10% heat penalty for all future downloads");
                                  }
                              }, 500);
                          }
                          
                          setTimeout(() => {
                              setBbsSessionState('file_section');
                              setDownloadProgress(0);
                              setDownloadingFile("");
                              addLog(">> ");
                              addLog(`>> ${section.name.toUpperCase()}`);
                              addLog("═════════════════════════════════════════════════════════");
                              section.files.forEach((f, idx) => {
                                  const action = f.contentPath ? '[R]ead' : '[D]ownload';
                                  addLog(`  [${idx + 1}] ${f.name.padEnd(25)} ${f.size.padStart(8)} ${action}`);
                                  addLog(`      Uploaded: ${f.date}  By: ${f.uploader}`);
                                  addLog(`      ${f.desc}`);
                                  addLog("");
                              });
                              addLog("═════════════════════════════════════════════════════════");
                              addLog(">> Enter file number, or [B]ack to sections");
                              addLog(">> Command: _");
                          }, 1500);
                      }
                  }, 300);
              }
          }
          return;
      }
      
      // BBS FILE READING PAGED - Handle pagination during file reading
      if (bbsSessionState === 'file_reading_paged' && currentBBS && selectedFileSection >= 0) {
          if (key === ' ') {
              // Show next page
              const nextPage = fileReadingPage + 1;
              const totalPages = Math.ceil(fileReadingContent.length / fileReadingPageSize);
              
              if (nextPage < totalPages) {
                  const startIdx = nextPage * fileReadingPageSize;
                  const endIdx = Math.min(startIdx + fileReadingPageSize, fileReadingContent.length);
                  const pageContent = fileReadingContent.slice(startIdx, endIdx);
                  
                  addLog(">> ");
                  pageContent.forEach(line => addLog(line));
                  addLog(">> ");
                  
                  if (nextPage < totalPages - 1) {
                      addLog(`>> [Page ${nextPage + 1}/${totalPages}] Press [SPACE] for more, [Q] to quit`);
                  } else {
                      addLog(">> [END OF FILE] Press [Q] to return...");
                  }
                  
                  setFileReadingPage(nextPage);
              }
          } else if (key.toLowerCase() === 'q') {
              // Quit reading
              setBbsSessionState('file_read_complete');
              addLog(">> ");
              addLog(">> [Returning to file list]");
          }
          return;
      }
      
      // BBS FILE READ COMPLETE - Return to file section
      if (bbsSessionState === 'file_read_complete' && currentBBS && selectedFileSection >= 0) {
          const section = currentBBS.fileSections[selectedFileSection];
          setBbsSessionState('file_section');
          addLog(">> ");
          addLog(`>> ${section.name.toUpperCase()}`);
          addLog("═════════════════════════════════════════════════════════");
          section.files.forEach((f, idx) => {
              const action = f.contentPath ? '[R]ead' : '[D]ownload';
              addLog(`  [${idx + 1}] ${f.name.padEnd(25)} ${f.size.padStart(8)} ${action}`);
              addLog(`      Uploaded: ${f.date}  By: ${f.uploader}`);
              addLog(`      ${f.desc}`);
              addLog("");
          });
          addLog("═════════════════════════════════════════════════════════");
          addLog(">> Enter file number, or [B]ack to sections");
          addLog(">> Command: _");
          return;
      }
      
      // HIDDEN COMMAND: /WHO - Dialogue tree
      if (bbsSessionState === 'hidden_who' && currentBBS) {
          if (hiddenCommandStep === 0) {
              if (key === '1') {
                  addLog(">> ");
                  addLog(">> You: 'Found it in a wardialer scan.'");
                  addLog(">> ");
                  addLog(`>> ${currentBBS.sysop}: "A wardialer? Impressive."`);
                  addLog(`>> ${currentBBS.sysop}: "Not many kids have the patience for that."`);
                  addLog(`>> ${currentBBS.sysop}: "Maybe you're not just another script kiddie."`);
                  addLog(">> ");
                  addLog(">> [+5% LOD/MOD Reputation]");
                  if (currentBBS.faction === 'LOD') {
                      const newRep = Math.min(100, (gameState.lodReputation || 0) + 5);
                      onApplyHack('lodReputation', newRep);
                  } else if (currentBBS.faction === 'MOD') {
                      const newRep = Math.min(100, (gameState.modReputation || 0) + 5);
                      onApplyHack('modReputation', newRep);
                  }
                  addLog(">> [Press any key to continue]");
                  setHiddenCommandStep(1);
              } else if (key === '2') {
                  addLog(">> ");
                  addLog(">> You: 'A friend gave it to me.'");
                  addLog(">> ");
                  addLog(`>> ${currentBBS.sysop}: "A friend? What's their handle?"`);
                  addLog(">> You: '...'");
                  addLog(`>> ${currentBBS.sysop}: "That's what I thought."`);
                  addLog(`>> ${currentBBS.sysop}: "Don't lie to me again."`);
                  addLog(">> ");
                  addLog(">> [Press any key to continue]");
                  setHiddenCommandStep(1);
              } else if (key === '3') {
                  addLog(">> ");
                  addLog(">> You: '...'");
                  addLog(">> ");
                  addLog(`>> ${currentBBS.sysop}: "The silent type, huh?"`);
                  addLog(`>> ${currentBBS.sysop}: "Smart. Never reveal your sources."`);
                  addLog(`>> ${currentBBS.sysop}: "I respect that."`);
                  addLog(">> ");
                  addLog(">> [+3% LOD/MOD Reputation]");
                  if (currentBBS.faction === 'LOD') {
                      const newRep = Math.min(100, (gameState.lodReputation || 0) + 3);
                      onApplyHack('lodReputation', newRep);
                  } else if (currentBBS.faction === 'MOD') {
                      const newRep = Math.min(100, (gameState.modReputation || 0) + 3);
                      onApplyHack('modReputation', newRep);
                  }
                  addLog(">> [Press any key to continue]");
                  setHiddenCommandStep(1);
              }
          } else if (hiddenCommandStep === 1) {
              setBbsSessionState('menu');
              setHiddenCommandStep(0);
              addLog(">> ");
              addLog(">> ═════════════════════════════════════════════════════════");
              addLog(`>> ${currentBBS.name.toUpperCase()} - MAIN MENU`);
              addLog(">> ═════════════════════════════════════════════════════════");
              addLog(">>  [1] Message Boards");
              addLog(">>  [2] File Area");
              addLog(">>  [3] User List");
              addLog(">>  [4] System Information");
              addLog(">> ");
              addLog(">>  [G]oodbye (Logoff)");
              addLog(">> ═════════════════════════════════════════════════════════");
              addLog(">> Command: _");
          }
          return;
      }
      
      // HIDDEN COMMAND: /CHAT - Dialogue tree
      if (bbsSessionState === 'hidden_chat' && currentBBS) {
          if (hiddenCommandStep === 0) {
              if (key === '1') {
                  addLog(">> ");
                  addLog(">> You: 'How do I get elite access?'");
                  addLog(">> ");
                  addLog(`>> ${currentBBS.sysop}: "Elite access is earned, not given."`);
                  addLog(`>> ${currentBBS.sysop}: "Prove your loyalty to the scene."`);
                  if (currentBBS.faction === 'LOD') {
                      addLog(`>> ${currentBBS.sysop}: "LOD values knowledge and documentation."`);
                      addLog(`>> ${currentBBS.sysop}: "Download our journals. Study them."`);
                  } else if (currentBBS.faction === 'MOD') {
                      addLog(`>> ${currentBBS.sysop}: "MOD values action and results."`);
                      addLog(`>> ${currentBBS.sysop}: "Show us what you can do."`);
                  }
                  addLog(`>> ${currentBBS.sysop}: "Build reputation, then we'll talk."`);
                  addLog(">> ");
                  addLog(">> [TIP] Download files from faction boards to gain reputation");
                  addLog(">> [Press any key to continue]");
                  setHiddenCommandStep(1);
              } else if (key === '2') {
                  addLog(">> ");
                  addLog(">> You: 'What's the deal with LOD and MOD?'");
                  addLog(">> ");
                  if (currentBBS.faction === 'LOD') {
                      addLog(`>> ${currentBBS.sysop}: "LOD built this scene from nothing."`);
                      addLog(`>> ${currentBBS.sysop}: "We wrote the technical journals."`);
                      addLog(`>> ${currentBBS.sysop}: "We documented the switches and exploits."`);
                      addLog(`>> ${currentBBS.sysop}: "MOD are just kids standing on our shoulders."`);
                  } else if (currentBBS.faction === 'MOD') {
                      addLog(`>> ${currentBBS.sysop}: "LOD is stuck in the past."`);
                      addLog(`>> ${currentBBS.sysop}: "Blue boxes and crossbar switches are obsolete."`);
                      addLog(`>> ${currentBBS.sysop}: "MOD owns the digital future - ESS switches, NYNEX."`);
                      addLog(`>> ${currentBBS.sysop}: "They taught us well, but it's our time now."`);
                  } else {
                      addLog(`>> ${currentBBS.sysop}: "LOD and MOD both have skills."`);
                      addLog(`>> ${currentBBS.sysop}: "But their war is getting out of hand."`);
                      addLog(`>> ${currentBBS.sysop}: "Too much ego, not enough cooperation."`);
                  }
                  addLog(">> ");
                  addLog(">> [Press any key to continue]");
                  setHiddenCommandStep(1);
              } else if (key === '3') {
                  addLog(">> ");
                  addLog(">> You: 'Can you give me access to more files?'");
                  addLog(">> ");
                  addLog(`>> ${currentBBS.sysop}: "Everything you need is already here."`);
                  addLog(`>> ${currentBBS.sysop}: "Read the file descriptions carefully."`);
                  addLog(`>> ${currentBBS.sysop}: "Some files have more value than others."`);
                  if (currentBBS.faction) {
                      addLog(`>> ${currentBBS.sysop}: "Build your reputation and doors will open."`);
                  }
                  addLog(">> ");
                  addLog(">> [Press any key to continue]");
                  setHiddenCommandStep(1);
              } else if (key === 'Q') {
                  addLog(">> ");
                  addLog(`>> ${currentBBS.sysop} has left the chat.`);
                  addLog(">> ");
                  setBbsSessionState('menu');
                  setHiddenCommandStep(0);
                  addLog(">> ═════════════════════════════════════════════════════════");
                  addLog(`>> ${currentBBS.name.toUpperCase()} - MAIN MENU`);
                  addLog(">> ═════════════════════════════════════════════════════════");
                  addLog(">>  [1] Message Boards");
                  addLog(">>  [2] File Area");
                  addLog(">>  [3] User List");
                  addLog(">>  [4] System Information");
                  addLog(">> ");
                  addLog(">>  [G]oodbye (Logoff)");
                  addLog(">> ═════════════════════════════════════════════════════════");
                  addLog(">> Command: _");
              }
          } else if (hiddenCommandStep === 1) {
              setBbsSessionState('menu');
              setHiddenCommandStep(0);
              addLog(">> ");
              addLog(">> ═════════════════════════════════════════════════════════");
              addLog(`>> ${currentBBS.name.toUpperCase()} - MAIN MENU`);
              addLog(">> ═════════════════════════════════════════════════════════");
              addLog(">>  [1] Message Boards");
              addLog(">>  [2] File Area");
              addLog(">>  [3] User List");
              addLog(">>  [4] System Information");
              addLog(">> ");
              addLog(">>  [G]oodbye (Logoff)");
              addLog(">> ═════════════════════════════════════════════════════════");
              addLog(">> Command: _");
          }
          return;
      }
      
      // HIDDEN COMMAND: /ELITE - Return to menu
      if (bbsSessionState === 'hidden_elite' && currentBBS) {
          setBbsSessionState('menu');
          setHiddenCommandStep(0);
          addLog(">> ");
          addLog(">> ═════════════════════════════════════════════════════════");
          addLog(`>> ${currentBBS.name.toUpperCase()} - MAIN MENU`);
          addLog(">> ═════════════════════════════════════════════════════════");
          addLog(">>  [1] Message Boards");
          addLog(">>  [2] File Area");
          addLog(">>  [3] User List");
          addLog(">>  [4] System Information");
          addLog(">> ");
          addLog(">>  [G]oodbye (Logoff)");
          addLog(">> ═════════════════════════════════════════════════════════");
          addLog(">> Command: _");
          return;
      }
      
      // BBS MESSAGE BOARD SELECTION - Handle numeric selection in message base
      if (bbsSessionState === 'message_base' && currentBBS && key.match(/^\d$/)) {
          const boardIdx = parseInt(key) - 1;
          if (boardIdx >= 0 && boardIdx < currentBBS.messageBoards.length) {
              const board = currentBBS.messageBoards[boardIdx];
              setSelectedMessageBoard(boardIdx);
              setBbsSessionState('message_board');
              addLog(">> ");
              addLog(`>> ${board.name.toUpperCase()}`);
              addLog(`>> ${board.description}`);
              addLog("═════════════════════════════════════════════════════════");
              board.messages.forEach((msg, idx) => {
                  addLog(`  [${idx + 1}] From: ${msg.from.padEnd(20)} Date: ${msg.date}`);
                  addLog(`      To: ${msg.to}`);
                  addLog(`      Subject: ${msg.subject}`);
                  addLog("");
              });
              addLog("═════════════════════════════════════════════════════════");
              addLog(">> Enter message number to read, or [B]ack to boards");
              addLog(">> Command: _");
          }
          return;
      }
      
      // BBS MESSAGE READ - Handle numeric selection in message board
      if (bbsSessionState === 'message_board' && currentBBS && selectedMessageBoard >= 0 && key.match(/^\d$/)) {
          const board = currentBBS.messageBoards[selectedMessageBoard];
          const msgIdx = parseInt(key) - 1;
          if (msgIdx >= 0 && msgIdx < board.messages.length) {
              const msg = board.messages[msgIdx];
              setSelectedMessage(msgIdx);
              setBbsSessionState('message_read');
              addLog(">> ");
              addLog("═════════════════════════════════════════════════════════");
              addLog(`  From: ${msg.from}`);
              addLog(`  To: ${msg.to}`);
              addLog(`  Date: ${msg.date}`);
              addLog(`  Subject: ${msg.subject}`);
              addLog("─────────────────────────────────────────────────────────");
              msg.body.forEach(line => {
                  addLog(`  ${line}`);
              });
              addLog("═════════════════════════════════════════════════════════");
              addLog(">> Press [B] to return to message list");
              addLog(">> Command: _");
          }
          return;
      }
      
      // BBS BACK NAVIGATION - Handle B key to go back from file section to file area
      if (bbsSessionState === 'file_section' && currentBBS && key.toUpperCase() === 'B') {
          setBbsSessionState('file_area');
          setSelectedFileSection(-1);
          addLog(">> ");
          addLog(">> FILE AREA - SECTIONS");
          addLog("═════════════════════════════════════════════════════════");
          const accessibleSections = currentBBS.fileSections.filter(section => {
              if (!section.requirement) return true;
              return (gameState.achievements || []).includes(section.requirement);
          });
          accessibleSections.forEach((section, idx) => {
              const originalIdx = currentBBS.fileSections.indexOf(section);
              addLog(`  [${originalIdx + 1}] ${section.name}`);
              addLog(`      ${section.description}`);
              addLog(`      Files: ${section.files.length}`);
          });
          addLog("═════════════════════════════════════════════════════════");
          addLog(">> Enter section number to browse, or [M]enu to return");
          addLog(">> Command: _");
          return;
      }
      
      // BBS BACK NAVIGATION - Handle B key to go back from message read to message board
      if (bbsSessionState === 'message_read' && currentBBS && selectedMessageBoard >= 0 && key.toUpperCase() === 'B') {
          const board = currentBBS.messageBoards[selectedMessageBoard];
          setBbsSessionState('message_board');
          setSelectedMessage(-1);
          addLog(">> ");
          addLog(`>> ${board.name.toUpperCase()}`);
          addLog(`>> ${board.description}`);
          addLog("═════════════════════════════════════════════════════════");
          board.messages.forEach((msg, idx) => {
              addLog(`  [${idx + 1}] From: ${msg.from.padEnd(20)} Date: ${msg.date}`);
              addLog(`      To: ${msg.to}`);
              addLog(`      Subject: ${msg.subject}`);
              addLog("");
          });
          addLog("═════════════════════════════════════════════════════════");
          addLog(">> Enter message number to read, or [B]ack to boards");
          addLog(">> Command: _");
          return;
      }
      
      // BBS BACK NAVIGATION - Handle B key to go back from message board to message base
      if (bbsSessionState === 'message_board' && currentBBS && key.toUpperCase() === 'B') {
          setBbsSessionState('message_base');
          setSelectedMessageBoard(-1);
          setSelectedMessage(-1);
          addLog(">> ");
          addLog(">> MESSAGE BASE - BOARDS");
          addLog("═════════════════════════════════════════════════════════");
          currentBBS.messageBoards.forEach((board, idx) => {
              addLog(`  [${idx + 1}] ${board.name} ${board.access === 'elite' ? '[ELITE]' : board.access === 'sysop' ? '[SYSOP]' : ''}`);
              addLog(`      ${board.description}`);
              addLog(`      Messages: ${board.messages.length}`);
          });
          addLog("═════════════════════════════════════════════════════════");
          addLog(">> Enter board number to read, or [M]enu to return");
          addLog(">> Command: _");
          return;
      }
      
      // BBS RETURN TO MENU - Handle M key in sub-menus
      if ((bbsSessionState === 'file_area' || bbsSessionState === 'message_base' || bbsSessionState === 'user_list') && key.toUpperCase() === 'M') {
          setBbsSessionState('menu');
          addLog(">> ");
          addLog("═════════════════════════════════════════════════════════");
          addLog("  [1] FILE AREA    [2] MESSAGE BASE    [3] USER LIST");
          addLog("  [4] LOGOFF");
          addLog("═════════════════════════════════════════════════════════");
          addLog(">> Command: _");
          return;
      }
      
      if (activeBox === 'silver' || activeBox === 'beige') {
          // Standard DTMF
          const dtmf = DTMF_FREQS[key];
          if (dtmf) {
              playTone(dtmf, 0.2);
              setDialBuffer(prev => prev + key);
              
              // ANI Check logic (958) - Reads back Archive Side Quest ID
              const newBuf = dialBuffer + key;
              if (newBuf.endsWith('958')) {
                  setTimeout(() => {
                      const archiveID = gameState.sideQuestIndex || 0;
                      addLog(`>> ANI SYSTEM: ARCHIVE_ID_${String(archiveID).padStart(3, '0')}`);
                      addLog(`>> INTERNAL ROUTING: SQ-${archiveID}`);
                      addLog(">> CROSS-TOOL VERIFICATION: ACTIVE");
                      setChallenges(p => ({...p, ani: true}));
                      setConnState('ani_readback');
                  }, 1000);
              }
              
              // 911 PANIC LOGIC - ALERT RED
              if (newBuf.endsWith('911')) {
                  dial911CountRef.current += 1;
                  
                  setTimeout(() => {
                      setConnState('connected');
                      addLog(">> !!!! EMERGENCY SERVICES DIALED !!!!");
                      addLog(`>> 911 CALL COUNT: ${dial911CountRef.current}`);
                      
                      if (dial911CountRef.current >= 3) {
                          addLog(">> [!!!] MULTIPLE 911 CALLS DETECTED [!!!]");
                          addLog(">> SWAT TEAM DISPATCHED TO YOUR LOCATION");
                          triggerNetworkError('RAID');
                      } else {
                          addLog(">> ALERT RED: MAXIMUM HEAT SIGNATURE");
                          addLog(">> ALL TRACE SYSTEMS ACTIVATED");
                          synth.playGlitch();
                          onApplyHack('watchdogHeat', 100);
                          onApplyHack('compliance', 1.0);
                          // Trigger screen shake in parent App
                          const shakeEvent = new CustomEvent('phreak-shake', { detail: { duration: 3000 } });
                          window.dispatchEvent(shakeEvent);
                      }
                  }, 500);
              }
              
              // MILLIWATT CALIBRATION (201-204-4444)
              if (newBuf.endsWith('2012044444')) {
                  setTimeout(() => {
                      setConnState('connected');
                      addLog(">> MILLIWATT TEST LINE CONNECTED");
                      addLog(">> 1004Hz CALIBRATION TONE PLAYING...");
                      addLog(">> GLOBAL UI RECALIBRATION INITIATED");
                      playTone([1004, 0], 3.0);
                      const calibrateEvent = new CustomEvent('ui-recalibrate', { detail: { highContrast: true } });
                      window.dispatchEvent(calibrateEvent);
                  }, 1000);
              }
              
              // STEP-BY-STEP TEST (953-XXXX)
              if (newBuf.match(/953\d{4}/)) {
                  setTimeout(() => {
                      setConnState('connected');
                      addLog(">> STEP-BY-STEP TEST LINE ACTIVE");
                      addLog(">> Simulating relay collision path...");
                      
                      const relaySequence = ['SW-1', 'SW-2', 'SW-3', 'TRUNK-A', 'TRUNK-B', 'TERM'];
                      let step = 0;
                      const relayInterval = setInterval(() => {
                          if (step >= relaySequence.length) {
                              clearInterval(relayInterval);
                              addLog(">> TEST COMPLETE: All relays operational");
                              playTone([400, 0], 0.1);
                              return;
                          }
                          
                          addLog(`>> RELAY CLICK: ${relaySequence[step]} [${step + 1}/${relaySequence.length}]`);
                          playTone([600, 800], 0.05);
                          step++;
                      }, 400);
                  }, 500);
              }
              
              // Operator logic (0)
              if (newBuf === '0') {
                  setTimeout(() => {
                      setConnState('operator');
                      addLog(">> OPERATOR: 'Please deposit $0.25 for this call.'");
                      addLog(">> [TIP: Try social engineering or deposit coins]");
                      addLog(">> [DEBUG] connState set to 'operator' - social engineering input should appear below");
                      console.log('[PhreakingLab] connState set to operator');
                      
                      // Play operator voice clip
                      playVoiceClip('/audio/operator.wav');
                  }, 1500);
                  return;
              }

              // PAYMENT REQUIREMENT CHECK - Red Box Quarter Deposit
              // Check if this exact number exists in any directory
              const matchedNumber = Object.keys(JUKEBOX_EGGS).find(num => newBuf === num) ||
                                   Object.keys(HISTORICAL_BRIDGES).find(num => newBuf === num) ||
                                   Object.keys(HVT_DIRECTORY).find(num => newBuf === num) ||
                                   Object.keys(X25_DIRECTORY).find(num => newBuf === num) ||
                                   Object.keys(BBS_DIRECTORY).find(num => newBuf === num);
              
              if (matchedNumber && requiresPayment(matchedNumber) && !paymentDeposited) {
                  // Block the call and request payment (only show message once)
                  if (!pendingDialNumber) {
                      setPendingDialNumber(matchedNumber);
                      addLog(">> ");
                      addLog(">> [PAYPHONE] Please deposit 25¢ for this call");
                      addLog(">> ");
                      addLog(">> [HINT] Use Red Box to deposit quarter (press [Q] key)");
                      if (discoveredBBS.includes(matchedNumber)) {
                          addLog(">> [INFO] Wardialed numbers don't require payment");
                      }
                      addLog(">> ");
                  }
                  return; // Stop processing until payment deposited
              }
              
              // If payment was deposited, consume it for this call
              if (paymentDeposited) {
                  setPaymentDeposited(false);
                  addLog(">> [PAYPHONE] Payment accepted - connecting...");
              }
              
              // JUKEBOX EASTER EGGS - Check for famous phone numbers
              const jukeboxMatch = Object.entries(JUKEBOX_EGGS).find(([number]) => newBuf.endsWith(number));
              if (jukeboxMatch) {
                  const [number, egg] = jukeboxMatch;
                  setLineVoltage(90);
                  setConnState('ringing');
                  addLog(">> RINGING... (90V)");
                  setTimeout(() => {
                      setLineVoltage(10);
                      setConnState('connected');
                      addLog(`>> JUKEBOX SIGINT: ${egg.title}`);
                      playSongClip(egg.track, egg.title, egg.buff, egg.duration);
                  }, 1000);
              }
              
              // HISTORICAL BRIDGES - Conference loops
              const bridgeMatch = Object.entries(HISTORICAL_BRIDGES).find(([number]) => newBuf.endsWith(number));
              if (bridgeMatch) {
                  const [number, bridge] = bridgeMatch;
                  setLineVoltage(90);
                  setConnState('ringing');
                  addLog(">> RINGING... (90V)");
                  setTimeout(() => {
                      setLineVoltage(10);
                      setConnState('party_line');
                      startCrossTalk();
                      addLog(`>> ${bridge.title} [${bridge.location}] CONNECTED`);
                      addLog(`>> [Crosstalk]: ...VAX/VMS backdoor...`);
                      addLog(`>> [Crosstalk]: ...selling blue boxes for $150...`);
                      
                      if (bridge.effect === 'HEAT_REDUCE_50') {
                          addLog(">> WarGames WOPR: 'SHALL WE PLAY A GAME?'");
                          addLog(">> HEAT REDUCED BY 50%");
                          onApplyHack('watchdogHeat', 0);
                          
                          playVoiceClip('/audio/wopr.mp3');
                      } else if (bridge.effect === 'HEAT_MASK_3MIN') {
                          addLog(">> LA LOOP: Signal masked for 3 minutes");
                          const buffData = { name: 'HEAT_MASK', title: 'LA Loop', expiresAt: Date.now() + 180000 };
                          onApplyHack('activeBuff', buffData);
                      } else if (bridge.effect === 'SIGNAL_DIVERT_3MIN') {
                          addLog(">> 916 BRIDGE: Signal diverted");
                          playVoiceClip('/audio/916bridge.wav');
                          const buffData = { name: 'SIGNAL_DIVERT', title: 'Sacramento Bridge', expiresAt: Date.now() + 180000 };
                          onApplyHack('activeBuff', buffData);
                          onApplyHack('phreakingUnlocks', { ...(gameState.phreakingUnlocks || {}), sacramentoBridgeDialed: true });
                      }
                  }, 1000);
              }

              // Easter Egg: Party Line (555-2600)
              if (newBuf.endsWith('5552600')) {
                  setTimeout(() => {
                      setConnState('party_line');
                      startCrossTalk();
                      addLog(">> SWITCHING TO PARTY LINE CONFERENCE...");
                      const noiseInterval = setInterval(() => {
                          const speakers = ["Joybubbles", "Cap'n Crunch", "The Woz", "Mitnick"];
                          const msgs = ["Did you try the 2600Hz tone?", "I blue boxed my way here.", "The system is the solution.", "Free Kevin!"];
                          const rSpeaker = speakers[Math.floor(Math.random() * speakers.length)];
                          const rMsg = msgs[Math.floor(Math.random() * msgs.length)];
                          addLog(`[${rSpeaker}]: ${rMsg}`);
                      }, 2000);
                      
                      setTimeout(() => clearInterval(noiseInterval), 20000);
                  }, 1500);
              }
              
              // EMERGENCY SERVICES - 911 and Operator (0)
              const emergencyMatch = EMERGENCY_SERVICES[newBuf];
              if (emergencyMatch) {
                  setLineVoltage(90);
                  setConnState('ringing');
                  addLog(">> RINGING... (90V)");
                  
                  setTimeout(() => {
                      setLineVoltage(10);
                      setConnState('connected');
                      addLog(`>> [${emergencyMatch.service.toUpperCase()}] CONNECTED`);
                      addLog(">> ");
                      
                      if (newBuf === '911') {
                          playVoiceClip(emergencyMatch.audio || '/audio/operator.mp3');
                          addLog(">> DISPATCHER: 'Nine-one-one, what's your emergency?'");
                          addLog(">> ");
                          addLog(">> [!!!] WARNING: Prank 911 calls are traceable [!!!]");
                          const heatIncrease = emergencyMatch.heat;
                          const newHeat = Math.min(100, (gameState.watchdogHeat || 0) + heatIncrease);
                          onApplyHack('watchdogHeat', newHeat);
                          addLog(`>> [!!!] WATCHDOG HEAT +${heatIncrease}% [!!!]`);
                          addLog(">> ");
                          addLog(">> [Hang up now to avoid ANI trace]");
                          
                          // 8-second trace timer for 911 prank
                          setTimeout(() => {
                              if (connState === 'connected') {
                                  addLog(">> ");
                                  addLog(">> [!!!] ANI TRACE COMPLETE [!!!]");
                                  addLog(">> DISPATCHER: 'We have your location. Officers dispatched.'");
                                  triggerNetworkError('RAID');
                              }
                          }, 8000);
                      } else if (newBuf === '0') {
                          playVoiceClip(emergencyMatch.audio || '/audio/operator.mp3');
                          addLog(">> OPERATOR: 'How may I help you?'");
                          addLog(">> ");
                          addLog(">> [INFO] Operator services are free of charge");
                          addLog(">> [INFO] For long distance, press 2600Hz to seize trunk");
                          
                          setTimeout(() => {
                              setConnState('dial_tone');
                              playTone([480, 620], 0.5);
                          }, 5000);
                      }
                  }, 1500);
                  return;
              }
              
              // HIGH-VALUE TARGET DIRECTORY - Government/Military Numbers
              const hvtMatch = HVT_DIRECTORY[newBuf];
              if (hvtMatch && newBuf.length >= 7) {
                  setLineVoltage(90);
                  setConnState('ringing');
                  addLog(">> RINGING... (90V)");
                  
                  setTimeout(() => {
                      setLineVoltage(10);
                      setConnState('connected');
                      const heatIncrease = applyHeatIncrease(hvtMatch.heat);
                      addLog(`>> [HVT] ${hvtMatch.agency}: ${hvtMatch.title}`);
                      addLog(`>> [!!!] WATCHDOG HEAT +${heatIncrease}% [!!!]`);
                      if (highRiskStartTimeRef.current > 0) {
                          addLog(`>> [!!!] HIGH-RISK AREA CODE: 2x HEAT MULTIPLIER [!!!]`);
                      }
                      
                      // Increase watchdog heat with area code multiplier
                      const newHeat = Math.min(100, (gameState.watchdogHeat || 0) + heatIncrease);
                      onApplyHack('watchdogHeat', newHeat);
                      
                      // Trigger appropriate network error based on action type
                      if (hvtMatch.action === 'INSTANT_RAID') {
                          triggerNetworkError('INSTANT_RAID');
                      } else {
                          // Play HVT audio if available
                          if (hvtMatch.audio) {
                              playVoiceClip(hvtMatch.audio);
                          }
                          
                          // Start 10-second hang-up timer for non-instant-raid HVTs
                          if (hvtHangupTimerRef.current) clearTimeout(hvtHangupTimerRef.current);
                          hvtHangupTimerRef.current = setTimeout(() => {
                              addLog(">> [!!!] HVT CONNECTION TOO LONG [!!!]");
                              addLog(">> TACTICAL RESPONSE INBOUND...");
                              triggerNetworkError('RAID');
                          }, 10000);
                          
                          // Trigger specific action after audio
                          setTimeout(() => {
                              if (hvtMatch.action !== 'INSTANT_RAID') {
                                  triggerNetworkError(hvtMatch.action);
                              }
                          }, 2000);
                      }
                  }, 1500);
              }
              
              // X.25 PACKET-SWITCHING NETWORK PADs
              const x25Match = X25_DIRECTORY[newBuf];
              if (x25Match && newBuf.length >= 10) {
                  setLineVoltage(90);
                  setConnState('ringing');
                  addLog(">> RINGING... (90V)");
                  setTimeout(() => {
                      setLineVoltage(10);
                      setConnState('connected');
                      setIsX25Active(true);
                      setCurrentNetwork(x25Match.network);
                      setCurrentPAD(x25Match);
                      setX25SessionStart(Date.now());
                      setX25SessionState('pad_connected');
                      
                      addLog(`>> [CARRIER DETECTED]`);
                      
                      playModemHandshake(2400, () => {
                          addLog(">> [CONNECTION ESTABLISHED]");
                          addLog(">> ");
                          addLog(`>> ${x25Match.name.toUpperCase()}`);
                          addLog(`>> ${x25Match.network.toUpperCase()} Public Data Network`);
                          addLog(">> ");
                          
                          if (x25Match.handshake === 'double_enter') {
                              addLog(">> [Press ENTER twice for @ prompt]");
                              setX25SessionState('handshake_wait');
                          } else if (x25Match.handshake === 'terminal_identifier') {
                              addLog(">> terminal identifier?");
                              setX25SessionState('terminal_prompt');
                          } else if (x25Match.handshake === 'terminal_type') {
                              addLog(">> TERMINAL>");
                              addLog(">> ENTER TERMINAL TYPE:");
                              setX25SessionState('terminal_prompt');
                          }
                          
                          if (!discoveredNUAs.includes(newBuf)) {
                              setDiscoveredNUAs(prev => [...prev, newBuf]);
                              onApplyHack('phreakingUnlocks', { 
                                  ...(gameState.phreakingUnlocks || {}), 
                                  x25Discovered: true 
                              });
                              
                              setTimeout(() => {
                                  addLog(">> ");
                                  addLog(">> ═══════════════════════════════════════════════════════");
                                  addLog(">> [ANALYST] First X.25 packet-switching network discovered!");
                                  addLog(">> ");
                                  addLog(">> [MORPHEUS] 'You've found the real backbone of the network.'");
                                  addLog(">> [MORPHEUS] 'PADs connect to NUAs - Network User Addresses.'");
                                  addLog(">> [MORPHEUS] 'NASA, banks, research labs... all accessible.'");
                                  addLog(">> ");
                                  addLog(">> [TIP] Use 'help' command at @ prompt to list NUAs");
                                  addLog(">> [TIP] Connect with: c <NUA>");
                                  addLog(">> [TIP] X.25 sessions freeze your watchdog heat");
                                  addLog(">> ");
                                  addLog(">> [REFERENCE] See Lena151 Tutorial 21: Packet Switching");
                                  addLog(">> ═══════════════════════════════════════════════════════");
                                  addLog(">> ");
                              }, 1000);
                          }
                          
                          setX25TimeoutRef.current = setTimeout(() => {
                              if (isX25Active) {
                                  addLog(">> ");
                                  addLog(">> [SESSION TIMEOUT - 15 minutes]");
                                  addLog(">> [DISCONNECTED]");
                                  resetX25Session();
                              }
                          }, 900000);
                      });
                  }, 1500);
                  return;
              }
              
              // 555 EXCHANGE SINKHOLE - Trap fraudulent directory assistance numbers
              // Pattern: XXX-555-XXXX (any area code with 555 exchange)
              if (newBuf.length === 10 && newBuf.substring(3, 6) === '555') {
                  setLineVoltage(90);
                  setConnState('ringing');
                  addLog(">> RINGING... (90V)");
                  
                  setTimeout(() => {
                      setLineVoltage(10);
                      setConnState('connected');
                      addLog(">> ");
                      addLog(">> [555 EXCHANGE - DIRECTORY ASSISTANCE RESERVED]");
                      addLog(">> ");
                      playVoiceClip('/audio/weresorryallcircuits.mp3', () => {
                          setConnState('dial_tone');
                      });
                      addLog(">> OPERATOR: 'We're sorry, all circuits are busy now.'");
                      addLog(">> OPERATOR: 'Please try your call again later.'");
                      addLog(">> ");
                      addLog(">> [INFO] 555 exchange reserved for directory assistance");
                      addLog(">> [INFO] Not available for public dialing");
                      addLog(">> ");
                      
                      // Small heat increase for trying fake numbers
                      const heatIncrease = 3;
                      const newHeat = Math.min(100, (gameState.watchdogHeat || 0) + heatIncrease);
                      onApplyHack('watchdogHeat', newHeat);
                      addLog(`>> [!!!] WATCHDOG HEAT +${heatIncrease}% [!!!]`);
                      
                      setDialBuffer("");
                  }, 1500);
                  return;
              }
              
              // BBS DIRECTORY - Bulletin Board System Detection
              const bbsMatch = BBS_DIRECTORY[newBuf];
              if (bbsMatch && newBuf.length >= 7) {
                  // Check if discovered, if not add to list
                  if (!discoveredBBS.includes(newBuf) && bbsMatch.discoverable) {
                      setDiscoveredBBS(prev => [...prev, newBuf]);
                      onApplyHack('discoveredBBS', [...discoveredBBS, newBuf]);
                  }
                  
                  // Check requirements (e.g., LOD invite for The Stronghold)
                  if (bbsMatch.requirement) {
                      if (bbsMatch.requirement === "archiveTutorial39Completed" && !gameState.archiveTutorial39Completed) {
                          addLog(">> RINGING... (90V)");
                          setTimeout(() => {
                              addLog(">> ACCESS DENIED: LOD ELITE ACCESS ONLY");
                              addLog(">> [REQUIREMENT] Complete Archive Tutorial #39");
                              setConnState('dial_tone');
                              playTone([480, 620], 0.5);
                          }, 1500);
                          return;
                      }
                      if (bbsMatch.requirement === "MANUAL_OF_PHREAKING" && !gameState.phreakingUnlocks?.manualOfPhreaking) {
                          addLog(">> RINGING... (90V)");
                          setTimeout(() => {
                              addLog(">> SYSTEM: LOGIN REQUIRES PHREAKING MANUAL");
                              addLog(">> [HINT] Dial Plovernet first (516-938-6722)");
                              setConnState('dial_tone');
                              playTone([480, 620], 0.5);
                          }, 1500);
                          return;
                      }
                  }
                  
                  // FBI Honeypot trap check
                  if (bbsMatch.isTrap && bbsMatch.trapEffect === "IMMEDIATE_ANI_LOG") {
                      addLog(">> RINGING... (90V)");
                      setTimeout(() => {
                          setLineVoltage(10);
                          setBbsSessionState('connecting');
                          setCurrentBBS(bbsMatch);
                          setCurrentBBSNumber(newBuf);
                          addLog(">> [MODEM] CARRIER DETECTED...");
                          playModemHandshake(bbsMatch.baudRate, () => {
                              addLog(`>> [MODEM] CONNECT ${bbsMatch.baudRate}`);
                              addLog(">> ");
                              // Play 2 seconds of handshake, then SILENCE
                              setTimeout(() => {
                                  addLog(">> !!!! CONNECTION TERMINATED !!!!!");
                                  addLog(">> ");
                                  playVoiceClip('/audio/semiangryoperator.wav');
                                  addLog(">> OPERATOR: 'We've logged your ANI, kid. Don't move.'");
                                  addLog(">> ");
                                  addLog(">> [!!!] WATCHDOG HEAT +50% [!!!]");
                                  const newHeat = Math.min(100, (gameState.watchdogHeat || 0) + 50);
                                  onApplyHack('watchdogHeat', newHeat);
                                  // Give 5-second window to hit 2600Hz escape
                                  addLog(">> [HINT] Blue Box 2600Hz = Emergency Escape");
                                  setTimeout(() => {
                                      if (connState !== 'dial_tone') {
                                          triggerNetworkError('RAID');
                                      }
                                  }, 5000);
                              }, 2000);
                          });
                      }, 1500);
                      return;
                  }
                  
                  // Outer Limits trap (RECOGNITION_ERROR)
                  if (bbsMatch.isTrap && bbsMatch.trapEffect === "RECOGNITION_ERROR") {
                      // Subtle warning - visual flicker
                      addLog(">> RINGING... (90V)");
                      addLog(">> [WARN] Signal anomaly detected...");
                      setTimeout(() => {
                          setLineVoltage(10);
                          setBbsSessionState('connecting');
                          setCurrentBBS(bbsMatch);
                          setCurrentBBSNumber(newBuf);
                          addLog(">> [MODEM] CARRIER DETECTED...");
                          playModemHandshake(bbsMatch.baudRate, () => {
                              addLog(`>> [MODEM] CONNECT ${bbsMatch.baudRate}`);
                              // Connect normally but increase heat
                              addLog(`>> [!!!] WATCHDOG HEAT +15% (Monitored Line) [!!!]`);
                              const newHeat = Math.min(100, (gameState.watchdogHeat || 0) + 15);
                              onApplyHack('watchdogHeat', newHeat);
                              setBbsSessionState('menu');
                              displayBBSWelcome(bbsMatch, newBuf);
                          });
                      }, 1500);
                      return;
                  }
                  
                  // Normal BBS connection
                  addLog(">> RINGING... (90V)");
                  setTimeout(() => {
                      setLineVoltage(10);
                      setBbsSessionState('connecting');
                      setCurrentBBS(bbsMatch);
                      setCurrentBBSNumber(newBuf);
                      addLog(">> [MODEM] CARRIER DETECTED...");
                      
                      // Play modem handshake based on baud rate
                      playModemHandshake(bbsMatch.baudRate, () => {
                          addLog(`>> [MODEM] CONNECT ${bbsMatch.baudRate}`);
                          setBbsSessionState('menu');
                          setConnState('connected');
                          
                          // Check for sysop challenge (10% chance for elite boards)
                          if ((bbsMatch.name === "The Stronghold" || bbsMatch.name === "Shadowland") && Math.random() < 0.1) {
                              setTimeout(() => {
                                  triggerSysopChallenge();
                              }, 2000);
                          } else {
                              displayBBSWelcome(bbsMatch, newBuf);
                          }
                      });
                  }, 1500);
                  return;
              }
              
              // HIGH-RISK AREA CODE DETECTION (202/301/703 - DC Metro)
              if (isHighRiskAreaCode(newBuf) && newBuf.length >= 3) {
                  if (highRiskStartTimeRef.current === 0) {
                      highRiskStartTimeRef.current = Date.now();
                      addLog(">> [WARN] High-risk area code detected: DC Metro");
                      addLog(">> [WARN] 2x heat accumulation active");
                  }
              }
          }
      }
  };

  const handleRedBoxCoin = (type: 'nickel' | 'dime' | 'quarter') => {
      if (activeBox !== 'red') return;
      
      // NEW PAYMENT SYSTEM: Handle payment deposit for pending calls
      if (pendingDialNumber || (connState === 'dial_tone' && bbsSessionState === 'idle')) {
          if (type === 'quarter') {
              playRedBoxQuarter();
              return;
          } else {
              addLog(`>> [PAYPHONE] ${type === 'nickel' ? '5¢' : '10¢'} deposited`);
              addLog(">> [PAYPHONE] Please deposit 25¢ for this call");
              return;
          }
      }
      
      // LEGACY OPERATOR SYSTEM: Handle coin deposit when connected to operator
      if (connState !== 'operator') {
          addLog(">> No operator requesting coins.");
          return;
      }

      const pulses = RED_BOX_FREQS[type];
      const val = type === 'quarter' ? 0.25 : (type === 'dime' ? 0.10 : 0.05);
      
      // Play ACTS-compliant tones (1700+2200Hz, 66ms pulses)
      playACTSTones(pulses);
      
      // RCMAC BYPASS: If script unlocked, tones are for aesthetic only
      if (gameState.phreakingUnlocks?.rcmacScriptUnlocked) {
          addLog(`>> ACTS Tones: ${pulses} pulse${pulses > 1 ? 's' : ''} (1700+2200Hz)`);
          addLog(">> [RCMAC BYPASS] Coin requirement disabled.");
          
          if (!challenges.operator) {
              setTimeout(() => {
                  setChallenges(p => ({...p, operator: true}));
                  addLog(">> OPERATOR: 'Line is clear.' [CLICK] Connected.");
                  playVoiceClip('/audio/RCMAC.wav', () => {
                      setConnState('connected');
                  });
              }, 800);
          }
          return;
      }

      // Standard coin deposit logic (when RCMAC not active)
      setCoinBalance(prev => {
          const newState = prev + val;
          addLog(`>> ACTS Tones: ${pulses} pulse${pulses > 1 ? 's' : ''} detected by operator.`);
          addLog(`>> Deposited $${val.toFixed(2)}. Total: $${newState.toFixed(2)}`);
          
          if (newState >= 0.25 && !challenges.operator) {
              setTimeout(() => {
                  setChallenges(p => ({...p, operator: true}));
                  addLog(">> OPERATOR: 'Thank you.' [CLICK] Connected.");
                  setConnState('connected');
              }, 1500);
          } else if (newState < 0.25) {
              setTimeout(() => {
                  addLog(`>> OPERATOR: 'Please deposit ${(0.25 - newState).toFixed(2)} more.'`);
              }, 800);
          }
          return newState;
      });
  };

  const handleSocialEngineering = () => {
      if (connState !== 'operator') return;
      
      const input = socialEngInput.toLowerCase();
      
      // RCMAC "Payphone-to-Residence" Script
      // Unlock: 25 Lena151 challenges + Frame Technician IDs
      if (input.includes('miller') && input.includes('frame') && input.includes('cosmos')) {
          if ((gameState.lena151ChallengesCompleted || 0) >= 25 && gameState.phreakingUnlocks?.frameTechIDs) {
              addLog(`>> YOU: "This is Miller from the Frame. COSMOS showing conflict on coin-supervisor bit."`);
              addLog(">> OPERATOR: 'Copy that, Miller. What's the request?'");
              addLog(`>> YOU: "Toggle CoS from 'Public Coin' to '1FR' for loop-back test."`);
              addLog(">> OPERATOR: 'Understood. Switching to Single-party Residence now.'");
              addLog(">> [RCMAC SCRIPT SUCCESS] PAYPHONE → RESIDENCE CONVERSION");
              addLog(">> COIN REQUIREMENT DISABLED PERMANENTLY");
              addLog(">> PHREAKING LAB ACCESS UNLOCKED IN MAIN UI");
              
              onApplyHack('phreakingUnlocks', { 
                  ...(gameState.phreakingUnlocks || {}), 
                  rcmacScriptUnlocked: true 
              });
              setChallenges(p => ({...p, operator: true}));
              setConnState('connected');
              setSocialEngInput("");
              synth.playSuccess();
              return;
          } else {
              addLog(`>> YOU: "${socialEngInput}"`);
              addLog(">> OPERATOR: 'I don't have any work orders from the Frame. Who is this?'");
              addLog(">> [LOCKED] Need: 25 Lena151 Challenges + Frame Technician IDs");
              setSocialEngInput("");
              return;
          }
      }
      
      // TSPS "Verification" Hack Script
      // Unlock: 5 Lena151 challenges + Blue Box active
      if (input.includes('operator') && input.includes('verify') && input.includes('bypass')) {
          if ((gameState.lena151ChallengesCompleted || 0) >= 5 && activeBox === 'blue') {
              addLog(`>> YOU: "Operator 42 in New York. Person-to-person collect call. Verify line is clear?"`);
              addLog(">> OPERATOR: 'One moment... I see an active trace on that trunk.'");
              addLog(`>> YOU: "I'm on a secure tandem. Route through."`);
              addLog(">> OPERATOR: 'Understood. Clearing trace flags now.'");
              addLog(">> [TSPS SCRIPT SUCCESS] HEAT IMMUNITY ACTIVATED");
              addLog(">> WATCHDOG MASKING: 15 MINUTES");
              
              const buffData = { 
                  name: 'TSPS_IMMUNITY', 
                  title: 'TSPS Verification', 
                  expiresAt: Date.now() + 900000 // 15 minutes
              };
              onApplyHack('activeBuff', buffData);
              onApplyHack('watchdogHeat', 0);
              onApplyHack('phreakingUnlocks', { 
                  ...(gameState.phreakingUnlocks || {}), 
                  tspsScriptUnlocked: true 
              });
              setChallenges(p => ({...p, operator: true}));
              setConnState('connected');
              setSocialEngInput("");
              synth.playSuccess();
              return;
          } else {
              addLog(`>> YOU: "${socialEngInput}"`);
              addLog(">> OPERATOR: 'I can't verify that trunk. Are you authorized?'");
              addLog(">> [LOCKED] Need: 5 Lena151 Challenges + Blue Box Active");
              setSocialEngInput("");
              return;
          }
      }
      
      // Standard social engineering keywords
      const successKeywords = ['emergency', 'urgent', 'hospital', 'police', 'fire', 'supervisor', 'manager', 'priority', 'security'];
      const hasKeyword = successKeywords.some(kw => input.includes(kw));
      
      if (hasKeyword) {
          addLog(`>> YOU: "${socialEngInput}"`);
          addLog(">> OPERATOR: 'Oh! Right away, connecting you now.'");
          setChallenges(p => ({...p, operator: true}));
          setConnState('connected');
          setSocialEngInput("");
      } else if (input.length > 0) {
          addLog(`>> YOU: "${socialEngInput}"`);
          addLog(">> OPERATOR: 'I'm sorry, you still need to pay.'");
          setSocialEngInput("");
      }
  };
  
  // Handle BBS command input
  const handleBBSCommand = () => {
      if (!bbsCommandInput.trim()) return;
      
      const cmd = bbsCommandInput.trim().toUpperCase();
      
      // Check for hidden slash commands
      if (cmd.startsWith('/')) {
          if (cmd === '/WHO') {
              setHiddenCommandStep(0);
              setBbsSessionState('hidden_who');
              addLog(">> ");
              addLog(">> [SYSTEM] Initiating user scan...");
              addLog(">> ");
              setTimeout(() => {
                  addLog(">> ONLINE USERS:");
                  addLog(">> ────────────────────────────────────────");
                  if (currentBBS) {
                      const onlineUsers = currentBBS.users.filter(u => u.status === 'online');
                      onlineUsers.forEach(user => {
                          addLog(`>>  • ${user.handle.padEnd(20)} [${user.location}]`);
                      });
                  }
                  addLog(">> ────────────────────────────────────────");
                  addLog(">> ");
                  addLog(">> A private message window appears...");
                  addLog(">> ");
                  addLog(`>> ${currentBBS?.sysop}: "Hey, I don't recognize you."`);
                  addLog(`>> ${currentBBS?.sysop}: "Who gave you this number?"`);
                  addLog(">> ");
                  addLog(">> [1] Tell the truth");
                  addLog(">> [2] Lie about your source");
                  addLog(">> [3] Stay silent");
                  addLog(">> ");
                  addLog(">> Choice: _");
              }, 800);
              setBbsCommandInput("");
              return;
          } else if (cmd === '/CHAT') {
              setHiddenCommandStep(0);
              setBbsSessionState('hidden_chat');
              addLog(">> ");
              addLog(">> [SYSTEM] Requesting sysop chat...");
              addLog(">> ");
              setTimeout(() => {
                  addLog(`>> ${currentBBS?.sysop} has entered the chat.`);
                  addLog(">> ");
                  addLog(`>> ${currentBBS?.sysop}: "Most users don't know about this command."`);
                  addLog(`>> ${currentBBS?.sysop}: "You've done your homework."`);
                  addLog(`>> ${currentBBS?.sysop}: "What do you need?"`);
                  addLog(">> ");
                  addLog(">> [1] Ask about elite access");
                  addLog(">> [2] Ask about LOD vs MOD war");
                  addLog(">> [3] Request file access");
                  addLog(">> [Q] Exit chat");
                  addLog(">> ");
                  addLog(">> Choice: _");
              }, 800);
              setBbsCommandInput("");
              return;
          } else if (cmd === '/ELITE') {
              setHiddenCommandStep(0);
              setBbsSessionState('hidden_elite');
              addLog(">> ");
              addLog(">> [SYSTEM] Checking credentials...");
              addLog(">> ");
              
              const lodRep = gameState.lodReputation || 0;
              const modRep = gameState.modReputation || 0;
              const hasFactionRep = lodRep >= 30 || modRep >= 30;
              
              setTimeout(() => {
                  if (!hasFactionRep) {
                      addLog(">> [ACCESS DENIED]");
                      addLog(">> Your reputation precedes you... or doesn't.");
                      addLog(">> Build faction reputation before accessing elite areas.");
                      addLog(">> ");
                      addLog(">> [Press any key to continue]");
                  } else {
                      addLog(">> [ACCESS GRANTED]");
                      addLog(">> ");
                      addLog(`>> ${currentBBS?.sysop}: "I've been watching your activities."`);
                      
                      if (currentBBS?.faction === 'LOD' && lodRep >= 30) {
                          addLog(`>> ${currentBBS?.sysop}: "You've proven yourself loyal to LOD."`);
                          addLog(`>> ${currentBBS?.sysop}: "Here's something special..."`);
                          addLog(">> ");
                          addLog(">> [UNLOCKED] LOD Elite Archive Section");
                          addLog(">> [INTEL] NYNEX Master Tandem Routes");
                          onApplyHack('intel', [...(gameState.intel || []), 'NYNEX_TANDEM_ROUTES']);
                      } else if (currentBBS?.faction === 'MOD' && modRep >= 30) {
                          addLog(`>> ${currentBBS?.sysop}: "You've shown dedication to MOD."`);
                          addLog(`>> ${currentBBS?.sysop}: "The future is ours..."`);
                          addLog(">> ");
                          addLog(">> [UNLOCKED] MOD Elite Operations Section");
                          addLog(">> [INTEL] 5ESS Switch Root Exploit");
                          onApplyHack('intel', [...(gameState.intel || []), '5ESS_ROOT_EXPLOIT']);
                      }
                      
                      addLog(">> ");
                      addLog(">> [Press any key to continue]");
                  }
              }, 1000);
              setBbsCommandInput("");
              return;
          } else {
              addLog(">> ");
              addLog(">> [ERROR] Unknown command");
              addLog(">> ");
              setBbsCommandInput("");
              return;
          }
      }
      
      // Normal command processing
      for (const char of cmd) {
          handleKeypad(char);
      }
      setBbsCommandInput("");
  };
  
  // Handle box switching with BBS hangup
  const handleBoxSwitch = (box: BoxType) => {
      // Switch box without disrupting connection
      setActiveBox(box);
  };
  
  // Check overall victory
  useEffect(() => {
      if (challenges.ani && challenges.longDistance && challenges.operator) {
          setTimeout(onSuccess, 2000);
      }
  }, [challenges, onSuccess]);

  return (
    <div className="fixed inset-0 bg-black/90 flex items-center justify-center font-mono text-zinc-300" style={{ zIndex: 50 }}>
        <div className="w-[900px] h-[600px] bg-[#1a1a1a] border-4 border-zinc-700 rounded-lg shadow-2xl flex relative overflow-hidden">
            
            {/* LEFT: THE TERMINAL */}
            <div className="w-1/2 bg-black border-r border-zinc-700 p-4 flex flex-col font-mono text-xs relative">
                {/* CRT Scanline Overlay */}
                <div className="absolute inset-0 pointer-events-none z-10" style={{
                    background: 'repeating-linear-gradient(0deg, transparent 0px, transparent 1px, rgba(0,0,0,0.3) 2px, rgba(0,0,0,0.3) 3px)',
                    opacity: 0.15
                }} />
                
                {/* CRT Phosphor Glow Effect */}
                <div className="text-green-500 font-bold mb-4 border-b border-zinc-800 pb-2 flex justify-between relative z-20" style={{
                    textShadow: '0 0 5px rgba(34, 197, 94, 0.8), 0 0 10px rgba(34, 197, 94, 0.4)'
                }}>
                    <span>PHREAK_OS_TERMINAL</span>
                    <span>{connState.toUpperCase()}</span>
                </div>
                <div className="flex-1 overflow-y-auto space-y-1 mb-4 custom-scrollbar text-[10px] text-green-400 relative z-20" style={{
                    textShadow: '0 0 3px rgba(34, 197, 94, 0.6)'
                }}>
                    {log.map((l, i) => <div key={i}>{l}</div>)}
                </div>
                
                {/* XMODEM Download Progress Bar */}
                {bbsSessionState === 'downloading' && downloadingFile && (
                    <div className="mb-4 bg-zinc-900 border border-zinc-700 p-3 relative z-20">
                        <div className="text-[9px] text-green-400 mb-2 flex justify-between">
                            <span>XMODEM-1K: {downloadingFile}</span>
                            <span>{downloadProgress}%</span>
                        </div>
                        <div className="w-full bg-zinc-800 h-3 rounded-sm overflow-hidden border border-zinc-700">
                            <div 
                                className="h-full bg-gradient-to-r from-green-600 to-green-400 transition-all duration-300"
                                style={{width: `${downloadProgress}%`, boxShadow: '0 0 5px rgba(34, 197, 94, 0.8)'}}
                            />
                        </div>
                        <div className="mt-1 text-[8px] text-zinc-500">
                            [{Array(Math.floor(downloadProgress / 5)).fill('█').join('')}{Array(20 - Math.floor(downloadProgress / 5)).fill('░').join('')}]
                        </div>
                    </div>
                )}
                
                {/* Visualizer for Line Status */}
                <div className="h-24 bg-zinc-900 border border-zinc-700 p-2 relative">
                    <div className="absolute top-2 left-2 text-[9px] flex items-center gap-2">
                        <span className={`font-bold ${lineVoltage === 48 ? 'text-cyan-400' : lineVoltage === 10 ? 'text-yellow-400' : 'text-red-400'}`}>
                            {lineVoltage}V
                        </span>
                        <span className="text-zinc-500 text-[8px]">
                            {lineVoltage === 48 ? 'IDLE' : lineVoltage === 10 ? 'ACTIVE' : 'RINGING'}
                        </span>
                    </div>
                    <div className="absolute top-2 right-2 flex gap-2 items-center">
                        <button 
                            onClick={() => setVisualMode(visualMode === 'fft' ? 'xy' : 'fft')}
                            className="text-[8px] text-zinc-500 hover:text-green-400 transition-colors"
                        >
                            {visualMode === 'fft' ? 'FFT' : 'XY'}
                        </button>
                    </div>
                    <div className="mt-4 h-10 relative">
                        {visualMode === 'fft' ? (
                            <div className="flex gap-1 items-end h-full">
                                {frequencyBars.map((height, i) => (
                                    <div 
                                        key={i} 
                                        className={`w-2 transition-all duration-75 ${height > 50 ? 'bg-green-400' : height > 20 ? 'bg-green-600' : 'bg-green-900'}`} 
                                        style={{height: `${height}%`}}
                                    ></div>
                                ))}
                            </div>
                        ) : (
                            <svg className="w-full h-full" viewBox="-1.2 -1.2 2.4 2.4">
                                <circle cx="0" cy="0" r="1" fill="none" stroke="#1a3a1a" strokeWidth="0.02" />
                                <line x1="-1" y1="0" x2="1" y2="0" stroke="#1a3a1a" strokeWidth="0.01" />
                                <line x1="0" y1="-1" x2="0" y2="1" stroke="#1a3a1a" strokeWidth="0.01" />
                                {lissajousPoints.map((pt, i) => (
                                    <circle 
                                        key={i} 
                                        cx={pt.x} 
                                        cy={pt.y} 
                                        r="0.04" 
                                        fill="#22c55e" 
                                        opacity={0.3 + (i / lissajousPoints.length) * 0.7}
                                    />
                                ))}
                                {lissajousPoints.length > 1 && (
                                    <polyline
                                        points={lissajousPoints.map(pt => `${pt.x},${pt.y}`).join(' ')}
                                        fill="none"
                                        stroke="#22c55e"
                                        strokeWidth="0.02"
                                        opacity="0.6"
                                    />
                                )}
                            </svg>
                        )}
                    </div>
                    <div className="mt-2 text-[10px] text-zinc-400 flex justify-between items-center">
                        <span>BUFFER: {dialBuffer}</span>
                        <div className="flex items-center gap-2">
                            <span className="text-[8px] text-zinc-500">CREDIT</span>
                            <div className="bg-black px-2 py-0.5 rounded border border-red-900 font-mono text-red-500 text-[11px] font-bold tracking-wider" style={{
                                textShadow: '0 0 5px rgba(239, 68, 68, 0.8), 0 0 2px rgba(239, 68, 68, 1)',
                                fontFamily: 'monospace'
                            }}>
                                ${coinBalance.toFixed(2)}
                            </div>
                        </div>
                    </div>
                </div>

                {/* DEBUG: Show connState */}
                <div className="text-red-500 text-xs p-2 bg-red-950">DEBUG: connState = {connState}</div>

                {/* Social Engineering Input */}
                {connState === 'operator' ? (
                    <div className="mt-4 border-4 border-yellow-500 bg-yellow-900 p-3 rounded relative z-50 shadow-2xl">
                        <div className="text-xs text-yellow-300 font-bold mb-2 text-center animate-pulse">⚡⚡⚡ SOCIAL ENGINEERING ⚡⚡⚡</div>
                        <input 
                            type="text" 
                            value={socialEngInput}
                            onChange={(e) => setSocialEngInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSocialEngineering()}
                            placeholder="What do you say to the operator?"
                            className="w-full bg-black border-2 border-yellow-600 text-yellow-300 px-3 py-2 text-xs rounded outline-none focus:border-yellow-400"
                        />
                        <button 
                            onClick={handleSocialEngineering}
                            className="mt-2 w-full bg-yellow-600 hover:bg-yellow-500 text-black text-xs py-2 rounded font-bold shadow-lg"
                        >
                            SPEAK TO OPERATOR
                        </button>
                    </div>
                ) : (
                    <div className="text-red-500 text-xs">DEBUG: Not operator state</div>
                )}
                

                {/* Challenge Checklist */}
                <div className="mt-4 border-t border-zinc-800 pt-4">
                    <div className="text-[10px] font-bold text-zinc-500 mb-2 uppercase">Objectives</div>
                    <div className={`text-[10px] ${challenges.ani ? 'text-green-500 line-through' : 'text-zinc-400'}`}>[ ] ID THE LINE (ANI 958)</div>
                    <div className={`text-[10px] ${challenges.operator ? 'text-green-500 line-through' : 'text-zinc-400'}`}>[ ] SOCIAL ENGINEER OPERATOR (RED BOX)</div>
                    <div className={`text-[10px] ${challenges.longDistance ? 'text-green-500 line-through' : 'text-zinc-400'}`}>[ ] INTERNATIONAL BYPASS (BLUE BOX)</div>
                </div>

                {/* X.25 Command Input - Visible when connected to X.25 PAD */}
                {isX25Active && currentPAD && (
                    <div className="mt-4 border border-cyan-800 bg-cyan-950/20 p-2 rounded">
                        <div className="text-[9px] text-cyan-400 font-bold mb-1 flex justify-between items-center">
                            <span>X.25 NETWORK - {currentPAD.network.toUpperCase()}</span>
                            <button 
                                onClick={() => {
                                    handleX25Command('disconnect');
                                }}
                                className="text-[8px] text-red-400 hover:text-red-300 border border-red-800 px-2 py-0.5 rounded"
                            >
                                DISCONNECT
                            </button>
                        </div>
                        <input 
                            type="text" 
                            value={x25CommandInput}
                            onChange={(e) => setX25CommandInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    handleX25Command(x25CommandInput);
                                    setX25CommandInput("");
                                }
                            }}
                            placeholder={
                                x25SessionState === 'handshake_wait' ? "Press ENTER..." :
                                x25SessionState === 'terminal_prompt' ? "Terminal ID (try 'a')..." :
                                x25SessionState === 'nua_prompt' ? "c <NUA> or 'help'..." :
                                x25SessionState === 'target_connected' ? "Connected to mainframe..." :
                                "Enter command..."
                            }
                            className="w-full bg-black border border-cyan-900 text-cyan-400 px-2 py-1 text-[10px] rounded outline-none focus:border-cyan-600 font-mono"
                            autoFocus
                        />
                        <button 
                            onClick={() => {
                                handleX25Command(x25CommandInput);
                                setX25CommandInput("");
                            }}
                            className="mt-1 w-full bg-cyan-900 hover:bg-cyan-800 text-cyan-200 text-[9px] py-1 rounded font-bold"
                        >
                            SEND
                        </button>
                    </div>
                )}
                
                {/* BBS Command Input - Always visible when connected to BBS */}
                {currentBBS && !isX25Active && (
                    <div className="mt-4 border border-green-800 bg-green-950/20 p-2 rounded">
                        <div className="text-[9px] text-green-500 font-bold mb-1 flex justify-between items-center">
                            <span>BBS COMMAND</span>
                            <button 
                                onClick={() => {
                                    addLog(">> ");
                                    addLog(">> LOGGING OFF...");
                                    addLog(">> Thank you for calling " + currentBBS.name);
                                    addLog(">> [CARRIER LOST]");
                                    setBbsSessionState('disconnected');
                                    setCurrentBBS(null);
                                    setCurrentBBSNumber("");
                                    setConnState('dial_tone');
                                    setDialBuffer("");
                                }}
                                className="text-[8px] text-red-400 hover:text-red-300 border border-red-800 px-2 py-0.5 rounded"
                            >
                                HANGUP
                            </button>
                        </div>
                        <input 
                            type="text" 
                            value={bbsCommandInput}
                            onChange={(e) => setBbsCommandInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    handleBBSCommand();
                                } else if (bbsSessionState === 'file_reading_paged' && e.key === ' ') {
                                    e.preventDefault();
                                    handleKeypad(' ');
                                } else if (bbsSessionState === 'file_reading_paged' && e.key.toLowerCase() === 'q') {
                                    e.preventDefault();
                                    handleKeypad('q');
                                }
                            }}
                            placeholder={bbsSessionState === 'file_reading_paged' ? "Press SPACE or Q..." : "Enter command (1-4, M, B)..."}
                            maxLength={2}
                            className="w-full bg-black border border-green-900 text-green-400 px-2 py-1 text-[10px] rounded outline-none focus:border-green-600 font-mono"
                            autoFocus
                        />
                        {bbsSessionState === 'file_reading_paged' ? (
                            <div className="mt-1 flex gap-1">
                                <button 
                                    onClick={() => handleKeypad(' ')}
                                    className="flex-1 bg-blue-900 hover:bg-blue-800 text-blue-200 text-[9px] py-1 rounded font-bold"
                                >
                                    NEXT PAGE [SPACE]
                                </button>
                                <button 
                                    onClick={() => handleKeypad('q')}
                                    className="flex-1 bg-red-900 hover:bg-red-800 text-red-200 text-[9px] py-1 rounded font-bold"
                                >
                                    QUIT [Q]
                                </button>
                            </div>
                        ) : (
                            <button 
                                onClick={handleBBSCommand}
                                className="mt-1 w-full bg-green-900 hover:bg-green-800 text-green-200 text-[9px] py-1 rounded font-bold"
                            >
                                SEND
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* RIGHT: THE HARDWARE */}
            <div className="w-1/2 bg-[#d4d4d4] flex flex-col relative p-6">
                <button onClick={onClose} className="absolute top-2 right-2 text-zinc-500 hover:text-red-500 font-bold text-xs">X</button>
                
                {/* Mode Switcher */}
                <div className="flex justify-center gap-2 mb-8 bg-zinc-300 p-2 rounded-full shadow-inner">
                    {(['beige', 'silver', 'blue', 'red'] as BoxType[]).map(b => (
                        <button 
                            key={b}
                            onClick={() => handleBoxSwitch(b)}
                            className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase transition-all ${activeBox === b ? 'bg-zinc-800 text-white shadow-lg scale-105' : 'text-zinc-500 hover:text-zinc-800'}`}
                        >
                            {b} Box
                        </button>
                    ))}
                </div>

                {/* THE BOX UI */}
                <div className="flex-1 flex items-center justify-center">
                    
                    {/* BEIGE BOX (Lineman Set) */}
                    {activeBox === 'beige' && (
                        <div className="w-48 bg-[#f5f5dc] border-4 border-[#e0e0b0] rounded-xl p-4 shadow-xl relative">
                            <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-4 h-12 bg-black rounded-t-full"></div>
                            <div className="grid grid-cols-3 gap-2 mb-4">
                                {['1','2','3','4','5','6','7','8','9','*','0','#'].map(k => (
                                    <button 
                                        key={k} 
                                        onMouseDown={() => handleKeypad(k)} 
                                        className="w-10 h-10 bg-zinc-800 rounded-full text-white font-bold shadow-[0_4px_0_#3f3f46,0_6px_8px_rgba(0,0,0,0.3)]"
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ 
                                            scale: 0.95, 
                                            y: 4,
                                            boxShadow: '0 0 0 #3f3f46, 0 2px 4px rgba(0,0,0,0.3)',
                                            transition: { duration: 0.1 }
                                        }}
                                        transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                                    >
                                        {k}
                                    </button>
                                ))}
                            </div>
                            <button 
                                onClick={handleHookSwitch} 
                                className={`w-full py-2 rounded font-bold text-xs hover:scale-102 active:scale-98 ${connState === 'idle' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}
                            >
                                {connState === 'idle' ? 'DIAL' : 'HANG UP'}
                            </button>
                        </div>
                    )}

                    {/* SILVER BOX (DTMF + ABCD) */}
                    {activeBox === 'silver' && (
                        <div className="w-56 bg-zinc-300 border-4 border-zinc-400 rounded p-4 shadow-xl">
                            <div className="text-[10px] text-center mb-2 font-black tracking-widest text-zinc-500">SILVER TONE</div>
                            <div className="grid grid-cols-4 gap-2 mb-4">
                                {['1','2','3','A','4','5','6','B','7','8','9','C','*','0','#','D'].map(k => (
                                    <button 
                                        key={k} 
                                        onMouseDown={() => handleKeypad(k)} 
                                        className={`w-10 h-8 rounded text-xs font-bold shadow-[0_3px_0_rgba(0,0,0,0.3)] ${['A','B','C','D'].includes(k) ? 'bg-red-800 text-white' : 'bg-black text-zinc-300'}`}
                                        whileHover={{ scale: 1.05, y: -1 }}
                                        whileTap={{ 
                                            scale: 0.95, 
                                            y: 3,
                                            boxShadow: '0 0 0 rgba(0,0,0,0.3)',
                                            transition: { duration: 0.05 }
                                        }}
                                        transition={{ type: 'spring', stiffness: 700, damping: 25 }}
                                    >
                                        {k}
                                    </button>
                                ))}
                            </div>
                            <button 
                                onClick={handleHookSwitch} 
                                className={`w-full py-2 rounded font-bold text-xs ${connState === 'idle' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                TOGGLE LINE
                            </button>
                            
                            <div className="mt-4 border-t-2 border-zinc-400 pt-4">
                                <div className="text-[9px] text-center mb-2 font-black tracking-widest text-red-800">WARDIALER</div>
                                <input 
                                    type="text" 
                                    value={wardialerPrefix}
                                    onChange={(e) => setWardialerPrefix(e.target.value.replace(/\D/g, '').slice(0, 3))}
                                    placeholder="Area Code (e.g., 516)"
                                    disabled={wardialerActive}
                                    maxLength={3}
                                    className="w-full bg-black border border-zinc-500 text-green-400 px-2 py-1 text-[10px] rounded outline-none focus:border-green-500 mb-2 font-mono disabled:opacity-50"
                                />
                                <div className="text-[7px] text-zinc-500 mb-2 text-center">
                                    Try: 516, 212, 415, 718, 713, 305, 916
                                </div>
                                {wardialerActive ? (
                                    <>
                                        <div className="bg-black p-2 rounded mb-2">
                                            <div className="text-[8px] text-green-400 mb-1 font-mono">
                                                Scanning: {wardialerCurrent}
                                            </div>
                                            <div className="w-full bg-zinc-800 h-2 rounded-sm overflow-hidden border border-zinc-700">
                                                <div 
                                                    className="h-full bg-gradient-to-r from-red-600 to-red-400"
                                                    style={{width: `${wardialerProgress}%`}}
                                                />
                                            </div>
                                            <div className="text-[8px] text-zinc-400 mt-1">
                                                {wardialerProgress}% - Found: {wardialerFound.length}
                                            </div>
                                        </div>
                                        <button 
                                            onClick={stopWardialer}
                                            className="w-full py-2 rounded font-bold text-xs bg-red-700 text-white hover:bg-red-600"
                                        >
                                            STOP SCAN
                                        </button>
                                    </>
                                ) : (
                                    <button 
                                        onClick={() => startWardialer(wardialerPrefix)}
                                        disabled={wardialerPrefix.length !== 3}
                                        className="w-full py-2 rounded font-bold text-xs bg-red-800 text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        START SCAN
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* BLUE BOX (MF Tones) */}
                    {activeBox === 'blue' && (
                        <div className="w-56 bg-blue-800 border-4 border-blue-900 rounded p-4 shadow-xl relative">
                            <div className="absolute top-2 right-2 text-[8px] text-white opacity-50">2600HZ READY</div>
                            <div className="grid grid-cols-3 gap-3 mb-6">
                                {['1','2','3','4','5','6','7','8','9','KP','0','ST'].map(k => (
                                    <button 
                                        key={k} 
                                        onMouseDown={() => handleKeypad(k)} 
                                        className="w-12 h-12 bg-white rounded-full text-blue-900 font-black shadow-[0_4px_0_#ccc,0_6px_10px_rgba(0,0,0,0.2)]"
                                        whileHover={{ scale: 1.1, rotate: [0, -2, 2, 0] }}
                                        whileTap={{ 
                                            scale: 0.9, 
                                            y: 4,
                                            boxShadow: '0 0 0 #ccc, 0 2px 4px rgba(0,0,0,0.2)',
                                            transition: { duration: 0.1 }
                                        }}
                                        transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                                    >
                                        {k}
                                    </button>
                                ))}
                            </div>
                            <button 
                                onMouseDown={() => handleKeypad('2600')} 
                                className="w-full bg-red-600 text-white font-bold py-3 rounded shadow-[0_4px_0_#990000] mb-2 text-xs"
                                whileHover={{ scale: 1.02, boxShadow: '0 6px 0 #990000, 0 8px 15px rgba(153,0,0,0.3)' }}
                                whileTap={{ 
                                    scale: 0.98, 
                                    y: 4,
                                    boxShadow: '0 0 0 #990000, 0 2px 5px rgba(153,0,0,0.3)',
                                    transition: { duration: 0.1 }
                                }}
                            >
                                SEIZE TRUNK (2600Hz)
                            </button>
                            <div className="text-[8px] text-center text-blue-200">Sequence: 2600 -&gt; KP -&gt; Num -&gt; ST</div>
                        </div>
                    )}

                    {/* RED BOX (Coins) */}
                    {activeBox === 'red' && (
                        <div className="w-48 bg-red-800 border-4 border-red-900 rounded p-4 shadow-xl flex flex-col gap-4">
                            <div className="bg-black p-2 text-red-500 font-mono text-center border-2 border-red-950 text-xs">
                                PAYPHONE EMULATOR
                            </div>
                            <div className="flex justify-between">
                                <button 
                                    onClick={() => handleRedBoxCoin('nickel')} 
                                    className="w-12 h-12 rounded-full bg-zinc-400 border-2 border-zinc-500 text-[10px] font-bold shadow-[0_4px_8px_rgba(0,0,0,0.3),inset_0_2px_4px_rgba(255,255,255,0.3)] flex items-center justify-center"
                                    whileHover={{ scale: 1.1, rotate: [0, 5, -5, 0] }}
                                    whileTap={{ scale: 0.85, y: 2 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 10 }}
                                >
                                    5¢
                                </button>
                                <button 
                                    onClick={() => handleRedBoxCoin('dime')} 
                                    className="w-10 h-10 rounded-full bg-zinc-400 border-2 border-zinc-500 text-[10px] font-bold shadow-[0_4px_8px_rgba(0,0,0,0.3),inset_0_2px_4px_rgba(255,255,255,0.3)] flex items-center justify-center mt-1"
                                    whileHover={{ scale: 1.1, rotate: [0, 5, -5, 0] }}
                                    whileTap={{ scale: 0.85, y: 2 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 10 }}
                                >
                                    10¢
                                </button>
                                <button 
                                    onClick={() => handleRedBoxCoin('quarter')} 
                                    className="w-14 h-14 rounded-full bg-zinc-400 border-2 border-zinc-500 text-[10px] font-bold shadow-[0_4px_8px_rgba(0,0,0,0.3),inset_0_2px_4px_rgba(255,255,255,0.3)] flex items-center justify-center -mt-1"
                                    whileHover={{ scale: 1.1, rotate: [0, 5, -5, 0] }}
                                    whileTap={{ scale: 0.85, y: 2 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 10 }}
                                >
                                    25¢
                                </button>
                            </div>
                            <div className="text-[9px] text-center text-red-200 mt-2">
                                Simulates 1700Hz + 2200Hz ACTS tones.
                            </div>
                        </div>
                    )}

                </div>
            </div>

            {/* SIGINT STREAMING HUD OVERLAY */}
            {activeBuff && (
                <div className="absolute bottom-4 left-4 bg-purple-900/90 border-2 border-purple-500 px-4 py-2 rounded shadow-[0_0_20px_#a855f7] animate-pulse">
                    <div className="flex items-center gap-3">
                        <div className="w-3 h-3 bg-purple-400 rounded-full animate-ping"></div>
                        <div>
                            <div className="text-[10px] font-bold text-purple-200 uppercase tracking-wider">SIGINT_STREAMING</div>
                            <div className="text-xs text-white font-black">{activeBuff.title}</div>
                            <div className="text-[9px] text-purple-300">BUFF: {activeBuff.name}</div>
                            {activeBuff.expiresAt > Date.now() && (
                                <div className="text-[8px] text-purple-400">
                                    Expires: {Math.ceil((activeBuff.expiresAt - Date.now()) / 1000)}s
                                </div>
                            )}
                        </div>
                        {isPlayingSong && (
                            <div className="ml-2 flex gap-1">
                                {[...Array(3)].map((_, i) => (
                                    <div key={i} className="w-1 h-4 bg-purple-400 animate-pulse" style={{ animationDelay: `${i * 0.1}s` }}></div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    </div>
  );
};

export default PhreakingLab;
