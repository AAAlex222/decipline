import { RETRO_EDIT_WINDOW_DAYS } from '../../shared/constants'
import { canEditDate, getCycleRange, getLastNDays, today } from '../../shared/date'
import { habitRepository } from '../../shared/repository'
import { computeCycleProgress, getDayValue, getCycleRecords } from '../../shared/selectors'
import type { AddHabitRecordInput, HabitRecord, RecordQueryOptions, SetHabitRecordInput } from '../../shared/types'

export function listRecords(options?: RecordQueryOptions): HabitRecord[] {
  return habitRepository.listRecords(options)
}

export function getHabitRecords(habitId: string, options?: Omit<RecordQueryOptions, 'habitId'>): HabitRecord[] {
  return habitRepository.listRecords({ ...options, habitId })
}

export function getHabitRecordValue(habitId: string, date = today()): number {
  return getDayValue(habitRepository.listRecords({ habitId }), habitId, date)
}

export function getHabitCycleRecords(habitId: string, cycle: 'day' | 'week' | 'month', referenceDate = new Date()): HabitRecord[] {
  return getCycleRecords(habitRepository.listRecords({ habitId }), habitId, cycle, referenceDate)
}

export function getHabitCycleProgress(habitId: string, referenceDate = new Date()) {
  const habit = habitRepository.getHabitById(habitId)
  if (!habit) return null
  return computeCycleProgress(habit, habitRepository.listRecords({ habitId }), referenceDate)
}

export function setHabitRecord(input: SetHabitRecordInput): HabitRecord | null {
  return habitRepository.setHabitRecord(input)
}

export function addHabitRecord(input: AddHabitRecordInput): HabitRecord | null {
  return habitRepository.addHabitRecord(input)
}

export function toggleBinaryHabit(habitId: string, date = today()): HabitRecord | null {
  const habit = habitRepository.getHabitById(habitId)
  if (!habit) return null

  const current = getHabitRecordValue(habitId, date)
  const nextValue = current >= habit.targetValue ? 0 : habit.targetValue
  return habitRepository.setHabitRecord({ habitId, date, value: nextValue, source: 'manual' })
}

export function incrementHabit(habitId: string, date = today()): HabitRecord | null {
  const habit = habitRepository.getHabitById(habitId)
  if (!habit) return null
  return habitRepository.addHabitRecord({ habitId, date, delta: habit.stepValue, source: 'manual' })
}

export function canEditHabitDate(date: string, maxAgeDays = RETRO_EDIT_WINDOW_DAYS): boolean {
  return canEditDate(date, maxAgeDays)
}

export function getRecentDays(count = 7): string[] {
  return getLastNDays(count)
}

export function getCurrentCycleRange(habitId: string, referenceDate = new Date()) {
  const habit = habitRepository.getHabitById(habitId)
  if (!habit) return null
  return getCycleRange(habit.targetCycle, referenceDate)
}

