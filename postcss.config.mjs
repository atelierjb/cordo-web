// Tailwind 4 through PostCSS — the setup in Next's own CSS guide. (The scaffold's
// @tailwindcss/turbopack loader served stale globals.css in dev.)
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
