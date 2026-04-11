import type { TargetCycle } from './types'

export function formatDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function today(referenceDate = new Date()): string {
  return formatDate(referenceDate)
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

export function addMonths(date: Date, months: number): Date {
  const next = new Date(date)
  next.setMonth(next.getMonth() + months)
  return next
}

export function startOfWeek(date: Date): Date {
  const start = new Date(date)
  const offset = (start.getDay() + 6) % 7
  start.setDate(start.getDate() - offset)
  start.setHours(0, 0, 0, 0)
  return start
}

export function endOfWeek(date: Date): Date {
  const end = startOfWeek(date)
  end.setDate(end.getDate() + 6)
  end.setHours(23, 59, 59, 999)
  return end
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function endOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0)
}

export function getCycleRange(cycle: TargetCycle, referenceDate = new Date()): { start: string; end: string } {
  if (cycle === 'day') {
    const value = formatDate(referenceDate)
    return { start: value, end: value }
  }

  if (cycle === 'week') {
    return {
      start: formatDate(startOfWeek(referenceDate)),
      end: formatDate(endOfWeek(referenceDate)),
    }
  }

  return {
    start: formatDate(startOfMonth(referenceDate)),
    end: formatDate(endOfMonth(referenceDate)),
  }
}

export function getMonthDays(year: number, month: number): string[] {
  const daysInMonth = new Date(year, month, 0).getDate()
  const days: string[] = []

  for (let day = 1; day <= daysInMonth; day += 1) {
    days.push(`${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`)
  }

  return days
}

export function getLastNDays(count: number, referenceDate = new Date()): string[] {
  const days: string[] = []

  for (let offset = count - 1; offset >= 0; offset -= 1) {
    days.push(formatDate(addDays(referenceDate, -offset)))
  }

  return days
}

export function canEditDate(date: string, maxAgeDays = 30, referenceDate = new Date()): boolean {
  const diffMs = parseDate(today(referenceDate)).getTime() - parseDate(date).getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  return diffDays >= 0 && diffDays <= maxAgeDays
}

export function cycleLabel(cycle: TargetCycle): string {
  if (cycle === 'day') return '天'
  if (cycle === 'week') return '周'
  return '月'
}

export function cycleLabelFull(cycle: TargetCycle): string {
  if (cycle === 'day') return '今日'
  if (cycle === 'week') return '本周'
  return '本月'
}

