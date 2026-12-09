/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Sleek corporate enterprise palette
        brand: {
          50: '#f5f7fa',
          100: '#eaeef4',
          200: '#d0dbe7',
          300: '#a7bdd4',
          400: '#7799bd',
          500: '#5379a3',
          600: '#405f87',
          700: '#344e6f',
          800: '#2d425d',
          900: '#29394f',
          950: '#1b2434',
        }
      }
    },
  },
  plugins: [],
}
