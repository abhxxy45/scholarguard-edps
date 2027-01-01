/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // ScholarGuard Premium Palette: White + Black + Burgundy
        burgundy: {
          50: '#F8E9ED',
          100: '#F1D3DA',
          200: '#E3B4BC',
          300: '#D4959E',
          400: '#C06B83',
          500: '#850020',
          600: '#6D001A',
          700: '#570015',
          800: '#460011',
          900: '#3A000D',
          950: '#2D0009',
        },
        black: {
          50: '#FAFAFA',
          100: '#F5F5F5',
          200: '#E5E5E5',
          300: '#D4D4D4',
          400: '#A3A3A3',
          500: '#737373',
          600: '#525252',
          700: '#404040',
          800: '#262626',
          900: '#171717',
          950: '#0A0A0A',
        },
        white: '#FFFFFF',
        ivory: {
          50: '#F7F5F5',
          100: '#F0EDEE',
          200: '#E8DEE3',
          300: '#D9CCD1',
          400: '#C5A7AC',
          500: '#AC828C',
        },
        neutral: {
          main: '#171717',
          secondary: '#666666',
          border: '#E5E5E5',
          card: '#FFFFFF',
          bg: '#F7F5F5',
        },
        risk: {
          low: '#3F7D5A',
          medium: '#C58A2A',
          high: '#B84A4A',
          critical: '#9A3434',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      }
    },
  },
  plugins: [],
}
