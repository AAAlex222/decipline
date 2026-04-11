import { useEffect, useRef, useState } from 'react'
import { View } from '@tarojs/components'

import './completion-fireworks.scss'

interface CompletionFireworksProps {
  active: boolean
  color: string
  className?: string
}

const SPARKS = [
  'up',
  'up-right',
  'right',
  'down-right',
  'down',
  'down-left',
  'left',
  'up-left',
] as const

export default function CompletionFireworks({ active, color, className }: CompletionFireworksProps) {
  const [visible, setVisible] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const prevActiveRef = useRef(false)
  const hasMountedRef = useRef(false)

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
      }, 900)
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
    <View className={`completion-fireworks${className ? ` ${className}` : ''}`}>
      <View className="completion-fireworks__halo" style={{ backgroundColor: color }} />
      <View className="completion-fireworks__core" style={{ backgroundColor: color }} />
      {SPARKS.map((spark) => (
        <View
          key={spark}
          className={`completion-fireworks__spark completion-fireworks__spark--${spark}`}
          style={{ backgroundColor: color }}
        />
      ))}
    </View>
  )
}
