import { View, Text } from '@tarojs/components';
import { Icon } from '@/shared/ui/icon';
import CompletionFireworks from '@/shared/ui/completion-fireworks';
import type { HomeHabit } from '../types';
import { WeekStrip } from './WeekStrip';
import styles from './HabitRow.module.scss';

interface HabitRowProps {
  habit: HomeHabit;
  onPress?: (habitId: string) => void;
  onDayPress?: (habitId: string, dayIndex: number) => void;
}

export function HabitRow({ habit, onPress, onDayPress }: HabitRowProps) {
  const progress = habit.targetValue > 0 ? Math.min(habit.currentValue / habit.targetValue, 1) : 0;
  const isCompleted = habit.targetValue > 0 && habit.currentValue >= habit.targetValue;

  return (
    <View className={styles.row} data-testid={`habit-row-${habit.id}`} onClick={() => onPress?.(habit.id)}>
      <View className={styles.celebrationAnchor}>
        <CompletionFireworks active={isCompleted} color={habit.color} />
      </View>
      <View className={styles.topLine} data-testid={`habit-row-hit-${habit.id}`}>
        <View className={styles.iconBadge} style={{ backgroundColor: `${habit.color}14` }}>
          <Icon iconKey={habit.icon} color={habit.color} size={18} className={styles.icon} />
        </View>
        <View className={styles.textBlock}>
          <Text className={styles.name}>{habit.name}</Text>
          <Text className={styles.meta}>
            {habit.currentValue}/{habit.targetValue}
            {habit.unitLabel ? ` ${habit.unitLabel}` : ''}
          </Text>
        </View>
        <Text className={styles.cycle}>{habit.cycle === 'day' ? '日' : habit.cycle === 'week' ? '周' : '月'}</Text>
      </View>

      <View className={styles.progressLine} aria-label="progress">
        <View className={styles.progressTrack}>
          <View className={styles.progressFill} style={{ width: `${progress * 100}%`, backgroundColor: habit.color }} />
        </View>
      </View>

      <View className={styles.stripWrap}>
        <WeekStrip
          days={habit.days}
          color={habit.color}
          habitId={habit.id}
          onDayPress={(index) => onDayPress?.(habit.id, index)}
        />
      </View>
    </View>
  );
}
