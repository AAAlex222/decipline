import { Input, Text, View } from '@tarojs/components'
import './quick-adjuster.scss'

interface QuickAdjusterProps {
  value: number
  unitLabel?: string
  onDecrease?: () => void
  onIncrease?: () => void
  onChange?: (value: number) => void
}

export default function QuickAdjuster({
  value,
  unitLabel,
  onDecrease,
  onIncrease,
  onChange,
}: QuickAdjusterProps) {
  return (
    <View className="quick-adjuster">
      <View className="quick-adjuster__pill">
        <View className="quick-adjuster__button" onClick={onDecrease}>
          <Text className="quick-adjuster__button-text">-</Text>
        </View>
        <View className="quick-adjuster__input-wrap">
          <Input
            className="quick-adjuster__input"
            type="number"
            value={String(value)}
            onInput={(event) => {
              const next = Number(event.detail.value || 0)
              onChange?.(Number.isNaN(next) ? 0 : next)
            }}
          />
          {unitLabel ? <Text className="quick-adjuster__unit">{unitLabel}</Text> : null}
        </View>
        <View className="quick-adjuster__button" onClick={onIncrease}>
          <Text className="quick-adjuster__button-text">+</Text>
        </View>
      </View>
    </View>
  )
}
