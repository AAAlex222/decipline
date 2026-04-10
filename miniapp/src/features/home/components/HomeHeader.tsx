import { View, Text } from '@tarojs/components';
import { Icon } from '@/shared/ui/icon';
import styles from './HomeHeader.module.scss';

interface HomeHeaderProps {
  title: string;
  countLabel?: string;
  onSettings?: () => void;
}

export function HomeHeader({ title, countLabel, onSettings }: HomeHeaderProps) {
  return (
    <View className={styles.header}>
      <Text className={styles.title}>{title}</Text>
      <View className={styles.actions}>
        {countLabel ? <Text className={styles.count}>{countLabel}</Text> : null}
        <View className={styles.iconButton} onClick={onSettings} data-testid="home-settings-button">
          <Icon iconKey="settings-2" size={18} className={styles.icon} />
        </View>
      </View>
    </View>
  );
}
