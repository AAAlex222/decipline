import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'

import { PageShell } from '@/diet/components/PageShell'
import { formatDisplayDate, today } from '@/diet/date'
import { DIET_ROUTES } from '@/diet/navigation'
import { dietRepository } from '@/diet/repository'
import { useDietState } from '@/diet/useDietState'
import styles from './index.module.scss'

function scoreToLabel(value?: 'low' | 'medium' | 'high'): string {
  if (value === 'high') return '高'
  if (value === 'medium') return '中'
  return '低'
}

function scoreToPercent(value?: 'low' | 'medium' | 'high'): number {
  if (value === 'high') return 100
  if (value === 'medium') return 75
  return 40
}

function average(values: number[]): number {
  if (values.length === 0) {
    return 0
  }

  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length)
}

export default function HomePage() {
  const state = useDietState()
  const currentPlan = dietRepository.getCurrentPlan()
  const currentPlanDay = dietRepository.getCurrentPlanDay()
  const currentDayIndex = dietRepository.getCurrentDayIndex()
  const streak = dietRepository.getStreak()
  const weeklyCompletion = dietRepository.getWeeklyCompletionRate()
  const trend = dietRepository.getTrend(7)
  const todayCheckin = dietRepository.getCheckinByDate(today())
  const recentCheckins = [...state.checkins].slice(-5)
  const todayDiet = todayCheckin?.dietScore ?? recentCheckins[recentCheckins.length - 1]?.dietScore
  const waterAverage = average(recentCheckins.map((item) => item.waterIntake ?? 0).filter((value) => value > 0))
  const stepAverage = average(recentCheckins.map((item) => item.steps ?? 0).filter((value) => value > 0))
  const trainingBars = recentCheckins.map((item) => scoreToPercent(item.trainingScore))
  const bingeCount = state.checkins.filter((item) => item.bingeFlag).length
  const rescueCount = state.checkins.filter((item) => item.note.includes('修复') || item.note.includes('恢复')).length
  const leaderboard = [
    Math.max(streak + 3, 6),
    Math.max(streak + 1, 5),
    Math.max(streak, 4),
    Math.max(streak - 1, 3),
    Math.max(streak - 2, 2),
  ]

  return (
    <PageShell
      title="让自律有迹可循"
      subtitle={`用户名：${state.profile.nickname || 'xxxx'}`}
      currentNav="home"
      headerSlot={
        <View
          className={styles.settingsPill}
          onClick={() => {
            void Taro.navigateTo({ url: DIET_ROUTES.settings })
          }}
        >
          <Text className={styles.settingsText}>配置</Text>
        </View>
      }
    >
      {!state.profile.onboardingCompleted ? (
        <View className={styles.alertCard}>
          <Text className={styles.alertTitle}>先完成基础建档</Text>
          <Text className={styles.alertText}>填好资料后，首页就会完整展示你的执行进度和记录摘要。</Text>
          <View
            className={styles.inlineButton}
            onClick={() => {
              void Taro.redirectTo({ url: DIET_ROUTES.profile })
            }}
          >
            <Text className={styles.inlineButtonText}>去建档</Text>
          </View>
        </View>
      ) : null}

      <View
        className={styles.summaryCard}
        onClick={() => {
          void Taro.redirectTo({ url: DIET_ROUTES.plan })
        }}
      >
        <View className={styles.summaryTop}>
          <View>
            <Text className={styles.summaryPlan}>{currentPlan?.name ?? '30天减脂执行'}</Text>
            <Text className={styles.summaryDay}>第 {currentDayIndex} 天</Text>
          </View>
          <View className={styles.summaryTag}>
            <Text className={styles.summaryTagText}>今日状态</Text>
          </View>
        </View>
        <View className={styles.summaryMeta}>
          <Text className={styles.summaryText}>平均完成度：{weeklyCompletion}%</Text>
          <Text className={styles.summaryText}>{todayCheckin ? '已完成今日记录' : '还差一步打卡'}</Text>
        </View>
        <Text className={styles.summaryText}>{currentPlanDay?.dailyTask ?? state.settings.homeTip}</Text>
        <View className={styles.summaryActions}>
          <View
            className={styles.primaryButton}
            onClick={() => {
              void Taro.redirectTo({ url: DIET_ROUTES.checkin })
            }}
          >
            <Text className={styles.primaryButtonText}>{todayCheckin ? '编辑今日打卡' : '今日打卡'}</Text>
          </View>
          <View
            className={styles.secondaryButton}
            onClick={() => {
              void Taro.redirectTo({ url: DIET_ROUTES.progress })
            }}
          >
            <Text className={styles.secondaryButtonText}>成果卡</Text>
          </View>
        </View>
      </View>

      <View className={styles.grid}>
        <View
          className={styles.gridCard}
          onClick={() => {
            void Taro.redirectTo({ url: DIET_ROUTES.progress })
          }}
        >
          <Text className={styles.gridTitle}>记体重</Text>
          <Text className={styles.gridSubtitle}>最近 5 次变化</Text>
          <View className={styles.lineChart}>
            {trend.slice(-5).map((item, index, list) => {
              const previous = index > 0 ? list[index - 1]?.weight : item.weight
              const currentWeight = item.weight ?? previous ?? 0
              const previousWeight = previous ?? currentWeight
              const isUp = currentWeight >= previousWeight
              return (
                <View key={item.date} className={styles.linePointWrap}>
                  <View className={`${styles.linePoint} ${isUp ? styles.linePointUp : styles.linePointDown}`} />
                  {index < list.length - 1 ? (
                    <View className={`${styles.lineConnector} ${isUp ? styles.lineConnectorUp : styles.lineConnectorDown}`} />
                  ) : null}
                  <Text className={styles.axisText}>{index + 1}</Text>
                </View>
              )
            })}
          </View>
        </View>

        <View
          className={styles.gridCard}
          onClick={() => {
            void Taro.redirectTo({ url: DIET_ROUTES.checkin })
          }}
        >
          <Text className={styles.gridTitle}>记饮食</Text>
          <Text className={styles.gridSubtitle}>快速记录每餐状态</Text>
          <View className={styles.foodGrid}>
            {['早', '中', '晚', '加餐'].map((item) => (
              <View key={item} className={styles.foodChip}>
                <Text className={styles.foodChipText}>{item}</Text>
              </View>
            ))}
          </View>
          <Text className={styles.cardNote}>今日：{scoreToLabel(todayDiet)}</Text>
        </View>

        <View
          className={styles.gridCard}
          onClick={() => {
            void Taro.redirectTo({ url: DIET_ROUTES.checkin })
          }}
        >
          <Text className={styles.gridTitle}>记喝水</Text>
          <Text className={styles.gridSubtitle}>过去几天均值</Text>
          <Text className={styles.bigValue}>{waterAverage || 300} ml</Text>
          <Text className={styles.cardNote}>目标 1500 - 2000 ml</Text>
        </View>

        <View
          className={styles.gridCard}
          onClick={() => {
            void Taro.redirectTo({ url: DIET_ROUTES.progress })
          }}
        >
          <Text className={styles.gridTitle}>记运动</Text>
          <Text className={styles.gridSubtitle}>最近训练完成度</Text>
          <View className={styles.barChart}>
            {trainingBars.map((value, index) => (
              <View key={`${value}-${index}`} className={styles.barWrap}>
                <View className={styles.barTrack}>
                  <View className={styles.barFill} style={{ height: `${Math.max(value, 14)}%` }} />
                </View>
                <Text className={styles.axisText}>{index + 1}</Text>
              </View>
            ))}
          </View>
        </View>

        <View className={styles.gridCard}>
          <Text className={styles.gridTitle}>活动量</Text>
          <Text className={styles.gridSubtitle}>日常步数摘要</Text>
          <Text className={styles.bigValue}>{stepAverage || 3060} 步</Text>
          <Text className={styles.cardNote}>继续加油吧！</Text>
        </View>

        <View className={styles.gridCard}>
          <Text className={styles.gridTitle}>暴食补救</Text>
          <Text className={styles.gridSubtitle}>本阶段偏差记录</Text>
          <Text className={styles.warningLine}>已放纵 {bingeCount} 次</Text>
          <Text className={styles.warningLine}>已补救 {rescueCount} 次</Text>
        </View>
      </View>

      <View className={styles.rankCard}>
        <Text className={styles.rankTitle}>打卡组口排位，继续加油！</Text>
        <View className={styles.rankChart}>
          {leaderboard.map((value, index) => (
            <View key={`${value}-${index}`} className={styles.rankItem}>
              <View className={styles.rankBarWrap}>
                <View className={styles.rankBar} style={{ height: `${18 + value * 8}px` }} />
              </View>
              <Text className={styles.rankIndex}>{index + 1}</Text>
              <Text className={styles.rankIndex}>{index === leaderboard.length - 1 ? '你' : ''}</Text>
            </View>
          ))}
        </View>
        <Text className={styles.rankFooter}>
          {formatDisplayDate(today())} · {todayCheckin ? '今日已打卡' : '今日还没打卡'}
        </Text>
      </View>
    </PageShell>
  )
}
