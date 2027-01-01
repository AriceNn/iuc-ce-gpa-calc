import { readFileSync } from 'node:fs';
import { toNodeHandler } from 'better-auth/node';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

/** `npm run dev` ve `npm run preview` sırasında /api'yi de çalıştırır. */
function localApi() {
  const mount = (server) => {
    server.middlewares.use(async (req, res, next) => {
      if (!req.url.startsWith('/api/')) return next();
      const { handleApi } = await import('./server/handler.js');
      return toNodeHandler(handleApi)(req, res);
    });
  };
  return { name: 'local-api', configureServer: mount, configurePreviewServer: mount };
}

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

export default defineConfig(({ mode }) => {
  Object.assign(process.env, { ...loadEnv(mode, process.cwd(), ''), ...process.env });
  return { plugins: [react(), localApi(), serviceWorker()] };
});
