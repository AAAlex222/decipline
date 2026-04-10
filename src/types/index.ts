export type TargetCycle = 'day' | 'week' | 'month';
export type HabitMode = 'binary' | 'count' | 'quantity' | 'duration';
export type RecordSource = 'manual' | 'retro';

export interface Group {
  id: string;
  name: string;
  sortOrder: number;
  archivedAt?: string;
}

export interface ReminderConfig {
  enabled: boolean;
  time?: string;
  weekdays?: number[];
}

export interface Habit {
  id: string;
  groupId: string;
  name: string;
  iconKey: string;
  colorToken: string;
  mode: HabitMode;
  unitLabel: string;
  targetValue: number;
  stepValue: number;
  targetCycle: TargetCycle;
  activeWeekdays?: number[]; // 0=Sun,1=Mon,...6=Sat; only for day cycle
  sortOrder: number;
  reminderConfig: ReminderConfig;
  archivedAt?: string;
  createdAt: string;
}

export interface HabitRecord {
  id: string;
  habitId: string;
  date: string; // YYYY-MM-DD
  value: number;
  updatedAt: string;
  source: RecordSource;
}

// Computed
export interface CycleProgress {
  current: number;
  target: number;
  percent: number; // 0-100, capped at 100 for display
  rawPercent: number; // actual, may exceed 100
  isCompleted: boolean;
}
