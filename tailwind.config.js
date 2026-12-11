/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Editorial neutral palette — sophisticated neutrals with one accent
        slate: {
          900: '#0f172a',
          800: '#1e293b',
          700: '#334155',
          600: '#475569',
          500: '#64748b',
          400: '#94a3b8',
          300: '#cbd5e1',
          200: '#e2e8f0',
          100: '#f1f5f9',
          50: '#f8fafc',
        },
        neutral: {
          900: '#0a0a0a',
          800: '#171717',
          700: '#262626',
          600: '#525252',
          500: '#737373',
          400: '#a3a3a3',
          300: '#d4d4d4',
          200: '#e5e5e5',
          100: '#f5f5f5',
          50: '#fafafa',
        },
        accent: {
          DEFAULT: '#2563eb',
          hover: '#1d4ed8',
          light: '#dbeafe',
        },
        success: {
          DEFAULT: '#15803d',
          light: '#dcfce7',
        },
        danger: {
          DEFAULT: '#b91c1c',
          light: '#fee2e2',
        },
        warning: {
          DEFAULT: '#b45309',
          light: '#fef3c7',
        },
        // CSS-variable mirror tokens used via @apply and directly in classNames;
        // 'dark' sub-variant powers Tailwind's darkMode: 'class' alongside data-theme.
        surface: {
          DEFAULT: '#f4f5f7',
          dark: '#13151b',
        },
        muted: {
          DEFAULT: '#f3f4f6',
          dark: '#1f2026',
        },
        border: {
          DEFAULT: '#e5e7eb',
          dark: '#272a33',
        },
        text: {
          DEFAULT: '#111827',
          dark: '#e5e7eb',
        },
        'text-secondary': {
          DEFAULT: '#6b7280',
          dark: '#9ca3af',
        },
        bg: {
          DEFAULT: '#ffffff',
          dark: '#0b0c10',
        },
        'accent-hover': {
          DEFAULT: '#1d4ed8',
          dark: '#60a5fa',
        },
      },
      fontFamily: {
        serif: ['"Georgia"', '"Times New Roman"', 'serif'],
        sans: ['system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        'caption': ['0.875rem', { lineHeight: '1.25rem' }],
        'body': ['1rem', { lineHeight: '1.5rem' }],
        'lead': ['1.125rem', { lineHeight: '1.75rem' }],
        'heading-3': ['1.5rem', { lineHeight: '2rem', fontWeight: '600' }],
        'heading-2': ['1.875rem', { lineHeight: '2.25rem', fontWeight: '600' }],
        'heading-1': ['2.25rem', { lineHeight: '2.5rem', fontWeight: '700' }],
      },
      spacing: {
        '4': '0.25rem',
        '8': '0.5rem',
        '12': '0.75rem',
        '16': '1rem',
        '20': '1.25rem',
        '24': '1.5rem',
        '32': '2rem',
        '40': '2.5rem',
        '48': '3rem',
        '64': '4rem',
        '80': '5rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out forwards',
        'slide-up': 'slideUp 0.3s ease-out forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  darkMode: 'class',
  plugins: [],
}
