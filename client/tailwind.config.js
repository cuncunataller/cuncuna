/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cuncuna: {
          // Base palette (from the logo) + light / deep (hover, borders) / dark (text-safe) variants.
          yellow: { light: '#FDF3D3', DEFAULT: '#F9E4A0', deep: '#F4CE5C', dark: '#7A5B05' },
          pink: { light: '#FFE3E6', DEFAULT: '#FDB0B8', deep: '#F7838F', dark: '#A8323F' },
          blue: { light: '#E7F4FB', DEFAULT: '#C5E5F5', deep: '#8DCBEA', dark: '#245F80' },
          'gray-dark': '#4A4A4A',
          ink: '#1F1F1F', // highlighted words in titles
          gray: '#A7A9AC', // decorative / borders (logo gray)
          'gray-soft': '#6B6D70', // secondary text with AA contrast on cream
          cream: '#FBF8F3',
          'cream-deep': '#F3EDE3',
        },
        whatsapp: { DEFAULT: '#25D366', dark: '#128C7E' },
      },
      fontFamily: {
        sans: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display-sm': ['clamp(2.4rem, 7vw, 3.5rem)', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
        display: ['clamp(2.8rem, 8vw, 6rem)', { lineHeight: '1', letterSpacing: '-0.03em' }],
        'display-xl': ['clamp(3.2rem, 11vw, 9rem)', { lineHeight: '0.95', letterSpacing: '-0.04em' }],
      },
      boxShadow: {
        soft: '0 20px 50px -25px rgba(74, 74, 74, 0.35)',
        bubble: '0 10px 30px -12px rgba(74, 74, 74, 0.35)',
      },
      borderRadius: {
        blob: '58% 42% 55% 45% / 48% 58% 42% 52%',
        'blob-2': '42% 58% 46% 54% / 55% 42% 58% 45%',
        'blob-3': '63% 37% 41% 59% / 46% 52% 48% 54%',
      },
      keyframes: {
        'page-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        breathe: {
          '0%, 100%': { transform: 'translateY(0) scale(1)' },
          '50%': { transform: 'translateY(-10px) scale(1.03)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(1)', opacity: '0.55' },
          '30%, 100%': { transform: 'scale(1.7)', opacity: '0' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
      },
      animation: {
        'page-in': 'page-in 0.3s ease-out',
        breathe: 'breathe 7s ease-in-out infinite',
        'breathe-slow': 'breathe 11s ease-in-out infinite',
        'pulse-ring': 'pulse-ring 4s ease-out infinite',
        wiggle: 'wiggle 5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
