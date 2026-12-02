import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);
const distDirectory = path.join(projectRoot, 'dist');
const htmlPath = path.join(distDirectory, 'index.html');
const basePath = '/landing-bang-olufsen/';
const html = await fs.readFile(htmlPath, 'utf8');

const getAttribute = (tag, name) => {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = tag.match(
    new RegExp(
      `(?:^|\\s)${escapedName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,
      'i',
    ),
  );
  return match?.[1] ?? match?.[2] ?? match?.[3] ?? null;
};

const references = new Set();
const addReference = (rawUrl) => {
  if (!rawUrl || rawUrl.startsWith('data:') || rawUrl.startsWith('#')) {
    return;
  }

  const url = new URL(rawUrl, `https://example.test${basePath}`);
  if (url.origin !== 'https://example.test') {
    return;
  }
  if (!url.pathname.startsWith(basePath)) {
    throw new Error(
      `Local image URL is outside the configured base: ${rawUrl}`,
    );
  }

  const relativePath = decodeURIComponent(url.pathname.slice(basePath.length));
  if (path.extname(relativePath).toLowerCase() !== '.svg') {
    throw new Error(`Expected an SVG image URL, got: ${rawUrl}`);
  }
  references.add(relativePath);
};

if (/<script\b/i.test(html)) {
  throw new Error('The built page must not include JavaScript.');
}

const imageTags = [...html.matchAll(/<img\b[^>]*>/gi)].map(([tag]) => tag);
const pictureTags = [
  ...html.matchAll(/<picture\b[^>]*>[\s\S]*?<\/picture>/gi),
].map(([tag]) => tag);
const recommendedCards = [...html.matchAll(/class="recommended__card"/g)];
const categoryCards = [...html.matchAll(/class="categories__card"/g)];
const categoryImageLinks = [
  ...html.matchAll(/class="categories__image-link"/g),
];
const priorityImages = imageTags.filter(
  (tag) => getAttribute(tag, 'fetchpriority') === 'high',
);

if (
  recommendedCards.length !== 3 ||
  categoryCards.length !== 3 ||
  categoryImageLinks.length !== 6
) {
  throw new Error(
    `Expected 3 recommended cards, 3 categories, and 6 category images; found ${recommendedCards.length}, ${categoryCards.length}, and ${categoryImageLinks.length}.`,
  );
}

for (const name of [
  'Beosound A5',
  'Beoplay HX',
  'Beosound Theatre',
  'Portable speakers',
  'Earphones',
  'Smart Home',
]) {
  if (!html.includes(name)) {
    throw new Error(`The built page is missing required content: ${name}`);
  }
}

if (priorityImages.length !== 1) {
  throw new Error(
    `Expected exactly one high-priority image (hero), found ${priorityImages.length}.`,
  );
}

for (const tag of imageTags) {
  for (const requiredAttribute of ['alt', 'width', 'height']) {
    if (getAttribute(tag, requiredAttribute) === null) {
      throw new Error(
        `An image is missing its ${requiredAttribute} attribute.`,
      );
    }
  }

  addReference(getAttribute(tag, 'src'));
  const srcset = getAttribute(tag, 'srcset');
  if (srcset) {
    for (const candidate of srcset.split(',')) {
      addReference(candidate.trim().split(/\s+/)[0]);
    }
  }
}

for (const picture of pictureTags) {
  const image = picture.match(/<img\b[^>]*>/i)?.[0];
  if (!image) {
    throw new Error('A picture element has no fallback image.');
  }

  if (getAttribute(image, 'fetchpriority') === 'high') {
    if (getAttribute(image, 'loading') === 'lazy') {
      throw new Error('The hero image must not use lazy loading.');
    }
  } else if (getAttribute(image, 'loading') !== 'lazy') {
    throw new Error('Every non-hero picture image must use lazy loading.');
  }

  const source = picture.match(/<source\b[^>]*>/i)?.[0];
  if (
    !source ||
    !getAttribute(source, 'srcset') ||
    !getAttribute(source, 'sizes')
  ) {
    throw new Error(
      'Every picture must provide a responsive source and sizes.',
    );
  }

  const sourceSrcset = getAttribute(source, 'srcset');
  for (const candidate of sourceSrcset.split(',')) {
    addReference(candidate.trim().split(/\s+/)[0]);
  }
}

if (pictureTags.length === 0) {
  throw new Error(
    'No responsive picture elements were found in dist/index.html.',
  );
}

for (const relativePath of references) {
  const pathParts = relativePath.split(/[\\/]/);
  let currentPath = distDirectory;

  for (const part of pathParts) {
    const entries = await fs.readdir(currentPath);
    if (!entries.includes(part)) {
      throw new Error(
        `Image file is missing or has incorrect filename casing: ${relativePath}`,
      );
    }
    currentPath = path.join(currentPath, part);
  }

  const stats = await fs.stat(currentPath);
  if (!stats.isFile()) {
    throw new Error(`Image URL does not resolve to a file: ${relativePath}`);
  }
}

console.log(
  `Verified ${references.size} SVG image files and ${pictureTags.length} responsive pictures.`,
);
