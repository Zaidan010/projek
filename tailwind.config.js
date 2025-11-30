/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.html",
    "./src/components/**/*.html",
    "./src/js/**/*.js",
  ],
theme: {
    container: {
      center: true, 
      padding: '1rem', 
    },
    screens: {
      'sm': '640px',
      'md': '768px',
      'lg': '1024px',
      'xl': '1280px',
      '2xl': '1536px', 
    },
    extend: {
      gridTemplateColumns: {
            
            'custom-3': '2fr 1fr', 
        },
        colors: {
        'cs-yellow': '#FFD700', 
        'cs-purple': '#4B0082', 
        'cs-dark': '#1A1A1A',
        'cs-yellow1' : '#EFED3C',
        'cs-black' : '#000000'
      },
      fontFamily: {
        poppins: ['Poppins', 'sans-serif'],
        display: ['"Press Start 2P"', 'cursive']
      },
      fontSize: {
        'xs1': '0.6rem'
      },

    },
  },
  
  plugins: [],
}

