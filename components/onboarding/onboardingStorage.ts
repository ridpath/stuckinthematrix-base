// Onboarding persistence and mode flags.
//
// Kept out of src/state on purpose: the tour is a UI preference, not save data,
// so RESET SAVE does not touch it. Every storage access is guarded because
// localStorage can be disabled, full, or hold corrupt JSON (same approach as the
// IRC content-warning flag).

export type TourStatus = 'new' | 'later' | 'done' | 'dismissed';

const TOUR_KEY = 'mb-tour-v1';
const TIPS_KEY = 'mb-tips-v1';
const SESSION_OFFER_KEY = 'mb-tour-offered-session-v1';

export const OPEN_FIELD_MANUAL_EVENT = 'mb:open-field-manual';
export const TIPS_RESET_EVENT = 'mb:tips-reset';

const TOUR_STATUSES: TourStatus[] = ['new', 'later', 'done', 'dismissed'];

function storage(kind: 'local' | 'session'): Storage | null {
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

function read(kind: 'local' | 'session', key: string): string | null {
  try {
    return storage(kind)?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function write(kind: 'local' | 'session', key: string, value: string | null): void {
  try {
    const s = storage(kind);
    if (!s) return;
    if (value === null) s.removeItem(key);
    else s.setItem(key, value);
  } catch {
    /* storage unavailable: the tour simply is not remembered */
  }
}

/** Tour status. Starting the tour stores 'done' at once, so an abandoned or
 *  reloaded tour is never re-offered; the Field Manual can always replay it. */
export function readTourStatus(): TourStatus {
  const raw = read('local', TOUR_KEY);
  if (!raw) return 'new';
  try {
    const parsed = JSON.parse(raw) as { status?: unknown };
    return TOUR_STATUSES.includes(parsed?.status as TourStatus) ? (parsed.status as TourStatus) : 'new';
  } catch {
    return 'new';
  }
}

export function writeTourStatus(status: TourStatus): void {
  write('local', TOUR_KEY, JSON.stringify({ status }));
}

/** "NOT NOW" must not re-show the card on every level in the same session. */
export function offerShownThisSession(): boolean {
  return read('session', SESSION_OFFER_KEY) === '1';
}

export function markOfferShownThisSession(): void {
  write('session', SESSION_OFFER_KEY, '1');
}

export function readSeenTips(): string[] {
  const raw = read('local', TIPS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export function markTipSeen(id: string): void {
  const seen = new Set(readSeenTips());
  seen.add(id);
  write('local', TIPS_KEY, JSON.stringify([...seen]));
}

/** Clears first-use tips only; it does not re-arm the tour offer. */
export function resetSeenTips(): void {
  write('local', TIPS_KEY, null);
  window.dispatchEvent(new CustomEvent(TIPS_RESET_EVENT));
}

export function requestFieldManual(): void {
  window.dispatchEvent(new CustomEvent(OPEN_FIELD_MANUAL_EVENT));
}

export interface OnboardingMode {
  /** ?tour=1: show the offer once per page load and enable tips, overriding
   *  webdriver, ?dev=1, "don't ask again", the session flag and the level gate. */
  forced: boolean;
  /** Automated runs (navigator.webdriver) and ?dev=1 get no offer and no tips. */
  suppressed: boolean;
}

export function getOnboardingMode(): OnboardingMode {
  let params: URLSearchParams;
  try {
    params = new URLSearchParams(window.location.search);
  } catch {
    return { forced: false, suppressed: false };
  }
  const forced = params.get('tour') === '1';
  const automated = typeof navigator !== 'undefined' && navigator.webdriver === true;
  return { forced, suppressed: !forced && (automated || params.get('dev') === '1') };
}
