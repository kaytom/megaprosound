#!/usr/bin/env node
// ─── Photo gallery builder ───────────────────────────────────────────────────
// Turns the photos you drop into gallery/ into web-ready images for the
// "Our Work" page.
//
//   npm run gallery            process new or changed photos
//   npm run gallery -- --force reprocess every photo
//   npm run gallery -- --no-enhance   skip the colour/contrast/sharpen touch-up
//
// For every photo it:
//   • turns it the right way up (phones store rotation separately)
//   • removes hidden data such as GPS location and camera details
//   • gives a gentle touch-up: a little more colour, contrast and sharpness
//   • brightens dark photos and lifts flat (low-contrast) ones
//   • makes a large version (2048px) for the full-screen viewer and a smaller
//     one (640px tall) for the grid, both as compressed WebP
//   • records it in src/api/mock/data/gallery.json, which the page reads
//
// Sub-folders become filter buttons: gallery/weddings/*.jpg → "Weddings".
// iPhone Live Photo bundles (IMG_1234.pvt) are read as one photo; videos are ignored.
// Captions, alt text, categories and the order you set in gallery.json are kept
// on later runs. Set "hidden": true on an entry to keep a photo off the site
// (its web copies are deleted). Delete a photo from gallery/ and the next run
// removes it from the site.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = path.join(ROOT, 'gallery');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'gallery');
const OUT_URL = '/images/gallery';
const MANIFEST = path.join(ROOT, 'src', 'api', 'mock', 'data', 'gallery.json');

const FULL = { width: 2048, height: 2048, quality: 82 };
const THUMB = { width: 1400, height: 640, quality: 74 };
const CONCURRENCY = 4;
const PHOTO = /\.(jpe?g|png|webp|tiff?|avif|heic|heif)$/i;

const args = new Set(process.argv.slice(2));
const FORCE = args.has('--force');
const ENHANCE = !args.has('--no-enhance');

const slug = (s) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'photo';

const titleCase = (s) => s.replace(/[-_]+/g, ' ').trim().replace(/\b\w/g, (c) => c.toUpperCase());

/** "smith-wedding-03.jpg" → "Smith wedding". Camera names (IMG_1234) get a generic alt. */
function defaultAlt(file, category) {
  const base = path.parse(file).name;
  if (/^(img|dsc|dscf|dscn|pxl|photo|image|mvimg|p)[-_ ]?\d+/i.test(base) || /^\d[\d_ -]*$/.test(base)) {
    return category ? `${category} — Mega Prosound event` : 'Mega Prosound event photo';
  }
  const words = base.replace(/[-_]+/g, ' ').replace(/\s*\d+$/, '').trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : 'Mega Prosound event photo';
}

function listPhotos(dir, rel = '') {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    if (d.name.startsWith('.')) return [];
    const r = rel ? `${rel}/${d.name}` : d.name;
    if (d.isDirectory()) return listPhotos(path.join(dir, d.name), r);
    if (d.name.toLowerCase() === 'readme.md') return [];
    return PHOTO.test(d.name) ? [r] : [];
  });
}

/** HEIC (iPhone) needs converting first; macOS can do that with its built-in sips tool. */
function readableInput(abs) {
  if (!/\.(heic|heif)$/i.test(abs)) return { input: abs, cleanup: () => {} };
  if (process.platform !== 'darwin') {
    throw new Error('HEIC photos can only be converted on a Mac. Export them as JPEG instead.');
  }
  const tmp = path.join(os.tmpdir(), `mps-gallery-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`);
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '95', abs, '--out', tmp], { stdio: 'ignore' });
  return { input: tmp, cleanup: () => rmSync(tmp, { force: true }) };
}

/** Measure brightness and contrast so dark or flat photos can be corrected. */
async function exposure(input) {
  const { channels } = await sharp(input, { failOn: 'none' }).resize(256, 256, { fit: 'inside' }).greyscale().stats();
  return { mean: channels[0].mean, sd: channels[0].stdev };
}

function pipeline(input, box, quality, exp) {
  let img = sharp(input, { failOn: 'none' })
    .rotate() // apply the camera's orientation, then forget it
    .resize({ width: box.width, height: box.height, fit: 'inside', withoutEnlargement: true });
  if (ENHANCE) {
    // Dark venue shots: lift brightness (up to +25%); flat shots: stretch the tones
    const lift = Math.min(1.25, Math.max(1, 105 / Math.max(exp.mean, 1)));
    if (exp.sd < 48) img = img.normalise({ lower: 1, upper: 99 });
    img = img
      .modulate({ brightness: lift, saturation: 1.07 }) // a touch more colour
      .linear(1.05, -6) // gentle contrast lift
      .sharpen({ sigma: 0.6 }); // crisp after downsizing
  }
  // sharp drops EXIF/GPS by default; keep only the colour profile so colours stay true
  return img.withIccProfile('srgb').webp({ quality, effort: 5, smartSubsample: true });
}

async function processPhoto(abs, id) {
  const { input, cleanup } = readableInput(abs);
  try {
    const fullName = `${id}.webp`;
    const thumbName = `${id}-sm.webp`;
    const exp = await exposure(input);
    const full = await pipeline(input, FULL, FULL.quality, exp).toFile(path.join(OUT_DIR, fullName));
    const thumb = await pipeline(input, THUMB, THUMB.quality, exp).toFile(path.join(OUT_DIR, thumbName));
    const { dominant } = await sharp(input, { failOn: 'none' }).stats();
    const hex = (n) => n.toString(16).padStart(2, '0');
    return {
      src: `${OUT_URL}/${fullName}`,
      thumb: `${OUT_URL}/${thumbName}`,
      width: full.width,
      height: full.height,
      thumbWidth: thumb.width,
      color: `#${hex(dominant.r)}${hex(dominant.g)}${hex(dominant.b)}`,
    };
  } finally {
    cleanup();
  }
}

async function main() {
  mkdirSync(SRC_DIR, { recursive: true });
  mkdirSync(OUT_DIR, { recursive: true });

  const previous = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : [];
  const bySource = new Map(previous.map((p) => [p.source, p]));
  const files = listPhotos(SRC_DIR).sort((a, b) => a.localeCompare(b));
  const usedIds = new Set();
  const kept = [];
  const added = [];
  let processed = 0;
  let failed = 0;

  const jobs = [];
  for (const rel of files) {
    const abs = path.join(SRC_DIR, rel);
    const st = statSync(abs);
    const version = `${st.size}-${Math.round(st.mtimeMs)}`;
    // Live Photo bundles (IMG_1234.pvt/IMG_1234.HEIC) are not categories
    const parts = rel.split('/');
    const folder = parts.length > 1 && !/\.pvt$/i.test(parts[0]) ? parts[0] : null;
    const old = bySource.get(rel);
    const category = folder ? titleCase(folder) : (old?.category ?? null);

    let id = old?.id ?? slug(rel.replace(/\.pvt\/.*$/i, '').replace(/\.[^.]+$/, ''));
    while (usedIds.has(id)) id += '-x';
    usedIds.add(id);

    if (old?.hidden) {
      kept.push({ ...old, id, category, source: rel });
      continue;
    }
    const outputsExist = old?.src && existsSync(path.join(ROOT, 'public', old.src)) && existsSync(path.join(ROOT, 'public', old.thumb));
    if (old && old.version === version && outputsExist && !FORCE) {
      kept.push({ ...old, category });
      continue;
    }
    jobs.push({ rel, abs, version, category, old, id });
  }

  let next = 0;
  async function worker() {
    while (next < jobs.length) {
      const { rel, abs, version, category, old, id } = jobs[next++];
      try {
        const out = await processPhoto(abs, id);
        const entry = {
          id,
          ...out,
          alt: old?.alt ?? defaultAlt(rel, category),
          caption: old?.caption ?? '',
          category,
          source: rel,
          version,
        };
        processed++;
        console.log(`  ${old ? 'updated' : 'added  '} ${rel} → ${out.width}×${out.height}`);
        (old ? kept : added).push(entry);
      } catch (err) {
        failed++;
        console.log(`  skipped ${rel} (${err.message})`);
        if (old) kept.push(old);
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  added.sort((a, b) => a.source.localeCompare(b.source));

  // Newest uploads first, then the existing order (which you can rearrange in gallery.json)
  const manifest = [...added, ...previous.map((p) => kept.find((k) => k.source === p.source)).filter(Boolean)];

  // Remove web images whose original was deleted from gallery/
  const live = new Set(manifest.filter((p) => !p.hidden && p.src).flatMap((p) => [path.basename(p.src), path.basename(p.thumb)]));
  let removed = 0;
  for (const f of readdirSync(OUT_DIR)) {
    if (!live.has(f)) {
      rmSync(path.join(OUT_DIR, f));
      removed++;
    }
  }

  writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
  const shown = manifest.filter((p) => !p.hidden).length;
  console.log(
    `\nGallery: ${shown} photo${shown === 1 ? '' : 's'} on the site, ${manifest.length - shown} hidden ` +
      `(${processed} processed, ${removed} old file${removed === 1 ? '' : 's'} removed` +
      `${failed ? `, ${failed} skipped` : ''}).`,
  );
  if (!files.length) console.log('Put photos in the gallery/ folder, then run this again.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
