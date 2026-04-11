import { View, Text } from '@tarojs/components'

import { PageShell } from '@/diet/components/PageShell'
import { dietRepository } from '@/diet/repository'
import { useDietState } from '@/diet/useDietState'
import styles from './index.module.scss'

export default function PlanPage() {
  const state = useDietState()
  const currentPlan = dietRepository.getCurrentPlan()
  const currentDayIndex = dietRepository.getCurrentDayIndex()
  const currentDay = dietRepository.getCurrentPlanDay()

  return (
    <PageShell
      title={currentPlan?.name ?? '当前计划'}
      subtitle="今天该怎么执行，一眼看清。"
      currentNav="plan"
    >
      <View className={styles.card}>
        <View className={styles.progressHeader}>
          <View>
            <Text className={styles.eyebrow}>执行进度</Text>
            <Text className={styles.dayValue}>第 {currentDayIndex} / {currentPlan?.durationDays ?? 0} 天</Text>
          </View>
          <Text className={styles.intro}>{currentPlan?.intro}</Text>
        </View>
        <View className={styles.dayStrip}>
          {currentPlan?.days.slice(0, 7).map((day) => (
            <View
              key={day.dayIndex}
              className={`${styles.dayChip} ${day.dayIndex === currentDayIndex ? styles.dayChipActive : ''}`}
            >
              <Text className={styles.dayChipText}>{day.dayIndex}</Text>
            </View>
          ))}
        </View>
      </View>

      <View className={styles.card}>
        <Text className={styles.sectionTitle}>{currentDay?.title ?? '今日重点'}</Text>
        <View className={styles.contentBlock}>
          <Text className={styles.itemLabel}>今日任务</Text>
          <Text className={styles.itemText}>{currentDay?.dailyTask ?? '先到配置页填写今天的计划内容。'}</Text>
        </View>
        <View className={styles.contentBlock}>
          <Text className={styles.itemLabel}>今日吃法建议</Text>
          <Text className={styles.itemText}>{currentDay?.dietAdvice ?? '先保证蛋白质，再看总量。'}</Text>
        </View>
        <View className={styles.contentBlock}>
          <Text className={styles.itemLabel}>今日训练建议</Text>
          <Text className={styles.itemText}>{currentDay?.trainingAdvice ?? '今天至少保证基础活动量。'}</Text>
        </View>
        <View className={styles.contentBlock}>
          <Text className={styles.itemLabel}>今日提醒</Text>
          <Text className={styles.itemText}>{currentDay?.reminderText ?? '先完成 70 分，不追求满分。'}</Text>
        </View>
        <View className={styles.contentBlock}>
          <Text className={styles.itemLabel}>补救策略</Text>
          <Text className={styles.itemText}>{currentDay?.fixText ?? '出现偏差时，下一餐恢复正常即可。'}</Text>
        </View>
      </View>

      <View className={styles.card}>
        <Text className={styles.sectionTitle}>模板库</Text>
        <View className={styles.templateList}>
          {state.templates.map((template) => (
            <View key={template.id} className={styles.templateCard}>
              <Text className={styles.templateType}>{template.type}</Text>
              <Text className={styles.templateName}>{template.name}</Text>
              <Text className={styles.templateText}>{template.content}</Text>
            </View>
          ))}
        </View>
      </View>
    </PageShell>
  )
}
