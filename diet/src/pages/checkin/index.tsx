import { useMemo, useState } from 'react'
import { View, Text, Input, Textarea, Picker, Switch } from '@tarojs/components'
import Taro from '@tarojs/taro'

import { PageShell } from '@/diet/components/PageShell'
import { ScoreChips } from '@/diet/components/ScoreChips'
import { addDays, today } from '@/diet/date'
import { dietRepository } from '@/diet/repository'
import { useDietState } from '@/diet/useDietState'
import type { CheckinDraft } from '@/diet/types'
import styles from './index.module.scss'

function toNumber(value: string): number | undefined {
  if (!value.trim()) {
    return undefined
  }

  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : undefined
}

export default function CheckinPage() {
  const state = useDietState()
  const availableStart = addDays(today(), -state.settings.allowRetroDays)
  const initialDate = today()
  const initialRecord = dietRepository.getCheckinByDate(initialDate)
  const [selectedDate, setSelectedDate] = useState(initialDate)
  const [form, setForm] = useState<CheckinDraft>(() => ({
    date: initialDate,
    weight: initialRecord?.weight,
    dietScore: initialRecord?.dietScore ?? 'medium',
    trainingScore: initialRecord?.trainingScore ?? 'medium',
    steps: initialRecord?.steps,
    sleepHours: initialRecord?.sleepHours,
    waterIntake: initialRecord?.waterIntake,
    bingeFlag: initialRecord?.bingeFlag ?? false,
    note: initialRecord?.note ?? '',
    photoUrl: initialRecord?.photoUrl,
  }))

  const canSave = useMemo(() => Boolean(form.weight || form.note || form.steps || form.sleepHours), [form])

  function updateDate(nextDate: string) {
    const existing = dietRepository.getCheckinByDate(nextDate)
    setSelectedDate(nextDate)
    setForm({
      date: nextDate,
      weight: existing?.weight,
      dietScore: existing?.dietScore ?? 'medium',
      trainingScore: existing?.trainingScore ?? 'medium',
      steps: existing?.steps,
      sleepHours: existing?.sleepHours,
      waterIntake: existing?.waterIntake,
      bingeFlag: existing?.bingeFlag ?? false,
      note: existing?.note ?? '',
      photoUrl: existing?.photoUrl,
    })
  }

  return (
    <PageShell
      title="1 分钟完成打卡"
      subtitle={`支持补最近 ${state.settings.allowRetroDays} 天，系统会自动覆盖当天记录。`}
      currentNav="checkin"
    >
      <View className={styles.card}>
        <Text className={styles.label}>打卡日期</Text>
        <Picker mode="date" value={selectedDate} start={availableStart} end={today()} onChange={(event) => updateDate(event.detail.value)}>
          <View className={styles.selector}>
            <Text className={styles.selectorText}>{selectedDate}</Text>
          </View>
        </Picker>
      </View>

      <View className={styles.card}>
        <Text className={styles.label}>今日体重</Text>
        <Input
          className={styles.input}
          type="digit"
          value={form.weight?.toString() ?? ''}
          placeholder="例如 63.8"
          onInput={(event) => setForm((current) => ({ ...current, weight: toNumber(event.detail.value) }))}
        />

        <Text className={styles.label}>饮食完成度</Text>
        <ScoreChips value={form.dietScore} onChange={(dietScore) => setForm((current) => ({ ...current, dietScore }))} />

        <Text className={styles.label}>训练完成度</Text>
        <ScoreChips
          value={form.trainingScore}
          onChange={(trainingScore) => setForm((current) => ({ ...current, trainingScore }))}
        />
      </View>

      <View className={styles.card}>
        <View className={styles.grid}>
          <View className={styles.gridItem}>
            <Text className={styles.label}>步数 / 活动量</Text>
            <Input
              className={styles.input}
              type="number"
              value={form.steps?.toString() ?? ''}
              placeholder="8000"
              onInput={(event) => setForm((current) => ({ ...current, steps: toNumber(event.detail.value) }))}
            />
          </View>
          <View className={styles.gridItem}>
            <Text className={styles.label}>睡眠时长</Text>
            <Input
              className={styles.input}
              type="digit"
              value={form.sleepHours?.toString() ?? ''}
              placeholder="7.5"
              onInput={(event) => setForm((current) => ({ ...current, sleepHours: toNumber(event.detail.value) }))}
            />
          </View>
          <View className={styles.gridItem}>
            <Text className={styles.label}>饮水 ml</Text>
            <Input
              className={styles.input}
              type="number"
              value={form.waterIntake?.toString() ?? ''}
              placeholder="2000"
              onInput={(event) => setForm((current) => ({ ...current, waterIntake: toNumber(event.detail.value) }))}
            />
          </View>
        </View>

        <View className={styles.switchRow}>
          <Text className={styles.label}>今天是否暴食 / 失控</Text>
          <Switch
            color="#f98b39"
            checked={form.bingeFlag}
            onChange={(event) => setForm((current) => ({ ...current, bingeFlag: event.detail.value }))}
          />
        </View>
      </View>

      <View className={styles.card}>
        <Text className={styles.label}>今日照片</Text>
        <View
          className={styles.photoBox}
          onClick={async () => {
            try {
              const result = await Taro.chooseImage({ count: 1, sizeType: ['compressed'] })
              const filePath = result.tempFilePaths[0]
              if (filePath) {
                setForm((current) => ({ ...current, photoUrl: filePath }))
              }
            } catch {
              void Taro.showToast({ title: '没有选中照片', icon: 'none' })
            }
          }}
        >
          <Text className={styles.photoText}>{form.photoUrl ? '已选择 1 张照片，点此重选' : '上传今日照片（可选）'}</Text>
        </View>

        <Text className={styles.label}>今日一句反馈</Text>
        <Textarea
          className={styles.textarea}
          maxlength={120}
          value={form.note}
          placeholder="写一句今天最真实的反馈"
          onInput={(event) => setForm((current) => ({ ...current, note: event.detail.value }))}
        />
      </View>

      <View
        className={`${styles.submit} ${canSave ? styles.submitActive : ''}`}
        onClick={() => {
          if (!canSave) {
            void Taro.showToast({ title: '先填一点今天的数据', icon: 'none' })
            return
          }

          dietRepository.saveCheckin({ ...form, date: selectedDate })
          void Taro.showToast({ title: '打卡已保存', icon: 'success' })
        }}
      >
        <Text className={styles.submitText}>保存今日打卡</Text>
      </View>
    </PageShell>
  )
}
