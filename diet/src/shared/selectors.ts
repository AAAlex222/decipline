import type { CycleProgress, Habit, HabitRecord, TargetCycle } from './types'
import { addDays, addMonths, cycleLabel, cycleLabelFull, formatDate, getCycleRange, parseDate } from './date'

function safeNumber(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 0
}

export function getDayRecord(records: HabitRecord[], habitId: string, date: string): HabitRecord | undefined {
  return records.find((record) => record.habitId === habitId && record.date === date)
}

export function getDayValue(records: HabitRecord[], habitId: string, date: string): number {
  return getDayRecord(records, habitId, date)?.value ?? 0
}

export function getCycleRecords(
  records: HabitRecord[],
  habitId: string,
  cycle: TargetCycle,
  referenceDate = new Date(),
): HabitRecord[] {
  const { start, end } = getCycleRange(cycle, referenceDate)
  return records.filter((record) => record.habitId === habitId && record.date >= start && record.date <= end)
}

export function computeCycleProgress(habit: Habit, records: HabitRecord[], referenceDate = new Date()): CycleProgress {
  const cycleRecords = getCycleRecords(records, habit.id, habit.targetCycle, referenceDate)
  const current = cycleRecords.reduce((sum, record) => sum + safeNumber(record.value), 0)
  const target = safeNumber(habit.targetValue)
  const rawPercent = target > 0 ? (current / target) * 100 : 0
  const percent = Math.min(rawPercent, 100)
  const isCompleted = current >= target && target > 0

  return {
    current,
    target,
    percent,
    rawPercent,
    isCompleted,
  }
}

function isCycleCompleted(habit: Habit, records: HabitRecord[], referenceDate: Date): boolean {
  return computeCycleProgress(habit, records, referenceDate).isCompleted
}

export function computeStreak(habit: Habit, records: HabitRecord[], referenceDate = new Date()): { current: number; best: number } {
  if (habit.targetCycle === 'day') {
    let current = 0
    let best = 0
    let run = 0

    for (let offset = 0; offset < 365; offset += 1) {
      const day = addDays(referenceDate, -offset)
      if (getDayValue(records, habit.id, formatDate(day)) >= safeNumber(habit.targetValue)) {
        run += 1
        if (offset === 0) current = run
        best = Math.max(best, run)
      } else {
        if (offset === 0) current = 0
        run = 0
      }
    }

    return { current, best }
  }

  if (habit.targetCycle === 'week') {
    let current = 0
    let best = 0
    let run = 0

    for (let offset = 0; offset < 104; offset += 1) {
      const weekRef = addDays(referenceDate, -(offset * 7))
      if (isCycleCompleted(habit, records, weekRef)) {
        run += 1
        if (offset === 0) current = run
        best = Math.max(best, run)
      } else {
        if (offset === 0) current = 0
        run = 0
      }
    }

    return { current, best }
  }

  let current = 0
  let best = 0
  let run = 0

  for (let offset = 0; offset < 60; offset += 1) {
    const monthRef = addMonths(referenceDate, -offset)
    if (isCycleCompleted(habit, records, monthRef)) {
      run += 1
      if (offset === 0) current = run
      best = Math.max(best, run)
    } else {
      if (offset === 0) current = 0
      run = 0
    }
  }

  return { current, best }
}

export function isHabitActiveOnDate(habit: Habit, date: string): boolean {
  if (habit.targetCycle !== 'day' || !habit.activeWeekdays || habit.activeWeekdays.length === 0) {
    return true
  }

  return habit.activeWeekdays.includes(parseDate(date).getDay())
}

export function formatCycleMeta(cycle: TargetCycle): { short: string; full: string } {
  return {
    short: cycleLabel(cycle),
    full: cycleLabelFull(cycle),
  }
}

export function getHabitCycleRangeLabel(habit: Habit): string {
  const { full } = formatCycleMeta(habit.targetCycle)
  return `${full} ${habit.targetValue}${habit.unitLabel}`
}
