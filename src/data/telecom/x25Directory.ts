import type { X25Pad, X25WardialerTarget } from '../../types/telecom';

/**
 * X.25 packet-switching network directory.
 *
 * PAD (Packet Assembler/Disassembler) dial-up numbers, their downstream hosts
 * (NUAs), the intel files exposed on each host, and the modem-pool prefixes the
 * wardialer can sweep. Moved verbatim out of components/PhreakingLab.tsx.
 */
export const X25_DIRECTORY: Record<string, X25Pad> = {
    "8003360437": {
        number: "8003360437",
        network: "telenet",
        name: "Telenet customer-service line (simulated PAD)",
        handshake: "double_enter",
        promptChar: "@",
        discoverable: true,
        targets: [
            {
                id: "gsfc",
                nua: "30122",
                entity: "NASA Goddard Space Flight Center",
                location: "Greenbelt, MD",
                system: "VAX/VMS 4.7",
                kind: "government",
                clearance: 2,
                banner: [
                    "GODDARD SPACE FLIGHT CENTER",
                    "VAX/VMS Version 4.7"
                ],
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
                            ">> Level {{LEVEL}} Hint: Buffer at 0x4A8C2000",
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
                            "  MOVL 0x12(AP), R0     ; <-- Level {{LEVEL}} vulnerability (VAX argument word)",
                            "  CMPL R0, #0xFF",
                            "  BEQL ERROR_HANDLER",
                            "",
                            ">> Level {{LEVEL}} Hint: Register manipulation",
                            ">> The privileged word at argument offset 0x12 is trusted unchecked",
                            ">> No bounds check before the kernel call"
                        ]
                    },
                    {
                        name: "PROJECTS.LST",
                        size: "8K",
                        date: "20-FEB-1989",
                        content: [
                            "Active Missions:",
                            "- COBE (Cosmic Background Explorer) [Pre-Launch]",
                            "- HST (Hubble Space Telescope) [Pre-Launch]",
                            "- TDRSS (Tracking & Data Relay)",
                            "- IUE (International Ultraviolet Explorer)"
                        ]
                    }
                ]
            },
            {
                id: "lbnl",
                nua: "41548",
                entity: "Lawrence Berkeley Laboratory",
                location: "Berkeley, CA",
                system: "BSD 4.3",
                kind: "university",
                clearance: 1,
                banner: [
                    "Lawrence Berkeley Laboratory",
                    "BSD UNIX 4.3 (lbl-csam)"
                ],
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
        name: "Tymnet local-access line (simulated PAD)",
        handshake: "terminal_identifier",
        promptChar: "",
        discoverable: true,
        targets: [
            {
                id: "nsn",
                nua: "nsn",
                entity: "NASA Science Network / SPAN composite (fictional)",
                location: "Distributed (simulated)",
                system: "SPAN/TCP-IP composite (fictional)",
                kind: "government",
                clearance: 2,
                banner: [
                    "NASA SCIENCE NETWORK / SPAN COMPOSITE (FICTIONAL)",
                    "Space Physics Analysis Network (simulated)",
                    "Node: JPL-EAST-1 (fictional stand-in)"
                ],
                heat: 18,
                achievement: "NSN_EXPLORER",
                welcomeMsg: [
                    "NASA SCIENCE NETWORK / SPAN COMPOSITE (FICTIONAL)",
                    "Space Physics Analysis Network (simulated)",
                    "Node: JPL-EAST-1 (fictional stand-in)",
                    ""
                ],
                files: [
                    {
                        name: "VOYAGER.DAT",
                        size: "28K",
                        date: "06-AUG-1989",
                        content: [
                            "Voyager 2 — Neptune Approach",
                            "Status: Pre-Encounter - Distance: 4.4 billion km",
                            "Neptune Encounter: scheduled 25-AUG-1989",
                            "Last Transmission: 23:14:08 UTC",
                            "Signal Strength: -161 dBm",
                            "",
                            "Mission Elapsed Time: 11 years, 11 months"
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
        name: "SprintNet stand-in (fictional PAD)",
        handshake: "terminal_type",
        promptChar: "TERMINAL>",
        discoverable: true,
        targets: [
            {
                id: "citibank",
                nua: "21255",
                entity: "Citibank International",
                location: "New York, NY",
                system: "IBM 3090 MVS",
                kind: "corporate",
                clearance: 3,
                banner: [
                    "CITIBANK INTERNATIONAL GATEWAY",
                    "IBM 3090 - MVS/ESA"
                ],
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
                            ">> Level {{LEVEL}} Hint: Transaction validation",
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
export const X25_WARDIALER_TARGETS: Record<string, X25WardialerTarget> = {
    "213620": { prefix: "213620", entity: "Jet Propulsion Laboratory", type: "modem_pool", response: "JPL DIAL-IN SYSTEM\r\nUsername:", hitRate: 0.02, achievement: "JPL_DISCOVERY" },
    "415857": { prefix: "415857", entity: "Hewlett-Packard Corp", type: "modem_pool", response: "HEWLETT-PACKARD 3000 MPE V\r\n:", hitRate: 0.03 },
    "301921": { prefix: "301921", entity: "NIST Time/Frequency", type: "modem_pool", response: "NIST ATOMIC CLOCK\r\n*tick* *tick* *tick*", hitRate: 0.05 },
    "212394": { prefix: "212394", entity: "NY Tandem Switch (MOD)", type: "modem_pool", response: "NYNEX 5ESS v5.2\r\n>", hitRate: 0.01, achievement: "MOD_TERRITORY" }
};
