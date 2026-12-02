import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);
const sourceDirectory = path.join(
  projectRoot,
  'src',
  'assets',
  'images',
  'source',
);
const outputDirectory = path.join(projectRoot, 'public', 'images');
const supportedExtensions = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.avif',
  '.tif',
  '.tiff',
]);
const targetWidths = [400, 800, 1200];

await fs.mkdir(outputDirectory, { recursive: true });

const sourceFiles = (
  await fs.readdir(sourceDirectory, { withFileTypes: true }).catch((error) => {
    if (error.code === 'ENOENT') return [];
    throw error;
  })
).filter(
  (entry) =>
    entry.isFile() &&
    supportedExtensions.has(path.extname(entry.name).toLowerCase()),
);

if (sourceFiles.length === 0) {
  console.log(
    `No source images found in ${path.relative(projectRoot, sourceDirectory)}.`,
  );
} else {
  for (const entry of sourceFiles) {
    const sourcePath = path.join(sourceDirectory, entry.name);
    const name = path.parse(entry.name).name;
    const metadata = await sharp(sourcePath).metadata();
    const widths = targetWidths.filter((width) => width < metadata.width);
    widths.push(metadata.width);

    for (const width of [...new Set(widths)]) {
      const resized = sharp(sourcePath).resize({
        width,
        withoutEnlargement: true,
      });
      const prefix = `${name}-${width}`;

      await Promise.all([
        resized
          .clone()
          .avif()
          .toFile(path.join(outputDirectory, `${prefix}.avif`)),
        resized
          .clone()
          .webp()
          .toFile(path.join(outputDirectory, `${prefix}.webp`)),
        resized
          .clone()
          .flatten({ background: '#ffffff' })
          .jpeg()
          .toFile(path.join(outputDirectory, `${prefix}.jpg`)),
      ]);
    }

    console.log(`Optimized ${entry.name}`);
  }
}
