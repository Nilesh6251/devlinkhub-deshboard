/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['"Playfair Display"', 'Georgia', 'serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        hand: ['Caveat', 'cursive'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        brand: {
          blue: '#0A0A0A',
          azure: '#27272A',
          cyan: '#52525B',
          50: '#F4F4F5',
          100: '#E4E4E7',
        },
        canvas: '#FAFAFA',
        border: {
          DEFAULT: '#E4E4E7',
          hover: '#D4D4D8',
        },
        ink: {
          primary: '#0A0A0A',
          secondary: '#3F3F46',
          tertiary: '#71717A',
        },
      },
      boxShadow: {
        saas: '0 1px 2px rgba(10, 10, 10, 0.04), 0 8px 24px rgba(10, 10, 10, 0.05)',
        'saas-hover': '0 4px 12px rgba(10, 10, 10, 0.07), 0 16px 32px rgba(10, 10, 10, 0.08)',
        'brand-glow': '0 4px 14px rgba(10, 10, 10, 0.18)',
      },
    },
  },
  plugins: [],
};
