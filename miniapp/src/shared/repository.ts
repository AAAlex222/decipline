import { STORAGE_KEYS } from './constants'
import { createSeedData } from './seed'
import { createId } from './id'
import { resolveStorageAdapter } from './storage'
import type {
  AddHabitRecordInput,
  CreateGroupInput,
  CreateHabitInput,
  Group,
  Habit,
  HabitQueryOptions,
  HabitRecord,
  HabitState,
  RecordQueryOptions,
  SetHabitRecordInput,
  StorageAdapter,
  UpdateGroupInput,
  UpdateHabitInput,
} from './types'

export interface HabitRepository {
  getState(): HabitState
  subscribe(listener: (state: HabitState) => void): () => void
  reset(): HabitState
  listGroups(options?: { includeArchived?: boolean }): Group[]
  listHabits(options?: HabitQueryOptions): Habit[]
  listRecords(options?: RecordQueryOptions): HabitRecord[]
  getGroupById(id: string): Group | undefined
  getHabitById(id: string): Habit | undefined
  getRecordById(id: string): HabitRecord | undefined
  createGroup(input: CreateGroupInput): Group
  updateGroup(id: string, updates: UpdateGroupInput): Group | undefined
  archiveGroup(id: string): Group | undefined
  reorderGroups(groupIds: string[]): Group[]
  createHabit(input: CreateHabitInput): Habit
  updateHabit(id: string, updates: UpdateHabitInput): Habit | undefined
  archiveHabit(id: string): Habit | undefined
  reorderHabits(groupId: string, habitIds: string[]): Habit[]
  setHabitRecord(input: SetHabitRecordInput): HabitRecord | null
  addHabitRecord(input: AddHabitRecordInput): HabitRecord | null
  removeHabitRecord(habitId: string, date: string): boolean
}

function cloneState(state: HabitState): HabitState {
  return {
    groups: state.groups.map((group) => ({ ...group })),
    habits: state.habits.map((habit) => ({ ...habit, reminderConfig: { ...habit.reminderConfig }, activeWeekdays: habit.activeWeekdays ? [...habit.activeWeekdays] : undefined })),
    records: state.records.map((record) => ({ ...record })),
  }
}

function normalizeState(state: HabitState): HabitState {
  return {
    groups: [...state.groups].sort((a, b) => a.sortOrder - b.sortOrder),
    habits: [...state.habits].sort((a, b) => a.sortOrder - b.sortOrder),
    records: [...state.records].sort((a, b) => `${a.date}${a.habitId}`.localeCompare(`${b.date}${b.habitId}`)),
  }
}

function makeDefaultState(): HabitState {
  return normalizeState(createSeedData())
}

function parseJSON<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback

  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function loadState(adapter: StorageAdapter): HabitState {
  const storedGroups = parseJSON<Group[] | null>(adapter.getItem(STORAGE_KEYS.groups), null)
  const storedHabits = parseJSON<Habit[] | null>(adapter.getItem(STORAGE_KEYS.habits), null)
  const storedRecords = parseJSON<HabitRecord[] | null>(adapter.getItem(STORAGE_KEYS.records), null)

  if (!storedGroups || !storedHabits) {
    return makeDefaultState()
  }

  return normalizeState({
    groups: storedGroups,
    habits: storedHabits,
    records: storedRecords ?? [],
  })
}

function createStorageKeySnapshot(state: HabitState): Record<string, string> {
  return {
    [STORAGE_KEYS.groups]: JSON.stringify(state.groups),
    [STORAGE_KEYS.habits]: JSON.stringify(state.habits),
    [STORAGE_KEYS.records]: JSON.stringify(state.records),
  }
}

function createRepository(adapter: StorageAdapter = resolveStorageAdapter()): HabitRepository {
  let state = loadState(adapter)
  const listeners = new Set<(snapshot: HabitState) => void>()

  function persist(nextState: HabitState): HabitState {
    const normalized = normalizeState(nextState)
    const snapshot = createStorageKeySnapshot(normalized)

    Object.entries(snapshot).forEach(([key, value]) => {
      adapter.setItem(key, value)
    })

    state = normalized
    listeners.forEach((listener) => listener(cloneState(state)))
    return cloneState(state)
  }

  function update(mutator: (current: HabitState) => HabitState): HabitState {
    return persist(mutator(cloneState(state)))
  }

  function upsertRecord(records: HabitRecord[], input: SetHabitRecordInput): HabitRecord | null {
    const existingIndex = records.findIndex((record) => record.habitId === input.habitId && record.date === input.date)
    const value = Math.max(0, Number(input.value) || 0)
    const source = input.source ?? 'manual'
    const updatedAt = new Date().toISOString()

    if (value <= 0) {
      if (existingIndex >= 0) {
        records.splice(existingIndex, 1)
      }
      return null
    }

    if (existingIndex >= 0) {
      const next = { ...records[existingIndex], value, updatedAt, source }
      records[existingIndex] = next
      return next
    }

    const created: HabitRecord = {
      id: createId(),
      habitId: input.habitId,
      date: input.date,
      value,
      updatedAt,
      source,
    }
    records.push(created)
    return created
  }

  function currentGroupSortOrder(): number {
    return state.groups.reduce((max, group) => Math.max(max, group.sortOrder), -1) + 1
  }

  function currentHabitSortOrder(groupId: string): number {
    return state.habits
      .filter((habit) => habit.groupId === groupId)
      .reduce((max, habit) => Math.max(max, habit.sortOrder), -1) + 1
  }

  function cleanReminderConfig(config?: Partial<Habit['reminderConfig']>): Habit['reminderConfig'] {
    return {
      enabled: Boolean(config?.enabled),
      time: config?.time,
      weekdays: config?.weekdays ? [...config.weekdays] : undefined,
    }
  }

  const repository: HabitRepository = {
    getState() {
      return cloneState(state)
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    reset() {
      return persist(makeDefaultState())
    },
    listGroups(options) {
      const includeArchived = Boolean(options?.includeArchived)
      return state.groups
        .filter((group) => includeArchived || !group.archivedAt)
        .map((group) => ({ ...group }))
        .sort((a, b) => a.sortOrder - b.sortOrder)
    },
    listHabits(options) {
      const includeArchived = Boolean(options?.includeArchived)
      const groupId = options?.groupId

      return state.habits
        .filter((habit) => (includeArchived || !habit.archivedAt) && (!groupId || habit.groupId === groupId))
        .map((habit) => ({
          ...habit,
          reminderConfig: { ...habit.reminderConfig },
          activeWeekdays: habit.activeWeekdays ? [...habit.activeWeekdays] : undefined,
        }))
        .sort((a, b) => a.sortOrder - b.sortOrder)
    },
    listRecords(options) {
      const habitId = options?.habitId
      const startDate = options?.startDate
      const endDate = options?.endDate

      return state.records
        .filter((record) => {
          if (habitId && record.habitId !== habitId) return false
          if (startDate && record.date < startDate) return false
          if (endDate && record.date > endDate) return false
          return true
        })
        .map((record) => ({ ...record }))
    },
    getGroupById(id) {
      return state.groups.find((group) => group.id === id)
    },
    getHabitById(id) {
      return state.habits.find((habit) => habit.id === id)
    },
    getRecordById(id) {
      return state.records.find((record) => record.id === id)
    },
    createGroup(input) {
      const next: Group = {
        id: createId(),
        name: input.name.trim(),
        sortOrder: input.sortOrder ?? currentGroupSortOrder(),
      }

      update((current) => ({ ...current, groups: [...current.groups, next] }))
      return next
    },
    updateGroup(id, updates) {
      let result: Group | undefined

      update((current) => ({
        ...current,
        groups: current.groups.map((group) => {
          if (group.id !== id) return group
          result = {
            ...group,
            name: updates.name ?? group.name,
            sortOrder: updates.sortOrder ?? group.sortOrder,
            archivedAt: updates.archivedAt === null ? undefined : updates.archivedAt ?? group.archivedAt,
          }
          return result
        }),
      }))

      return result
    },
    archiveGroup(id) {
      return repository.updateGroup(id, { archivedAt: new Date().toISOString() })
    },
    reorderGroups(groupIds) {
      const orderMap = new Map(groupIds.map((groupId, index) => [groupId, index]))
      update((current) => ({
        ...current,
        groups: current.groups.map((group) => ({
          ...group,
          sortOrder: orderMap.get(group.id) ?? group.sortOrder,
        })),
      }))
      return repository.listGroups({ includeArchived: true })
    },
    createHabit(input) {
      const next: Habit = {
        id: createId(),
        groupId: input.groupId,
        name: input.name.trim(),
        iconKey: input.iconKey,
        colorToken: input.colorToken,
        mode: input.mode,
        unitLabel: input.unitLabel,
        targetValue: Math.max(0, Number(input.targetValue) || 0),
        stepValue: Math.max(0, Number(input.stepValue) || 0),
        targetCycle: input.targetCycle,
        activeWeekdays: input.activeWeekdays ? [...input.activeWeekdays] : undefined,
        sortOrder: input.sortOrder ?? currentHabitSortOrder(input.groupId),
        reminderConfig: cleanReminderConfig(input.reminderConfig),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      update((current) => ({ ...current, habits: [...current.habits, next] }))
      return next
    },
    updateHabit(id, updates) {
      let result: Habit | undefined

      update((current) => ({
        ...current,
        habits: current.habits.map((habit) => {
          if (habit.id !== id) return habit
          result = {
            ...habit,
            groupId: updates.groupId ?? habit.groupId,
            name: updates.name ?? habit.name,
            iconKey: updates.iconKey ?? habit.iconKey,
            colorToken: updates.colorToken ?? habit.colorToken,
            mode: updates.mode ?? habit.mode,
            unitLabel: updates.unitLabel ?? habit.unitLabel,
            targetValue: updates.targetValue ?? habit.targetValue,
            stepValue: updates.stepValue ?? habit.stepValue,
            targetCycle: updates.targetCycle ?? habit.targetCycle,
            activeWeekdays: updates.activeWeekdays === null ? undefined : updates.activeWeekdays ?? habit.activeWeekdays,
            sortOrder: updates.sortOrder ?? habit.sortOrder,
            reminderConfig: updates.reminderConfig
              ? cleanReminderConfig({ ...habit.reminderConfig, ...updates.reminderConfig })
              : habit.reminderConfig,
            archivedAt: updates.archivedAt === null ? undefined : updates.archivedAt ?? habit.archivedAt,
            updatedAt: new Date().toISOString(),
          }
          return result
        }),
      }))

      return result
    },
    archiveHabit(id) {
      return repository.updateHabit(id, { archivedAt: new Date().toISOString() })
    },
    reorderHabits(groupId, habitIds) {
      const orderMap = new Map(habitIds.map((habitId, index) => [habitId, index]))
      update((current) => ({
        ...current,
        habits: current.habits.map((habit) =>
          habit.groupId === groupId
            ? { ...habit, sortOrder: orderMap.get(habit.id) ?? habit.sortOrder }
            : habit,
        ),
      }))
      return repository.listHabits({ groupId, includeArchived: true })
    },
    setHabitRecord(input) {
      let result: HabitRecord | null = null
      update((current) => {
        const records = [...current.records]
        result = upsertRecord(records, input)
        return { ...current, records }
      })
      return result
    },
    addHabitRecord(input) {
      const existing = state.records.find((record) => record.habitId === input.habitId && record.date === input.date)
      return repository.setHabitRecord({
        habitId: input.habitId,
        date: input.date,
        value: Math.max(0, (existing?.value ?? 0) + (Number(input.delta) || 0)),
        source: input.source ?? 'manual',
      })
    },
    removeHabitRecord(habitId, date) {
      let removed = false
      update((current) => {
        const records = current.records.filter((record) => {
          const match = record.habitId === habitId && record.date === date
          removed = removed || match
          return !match
        })
        return { ...current, records }
      })
      return removed
    },
  }

  return repository
}

export const habitRepository = createRepository()

export function createHabitRepository(adapter?: StorageAdapter): HabitRepository {
  return createRepository(adapter)
}
