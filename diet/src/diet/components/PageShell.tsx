import type { ReactNode } from 'react'
import { View, Text } from '@tarojs/components'

import { BottomNav } from './BottomNav'
import styles from './PageShell.module.scss'

interface PageShellProps {
  title: string
  subtitle?: string
  currentNav: 'home' | 'checkin' | 'plan' | 'progress' | 'profile'
  headerSlot?: ReactNode
  children: ReactNode
}

export function PageShell({ title, subtitle, currentNav, headerSlot, children }: PageShellProps) {
  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <View className={styles.headerMain}>
          <Text className={styles.title}>{title}</Text>
          {subtitle ? <Text className={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        {headerSlot ? <View>{headerSlot}</View> : null}
      </View>

      <View className={styles.content}>{children}</View>
      <BottomNav current={currentNav} />
    </View>
  )
}
