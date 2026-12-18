/**
 * Generate ikon PNG PWA dari mark Persona AM (SVG → PNG, deterministik).
 * Jalankan: npm run icons
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public");

function markSvg(size, { maskable = false } = {}) {
  const pad = maskable ? size * 0.5 : 0; // maskable: konten di zona aman tengah
  const inner = size - pad * 2;
  const s = inner / 100; // skala koordinat desain 100x100
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" fill="#0a0a0b"/>
  <g transform="translate(${pad} ${pad}) scale(${s})">
    <rect x="4" y="4" width="92" height="92" rx="21" fill="#111114" stroke="#f4f4f5" stroke-opacity="0.55" stroke-width="3.5"/>
    <rect x="20" y="27" width="37" height="10.5" rx="5.25" fill="#f4f4f5" fill-opacity="0.92"/>
    <rect x="33" y="46" width="45" height="10.5" rx="5.25" fill="#f4f4f5" fill-opacity="0.45"/>
    <rect x="20" y="65" width="28" height="10.5" rx="5.25" fill="#f4f4f5" fill-opacity="0.68"/>
    <rect x="71" y="22" width="7" height="56" rx="3.5" fill="#c6f24e"/>
  </g>
</svg>`;
}

await mkdir(outDir, { recursive: true });

const jobs = [
  ["icon-192.png", 192, {}],
  ["icon-512.png", 512, {}],
  ["icon-maskable-512.png", 512, { maskable: true }],
  ["apple-touch-icon.png", 180, {}],
];

for (const [name, size, opts] of jobs) {
  const buf = Buffer.from(markSvg(size, opts));
  await sharp(buf).png({ compressionLevel: 9 }).toFile(path.join(outDir, name));
  console.log(`✓ ${name} (${size}x${size})`);
}

console.log("Ikon selesai →", outDir);
