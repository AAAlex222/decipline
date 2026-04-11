import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'

import { DIET_ROUTES } from '../navigation'
import styles from './BottomNav.module.scss'

type NavKey = 'home' | 'checkin' | 'plan' | 'progress' | 'profile'

interface BottomNavProps {
  current: NavKey
}

const NAV_ITEMS: Array<{ key: NavKey; label: string; route: string }> = [
  { key: 'home', label: '首页', route: DIET_ROUTES.home },
  { key: 'checkin', label: '打卡', route: DIET_ROUTES.checkin },
  { key: 'plan', label: '计划', route: DIET_ROUTES.plan },
  { key: 'progress', label: '进度', route: DIET_ROUTES.progress },
  { key: 'profile', label: '我的', route: DIET_ROUTES.profile },
]

export function BottomNav({ current }: BottomNavProps) {
  return (
    <View className={styles.wrap}>
      <View className={styles.nav}>
        {NAV_ITEMS.map((item) => (
          <View
            key={item.key}
            className={`${styles.item} ${current === item.key ? styles.itemActive : ''}`}
            onClick={() => {
              if (item.key === current) return
              void Taro.redirectTo({ url: item.route })
            }}
          >
            <View className={styles.dot} />
            <Text className={styles.label}>{item.label}</Text>
          </View>
        ))}
      </View>
    </View>
  )
}
