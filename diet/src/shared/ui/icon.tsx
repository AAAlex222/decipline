import { Image } from '@tarojs/components'
import type { CSSProperties } from 'react'
import { getIconSrc } from '../icons'

interface IconProps {
  iconKey: string
  color?: string
  size?: number
  className?: string
  style?: CSSProperties
}

export function Icon({ iconKey, color = '#1f1c1a', size = 24, className, style }: IconProps) {
  return (
    <Image
      className={className}
      mode="aspectFit"
      src={getIconSrc(iconKey, color)}
      style={{
        width: `${size}rpx`,
        height: `${size}rpx`,
        display: 'block',
        ...style,
      }}
    />
  )
}
