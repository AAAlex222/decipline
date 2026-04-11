import { Text, View } from '@tarojs/components'
import type { IconOption } from '../../shared/ui/detail'
import { Icon } from '@/shared/ui/icon'
import './habit-editor-common.scss'

interface IconPickerProps {
  value: string
  options: IconOption[]
  onChange?: (value: string) => void
}

export default function IconPicker({ value, options, onChange }: IconPickerProps) {
  return (
    <View className="habit-editor__choice-grid">
      {options.map((option) => {
        const isActive = value === option.key

        return (
          <View
            key={option.key}
            className={`habit-editor__choice-chip ${isActive ? 'is-active' : ''}`}
            onClick={() => onChange?.(option.key)}
          >
            <Icon iconKey={option.key} color={isActive ? '#fff' : '#1f1c1a'} size={20} className="habit-editor__choice-chip-icon" />
            <Text className="habit-editor__choice-chip-text">{option.label}</Text>
          </View>
        )
      })}
    </View>
  )
}
