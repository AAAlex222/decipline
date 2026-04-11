import { View, Text, Input, Textarea } from '@tarojs/components'
import Taro from '@tarojs/taro'

import { PageShell } from '@/diet/components/PageShell'
import { dietRepository } from '@/diet/repository'
import { useDietState } from '@/diet/useDietState'
import styles from './index.module.scss'

function toNumber(value: string): number | undefined {
  if (!value.trim()) {
    return undefined
  }

  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : undefined
}

export default function SettingsPage() {
  const state = useDietState()
  const activePlan = dietRepository.getCurrentPlan()
  const currentDay = dietRepository.getCurrentDayIndex()
  const planDay = dietRepository.getCurrentPlanDay()

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.title}>本地配置页</Text>
        <Text className={styles.subtitle}>这页替代首版后台，改完会立刻反映到前台页面。</Text>
      </View>

      <View className={styles.card}>
        <Text className={styles.sectionTitle}>基础内容</Text>

        <Text className={styles.label}>允许补卡天数</Text>
        <Input
          className={styles.input}
          type="number"
          value={state.settings.allowRetroDays.toString()}
          onInput={(event) => dietRepository.updateSettings({ allowRetroDays: toNumber(event.detail.value) ?? 3 })}
        />

        <Text className={styles.label}>首页提示文案</Text>
        <Textarea
          className={styles.textarea}
          value={state.settings.homeTip}
          onInput={(event) => dietRepository.updateSettings({ homeTip: event.detail.value })}
        />

        <Text className={styles.label}>升级标题</Text>
        <Input
          className={styles.input}
          value={state.settings.upgradeTitle}
          onInput={(event) => dietRepository.updateSettings({ upgradeTitle: event.detail.value })}
        />

        <Text className={styles.label}>升级说明</Text>
        <Textarea
          className={styles.textarea}
          value={state.settings.upgradeSubtitle}
          onInput={(event) => dietRepository.updateSettings({ upgradeSubtitle: event.detail.value })}
        />
      </View>

      {activePlan ? (
        <View className={styles.card}>
          <Text className={styles.sectionTitle}>当前计划配置</Text>

          <Text className={styles.label}>计划名称</Text>
          <Input
            className={styles.input}
            value={activePlan.name}
            onInput={(event) => dietRepository.updatePlan({ id: activePlan.id, name: event.detail.value })}
          />

          <Text className={styles.label}>计划简介</Text>
          <Textarea
            className={styles.textarea}
            value={activePlan.intro}
            onInput={(event) => dietRepository.updatePlan({ id: activePlan.id, intro: event.detail.value })}
          />

          <Text className={styles.sectionTitle}>第 {currentDay} 天内容</Text>

          <Text className={styles.label}>今日任务</Text>
          <Textarea
            className={styles.textarea}
            value={planDay?.dailyTask ?? ''}
            onInput={(event) => dietRepository.updatePlanDay(activePlan.id, currentDay, { dailyTask: event.detail.value })}
          />

          <Text className={styles.label}>饮食建议</Text>
          <Textarea
            className={styles.textarea}
            value={planDay?.dietAdvice ?? ''}
            onInput={(event) => dietRepository.updatePlanDay(activePlan.id, currentDay, { dietAdvice: event.detail.value })}
          />

          <Text className={styles.label}>训练建议</Text>
          <Textarea
            className={styles.textarea}
            value={planDay?.trainingAdvice ?? ''}
            onInput={(event) => dietRepository.updatePlanDay(activePlan.id, currentDay, { trainingAdvice: event.detail.value })}
          />
        </View>
      ) : null}

      <View className={styles.card}>
        <Text className={styles.sectionTitle}>模板配置</Text>
        {state.templates.map((template) => (
          <View key={template.id} className={styles.templateCard}>
            <Text className={styles.templateName}>{template.name}</Text>
            <Textarea
              className={styles.textarea}
              value={template.content}
              onInput={(event) => dietRepository.updateTemplate(template.id, { content: event.detail.value })}
            />
          </View>
        ))}
      </View>

      <View
        className={styles.footerButton}
        onClick={() => {
          dietRepository.reset()
          void Taro.showToast({ title: '已恢复默认示例数据', icon: 'success' })
        }}
      >
        <Text className={styles.footerButtonText}>恢复默认示例数据</Text>
      </View>
    </View>
  )
}
