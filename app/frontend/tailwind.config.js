/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        cream: '#fff9ef',
        creamdeep: '#f2e4cf',
        paper: '#fffdf8',
        ink: '#332018',
        muted: '#71594b',
        terra: '#743626',
        terradeep: '#4a281e',
        brick: '#89220e',
        brickdeep: '#6e1c0d',
        amber: '#ffc45d',
        amberdark: '#4c2b13',
        night: '#1b0d08',
        teal: '#1d433d',
        line: '#e4d4bd',
      },
      fontFamily: {
        serif: ['Georgia', '"Times New Roman"', 'serif'],
        sans: ['"Trebuchet MS"', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
