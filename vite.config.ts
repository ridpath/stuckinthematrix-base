import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
      watch: {
        // Local-only temp/build copies can contain locked media files on Windows;
        // watching them can crash the shared dev server with EBUSY.
        ignored: [
          '**/.tmp-*/**',
          '**/.tmp-*',
          '**/.git/**',
          '**/node_modules/**',
          '**/dist/**',
          '**/build/**',
          '**/test-results/**',
          '**/playwright-report/**',
          '**/.superpowers/**',
        ],
      },
      proxy: {
        '/local-llm': {
          target: 'http://localhost:11434',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/local-llm/, ''),
        },
        '/lmstudio-llm': {
          target: 'http://localhost:1234',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/lmstudio-llm/, ''),
        },
      },
    },
    plugins: [react()],
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
  };
});
