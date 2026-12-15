import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          yellow: 'var(--brand-yellow)',
          pale: 'var(--brand-yellow-pale)',
          cream: 'var(--brand-cream)',
          ink: 'var(--brand-ink)',
          focus: 'var(--brand-focus)',
        },
        app: {
          bg: 'var(--bg)',
          card: 'var(--card)',
          border: 'var(--line)',
        },
        ink: {
          heading: 'var(--text)',
          body: 'var(--text)',
          muted: 'var(--muted)',
        },
        action: {
          bg: 'var(--btn-bg)',
          text: 'var(--btn-text)',
        },
        status: {
          success: 'var(--brand-success)',
          warning: 'var(--brand-warning)',
          error: 'var(--brand-error)',
        },
      },
      borderRadius: {
        lg: '12px',
        xl: '14px',
      },
      fontFamily: {
        serif: ['"Instrument Serif"', 'Georgia', '"Times New Roman"', 'serif'],
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
} satisfies Config;
