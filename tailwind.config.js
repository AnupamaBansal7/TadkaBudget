/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: '#FFFDF7',
          soft: '#FFF7E6',
          border: '#F2E8D5',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          tinted: '#FAF6ED',
        },
        sage: {
          50: '#F2F8EE',
          100: '#E1EED9',
          200: '#C4DFB5',
          500: '#7FB069',
          600: '#679851',
          DEFAULT: '#7FB069',
        },
        turmeric: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          500: '#F4C430',
          600: '#D4A112',
          DEFAULT: '#F4C430',
        },
        terracotta: {
          50: '#FDF2EE',
          100: '#FADFD7',
          200: '#F5BCAE',
          500: '#E07A5F',
          600: '#C75E42',
          DEFAULT: '#E07A5F',
        },
        ink: {
          DEFAULT: '#2D2424',
          muted: '#6E5F5F',
          subtle: '#9E8F8F',
        },
      },
      borderRadius: {
        bento: '24px',
      },
    },
  },
  plugins: [],
};
