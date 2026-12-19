/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        chocolate: '#472512',
        cream: '#F7F0E5',
        caramel: '#D8B98C',
        dark: '#382B20',
        beige: '#E9DDCD',
        white: '#FFFFFF',
      },
      fontFamily: {
        heading: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['Poppins', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 6px 24px -8px rgba(56, 43, 32, 0.18)',
        card: '0 10px 30px -12px rgba(56, 43, 32, 0.25)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
};
