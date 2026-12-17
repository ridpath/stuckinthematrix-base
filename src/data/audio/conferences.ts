/**
 * Doorbell conference lines.
 *
 * These map the game's conference dial labels to the full Evan Doorbell
 * conference recordings vendored under public/audio/doorbell and catalogued in
 * AUDIO_MANIFEST. The labels are period-styled game labels for the historical
 * simulation; they are not live-callable telephone numbers and must never be
 * dialed.
 *
 * Delta 762 was recorded over two evenings and shipped as two parts. Both parts
 * share the dial label and are told apart by `part`.
 */
export interface ConferenceLine {
  /** Game dial label (e.g. '471'). Not a live telephone number. */
  number: string;
  /** Display label for the conference recording. */
  label: string;
  /** AUDIO_MANIFEST id of the full conference recording. */
  audioId: string;
  /** Set for the two-part Delta 762 recording. */
  part?: 1 | 2;
}

export const CONFERENCE_LINES: ConferenceLine[] = [
  {
    number: '471',
    label: 'Far Rockaway 471 conference (1974)',
    audioId: 'doorbell-conference-471-far-rockaway-1974',
  },
  {
    number: '5167',
    label: 'Hempstead 5167 conference (1971)',
    audioId: 'doorbell-conference-5167-hempstead-1971',
  },
  {
    number: '762',
    label: 'Delta 762 conference (1978), part 1',
    audioId: 'doorbell-conference-delta762-1978-part1',
    part: 1,
  },
  {
    number: '762',
    label: 'Delta 762 conference (1978), part 2',
    audioId: 'doorbell-conference-delta762-1978-part2',
    part: 2,
  },
  {
    number: '0132Y',
    label: 'Atlanta AIS / Palmetto conference (0132Y_01, 2:31-end)',
    audioId: 'doorbell-conference-0132y-01-atlanta-ais-1978',
  },
];
