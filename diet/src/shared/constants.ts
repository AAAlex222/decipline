import type { ColorToken } from './types'
export { ICON_OPTIONS } from './icons'

export const STORAGE_KEYS = {
  groups: 'decipline_groups',
  habits: 'decipline_habits',
  records: 'decipline_records',
  authSession: 'decipline_auth_session',
  authProfile: 'decipline_auth_profile',
} as const

export const HOME_DAYS_COUNT = 7
export const RETRO_EDIT_WINDOW_DAYS = 30

export const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六']

export const COLOR_OPTIONS: { token: ColorToken; hex: string }[] = [
  { token: 'orange', hex: '#F98B39' },
  { token: 'red', hex: '#EF4444' },
  { token: 'pink', hex: '#EC4899' },
  { token: 'purple', hex: '#A855F7' },
  { token: 'indigo', hex: '#6366F1' },
  { token: 'blue', hex: '#3B82F6' },
  { token: 'cyan', hex: '#06B6D4' },
  { token: 'teal', hex: '#14B8A6' },
  { token: 'green', hex: '#22C55E' },
  { token: 'lime', hex: '#84CC16' },
  { token: 'yellow', hex: '#EAB308' },
  { token: 'amber', hex: '#F59E0B' },
]
