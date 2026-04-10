import { habitRepository } from '../../../shared/repository'
import { computeCycleProgress, computeStreak, getHabitCycleRangeLabel } from '../../../shared/selectors'
import type { CreateHabitInput, Habit, HabitQueryOptions, UpdateHabitInput } from '../../../shared/types'

export function listHabits(options?: HabitQueryOptions): Habit[] {
  return habitRepository.listHabits(options)
}

export function getHabitById(id: string): Habit | undefined {
  return habitRepository.getHabitById(id)
}

export function getHabitDetail(id: string, referenceDate = new Date()) {
  const habit = habitRepository.getHabitById(id)
  if (!habit) return null

  const records = habitRepository.listRecords({ habitId: id })

  return {
    habit,
    records,
    cycleProgress: computeCycleProgress(habit, records, referenceDate),
    streak: computeStreak(habit, records, referenceDate),
    cycleLabel: getHabitCycleRangeLabel(habit),
  }
}

export function createHabit(input: CreateHabitInput): Habit {
  return habitRepository.createHabit(input)
}

export function updateHabit(id: string, updates: UpdateHabitInput): Habit | undefined {
  return habitRepository.updateHabit(id, updates)
}

export function archiveHabit(id: string): Habit | undefined {
  return habitRepository.archiveHabit(id)
}

export function reorderHabits(groupId: string, habitIds: string[]): Habit[] {
  return habitRepository.reorderHabits(groupId, habitIds)
}

export function listHabitsByGroup(groupId: string, includeArchived = false): Habit[] {
  return habitRepository.listHabits({ groupId, includeArchived })
}

