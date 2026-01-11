/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,ts,tsx}', './components/**/*.{js,ts,tsx}'],

  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        'majestic-red': 'hsl(352, 100%, 33%)',
        'royal-black': 'hsl(0, 0%, 2%)',
        'skeleton': '#F8F5E4',
      },
    },
  },
  plugins: [],
};
