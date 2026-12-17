import { defineConfig } from 'vitest/config';
import { loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath, URL } from 'node:url';
import { readFileSync } from 'node:fs';

/**
 * Content-Security-Policy for production builds (GitHub Pages can't send headers, so
 * it goes in a meta tag). Dev is left alone: Vite's hot reload needs inline scripts.
 * - script-src 'self': no inline or third-party scripts can run.
 * - style-src 'unsafe-inline': animation libraries set style attributes.
 * - connect-src: only this app and the configured Supabase project.
 * - worker-src blob:: confetti renders in a worker.
 */
function csp(): Plugin {
  return {
    name: 'cadence-csp',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const supa =
          process.env.VITE_SUPABASE_URL ??
          loadEnv('production', process.cwd(), 'VITE_').VITE_SUPABASE_URL;
        const host =
          supa && /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(supa) ? new URL(supa).host : null;
        const connect = ["'self'", ...(host ? [`https://${host}`, `wss://${host}`] : [])].join(' ');
        const policy = [
          "default-src 'self'",
          "script-src 'self'",
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data: blob:",
          "font-src 'self' data:",
          `connect-src ${connect}`,
          "worker-src 'self' blob:",
          "manifest-src 'self'",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'self'",
        ].join('; ');
        return html.replace(
          '<meta charset="UTF-8" />',
          `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />\n    <meta name="referrer" content="strict-origin-when-cross-origin" />`,
        );
      },
    },
  };
}

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  version: string;
};

// GitHub Pages serves the app from /<repo-name>/. The deploy workflow sets BASE_PATH.
const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  base,
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  plugins: [
    react(),
    csp(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Cadence: Daily Discipline Tracker',
        short_name: 'Cadence',
        description: 'Log your focus time. See your discipline, day by day.',
        theme_color: '#0A0B0F',
        background_color: '#0A0B0F',
        display: 'standalone',
        start_url: '.',
        scope: '.',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2}'],
        navigateFallback: 'index.html',
        // Never treat auth or API traffic as app navigation, and never cache it.
        navigateFallbackDenylist: [/\/auth\/v1\//, /\/rest\/v1\//],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  build: {
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          charts: ['recharts'],
          motion: ['framer-motion'],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    css: false,
    // Tests run in local-only mode unless a test opts in to the cloud.
    env: { TZ: 'Asia/Kolkata', VITE_SUPABASE_URL: '', VITE_SUPABASE_PUBLISHABLE_KEY: '' },
  },
});
