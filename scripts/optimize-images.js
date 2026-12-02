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
const targetWidths = [400, 800, 1200];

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

  const rootTag = source.match(/<svg\b[^>]*>/)?.[0];
  const width = Number(rootTag?.match(/\bwidth=["']([\d.]+)/)?.[1]);
  const height = Number(rootTag?.match(/\bheight=["']([\d.]+)/)?.[1]);

  if (!width || !height) {
    throw new Error(`${entry.name} must define numeric SVG width and height.`);
  }

  const widths = targetWidths.filter((targetWidth) => targetWidth < width);
  widths.push(width);

  for (const targetWidth of [...new Set(widths)]) {
    const targetHeight = Math.round((height * targetWidth) / width);
    const responsiveSvg = source.replace(
      rootTag,
      rootTag
        .replace(/\bwidth=["'][^"']+["']/, `width="${targetWidth}"`)
        .replace(/\bheight=["'][^"']+["']/, `height="${targetHeight}"`),
    );
    const result = optimize(responsiveSvg, {
      path: sourcePath,
      multipass: true,
    });

    await fs.writeFile(
      path.join(
        outputDirectory,
        `${path.parse(entry.name).name}-${targetWidth}.svg`,
      ),
      result.data,
    );
  }

  console.log(
    `Optimized ${entry.name} at ${[...new Set(widths)].join(', ')}px`,
  );
}
