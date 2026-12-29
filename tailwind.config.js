/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Hanken Grotesk Variable"', 'Segoe UI', 'system-ui', 'sans-serif'],
      },
      // Each colour has one meaning: blue is the level of access, amber is
      // access that ends, red is access that must be closed, green is done.
      colors: {
        ink: '#1b1c20',
        soft: '#565962',
        line: '#e0e3e9',
        panel: '#f7f8fa',
        primary: {
          50: '#eaf1f9',
          100: '#dfe9f6',
          200: '#c5d8ef',
          300: '#9dbbe0',
          400: '#6d97cc',
          500: '#3f74b5',
          600: '#1d4f91',
          700: '#17406f',
          800: '#14315a',
          900: '#0f2746',
        },
        ending: { DEFAULT: '#fbe8c6', text: '#6b4300' },
        close: { DEFAULT: '#f8d5d1', soft: '#fcebe9', text: '#8a2318', solid: '#b3261e' },
        done: { DEFAULT: '#dff1e5', text: '#1b5733' },
      },
    },
  },
  plugins: [],
}
