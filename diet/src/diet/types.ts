export type ScoreLevel = 'low' | 'medium' | 'high'
export type StageTag = '减脂中' | '反弹后重启' | '维持期'
export type Gender = 'male' | 'female' | 'other'

export interface UserProfile {
  nickname: string
  avatarUrl?: string
  age?: number
  gender?: Gender
  height?: number
  currentWeight?: number
  targetWeight?: number
  stageTag: StageTag
  goal: string
  onboardingCompleted: boolean
}

export interface DailyCheckin {
  id: string
  date: string
  weight?: number
  dietScore: ScoreLevel
  trainingScore: ScoreLevel
  steps?: number
  sleepHours?: number
  waterIntake?: number
  bingeFlag: boolean
  note: string
  photoUrl?: string
  createdAt: string
  updatedAt: string
}

export interface PlanDay {
  dayIndex: number
  title: string
  dailyTask: string
  dietAdvice: string
  trainingAdvice: string
  reminderText: string
  fixText: string
  faqText: string
}

export interface Plan {
  id: string
  name: string
  type: string
  durationDays: number
  intro: string
  targetUser: string
  price: number
  status: 'active' | 'draft'
  days: PlanDay[]
}

export interface ContentTemplate {
  id: string
  type: string
  name: string
  content: string
}

export interface Product {
  id: string
  name: string
  productType: string
  price: number
  intro: string
  detail: string
  bindPlanId: string
  status: 'active' | 'draft'
}

export interface AppContentSettings {
  allowRetroDays: number
  homeTip: string
  upgradeTitle: string
  upgradeSubtitle: string
}

export interface DietAppState {
  profile: UserProfile
  checkins: DailyCheckin[]
  plans: Plan[]
  activePlanId: string
  planStartedAt: string
  templates: ContentTemplate[]
  products: Product[]
  settings: AppContentSettings
}

export interface TrendPoint {
  date: string
  weight?: number
}

export interface CheckinDraft {
  date: string
  weight?: number
  dietScore: ScoreLevel
  trainingScore: ScoreLevel
  steps?: number
  sleepHours?: number
  waterIntake?: number
  bingeFlag: boolean
  note: string
  photoUrl?: string
}
