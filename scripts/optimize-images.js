import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { optimize } from 'svgo';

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

await fs.mkdir(outputDirectory, { recursive: true });

const sourceFiles = (
  await fs.readdir(sourceDirectory, { withFileTypes: true })
).filter((entry) => entry.isFile() && path.extname(entry.name) === '.svg');
const sourceNames = new Set(sourceFiles.map((entry) => entry.name));

for (const entry of await fs.readdir(outputDirectory, {
  withFileTypes: true,
})) {
  if (entry.isFile() && !sourceNames.has(entry.name)) {
    await fs.unlink(path.join(outputDirectory, entry.name));
  }
}

for (const entry of sourceFiles) {
  const sourcePath = path.join(sourceDirectory, entry.name);
  const source = await fs.readFile(sourcePath, 'utf8');

  if (/href=["'](?!data:|#)[^"']+\.(?:png|jpe?g|webp|avif)["']/i.test(source)) {
    throw new Error(
      `${entry.name} references a separate raster image; embed the image data in the SVG.`,
    );
  }

  const result = optimize(source, {
    path: sourcePath,
    multipass: true,
  });

  await fs.writeFile(path.join(outputDirectory, entry.name), result.data);
  console.log(`Optimized ${entry.name}`);
}
