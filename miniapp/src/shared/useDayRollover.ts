import { useDidShow } from '@tarojs/taro'
import { useEffect, useState } from 'react'

function getDelayToNextDay(): number {
  const now = new Date()
  const next = new Date(now)
  next.setHours(24, 0, 0, 50)
  return Math.max(50, next.getTime() - now.getTime())
}

export function useDayRollover(): number {
  const [tick, setTick] = useState(0)

  useDidShow(() => {
    setTick((value) => value + 1)
  })

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout> | undefined

    const schedule = () => {
      timeoutId = setTimeout(() => {
        setTick((value) => value + 1)
        schedule()
      }, getDelayToNextDay())
    }

    schedule()

    return () => {
      if (timeoutId !== undefined) clearTimeout(timeoutId)
    }
  }, [])

  return tick
}
