import { Text, View } from '@tarojs/components'
import { hexToRgba } from '@/shared/color'
import { WEEKDAY_LABELS } from './types'
import './month-grid.scss'
import type { MonthGridCell } from './types'

interface MonthGridProps {
  monthLabel: string
  cells: MonthGridCell[]
  accentHex?: string
  onPrevMonth?: () => void
  onNextMonth?: () => void
  onCellPress?: (date: string) => void
}

export default function MonthGrid({
  monthLabel,
  cells,
  accentHex = '#F98B39',
  onPrevMonth,
  onNextMonth,
  onCellPress,
}: MonthGridProps) {
  return (
    <View className="month-grid">
      <View className="month-grid__header">
        <View className="month-grid__nav" onClick={onPrevMonth}>
          <Text className="month-grid__nav-text">‹</Text>
        </View>
        <Text className="month-grid__label">{monthLabel}</Text>
        <View className="month-grid__nav" onClick={onNextMonth}>
          <Text className="month-grid__nav-text">›</Text>
        </View>
      </View>

      <View className="month-grid__weekdays">
        {WEEKDAY_LABELS.map((label) => (
          <Text key={label} className="month-grid__weekday">
            {label}
          </Text>
        ))}
      </View>

      <View className="month-grid__body">
        {cells.map((cell, index) => {
          if (cell.kind === 'spacer') {
            return <View key={`spacer-${index}`} className="month-grid__spacer" />
          }

          const isComplete = cell.state === 'complete'
          const isPartial = cell.state === 'partial'
          const isOffDay = cell.state === 'off-day'
          const hasValue = typeof cell.value === 'number' && cell.value > 0

          return (
            <View
              key={cell.date ?? `${index}`}
              className={`month-grid__cell ${cell.isSelectable ? 'is-selectable' : ''} ${cell.isToday ? 'is-today' : ''} ${isOffDay ? 'is-offday' : ''}`}
              style={{
                ...(cell.state === 'complete'
                  ? {
                      backgroundColor: hexToRgba(accentHex, 0.9),
                      borderColor: hexToRgba(accentHex, 0.24),
                    }
                  : cell.state === 'partial'
                    ? {
                        backgroundColor: hexToRgba(accentHex, 0.18),
                        borderColor: hexToRgba(accentHex, 0.18),
                      }
                    : {}),
                ...(cell.isToday
                  ? {
                      boxShadow: `0 0 0 2px ${hexToRgba(accentHex, 0.38)} inset, 0 12px 24px ${hexToRgba(accentHex, 0.12)}`,
                    }
                  : {}),
              }}
              onClick={() => cell.date && onCellPress?.(cell.date)}
            >
              <Text className={`month-grid__day ${isComplete ? 'is-complete' : ''}`}>{cell.dayOfMonth}</Text>
              {hasValue ? (
                <Text className={`month-grid__value ${isComplete ? 'is-complete' : ''} ${isPartial ? 'is-partial' : ''}`}>
                  {cell.value}
                </Text>
              ) : null}
            </View>
          )
        })}
      </View>
    </View>
  )
}
