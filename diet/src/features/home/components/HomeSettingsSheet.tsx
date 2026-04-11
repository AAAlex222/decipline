import { Button, Text, View } from '@tarojs/components'
import styles from './HomeSettingsSheet.module.scss'

interface HomeSettingsSheetProps {
  open: boolean
  isLoggedIn?: boolean
  userLabel?: string
  onClose?: () => void
  onTestCelebration?: () => void
  onWechatLogin?: () => void
  onWechatLogout?: () => void
}

export function HomeSettingsSheet({
  open,
  isLoggedIn = false,
  userLabel,
  onClose,
  onTestCelebration,
  onWechatLogin,
  onWechatLogout,
}: HomeSettingsSheetProps) {
  if (!open) {
    return null
  }

  return (
    <View className={styles.mask} onClick={onClose} data-testid="home-settings-sheet">
      <View className={styles.panel} onClick={(event) => event.stopPropagation()}>
        <View className={styles.header}>
          <Text className={styles.title}>设置</Text>
          <View className={styles.close} onClick={onClose} data-testid="home-settings-close">
            <Text className={styles.closeText}>关闭</Text>
          </View>
        </View>

        <View className={styles.accountCard}>
          <Text className={styles.accountEyebrow}>微信登录</Text>
          <Text className={styles.accountTitle}>{isLoggedIn ? userLabel ?? '已登录' : '未登录'}</Text>
          <Text className={styles.accountHint}>
            {isLoggedIn ? '已建立微信登录态，可直接同步你的打卡数据' : '使用微信快速登录，不强制手机号'}
          </Text>
        </View>

        {isLoggedIn ? (
          <Button className={`${styles.action} ${styles.primaryAction}`} onClick={onWechatLogout}>
            <Text className={`${styles.actionText} ${styles.primaryActionText}`}>退出登录</Text>
          </Button>
        ) : (
          <Button className={`${styles.action} ${styles.primaryAction}`} onClick={onWechatLogin}>
            <Text className={`${styles.actionText} ${styles.primaryActionText}`}>微信一键登录</Text>
          </Button>
        )}

        <View className={styles.action} onClick={onTestCelebration} data-testid="home-test-ring-button">
          <Text className={styles.actionText}>测试圆环</Text>
        </View>
      </View>
    </View>
  )
}
