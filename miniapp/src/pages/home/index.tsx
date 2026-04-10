import { useEffect, useMemo, useRef, useState } from 'react'
import Taro from '@tarojs/taro'

import { HomeScreen, type HomeDayState, type HomeGroup } from '@/features/home'
import {
  HOME_DAYS_COUNT,
  COLOR_OPTIONS,
  bindWechatPhoneNumber,
  computeCycleProgress,
  ensureWechatSession,
  getDayValue,
  getLastNDays,
  isHabitActiveOnDate,
  authRepository,
  today,
  useDayRollover,
  useAuthState,
  useHabitState,
  type Habit,
} from '@/shared'
import { incrementHabit, toggleBinaryHabit } from '@/features/record'
import { ROUTES } from '@/shared/navigation/routes'
import { HomeSettingsSheet } from '@/features/home/components/HomeSettingsSheet'
import { TodayCompletionCelebration } from '@/features/home/components/TodayCompletionCelebration'

export default function HomePage() {
  const state = useHabitState()
  useDayRollover()
  const authState = useAuthState()
  const todayValue = today()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [celebrationVisible, setCelebrationVisible] = useState(false)
  const [celebrationToken, setCelebrationToken] = useState(0)
  const previousTodayCompleteRef = useRef(false)

  const homeGroups = useMemo<HomeGroup[]>(() => {
    const recentDays = getLastNDays(HOME_DAYS_COUNT)
    const groups = [...state.groups]
      .filter((group) => !group.archivedAt)
      .sort((left, right) => left.sortOrder - right.sortOrder)

    return groups
      .map((group) => {
        const habits = state.habits
          .filter((habit) => habit.groupId === group.id && !habit.archivedAt)
          .sort((left, right) => left.sortOrder - right.sortOrder)
          .map((habit) => {
            const habitRecords = state.records.filter((record) => record.habitId === habit.id)
            const progress = computeCycleProgress(habit, habitRecords)

            return {
              id: habit.id,
              name: habit.name,
              icon: habit.iconKey,
              color: resolveColorHex(habit.colorToken),
              mode: habit.mode,
              unitLabel: habit.unitLabel,
              currentValue: progress.current,
              targetValue: habit.targetValue,
              cycle: habit.targetCycle,
              days: recentDays.map((date) => ({
                date,
                label: date === todayValue ? '今' : WEEKDAY_LABELS[new Date(`${date}T00:00:00`).getDay()],
                state: resolveHomeDayState({
                  date,
                  habit,
                  value: getDayValue(habitRecords, habit.id, date),
                }),
                value: getDayValue(habitRecords, habit.id, date) || undefined,
              })),
            }
          })

        return {
          id: group.id,
          name: group.name,
          habits,
        }
      })
      .filter((group) => group.habits.length > 0)
  }, [state.groups, state.habits, state.records, todayValue])

  const todaySummary = useMemo(() => {
    const activeHabits = state.habits.filter((habit) => !habit.archivedAt && isHabitActiveOnDate(habit, todayValue))

    if (activeHabits.length === 0) {
      return {
        totalCount: 0,
        completedCount: 0,
        isComplete: false,
      }
    }

    const completedCount = activeHabits.reduce((count, habit) => {
      const habitRecords = state.records.filter((record) => record.habitId === habit.id)
      const progress = computeCycleProgress(habit, habitRecords)
      return count + (progress.isCompleted ? 1 : 0)
    }, 0)

    return {
      totalCount: activeHabits.length,
      completedCount,
      isComplete: completedCount === activeHabits.length,
    }
  }, [state.habits, state.records, todayValue])

  const habitCount = homeGroups.reduce((count, group) => count + group.habits.length, 0)

  useEffect(() => {
    const wasComplete = previousTodayCompleteRef.current
    previousTodayCompleteRef.current = todaySummary.isComplete

    if (!wasComplete && todaySummary.isComplete) {
      setSettingsOpen(false)
      setCelebrationToken((value) => value + 1)
      setCelebrationVisible(true)
    }
  }, [todaySummary.isComplete])

  async function handleWechatLogin() {
    try {
      await ensureWechatSession()
      void Taro.showToast({
        title: '微信登录成功',
        icon: 'success',
      })
    } catch (error) {
      void Taro.showModal({
        title: '微信登录未完成',
        content: error instanceof Error ? error.message : '请稍后重试',
        showCancel: false,
      })
    }
  }

  async function handleWechatPhoneNumber(event: any) {
    const phoneCode = event?.detail?.code
    const errMsg = event?.detail?.errMsg as string | undefined

    if (!phoneCode) {
      if (errMsg && !errMsg.includes(':ok')) {
        void Taro.showToast({
          title: '你取消了手机号授权',
          icon: 'none',
        })
      }
      return
    }

    try {
      await bindWechatPhoneNumber(phoneCode)
      void Taro.showToast({
        title: '手机号已绑定',
        icon: 'success',
      })
    } catch (error) {
      void Taro.showModal({
        title: '手机号绑定未完成',
        content: error instanceof Error ? error.message : '请稍后重试',
        showCancel: false,
      })
    }
  }

  return (
    <>
      <HomeScreen
        title="✨ 让自律有迹可循"
        countLabel={`${habitCount} 项`}
        groups={homeGroups}
        onCreate={() => {
          void Taro.navigateTo({ url: ROUTES.editor })
        }}
        onSettings={() => {
          setSettingsOpen(true)
        }}
        onHabitPress={(habitId) => {
          void Taro.navigateTo({ url: `${ROUTES.detail}?habitId=${habitId}` })
        }}
        onHabitDayPress={(habitId, dayIndex) => {
          if (dayIndex !== HOME_DAYS_COUNT - 1) return

          const habit = state.habits.find((item) => item.id === habitId)
          if (!habit) return

          if (!isHabitActiveOnDate(habit, todayValue)) {
            void Taro.showToast({
              title: '今天不在执行日',
              icon: 'none',
            })
            return
          }

          if (habit.mode === 'binary') {
            toggleBinaryHabit(habitId, todayValue)
          } else {
            incrementHabit(habitId, todayValue)
          }
        }}
      />

      <HomeSettingsSheet
        open={settingsOpen}
        isLoggedIn={Boolean(authState.session)}
        userLabel={authState.profile?.nickName ?? authState.session?.openId ?? '微信用户'}
        phoneLabel={authState.session?.phoneNumber ? `手机号 ${authState.session.phoneNumber}` : '可继续补充手机号绑定'}
        onClose={() => setSettingsOpen(false)}
        onTestCelebration={() => {
          setSettingsOpen(false)
          setCelebrationToken((value) => value + 1)
          setCelebrationVisible(true)
        }}
        onWechatLogin={handleWechatLogin}
        onWechatLogout={() => {
          authRepository.clear()
          void Taro.showToast({
            title: '已退出登录',
            icon: 'success',
          })
        }}
        onWechatPhoneNumber={handleWechatPhoneNumber}
      />

      <TodayCompletionCelebration
        open={celebrationVisible}
        token={celebrationToken}
        completedCount={todaySummary.completedCount}
        totalCount={todaySummary.totalCount}
        onClose={() => setCelebrationVisible(false)}
      />
    </>
  )
}

const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六']

function resolveColorHex(colorToken: string): string {
  const color = COLOR_LOOKUP[colorToken]
  return color ?? '#F98B39'
}

function resolveHomeDayState(params: {
  date: string
  habit: Habit
  value: number
}): HomeDayState {
  const { date, habit, value } = params

  if (!isHabitActiveOnDate(habit, date)) {
    return 'disabled'
  }

  if (habit.targetCycle === 'day' && value >= habit.targetValue && habit.targetValue > 0) {
    return 'complete'
  }

  if (habit.mode === 'binary' && value >= habit.targetValue && habit.targetValue > 0) {
    return 'complete'
  }

  if (value > 0) {
    return 'partial'
  }

  return 'empty'
}

const COLOR_LOOKUP = Object.fromEntries(COLOR_OPTIONS.map((item) => [item.token, item.hex]))
