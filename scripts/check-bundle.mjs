#!/usr/bin/env node
/**
 * Task 6.4 bundle gate.
 *
 * Measures the initial JavaScript payload of the production build: the entry
 * chunk from dist/index.html plus every chunk it statically imports (and their
 * static imports, transitively). Dynamic `import()` chunks are lazy loading by
 * definition and are reported separately, never counted against the gate.
 *
 * Baseline provenance (recorded before the React.lazy split):
 *   commit ef3351b, 2026-12-12, `npm run build`
 *   dist/assets/index-CD-Xe9J7.js — 2,281,624 bytes raw, 638,138 bytes gzip(9)
 *
 * The gate fails (non-zero exit) when the initial gzip size exceeds the
 * baseline by more than 10 %. It is deterministic and offline: built-in Node
 * modules only, no runtime dependency.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

/** The eager single-bundle build taken at the start of Task 6.4. */
export const BASELINE = Object.freeze({
  initialGzipBytes: 638138,
  commit: 'ef3351b',
  date: '2026-12-12',
  command: 'npm run build',
  note:
    'Eager single-bundle build before lazy loading: ' +
    'dist/assets/index-CD-Xe9J7.js, 2,281,624 bytes raw, gzip level 9.',
});

/** The gate allows the initial payload to grow at most 10 % over the baseline. */
export const BUDGET_RATIO = 1.1;

/**
 * Rollup/Vite emit static imports as `import"./chunk.js"`,
 * `import{a}from"./chunk.js"` and re-exports as `export{a}from"./chunk.js"`.
 * A dynamic import is `import("./chunk.js")`; the `(` after `import` keeps it
 * out of this pattern because the separator class excludes parentheses.
 */
const STATIC_IMPORT_RE =
  /(?:^|[;}\n])\s*(?:import|export)\s*(?:[^()"'`]*?\bfrom\s*)?["'](\.{1,2}\/[^"']+\.js)["']/g;

function walkJs(dir) {
  if (!existsSync(dir)) return [];
  const found = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      found.push(...walkJs(full));
    } else if (entry.isFile() && entry.name.endsWith('.js')) {
      found.push(full);
    }
  }
  return found;
}

function resolveAsset(distDir, src) {
  const clean = src.split('?')[0].split('#')[0];
  return path.resolve(distDir, clean.startsWith('/') ? clean.slice(1) : clean);
}

function staticImportsOf(file) {
  const code = readFileSync(file, 'utf8');
  const specs = [];
  for (const match of code.matchAll(STATIC_IMPORT_RE)) {
    const resolved = path.resolve(path.dirname(file), match[1]);
    if (existsSync(resolved) && statSync(resolved).isFile()) specs.push(resolved);
  }
  return specs;
}

/**
 * Pure measurement: entry chunks + transitive static imports, gzipped together.
 * Throws a descriptive error when the build output is missing or malformed.
 */
export function measureInitialJsGzip(distDir = path.join(process.cwd(), 'dist')) {
  const htmlPath = path.join(distDir, 'index.html');
  if (!existsSync(htmlPath)) {
    throw new Error(`Missing ${htmlPath}. Run \`npm run build\` before the bundle gate.`);
  }

  const html = readFileSync(htmlPath, 'utf8');
  const entrySources = Array.from(html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+\.js)["'][^>]*>/g)).map(
    (match) => resolveAsset(distDir, match[1]),
  );
  if (entrySources.length === 0) {
    throw new Error(
      `No module script found in ${htmlPath}. The bundle gate needs Vite's production entry chunk.`,
    );
  }

  // Fail closed: an entry chunk named in index.html that is missing on disk
  // means the build is broken, and a silently incomplete measurement would
  // pass the budget on the files it did find.
  for (const file of entrySources) {
    if (!existsSync(file) || !statSync(file).isFile()) {
      throw new Error(
        `Entry chunk missing from the build: ${path.relative(distDir, file)}. ` +
          'Run `npm run build` before the bundle gate.',
      );
    }
  }

  const initial = new Set();
  const queue = [...entrySources];
  while (queue.length > 0) {
    const file = queue.shift();
    if (!file || initial.has(file) || !existsSync(file)) continue;
    initial.add(file);
    for (const imported of staticImportsOf(file)) {
      if (!initial.has(imported)) queue.push(imported);
    }
  }

  const initialFiles = Array.from(initial).sort();
  const initialBytes = initialFiles.reduce((sum, file) => sum + statSync(file).size, 0);
  const gzipped = gzipSync(Buffer.concat(initialFiles.map((file) => readFileSync(file))), {
    level: 9,
  });

  const allJs = Array.from(new Set(walkJs(path.join(distDir, 'assets')).map((file) => path.resolve(file))));
  const lazyChunks = allJs
    .filter((file) => !initial.has(file))
    .sort()
    .map((file) => path.relative(distDir, file).split(path.sep).join('/'));

  return {
    distDir,
    entryFiles: entrySources.map((file) => path.relative(distDir, file).split(path.sep).join('/')),
    initialFiles: initialFiles.map((file) => path.relative(distDir, file).split(path.sep).join('/')),
    initialBytes,
    initialGzipBytes: gzipped.length,
    lazyChunks,
    lazyChunkCount: lazyChunks.length,
  };
}

/** Compares a measurement against the recorded baseline and 10 % budget. */
export function evaluateBudget(measurement, baseline = BASELINE) {
  const budgetBytes = Math.ceil(baseline.initialGzipBytes * BUDGET_RATIO);
  const ratio = measurement.initialGzipBytes / baseline.initialGzipBytes;
  return {
    ok: measurement.initialGzipBytes <= budgetBytes,
    initialBytes: measurement.initialBytes,
    initialGzipBytes: measurement.initialGzipBytes,
    baselineBytes: baseline.initialGzipBytes,
    budgetBytes,
    ratio,
    initialFiles: measurement.initialFiles,
    entryFiles: measurement.entryFiles,
    lazyChunks: measurement.lazyChunks,
    lazyChunkCount: measurement.lazyChunkCount,
    baseline: {
      bytes: baseline.initialGzipBytes,
      commit: baseline.commit,
      date: baseline.date,
      command: baseline.command,
      note: baseline.note,
    },
  };
}

/** Convenience wrapper used by the unit spec and the CLI. */
export function checkBundle(options = {}) {
  const measurement = measureInitialJsGzip(
    options.distDir ?? path.join(process.cwd(), 'dist'),
  );
  return evaluateBudget(measurement, options.baseline ?? BASELINE);
}

function formatKiB(bytes) {
  return `${(bytes / 1024).toFixed(2)} KiB`;
}

function main() {
  const json = process.argv.includes('--json');
  let report;
  try {
    report = checkBundle();
  } catch (error) {
    console.error(`[bundle] ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 2;
    return;
  }

  if (json) {
    // --json prints the machine report and, like the human CLI, fails closed:
    // a caller parsing the report must see an over-budget build in the exit
    // code, not just in report.ok.
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    if (!report.ok) process.exitCode = 1;
    return;
  }

  console.log('[bundle] initial JS payload');
  console.log(`  files:     ${report.initialFiles.join(', ')}`);
  console.log(`  raw:       ${report.initialBytes} B (${formatKiB(report.initialBytes)})`);
  console.log(`  gzip(9):   ${report.initialGzipBytes} B (${formatKiB(report.initialGzipBytes)})`);
  console.log(
    `  baseline:  ${report.baselineBytes} B (${formatKiB(report.baselineBytes)}) ` +
      `— ${report.baseline.commit} / ${report.baseline.date} / ${report.baseline.command}`,
  );
  console.log(
    `  budget:    ${report.budgetBytes} B (${formatKiB(report.budgetBytes)}) = baseline x ${BUDGET_RATIO}`,
  );
  console.log(`  ratio:     ${report.ratio.toFixed(3)}`);
  console.log(`  lazy:      ${report.lazyChunkCount} chunk(s): ${report.lazyChunks.join(', ') || 'none'}`);
  console.log(report.ok ? '[bundle] PASS: inside the 10 % budget.' : '[bundle] FAIL: over the 10 % budget.');
  if (!report.ok) process.exitCode = 1;
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (invokedDirectly) main();
