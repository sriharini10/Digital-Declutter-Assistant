/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          emerald: {
            50: '#ecfdf5',
            100: '#d1fae5',
            200: '#a7f3d0',
            300: '#6ee7b7',
            400: '#34d399',
            500: '#10b981', // Electric Emerald
            600: '#059669',
            700: '#047857',
            800: '#065f46',
            900: '#064e3b',
          },
          blue: {
            50: '#f0f9ff',
            100: '#e0f2fe',
            200: '#bae6fd',
            300: '#7dd3fc',
            400: '#38bdf8',
            500: '#3b82f6', // Electric Blue
            600: '#2563eb',
            700: '#1d4ed8',
            800: '#1e40af',
            900: '#1e3a8a',
          }
        },
        dark: {
          bg: '#08090d',
          surface: '#11131e',
          surfaceHover: '#181b29',
          border: 'rgba(255, 255, 255, 0.08)',
          textPrimary: '#f1f3f9',
          textSecondary: '#949eb5',
        },
        light: {
          bg: '#f8fafc',
          surface: '#ffffff',
          surfaceHover: '#f1f5f9',
          border: 'rgba(0, 0, 0, 0.08)',
          textPrimary: '#0f172a',
          textSecondary: '#475569',
        }
      },
      fontFamily: {
        display: ['Outfit', 'sans-serif'],
        body: ['Plus Jakarta Sans', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
