import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/** Derlenen dosyaların listesini service worker'a gömer; site ilk açılıştan sonra çevrimdışı da çalışır. */
function serviceWorker() {
  return {
    name: 'service-worker',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const files = Object.keys(bundle)
        .filter((f) => f.startsWith('assets/') && !f.endsWith('.map'))
        .map((f) => `/${f}`)
        .sort();
      const precache = ['/', '/favicon.svg', '/manifest.webmanifest', ...files];
      const source = readFileSync(new URL('./src/sw.js', import.meta.url), 'utf8');
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: source.replace('self.__PRECACHE__', JSON.stringify(precache)),
      });
    },
  };
}

export default defineConfig({ plugins: [react(), serviceWorker()] });
