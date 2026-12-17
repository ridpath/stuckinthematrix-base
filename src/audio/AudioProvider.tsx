import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  AUDIO_MANIFEST,
  type AudioManifestEntry,
  type LineType,
} from '../data/audio/manifest';
import { LineEngine, type LineEngineState } from '../telecom/audio/lineEngine';

export interface LineAudioContextValue {
  /** Hold a looping line. `lineType` defaults to the manifest classification. */
  holdLine: (id: string, lineType?: LineType) => void;
  /**
   * Play one non-looping clip. A one-shot clears itself when the element
   * reports `ended`, so a non-loopable prank recording cannot loop.
   */
  playClip: (id: string, lineType?: LineType) => void;
  /** Stop the held line and clear the indicator. */
  hangUp: () => void;
  isHolding: boolean;
  currentId: string | null;
  lineType: LineType | null;
}

export const LineAudioContext = createContext<LineAudioContextValue | undefined>(undefined);

const CLIPS_BY_ID = new Map(AUDIO_MANIFEST.map((entry) => [entry.id, entry]));

const IDLE_STATE: LineEngineState = { currentId: null, loop: false, lineType: null };

const LINE_VOLUME = 0.4;

/**
 * Sits above the tool switcher so a held line survives the Phreaking Lab (or
 * any other tool) unmounting. One engine and one lazily-created audio element
 * serve the whole app.
 *
 * Nothing is created or played on mount: the element is only built when
 * `holdLine` runs from a real click/key press, so autoplay policy cannot fire.
 */
export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const engineRef = useRef<LineEngine | null>(null);
  const [lineState, setLineState] = useState<LineEngineState>(IDLE_STATE);

  const syncFromEngine = useCallback(() => {
    const engine = engineRef.current;
    setLineState(engine ? engine.getState() : { ...IDLE_STATE });
  }, []);

  const getAudio = useCallback((): HTMLAudioElement => {
    if (audioRef.current) return audioRef.current;
    if (typeof Audio === 'undefined') {
      throw new Error('HTML audio is not available in this environment');
    }

    const element = new Audio();
    element.preload = 'auto';
    element.volume = LINE_VOLUME;
    element.addEventListener('ended', () => {
      const engine = engineRef.current;
      if (!engine) return;
      // A looping line never ends. A one-shot line does: clear it so the
      // indicator cannot outlive the sound. The engine has no ended event.
      const state = engine.getState();
      if (state.currentId !== null && !state.loop) {
        engine.stop();
        syncFromEngine();
      }
    });

    audioRef.current = element;
    return element;
  }, [syncFromEngine]);

  // Created once per mount. The engine is inert until holdLine is called.
  if (engineRef.current === null) {
    engineRef.current = new LineEngine(getAudio);
  }

  /**
   * Point the shared audio element at `id` and hand the manifest entry back.
   * The engine decides loop vs one-shot; this helper only owns source loading.
   */
  const prepareClip = useCallback(
    (id: string): AudioManifestEntry | null => {
      const clip = CLIPS_BY_ID.get(id);
      if (!clip) {
        console.warn(`[audio] no audio clip is registered for line "${id}"`);
        return null;
      }

      let audio: HTMLAudioElement;
      try {
        audio = getAudio();
      } catch (error) {
        console.warn('[audio] could not create an audio element:', error);
        return null;
      }

      // Reuse one element; only reload when the held clip actually changes.
      if (audio.getAttribute('src') !== clip.path) {
        audio.pause();
        audio.setAttribute('src', clip.path);
        audio.load();
      }

      return clip;
    },
    [getAudio],
  );

  const holdLine = useCallback(
    (id: string, lineType?: LineType) => {
      const engine = engineRef.current;
      if (!engine) return;
      const clip = prepareClip(id);
      if (!clip) return;

      engine.startLoop(id, lineType ?? clip.lineType);
      syncFromEngine();
    },
    [prepareClip, syncFromEngine],
  );

  const playClip = useCallback(
    (id: string, lineType?: LineType) => {
      const engine = engineRef.current;
      if (!engine) return;
      const clip = prepareClip(id);
      if (!clip) return;

      // `playOnce` clears `loop` and the provider's `ended` listener clears the
      // line when the non-looping clip finishes.
      void engine.playOnce(id, lineType ?? clip.lineType);
      syncFromEngine();
    },
    [prepareClip, syncFromEngine],
  );

  const hangUp = useCallback(() => {
    engineRef.current?.stop();
    syncFromEngine();
  }, [syncFromEngine]);

  // Pause on unmount. Do not null the refs: React StrictMode runs cleanup and
  // setup again on the same mount, and the engine must survive that cycle.
  useEffect(
    () => () => {
      audioRef.current?.pause();
    },
    [],
  );

  const value = useMemo<LineAudioContextValue>(
    () => ({
      holdLine,
      playClip,
      hangUp,
      isHolding: lineState.currentId !== null,
      currentId: lineState.currentId,
      lineType: lineState.lineType,
    }),
    [holdLine, playClip, hangUp, lineState.currentId, lineState.lineType],
  );

  return <LineAudioContext.Provider value={value}>{children}</LineAudioContext.Provider>;
};
