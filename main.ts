// The Friday Ledger — entry point for black-friday-deal-finder-01 (Node 22,
// standard library only).
//
// What this program does: the site itself is the plain static files in app/
// (index.html + ES modules + CSS, no build step), holding 77 real Black Friday
// 2026 deals; nothing the site runs, styles or shows loads over the network, and
// each deal links out to its store. This file hands the entry in: it copies app/
// and screenshots/ from beside this file into /output and writes
// /output/dossier.json, the summary the judge reads (your screenshots, the first
// load's files and bytes, and your source), using the vendored make.fun library.
//
// Leave vendor/makefun-frontend.ts exactly as it is: the scorer requires
// dossier.json to be byte for byte what its own copy writes, so the dossier is
// built with the vendored buildDossier, never by hand.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// Directory of this file, and the output directory (default /output in the
// grader's container, overridable for local runs).
const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The site is the whole entry: refuse to build a dossier for a missing app/
// instead of silently shipping an empty one.
const appDir = join(here, 'app');
if (!existsSync(appDir)) {
  throw new Error(`app/ not found beside main.ts (looked in ${appDir})`);
}

mkdirSync(out, { recursive: true });
cpSync(appDir, join(out, 'app'), { recursive: true });

// Screenshots are optional on disk (the scorer caps them at 4), but when they
// are present they must travel with the entry, so copy the whole folder.
mkdirSync(join(out, 'screenshots'), { recursive: true });
const shotsDir = join(here, 'screenshots');
if (existsSync(shotsDir)) cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): text_max_bytes shapes the bytes
// the dossier reports; the other caps refuse an entry the scorer would refuse
// anyway — more than 4 screenshots or one over 256 KiB; more than 993 files and
// directories in app/ or 16 MiB of app files (app/ counts beside /output's own
// 1000-entry cap, plus its screenshots/ and dossier.json).
const DOSSIER_TEXT_MAX_BYTES = 163840;
const SCREENSHOTS_MAX = 4;
const SCREENSHOT_MAX_BYTES = 262144;
const APP_MAX_FILES = 993;
const APP_MAX_BYTES = 16777216;

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: DOSSIER_TEXT_MAX_BYTES,
    screenshots: { max: SCREENSHOTS_MAX, max_bytes: SCREENSHOT_MAX_BYTES },
    app_max_files: APP_MAX_FILES,
    app_max_bytes: APP_MAX_BYTES,
  }),
);
