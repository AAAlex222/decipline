import { View, Text } from '@tarojs/components';
import { Icon } from '@/shared/ui/icon';
import styles from './HomeEmptyState.module.scss';

interface HomeEmptyStateProps {
  onCreate?: () => void;
}

export function HomeEmptyState({ onCreate }: HomeEmptyStateProps) {
  return (
    <View className={styles.empty} data-testid="home-empty-state">
      <View className={styles.badge}>
        <Icon iconKey="plus" color="#f08a3d" size={20} className={styles.badgeIcon} />
      </View>
      <Text className={styles.title}>无项目</Text>
      <View className={styles.cta} onClick={onCreate} data-testid="home-create-button">
        <Text className={styles.ctaText}>新建</Text>
      </View>
    </View>
  );
}
