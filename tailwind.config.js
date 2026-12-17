/** @type {import('tailwindcss').Config} */
export default {
  // The runtime CDN scanned the whole document; this build-time scan covers
  // every source file that can produce a class name, including the root-level
  // curriculum modules (sideQuests.tsx) and index.html.
  content: [
    './index.html',
    './*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
    './utils/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      // Local/system stacks only. Inter and JetBrains Mono are used when the
      // player already has them installed; otherwise the platform stack takes
      // over. No font file is fetched at runtime.
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
        mono: [
          'JetBrains Mono',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'Liberation Mono',
          'Courier New',
          'monospace',
        ],
      },
    },
  },
  plugins: [],
};
