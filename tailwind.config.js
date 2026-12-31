/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './context/**/*.{js,jsx}',
    './lib/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          400: '#a78bfa',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
        },
        navy: {
          50: '#eef2f8',
          100: '#dbe4f0',
          600: '#1d3a63',
          700: '#162d4e',
          800: '#0f2138',
          900: '#0a1626',
        },
        status: {
          pendingBg: '#fef3e2',
          pendingText: '#c2700a',
          pendingBorder: '#f3a73a',
          approvedBg: '#e7f6ec',
          approvedText: '#1f8a4c',
          approvedBorder: '#3fb96d',
          rejectedBg: '#fceaea',
          rejectedText: '#c4332f',
          rejectedBorder: '#e57a77',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(15, 33, 56, 0.08), 0 1px 2px -1px rgba(15, 33, 56, 0.08)',
        cardLg: '0 4px 16px -2px rgba(15, 33, 56, 0.10), 0 2px 6px -2px rgba(15, 33, 56, 0.06)',
      },
      borderRadius: {
        xl2: '1.1rem',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(-6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.18s ease-out',
      },
    },
  },
  plugins: [],
};
