import type { MonthGridCell, WeekSlot } from './types'
import { WEEKDAY_LABELS } from './types'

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

export function getTodayString(now = new Date()): string {
  return formatDate(now)
}

export function getLastSevenDates(anchor = new Date()): string[] {
  const result: string[] = []
  for (let index = 6; index >= 0; index -= 1) {
    const current = new Date(anchor)
    current.setDate(anchor.getDate() - index)
    result.push(formatDate(current))
  }
  return result
}

export function getMonthGrid(year: number, monthIndex: number): MonthGridCell[] {
  const firstDay = new Date(year, monthIndex, 1).getDay()
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const cells: MonthGridCell[] = []

  for (let index = 0; index < firstDay; index += 1) {
    cells.push({ kind: 'spacer' })
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({
      kind: 'day',
      dayOfMonth: day,
    })
  }

  return cells
}

export function getMonthLabel(date = new Date()): string {
  return `${date.getFullYear()}年${date.getMonth() + 1}月`
}

export function getWeekdayLabel(dateValue: string): string {
  const date = parseDate(dateValue)
  return WEEKDAY_LABELS[date.getDay()]
}

export function buildWeekSlots(params: {
  dates: string[]
  values: number[]
  targetValue: number
  activeWeekdays?: number[]
  todayValue?: string
}): WeekSlot[] {
  const todayValue = params.todayValue ?? getTodayString()

  return params.dates.map((date, index) => {
    const value = params.values[index] ?? 0
    const weekday = parseDate(date).getDay()
    const activeWeekdays = params.activeWeekdays
    const isSelectable = !activeWeekdays || activeWeekdays.includes(weekday)
    const isToday = date === todayValue

    let state: WeekSlot['state'] = 'idle'
    if (!isSelectable) {
      state = 'off-day'
    } else if (value >= params.targetValue && params.targetValue > 0) {
      state = 'complete'
    } else if (value > 0) {
      state = 'partial'
    }

    return {
      date,
      label: isToday ? '今' : WEEKDAY_LABELS[weekday],
      value,
      state,
      isToday,
      isSelectable,
    }
  })
}

export function buildMonthGridCells(params: {
  year: number
  monthIndex: number
  valuesByDate: Record<string, number>
  targetValue: number
  activeWeekdays?: number[]
  todayValue?: string
}): MonthGridCell[] {
  const cells = getMonthGrid(params.year, params.monthIndex)
  const todayValue = params.todayValue ?? getTodayString()

  return cells.map((cell) => {
    if (cell.kind === 'spacer') {
      return cell
    }

    const dayOfMonth = cell.dayOfMonth ?? 1
    const month = String(params.monthIndex + 1).padStart(2, '0')
    const day = String(dayOfMonth).padStart(2, '0')
    const date = `${params.year}-${month}-${day}`
    const value = params.valuesByDate[date] ?? 0
    const weekday = parseDate(date).getDay()
    const isSelectable = !params.activeWeekdays || params.activeWeekdays.includes(weekday)
    const isToday = date === todayValue

    let state: MonthGridCell['state'] = 'idle'
    if (!isSelectable) {
      state = 'off-day'
    } else if (value >= params.targetValue && params.targetValue > 0) {
      state = 'complete'
    } else if (value > 0) {
      state = 'partial'
    }

    return {
      kind: 'day',
      date,
      dayOfMonth,
      value,
      state,
      isToday,
      isSelectable,
    }
  })
}
