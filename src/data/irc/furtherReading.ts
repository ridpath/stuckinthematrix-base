/**
 * Out-of-character `/further` reading shelf data.
 *
 * Static editorial allowlist only: no fetch, no RSS, no link previews, no
 * runtime discovery. Every URL is an https landing/section page with no query
 * params or tracking. Link health is reviewed manually (see `lastReviewed`).
 * Source list and policy: static editorial allowlist reviewed manually.
 */

export type FurtherReadingCategory =
  | 'NEWS'
  | 'ADVISORY'
  | 'PRIMARY RESEARCH'
  | 'LEARN'
  | 'ARCHIVE'
  | 'STANDARDS';

export interface FurtherReadingEntry {
  /** Stable id for keys and tests. */
  readonly id: string;
  readonly title: string;
  readonly publisher: string;
  /** Static https landing or section page; never an article URL or redirect. */
  readonly url: string;
  /** Actual hostname shown next to the link (inspectable before click). */
  readonly host: string;
  readonly category: FurtherReadingCategory;
  /** 1-2 concise sentences on why a reader should visit. */
  readonly why: string;
  /** ISO date of the last manual link-health review. */
  readonly lastReviewed: string;
}

/** Overlay heading; explicitly marks the shelf as real, present-day, external. */
export const FURTHER_READING_TITLE =
  'FURTHER READING — REAL EXTERNAL SITES · PRESENT DAY';

/** Short boundary line shown under the overlay heading. */
export const FURTHER_READING_DISCLAIMER =
  'These are real, current sites outside the 1989–93 simulation; all other channel links are period fiction.';

const LAST_REVIEWED = '2026-12-16';

export const FURTHER_READING: readonly FurtherReadingEntry[] = [
  {
    id: 'bleepingcomputer',
    title: 'BleepingComputer',
    publisher: 'BleepingComputer',
    url: 'https://www.bleepingcomputer.com/',
    host: 'www.bleepingcomputer.com',
    category: 'NEWS',
    why: 'Fast daily coverage of breaches, ransomware, vulnerabilities, and patches with practical impact for defenders.',
    lastReviewed: LAST_REVIEWED,
  },
  {
    id: 'the-record',
    title: 'The Record',
    publisher: 'Recorded Future News',
    url: 'https://therecord.media/',
    host: 'therecord.media',
    category: 'NEWS',
    why: 'Original reporting on cybercrime, nation-state activity, and security policy. Daily and free to read.',
    lastReviewed: LAST_REVIEWED,
  },
  {
    id: 'cisa-advisories',
    title: 'CISA Alerts & Advisories',
    publisher: 'Cybersecurity and Infrastructure Security Agency (CISA)',
    url: 'https://www.cisa.gov/news-events/cybersecurity-advisories',
    host: 'www.cisa.gov',
    category: 'ADVISORY',
    why: 'Authoritative US-government alerts and joint or ICS advisories, often the primary source behind the news. Useful for practical mitigations and indicators.',
    lastReviewed: LAST_REVIEWED,
  },
  {
    id: 'cisa-kev',
    title: 'CISA Known Exploited Vulnerabilities Catalog',
    publisher: 'Cybersecurity and Infrastructure Security Agency (CISA)',
    url: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog',
    host: 'www.cisa.gov',
    category: 'ADVISORY',
    why: 'Authoritative catalog of vulnerabilities known to be exploited in the wild, with remediation due dates. A quick signal for what to patch first.',
    lastReviewed: LAST_REVIEWED,
  },
  {
    id: 'dfir-report',
    title: 'The DFIR Report — Public Reports',
    publisher: 'The DFIR Report',
    url: 'https://thedfirreport.com/reports/',
    host: 'thedfirreport.com',
    category: 'PRIMARY RESEARCH',
    why: 'End-to-end intrusion case studies covering timelines, TTPs, indicators, and detections. Strong defensive reading for understanding how real incidents unfold.',
    lastReviewed: LAST_REVIEWED,
  },
  {
    id: 'portswigger-web-security-academy',
    title: 'PortSwigger Web Security Academy',
    publisher: 'PortSwigger',
    url: 'https://portswigger.net/web-security',
    host: 'portswigger.net',
    category: 'LEARN',
    why: 'Free web-security curriculum and safe hands-on labs from PortSwigger. Good for learning how web flaws work and how to test for them lawfully.',
    lastReviewed: LAST_REVIEWED,
  },
  {
    id: 'tryhackme',
    title: 'TryHackMe',
    publisher: 'TryHackMe',
    url: 'https://tryhackme.com/',
    host: 'tryhackme.com',
    category: 'LEARN',
    why: 'Guided browser labs spanning beginner to intermediate defensive and offensive paths. Practice happens only in sanctioned lab targets; some content is paid.',
    lastReviewed: LAST_REVIEWED,
  },
  {
    id: 'exploding-the-phone',
    title: 'Exploding the Phone',
    publisher: 'Exploding the Phone',
    url: 'https://explodingthephone.com/',
    host: 'explodingthephone.com',
    category: 'ARCHIVE',
    why: 'Deep curated archive of phone-phreaking history, including press coverage, technical documents, and FBI files. Historical context only; the site is dormant and some links are stale.',
    lastReviewed: LAST_REVIEWED,
  },
];
