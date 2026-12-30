import colors from "tailwindcss/colors";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Public profile theme (indigo to violet). Change here to re-theme the home page.
        brand: colors.indigo,
        accent: colors.violet,
      },
    },
  },
  plugins: [],
};
