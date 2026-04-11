import { useEffect, useMemo, useState } from 'react'
import Taro, { useRouter } from '@tarojs/taro'
import { View, Text } from '@tarojs/components'

import { archiveHabit } from '@/features/habit/services'
import { HabitDetailView } from '@/features/habit-detail'
import { canEditHabitDate, getHabitRecords, incrementHabit, setHabitRecord, toggleBinaryHabit } from '@/features/record'
import { ROUTES } from '@/shared/navigation/routes'
import { COLOR_OPTIONS, type HabitDetailModel, buildMonthGridCells, buildWeekSlots, getMonthLabel } from '@/shared/ui/detail'
import { computeCycleProgress, computeStreak, cycleLabelFull, getDayValue, getLastNDays, useDayRollover, useHabitState } from '@/shared'

import styles from './index.module.scss'

export default function HabitDetailPage() {
  const state = useHabitState()
  const dayTick = useDayRollover()
  const router = useRouter()
  const [displayMonth, setDisplayMonth] = useState(() => new Date())
  const habitId = router.params.habitId ?? ''
  const model = useMemo(() => buildDetailModel(state, habitId, displayMonth), [state, habitId, displayMonth])

  useEffect(() => {
    setDisplayMonth(new Date())
  }, [dayTick])

  if (!model) {
    return (
      <View className={styles.page} data-testid="habit-detail-page">
        <View className={styles.card}>
          <Text>无项目</Text>
        </View>
      </View>
    )
  }

  return (
    <View className={styles.page} data-testid="habit-detail-page">
      <HabitDetailView
        model={model}
        onBack={() => {
          void Taro.navigateBack({ delta: 1 }).catch(() => Taro.redirectTo({ url: ROUTES.home }))
        }}
        onEdit={() => {
          void Taro.navigateTo({ url: `${ROUTES.editor}?habitId=${habitId}` })
        }}
        onDelete={() => {
          void Taro.showModal({
            title: '归档项目',
            content: `确认归档 ${model.name}？`,
          }).then((result) => {
            if (!result.confirm) return
            archiveHabit(habitId)
            void Taro.redirectTo({ url: ROUTES.home })
          })
        }}
        onQuickDecrease={() => {
          setHabitRecord({
            habitId,
            date: model.todayDate,
            value: Math.max(0, model.todayValue - model.stepValue),
            source: 'manual',
          })
        }}
        onQuickIncrease={() => {
          if (model.mode === 'binary') {
            toggleBinaryHabit(habitId, model.todayDate)
          } else {
            incrementHabit(habitId, model.todayDate)
          }
        }}
        onQuickChange={(value) => {
          setHabitRecord({
            habitId,
            date: model.todayDate,
            value,
            source: 'manual',
          })
        }}
        onCellPress={(date) => {
          if (!canEditHabitDate(date)) {
            void Taro.showToast({ title: '仅支持最近 30 天补改', icon: 'none' })
            return
          }

          void Taro.showActionSheet({
            itemList: model.mode === 'binary' ? ['切换完成', '清零'] : [`+${model.stepValue}${model.unitLabel}`, '清零'],
          }).then((result) => {
            if (result.tapIndex === 0) {
              if (model.mode === 'binary') {
                toggleBinaryHabit(habitId, date)
              } else {
                const current = getDayValue(getHabitRecords(habitId), habitId, date)
                setHabitRecord({
                  habitId,
                  date,
                  value: current + model.stepValue,
                  source: date === model.todayDate ? 'manual' : 'retro',
                })
              }
            }

            if (result.tapIndex === 1) {
              setHabitRecord({
                habitId,
                date,
                value: 0,
                source: date === model.todayDate ? 'manual' : 'retro',
              })
            }
          })
        }}
        onPrevMonth={() => {
          setDisplayMonth((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))
        }}
        onNextMonth={() => {
          setDisplayMonth((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))
        }}
        onReminderPress={() => {
          void Taro.showToast({ title: '提醒', icon: 'none' })
        }}
      />
    </View>
  )
}

function buildDetailModel(
  state: ReturnType<typeof useHabitState>,
  habitId: string,
  displayMonth: Date,
): (HabitDetailModel & { todayDate: string }) | null {
  const habit = state.habits.find((item) => item.id === habitId && !item.archivedAt)
  if (!habit) return null

  const groupName = state.groups.find((group) => group.id === habit.groupId)?.name ?? '未分组'
  const records = state.records.filter((record) => record.habitId === habit.id)
  const todayDate = new Date().toISOString().slice(0, 10)
  const progress = computeCycleProgress(habit, records)
  const isCompleted = progress.rawPercent >= 100
  const streak = computeStreak(habit, records)
  const todayValue = getDayValue(records, habit.id, todayDate)
  const accent = COLOR_OPTIONS.find((item) => item.token === habit.colorToken) ?? COLOR_OPTIONS[0]
  const recentDates = getLastNDays(7)
  const weekValues = recentDates.map((date) => getDayValue(records, habit.id, date))
  const valuesByDate = Object.fromEntries(records.map((record) => [record.date, record.value]))
  const monthCells = buildMonthGridCells({
    year: displayMonth.getFullYear(),
    monthIndex: displayMonth.getMonth(),
    valuesByDate,
    targetValue: habit.targetCycle === 'day' ? habit.targetValue : Math.max(habit.stepValue, 1),
    activeWeekdays: habit.targetCycle === 'day' ? habit.activeWeekdays : undefined,
    todayValue: todayDate,
  })

  return {
    id: habit.id,
    name: habit.name,
    groupName,
    iconKey: habit.iconKey,
    unitLabel: habit.unitLabel,
    mode: habit.mode,
    targetCycle: habit.targetCycle,
    targetValue: habit.targetValue,
    stepValue: habit.stepValue,
    todayValue,
    cycleValue: progress.current,
    progressPercent: progress.percent,
    progressRawPercent: progress.rawPercent,
    isCompleted,
    accent,
    statusLabel: progress.isCompleted
      ? `${cycleLabelFull(habit.targetCycle)}已完成`
      : `${cycleLabelFull(habit.targetCycle)} ${Math.round(progress.rawPercent)}%`,
    monthLabel: getMonthLabel(displayMonth),
    streakCurrent: streak.current,
    streakBest: streak.best,
    completionRateLabel: `${Math.round(progress.rawPercent)}%`,
    monthTotalLabel: `${progress.current}${habit.unitLabel}`,
    summaryCards: [
      { label: '连续', value: String(streak.current) },
      { label: '最佳', value: String(streak.best) },
      { label: '完成率', value: `${Math.round(progress.rawPercent)}%` },
      { label: '累计', value: `${progress.current}${habit.unitLabel}` },
    ],
    weekSlots: buildWeekSlots({
      dates: recentDates,
      values: weekValues,
      targetValue: habit.targetCycle === 'day' ? habit.targetValue : Math.max(habit.stepValue, 1),
      activeWeekdays: habit.targetCycle === 'day' ? habit.activeWeekdays : undefined,
      todayValue: todayDate,
    }),
    monthCells,
    todayDate,
  }
}
