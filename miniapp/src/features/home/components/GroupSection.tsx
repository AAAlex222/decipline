import { View, Text } from '@tarojs/components';
import type { HomeGroup } from '../types';
import { HabitRow } from './HabitRow';
import styles from './GroupSection.module.scss';

interface GroupSectionProps {
  group: HomeGroup;
  onHabitPress?: (habitId: string) => void;
  onHabitDayPress?: (habitId: string, dayIndex: number) => void;
}

export function GroupSection({ group, onHabitPress, onHabitDayPress }: GroupSectionProps) {
  return (
    <View className={styles.section} data-testid={`group-section-${group.id}`}>
      <View className={styles.header}>
        <Text className={styles.title}>{group.name}</Text>
        <Text className={styles.count}>{group.habits.length}</Text>
      </View>

      <View className={styles.list}>
        {group.habits.map((habit) => (
          <HabitRow
            key={habit.id}
            habit={habit}
            onPress={onHabitPress}
            onDayPress={onHabitDayPress}
          />
        ))}
      </View>
    </View>
  );
}
