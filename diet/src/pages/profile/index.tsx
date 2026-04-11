import { View, Text, Input, Picker } from '@tarojs/components'
import Taro from '@tarojs/taro'

import { PageShell } from '@/diet/components/PageShell'
import { DIET_ROUTES } from '@/diet/navigation'
import { dietRepository } from '@/diet/repository'
import { useDietState } from '@/diet/useDietState'
import type { Gender, StageTag } from '@/diet/types'
import styles from './index.module.scss'

const GENDER_OPTIONS: Array<{ label: string; value: Gender }> = [
  { label: '女', value: 'female' },
  { label: '男', value: 'male' },
  { label: '其他', value: 'other' },
]

const STAGE_OPTIONS: StageTag[] = ['减脂中', '反弹后重启', '维持期']

function toNumber(value: string): number | undefined {
  if (!value.trim()) {
    return undefined
  }

  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : undefined
}

export default function ProfilePage() {
  const state = useDietState()
  const profile = state.profile

  return (
    <PageShell
      title="我的资料"
      subtitle="先把基础信息填完整，后面数据都会自动围绕它生成。"
      currentNav="profile"
      headerSlot={
        <View
          className={styles.settingsPill}
          onClick={() => {
            void Taro.navigateTo({ url: DIET_ROUTES.settings })
          }}
        >
          <Text className={styles.settingsText}>隐藏配置</Text>
        </View>
      }
    >
      <View className={styles.card}>
        <Text className={styles.sectionTitle}>基础建档</Text>

        <Text className={styles.label}>昵称</Text>
        <Input
          className={styles.input}
          value={profile.nickname}
          placeholder="输入你的昵称"
          onInput={(event) => dietRepository.updateProfile({ nickname: event.detail.value })}
        />

        <Text className={styles.label}>年龄</Text>
        <Input
          className={styles.input}
          type="number"
          value={profile.age?.toString() ?? ''}
          placeholder="28"
          onInput={(event) => dietRepository.updateProfile({ age: toNumber(event.detail.value) })}
        />

        <Text className={styles.label}>身高 cm</Text>
        <Input
          className={styles.input}
          type="number"
          value={profile.height?.toString() ?? ''}
          placeholder="165"
          onInput={(event) => dietRepository.updateProfile({ height: toNumber(event.detail.value) })}
        />

        <Text className={styles.label}>当前体重 kg</Text>
        <Input
          className={styles.input}
          type="digit"
          value={profile.currentWeight?.toString() ?? ''}
          placeholder="63.8"
          onInput={(event) => dietRepository.updateProfile({ currentWeight: toNumber(event.detail.value) })}
        />

        <Text className={styles.label}>目标体重 kg</Text>
        <Input
          className={styles.input}
          type="digit"
          value={profile.targetWeight?.toString() ?? ''}
          placeholder="58"
          onInput={(event) => dietRepository.updateProfile({ targetWeight: toNumber(event.detail.value) })}
        />

        <Text className={styles.label}>性别</Text>
        <Picker
          mode="selector"
          range={GENDER_OPTIONS.map((item) => item.label)}
          value={Math.max(GENDER_OPTIONS.findIndex((item) => item.value === profile.gender), 0)}
          onChange={(event) => dietRepository.updateProfile({ gender: GENDER_OPTIONS[Number(event.detail.value)]?.value })}
        >
          <View className={styles.input}>
            <Text>{GENDER_OPTIONS.find((item) => item.value === profile.gender)?.label ?? '女'}</Text>
          </View>
        </Picker>

        <Text className={styles.label}>当前状态标签</Text>
        <Picker
          mode="selector"
          range={STAGE_OPTIONS}
          value={Math.max(STAGE_OPTIONS.findIndex((item) => item === profile.stageTag), 0)}
          onChange={(event) => dietRepository.updateProfile({ stageTag: STAGE_OPTIONS[Number(event.detail.value)] })}
        >
          <View className={styles.input}>
            <Text>{profile.stageTag}</Text>
          </View>
        </Picker>

        <Text className={styles.label}>减脂目标</Text>
        <Input
          className={styles.input}
          value={profile.goal}
          placeholder="写一句你的目标"
          onInput={(event) => dietRepository.updateProfile({ goal: event.detail.value })}
        />

        <View
          className={styles.primaryButton}
          onClick={() => {
            dietRepository.updateProfile({ onboardingCompleted: true })
            void Taro.showToast({ title: '建档完成', icon: 'success' })
          }}
        >
          <Text className={styles.primaryButtonText}>{profile.onboardingCompleted ? '更新资料' : '完成建档'}</Text>
        </View>
      </View>

      <View className={styles.card}>
        <Text className={styles.sectionTitle}>已购产品</Text>
        {state.products.map((product) => (
          <View key={product.id} className={styles.productCard}>
            <Text className={styles.productName}>{product.name}</Text>
            <Text className={styles.productText}>{product.intro}</Text>
            <Text className={styles.productMeta}>¥{product.price} · 已自动开通当前计划</Text>
          </View>
        ))}
      </View>

      <View className={styles.card}>
        <Text className={styles.sectionTitle}>通知与协议</Text>
        <Text className={styles.productText}>这版先做最小上线，不接真实支付和复杂隐私流程，页面先保留文本说明入口。</Text>
      </View>
    </PageShell>
  )
}
