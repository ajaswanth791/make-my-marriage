export const messages = {
  en: {
    title: 'Make My Marriage',
    description:
      'Plan your wedding celebrations, coordinate guests, and share memories in one private place.',
    language: 'Language',
    appearance: 'Appearance',
    light: 'Light',
    dark: 'Dark',
    system: 'System',
  },
  te: {
    title: 'మేక్ మై మ్యారేజ్',
    description:
      'వివాహ వేడుకలను ప్లాన్ చేసుకోండి, అతిథులను సమన్వయం చేసుకోండి, మధుర జ్ఞాపకాలను ఒకే ప్రైవేట్ వేదికలో పంచుకోండి.',
    language: 'భాష',
    appearance: 'రూపం',
    light: 'వెలుతురు',
    dark: 'చీకటి',
    system: 'సిస్టమ్',
  },
} as const

export type Locale = keyof typeof messages
