/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0b1b3a',
          900: '#102650',
          850: '#17346b',
          800: '#1e4285',
          750: '#2752a3',
          700: '#3364bf',
          100: '#e7eef9',
          50: '#f4f7fc',
        },
        cyber: {
          700: '#0f766e',
          600: '#0d9488',
          500: '#14b8a6',
          400: '#2dd4bf',
          300: '#5eead4',
          100: '#ccfbf1',
          50: '#f0fdfa',
        },
        ice: {
          50: '#f8fafd',
          100: '#f1f5fa',
          200: '#e2e9f3',
          300: '#cbd6e6',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        glow: '0 10px 28px -8px rgba(13, 148, 136, 0.32)',
        'glow-sm': '0 4px 14px -4px rgba(13, 148, 136, 0.22)',
        'glow-inset': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.8)',
        card: '0 4px 20px -6px rgba(16, 38, 80, 0.08), 0 1px 3px rgba(16, 38, 80, 0.04)',
        'card-hover': '0 12px 30px -10px rgba(16, 38, 80, 0.14), 0 2px 6px rgba(13, 148, 136, 0.08)',
      },
      keyframes: {
        'page-enter': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'page-enter': 'page-enter 220ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
      },
    },
  },
  plugins: [],
};
