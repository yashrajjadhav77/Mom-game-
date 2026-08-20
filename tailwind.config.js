/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          950: '#0a0a0f',
          900: '#0f0f17',
          800: '#161620',
          700: '#1e1e2b',
        },
        bubble: {
          mom: '#1e1e2b',
          player: '#5b4fe8',
        },
        accent: {
          DEFAULT: '#5b4fe8',
          light: '#7c72f0',
          dim: '#3d3699',
        },
        heart: '#ff4d6d',
        suspicion: '#ffb020',
        danger: '#ff4757',
        success: '#2ed573',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      keyframes: {
        'bubble-in': {
          '0%': { opacity: '0', transform: 'translateY(8px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'heart-break': {
          '0%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.4)', opacity: '0.6' },
          '100%': { transform: 'scale(0)', opacity: '0' },
        },
        'heart-gain': {
          '0%': { transform: 'scale(0)', opacity: '0' },
          '60%': { transform: 'scale(1.3)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'typing-dot': {
          '0%, 60%, 100%': { transform: 'translateY(0)', opacity: '0.4' },
          '30%': { transform: 'translateY(-4px)', opacity: '1' },
        },
        'shake': {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%': { transform: 'translateX(-6px)' },
          '40%': { transform: 'translateX(6px)' },
          '60%': { transform: 'translateX(-4px)' },
          '80%': { transform: 'translateX(4px)' },
        },
        'warning-pulse': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.7', transform: 'scale(1.03)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'suspicion-fill': {
          '0%': { width: 'var(--from-width, 0%)' },
          '100%': { width: 'var(--to-width, 0%)' },
        },
      },
      animation: {
        'bubble-in': 'bubble-in 0.25s ease-out',
        'heart-break': 'heart-break 0.5s ease-in forwards',
        'heart-gain': 'heart-gain 0.4s ease-out forwards',
        'typing-dot-1': 'typing-dot 1.2s infinite ease-in-out',
        'typing-dot-2': 'typing-dot 1.2s infinite ease-in-out 0.15s',
        'typing-dot-3': 'typing-dot 1.2s infinite ease-in-out 0.3s',
        'shake': 'shake 0.4s ease-in-out',
        'warning-pulse': 'warning-pulse 1s ease-in-out infinite',
        'fade-up': 'fade-up 0.4s ease-out forwards',
      },
    },
  },
  plugins: [],
};
