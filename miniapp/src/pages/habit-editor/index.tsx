import { useEffect, useMemo, useState } from 'react'
import Taro, { useRouter } from '@tarojs/taro'
import { View } from '@tarojs/components'

import { createGroup, deleteGroup, listGroups, renameGroup } from '@/features/group'
import { createHabit, getHabitById, updateHabit } from '@/features/habit/services'
import { HabitEditorView } from '@/features/habit-editor'
import { ROUTES } from '@/shared/navigation/routes'
import type { HabitEditorDraft, HabitEditorGroupOption } from '@/shared/ui/detail'
import { useHabitState } from '@/shared'

import styles from './index.module.scss'

export default function HabitEditorPage() {
  const state = useHabitState()
  const router = useRouter()
  const habitId = router.params.habitId
  const editingHabit = habitId ? getHabitById(habitId) : undefined
  const groups = useMemo<HabitEditorGroupOption[]>(
    () => listGroups().map((group) => ({ value: group.id, label: group.name })),
    [state.groups],
  )
  const [draft, setDraft] = useState<HabitEditorDraft>(() => buildDraft(editingHabit, groups))

  useEffect(() => {
    setDraft(buildDraft(editingHabit, groups))
  }, [editingHabit, groups])

  const handleCreateGroup = (name: string) => {
    const trimmed = name.trim()
    if (!trimmed) {
      return
    }

    const nextGroup = createGroup({ name: trimmed })
    setDraft((current) => ({ ...current, groupId: nextGroup.id }))
  }

  const handleRenameGroup = (groupId: string, name: string) => {
    const trimmed = name.trim()
    if (!trimmed) {
      return
    }

    renameGroup(groupId, trimmed)
  }

  const handleDeleteGroup = (groupId: string) => {
    const nextGroups = state.groups.filter((group) => !group.archivedAt && group.id !== groupId)
    if (nextGroups.length === 0) {
      return
    }

    deleteGroup(groupId)

    setDraft((current) => {
      if (current.groupId !== groupId) {
        return current
      }

      return {
        ...current,
        groupId: nextGroups[0].id,
      }
    })
  }

  return (
    <View className={styles.page} data-testid="habit-editor-page">
      <HabitEditorView
        draft={draft}
        groups={groups}
        onCreateGroup={handleCreateGroup}
        onRenameGroup={handleRenameGroup}
        onDeleteGroup={handleDeleteGroup}
        onChange={(patch) => {
          setDraft((current) => ({ ...current, ...patch }))
        }}
        onBack={() => {
          void Taro.navigateBack({ delta: 1 }).catch(() => Taro.redirectTo({ url: ROUTES.home }))
        }}
        onSave={() => {
          if (!draft.name.trim()) {
            void Taro.showToast({ title: '名称', icon: 'none' })
            return
          }

          const payload = {
            groupId: draft.groupId,
            name: draft.name.trim(),
            iconKey: draft.iconKey,
            colorToken: draft.colorToken,
            mode: draft.mode,
            unitLabel: draft.unitLabel.trim() || '次',
            targetValue: Math.max(1, draft.targetValue),
            stepValue: Math.max(1, draft.stepValue),
            targetCycle: draft.targetCycle,
            activeWeekdays: draft.targetCycle === 'day' ? draft.activeWeekdays : undefined,
            reminderConfig: {
              enabled: draft.reminderEnabled,
              time: draft.reminderTime || undefined,
            },
          }

          const savedHabit = habitId
            ? updateHabit(habitId, payload)
            : createHabit(payload)

          if (!savedHabit) {
            void Taro.showToast({ title: '保存失败', icon: 'none' })
            return
          }

          void Taro.redirectTo({ url: `${ROUTES.detail}?habitId=${savedHabit.id}` })
        }}
      />
    </View>
  )
}

function buildDraft(
  habit: ReturnType<typeof getHabitById> | undefined,
  groups: HabitEditorGroupOption[],
): HabitEditorDraft {
  if (habit) {
      return {
        name: habit.name,
        groupId: habit.groupId,
        iconKey: habit.iconKey,
        colorToken: String(habit.colorToken),
      mode: habit.mode,
      unitLabel: habit.unitLabel,
      targetValue: habit.targetValue,
      stepValue: habit.stepValue,
        targetCycle: habit.targetCycle,
        activeWeekdays: habit.activeWeekdays ?? [1, 2, 3, 4, 5, 6, 0],
        reminderEnabled: Boolean(habit.reminderConfig.enabled),
        reminderTime: habit.reminderConfig.time ?? '',
      }
  }

  return {
    name: '',
    groupId: groups[0]?.value ?? '',
    iconKey: 'Star',
    colorToken: 'orange',
    mode: 'count',
    unitLabel: '次',
    targetValue: 1,
    stepValue: 1,
    targetCycle: 'day',
    activeWeekdays: [1, 2, 3, 4, 5, 6, 0],
    reminderEnabled: false,
    reminderTime: '',
  }
}
