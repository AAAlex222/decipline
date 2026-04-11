import { View, Text } from '@tarojs/components'

import type { ScoreLevel } from '../types'
import styles from './ScoreChips.module.scss'

interface ScoreChipsProps {
  value: ScoreLevel
  onChange: (nextValue: ScoreLevel) => void
}

const OPTIONS: Array<{ value: ScoreLevel; label: string }> = [
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
]

export function ScoreChips({ value, onChange }: ScoreChipsProps) {
  return (
    <View className={styles.row}>
      {OPTIONS.map((option) => (
        <View
          key={option.value}
          className={`${styles.chip} ${value === option.value ? styles.chipActive : ''}`}
          onClick={() => onChange(option.value)}
        >
          <Text className={styles.label}>{option.label}</Text>
        </View>
      ))}
    </View>
  )
}
