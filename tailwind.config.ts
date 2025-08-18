import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    // ...existing content config
  ],
  theme: {
    extend: {
      fontFamily: {
        gotham: ['GothamSSmBook', 'sans-serif'],
      },
    },
  },
  // ...existing config
}

export default config