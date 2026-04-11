import { resolveStorageAdapter } from './storage'
import { clampNumber, diffDays, getRecentDates, today } from './date'
import { createSeedState } from './seed'
import type {
  AppContentSettings,
  CheckinDraft,
  ContentTemplate,
  DailyCheckin,
  DietAppState,
  Plan,
  PlanDay,
  Product,
  TrendPoint,
  UserProfile,
} from './types'

const STORAGE_KEY = 'diet-miniapp-state-v1'

function createId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`
}

function parseState(raw: string | null): DietAppState {
  if (!raw) {
    return createSeedState()
  }

  try {
    return JSON.parse(raw) as DietAppState
  } catch {
    return createSeedState()
  }
}

function cloneState(state: DietAppState): DietAppState {
  return JSON.parse(JSON.stringify(state)) as DietAppState
}

export interface DietRepository {
  getState(): DietAppState
  subscribe(listener: (state: DietAppState) => void): () => void
  reset(): DietAppState
  updateProfile(input: Partial<UserProfile>): DietAppState
  saveCheckin(input: CheckinDraft): DailyCheckin
  updateSettings(input: Partial<AppContentSettings>): DietAppState
  updatePlan(input: Partial<Plan> & { id: string }): DietAppState
  updatePlanDay(planId: string, dayIndex: number, input: Partial<PlanDay>): DietAppState
  updateTemplate(templateId: string, input: Partial<ContentTemplate>): DietAppState
  updateProduct(productId: string, input: Partial<Product>): DietAppState
  getCheckinByDate(date: string): DailyCheckin | undefined
  getCurrentPlan(): Plan | undefined
  getCurrentPlanDay(date?: string): PlanDay | undefined
  getCurrentDayIndex(date?: string): number
  getStreak(): number
  getWeeklyCompletionRate(): number
  getTrend(days: number): TrendPoint[]
}

function createRepository(): DietRepository {
  const adapter = resolveStorageAdapter()
  let state = parseState(adapter.getItem(STORAGE_KEY))
  const listeners = new Set<(state: DietAppState) => void>()

  function persist(nextState: DietAppState): DietAppState {
    const snapshot = cloneState(nextState)
    adapter.setItem(STORAGE_KEY, JSON.stringify(snapshot))
    state = snapshot
    listeners.forEach((listener) => listener(cloneState(state)))
    return cloneState(state)
  }

  function update(mutator: (current: DietAppState) => DietAppState): DietAppState {
    return persist(mutator(cloneState(state)))
  }

  function getCurrentPlan(): Plan | undefined {
    return state.plans.find((plan) => plan.id === state.activePlanId)
  }

  const repository: DietRepository = {
    getState() {
      return cloneState(state)
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    reset() {
      return persist(createSeedState())
    },
    updateProfile(input) {
      return update((current) => ({
        ...current,
        profile: {
          ...current.profile,
          ...input,
        },
      }))
    },
    saveCheckin(input) {
      const normalizedDate = input.date
      let result: DailyCheckin = {
        id: createId('checkin'),
        date: normalizedDate,
        weight: input.weight,
        dietScore: input.dietScore,
        trainingScore: input.trainingScore,
        steps: input.steps,
        sleepHours: input.sleepHours,
        waterIntake: input.waterIntake,
        bingeFlag: input.bingeFlag,
        note: input.note.trim(),
        photoUrl: input.photoUrl,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      update((current) => {
        const existingIndex = current.checkins.findIndex((item) => item.date === normalizedDate)
        const nextCheckins = [...current.checkins]

        if (existingIndex >= 0) {
          result = {
            ...nextCheckins[existingIndex],
            ...result,
            updatedAt: new Date().toISOString(),
          }
          nextCheckins.splice(existingIndex, 1, result)
        } else {
          nextCheckins.push(result)
        }

        const nextWeight = typeof input.weight === 'number' ? input.weight : current.profile.currentWeight

        return {
          ...current,
          profile: {
            ...current.profile,
            currentWeight: nextWeight,
          },
          checkins: nextCheckins.sort((left, right) => left.date.localeCompare(right.date)),
        }
      })

      return result
    },
    updateSettings(input) {
      return update((current) => ({
        ...current,
        settings: {
          ...current.settings,
          ...input,
        },
      }))
    },
    updatePlan(input) {
      return update((current) => ({
        ...current,
        plans: current.plans.map((plan) => (plan.id === input.id ? { ...plan, ...input } : plan)),
      }))
    },
    updatePlanDay(planId, dayIndex, input) {
      return update((current) => ({
        ...current,
        plans: current.plans.map((plan) => {
          if (plan.id !== planId) {
            return plan
          }

          return {
            ...plan,
            days: plan.days.map((day) => (day.dayIndex === dayIndex ? { ...day, ...input } : day)),
          }
        }),
      }))
    },
    updateTemplate(templateId, input) {
      return update((current) => ({
        ...current,
        templates: current.templates.map((template) =>
          template.id === templateId ? { ...template, ...input } : template,
        ),
      }))
    },
    updateProduct(productId, input) {
      return update((current) => ({
        ...current,
        products: current.products.map((product) =>
          product.id === productId ? { ...product, ...input } : product,
        ),
      }))
    },
    getCheckinByDate(date) {
      return state.checkins.find((item) => item.date === date)
    },
    getCurrentPlan,
    getCurrentPlanDay(dateValue = today()) {
      const plan = getCurrentPlan()
      if (!plan) {
        return undefined
      }

      const currentDay = repository.getCurrentDayIndex(dateValue)
      return plan.days.find((day) => day.dayIndex === currentDay) ?? plan.days[0]
    },
    getCurrentDayIndex(dateValue = today()) {
      const plan = getCurrentPlan()
      if (!plan) {
        return 1
      }

      const rawDay = diffDays(state.planStartedAt, dateValue) + 1
      return clampNumber(rawDay, 1, plan.durationDays)
    },
    getStreak() {
      let streak = 0
      const completedDates = new Set(state.checkins.map((item) => item.date))
      for (const dateValue of getRecentDates(90).reverse()) {
        if (completedDates.has(dateValue)) {
          streak += 1
          continue
        }

        if (dateValue === today()) {
          continue
        }

        break
      }
      return streak
    },
    getWeeklyCompletionRate() {
      const dates = getRecentDates(7)
      const doneCount = dates.filter((dateValue) => Boolean(repository.getCheckinByDate(dateValue))).length
      return Math.round((doneCount / dates.length) * 100)
    },
    getTrend(days) {
      return getRecentDates(days).map((dateValue) => ({
        date: dateValue,
        weight: repository.getCheckinByDate(dateValue)?.weight,
      }))
    },
  }

  return repository
}

export const dietRepository = createRepository()
