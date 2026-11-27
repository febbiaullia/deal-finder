// SaleSignal entrypoint (Node 22, standard library only).
//
// The site is the app/ folder beside this file: plain static files a browser
// opens at app/index.html (ES modules, CSS, no build step, no network loads —
// every deal link out to a store is a plain <a href>). This program hands the
// site in: it copies app/ and screenshots/ to /output and writes
// /output/dossier.json with buildDossier from vendor/makefun-frontend.ts,
// the vendored make.fun library, which stays byte-for-byte as the kit ships
// it because the scorer rebuilds the dossier with its own copy.
//
// Before copying, the screenshots are validated against the scorer's caps
// (3–4 images, each at most 256 KiB, a whole PNG or JPEG) so a bad screenshot
// fails here, loudly, instead of at the gate.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const MAX_SHOT_BYTES = 262144; // 256 KiB, the scorer's per-screenshot cap
const MAX_LONG_SIDE = 1280; // the scorer's screenshot dimension caps
const MIN_SHORT_SIDE = 360;

// Read a PNG's width and height from its IHDR chunk (bytes 16–24).
function pngSize(buf: Buffer): { width: number; height: number } {
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

// Walk a JPEG's segments to the first start-of-frame marker (SOF0/SOF2),
// which carries the frame height and width.
function jpegSize(buf: Buffer): { width: number; height: number } {
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) throw new Error('malformed JPEG segment');
    const marker = buf[i + 1];
    if (marker === 0xc0 || marker === 0xc2) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  throw new Error('no JPEG start-of-frame marker found');
}

function checkScreenshots(dir: string): void {
  if (!existsSync(dir)) throw new Error('screenshots/ is missing');
  const shots = readdirSync(dir).filter((name) => !name.startsWith('.'));
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(`screenshots/ must hold 3 or 4 images, found ${shots.length}`);
  }
  for (const name of shots) {
    const path = join(dir, name);
    const size = statSync(path).size;
    if (size > MAX_SHOT_BYTES) throw new Error(`${name} is ${size} bytes, over the 256 KiB cap`);
    const buf = readFileSync(path);
    const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    if (!isPng && !isJpeg) throw new Error(`${name} is not a PNG or JPEG`);
    const { width, height } = isPng ? pngSize(buf) : jpegSize(buf);
    const longSide = Math.max(width, height);
    const shortSide = Math.min(width, height);
    if (longSide > MAX_LONG_SIDE) throw new Error(`${name} long side ${longSide}px is over ${MAX_LONG_SIDE}px`);
    if (shortSide < MIN_SHORT_SIDE) throw new Error(`${name} short side ${shortSide}px is under ${MIN_SHORT_SIDE}px`);
  }
}

checkScreenshots(join(here, 'screenshots'));

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files and directories in
// app/ or 16 MiB of app files).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

console.log('SaleSignal handed in: app/ and screenshots/ copied, dossier.json written.');
