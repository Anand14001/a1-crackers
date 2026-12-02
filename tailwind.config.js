/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/admin/**/*.{js,jsx}'],
  corePlugins: { preflight: false }, // keep the landing page's own CSS untouched
  theme: {
    extend: {
      colors: {
        maroon: { 950: '#1a0505', 900: '#3a0d0a', 800: '#5a1208', 700: '#7a1c10' },
        gold: { DEFAULT: '#FFD84D', 500: '#F5A623', 600: '#F39C12' },
        navy: '#00104A',
      },
      fontFamily: { sans: ['Poppins', 'system-ui', 'sans-serif'] },
    },
  },
};
