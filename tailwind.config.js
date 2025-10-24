module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        konoha: {
          leaf: '#4B7A45',         // Vert feuille
          wood: '#7A5230',         // Bois foncé
          sand: '#EDE3D2',         // Sable clair
          bark: '#A9745B',         // Écorce
          mist: '#BFD9C3',         // Vert pâle brumeux
          dusk: '#E3CBB5',         // Crème rosé du crépuscule
        },
      },
      fontFamily: {
        title: ['"M PLUS Rounded 1c"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-in-bottom': {
          '0%': { opacity: 0, transform: 'translateY(30px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 1s ease-out',
        'slide-in-bottom': 'slide-in-bottom 0.7s ease-out',
      },
    }
    ,
  },
  plugins: [],
};
