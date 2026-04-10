import { habitRepository } from '../../shared/repository'
import type { CreateGroupInput, Group, UpdateGroupInput } from '../../shared/types'

export function listGroups(includeArchived = false): Group[] {
  return habitRepository.listGroups({ includeArchived })
}

export function getGroupById(id: string): Group | undefined {
  return habitRepository.getGroupById(id)
}

export function createGroup(input: CreateGroupInput): Group {
  return habitRepository.createGroup(input)
}

export function renameGroup(id: string, name: string): Group | undefined {
  return habitRepository.updateGroup(id, { name })
}

export function updateGroup(id: string, updates: UpdateGroupInput): Group | undefined {
  return habitRepository.updateGroup(id, updates)
}

export function archiveGroup(id: string): Group | undefined {
  return habitRepository.archiveGroup(id)
}

export function deleteGroup(id: string): Group | undefined {
  const activeGroups = habitRepository.listGroups({ includeArchived: false }).filter((group) => group.id !== id)
  if (activeGroups.length === 0) {
    return undefined
  }

  const fallbackGroup = activeGroups[0]
  const habits = habitRepository.listHabits({ groupId: id, includeArchived: true })
  habits.forEach((habit) => {
    habitRepository.updateHabit(habit.id, { groupId: fallbackGroup.id })
  })

  return habitRepository.archiveGroup(id)
}

export function reorderGroups(groupIds: string[]): Group[] {
  return habitRepository.reorderGroups(groupIds)
}
