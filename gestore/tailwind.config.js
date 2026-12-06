/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        accent: 'var(--accent)',
        accentSoft: 'var(--accent-soft)',
        accentBorder: 'var(--accent-border)',
      }
    },
  },
  plugins: [],
};
