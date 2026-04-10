import { Text, View } from '@tarojs/components'
import './habit-editor-common.scss'
import { WEEKDAY_LABELS } from '../../shared/ui/detail'

interface WeekdayPickerProps {
  value: number[]
  onChange?: (value: number[]) => void
}

export default function WeekdayPicker({ value, onChange }: WeekdayPickerProps) {
  function toggle(index: number) {
    const next = value.includes(index) ? value.filter((item) => item !== index) : [...value, index].sort()
    onChange?.(next)
  }

  return (
    <View className="habit-editor__weekday-grid">
      {WEEKDAY_LABELS.map((label, index) => {
        const active = value.includes(index)
        return (
          <View
            key={label}
            className={`habit-editor__weekday-chip ${active ? 'is-active' : ''}`}
            onClick={() => toggle(index)}
          >
            <Text className="habit-editor__weekday-chip-text">{label}</Text>
          </View>
        )
      })}
    </View>
  )
}
