import type { BbsBoard } from '../../types/telecom';

export type SysopMood = 'asleep' | 'available' | 'annoyed' | 'hostile';

/**
 * Sysop mood for a board at a given hour (0-23).
 *
 * The schedule is the documented availability lever: outside the board's
 * office hours the sysop is `asleep` and pages go unanswered. Overnight windows
 * are supported (`startHour > endHour`, e.g. 22-06 wraps midnight). A
 * zero-length window (start === end) is closed; `0-24` is a board staffed
 * around the clock.
 *
 * `heat` is the caller's event count: ratio violations, wrong answers and
 * out-of-hours pages. Inside the window, heat 1-2 makes the sysop `annoyed`,
 * and heat 3+ `hostile` (warnings, ratio block, validation removal or ban).
 *
 * `temper` is a game abstraction, not a BBS package feature: no period package
 * shipped a mood meter. It is a reconstruction grounded in each board's
 * documented character and levers, so the board sourceNote must say so. Temper
 * >= 70 shifts the threshold by one heat step (annoyed at heat 0) and >= 90 by
 * three (hostile at heat 0); below 70 it changes nothing.
 */
const ANNOYED_AT_HEAT = 1;
const HOSTILE_AT_HEAT = 3;
const ANNOYED_TEMPER = 70;
const HOSTILE_TEMPER = 90;

function withinWindow(startHour: number, endHour: number, hour: number): boolean {
  if (startHour === endHour) return false;
  if (startHour < endHour) return hour >= startHour && hour < endHour;
  // Overnight window: 22-06 is [22, 24) plus [0, 6).
  return hour >= startHour || hour < endHour;
}

/** Board temper shifts how quickly the mood escalates; it never wakes a sysop. */
function temperShift(temper: number): number {
  if (temper >= HOSTILE_TEMPER) return HOSTILE_AT_HEAT;
  if (temper >= ANNOYED_TEMPER) return ANNOYED_AT_HEAT;
  return 0;
}

export function sysopMood(board: BbsBoard, hour: number, heat = 0): SysopMood {
  const { startHour, endHour } = board.sysopSchedule;
  if (!withinWindow(startHour, endHour, hour)) return 'asleep';

  const effectiveHeat = Math.max(0, Math.floor(heat)) + temperShift(board.temper);
  if (effectiveHeat >= HOSTILE_AT_HEAT) return 'hostile';
  if (effectiveHeat >= ANNOYED_AT_HEAT) return 'annoyed';
  return 'available';
}
