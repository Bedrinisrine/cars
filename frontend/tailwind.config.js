/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Rcars brand red (aligned with logo ~#E31E24)
        primary: {
          50: '#fef2f2',
          100: '#ffe4e4',
          200: '#ffc9c9',
          300: '#ff9a9a',
          400: '#ff5c5c',
          500: '#E31E24',
          600: '#c9181e',
          700: '#a81418',
          800: '#8a1215',
          900: '#721014',
        },
        charcoal: '#1A1A1A',
        page: '#F3F4F6',
      },
    },
  },
  plugins: [],
};
