import React, { useState, useEffect, useRef } from 'react';

interface BSODScreenProps {
  onReboot: () => void;
}

const BSODScreen: React.FC<BSODScreenProps> = ({ onReboot }) => {
  const [countdown, setCountdown] = useState(5);
  const [userInput, setUserInput] = useState('');
  const [showCursor, setShowCursor] = useState(true);
  // Keep the reboot callback in a ref so an App re-render cannot reset the
  // countdown timer every second (QA N-05).
  const onRebootRef = useRef(onReboot);
  onRebootRef.current = onReboot;

  // Blinking cursor effect
  useEffect(() => {
    const cursorTimer = setInterval(() => {
      setShowCursor(prev => !prev);
    }, 500);
    return () => clearInterval(cursorTimer);
  }, []);

  // Auto-reboot countdown
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      // Auto-reboot after countdown
      const rebootTimer = setTimeout(() => {
        onRebootRef.current();
      }, 500);
      return () => clearTimeout(rebootTimer);
    }
  }, [countdown]);

  // Manual reboot on 'reboot' command
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      // Trap focus on the BSOD so underlying tools cannot be reached by Tab.
      e.preventDefault();
      return;
    }
    if (e.key === 'Enter') {
      if (userInput.toLowerCase() === 'reboot') {
        onRebootRef.current();
      } else {
        setUserInput('');
      }
    }
  };

  return (
    <div
      data-testid="bsod-screen"
      className="fixed inset-0 z-[3000] bg-[#0000AA] flex items-center justify-center font-mono select-none"
      onKeyDown={(e) => e.stopPropagation()}
    >
      {/* VGA 80x25 CRT: scanlines + #0000AA tube vignette (decorative) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0.16)_0px,rgba(0,0,0,0.16)_1px,transparent_1px,transparent_3px)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,40,0.55)_100%)]" />
      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-8 [text-shadow:0_0_1px_rgba(255,255,255,0.5)]">
        {/* BSOD Header */}
        <div className="w-full max-w-4xl bg-[#0000AA] text-white">
          <div className="text-center mb-8">
            <div className="text-xl font-bold mb-2">Windows</div>
            <div className="text-sm">
              A fatal exception 0E has occurred at 0028:C0011E36 in VXD VMM(01) +
            </div>
            <div className="text-sm mb-4">
              00010E36. The current application will be terminated.
            </div>
          </div>

          {/* Instruction Box */}
          <div className="border-2 border-white p-4 mb-6">
            <div className="mb-2">
              * Press any key to terminate the current application.
            </div>
            <div className="mb-2">
              * Press CTRL+ALT+DEL again to restart your computer. You will
            </div>
            <div className="mb-2 ml-2">
              lose any unsaved information in all applications.
            </div>
          </div>

          {/* Reboot Prompt */}
          <div className="mb-8">
            <div className="flex items-center">
              <span className="mr-2">Type 'reboot' to restart system:</span>
              <div className="flex-1 bg-[#0000AA] border-b border-white pb-1">
                <input
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyDown={handleKeyPress}
                  className="bg-transparent text-white outline-none w-full"
                  autoFocus
                  spellCheck={false}
                  autoComplete="off"
                />
                {showCursor && <span aria-hidden="true" className="inline-block h-[1.05em] w-[0.6em] bg-white align-middle" />}
              </div>
            </div>
          </div>

          {/* Auto-Reboot Countdown */}
          <div className="text-center text-sm">
            <div className="animate-pulse text-yellow-300">
              {countdown > 0 ? (
                <>
                  AUTO-REBOOT IN {countdown} SECOND{countdown !== 1 ? 'S' : ''}...
                </>
              ) : (
                <>REBOOTING SYSTEM...</>
              )}
            </div>
          </div>

          {/* Technical Details (authentic BSOD flavor) */}
          <div className="mt-8 text-xs opacity-70">
            <div>Press any key to continue _</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BSODScreen;
