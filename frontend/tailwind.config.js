/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        bg: 'var(--bg)',
        sf: 'var(--sf)',
        card: 'var(--card)',
        ink: 'var(--ink)',
        mut: 'var(--mut)',
        pri: 'var(--pri)',
        prt: 'var(--prt)',
        acc: 'var(--acc)',
        lime: 'var(--lime)',
        ln: 'var(--ln)',
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(28, 42, 14, 0.06), 0 2px 6px -1px rgba(28, 42, 14, 0.04)',
        hover: '0 10px 30px -4px rgba(28, 42, 14, 0.12), 0 4px 10px -2px rgba(28, 42, 14, 0.06)',
      },
      borderRadius: {
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
}
