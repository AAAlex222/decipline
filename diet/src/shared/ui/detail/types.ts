export type TargetCycle = 'day' | 'week' | 'month'
export type HabitMode = 'binary' | 'count' | 'quantity' | 'duration'

export type HabitState = 'idle' | 'partial' | 'complete' | 'off-day'

export interface HabitThemeToken {
  token: string
  label: string
  hex: string
  softHex: string
  deepHex: string
}

export type { IconOption } from '../../icons'

export interface StatCardItem {
  label: string
  value: string
}

export interface WeekSlot {
  date: string
  label: string
  value: number
  state: HabitState
  isToday?: boolean
  isSelectable?: boolean
}

export interface MonthGridCell {
  kind: 'spacer' | 'day'
  date?: string
  dayOfMonth?: number
  value?: number
  state?: HabitState
  isToday?: boolean
  isSelectable?: boolean
}

export interface HabitDetailModel {
  id: string
  name: string
  groupName: string
  iconKey: string
  unitLabel: string
  mode: HabitMode
  targetCycle: TargetCycle
  targetValue: number
  stepValue: number
  todayValue: number
  cycleValue: number
  progressPercent: number
  progressRawPercent: number
  isCompleted: boolean
  accent: HabitThemeToken
  statusLabel: string
  monthLabel: string
  streakCurrent: number
  streakBest: number
  completionRateLabel: string
  monthTotalLabel: string
  summaryCards: StatCardItem[]
  weekSlots: WeekSlot[]
  monthCells: MonthGridCell[]
}

export interface HabitEditorGroupOption {
  value: string
  label: string
}

export interface HabitEditorDraft {
  name: string
  groupId: string
  iconKey: string
  colorToken: string
  mode: HabitMode
  unitLabel: string
  targetValue: number
  stepValue: number
  targetCycle: TargetCycle
  activeWeekdays: number[]
  reminderEnabled: boolean
  reminderTime: string
}

export { ICON_OPTIONS } from '../../icons'

export const COLOR_OPTIONS: HabitThemeToken[] = [
  { token: 'orange', label: '橙', hex: '#F98B39', softHex: '#FFF1E7', deepHex: '#D96A0F' },
  { token: 'red', label: '红', hex: '#EF4444', softHex: '#FDECEC', deepHex: '#C81E1E' },
  { token: 'pink', label: '粉', hex: '#EC4899', softHex: '#FDEAF4', deepHex: '#C0266A' },
  { token: 'purple', label: '紫', hex: '#A855F7', softHex: '#F4ECFF', deepHex: '#7C3AED' },
  { token: 'indigo', label: '靛', hex: '#6366F1', softHex: '#EEF0FF', deepHex: '#4338CA' },
  { token: 'blue', label: '蓝', hex: '#3B82F6', softHex: '#EAF2FF', deepHex: '#1D4ED8' },
  { token: 'cyan', label: '青', hex: '#06B6D4', softHex: '#E4FBFF', deepHex: '#0891B2' },
  { token: 'teal', label: '绿蓝', hex: '#14B8A6', softHex: '#E8FBF7', deepHex: '#0F766E' },
  { token: 'green', label: '绿', hex: '#22C55E', softHex: '#EAF9EF', deepHex: '#15803D' },
  { token: 'lime', label: '黄绿', hex: '#84CC16', softHex: '#F3FBE0', deepHex: '#4D7C0F' },
  { token: 'yellow', label: '黄', hex: '#EAB308', softHex: '#FFF7D7', deepHex: '#A16207' },
  { token: 'amber', label: '琥珀', hex: '#F59E0B', softHex: '#FFF1D6', deepHex: '#B45309' },
]

export const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六']
