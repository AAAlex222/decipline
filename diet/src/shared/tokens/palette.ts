export const HABIT_COLOR_TOKENS = {
  coral: '#f58c6b',
  amber: '#f0b24a',
  lemon: '#d6bf62',
  moss: '#7cab6b',
  mint: '#72b9a1',
  ocean: '#5f9dd6',
  indigo: '#6f7ee5',
  plum: '#9b72d6',
  berry: '#d66ba8',
  rose: '#eb8b94',
  slate: '#8f98a3',
  cocoa: '#9f8064',
} as const

export type HabitColorToken = keyof typeof HABIT_COLOR_TOKENS
