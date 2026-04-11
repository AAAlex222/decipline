import { addDays, today } from './date'
import type { DietAppState, PlanDay } from './types'

const planDays: PlanDay[] = Array.from({ length: 14 }, (_, index) => ({
  dayIndex: index + 1,
  title: `第 ${index + 1} 天执行重点`,
  dailyTask: index % 2 === 0 ? '三餐按模板执行，晚饭后散步 20 分钟。' : '优先保证蛋白质，训练完成后做 10 分钟拉伸。',
  dietAdvice: index % 2 === 0 ? '早餐补蛋白，午餐正常吃，晚餐主食减半。' : '外卖优先双拼蛋白 + 蔬菜，少喝含糖饮料。',
  trainingAdvice: index % 2 === 0 ? '完成一组居家快走或基础力量训练。' : '今天以轻活动为主，保证步数。',
  reminderText: '执行不要追求完美，先把今天做完。',
  fixText: '如果中午吃多了，晚餐减主食，不需要完全不吃。',
  faqText: '体重短期波动正常，先看 7 天趋势。',
}))

const todayValue = today()

export function createSeedState(): DietAppState {
  return {
    profile: {
      nickname: '减脂体验用户',
      age: 28,
      gender: 'female',
      height: 165,
      currentWeight: 63.8,
      targetWeight: 58,
      stageTag: '减脂中',
      goal: '稳定减脂，不靠极端节食。',
      onboardingCompleted: false,
    },
    checkins: [
      {
        id: 'checkin-1',
        date: addDays(todayValue, -3),
        weight: 64.4,
        dietScore: 'medium',
        trainingScore: 'low',
        steps: 6200,
        sleepHours: 6.5,
        waterIntake: 1600,
        bingeFlag: false,
        note: '晚餐控制一般，但没有失控。',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'checkin-2',
        date: addDays(todayValue, -2),
        weight: 64.1,
        dietScore: 'high',
        trainingScore: 'medium',
        steps: 8500,
        sleepHours: 7.2,
        waterIntake: 1900,
        bingeFlag: false,
        note: '整体节奏不错，饥饿感可接受。',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'checkin-3',
        date: addDays(todayValue, -1),
        weight: 63.9,
        dietScore: 'high',
        trainingScore: 'high',
        steps: 9800,
        sleepHours: 7.8,
        waterIntake: 2100,
        bingeFlag: false,
        note: '今天执行最稳，状态很好。',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ],
    plans: [
      {
        id: 'plan-14-reset',
        name: '14天回正计划',
        type: '回正计划',
        durationDays: 14,
        intro: '适合反弹后重启，重点恢复饮食秩序和日常活动。',
        targetUser: '反弹后想快速找回节奏的用户',
        price: 99,
        status: 'active',
        days: planDays,
      },
    ],
    activePlanId: 'plan-14-reset',
    planStartedAt: addDays(todayValue, -2),
    templates: [
      {
        id: 'template-canteen',
        type: '食堂模板',
        name: '食堂一餐怎么点',
        content: '半份米饭 + 双份蔬菜 + 一份高蛋白主菜，少汁少油。',
      },
      {
        id: 'template-takeout',
        type: '外卖模板',
        name: '外卖稳妥组合',
        content: '优先选轻食碗、盖浇饭双拼蛋白、不要额外甜饮。',
      },
      {
        id: 'template-repair',
        type: '补救模板',
        name: '暴食后修复',
        content: '下一餐正常吃，增加饮水和步行，不连续补偿性节食。',
      },
    ],
    products: [
      {
        id: 'product-14',
        name: '14天回正计划',
        productType: '执行计划',
        price: 99,
        intro: '帮你快速回到稳定减脂状态。',
        detail: '包含每日执行建议、饮食模板、训练提醒和阶段进度追踪。',
        bindPlanId: 'plan-14-reset',
        status: 'active',
      },
    ],
    settings: {
      allowRetroDays: 3,
      homeTip: '先把今天做完，不要被一顿饭打乱。',
      upgradeTitle: '准备进入下一阶段？',
      upgradeSubtitle: '完成当前 14 天后，可升级到 21 天重启营。',
    },
  }
}
