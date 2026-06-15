/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Cormorant Garamond"', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        cream: {
          50: '#fbf8f3',
          100: '#f7f1e8',
          200: '#f0e7d6',
          300: '#e6d9bf',
        },
        sand: {
          50: '#f6efe2',
          100: '#ede2cb',
          200: '#dcc9a6',
          300: '#c9b07f',
          400: '#b89866',
        },
        clay: {
          50: '#f4ece2',
          100: '#e7d5bf',
          200: '#d4b794',
          300: '#bb9670',
          400: '#9d7853',
          500: '#7d5d3f',
        },
        sage: {
          50: '#f0f2eb',
          100: '#dde2d2',
          200: '#bcc7a8',
          300: '#9aaa82',
          400: '#7c8d65',
          500: '#647352',
          600: '#4f5b41',
          700: '#3f4934',
        },
        olive: {
          50: '#eef0e5',
          100: '#d6dac0',
          200: '#a9b083',
          300: '#7e8654',
          400: '#5a6238',
          500: '#444a2a',
          600: '#363b22',
          700: '#262a18',
        },
        espresso: {
          50: '#f4ece4',
          100: '#dec7b1',
          200: '#a4845a',
          300: '#6b5337',
          400: '#4b3923',
          500: '#382a19',
          600: '#241a0f',
        },
        gold: {
          50: '#f9f1de',
          100: '#efddb1',
          200: '#dfbf78',
          300: '#cba24f',
          400: '#a98235',
        },
      },
      boxShadow: {
        'soft': '0 1px 2px rgba(60, 50, 40, 0.04), 0 8px 24px rgba(60, 50, 40, 0.06)',
        'lift': '0 2px 6px rgba(60, 50, 40, 0.06), 0 20px 40px rgba(60, 50, 40, 0.10)',
        'glow': '0 0 0 1px rgba(255,255,255,0.4) inset, 0 30px 60px -20px rgba(70, 80, 50, 0.25)',
      },
      backgroundImage: {
        'cream-radial': 'radial-gradient(ellipse at top, #fbf8f3 0%, #f5ecdb 60%, #ecdfc6 100%)',
        'sage-radial': 'radial-gradient(ellipse at bottom right, #d6dec3 0%, #b9c49d 50%, #8b9a6e 100%)',
        'gold-line': 'linear-gradient(90deg, transparent, rgba(201,162,79,0.5), transparent)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.8s ease-out both',
        'fade-in': 'fade-in 0.6s ease-out both',
        'shimmer': 'shimmer 2.4s linear infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      letterSpacing: {
        'wider-2': '0.18em',
      },
    },
  },
  plugins: [],
}
