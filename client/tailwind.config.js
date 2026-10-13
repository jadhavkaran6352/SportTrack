/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./public/index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1e3a8a', // Dark navy
        secondary: '#16a34a', // Green
        accent: '#ea580c', // Orange/red
        dark: '#111827',
        light: '#f3f4f6'
      }
    },
  },
  plugins: [],
}
