// The films on YouTube, by language. `wide` is the 2.4:1 film; `tall` is the
// vertical one, for a phone held upright. While `tall` is null, an upright
// phone plays the wide film. All six run to the same clock (32:49), so a change
// of language or of shape keeps the place.
export const FILMS = {
  pt: { wide: '_4gmITpE7mU', tall: 'e61MZiTcMzY' },
  en: { wide: 'R-uJR9zrycM', tall: '0kkJ2N3fqqY' },
  es: { wide: 'amNwJEVkbbk', tall: 'bbq6PUtKbdk' },
};

export const WORDS = {
  pt: {
    html: 'pt-BR', title: 'O Inquilino', play: 'Assistir', end: 'Fim', again: 'Ver de novo',
    turn: 'vire o aparelho', tap: 'toque no filme para começar', broken: 'o filme não abriu aqui', out: 'ver no YouTube',
  },
  en: {
    html: 'en', title: 'The Tenant', play: 'Watch', end: 'End', again: 'Watch again',
    turn: 'turn the device', tap: 'tap the film to begin', broken: 'the film did not open here', out: 'watch on YouTube',
  },
  es: {
    html: 'es', title: 'El Inquilino', play: 'Ver', end: 'Fin', again: 'Ver de nuevo',
    turn: 'gira el aparato', tap: 'toca la película para empezar', broken: 'la película no se abrió aquí', out: 'ver en YouTube',
  },
};
