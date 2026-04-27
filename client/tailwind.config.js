/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        farm: {
          green: '#2d6a4f',
          light: '#52b788',
          dark: '#1b4332',
          yellow: '#d4a017',
          cream: '#fefae0',
          brown: '#774936',
          hover: '#40916c',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'sans-serif'],
        display: ['Playfair Display', 'serif'],
      },
    },
  },
  plugins: [],
}
