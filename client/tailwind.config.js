/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        tg: {
          blue: '#3390ec',
          'blue-light': '#e3f2fd',
          bg: '#ffffff',
          'bg-secondary': '#f4f4f5',
          text: '#000000',
          'text-secondary': '#707579',
          border: '#dfe1e5',
          green: '#4bb34b',
          red: '#e53935',
          yellow: '#ffd600',
        }
      }
    },
  },
  plugins: [],
}
