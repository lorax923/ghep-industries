/** @type {import('tailwindcss').Config} */
const c = (v) => `rgb(var(${v}) / <alpha-value>)`;
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        accent: c('--accent'),
        onaccent: c('--on-accent'),
        canvas: c('--bg'),
        panel: c('--panel'),
        ink: c('--ink'),
        muted: c('--muted'),
      },
    },
  },
  plugins: [],
};
