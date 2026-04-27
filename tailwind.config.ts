import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'SF Pro Text', 'Helvetica Neue', 'sans-serif'],
      },
      colors: {
        apple: {
          blue: '#0071e3',
          green: '#34c759',
          red: '#ff3b30',
          orange: '#ff9f0a',
          gray: {
            1: '#1d1d1f',
            2: '#6e6e73',
            3: '#86868b',
            4: '#aeaeb2',
            5: '#D2D2D7',
            6: '#f5f5f7',
            7: '#FBFBFD',
          },
        },
      },
    },
  },
  plugins: [],
};

export default config;
