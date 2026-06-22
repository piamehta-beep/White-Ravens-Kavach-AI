/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        kavach: {
          blue: '#1e40af',
          red: '#dc2626',
          orange: '#ea580c',
          green: '#16a34a',
          dark: '#0f172a',
          darker: '#020617'
        }
      }
    }
  },
  plugins: []
}
