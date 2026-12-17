import { useContext } from 'react';

import { LineAudioContext, type LineAudioContextValue } from '../audio/AudioProvider';

/**
 * Read or change the app-wide held line. Must be used under `AudioProvider`,
 * which lives above the tool switcher so holding a line survives closing the
 * Phreaking Lab.
 */
export const useLineAudio = (): LineAudioContextValue => {
  const context = useContext(LineAudioContext);
  if (!context) {
    throw new Error('useLineAudio must be used within an AudioProvider');
  }
  return context;
};
