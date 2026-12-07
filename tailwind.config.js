/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'system-ui',
          'sans-serif',
        ],
        heading: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'system-ui',
          'sans-serif',
        ],
        mono: [
          '"JetBrains Mono"',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
      colors: {
        brand: {
          midnight: '#0B1020',
          charcoal: '#111827',
          indigo: '#4F46E5',
          violet: '#6366F1',
          cyan: '#0891B2',
          50: '#EEF2FF',
          100: '#E0E7FF',
        },
        canvas: 'var(--bg-canvas)',
        surface: {
          DEFAULT: 'var(--surface-card)',
          muted: 'var(--surface-2)',
          hover: 'var(--surface-hover)',
          sidebar: 'var(--surface-sidebar)',
        },
        border: {
          DEFAULT: 'var(--border-subtle)',
          hover: 'var(--border-hover)',
        },
        ink: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          tertiary: 'var(--text-muted)',
        },
      },
      boxShadow: {
        saas: '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 12px rgba(15, 23, 42, 0.03)',
        'saas-hover':
          '0 4px 12px rgba(15, 23, 42, 0.06), 0 14px 28px -6px rgba(15, 23, 42, 0.08)',
        'card-light': '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 12px rgba(15, 23, 42, 0.03)',
        'card-dark': '0 1px 2px rgba(0, 0, 0, 0.35), 0 8px 24px -8px rgba(0, 0, 0, 0.5)',
        'brand-glow': '0 6px 18px -4px rgba(79, 70, 229, 0.28)',
      },
    },
  },
  plugins: [],
};
