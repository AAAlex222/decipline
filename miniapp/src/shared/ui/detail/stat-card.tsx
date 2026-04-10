import { Text, View } from '@tarojs/components'
import './stat-card.scss'

interface StatCardProps {
  label: string
  value: string
}

export default function StatCard({ label, value }: StatCardProps) {
  return (
    <View className="detail-stat-card">
      <Text className="detail-stat-card__value">{value}</Text>
      <Text className="detail-stat-card__label">{label}</Text>
    </View>
  )
}
