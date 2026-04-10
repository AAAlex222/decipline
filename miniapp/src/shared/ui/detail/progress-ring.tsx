import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, Text, View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { hexToRgba } from '@/shared/color'
import './progress-ring.scss'

interface ProgressRingProps {
  percent: number
  rawPercent?: number
  size?: number
  strokeWidth?: number
  color: string
  trailColor?: string
  label?: string
  labelUnit?: string
  sublabel?: string
  sublabelValue?: string
  sublabelUnit?: string
  badgeLabel?: string
  align?: 'center' | 'left'
  emphasis?: 'default' | 'hero'
}

export default function ProgressRing({
  percent,
  rawPercent = percent,
  size = 160,
  strokeWidth = 12,
  color,
  trailColor = '#ECE8E2',
  label,
  labelUnit,
  sublabel,
  sublabelValue,
  sublabelUnit,
  badgeLabel,
  align = 'center',
  emphasis = 'default',
}: ProgressRingProps) {
  const canvasId = useRef(`progress-ring-${Math.random().toString(36).slice(2)}`).current
  const clamped = Math.max(0, Math.min(percent, 100))
  const overflow = Math.max(0, rawPercent - 100)
  const canvasSize = useMemo(() => `${size}px`, [size])
  const animationFrameRef = useRef<number | null>(null)
  const pulseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const displayPercentRef = useRef(clamped)
  const previousRawPercentRef = useRef(rawPercent)
  const mountedRef = useRef(false)
  const [displayPercent, setDisplayPercent] = useState(clamped)
  const [pulseKey, setPulseKey] = useState(0)
  const [showPulse, setShowPulse] = useState(false)

  const updateDisplayPercent = (value: number) => {
    const next = Math.max(0, Math.min(value, 100))
    displayPercentRef.current = next
    setDisplayPercent(next)
  }

  useEffect(() => {
    const ctx = Taro.createCanvasContext(canvasId)
    const center = size / 2
    const radius = center - strokeWidth / 2
    const start = -Math.PI / 2
    const safePercent = Math.max(0, Math.min(displayPercent, 100))
    const end = start + (Math.PI * 2 * safePercent) / 100

    ctx.clearRect(0, 0, size, size)
    ctx.setLineCap('round')

    ctx.setLineWidth(strokeWidth)

    ctx.beginPath()
    ctx.setStrokeStyle(trailColor)
    ctx.arc(center, center, radius, 0, Math.PI * 2)
    ctx.stroke()

    if (safePercent > 0) {
      ctx.beginPath()
      ctx.setStrokeStyle(hexToRgba(color, 0.14))
      ctx.setLineWidth(strokeWidth + 4)
      ctx.arc(center, center, radius, start, end)
      ctx.stroke()

      ctx.beginPath()
      ctx.setStrokeStyle(color)
      ctx.arc(center, center, radius, start, end)
      ctx.stroke()
    }

    ctx.draw()
  }, [canvasId, color, displayPercent, size, strokeWidth, trailColor])

  useEffect(() => {
    const previousRawPercent = previousRawPercentRef.current
    previousRawPercentRef.current = rawPercent

    if (!mountedRef.current) {
      mountedRef.current = true
      updateDisplayPercent(clamped)
      return () => {
        if (animationFrameRef.current != null) {
          cancelFrame(animationFrameRef.current)
          animationFrameRef.current = null
        }

        if (pulseTimerRef.current != null) {
          clearTimeout(pulseTimerRef.current)
          pulseTimerRef.current = null
        }
      }
    }

    if (animationFrameRef.current != null) {
      cancelFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }

    const from = displayPercentRef.current
    const to = clamped
    const isCompletionTransition = rawPercent >= 100 && previousRawPercent < 100
    const duration = isCompletionTransition ? 780 : Math.max(240, Math.min(520, 180 + Math.abs(to - from) * 4))
    const easing = isCompletionTransition ? easeOutCubic : easeOutQuint
    const startTime = now()

    const step = (time: number) => {
      const progress = Math.min(1, (time - startTime) / duration)
      const eased = easing(progress)
      const next = from + (to - from) * eased
      updateDisplayPercent(next)

      if (progress < 1) {
        animationFrameRef.current = requestFrame(step)
        return
      }

      animationFrameRef.current = null
      updateDisplayPercent(to)

      if (isCompletionTransition) {
        setShowPulse(false)
        setPulseKey((value) => value + 1)
        setShowPulse(true)

        if (pulseTimerRef.current != null) {
          clearTimeout(pulseTimerRef.current)
        }

        pulseTimerRef.current = setTimeout(() => {
          setShowPulse(false)
          pulseTimerRef.current = null
        }, 920)
      }
    }

    animationFrameRef.current = requestFrame(step)

    return () => {
      if (animationFrameRef.current != null) {
        cancelFrame(animationFrameRef.current)
        animationFrameRef.current = null
      }
    }
  }, [clamped, rawPercent])

  return (
    <View
      className={`progress-ring ${align === 'left' ? 'is-left' : ''} ${emphasis === 'hero' ? 'is-hero' : ''}`}
      style={{ width: canvasSize, height: canvasSize }}
    >
      {showPulse ? (
        <View
          key={pulseKey}
          className="progress-ring__pulse is-visible"
          style={{
            borderColor: hexToRgba(color, 0.24),
            boxShadow: `0 0 0 16px ${hexToRgba(color, 0.08)}`,
          }}
        />
      ) : null}
      <Canvas
        canvasId={canvasId}
        className="progress-ring__canvas"
        style={{ width: canvasSize, height: canvasSize }}
      />
      <View className="progress-ring__content">
        <View className="progress-ring__metric">
          {label ? (
            labelUnit ? (
              <View className="progress-ring__label-row">
                <Text className="progress-ring__label" style={{ color }}>
                  {label}
                </Text>
                <Text className="progress-ring__label-unit">{labelUnit}</Text>
              </View>
            ) : (
              <Text className="progress-ring__label" style={{ color }}>
                {label}
              </Text>
            )
          ) : null}
          {sublabelValue || sublabel ? (
            sublabelValue ? (
              <View className="progress-ring__sublabel">
                <Text className="progress-ring__sublabel-value">{sublabelValue}</Text>
                {sublabelUnit ? <Text className="progress-ring__sublabel-unit">{sublabelUnit}</Text> : null}
              </View>
            ) : (
              <Text className="progress-ring__sublabel-text">{sublabel}</Text>
            )
          ) : null}
        </View>
        {badgeLabel && overflow > 0 ? (
          <View className="progress-ring__badge">
            <Text className="progress-ring__badge-text">{badgeLabel}</Text>
          </View>
        ) : null}
      </View>
    </View>
  )
}

function requestFrame(callback: (time: number) => void): number {
  const raf = globalThis.requestAnimationFrame

  if (typeof raf === 'function') {
    return raf(callback)
  }

  return setTimeout(() => callback(now()), 16) as unknown as number
}

function cancelFrame(frameId: number) {
  const caf = globalThis.cancelAnimationFrame

  if (typeof caf === 'function') {
    caf(frameId)
    return
  }

  clearTimeout(frameId as unknown as ReturnType<typeof setTimeout>)
}

function now(): number {
  if (typeof globalThis.performance?.now === 'function') {
    return globalThis.performance.now()
  }

  return Date.now()
}

function easeOutCubic(value: number): number {
  return 1 - Math.pow(1 - value, 3)
}

function easeOutQuint(value: number): number {
  return 1 - Math.pow(1 - value, 5)
}
