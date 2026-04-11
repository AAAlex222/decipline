import { View, Text } from '@tarojs/components'

import { PageShell } from '@/diet/components/PageShell'
import { TrendBars } from '@/diet/components/TrendBars'
import { dietRepository } from '@/diet/repository'
import { useDietState } from '@/diet/useDietState'
import styles from './index.module.scss'

function scoreToPercent(value: 'low' | 'medium' | 'high'): number {
  if (value === 'high') return 100
  if (value === 'medium') return 75
  return 40
}

export default function ProgressPage() {
  const state = useDietState()
  const trend7 = dietRepository.getTrend(7)
  const trend30 = dietRepository.getTrend(30)
  const firstWeight = trend30.find((item) => typeof item.weight === 'number')?.weight
  const lastWeight = [...trend30].reverse().find((item) => typeof item.weight === 'number')?.weight
  const delta = typeof firstWeight === 'number' && typeof lastWeight === 'number' ? lastWeight - firstWeight : 0
  const latestPhotos = state.checkins.filter((item) => Boolean(item.photoUrl)).slice(-2)

  return (
    <PageShell
      title="这段时间不是白做"
      subtitle="先看趋势，再看单天波动。"
      currentNav="progress"
    >
      <View className={styles.card}>
        <View className={styles.summaryRow}>
          <View className={styles.summaryItem}>
            <Text className={styles.summaryLabel}>7 天趋势</Text>
            <Text className={styles.summaryValue}>{trend7.filter((item) => item.weight).length} 次记录</Text>
          </View>
          <View className={styles.summaryItem}>
            <Text className={styles.summaryLabel}>阶段变化</Text>
            <Text className={styles.summaryValue}>{delta >= 0 ? '+' : ''}{delta.toFixed(1)} kg</Text>
          </View>
        </View>
        <TrendBars data={trend7} />
      </View>

      <View className={styles.card}>
        <Text className={styles.sectionTitle}>打卡统计</Text>
        <View className={styles.statsGrid}>
          <View className={styles.statsCell}>
            <Text className={styles.summaryLabel}>总打卡数</Text>
            <Text className={styles.summaryValue}>{state.checkins.length}</Text>
          </View>
          <View className={styles.statsCell}>
            <Text className={styles.summaryLabel}>饮食完成均值</Text>
            <Text className={styles.summaryValue}>
              {Math.round(
                state.checkins.reduce((sum, item) => sum + scoreToPercent(item.dietScore), 0) / Math.max(state.checkins.length, 1),
              )}%
            </Text>
          </View>
          <View className={styles.statsCell}>
            <Text className={styles.summaryLabel}>训练完成均值</Text>
            <Text className={styles.summaryValue}>
              {Math.round(
                state.checkins.reduce((sum, item) => sum + scoreToPercent(item.trainingScore), 0) / Math.max(state.checkins.length, 1),
              )}%
            </Text>
          </View>
          <View className={styles.statsCell}>
            <Text className={styles.summaryLabel}>周报</Text>
            <Text className={styles.summaryValue}>第 1 周已生成</Text>
          </View>
        </View>
      </View>

      <View className={styles.card}>
        <Text className={styles.sectionTitle}>阶段照片 / 成果卡</Text>
        <View className={styles.photoList}>
          {latestPhotos.length > 0 ? (
            latestPhotos.map((item) => (
              <View key={item.id} className={styles.photoCard}>
                <Text className={styles.summaryLabel}>{item.date}</Text>
                <Text className={styles.photoText}>已上传阶段照片</Text>
              </View>
            ))
          ) : (
            <View className={styles.photoCard}>
              <Text className={styles.photoText}>还没有阶段照片，建议从今天开始留存。</Text>
            </View>
          )}
        </View>
        <View className={styles.resultCard}>
          <Text className={styles.resultTitle}>成果卡预览</Text>
          <Text className={styles.resultText}>已坚持 {dietRepository.getStreak()} 天 · 当前计划第 {dietRepository.getCurrentDayIndex()} 天</Text>
        </View>
      </View>
    </PageShell>
  )
}
