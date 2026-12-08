/**
 * Crops the client's WhatsApp photos (removing the phone-screenshot black bars
 * and the "Galaxy A13" watermark), gives them descriptive names and writes
 * high-quality WebP masters to src/assets/images. Astro then generates the
 * responsive WebP sizes from these masters at build time.
 *
 * Usage: node scripts/process-images.mjs [sourceDir]
 * sourceDir defaults to ../Images (the client's original photo folder).
 */
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const src = path.resolve(root, process.argv[2] ?? '../Images');
const out = path.join(root, 'src/assets/images');

const file = (stamp) => `WhatsApp Image 2026-12-08 at ${stamp}.jpeg`;

// crop = [left, top, width, height] in original pixel coordinates.
// width = target width of the master (upscales only where noted).
const jobs = [
  { from: '08.03.40', to: 'hero-arborist-climbing-gum-tree', crop: [0, 409, 921, 1090], width: 1600 },
  { from: '08.03.43 (2)', to: 'tree-removal-crane-dead-gum', crop: [0, 206, 921, 1634] },
  { from: '08.03.46 (1)', to: 'tree-pruning-large-gum-canopy', crop: [0, 204, 921, 1639] },
  { from: '08.03.47 (1)', to: 'land-clearing-excavator-trucks', crop: [0, 764, 921, 519] },
  { from: '08.03.43 (1)', to: 'truck-and-woodchipper-on-site', crop: [0, 520, 921, 900] },
  { from: '08.03.43', to: 'crane-assisted-tree-removal-driveway', crop: [0, 409, 921, 1090] },
  { from: '08.03.44 (1)', to: 'backyard-clearing-before', crop: [0, 764, 921, 519] },
  { from: '08.03.44', to: 'backyard-clearing-after', crop: [0, 764, 921, 519] },
  { from: '08.03.45 (1)', to: 'yucca-and-tree-removal-before', crop: [0, 678, 921, 691] },
  { from: '08.03.45', to: 'yucca-and-tree-removal-after', crop: [0, 678, 921, 691] },
  { from: '08.03.47 (2)', to: 'street-tree-work-in-progress', crop: [0, 764, 921, 519] },
  { from: '08.03.47', to: 'crane-roadside-tree-removal', crop: [0, 860, 921, 640] },
];

await mkdir(out, { recursive: true });

for (const job of jobs) {
  const [left, top, width, height] = job.crop;
  let img = sharp(path.join(src, file(job.from))).extract({ left, top, width, height });
  if (job.width && job.width > width) {
    img = img.resize({ width: job.width, kernel: 'lanczos3' }).sharpen({ sigma: 0.6 });
  }
  const dest = path.join(out, `${job.to}.webp`);
  const info = await img.webp({ quality: 90, effort: 6 }).toFile(dest);
  console.log(`${job.to}.webp  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} KB`);
}
