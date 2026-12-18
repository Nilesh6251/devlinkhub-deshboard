import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import viteCompression from 'vite-plugin-compression';
import { VitePWA } from 'vite-plugin-pwa';
import { visualizer } from 'rollup-plugin-visualizer';
import path from 'path';
import { createApi } from './server/api.mjs';

const NGROK_ALLOWED_HOSTS = [
  '.ngrok-free.app',
  '.ngrok-free.dev',
  '.ngrok.app',
  '.ngrok.dev',
  '.ngrok.io',
];

export default defineConfig({
  server: {
    host: 'localhost',
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.devlinkhub/**', '**/*.sqlite*'],
    },
    allowedHosts: NGROK_ALLOWED_HOSTS,
  },
  preview: {
    host: 'localhost',
    allowedHosts: NGROK_ALLOWED_HOSTS,
  },
  plugins: [
    {
      name: 'devlinkhub-api',
      configureServer(server) {
        const api = createApi({ demo: true });
        server.middlewares.use('/api', api);
        server.httpServer?.once('close', api.close);
      },
      configurePreviewServer(server) {
        const api = createApi({ demo: true });
        server.middlewares.use('/api', api);
        server.httpServer?.once('close', api.close);
      },
    },
    react(),
    viteCompression({ algorithm: 'gzip', ext: '.gz', threshold: 1024 }),
    viteCompression({ algorithm: 'brotliCompress', ext: '.br', threshold: 1024 }),
    VitePWA({
      selfDestroying: true,
      registerType: 'autoUpdate',
      manifest: {
        name: 'DevLinkHub Organizer OS',
        short_name: 'DevLinkHub',
        theme_color: '#0A0A0A',
        background_color: '#FAFAFA',
        display: 'standalone',
        icons: [
          {
            src: '/devlink-logo.jpg',
            sizes: '512x512',
            type: 'image/jpeg',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,jpg,svg,json}'],
        globIgnores: ['**/stats.html'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
      },
    }),
    ...(process.env.ANALYZE === 'true'
      ? [
          visualizer({
            filename: 'dist/stats.html',
            gzipSize: true,
            brotliSize: true,
          }),
        ]
      : []),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    cssCodeSplit: true,
    chunkSizeWarningLimit: 500,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (/node_modules[\\/](react-dom|react|scheduler)[\\/]/.test(id)) {
            return 'react-vendor';
          }
          if (id.includes('react-router')) return 'router';
          if (id.includes('framer-motion')) return 'motion';
          if (id.includes('recharts') || id.includes('d3-')) return 'charts';
          if (id.includes('react-simple-maps') || id.includes('topojson')) return 'map';
          if (id.includes('@tiptap') || id.includes('prosemirror')) return 'editor';
          if (id.includes('@tanstack/react-table') || id.includes('@tanstack/react-virtual')) {
            return 'table';
          }
          if (id.includes('@tanstack/react-query')) return 'query';
          if (id.includes('@radix-ui')) return 'radix';
          if (id.includes('lucide-react')) return 'icons';
          return undefined;
        },
      },
    },
  },
});
