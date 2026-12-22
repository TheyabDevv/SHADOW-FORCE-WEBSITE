import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

const BASE = '/SHADOW-FORCE-WEBSITE/';

export default defineConfig(() => {
  return {
    base: BASE,
    plugins: [
      react(),
      tailwindcss(),
      {
        // Adds the repo base path to asset paths written like "/assets/..." or "/src/assets/..."
        name: 'prefix-asset-paths-with-base',
        enforce: 'pre' as const,
        transform(code: string, id: string) {
          if (id.includes('node_modules')) return null;
          if (!/\.(tsx?|jsx?)$/.test(id)) return null;
          const next = code.replace(
            /(["'`])\/(src\/assets|assets)\//g,
            (_m, quote, dir) => `${quote}${BASE}${dir}/`
          );
          return next === code ? null : { code: next, map: null };
        },
      },
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build' as const,
        closeBundle(error?: Error): void {
          if (error) return;

          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');

          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {
              recursive: true,
              force: true,
            });
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
