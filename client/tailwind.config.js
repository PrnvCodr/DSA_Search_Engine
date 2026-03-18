/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f0ff',
          100: '#e2e1ff',
          200: '#cac8ff',
          300: '#a9a3ff',
          400: '#8576ff',
          500: '#6952f5',
          600: '#5c3de8',
          700: '#4e30cb',
          800: '#4128a4',
          900: '#372582',
        },
        surface: {
          50: '#f8f9ff',
          100: '#f0f1ff',
          900: '#0a0a14',
          950: '#06060f',
        },
      },
      animation: {
        'gradient-x': 'gradient-x 8s ease infinite',
        shimmer: 'shimmer 1.5s infinite',
        'fade-in': 'fade-in 0.4s ease forwards',
        'slide-up': 'slide-up 0.4s ease forwards',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        spotlight: 'spotlight 2s ease .75s 1 forwards',
      },
      keyframes: {
        'gradient-x': {
          '0%, 100%': { 'background-position': '0% 50%' },
          '50%': { 'background-position': '100% 50%' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        spotlight: {
          '0%': { opacity: '0', transform: 'translate(-72%, -62%) scale(0.5)' },
          '100%': { opacity: '1', transform: 'translate(-50%,-40%) scale(1)' },
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      backdropBlur: { xs: '2px' },
      boxShadow: {
        glow: '0 0 20px rgba(105, 82, 245, 0.4)',
        'glow-sm': '0 0 10px rgba(105, 82, 245, 0.25)',
        card: '0 4px 24px rgba(0,0,0,0.08)',
        'card-dark': '0 4px 24px rgba(0,0,0,0.5)',
      },
    },
  },
  plugins: [],
};
