import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PAGES_ROOT = resolve(__dirname, 'src/pages');

const ROUTE_PATHS = [
  '/collections',
  '/collections/living-room',
  '/collections/dining',
  '/collections/accent-chairs',
  '/collections/lighting',
  '/collections/decor',
  '/collections/paintings',
  '/collections/interior-design',
  '/about',
  '/gallery',
  '/gallery/showroom',
  '/gallery/completed-projects',
  '/contact',
  '/admin',
  '/admin/login',
  '/admin/signup',
];

const PAGE_ENTRIES = {
  home: resolve(PAGES_ROOT, 'index.html'),
  collections: resolve(PAGES_ROOT, 'collections/index.html'),
  'collections-living-room': resolve(PAGES_ROOT, 'collections/living-room/index.html'),
  'collections-dining': resolve(PAGES_ROOT, 'collections/dining/index.html'),
  'collections-accent-chairs': resolve(PAGES_ROOT, 'collections/accent-chairs/index.html'),
  'collections-lighting': resolve(PAGES_ROOT, 'collections/lighting/index.html'),
  'collections-decor': resolve(PAGES_ROOT, 'collections/decor/index.html'),
  'collections-paintings': resolve(PAGES_ROOT, 'collections/paintings/index.html'),
  'collections-interior-design': resolve(PAGES_ROOT, 'collections/interior-design/index.html'),
  about: resolve(PAGES_ROOT, 'about/index.html'),
  gallery: resolve(PAGES_ROOT, 'gallery/index.html'),
  'gallery-showroom': resolve(PAGES_ROOT, 'gallery/showroom/index.html'),
  'gallery-completed-projects': resolve(PAGES_ROOT, 'gallery/completed-projects/index.html'),
  contact: resolve(PAGES_ROOT, 'contact/index.html'),
  admin: resolve(PAGES_ROOT, 'admin/index.html'),
  'admin-login': resolve(PAGES_ROOT, 'admin/login/index.html'),
  'admin-signup': resolve(PAGES_ROOT, 'admin/signup/index.html'),
  'not-found': resolve(PAGES_ROOT, '404/index.html'),
};

/**
 * Enforces consistent trailing slashes on directory routes across dev and preview servers.
 */
function mpaTrailingSlashPlugin() {
  const routeSet = new Set(ROUTE_PATHS);

  const middleware = (req, res, next) => {
    if (!req.url) {
      next();
      return;
    }

    const [pathname, search = ''] = req.url.split('?');
    if (routeSet.has(pathname)) {
      const target = `${pathname}/${search ? `?${search}` : ''}`;
      res.statusCode = 302;
      res.setHeader('Location', target);
      res.end();
      return;
    }

    next();
  };

  return {
    name: 'yankee-mpa-trailing-slash',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}

export default defineConfig({
  root: PAGES_ROOT,
  base: '/',
  appType: 'mpa',
  publicDir: resolve(__dirname, 'public'),
  envDir: __dirname,
  plugins: [tailwindcss(), mpaTrailingSlashPlugin()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@assets': resolve(__dirname, 'src/assets'),
      '@components': resolve(__dirname, 'src/components'),
      '@animations': resolve(__dirname, 'src/animations'),
      '@scripts': resolve(__dirname, 'src/scripts'),
      '@styles': resolve(__dirname, 'src/styles'),
      '@data': resolve(__dirname, 'src/data'),
      '@utils': resolve(__dirname, 'src/utils'),
      '@pages': PAGES_ROOT,
    },
  },
  server: {
    fs: {
      allow: [__dirname],
    },
    // Preview proxy hosts (e2b.app) must be accepted in this sandbox environment
    allowedHosts: true,
  },
  preview: {
    allowedHosts: true,
  },
  build: {
    outDir: resolve(__dirname, 'dist'),
    emptyOutDir: true,
    rollupOptions: {
      input: PAGE_ENTRIES,
    },
  },
});
