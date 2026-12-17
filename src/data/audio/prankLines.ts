/**
 * Branching prank-call scripts for the Line Analyzer.
 *
 * Every choice is deterministic: the label, next node, optional clip and
 * response never vary between runs. `audioId` points at a vendored recording in
 * AUDIO_MANIFEST; a choice without one is a transcript-only beat and must not
 * borrow another recording.
 */

export interface PrankChoice {
  label: string;
  /** Next node id, or null when the call has nowhere left to go. */
  next: string | null;
  /** AUDIO_MANIFEST id of the vendored prank clip this choice plays. */
  audioId?: string;
  /** Spoken/transcript response appended to the call log. */
  response: string;
}

export interface PrankNode {
  id: string;
  prompt: string;
  choices: PrankChoice[];
}

/** First node when the player picks up a prank line. */
export const PRANK_START_ID = 'z-joke-line';

/**
 * Two vendored prank recordings share the branch tree: the Los Angeles "Z"
 * joke line and Dom Tuffy's office. Clips are assigned per choice so a branch
 * never substitutes the other recording for a missing one.
 */
export const PRANK_LINES: Record<string, PrankNode> = {
  [PRANK_START_ID]: {
    id: PRANK_START_ID,
    prompt:
      'The Z joke line answers: a bored voice asks which routine you want to hear.',
    choices: [
      {
        label: 'Ask for the talking dog',
        next: 'dog-punchline',
        audioId: 'doorbell-prank-z-joke-line-p3',
        response:
          'The joke-line operator starts the talking dog routine. The laugh track is thin and tinny.',
      },
      {
        label: 'Ask for Dom Tuffy',
        next: 'tuffy-office',
        audioId: 'doorbell-prank-dom-tuffy-1',
        response:
          "The line clicks over to Dom Tuffy's office. A secretary says Mr. Tuffy is in a meeting.",
      },
    ],
  },
  'dog-punchline': {
    id: 'dog-punchline',
    prompt:
      'The talking dog has finished. The operator asks whether you want the rest of the programme.',
    choices: [
      {
        label: 'Play the joke-line recording down the office line',
        next: 'tuffy-office',
        audioId: 'doorbell-prank-z-joke-line-p3',
        response:
          'You hold the handset to the speaker. The office secretary sighs and puts you on hold.',
      },
      {
        label: 'Ask to speak to Dom Tuffy',
        next: 'tuffy-office',
        audioId: 'doorbell-prank-dom-tuffy-1',
        response:
          'A new voice comes on: Dom Tuffy, mid-sentence and completely unbothered.',
      },
    ],
  },
  'tuffy-office': {
    id: 'tuffy-office',
    prompt:
      "Dom Tuffy's office. The secretary insists he is in a meeting and asks who is calling.",
    choices: [
      {
        label: 'Claim you are from the phone company',
        next: 'dead-air',
        response:
          'You recite a fake line-test order. The secretary goes quiet and stops typing.',
      },
      {
        label: 'Ask the office to verify the joke-line number',
        next: 'dead-air',
        response:
          'The secretary reads the number back wrong. The line drops into dead air.',
      },
    ],
  },
  'dead-air': {
    id: 'dead-air',
    prompt:
      'Dead air, then a slow hum. Somewhere a receiver is still off the hook.',
    choices: [
      {
        label: 'Hang up',
        next: null,
        response: 'You hang up. The prank call ends with the line still humming.',
      },
    ],
  },
};
