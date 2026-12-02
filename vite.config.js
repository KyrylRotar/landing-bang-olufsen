import { rename } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vituum from 'vituum';
import pug from '@vituum/vite-plugin-pug';

const root = path.dirname(fileURLToPath(import.meta.url));

const renamePugHtmlOutput = () => ({
  name: 'rename-pug-html-output',
  async writeBundle(options, bundle) {
    for (const output of Object.values(bundle)) {
      if (output.fileName.endsWith('.pug.html')) {
        const outputDirectory = options.dir ?? path.join(root, 'dist');
        await rename(
          path.resolve(outputDirectory, output.fileName),
          path.resolve(
            outputDirectory,
            output.fileName.replace(/\.pug\.html$/, '.html'),
          ),
        );
      }
    }
  },
});

export default ({ command, isPreview }) => ({
  base: command === 'serve' && !isPreview ? '/' : '/landing-bang-olufsen/',
  build: {
    rolldownOptions: {
      output: {
        assetFileNames: (assetInfo) =>
          assetInfo.name?.endsWith('.css')
            ? 'assets/main.css'
            : 'assets/[name]-[hash][extname]',
      },
    },
  },
  plugins: [
    vituum({
      imports: {
        filenamePattern: {
          '+.css': [],
          '+.scss': [],
        },
      },
    }),
    pug({ root: '.' }),
    renamePugHtmlOutput(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(root, 'src'),
      '@assets': path.resolve(root, 'src/assets'),
    },
  },
});
