/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#22c55e',
          700: '#15803d',
          800: '#166534', // Primary Forest Green
          900: '#14532d',
          950: '#052e16',
        },
        leaf: {
          DEFAULT: '#22C55E', // Secondary Leaf Green
          light: '#86EFAC',
          dark: '#16A34A',
        },
        cream: {
          DEFAULT: '#F8FAF5', // Soft Cream
          card: '#FFFFFF',
          dark: '#F0F4EC',
        },
        gold: {
          DEFAULT: '#FACC15', // Golden Yellow Accent
          dark: '#EAB308',
          light: '#FEF08A',
        },
        charcoal: '#1F2937'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
