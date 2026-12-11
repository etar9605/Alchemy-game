import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

// GitHub Pages serves the game under /<repo>/, so the Pages build sets PAGES_BASE.
// Local dev and AI Studio leave it unset and keep serving from "/".
const base = process.env.PAGES_BASE || '/';

export default defineConfig(() => {
  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      // The code refers to images as "/assets/..." and "/src/assets/...". Under a
      // sub-path base those must start with the base, so prefix them at build time.
      base !== '/' && {
        name: 'prefix-root-asset-urls',
        apply: 'build' as const,
        enforce: 'pre' as const,
        transform(code: string, id: string) {
          if (!/\/src\/.*\.[jt]sx?$/.test(id)) return null;
          const out = code.replace(/(['"`(])\/(assets|src\/assets)\//g, `$1${base}$2/`);
          return out === code ? null : { code: out, map: null };
        },
      },
    ].filter(Boolean),
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
