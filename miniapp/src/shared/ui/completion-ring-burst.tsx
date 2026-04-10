import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { View } from '@tarojs/components'
import { hexToRgba } from '@/shared/color'

import './completion-ring-burst.scss'

interface CompletionRingBurstProps {
  active: boolean
  color: string
  className?: string
}

type RingSparkStyle = CSSProperties & Record<string, string | number>

type RingSpark = {
  angle: number
  delay: number
  travel: number
  length: number
  thickness: number
  color: string
}

const RING_TINTS = ['#FFFFFF', '#7DF9FF', '#FFF27D', '#FF78E0', '#7DFFB1', '#A9B3FF'] as const

export default function CompletionRingBurst({ active, color, className }: CompletionRingBurstProps) {
  const [visible, setVisible] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const prevActiveRef = useRef(false)
  const hasMountedRef = useRef(false)

  const sparks = useRef<RingSpark[]>(
    Array.from({ length: 40 }, (_, index) => {
      const angle = (index / 40) * 360 + (index % 5) * 2 - 4
      const delay = (index % 8) * 24 + Math.floor(index / 8) * 18
      const travel = 6 + (index % 4) * 3
      const length = index % 6 === 0 ? 22 : index % 3 === 0 ? 16 : 12
      const thickness = index % 5 === 0 ? 4 : 3
      return {
        angle,
        delay,
        travel,
        length,
        thickness,
        color: RING_TINTS[index % RING_TINTS.length],
      }
    })
  ).current

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true
      prevActiveRef.current = active
      return () => {
        if (timerRef.current) {
          clearTimeout(timerRef.current)
          timerRef.current = null
        }
      }
    }

    const wasActive = prevActiveRef.current
    prevActiveRef.current = active

    if (!wasActive && active) {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }

      setVisible(true)
      timerRef.current = setTimeout(() => {
        setVisible(false)
        timerRef.current = null
      }, 1200)
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }
  }, [active])

  if (!visible) {
    return null
  }

  return (
    <View className={`completion-ring-burst${className ? ` ${className}` : ''}`}>
      <View className="completion-ring-burst__glow" style={{ backgroundColor: color }} />
      <View className="completion-ring-burst__ring completion-ring-burst__ring--base" style={{ borderColor: hexToRgba(color, 0.42) }} />
      <View className="completion-ring-burst__ring completion-ring-burst__ring--soft" style={{ borderColor: '#FFFFFF' }} />
      <View className="completion-ring-burst__ring completion-ring-burst__ring--pulse" style={{ borderColor: color }} />
      <View className="completion-ring-burst__core" style={{ backgroundColor: color }} />
      {sparks.map((spark, index) => {
        const style: RingSparkStyle = {
          '--ring-angle': `${spark.angle}deg`,
          '--ring-delay': `${spark.delay}ms`,
          '--ring-travel': `${spark.travel}rpx`,
          '--ring-length': `${spark.length}rpx`,
          '--ring-thickness': `${spark.thickness}rpx`,
          '--ring-color': spark.color,
          '--ring-glow-soft': hexToRgba(spark.color, 0.72),
          '--ring-glow-faint': hexToRgba(spark.color, 0.26),
        }

        return (
          <View
            key={`${index}-${spark.angle}`}
            className="completion-ring-burst__spark"
            style={style}
          />
        )
      })}
    </View>
  )
}
