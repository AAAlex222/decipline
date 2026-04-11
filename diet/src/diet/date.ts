const ONE_DAY = 24 * 60 * 60 * 1000

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

export function formatDate(input: Date): string {
  return `${input.getFullYear()}-${pad(input.getMonth() + 1)}-${pad(input.getDate())}`
}

export function today(): string {
  return formatDate(new Date())
}

export function addDays(dateValue: string, offset: number): string {
  const date = new Date(`${dateValue}T00:00:00`)
  date.setDate(date.getDate() + offset)
  return formatDate(date)
}

export function diffDays(startDate: string, endDate: string): number {
  const start = new Date(`${startDate}T00:00:00`).getTime()
  const end = new Date(`${endDate}T00:00:00`).getTime()
  return Math.floor((end - start) / ONE_DAY)
}

export function formatDisplayDate(dateValue: string): string {
  const date = new Date(`${dateValue}T00:00:00`)
  return `${date.getMonth() + 1}月${date.getDate()}日`
}

export function getRecentDates(count: number, endDate: string = today()): string[] {
  return Array.from({ length: count }, (_, index) => addDays(endDate, index - count + 1))
}

export function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}
