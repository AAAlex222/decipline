import { Text, View } from '@tarojs/components'
import type { HabitThemeToken } from '../../shared/ui/detail'
import './habit-editor-common.scss'

interface ColorPickerProps {
  value: string
  options: HabitThemeToken[]
  onChange?: (value: string) => void
}

export default function ColorPicker({ value, options, onChange }: ColorPickerProps) {
  return (
    <View className="habit-editor__choice-grid">
      {options.map((option) => (
        <View
          key={option.token}
          className={`habit-editor__choice-chip habit-editor__choice-chip--color ${value === option.token ? 'is-active' : ''}`}
          onClick={() => onChange?.(option.token)}
        >
          <View className="habit-editor__color-swatch" style={{ background: option.hex }} />
          <Text className="habit-editor__choice-chip-text">{option.label}</Text>
        </View>
      ))}
    </View>
  )
}
