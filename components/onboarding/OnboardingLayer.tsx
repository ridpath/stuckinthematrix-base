import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FieldManual } from './FieldManual';
import { FirstUseTips, OnboardingGameView } from './FirstUseTips';
import { GameTour, TourOffer } from './GameTour';
import {
  getOnboardingMode,
  markOfferShownThisSession,
  offerShownThisSession,
  OPEN_FIELD_MANUAL_EVENT,
  readTourStatus,
  writeTourStatus,
} from './onboardingStorage';

/** Waits past the briefing's 500 ms click-through guard before offering. */
const OFFER_DELAY_MS = 900;

interface OnboardingLayerProps {
  gameState: OnboardingGameView;
  /** Intro, briefing, breach, ascension, interdiction, game over, BSOD or a
   *  narrative beat: nothing onboarding-related shows over these. */
  hardBlocked: boolean;
  /** Archive, Phreaking Lab or post-game hub: the tour and the offer pause
   *  (first-use tips for those surfaces still show above them). */
  surfaceOpen: boolean;
}

/**
 * Offer state machine
 *  - shown once per session (sessionStorage), only on level 1 of a save whose
 *    tour status is 'new' or 'later', when nothing is blocking, after 900 ms;
 *  - Start  -> 'done' (stored immediately, so an abandoned tour is not re-offered);
 *  - Not now -> 'later' (asked again next session while still on level 1);
 *  - Don't ask again -> 'dismissed'.
 *  ?tour=1 overrides every gate and suppression once per page load.
 */
export const OnboardingLayer: React.FC<OnboardingLayerProps> = ({ gameState, hardBlocked, surfaceOpen }) => {
  const mode = useMemo(getOnboardingMode, []);
  const [manualOpen, setManualOpen] = useState(false);
  const [tourActive, setTourActive] = useState(false);
  const [offerVisible, setOfferVisible] = useState(false);
  const forcedOfferUsedRef = useRef(false);

  const tourPaused = hardBlocked || surfaceOpen || manualOpen;
  const level = gameState.level;

  useEffect(() => {
    if (offerVisible || tourActive || tourPaused) return;
    const eligible = mode.forced
      ? !forcedOfferUsedRef.current
      : !mode.suppressed &&
        level === 1 &&
        !offerShownThisSession() &&
        (readTourStatus() === 'new' || readTourStatus() === 'later');
    if (!eligible) return;
    const timer = window.setTimeout(() => {
      forcedOfferUsedRef.current = true;
      markOfferShownThisSession();
      setOfferVisible(true);
    }, OFFER_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [mode, level, offerVisible, tourActive, tourPaused]);

  useEffect(() => {
    const open = () => setManualOpen(true);
    window.addEventListener(OPEN_FIELD_MANUAL_EVENT, open);
    return () => window.removeEventListener(OPEN_FIELD_MANUAL_EVENT, open);
  }, []);

  const startTour = useCallback(() => {
    writeTourStatus('done');
    setOfferVisible(false);
    setTourActive(true);
  }, []);

  const finishTour = useCallback(() => setTourActive(false), []);
  const closeManual = useCallback(() => setManualOpen(false), []);

  // Replay closes the manual; if the Archive/Lab is open the tour waits,
  // paused, until it closes.
  const replayTour = useCallback(() => {
    setManualOpen(false);
    startTour();
  }, [startTour]);

  return (
    <>
      <GameTour active={tourActive} paused={tourPaused} onFinish={finishTour} />
      <div aria-live="polite" className="mb-onboard-live">
        {offerVisible && !tourPaused && (
          <TourOffer
            onStart={startTour}
            onLater={() => {
              writeTourStatus('later');
              setOfferVisible(false);
            }}
            onNever={() => {
              writeTourStatus('dismissed');
              setOfferVisible(false);
            }}
          />
        )}
      </div>
      <FirstUseTips
        gameState={gameState}
        enabled={!mode.suppressed}
        blocked={hardBlocked || manualOpen || (!tourPaused && (tourActive || offerVisible))}
      />
      <FieldManual open={manualOpen} onClose={closeManual} onReplayTour={replayTour} />
    </>
  );
};
