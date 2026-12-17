/**
 * Manifest validator for the generated archive and audio catalogues.
 *
 * This is a Node-only tool: the app must never read public/docs or public/audio
 * at runtime. `validateManifests` returns human-readable errors; an empty array
 * means the generated manifests match the files on disk.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ARCHIVE_MANIFEST,
  type ArchiveDocEntry,
  type ProvenanceRecord,
} from '../src/data/archive/manifest';
import {
  AUDIO_MANIFEST,
  type AudioAuditionStatus,
  type AudioManifestEntry,
  type LineType,
} from '../src/data/audio/manifest';

const VALID_COLLECTIONS: readonly ArchiveDocEntry['collection'][] = [
  'PHRACK',
  'LOD',
  'PRIVATELINE',
  'TEXTFILE',
  'OTHER',
];

const VALID_PERMISSIONS: readonly ProvenanceRecord['permission'][] = [
  'public-domain',
  'permission-granted',
  'archival-copy',
  'fictional',
];

const VALID_STATUSES: readonly ProvenanceRecord['status'][] = [
  'historical',
  'fictional',
  'reconstruction',
];

const VALID_REDACTIONS: readonly ArchiveDocEntry['redaction'][] = [
  'none',
  'emails',
  'emails-and-numbers',
];

const VALID_LINE_TYPES: readonly LineType[] = [
  'crossbar',
  'step',
  'ess',
  'digital',
  'operator',
  'ani',
  'ringback',
  'trunk-congestion',
  'blue-box',
  'red-box',
  'conference',
  'time-weather',
  'prank',
];

const VALID_AUDITION_STATUSES: readonly AudioAuditionStatus[] = [
  'verified',
  'unverified',
];

const PLACEHOLDER_TRANSCRIPT = /^\[(?:pending classification|pending|todo|tbd)\]$/i;

function sha256File(filePath: string): string {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex');
}

function isInside(parent: string, child: string): boolean {
  const relative = path.relative(parent, child);
  return (
    relative !== '' &&
    relative !== '..' &&
    !relative.startsWith(`..${path.sep}`) &&
    !path.isAbsolute(relative)
  );
}

function resolveUnder(root: string, relativePath: string): string | null {
  if (!relativePath || path.isAbsolute(relativePath)) return null;
  const resolved = path.resolve(root, relativePath);
  return isInside(root, resolved) ? resolved : null;
}

function relativePosix(root: string, filePath: string): string {
  return path.relative(root, filePath).split(path.sep).join('/');
}

function walkFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const files: string[] = [];
  for (const dirent of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, dirent.name);
    if (dirent.isDirectory()) {
      files.push(...walkFiles(fullPath));
    } else if (dirent.isFile()) {
      files.push(fullPath);
    }
  }
  return files.sort();
}

function validateProvenance(
  provenance: ProvenanceRecord | undefined,
  label: string,
  errors: string[],
): void {
  if (!provenance || typeof provenance !== 'object') {
    errors.push(`${label} has no provenance record`);
    return;
  }
  if (typeof provenance.sourceUrl !== 'string') {
    errors.push(`${label} provenance.sourceUrl must be a string`);
  }
  if (typeof provenance.sourceName !== 'string' || !provenance.sourceName.trim()) {
    errors.push(`${label} provenance.sourceName is empty`);
  }
  if (typeof provenance.rightsHolder !== 'string' || !provenance.rightsHolder.trim()) {
    errors.push(`${label} provenance.rightsHolder is empty`);
  }
  if (!VALID_PERMISSIONS.includes(provenance.permission)) {
    errors.push(`${label} provenance.permission "${String(provenance.permission)}" is not allowed`);
  }
  if (typeof provenance.retrievedAt !== 'string' || !provenance.retrievedAt.trim()) {
    errors.push(`${label} provenance.retrievedAt is empty`);
  }
  if (
    typeof provenance.sha256 !== 'string' ||
    !/^[a-f0-9]{64}$/i.test(provenance.sha256)
  ) {
    errors.push(`${label} provenance.sha256 is not a 64-character hex digest`);
  }
  if (!VALID_STATUSES.includes(provenance.status)) {
    errors.push(`${label} provenance.status "${String(provenance.status)}" is not allowed`);
  }
  if (provenance.notes !== undefined && typeof provenance.notes !== 'string') {
    errors.push(`${label} provenance.notes must be a string when present`);
  }
}

export function validateArchiveManifest(
  entries: readonly ArchiveDocEntry[],
  rootDir: string,
): string[] {
  const errors: string[] = [];
  const docsRoot = path.resolve(rootDir, 'public', 'docs');
  const docsRootExists = existsSync(docsRoot) && statSync(docsRoot).isDirectory();
  if (!docsRootExists) {
    errors.push(`archive: public/docs is missing under "${rootDir}"`);
  }

  const idCounts = new Map<string, number>();
  const pathCounts = new Map<string, number>();
  const fileCounts = new Map<string, number>();

  entries.forEach((entry, index) => {
    const label = `archive: entry ${entry?.id ? `"${entry.id}"` : `#${index}`}`;
    if (!entry || typeof entry !== 'object') {
      errors.push(`archive: entry #${index} is not an object`);
      return;
    }

    if (typeof entry.id !== 'string' || !entry.id.trim()) {
      errors.push(`${label} has an empty id`);
    } else {
      idCounts.set(entry.id, (idCounts.get(entry.id) ?? 0) + 1);
    }

    if (typeof entry.title !== 'string' || !entry.title.trim()) {
      errors.push(`${label} has an empty title`);
    }
    if (!VALID_COLLECTIONS.includes(entry.collection)) {
      errors.push(`${label} collection "${String(entry.collection)}" is not allowed`);
    }
    if (!VALID_REDACTIONS.includes(entry.redaction)) {
      errors.push(`${label} redaction "${String(entry.redaction)}" is not allowed`);
    }
    if (
      !Array.isArray(entry.tags) ||
      entry.tags.length === 0 ||
      !entry.tags.every((tag) => typeof tag === 'string' && tag.trim().length > 0)
    ) {
      errors.push(`${label} must have at least one non-empty tag`);
    }

    validateProvenance(entry.provenance, label, errors);

    if (typeof entry.path !== 'string' || !entry.path.trim()) {
      errors.push(`${label} has an empty path`);
      return;
    }
    pathCounts.set(entry.path, (pathCounts.get(entry.path) ?? 0) + 1);

    if (!docsRootExists) return;
    const resolved = resolveUnder(docsRoot, entry.path);
    if (!resolved) {
      errors.push(`${label} path "${entry.path}" escapes public/docs`);
      return;
    }
    if (!existsSync(resolved) || !statSync(resolved).isFile()) {
      errors.push(
        `${label} path "${entry.path}" does not exist as a file under public/docs`,
      );
      return;
    }

    const relative = relativePosix(docsRoot, resolved);
    fileCounts.set(relative, (fileCounts.get(relative) ?? 0) + 1);

    const diskSize = statSync(resolved).size;
    if (typeof entry.byteSize !== 'number' || entry.byteSize !== diskSize) {
      errors.push(
        `${label} byteSize ${String(entry.byteSize)} does not match disk size ${diskSize}`,
      );
    }

    const expectedHash = sha256File(resolved);
    if (entry.provenance?.sha256 !== expectedHash) {
      errors.push(
        `${label} sha256 mismatch (manifest ${entry.provenance?.sha256 ?? 'missing'}, disk ${expectedHash})`,
      );
    }
  });

  for (const [id, count] of idCounts) {
    if (count > 1) errors.push(`archive: duplicate id "${id}" (${count} entries)`);
  }
  for (const [entryPath, count] of pathCounts) {
    if (count > 1) {
      errors.push(`archive: duplicate path "${entryPath}" (${count} entries)`);
    }
  }

  if (docsRootExists) {
    for (const file of walkFiles(docsRoot)) {
      const relative = relativePosix(docsRoot, file);
      const count = fileCounts.get(relative) ?? 0;
      if (count === 0) {
        errors.push(`archive: file "${relative}" under public/docs has no manifest entry`);
      } else if (count > 1) {
        errors.push(
          `archive: file "${relative}" under public/docs has ${count} manifest entries`,
        );
      }
    }
  }

  return errors;
}

export function validateAudioManifest(
  entries: readonly AudioManifestEntry[],
  rootDir: string,
): string[] {
  const errors: string[] = [];
  const audioRoot = path.resolve(rootDir, 'public', 'audio');
  const audioRootExists = existsSync(audioRoot) && statSync(audioRoot).isDirectory();
  if (!audioRootExists) {
    errors.push(`audio: public/audio is missing under "${rootDir}"`);
  }

  const idCounts = new Map<string, number>();
  const pathCounts = new Map<string, number>();
  const fileCounts = new Map<string, number>();

  entries.forEach((entry, index) => {
    const label = `audio: entry ${entry?.id ? `"${entry.id}"` : `#${index}`}`;
    if (!entry || typeof entry !== 'object') {
      errors.push(`audio: entry #${index} is not an object`);
      return;
    }

    if (typeof entry.id !== 'string' || !entry.id.trim()) {
      errors.push(`${label} has an empty id`);
    } else {
      idCounts.set(entry.id, (idCounts.get(entry.id) ?? 0) + 1);
    }

    if (!VALID_LINE_TYPES.includes(entry.lineType)) {
      errors.push(`${label} lineType "${String(entry.lineType)}" is not allowed`);
    }
    if (typeof entry.transcript !== 'string' || !entry.transcript.trim()) {
      errors.push(`${label} has an empty transcript`);
    } else if (PLACEHOLDER_TRANSCRIPT.test(entry.transcript.trim())) {
      errors.push(`${label} transcript is still a placeholder`);
    }
    if (
      typeof entry.durationSec !== 'number' ||
      !Number.isFinite(entry.durationSec) ||
      entry.durationSec <= 0
    ) {
      errors.push(`${label} durationSec must be greater than 0`);
    }
    if (typeof entry.loopable !== 'boolean') {
      errors.push(`${label} loopable must be a boolean`);
    }
    if (typeof entry.conference !== 'boolean') {
      errors.push(`${label} conference must be a boolean`);
    }
    if (!VALID_AUDITION_STATUSES.includes(entry.auditionStatus)) {
      errors.push(
        `${label} auditionStatus "${String(entry.auditionStatus)}" is not allowed`,
      );
    }
    if (
      entry.duplicateOf !== undefined &&
      (typeof entry.duplicateOf !== 'string' || !entry.duplicateOf.trim())
    ) {
      errors.push(`${label} duplicateOf must be a non-empty id when present`);
    }
    if (
      entry.derivedFrom !== undefined &&
      (typeof entry.derivedFrom !== 'string' || !entry.derivedFrom.trim())
    ) {
      errors.push(`${label} derivedFrom must be a non-empty id when present`);
    }

    validateProvenance(entry.provenance, label, errors);

    if (typeof entry.path !== 'string' || !entry.path.trim()) {
      errors.push(`${label} has an empty path`);
      return;
    }
    pathCounts.set(entry.path, (pathCounts.get(entry.path) ?? 0) + 1);

    if (!entry.path.startsWith('/audio/')) {
      errors.push(`${label} path "${entry.path}" must start with /audio/`);
      return;
    }
    if (!audioRootExists) return;

    const relativePath = entry.path.slice('/audio/'.length);
    const resolved = resolveUnder(audioRoot, relativePath);
    if (!resolved) {
      errors.push(`${label} path "${entry.path}" escapes public/audio`);
      return;
    }
    if (!existsSync(resolved) || !statSync(resolved).isFile()) {
      errors.push(
        `${label} path "${entry.path}" does not exist as a file under public/audio`,
      );
      return;
    }

    // Every file under public/audio is covered, including the used Doorbell
    // assets in doorbell/. The raw download cache lives outside public/.
    const relative = relativePosix(audioRoot, resolved);
    fileCounts.set(relative, (fileCounts.get(relative) ?? 0) + 1);

    const expectedHash = sha256File(resolved);
    if (entry.provenance?.sha256 !== expectedHash) {
      errors.push(
        `${label} sha256 mismatch (manifest ${entry.provenance?.sha256 ?? 'missing'}, disk ${expectedHash})`,
      );
    }
  });

  for (const [id, count] of idCounts) {
    if (count > 1) errors.push(`audio: duplicate id "${id}" (${count} entries)`);
  }
  for (const [entryPath, count] of pathCounts) {
    if (count > 1) {
      errors.push(`audio: duplicate path "${entryPath}" (${count} entries)`);
    }
  }

  const entriesById = new Map<string, AudioManifestEntry>();
  for (const entry of entries) {
    if (!entry || typeof entry !== 'object') continue;
    if (typeof entry.id === 'string' && entry.id.trim() && !entriesById.has(entry.id)) {
      entriesById.set(entry.id, entry);
    }
  }
  entries.forEach((entry, index) => {
    if (!entry || typeof entry !== 'object') return;
    const label = `audio: entry ${entry.id ? `"${entry.id}"` : `#${index}`}`;
    if (typeof entry.duplicateOf === 'string' && entry.duplicateOf.trim()) {
      if (entry.duplicateOf === entry.id) {
        errors.push(`${label} duplicateOf cannot point at itself`);
      } else {
        const target = entriesById.get(entry.duplicateOf);
        if (!target) {
          errors.push(
            `${label} duplicateOf "${entry.duplicateOf}" does not match a manifest id`,
          );
        } else if (target.provenance?.sha256 !== entry.provenance?.sha256) {
          errors.push(`${label} duplicateOf target "${entry.duplicateOf}" has a different sha256`);
        }
      }
    }
    if (typeof entry.derivedFrom === 'string' && entry.derivedFrom.trim()) {
      if (entry.derivedFrom === entry.id) {
        errors.push(`${label} derivedFrom cannot point at itself`);
      } else if (!entriesById.has(entry.derivedFrom)) {
        errors.push(
          `${label} derivedFrom "${entry.derivedFrom}" does not match a manifest id`,
        );
      }
    }
  });

  const idsByHash = new Map<string, string[]>();
  for (const entry of entries) {
    if (!entry || typeof entry !== 'object' || entry.duplicateOf) continue;
    const hash = entry.provenance?.sha256;
    if (typeof hash !== 'string') continue;
    const ids = idsByHash.get(hash) ?? [];
    ids.push(entry.id ?? '?');
    idsByHash.set(hash, ids);
  }
  for (const [hash, ids] of idsByHash) {
    if (ids.length > 1) {
      errors.push(
        `audio: identical sha256 ${hash} shared by distinct ids ${ids
          .map((id) => `"${id}"`)
          .join(', ')}; set duplicateOf on intentional aliases`,
      );
    }
  }

  if (audioRootExists) {
    for (const file of walkFiles(audioRoot)) {
      const relative = relativePosix(audioRoot, file);
      if (relative.split('/').some((segment) => segment.startsWith('.tmp'))) continue;
      const count = fileCounts.get(relative) ?? 0;
      if (count === 0) {
        errors.push(
          `audio: file "${relative}" under public/audio has no manifest entry`,
        );
      } else if (count > 1) {
        errors.push(
          `audio: file "${relative}" under public/audio has ${count} manifest entries`,
        );
      }
    }
  }

  return errors;
}

export function validateManifests(rootDir: string): string[] {
  return [
    ...validateArchiveManifest(ARCHIVE_MANIFEST, rootDir),
    ...validateAudioManifest(AUDIO_MANIFEST, rootDir),
  ];
}

function isDirectInvocation(): boolean {
  const entryPoint = process.argv[1];
  if (!entryPoint) return false;
  return path.resolve(entryPoint) === path.resolve(fileURLToPath(import.meta.url));
}

if (isDirectInvocation()) {
  const errors = validateManifests(process.cwd());
  if (errors.length > 0) {
    console.error(`manifest validation failed with ${errors.length} error(s):`);
    for (const error of errors) console.error(`  - ${error}`);
    process.exitCode = 1;
  } else {
    console.log(
      `manifests valid: ${ARCHIVE_MANIFEST.length} archive documents, ${AUDIO_MANIFEST.length} audio clips`,
    );
  }
}
