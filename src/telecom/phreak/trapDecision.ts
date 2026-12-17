/**
 * The honeypot raid decision (production-gaps item 9). Pure so it can be
 * tested without a browser: the raid fires exactly when the five-second
 * window closed without the player seizing the trunk (the 2600 Hz escape)
 * and the connection is still live — a line already back at dial tone was
 * abandoned, not trapped.
 */
export function honeypotRaid(escaped: boolean, connState: string): boolean {
  if (escaped) return false;
  return connState !== 'dial_tone';
}
