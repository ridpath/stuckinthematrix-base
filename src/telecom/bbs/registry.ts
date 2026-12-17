import type { BbsBehavior, BbsFamily } from '../../types/telecom';
import { rbbsBehavior } from './families/rbbs';
import { pcboardBehavior } from './families/pcboard';
import { wwivBehavior } from './families/wwiv';
import { wildcatBehavior } from './families/wildcat';
import { renegadeBehavior } from './families/renegade';
import { unixBehavior } from './families/unix';
import { eightbitBehavior } from './families/eightbit';

/**
 * The seven BBS behavior families. Every family has a distinct new-caller
 * login signature and the documented period menu shape (W2 dossier 2 and 4.2).
 */
export const BBS_BEHAVIORS: Record<BbsFamily, BbsBehavior> = {
  rbbs: rbbsBehavior,
  pcboard: pcboardBehavior,
  wwiv: wwivBehavior,
  wildcat: wildcatBehavior,
  renegade: renegadeBehavior,
  unix: unixBehavior,
  eightbit: eightbitBehavior,
};

export function getBehavior(family: BbsFamily): BbsBehavior {
  const behavior = BBS_BEHAVIORS[family];
  if (!behavior) {
    throw new Error(
      `Unknown BBS family: "${family}". Known families: ${Object.keys(BBS_BEHAVIORS).join(', ')}`,
    );
  }
  return behavior;
}
