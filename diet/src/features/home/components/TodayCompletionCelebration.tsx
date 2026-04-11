import { useEffect, useRef, useState } from 'react'
import { Text, View } from '@tarojs/components'
import CompletionRingBurst from '../../../shared/ui/completion-ring-burst'
import { ProgressRing } from '@/shared/ui/detail'
import styles from './TodayCompletionCelebration.module.scss'

interface TodayCompletionCelebrationProps {
  open: boolean
  token: number
  completedCount: number
  totalCount: number
  onClose?: () => void
  color?: string
}

export function TodayCompletionCelebration({
  open,
  token,
  completedCount,
  totalCount,
  onClose,
  color = '#22C55E',
}: TodayCompletionCelebrationProps) {
  const [ringPercent, setRingPercent] = useState(0)
  const [fireworksActive, setFireworksActive] = useState(false)
  const startTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!open) {
      setRingPercent(0)
      setFireworksActive(false)
      return undefined
    }

    setRingPercent(0)
    setFireworksActive(false)

    if (startTimerRef.current) {
      clearTimeout(startTimerRef.current)
    }

    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
    }

    startTimerRef.current = setTimeout(() => {
      setRingPercent(100)
      setFireworksActive(true)
      startTimerRef.current = null
    }, 24)

    closeTimerRef.current = setTimeout(() => {
      onClose?.()
      closeTimerRef.current = null
    }, 1320)

    return () => {
      if (startTimerRef.current) {
        clearTimeout(startTimerRef.current)
        startTimerRef.current = null
      }

      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current)
        closeTimerRef.current = null
      }
    }
  }, [open, onClose, token])

  if (!open) {
    return null
  }

  return (
    <View className={styles.mask} data-testid="today-completion-celebration">
      <View className={styles.panel}>
        <View className={styles.ringWrap}>
          <View className={styles.ringBurst}>
            <CompletionRingBurst active={fireworksActive} color={color} />
          </View>
          <ProgressRing
            percent={ringPercent}
            rawPercent={ringPercent}
            size={176}
            strokeWidth={14}
            color={color}
            label="100%"
            sublabel={`${completedCount}/${totalCount}`}
          />
        </View>
        <Text className={styles.title}>今日全部完成</Text>
      </View>
    </View>
  )
}
