import { View, Text } from '@tarojs/components'

import styles from './TrendBars.module.scss'
import type { TrendPoint } from '../types'

interface TrendBarsProps {
  data: TrendPoint[]
}

export function TrendBars({ data }: TrendBarsProps) {
  const weights = data.map((item) => item.weight).filter((value): value is number => typeof value === 'number')
  const max = weights.length > 0 ? Math.max(...weights) : 0
  const min = weights.length > 0 ? Math.min(...weights) : 0
  const range = Math.max(max - min, 1)

  return (
    <View className={styles.chart}>
      {data.map((item) => {
        const height = typeof item.weight === 'number' ? 46 + ((item.weight - min) / range) * 74 : 18
        return (
          <View key={item.date} className={styles.column}>
            <Text className={styles.value}>{typeof item.weight === 'number' ? item.weight.toFixed(1) : '--'}</Text>
            <View className={styles.track}>
              <View className={styles.bar} style={{ height: `${height}px` }} />
            </View>
            <Text className={styles.date}>{item.date.slice(5).replace('-', '/')}</Text>
          </View>
        )
      })}
    </View>
  )
}
