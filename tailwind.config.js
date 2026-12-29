/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: '#667eea',
        'brand-dark': '#764ba2',
      },
      fontFamily: {
        sans: ['"Jameel Noori Nastaliq"', '"Noto Nastaliq Urdu"', 'serif'],
        urdu: ['"Jameel Noori Nastaliq"', '"Noto Nastaliq Urdu"', 'serif'],
      },
    },
  },
  plugins: [],
};
