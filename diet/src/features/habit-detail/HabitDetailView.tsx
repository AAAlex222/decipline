import { Text, View } from '@tarojs/components'
import type { HabitDetailModel } from '../../shared/ui/detail'
import { MonthGrid, ProgressRing, QuickAdjuster, StatCard } from '../../shared/ui/detail'
import { Icon } from '@/shared/ui/icon'
import { hexToRgba } from '@/shared/color'
import './HabitDetailView.scss'

interface HabitDetailViewProps {
  model: HabitDetailModel
  onBack?: () => void
  onEdit?: () => void
  onDelete?: () => void
  onQuickDecrease?: () => void
  onQuickIncrease?: () => void
  onQuickChange?: (value: number) => void
  onCellPress?: (date: string) => void
  onPrevMonth?: () => void
  onNextMonth?: () => void
  onReminderPress?: () => void
}

function ActionButton({
  iconKey,
  onClick,
  tone = 'neutral',
  testId,
}: {
  iconKey: string
  onClick?: () => void
  tone?: 'neutral' | 'danger'
  testId?: string
}) {
  return (
    <View className={`habit-detail__action habit-detail__action--${tone}`} onClick={onClick} data-testid={testId}>
      <Icon iconKey={iconKey} color={tone === 'danger' ? '#B45309' : '#1f1c1a'} size={36} className="habit-detail__action-icon" />
    </View>
  )
}

export default function HabitDetailView({
  model,
  onBack,
  onEdit,
  onDelete,
  onQuickDecrease,
  onQuickIncrease,
  onQuickChange,
  onCellPress,
  onPrevMonth,
  onNextMonth,
  onReminderPress,
}: HabitDetailViewProps) {
  const activeWeekday = model.targetCycle === 'day' ? '日目标' : model.targetCycle === 'week' ? '周目标' : '月目标'

  return (
    <View className="habit-detail">
      <View className="habit-detail__topbar">
        <View className="habit-detail__topbar-left">
          <ActionButton iconKey="chevron-left" onClick={onBack} testId="habit-detail-back" />
          <ActionButton iconKey="pencil" onClick={onEdit} testId="habit-detail-edit" />
          <ActionButton iconKey="trash" onClick={onDelete} tone="danger" testId="habit-detail-delete" />
        </View>
      </View>

      <View className="habit-detail__hero" style={{ background: model.accent.softHex }}>
        <View className="habit-detail__hero-head">
          <View className="habit-detail__icon" style={{ background: '#fff' }}>
            <Icon iconKey={model.iconKey} color={model.accent.deepHex} size={30} className="habit-detail__icon-image" />
          </View>
          <View className="habit-detail__hero-meta">
            <Text className="habit-detail__name">{model.name}</Text>
          </View>
        </View>

        <View className="habit-detail__ring-wrap">
          <ProgressRing
            percent={model.progressPercent}
            rawPercent={model.progressRawPercent}
            size={260}
            strokeWidth={18}
            color={model.accent.hex}
            label={String(model.cycleValue)}
            labelUnit={model.unitLabel}
            sublabelValue={String(model.targetValue)}
            sublabelUnit={model.unitLabel}
            badgeLabel="超额"
            align="left"
            emphasis="hero"
          />
        </View>

        <Text className="habit-detail__status" style={{ color: model.accent.deepHex }}>
          {model.statusLabel}
        </Text>
        <Text className="habit-detail__cycle">{`${activeWeekday} · ${model.groupName} · ${model.monthLabel}`}</Text>
      </View>

      <View className="habit-detail__summary-grid">
        {model.summaryCards.map((item) => (
          <StatCard key={item.label} label={item.label} value={item.value} />
        ))}
      </View>

      <View className="habit-detail__adjust-card">
        <View className="habit-detail__section-head">
          <Text className="habit-detail__section-title">今日调整</Text>
          <Text className="habit-detail__section-tip">{`每次 +${model.stepValue} ${model.unitLabel}`}</Text>
        </View>
        <QuickAdjuster
          value={model.todayValue}
          unitLabel={model.unitLabel}
          onDecrease={onQuickDecrease}
          onIncrease={onQuickIncrease}
          onChange={onQuickChange}
        />
        <View className="habit-detail__mini-rail">
          {model.weekSlots.map((slot) => (
            <View
              key={slot.date}
              className={`habit-detail__mini-slot habit-detail__mini-slot--${slot.state}${slot.isToday ? ' is-today' : ''}`}
              style={
                {
                  ...(slot.state === 'complete'
                    ? { background: hexToRgba(model.accent.hex, 0.9), borderColor: hexToRgba(model.accent.hex, 0.24) }
                    : slot.state === 'partial'
                      ? { background: hexToRgba(model.accent.hex, 0.18), borderColor: hexToRgba(model.accent.hex, 0.18) }
                      : {}),
                  ...(slot.isToday
                    ? {
                        boxShadow: `0 0 0 2px ${hexToRgba(model.accent.hex, 0.34)} inset, 0 12px 24px ${hexToRgba(model.accent.hex, 0.12)}`,
                      }
                    : {}),
                }
              }
              onClick={() => onCellPress?.(slot.date)}
            >
              <Text
                className="habit-detail__mini-label"
                style={slot.state === 'complete' ? { color: '#fff' } : slot.state === 'partial' ? { color: model.accent.deepHex } : undefined}
              >
                {slot.label}
              </Text>
              <Text
                className="habit-detail__mini-value"
                style={slot.state === 'complete' ? { color: '#fff' } : slot.state === 'partial' ? { color: model.accent.deepHex } : undefined}
              >
                {slot.value > 0 ? String(slot.value) : '·'}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <MonthGrid
        monthLabel={model.monthLabel}
        cells={model.monthCells}
        accentHex={model.accent.hex}
        onPrevMonth={onPrevMonth}
        onNextMonth={onNextMonth}
        onCellPress={onCellPress}
      />

      <View className="habit-detail__footer-card" onClick={onReminderPress}>
        <Text className="habit-detail__footer-title">提醒</Text>
      </View>
    </View>
  )
}
