/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        charcoal: {
          DEFAULT: '#171717',
          deep: '#101010',
          soft: '#242321',
          muted: '#3A3835',
        },
        gold: {
          DEFAULT: '#C5A15A',
          light: '#D4B678',
          deep: '#A3813E',
        },
        ivory: {
          DEFAULT: '#F8F5EF',
          warm: '#F3EEE4',
        },
        beige: {
          DEFAULT: '#E8E0D3',
          deep: '#D8CEBC',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      letterSpacing: {
        editorial: '0.22em',
        brand: '0.28em',
      },
      transitionTimingFunction: {
        luxury: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
