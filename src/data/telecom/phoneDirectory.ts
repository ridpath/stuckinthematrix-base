import type { LineType } from '../audio/manifest';
import { CONFERENCE_LINES } from '../audio/conferences';

/**
 * The browser/lab phone directory for the Doorbell line-type library.
 *
 * Every entry points at a real AUDIO_MANIFEST clip under /audio/doorbell/.
 * `number` is a game label for the historical simulation, not a live-callable
 * telephone number. The blue-box line is deliberately absent: no cleared
 * recording exists, and the game synthesizes blue-box tones as a fallback.
 */
export interface PhoneLine {
  /** Game dial label. Not a live telephone number. */
  number: string;
  /** Display label for the line. */
  label: string;
  /** Manifest classification the player is being trained to hear. */
  lineType: LineType;
  /** AUDIO_MANIFEST id of the recording. */
  audioId: string;
}

const CONFERENCE_PHONE_LINES: PhoneLine[] = CONFERENCE_LINES.map((line) => ({
  number: line.number,
  label: line.label,
  lineType: 'conference',
  audioId: line.audioId,
}));

/**
 * One entry for each Doorbell loop line type. The labels are a mix of a short
 * office code and the historical source the recording comes from.
 */
const LOOP_PHONE_LINES: PhoneLine[] = [
  {
    number: 'XBAR-6',
    label: 'JUdson 6 #1 crossbar, West 50th Street (1978)',
    lineType: 'crossbar',
    audioId: 'doorbell-crossbar-judson6-1978',
  },
  {
    number: 'STEP-3',
    label: 'GTE Indio step-by-step office (1974)',
    lineType: 'step',
    audioId: 'doorbell-step-indio-1974',
  },
  {
    number: 'ESS-1A',
    label: '1A ESS Centrex quirks (1983)',
    lineType: 'ess',
    audioId: 'doorbell-ess-1a-centrex-1983',
  },
  {
    number: 'DMS-865',
    label: 'Cleveland DMS digital office (1983)',
    lineType: 'digital',
    audioId: 'doorbell-digital-cleveland-dms-1983',
  },
  {
    number: 'OP-0',
    label: 'Manhattan intercept operator (1975)',
    lineType: 'operator',
    audioId: 'doorbell-operator-intercept-1975',
  },
  {
    number: 'ANI-09',
    label: 'DDD and ANI failures, NX1 sounds (1974-77)',
    lineType: 'ani',
    audioId: 'doorbell-ani-failures-1974-77',
  },
  {
    number: 'RING-01',
    label: 'Bell vs independent ringback (1970-87)',
    lineType: 'ringback',
    audioId: 'doorbell-ringback-bell-vs-independent',
  },
  {
    number: 'BUSY-01',
    label: 'North American ring and busy tones (1971-73)',
    lineType: 'trunk-congestion',
    audioId: 'doorbell-trunk-busy-tones-1971-73',
  },
  {
    number: 'COIN-01',
    label: 'Local coin control, collect and return (1975-78)',
    lineType: 'red-box',
    audioId: 'doorbell-red-box-coin-control-1975-78',
  },
  {
    number: 'WX-936',
    label: 'New York 936 time and weather (1976)',
    lineType: 'time-weather',
    audioId: 'doorbell-time-weather-936-1976',
  },
];

export const PHONE_LINES: PhoneLine[] = [
  ...CONFERENCE_PHONE_LINES,
  ...LOOP_PHONE_LINES,
];
