import type { LineType } from '../../data/audio/manifest';

export type { LineType } from '../../data/audio/manifest';

/**
 * The slice of an audio element the line engine needs. Keeping the engine on
 * this small port makes it a pure state machine: it never touches `Audio`,
 * `window` or any other browser global, and tests inject a fake.
 */
export interface AudioPort {
  paused: boolean;
  loop: boolean;
  play(): Promise<void>;
  pause(): void;
}

export interface LineEngineState {
  currentId: string | null;
  loop: boolean;
  lineType: LineType | null;
}

const EMPTY_STATE: LineEngineState = {
  currentId: null,
  loop: false,
  lineType: null,
};

/**
 * A real audio element also exposes `currentTime`. It is not required by the
 * port, so the engine seeks only when the injected port supports it.
 */
type SeekablePort = AudioPort & { currentTime?: number };

/**
 * Owns the state of a single held line. The provider supplies an audio port
 * through `getAudio`; the engine owns play/loop/pause semantics and clears its
 * state defensively, but never creates audio itself.
 *
 * `playOnce` resolves when `play()` settles, not when the clip finishes: the
 * port has no `ended` event. The provider that owns a real audio element can
 * call `stop()` from its `ended` listener to clear the line.
 */
export class LineEngine {
  private readonly getAudio: () => AudioPort;
  private state: LineEngineState = { ...EMPTY_STATE };

  constructor(getAudio: () => AudioPort) {
    this.getAudio = getAudio;
  }

  /**
   * Play a one-shot clip. Loop is off, and the id stays current until `stop()`
   * or another call; a resolved/rejected `play()` does not clear it.
   */
  playOnce(id: string, lineType?: LineType): Promise<void> {
    this.state = { currentId: id, loop: false, lineType: lineType ?? null };
    return this.play(false);
  }

  /**
   * Hold a line: pause and rewind whatever is playing, mark the port to loop,
   * start playback and remember the id/type. Playback failures are reported,
   * never thrown, so a click handler cannot leak an unhandled rejection.
   */
  startLoop(id: string, lineType?: LineType): void {
    this.state = { currentId: id, loop: true, lineType: lineType ?? null };
    void this.play(true);
  }

  /** Hang up: disable looping, pause the port and clear the line state. */
  stop(): void {
    const hadLine = this.state.currentId !== null;
    this.state = { ...EMPTY_STATE };
    if (!hadLine) return;

    try {
      const audio = this.getAudio();
      audio.loop = false;
      audio.pause();
    } catch (error) {
      this.report(error);
    }
  }

  setLineType(lineType: LineType | null): void {
    this.state = { ...this.state, lineType };
  }

  getState(): LineEngineState {
    return { ...this.state };
  }

  private async play(loop: boolean): Promise<void> {
    try {
      const audio = this.getAudio();
      if (!audio.paused) audio.pause();
      this.rewind(audio);
      audio.loop = loop;
      await audio.play();
    } catch (error) {
      // Autoplay policy, a missing file or a synchronous port failure: playback
      // is best-effort, but the rejection must never escape the engine.
      this.report(error);
    }
  }

  private rewind(audio: AudioPort): void {
    const seekable = audio as SeekablePort;
    if (typeof seekable.currentTime !== 'number') return;
    try {
      seekable.currentTime = 0;
    } catch {
      // Streams that cannot seek still play; leaving their position alone is fine.
    }
  }

  private report(error: unknown): void {
    console.warn('[line-engine] playback failed:', error);
  }
}
