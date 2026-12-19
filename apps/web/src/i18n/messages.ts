export const messages = {
  en: {
    title: 'Make My Marriage',
    language: 'Language',
    appearance: 'Appearance',
    light: 'Light',
    dark: 'Dark',
    system: 'System',
  },
  te: {
    title: 'నా పెళ్లి',
    language: 'భాష',
    appearance: 'రూపం',
    light: 'వెలుతురు',
    dark: 'చీకటి',
    system: 'సిస్టమ్',
  },
} as const

export type Locale = keyof typeof messages
