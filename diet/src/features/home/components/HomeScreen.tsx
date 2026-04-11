import { View } from '@tarojs/components';
import type { HomeGroup } from '../types';
import { HomeHeader } from './HomeHeader';
import { GroupSection } from './GroupSection';
import { HomeEmptyState } from './HomeEmptyState';
import { FloatingAddButton } from './FloatingAddButton';
import styles from './HomeScreen.module.scss';

interface HomeScreenProps {
  title?: string;
  countLabel?: string;
  groups: HomeGroup[];
  onCreate?: () => void;
  onSettings?: () => void;
  onHabitPress?: (habitId: string) => void;
  onHabitDayPress?: (habitId: string, dayIndex: number) => void;
}

export function HomeScreen({
  title = '✨ 让自律有迹可循',
  countLabel,
  groups,
  onCreate,
  onSettings,
  onHabitPress,
  onHabitDayPress,
}: HomeScreenProps) {
  return (
    <View className={styles.screen} data-testid="home-screen">
      <HomeHeader title={title} countLabel={countLabel} onSettings={onSettings} />

      <View className={styles.body}>
        {groups.length === 0 ? (
          <HomeEmptyState onCreate={onCreate} />
        ) : (
          <View className={styles.sections}>
            {groups.map((group) => (
              <GroupSection
                key={group.id}
                group={group}
                onHabitPress={onHabitPress}
                onHabitDayPress={onHabitDayPress}
              />
            ))}
          </View>
        )}
      </View>

      <FloatingAddButton onClick={onCreate} />
    </View>
  );
}
