/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'], display: ['Sora', 'system-ui', 'sans-serif'] },
      colors: { ink: '#0a0a18', panel: '#13132b' },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0) rotate(-3deg)' }, '50%': { transform: 'translateY(-14px) rotate(-3deg)' } },
        rise: { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'none' } },
        pop: { from: { opacity: 0, transform: 'scale(.96)' }, to: { opacity: 1, transform: 'none' } },
      },
      animation: { float: 'float 6s ease-in-out infinite', rise: 'rise .45s ease both', pop: 'pop .2s ease both' },
    },
  },
  plugins: [],
};
