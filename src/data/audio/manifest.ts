// GENERATED FILE - do not edit by hand.

import type { ProvenanceRecord } from '../archive/manifest';

export type LineType =
  | 'crossbar'
  | 'step'
  | 'ess'
  | 'digital'
  | 'operator'
  | 'ani'
  | 'ringback'
  | 'trunk-congestion'
  | 'blue-box'
  | 'red-box'
  | 'conference'
  | 'time-weather'
  | 'prank';

export type AudioAuditionStatus = 'verified' | 'unverified';

export interface AudioManifestEntry {
  id: string;
  path: string;
  lineType: LineType;
  durationSec: number;
  transcript: string;
  loopable: boolean;
  conference: boolean;
  auditionStatus: AudioAuditionStatus;
  duplicateOf?: string;
  derivedFrom?: string;
  provenance: ProvenanceRecord;
}

export const AUDIO_MANIFEST: AudioManifestEntry[] = [
  {
    "id": "2112",
    "path": "/audio/2112.mp3",
    "lineType": "digital",
    "durationSec": 5.694,
    "transcript": "Fictional conference 2112 (inspired by Vancouver 2111): crosstalk voices trading exploit chatter.",
    "loopable": true,
    "conference": false,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11",
      "sha256": "8e9178f06b245585e563d259d19681249c0eedea81218984fd7f4565a6d21082",
      "status": "reconstruction",
      "notes": "Purpose-made recording for the fictional conference 2112 easter egg (inspired by Vancouver 2111); original to the project archive. File is PCM audio with an .mp3 extension."
    }
  },
  {
    "id": "911-emergency",
    "path": "/audio/911_emergency.mp3",
    "lineType": "operator",
    "durationSec": 6.641,
    "transcript": "Synthesized dispatcher voice: 'Nine-one-one, what's your emergency?'",
    "loopable": false,
    "conference": false,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11",
      "sha256": "2ecca9d7383938b9863b42b17d666abf922607d71a985a6bb8322798a614a79a",
      "status": "reconstruction",
      "notes": "Purpose-made dispatcher voice clip for the 911 emergency-service easter egg."
    }
  },
  {
    "id": "rcmac",
    "path": "/audio/RCMAC.wav",
    "lineType": "operator",
    "durationSec": 6.773,
    "transcript": "Synthesized operator voice: 'Line is clear.'",
    "loopable": false,
    "conference": false,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11",
      "sha256": "7368044f170d733a79987f0eb94bd1350f6339d89c11d4023596671cb21c747f",
      "status": "reconstruction",
      "notes": "Purpose-made operator voice clip for the RCMAC coin-bypass script."
    }
  },
  {
    "id": "bbs-digital-logic",
    "path": "/audio/bbs_digital_logic.mp3",
    "lineType": "operator",
    "durationSec": 5.088,
    "transcript": "Digital Logic Data Service. Doors close at midnight.",
    "loopable": false,
    "conference": false,
    "auditionStatus": "verified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-13",
      "sha256": "c8f6b0ca57257e38b74b2b4b323a9ded9d350aef57db0124f0ab1dbd3bd659c2",
      "status": "reconstruction",
      "notes": "Original synthetic TTS (Microsoft Edge neural voice en-US-ChristopherNeural) board-system stinger for Digital Logic's Data Service; no third-party audio. Owner audition 2026-12-13: approved."
    }
  },
  {
    "id": "bbs-free-world-ii",
    "path": "/audio/bbs_free_world_ii.mp3",
    "lineType": "operator",
    "durationSec": 5.592,
    "transcript": "Free World Two. All users must register with a valid handle.",
    "loopable": false,
    "conference": false,
    "auditionStatus": "verified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-13",
      "sha256": "ef74fe12dab1c5025bda20fba86b55a1a70d2267374981c7fa9d0309841a1ef9",
      "status": "reconstruction",
      "notes": "Original synthetic TTS (Microsoft Edge neural voice en-US-ChristopherNeural) board-system stinger for The Free World II; no third-party audio. Owner audition 2026-12-13: approved."
    }
  },
  {
    "id": "bbs-metal-shop-brewery",
    "path": "/audio/bbs_metal_shop_brewery.mp3",
    "lineType": "operator",
    "durationSec": 6.984,
    "transcript": "Metal Shop Brewery. Ratio check pending. Upload before you download.",
    "loopable": false,
    "conference": false,
    "auditionStatus": "verified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-13",
      "sha256": "8271c1a16a95ce03d7dc6b1dc2b90b20842139788c0a32126615107542822031",
      "status": "reconstruction",
      "notes": "Original synthetic TTS (Microsoft Edge neural voice en-US-ChristopherNeural) board-system stinger for Metal Shop Brewery; no third-party audio. Owner audition 2026-12-13: approved."
    }
  },
  {
    "id": "bbs-osuny",
    "path": "/audio/bbs_osuny.mp3",
    "lineType": "operator",
    "durationSec": 8.352,
    "transcript": "O S U N Y. Ohio Scientific. Revival node. The old machine still answers.",
    "loopable": false,
    "conference": false,
    "auditionStatus": "verified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-13",
      "sha256": "3ede657e8c7539250b5c945ec93cf868b50ad59ac6839f5cecd0eacf6f090fc7",
      "status": "reconstruction",
      "notes": "Original synthetic TTS (Microsoft Edge neural voice en-US-ChristopherNeural) board-system stinger for OSUNY; no third-party audio. Owner audition 2026-12-13: approved."
    }
  },
  {
    "id": "bbs-phantasie-realm",
    "path": "/audio/bbs_phantasie_realm.mp3",
    "lineType": "operator",
    "durationSec": 5.616,
    "transcript": "Phantasie Realm. This board is not responsible for lost files.",
    "loopable": false,
    "conference": false,
    "auditionStatus": "verified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-13",
      "sha256": "f2dfd865dd37df3f2dec1e813bbf21f1de401f1bd42b541e39527b2fcc862569",
      "status": "reconstruction",
      "notes": "Original synthetic TTS (Microsoft Edge neural voice en-US-ChristopherNeural) board-system stinger for Phantasie Realm; no third-party audio. Owner audition 2026-12-13: approved."
    }
  },
  {
    "id": "bbs-phreak-klass-2600",
    "path": "/audio/bbs_phreak_klass_2600.mp3",
    "lineType": "operator",
    "durationSec": 6.193,
    "transcript": "Phreak Class Room twenty six hundred. Lesson one: the tone is the key.",
    "loopable": false,
    "conference": false,
    "auditionStatus": "verified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-13",
      "sha256": "ddc702529cd9785b4d99e64418614c31368cbd12739d803e5615d014e0b0a592",
      "status": "reconstruction",
      "notes": "Original synthetic TTS (Microsoft Edge neural voice en-US-ChristopherNeural) board-system stinger for Phreak Klass Room 2600; no third-party audio. Owner audition 2026-12-13: approved."
    }
  },
  {
    "id": "bbs-pirate-80",
    "path": "/audio/bbs_pirate_80.mp3",
    "lineType": "operator",
    "durationSec": 6.528,
    "transcript": "Pirate Eighty. Double DOS shelf. No credit, no download.",
    "loopable": false,
    "conference": false,
    "auditionStatus": "verified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-13",
      "sha256": "7674d8fb61b5087407dcdf306b41b910ae53157d36cfbeac118afc4c2bf0e4e8",
      "status": "reconstruction",
      "notes": "Original synthetic TTS (Microsoft Edge neural voice en-US-ChristopherNeural) board-system stinger for Pirate 80; no third-party audio. Owner audition 2026-12-13: approved."
    }
  },
  {
    "id": "bbs-plovernet",
    "path": "/audio/bbs_plovernet.mp3",
    "lineType": "operator",
    "durationSec": 6.912,
    "transcript": "Plover Net. Carrier three hundred. New user, wait for validation.",
    "loopable": false,
    "conference": false,
    "auditionStatus": "verified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-13",
      "sha256": "f05e46c069d6754488de7644d095a7714f94ec409376def531c78a7b37fb67ff",
      "status": "reconstruction",
      "notes": "Original synthetic TTS (Microsoft Edge neural voice en-US-ChristopherNeural) board-system stinger for Plovernet; no third-party audio. Owner audition 2026-12-13: approved."
    }
  },
  {
    "id": "bbs-private-sector",
    "path": "/audio/bbs_private_sector.mp3",
    "lineType": "operator",
    "durationSec": 6.816,
    "transcript": "Private Sector. The line was reported down. Leave a message for the sysop.",
    "loopable": false,
    "conference": false,
    "auditionStatus": "verified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-13",
      "sha256": "a985dc749c24df1588857ca439fa6e16df28b40eed2bbf4d7356b72749577e08",
      "status": "reconstruction",
      "notes": "Original synthetic TTS (Microsoft Edge neural voice en-US-ChristopherNeural) board-system stinger for The Private Sector; no third-party audio. Owner audition 2026-12-13: approved."
    }
  },
  {
    "id": "bbs-shadowspawn",
    "path": "/audio/bbs_shadowspawn.mp3",
    "lineType": "operator",
    "durationSec": 5.305,
    "transcript": "Shadow Spawn. New accounts require voice verification.",
    "loopable": false,
    "conference": false,
    "auditionStatus": "verified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-13",
      "sha256": "66d7e941cde8171053ff8f73fa662a325384b609bfd13bfb8652e7cccbcdbbdc",
      "status": "reconstruction",
      "notes": "Original synthetic TTS (Microsoft Edge neural voice en-US-ChristopherNeural) board-system stinger for ShadowSpawn; no third-party audio. Owner audition 2026-12-13: approved."
    }
  },
  {
    "id": "busysound",
    "path": "/audio/busysound.mp3",
    "lineType": "trunk-congestion",
    "durationSec": 3.094,
    "transcript": "Fast busy (reorder) tone signalling no available route.",
    "loopable": true,
    "conference": false,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11",
      "sha256": "5b594233efee4f84bda7b1146e03cbda803aebd88015d51b65664d29d0f7b471",
      "status": "reconstruction",
      "notes": "Purpose-made fast-busy (reorder) tone loop for invalid dials."
    }
  },
  {
    "id": "carrier-tone",
    "path": "/audio/carrier_tone.mp3",
    "lineType": "digital",
    "durationSec": 28.692,
    "transcript": "Steady modem carrier tone with line noise.",
    "loopable": true,
    "conference": false,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11",
      "sha256": "ba1716e41d813d211b89f7cecdd07d85fcd27a3f01acce3d37c937fc2dc1a01d",
      "status": "reconstruction",
      "notes": "Purpose-made modem carrier tone loop."
    }
  },
  {
    "id": "doorbell-ani-failures-1974-77",
    "path": "/audio/doorbell/doorbell-ani-failures-1974-77-loop.mp3",
    "lineType": "ani",
    "durationSec": 180.036,
    "transcript": "Narrated 'Sounds of Long Distance' programme on DDD from #1 crossbar, ANI failures, and NX1 sounds, 1974-77.",
    "loopable": true,
    "conference": false,
    "auditionStatus": "verified",
    "provenance": {
      "sourceUrl": "https://evan-doorbell.com/wp-content/uploads/LD09.mp3",
      "sourceName": "Evan Doorbell's Phone Tapes - Production Tapes: The Sounds of Long Distance Series",
      "rightsHolder": "Evan Doorbell",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11T23:55:30Z",
      "sha256": "0f6554fce0a7f5ded409397b85b4ebb8a8ebf53e74d991cd06a24ceab4b9e48d",
      "status": "historical",
      "notes": "Production Tapes, album The Sounds of Long Distance Series, track LD09, listed 32:09. Source description: \"The Sounds of Long Distance, pgm. 9: DDD from #1 Crossbar, ANI Failures, NX1 Sounds (1974-1977)\". Narrated programme; not a continuous ambient loop. Committed game asset: 180s loopable excerpt (start 874s) cut with ffmpeg. Source URL: https://evan-doorbell.com/wp-content/uploads/LD09.mp3. The exact excerpt segment was not auditioned, but the source is dedicated to this line type. Permission basis: Evan Doorbell free-redistribution statement. Owner audition 2026-12-13: approved."
    }
  },
  {
    "id": "doorbell-conference-0132y-01-atlanta-ais-1978",
    "path": "/audio/doorbell/doorbell-conference-0132y-01-atlanta-ais-1978.mp3",
    "lineType": "conference",
    "durationSec": 1726.588,
    "transcript": "Doorbell Tape 0132Y_01, 'Atlanta AIS Special localities reports' (late 1978 or early 1979): Palmetto busy-signal conference and surrounding recordings.",
    "loopable": true,
    "conference": true,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "https://www.evan-doorbell.com/files/01/0132Y_01.mp3",
      "sourceName": "Evan Doorbell's Phone Tapes - Raw Tapes: Conferences",
      "rightsHolder": "Evan Doorbell",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-14T22:29:00Z",
      "sha256": "f789e1aeb052b528cf639677e8fbb753e08adcf9a6accc072524113117cfbc3c",
      "status": "historical",
      "notes": "Raw Tapes Conferences entry: Tape 0132Y_01, 'Atlanta AIS Special localities reports', late 1978 or early 1979; the page description also notes a Palmetto busy signal used as a Sputnik conference. Owner-selected splice for the 916 bridge: playable clip starts at source 2:31 (151s) and runs to the end of the tape. Source URL: https://www.evan-doorbell.com/files/01/0132Y_01.mp3. Permission basis: Evan Doorbell free-redistribution statement."
    }
  },
  {
    "id": "doorbell-conference-471-far-rockaway-1974",
    "path": "/audio/doorbell/doorbell-conference-471-far-rockaway-1974.mp3",
    "lineType": "conference",
    "durationSec": 277.291,
    "transcript": "Far Rockaway, NY, 1974 telephone conference. Source description: \"471 Conference in Far Rockaway, NY (1974)\".",
    "loopable": true,
    "conference": true,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "https://evan-doorbell.com/wp-content/uploads/471conf.mp3",
      "sourceName": "Evan Doorbell's Phone Tapes - Production Tapes: Telephone Conferences",
      "rightsHolder": "Evan Doorbell",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11T23:55:30Z",
      "sha256": "abb7bde38f032f1e6bd7458489da03e7bd7c40f8299cf39bab5513348baa4ca8",
      "status": "historical",
      "notes": "Production Tapes, album Telephone Conferences, track 471conf, listed 19:33. Owner audition: Evan's narration runs 0-1:04 and 3:48-17:40. Playable clip is the conference audio spliced from 1:04-3:48 and 17:40-end (the narration block is removed; the full source remains in provenance). Participants are unidentified; the recording is distributed by the rights holder. Permission basis: Evan Doorbell free-redistribution statement."
    }
  },
  {
    "id": "doorbell-conference-5167-hempstead-1971",
    "path": "/audio/doorbell/doorbell-conference-5167-hempstead-1971.mp3",
    "lineType": "conference",
    "durationSec": 1738.796,
    "transcript": "April 1971 Hempstead 5167 'N' recording conference. Source description: \"Raw Tape 732 - Hempstead 5167 'N' Recording Conference, April 1971\".",
    "loopable": true,
    "conference": true,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "https://evan-doorbell.com/wp-content/uploads/RawTape0732.mp3",
      "sourceName": "Evan Doorbell's Phone Tapes - Production Tapes: Miscellaneous and Media",
      "rightsHolder": "Evan Doorbell",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11T23:55:30Z",
      "sha256": "ebf1a7eb696ddd01562afd7c698be07f9137807e926c9d8e1cfe495ef437aee7",
      "status": "historical",
      "notes": "Production Tapes, album Miscellaneous and Media, track RawTape0732, listed 31:00. Full conference recording; the raw-tapes Conferences page lists the same tape as 0732. Participants are unidentified; the recording is distributed by the rights holder. Can sit on a held conference line. Playable clip starts after the 2:01 narration intro (source 2:01); the narration remains in the full source, not the playable clip. Permission basis: Evan Doorbell free-redistribution statement."
    }
  },
  {
    "id": "doorbell-conference-delta762-1978-part1",
    "path": "/audio/doorbell/doorbell-conference-delta762-1978-part1.mp3",
    "lineType": "conference",
    "durationSec": 1229.911,
    "transcript": "Part 1 of a December 1978 Delta 762-3 conference (two different evenings). Source description: \"Delta 762 3 Conference (2 different evenings)\".",
    "loopable": true,
    "conference": true,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "https://www.evan-doorbell.com/files/00/0096v2_01.mp3",
      "sourceName": "Evan Doorbell's Phone Tapes - Raw Tapes: Conferences",
      "rightsHolder": "Evan Doorbell",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11T23:55:30Z",
      "sha256": "408f19201efcfc49e9845939dce3d1326cda5b76a88734e4c55a95e4fd171522",
      "status": "historical",
      "notes": "Raw Tapes Conferences entry: '0096 ... December 1978 Delta 762 3 Conference (2 different evenings)'. Part 1 of 2; part 2 is doorbell-conference-delta762-1978-part2. Playable clip starts after the 6:00 narration intro (source 6:00); the narration remains in the full source, not the playable clip. Participants are unidentified; the recording is distributed by the rights holder. Permission basis: Evan Doorbell free-redistribution statement."
    }
  },
  {
    "id": "doorbell-conference-delta762-1978-part2",
    "path": "/audio/doorbell/doorbell-conference-delta762-1978-part2.mp3",
    "lineType": "conference",
    "durationSec": 1859.872,
    "transcript": "Part 2 of the December 1978 Delta 762-3 conference; source description: \"Delta 762 3 Conference (2 different evenings)\".",
    "loopable": true,
    "conference": true,
    "auditionStatus": "verified",
    "provenance": {
      "sourceUrl": "https://www.evan-doorbell.com/files/00/0096v2_02.mp3",
      "sourceName": "Evan Doorbell's Phone Tapes - Raw Tapes: Conferences",
      "rightsHolder": "Evan Doorbell",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11T23:55:30Z",
      "sha256": "359887397fb50a7dd8fec450586973893a9894acc2b5cfdc4080dfd4abd7d47d",
      "status": "historical",
      "notes": "Raw Tapes Conferences entry: '0096 ... December 1978 Delta 762 3 Conference (2 different evenings)'. Part 2 of 2; part 1 is doorbell-conference-delta762-1978-part1. Full conference recording. Participants are unidentified; the recording is distributed by the rights holder. Committed as the full conference recording (no excerpt). Permission basis: Evan Doorbell free-redistribution statement. Owner audition 2026-12-13: approved."
    }
  },
  {
    "id": "doorbell-crossbar-judson6-1978",
    "path": "/audio/doorbell/doorbell-crossbar-judson6-1978-loop.mp3",
    "lineType": "crossbar",
    "durationSec": 180.036,
    "transcript": "1978 raw tape of calls through the JUdson 6 #1 crossbar office, West 50th Street, Manhattan.",
    "loopable": true,
    "conference": false,
    "auditionStatus": "verified",
    "provenance": {
      "sourceUrl": "https://www.evan-doorbell.com/files/00/0002A_01.mp3",
      "sourceName": "Evan Doorbell's Phone Tapes - Raw Tapes: New York Preservation",
      "rightsHolder": "Evan Doorbell",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11T23:55:30Z",
      "sha256": "f623d1a0e0c2260e1b2b738f484db2b3910a128a87bd960efedff7276ed1ad3d",
      "status": "historical",
      "notes": "Source page lists '0002A ... Side A - JUdson 6 #1 Crossbar (West 50th Street Manhattan)', 1978. This is part 1 of a two-part raw tape; part 2 was not downloaded. Raw Tapes are described by the site as unnarrated. Classification is from the source description, not auditioned; incidental voice or room noise possible. Committed game asset: 180s loopable excerpt (start 568s) cut with ffmpeg. Source URL: https://www.evan-doorbell.com/files/00/0002A_01.mp3. The exact excerpt segment was not auditioned, but the source is dedicated to this line type. Permission basis: Evan Doorbell free-redistribution statement. Owner audition 2026-12-13: approved."
    }
  },
  {
    "id": "doorbell-digital-cleveland-dms-1983",
    "path": "/audio/doorbell/doorbell-digital-cleveland-dms-1983-loop.mp3",
    "lineType": "digital",
    "durationSec": 180.036,
    "transcript": "October 1983 North Georgia phone trip including the 404-865 Cleveland GA DMS office.",
    "loopable": true,
    "conference": false,
    "auditionStatus": "verified",
    "provenance": {
      "sourceUrl": "https://www.evan-doorbell.com/files/07/0780_01.mp3",
      "sourceName": "Evan Doorbell's Phone Tapes - Raw Tapes: Georgia Phone Trips",
      "rightsHolder": "Evan Doorbell",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11T23:55:30Z",
      "sha256": "ac30df0e013708afb7b43973889de02af00e0674e95fa3111696ccc45d9ec3b4",
      "status": "historical",
      "notes": "Source page lists '0780 Part 1 Part 2 ... October 1983 Phone Trip to the North Georgia Mountains ... 404-265 Dawsonville GA, 404-865 Cleveland GA DMS, 404-947 Batesville GA, 404-896 Hiawassee GA, 704-389 Hayesville NC'. This is part 1 of 2; part 2 was not downloaded. The DMS segment's position within the tape was not auditioned. Raw tape; incidental voice possible. Committed game asset: 180s loopable excerpt (start 480s) cut with ffmpeg. Source URL: https://www.evan-doorbell.com/files/07/0780_01.mp3. The excerpt segment was not auditioned; line-type content is inferred from the source page. Permission basis: Evan Doorbell free-redistribution statement. Owner audition 2026-12-13: approved."
    }
  },
  {
    "id": "doorbell-ess-1a-centrex-1983",
    "path": "/audio/doorbell/doorbell-ess-1a-centrex-1983-loop.mp3",
    "lineType": "ess",
    "durationSec": 180.01,
    "transcript": "Highlights programme on 1A ESS Centrex quirks, 1982-83; source description: \"The (1A ESS) Centrex Quirks of '83, Highlights\".",
    "loopable": true,
    "conference": false,
    "auditionStatus": "verified",
    "provenance": {
      "sourceUrl": "https://evan-doorbell.com/wp-content/uploads/CentrexQuirksHighlights.mp3",
      "sourceName": "Evan Doorbell's Phone Tapes - Production Tapes: Miscellaneous and Media",
      "rightsHolder": "Evan Doorbell",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11T23:55:30Z",
      "sha256": "9a132610ce2fb6a72abf6d635ca6fe0b86deec514d6247fcf0714b5ba9ea4a66",
      "status": "historical",
      "notes": "Production Tapes, album Miscellaneous and Media, track CentrexQuirksHighlights, listed 10:18. Source description: \"The (1A ESS) Centrex Quirks of '83, Highlights\". Narrated highlights programme; not a continuous ambient loop. A full four-part Centrex Quirks series exists but was not downloaded. Committed game asset: 180s loopable excerpt (start 218s) cut with ffmpeg. Source URL: https://evan-doorbell.com/wp-content/uploads/CentrexQuirksHighlights.mp3. The exact excerpt segment was not auditioned, but the source is dedicated to this line type. Permission basis: Evan Doorbell free-redistribution statement. Owner audition 2026-12-13: approved."
    }
  },
  {
    "id": "doorbell-operator-intercept-1975",
    "path": "/audio/doorbell/doorbell-operator-intercept-1975-loop.mp3",
    "lineType": "operator",
    "durationSec": 180.036,
    "transcript": "1975 recording including a Manhattan intercept operator talking to a friend.",
    "loopable": true,
    "conference": false,
    "auditionStatus": "verified",
    "provenance": {
      "sourceUrl": "https://www.evan-doorbell.com/files/01/0164A_01.mp3",
      "sourceName": "Evan Doorbell's Phone Tapes - Raw Tapes: Main Group: New York",
      "rightsHolder": "Evan Doorbell",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11T23:55:30Z",
      "sha256": "f31f0314cb6cf47507703ed0fab0b4621256477244a5ed6da36b85426536264e",
      "status": "historical",
      "notes": "Source page lists '0164A ... 1975 212-923 panel (west 176th street Manhattan); Manhattan intercept operator talking to friend; Minneapolis AIS special announcement 97 (noisy); Bell System answering machine in Long Beach repair bureau; Tennessee office code (901-239) ...'. This is part 1 of 2; part 2 was not downloaded. The operator segment's position within the tape was not auditioned. Raw tape; incidental voice possible. Committed game asset: 180s loopable excerpt (start 600s) cut with ffmpeg. Source URL: https://www.evan-doorbell.com/files/01/0164A_01.mp3. The excerpt segment was not auditioned; line-type content is inferred from the source page. Permission basis: Evan Doorbell free-redistribution statement. Owner audition 2026-12-13: approved."
    }
  },
  {
    "id": "doorbell-prank-dom-tuffy-1",
    "path": "/audio/doorbell/doorbell-prank-dom-tuffy-1.mp3",
    "lineType": "prank",
    "durationSec": 397.971,
    "transcript": "Dom Tuffy prank call to his office (1974 satire); source description: \"Dom Tuffy calls his office\".",
    "loopable": false,
    "conference": false,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "https://evan-doorbell.com/wp-content/uploads/Dom_Tuffy_1.mp3",
      "sourceName": "Evan Doorbell's Phone Tapes - Production Tapes: Parodies & Joke Lines",
      "rightsHolder": "Evan Doorbell",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11T23:55:30Z",
      "sha256": "fa36f527e779b593ebece3dc352e4a975a1974e2054997f5a10695fa8304c0ba",
      "status": "historical",
      "notes": "Production Tapes, album Parodies & Joke Lines, track Dom_Tuffy_1, listed 6:38. Source description: \"Dom Tuffy calls his office\". Evan Doorbell production; prank-call satire. Narrated programme; not a continuous ambient loop. Committed as the full prank recording (no excerpt). Permission basis: Evan Doorbell free-redistribution statement."
    }
  },
  {
    "id": "doorbell-prank-z-joke-line-p3",
    "path": "/audio/doorbell/doorbell-prank-z-joke-line-p3.mp3",
    "lineType": "prank",
    "durationSec": 523.919,
    "transcript": "Programme 3 about the Los Angeles 'Z' joke line, early 1970s; source description: \"The 'Z' joke line pgm 3, early 1970s\".",
    "loopable": false,
    "conference": false,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "https://evan-doorbell.com/wp-content/uploads/Zp3.mp3",
      "sourceName": "Evan Doorbell's Phone Tapes - Production Tapes: Parodies & Joke Lines",
      "rightsHolder": "Evan Doorbell",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11T23:55:30Z",
      "sha256": "4e0e0ef6a00c6eb64de2799d2ce7bb25917fa5e0d1f3114d8a6afeec76afe2cb",
      "status": "historical",
      "notes": "Production Tapes, album Parodies & Joke Lines, track Zp3, listed 8:44. Source description: \"The 'Z' joke line pgm 3, early 1970s\". Programme about/recording of a third-party joke line; no third-party creator is credited on the source page. Narrated programme; not a continuous ambient loop. Committed as the full prank recording (no excerpt). Permission basis: Evan Doorbell free-redistribution statement."
    }
  },
  {
    "id": "doorbell-red-box-coin-control-1975-78",
    "path": "/audio/doorbell/doorbell-red-box-coin-control-1975-78-loop.mp3",
    "lineType": "red-box",
    "durationSec": 180.036,
    "transcript": "Narrated programme on local coin control in the 1970s, including coin collect/return, 1975-78 and 2001.",
    "loopable": true,
    "conference": false,
    "auditionStatus": "verified",
    "provenance": {
      "sourceUrl": "https://evan-doorbell.com/wp-content/uploads/CoinControl.mp3",
      "sourceName": "Evan Doorbell's Phone Tapes - Production Tapes: August 1976 Mid-Atlantic Phone Trip",
      "rightsHolder": "Evan Doorbell",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11T23:55:30Z",
      "sha256": "12832ca94b82cbe6b5557da9b7b1a25b2c2844c7fc555b90a613a40887bc2f03",
      "status": "historical",
      "notes": "Production Tapes, album August 1976 Mid-Atlantic Phone Trip, track CoinControl, listed 44:56. Source description: \"Local Coin Control in the 1970s (1975-1978, 2001)\". Narrated programme on coin collect/return and local coin control; not a continuous ambient loop. Committed game asset: 180s loopable excerpt (start 1258s) cut with ffmpeg. Source URL: https://evan-doorbell.com/wp-content/uploads/CoinControl.mp3. The exact excerpt segment was not auditioned, but the source is dedicated to this line type. Permission basis: Evan Doorbell free-redistribution statement. Owner audition 2026-12-13: approved."
    }
  },
  {
    "id": "doorbell-ringback-bell-vs-independent",
    "path": "/audio/doorbell/doorbell-ringback-bell-vs-independent-loop.mp3",
    "lineType": "ringback",
    "durationSec": 180.036,
    "transcript": "Narrated comparison of Bell System and independent ringback tones, 1970-87.",
    "loopable": true,
    "conference": false,
    "auditionStatus": "verified",
    "provenance": {
      "sourceUrl": "https://evan-doorbell.com/wp-content/uploads/Bell-IndepRings.mp3",
      "sourceName": "Evan Doorbell's Phone Tapes - Production Tapes: Overviews of the Analog Network",
      "rightsHolder": "Evan Doorbell",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11T23:55:30Z",
      "sha256": "f28b75e5356fb1933a936b2874c83e040dad62a80361d68c8d45d5735d39d74c",
      "status": "historical",
      "notes": "Production Tapes, album Overviews of the Analog Network, track Bell-IndepRings, listed 36:30. Source description: \"Comparison of Bell vs. Independent Rings - 1970 to 1987\". Narrated comparison programme; not a continuous ambient loop. Committed game asset: 180s loopable excerpt (start 1005s) cut with ffmpeg. Source URL: https://evan-doorbell.com/wp-content/uploads/Bell-IndepRings.mp3. The exact excerpt segment was not auditioned, but the source is dedicated to this line type. Permission basis: Evan Doorbell free-redistribution statement. Owner audition 2026-12-13: approved."
    }
  },
  {
    "id": "doorbell-step-indio-1974",
    "path": "/audio/doorbell/doorbell-step-indio-1974-loop.mp3",
    "lineType": "step",
    "durationSec": 180.036,
    "transcript": "Narrated programme demonstrating the GTE step-by-step office in Indio, California, summer 1974.",
    "loopable": true,
    "conference": false,
    "auditionStatus": "verified",
    "provenance": {
      "sourceUrl": "https://evan-doorbell.com/wp-content/uploads/SoCal3-Indio.mp3",
      "sourceName": "Evan Doorbell's Phone Tapes - Production Tapes: Various Phone Trips",
      "rightsHolder": "Evan Doorbell",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11T23:55:30Z",
      "sha256": "1228b2bd672e75a233cf973f85dd88032505491de45a68ea572d32532f82bb3d",
      "status": "historical",
      "notes": "Production Tapes, album Various Phone Trips, track SoCal3-Indio, listed 7:02. Source page: https://evan-doorbell.com/production/. Narrated programme, not a continuous ambient loop. Part 3 of the Southern California phone trips. Committed game asset: 180s loopable excerpt (start 121s) cut with ffmpeg. Source URL: https://evan-doorbell.com/wp-content/uploads/SoCal3-Indio.mp3. The exact excerpt segment was not auditioned, but the source is dedicated to this line type. Permission basis: Evan Doorbell free-redistribution statement. Owner audition 2026-12-13: approved."
    }
  },
  {
    "id": "doorbell-time-weather-936-1976",
    "path": "/audio/doorbell/doorbell-time-weather-936-1976-loop.mp3",
    "lineType": "time-weather",
    "durationSec": 300.042,
    "transcript": "Raw August 1976 tape including old and new New York 936 weather and intercept announcements, plus Panel/ESS calls; source description.",
    "loopable": true,
    "conference": false,
    "auditionStatus": "verified",
    "provenance": {
      "sourceUrl": "https://www.evan-doorbell.com/files/gb/GBM41-1-01.mp3",
      "sourceName": "Evan Doorbell's Phone Tapes - Raw Tapes: Main Group: New York",
      "rightsHolder": "Evan Doorbell",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11T23:55:30Z",
      "sha256": "d6c66ac89a5bbd06f3a39eff54dfed4c2a58361dbfa003fc5649f0b791fad7c6",
      "status": "historical",
      "notes": "Source page lists GBM41-1-01, August 1976: 'West 73rd street Panel calling Hempstead SD and Deer Park ESS demonstrator Old and new New York area 936 weather New 936 intercept announcements Calls to New York City via Deer Park crossbar tandem dialed on Deer Park ESS demonstrator'. Single raw tape; the 936 weather segment's position was not auditioned. Raw tape; incidental voice possible. Committed game asset: 300s loopable excerpt (start 1006s) cut with ffmpeg. Source URL: https://www.evan-doorbell.com/files/gb/GBM41-1-01.mp3. The excerpt segment was not auditioned; line-type content is inferred from the source page. Permission basis: Evan Doorbell free-redistribution statement. Owner audition 2026-12-13: approved."
    }
  },
  {
    "id": "doorbell-trunk-busy-tones-1971-73",
    "path": "/audio/doorbell/doorbell-trunk-busy-tones-1971-73-loop.mp3",
    "lineType": "trunk-congestion",
    "durationSec": 175,
    "transcript": "Busy and ring tones from a narrated 1971-73 program.",
    "loopable": true,
    "conference": false,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "https://evan-doorbell.com/wp-content/uploads/RingBusy01.mp3",
      "sourceName": "Evan Doorbell's Phone Tapes - Production Tapes: Miscellaneous and Media",
      "rightsHolder": "Evan Doorbell",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11T23:55:30Z",
      "sha256": "3bbc8ad60b0113cb8ffc57d5307093a2c47294ecc67a54f4202ec15e4909e720",
      "status": "historical",
      "notes": "Production Tapes, album Miscellaneous and Media, track RingBusy01, listed 10:17. Source description: \"Ring and Busy Tones in North America, a 1970s Narration, 1971-73\". The file covers ring tones as well as busy tones; classified trunk-congestion for its busy-tone material. Whether it includes a specific trunk/reorder recording was not auditioned. Narrated programme; not a continuous ambient loop. Committed game asset: 175s loopable excerpt (start 235s; the first 5 s of the previous 230s excerpt was narration and was trimmed at the owner's request) cut with ffmpeg. Source URL: https://evan-doorbell.com/wp-content/uploads/RingBusy01.mp3. The exact excerpt segment was not auditioned, but the source is dedicated to this line type. Permission basis: Evan Doorbell free-redistribution statement."
    }
  },
  {
    "id": "fbiopenup",
    "path": "/audio/fbiopenup.mp3",
    "lineType": "operator",
    "durationSec": 7.508,
    "transcript": "Synthesized law-enforcement voice: 'FBI, open up!' (raid sting).",
    "loopable": false,
    "conference": false,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11",
      "sha256": "cc73088758347a77e23c024a93448645e63045cb160bd59bd48a8a39610f9cdc",
      "status": "reconstruction",
      "notes": "Purpose-made law-enforcement raid voice clip used by the FBI/Secret Service raid sting."
    }
  },
  {
    "id": "hardline",
    "path": "/audio/hardline.mp3",
    "lineType": "operator",
    "durationSec": 6.104,
    "transcript": "Synthesized voice over line noise: hardline established; trace detected.",
    "loopable": false,
    "conference": false,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11",
      "sha256": "ef8a68a34f4408646dc6ad80a018e12630aad6ded0e44c6c7ba40f8221f62961",
      "status": "reconstruction",
      "notes": "Purpose-made Matrix hardline escape voice clip."
    }
  },
  {
    "id": "heat-reset",
    "path": "/audio/heat_reset.mp3",
    "lineType": "operator",
    "durationSec": 6.064,
    "transcript": "Synthesized telephone voice: heat reset accepted; compliance zeroed.",
    "loopable": false,
    "conference": false,
    "auditionStatus": "verified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach original audio (generated TTS)",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11",
      "sha256": "936fc3fed11d5224873c8ab26852017d2f30d19dae921930b464b190178a2944",
      "status": "reconstruction",
      "notes": "Original purpose-made TTS clip generated for the game with ffmpeg telephone EQ; owner auditioned and approved it on 2026-12-11."
    }
  },
  {
    "id": "jenny",
    "path": "/audio/jenny.mp3",
    "lineType": "prank",
    "durationSec": 232.369,
    "transcript": "'867-5309/Jenny' by Tommy Tutone (1981); telephone-number jukebox track.",
    "loopable": false,
    "conference": false,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Vendored commercial recording",
      "rightsHolder": "Tommy Tutone / Columbia Records",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "2708eb2516c9c613eaa8e8c0a71210b0b23baad937d8a723d733287a9a280963",
      "status": "historical",
      "notes": "Commercial recording of '867-5309/Jenny' by Tommy Tutone (1981), vendored in the original project snapshot for the 867-5309 jukebox easter egg. Rights remain with the artist and label."
    }
  },
  {
    "id": "modem-2400",
    "path": "/audio/modem_2400.mp3",
    "lineType": "digital",
    "durationSec": 26,
    "transcript": "2400-baud modem answer tone and handshake.",
    "loopable": true,
    "conference": false,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "https://www.soundjay.com/",
      "sourceName": "SoundJay.com Sound Effects",
      "rightsHolder": "SoundJay.com",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11",
      "sha256": "16532744a68fc1ca8c8794222e4c743e1b5f2dd91eb694baf33c1c167a3fa143",
      "status": "reconstruction",
      "notes": "Stock modem sound effect identified by the file's ID3 tags; vendored in the original project snapshot."
    }
  },
  {
    "id": "modem-300",
    "path": "/audio/modem_300.mp3",
    "lineType": "digital",
    "durationSec": 29.304,
    "transcript": "300-baud acoustic-coupler modem handshake.",
    "loopable": true,
    "conference": false,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11",
      "sha256": "7bb0820f992861e3af7568c6e1407f8d61a965480f089d9c585faa5a7c747e4b",
      "status": "reconstruction",
      "notes": "Purpose-made 300-baud acoustic-coupler modem handshake clip."
    }
  },
  {
    "id": "norad-handshake",
    "path": "/audio/norad_handshake.mp3",
    "lineType": "digital",
    "durationSec": 5.974,
    "transcript": "Synthesized NORAD line: spoken authentication and encrypted handshake traffic.",
    "loopable": true,
    "conference": false,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11",
      "sha256": "8493653255f28c6990a9f8628f0131e6458f2fe1bb374a29240fdc8f56145c23",
      "status": "reconstruction",
      "notes": "Purpose-made NORAD encrypted-line handshake voice clip."
    }
  },
  {
    "id": "nsa-intercept",
    "path": "/audio/nsa_intercept.mp3",
    "lineType": "operator",
    "durationSec": 7.348,
    "transcript": "Synthesized NSA intercept warning: signal intercepted, monitoring active.",
    "loopable": false,
    "conference": false,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11",
      "sha256": "a51e3c99b25c7d05db855c2710497a633fcb8db674abf6f9166dea4154b40ba1",
      "status": "reconstruction",
      "notes": "Purpose-made NSA intercept warning voice clip."
    }
  },
  {
    "id": "operator",
    "path": "/audio/operator.mp3",
    "lineType": "operator",
    "durationSec": 4.169,
    "transcript": "Synthesized operator voice: 'How may I help you?'",
    "loopable": false,
    "conference": false,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11",
      "sha256": "04dfee1a5a4196a27931b018c1211b75a86e1677c7e45f4c1fe8828c880aab4b",
      "status": "reconstruction",
      "notes": "Purpose-made operator greeting voice clip."
    }
  },
  {
    "id": "operator-2",
    "path": "/audio/operator.wav",
    "lineType": "operator",
    "durationSec": 3.159,
    "transcript": "Synthesized operator voice: 'Please deposit twenty-five cents for this call.'",
    "loopable": false,
    "conference": false,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11",
      "sha256": "00be341b0dee158e93b8ca77026dbda1ff66fc0d88eb0614e87bebcb4e4be1ac",
      "status": "reconstruction",
      "notes": "Purpose-made operator coin-deposit voice clip."
    }
  },
  {
    "id": "pickett",
    "path": "/audio/pickett.mp3",
    "lineType": "prank",
    "durationSec": 178.676,
    "transcript": "'634-5789' by Wilson Pickett (1966); soul jukebox track.",
    "loopable": false,
    "conference": false,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Vendored commercial recording",
      "rightsHolder": "Wilson Pickett / Atlantic Records",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "63d7ecebf957e6ab30f2185a3b2e67d73942ca2ffd11fb30877b42dbf6260d4f",
      "status": "historical",
      "notes": "Commercial recording of '634-5789' by Wilson Pickett (1966), vendored in the original project snapshot for the 634-5789 jukebox easter egg. Rights remain with the artist and label."
    }
  },
  {
    "id": "purple",
    "path": "/audio/purple.mp3",
    "lineType": "prank",
    "durationSec": 478.858,
    "transcript": "'777-9311' by The Time (1982); funk jukebox track.",
    "loopable": false,
    "conference": false,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Vendored commercial recording",
      "rightsHolder": "The Time / Warner Bros. Records",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "ad588fe72e7a4dfe6360e854e8a33a435e4f8302a688478e9e333759be72eb6e",
      "status": "historical",
      "notes": "Commercial recording of '777-9311' by The Time (1982), vendored in the original project snapshot for the 777-9311 jukebox easter egg. Rights remain with the artist and label."
    }
  },
  {
    "id": "redphone-static",
    "path": "/audio/redphone_static.mp3",
    "lineType": "operator",
    "durationSec": 9.388,
    "transcript": "Synthesized ghost-line voice buried in static; disconnected 1955 line.",
    "loopable": false,
    "conference": false,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11",
      "sha256": "da3985e972c55fe36d2785afbb88875e826933d0d55d179d1c54d8b925546138",
      "status": "reconstruction",
      "notes": "Purpose-made ghost-line voice clip buried in static for the 1955 NORAD legacy number."
    }
  },
  {
    "id": "semiangryoperator",
    "path": "/audio/semiangryoperator.wav",
    "lineType": "operator",
    "durationSec": 7.873,
    "transcript": "Synthesized operator voice, suspicious: challenges the caller.",
    "loopable": false,
    "conference": false,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11",
      "sha256": "41fe4f4b2e4c30ddc9f63b0eff2869a5dafa9fd0629ae52aa15ac76561985fd9",
      "status": "reconstruction",
      "notes": "Purpose-made suspicious-operator voice clip for the FBI suspicion response."
    }
  },
  {
    "id": "trace-immunity",
    "path": "/audio/trace_immunity.mp3",
    "lineType": "operator",
    "durationSec": 5.419,
    "transcript": "Synthesized telephone voice: trace immunity granted; signal untraceable.",
    "loopable": false,
    "conference": false,
    "auditionStatus": "verified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach original audio (generated TTS)",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11",
      "sha256": "74b5b08796d45cbecd0b1168beacdf4a3ae3c3928c0018ce4fcfc6c01a3c14c9",
      "status": "reconstruction",
      "notes": "Original purpose-made TTS clip generated for the game with ffmpeg telephone EQ; owner auditioned and approved it on 2026-12-11."
    }
  },
  {
    "id": "weresorryallcircuits",
    "path": "/audio/weresorryallcircuits.mp3",
    "lineType": "operator",
    "durationSec": 6.243,
    "transcript": "Synthesized recorded announcement: 'We're sorry; all circuits are busy.'",
    "loopable": false,
    "conference": false,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11",
      "sha256": "0acd1ca801cdbbd1425254e82d1609e237b7e7b27593f305bdbb87dec55ee6a2",
      "status": "reconstruction",
      "notes": "Purpose-made all-circuits-busy recorded announcement for exchange congestion."
    }
  },
  {
    "id": "wopr",
    "path": "/audio/wopr.mp3",
    "lineType": "operator",
    "durationSec": 4.429,
    "transcript": "Synthesized computer voice: 'Shall we play a game?'",
    "loopable": false,
    "conference": false,
    "auditionStatus": "unverified",
    "provenance": {
      "sourceUrl": "",
      "sourceName": "Matrix Breach project audio",
      "rightsHolder": "Matrix Breach project",
      "permission": "permission-granted",
      "retrievedAt": "2026-12-11",
      "sha256": "6d61ab66aafc8c99607d9a61a5d32d8dea4d8331a13d47fc01bb02dd9d7043cf",
      "status": "reconstruction",
      "notes": "Purpose-made WOPR computer-voice clip for the WarGames IMSAI bridge."
    }
  }
];
