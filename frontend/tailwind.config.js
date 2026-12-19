/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#effafa",
          100: "#d6f2f2",
          500: "#0e9aa7",
          600: "#0b7f8a",
          700: "#096670",
        },
      },
    },
  },
  plugins: [],
};
