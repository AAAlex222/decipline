import { Button } from '@tarojs/components';
import { Icon } from '@/shared/ui/icon';
import styles from './FloatingAddButton.module.scss';

interface FloatingAddButtonProps {
  onClick?: () => void;
}

export function FloatingAddButton({ onClick }: FloatingAddButtonProps) {
  return (
    <Button className={styles.button} onClick={onClick} data-testid="home-fab" hoverClass="none">
      <Icon iconKey="plus" color="#f08a3d" size={22} className={styles.icon} />
    </Button>
  );
}
