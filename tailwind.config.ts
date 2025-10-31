import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0d9488',
          foreground: '#ffffff'
        },
        muted: '#f5f5f4',
        accent: '#0f172a'
      }
    }
  },
  plugins: []
} satisfies Config;
