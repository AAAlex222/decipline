export type TargetCycle = 'day' | 'week' | 'month'
export type HabitMode = 'binary' | 'count' | 'quantity' | 'duration'
export type RecordSource = 'manual' | 'retro'
export type ColorToken =
  | 'orange'
  | 'red'
  | 'pink'
  | 'purple'
  | 'indigo'
  | 'blue'
  | 'cyan'
  | 'teal'
  | 'green'
  | 'lime'
  | 'yellow'
  | 'amber'

export interface Group {
  id: string
  name: string
  sortOrder: number
  archivedAt?: string
}

export interface ReminderConfig {
  enabled: boolean
  time?: string
  weekdays?: number[]
}

export interface Habit {
  id: string
  groupId: string
  name: string
  iconKey: string
  colorToken: ColorToken | string
  mode: HabitMode
  unitLabel: string
  targetValue: number
  stepValue: number
  targetCycle: TargetCycle
  activeWeekdays?: number[]
  sortOrder: number
  reminderConfig: ReminderConfig
  archivedAt?: string
  createdAt: string
  updatedAt?: string
}

export interface HabitRecord {
  id: string
  habitId: string
  date: string
  value: number
  updatedAt: string
  source: RecordSource
}

export interface CycleProgress {
  current: number
  target: number
  percent: number
  rawPercent: number
  isCompleted: boolean
}

export interface HabitState {
  groups: Group[]
  habits: Habit[]
  records: HabitRecord[]
}

export interface AuthProfile {
  nickName?: string
  avatarUrl?: string
}

export interface AuthSession {
  token: string
  openId?: string
  unionId?: string
  phoneNumber?: string
  issuedAt: string
  expiresAt?: string
}

export interface AuthState {
  session: AuthSession | null
  profile: AuthProfile | null
}

export interface CreateGroupInput {
  name: string
  sortOrder?: number
}

export interface UpdateGroupInput {
  name?: string
  sortOrder?: number
  archivedAt?: string | null
}

export interface CreateHabitInput {
  groupId: string
  name: string
  iconKey: string
  colorToken: ColorToken | string
  mode: HabitMode
  unitLabel: string
  targetValue: number
  stepValue: number
  targetCycle: TargetCycle
  activeWeekdays?: number[]
  sortOrder?: number
  reminderConfig?: Partial<ReminderConfig>
}

export interface UpdateHabitInput {
  groupId?: string
  name?: string
  iconKey?: string
  colorToken?: ColorToken | string
  mode?: HabitMode
  unitLabel?: string
  targetValue?: number
  stepValue?: number
  targetCycle?: TargetCycle
  activeWeekdays?: number[] | null
  sortOrder?: number
  reminderConfig?: Partial<ReminderConfig>
  archivedAt?: string | null
}

export interface SetHabitRecordInput {
  habitId: string
  date: string
  value: number
  source?: RecordSource
}

export interface AddHabitRecordInput {
  habitId: string
  date: string
  delta: number
  source?: RecordSource
}

export interface HabitQueryOptions {
  includeArchived?: boolean
  groupId?: string
}

export interface RecordQueryOptions {
  habitId?: string
  startDate?: string
  endDate?: string
}

export interface StorageAdapter {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}
