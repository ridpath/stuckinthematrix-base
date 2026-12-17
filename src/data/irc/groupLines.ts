/**
 * Deep, period-authentic line pools for the #underground regulars.
 *
 * Every main group owns 100 baseline lines plus 25 progression lines (five
 * per level band). The pools are selected by handle and filtered by the
 * player's level, so the channel ages with the run without ever dumping a
 * level answer. Nothing here writes game state.
 */

import { legendsLines } from './lines/legends';
import { researchersLines } from './lines/researchers';
import { securityLines } from './lines/security';
import { phreaksLines } from './lines/phreaks';
import { sceneLines } from './lines/scene';
import { partyLines } from './lines/party';
import { tutorsLines } from './lines/tutors';
import { systemLines } from './lines/system';
import { ambientLines } from './lines/ambient';

export type IrcGroupId =
  | 'legends'
  | 'researchers'
  | 'security'
  | 'phreaks'
  | 'scene'
  | 'party'
  | 'tutors'
  | 'system'
  | 'ambient';

export interface IrcGroupLine {
  text: string;
  /** 1-45 inclusive. Absent on baseline lines. */
  minLevel?: number;
  /** 1-45 inclusive. Absent on baseline lines. */
  maxLevel?: number;
}

export const IRC_GROUP_LINES: Record<IrcGroupId, IrcGroupLine[]> = {
  legends: legendsLines,
  researchers: researchersLines,
  security: securityLines,
  phreaks: phreaksLines,
  scene: sceneLines,
  party: partyLines,
  tutors: tutorsLines,
  system: systemLines,
  ambient: ambientLines,
};

/**
 * Pure level-aware pick. Baseline lines are always eligible; a progression
 * line is eligible only inside its inclusive band. The board's seed is
 * expected to be `Math.random() * 2 ** 31`, but any finite number works and
 * the same seed always yields the same line.
 */
export function pickGroupLine(group: IrcGroupId, level: number, seed: number): string {
  const lines = IRC_GROUP_LINES[group];
  const clampedLevel = Math.max(1, Math.min(45, Math.floor(Number.isFinite(level) ? level : 1)));
  const seedValue = Number.isFinite(seed) ? Math.abs(Math.floor(seed)) : 0;

  const eligible = lines.filter(line => {
    if (line.minLevel !== undefined && clampedLevel < line.minLevel) return false;
    if (line.maxLevel !== undefined && clampedLevel > line.maxLevel) return false;
    return true;
  });

  // Every group has 100 baseline lines, so this is only a safety net.
  const pool = eligible.length > 0 ? eligible : lines;
  return pool[seedValue % pool.length].text;
}

/**
 * Every handle that can speak in #underground, mapped to the pool its chatter
 * comes from. The five old-school handles (SIGTERM, Shakes, Temujin, Oclet,
 * Burrows) belong to the tutor/knowledge group as their secondary role; they
 * are still cast, voiced, and listed in #dps elsewhere.
 */
const AMBIENT_HANDLES = [
  'guest', 'lurker', 'afk', 'brb', 'unknown', 'system', 'root', 'user', 'nobody', 'temp',
  'JimJones', 'the_ut', 'shadow_hacker', 'ghost_in_shell', 'neo_matrix', 'trinity_code',
  'nisargDaemon_redpill', 'agent_smith', 'cipher_betrayer', 'oracle_future', 'tank_operator',
  'dozer_builder', 'mouse_dreamer', 'apoc_warrior', 'switch_fighter', 'rhineheart_boss',
  'choi_friend', 'dujour_girl', 'spoon_boy', 'seraph_guardian', 'merovingian', 'persephone',
  'keymaker', 'architect', 'analyst', 'sati_child', 'rama_kandra', 'kamala', 'smith_clones',
  'exile', 'trainman', 'mobil_ave', 'anon123', 'l33t_haxor', 'rootkit', 'backdoor',
  'trojan_horse', 'virus_spreader', 'worm_master', 'phisher_king', 'ddos_lord', 'sql_injector',
  'xss_ninja', 'csrf_samurai', 'buffer_overflow', 'heap_sprayer', 'rop_chain', 'shellcode_writer',
  'exploit_dev', 'reverse_eng', 'malware_analyst', 'crypto_breaker', 'password_cracker',
  'social_engineer', 'white_hat', 'black_hat', 'grey_hat', 'script_kiddie', 'elite_hacker',
  'cyber_punk', 'net_runner', 'deck_jockey', 'ice_breaker', 'data_thief', 'code_phantom',
  'byte_ghost', 'hack_lord', 'virus_king', 'worm_queen', 'phreak_master', 'crack_genius',
  'exploit_ninja', 'reverse_guru', 'malware_mage', 'crypto_wizard', 'pass_breaker',
  'social_hacker', 'hat_trick', 'kiddie_script', 'punk_cyber', 'runner_net', 'jockey_deck',
  'breaker_ice', 'thief_data', 'phantom_code', 'ghost_byte', 'lord_hack', 'king_virus',
  'queen_worm', 'master_phreak', 'genius_crack', 'ninja_exploit', 'guru_reverse', 'mage_malware',
  'wizard_crypto', 'breaker_pass', 'hacker_social', 'trick_hat', 'script_kiddie2', 'cyber_punk2',
  'net_runner2', 'deck_jockey2', 'ice_breaker2', 'data_thief2', 'code_phantom2', 'byte_ghost2',
  'hack_lord2', 'virus_king2', 'worm_queen2', 'phreak_master2', 'crack_genius2',
  'exploit_ninja2', 'reverse_guru2', 'malware_mage2', 'crypto_wizard2', 'pass_breaker2',
  'social_hacker2', 'hat_trick2',
] as const;

const AMBIENT_GROUPS: Record<string, IrcGroupId> = Object.fromEntries(
  AMBIENT_HANDLES.map(handle => [handle, 'ambient' as IrcGroupId])
);

export const IRC_HANDLE_GROUPS: Record<string, IrcGroupId | IrcGroupId[]> = {
  ...AMBIENT_GROUPS,

  // Legends: the pre-web scene, 2600, Phrack, EFF, raids, old boards.
  The_Mentor: 'legends',
  Captain_Crunch: 'legends',
  Condor: 'legends',
  Dark_Dante: 'legends',
  Phiber_Optik: 'legends',
  Acid_Phreak: 'legends',
  Erik_Bloodaxe: 'legends',
  Susan_Thunder: 'legends',
  Scorpion: 'legends',
  Dak1ne: 'legends',

  // Researchers: papers, debuggers, fuzzing, mitigations, exploit dev.
  Solar_Designer: 'researchers',
  AlephOne: 'researchers',
  Dildog: 'researchers',
  mudge: 'researchers',
  Weld_Pond: 'researchers',
  Kingpin: 'researchers',
  hdmoore: 'researchers',
  Fyodor: 'researchers',
  rfp: 'researchers',
  lcamtuf: 'researchers',
  taviso: 'researchers',
  Halvar_Flake: 'researchers',
  the_grugq: 'researchers',
  j0hnnyhax: 'researchers',
  jduck: 'researchers',
  DarkTangent: 'researchers',

  // Security: disclosure, vendors, audits, conferences, certificates, policy.
  Jeremiah: 'security',
  RSnake: 'security',
  PortSwigger: 'security',
  Schneier: 'security',
  Moxie: 'security',
  MalwareTech: 'security',
  Costin: 'security',

  // Phreaks: tones, boxes, COCOTs, ESS, switches, loops, payphones, X.25.
  Joybubbles: 'phreaks',
  RedBoxChiliPepper: 'phreaks',
  Cheshire_Catalyst: 'phreaks',
  powerdragon: 'phreaks',
  'hybrid-': 'phreaks',
  chameleon: 'phreaks',

  // Scene: BBS, ANSI, warez, demoscene, group drama, IRC wars.
  pr0phet: 'scene',
  ne0h: 'scene',
  MostHated: 'scene',
  m0r0n: 'scene',
  zip: 'scene',
  scut: 'scene',
  K2: 'scene',
  route: 'scene',
  gobbles: 'scene',
  v0p3r: 'scene',
  Oxblood_Ruffin: 'scene',
  Omega: 'scene',
  th3j35t3r: 'scene',
  polymorf: 'scene',
  croned: 'scene',

  // Party: cons, DEF CON/HOPE, travel, drinks, afterparties.
  xbs: 'party',
  dataangel: 'party',
  sketchermode: 'party',
  phenomenon: 'party',
  SHILOH: 'party',
  blueberry: 'party',
  crash_override: 'party',
  acid_burn: 'party',
  plague: 'party',
  zero_cool: 'party',
  cereal_killer: 'party',
  joey: 'party',
  nikon: 'party',
  phantom_phreak: 'party',

  // Tutors: the knowledge regulars plus the five old-school handles.
  'zyk-': 'tutors',
  fogame: 'tutors',
  elfmaster: 'tutors',
  loophole: 'tutors',
  Antiheart: 'tutors',
  SIGTERM: 'tutors',
  Shakes: 'tutors',
  Temujin: 'tutors',
  Oclet: 'tutors',
  Burrows: 'tutors',

  // System: logs, firewalls, IDS, sysadmin, uptime, authority.
  admin: 'system',
  sysop: 'system',
  operator: 'system',
  blue_team: 'system',
  firewall_bot: 'system',
  ids_monitor: 'system',
  net_admin: 'system',
};
