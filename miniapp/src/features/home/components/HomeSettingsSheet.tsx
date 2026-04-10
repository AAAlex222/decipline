import { Button, Text, View } from '@tarojs/components'
import styles from './HomeSettingsSheet.module.scss'

interface HomeSettingsSheetProps {
  open: boolean
  isLoggedIn?: boolean
  userLabel?: string
  phoneLabel?: string
  onClose?: () => void
  onTestCelebration?: () => void
  onWechatLogin?: () => void
  onWechatLogout?: () => void
  onWechatPhoneNumber?: (event: any) => void
}

export function HomeSettingsSheet({
  open,
  isLoggedIn = false,
  userLabel,
  phoneLabel,
  onClose,
  onTestCelebration,
  onWechatLogin,
  onWechatLogout,
  onWechatPhoneNumber,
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
            {isLoggedIn ? phoneLabel ?? '已建立小程序登录态' : '先拿 code，再交给你自己的服务端换取登录态'}
          </Text>
        </View>

        {isLoggedIn ? (
          <>
            <Button className={`${styles.action} ${styles.primaryAction}`} onClick={onWechatLogout}>
              <Text className={`${styles.actionText} ${styles.primaryActionText}`}>退出登录</Text>
            </Button>
            <Button className={styles.action} openType="getPhoneNumber" onGetPhoneNumber={onWechatPhoneNumber}>
              <Text className={styles.actionText}>绑定手机号</Text>
            </Button>
          </>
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
