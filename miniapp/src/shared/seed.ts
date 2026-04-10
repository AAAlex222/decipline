import { createId } from './id'
import { formatDate, addDays } from './date'
import type { HabitState, Group, HabitRecord, Habit } from './types'

function record(habitId: string, date: string, value: number, timestamp: string): HabitRecord {
  return {
    id: createId(),
    habitId,
    date,
    value,
    updatedAt: timestamp,
    source: 'manual',
  }
}

export function createSeedData(referenceDate = new Date()): HabitState {
  const timestamp = referenceDate.toISOString()
  const todayValue = formatDate(referenceDate)
  const monday = addDays(referenceDate, -((referenceDate.getDay() + 6) % 7))

  const groups: Group[] = [
    { id: 'g-health', name: '健康', sortOrder: 0 },
    { id: 'g-study', name: '学习', sortOrder: 1 },
    { id: 'g-create', name: '创作', sortOrder: 2 },
  ]

  const habits: Habit[] = [
    {
      id: 'h-water',
      groupId: 'g-health',
      name: '喝水',
      iconKey: 'Droplets',
      colorToken: 'blue',
      mode: 'count',
      unitLabel: '杯',
      targetValue: 8,
      stepValue: 1,
      targetCycle: 'day',
      activeWeekdays: [0, 1, 2, 3, 4, 5, 6],
      sortOrder: 0,
      reminderConfig: { enabled: false },
      createdAt: timestamp,
    },
    {
      id: 'h-workout',
      groupId: 'g-health',
      name: '锻炼',
      iconKey: 'Dumbbell',
      colorToken: 'orange',
      mode: 'binary',
      unitLabel: '次',
      targetValue: 1,
      stepValue: 1,
      targetCycle: 'week',
      sortOrder: 1,
      reminderConfig: { enabled: false },
      createdAt: timestamp,
    },
    {
      id: 'h-read',
      groupId: 'g-study',
      name: '读书',
      iconKey: 'BookOpen',
      colorToken: 'teal',
      mode: 'quantity',
      unitLabel: '页',
      targetValue: 100,
      stepValue: 5,
      targetCycle: 'month',
      sortOrder: 0,
      reminderConfig: { enabled: false },
      createdAt: timestamp,
    },
    {
      id: 'h-english',
      groupId: 'g-study',
      name: '英语',
      iconKey: 'Globe',
      colorToken: 'indigo',
      mode: 'duration',
      unitLabel: '分钟',
      targetValue: 30,
      stepValue: 10,
      targetCycle: 'day',
      activeWeekdays: [1, 2, 3, 4, 5],
      sortOrder: 1,
      reminderConfig: { enabled: false },
      createdAt: timestamp,
    },
    {
      id: 'h-write',
      groupId: 'g-create',
      name: '写作',
      iconKey: 'Pen',
      colorToken: 'purple',
      mode: 'quantity',
      unitLabel: '字',
      targetValue: 5000,
      stepValue: 500,
      targetCycle: 'week',
      sortOrder: 0,
      reminderConfig: { enabled: false },
      createdAt: timestamp,
    },
    {
      id: 'h-video',
      groupId: 'g-create',
      name: '发视频',
      iconKey: 'Video',
      colorToken: 'pink',
      mode: 'count',
      unitLabel: '条',
      targetValue: 4,
      stepValue: 1,
      targetCycle: 'month',
      sortOrder: 1,
      reminderConfig: { enabled: false },
      createdAt: timestamp,
    },
  ]

  const records: HabitRecord[] = [
    record('h-water', todayValue, 3, timestamp),
    record('h-read', todayValue, 20, timestamp),
    record('h-workout', formatDate(monday), 1, timestamp),
    record('h-workout', formatDate(addDays(monday, 2)), 1, timestamp),
    record('h-english', formatDate(addDays(referenceDate, -1)), 30, timestamp),
    record('h-write', formatDate(monday), 1500, timestamp),
    record('h-video', formatDate(new Date(referenceDate.getFullYear(), referenceDate.getMonth(), 3)), 1, timestamp),
  ]

  return { groups, habits, records }
}
