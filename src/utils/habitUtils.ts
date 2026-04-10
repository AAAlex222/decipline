import type { Habit, HabitRecord, CycleProgress, TargetCycle } from '../types';

export function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseDate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function today(): string {
  return formatDate(new Date());
}

export function getCycleRange(cycle: TargetCycle, date: Date): { start: string; end: string } {
  const d = new Date(date);
  if (cycle === 'day') {
    const s = formatDate(d);
    return { start: s, end: s };
  }
  if (cycle === 'week') {
    const dow = d.getDay(); // 0=Sun
    const mon = new Date(d);
    mon.setDate(d.getDate() - ((dow + 6) % 7)); // Monday
    const sun = new Date(mon);
    sun.setDate(mon.getDate() + 6);
    return { start: formatDate(mon), end: formatDate(sun) };
  }
  // month
  const start = new Date(d.getFullYear(), d.getMonth(), 1);
  const end = new Date(d.getFullYear(), d.getMonth() + 1, 0);
  return { start: formatDate(start), end: formatDate(end) };
}

export function getCycleRecords(
  records: HabitRecord[],
  habitId: string,
  cycle: TargetCycle,
  referenceDate?: Date
): HabitRecord[] {
  const ref = referenceDate || new Date();
  const { start, end } = getCycleRange(cycle, ref);
  return records.filter(
    (r) => r.habitId === habitId && r.date >= start && r.date <= end
  );
}

export function computeCycleProgress(
  habit: Habit,
  records: HabitRecord[],
  referenceDate?: Date
): CycleProgress {
  const cycleRecs = getCycleRecords(records, habit.id, habit.targetCycle, referenceDate);
  const current = cycleRecs.reduce((sum, r) => sum + r.value, 0);
  const target = habit.targetValue;
  const rawPercent = target > 0 ? (current / target) * 100 : 0;
  const percent = Math.min(rawPercent, 100);
  const isCompleted = current >= target;
  return { current, target, percent, rawPercent, isCompleted };
}

export function getDayRecord(
  records: HabitRecord[],
  habitId: string,
  date: string
): HabitRecord | undefined {
  return records.find((r) => r.habitId === habitId && r.date === date);
}

export function getDayValue(
  records: HabitRecord[],
  habitId: string,
  date: string
): number {
  const r = getDayRecord(records, habitId, date);
  return r ? r.value : 0;
}

export function getLast7Days(): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(formatDate(d));
  }
  return days;
}

export function getMonthDays(year: number, month: number): string[] {
  const days: string[] = [];
  const daysInMonth = new Date(year, month, 0).getDate();
  for (let d = 1; d <= daysInMonth; d++) {
    days.push(`${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
  }
  return days;
}

export function canEditDate(date: string): boolean {
  const t = today();
  const ref = parseDate(t);
  const target = parseDate(date);
  const diffMs = ref.getTime() - target.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return diffDays <= 30 && diffDays >= 0;
}

// Streak computation
export function computeStreak(
  habit: Habit,
  records: HabitRecord[]
): { current: number; best: number } {
  const cycle = habit.targetCycle;
  const target = habit.targetValue;

  if (cycle === 'day') {
    // streak in days
    let current = 0;
    let best = 0;
    let streak = 0;
    const ref = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(ref);
      d.setDate(ref.getDate() - i);
      const dateStr = formatDate(d);
      const val = getDayValue(records, habit.id, dateStr);
      if (val >= target) {
        streak++;
        if (i === 0 || streak > 0) current = streak;
      } else {
        if (i === 0) {
          // today not complete, check yesterday
          current = 0;
        } else {
          best = Math.max(best, streak);
          streak = 0;
          if (i > 1) break; // once we break a past streak, stop
        }
      }
      best = Math.max(best, streak);
    }
    // re-compute current properly
    current = 0;
    for (let i = 0; i < 365; i++) {
      const d = new Date(ref);
      d.setDate(ref.getDate() - i);
      const dateStr = formatDate(d);
      const val = getDayValue(records, habit.id, dateStr);
      if (val >= target) {
        current++;
      } else {
        break;
      }
    }
    best = 0;
    let tempStreak = 0;
    for (let i = 0; i < 365; i++) {
      const d = new Date(ref);
      d.setDate(ref.getDate() - i);
      const dateStr = formatDate(d);
      const val = getDayValue(records, habit.id, dateStr);
      if (val >= target) {
        tempStreak++;
        best = Math.max(best, tempStreak);
      } else {
        tempStreak = 0;
      }
    }
    return { current, best };
  }

  if (cycle === 'week') {
    let current = 0;
    let best = 0;
    const ref = new Date();
    for (let w = 0; w < 52; w++) {
      const d = new Date(ref);
      d.setDate(ref.getDate() - w * 7);
      const cycleRecs = getCycleRecords(records, habit.id, 'week', d);
      const sum = cycleRecs.reduce((s, r) => s + r.value, 0);
      if (sum >= target) {
        if (w === current) current++;
        best = Math.max(best, current);
      } else {
        if (w > 0) break;
      }
    }
    return { current, best };
  }

  // month
  let current = 0;
  let best = 0;
  const ref = new Date();
  for (let m = 0; m < 24; m++) {
    const d = new Date(ref.getFullYear(), ref.getMonth() - m, 1);
    const cycleRecs = getCycleRecords(records, habit.id, 'month', d);
    const sum = cycleRecs.reduce((s, r) => s + r.value, 0);
    if (sum >= target) {
      if (m === current) current++;
      best = Math.max(best, current);
    } else {
      if (m > 0) break;
    }
  }
  return { current, best };
}

export function cycleLabel(cycle: TargetCycle): string {
  if (cycle === 'day') return '天';
  if (cycle === 'week') return '周';
  return '月';
}

export function cycleLabelFull(cycle: TargetCycle): string {
  if (cycle === 'day') return '今日';
  if (cycle === 'week') return '本周';
  return '本月';
}

export function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六'];

export const ICON_OPTIONS = [
  { key: 'BookOpen', label: '读书' },
  { key: 'Dumbbell', label: '健身' },
  { key: 'Droplets', label: '喝水' },
  { key: 'Moon', label: '睡眠' },
  { key: 'Apple', label: '饮食' },
  { key: 'Music', label: '音乐' },
  { key: 'Pen', label: '写作' },
  { key: 'Video', label: '视频' },
  { key: 'Heart', label: '冥想' },
  { key: 'Running', label: '跑步' },
  { key: 'Code', label: '编程' },
  { key: 'Camera', label: '摄影' },
  { key: 'Globe', label: '学习' },
  { key: 'Star', label: '打卡' },
  { key: 'Leaf', label: '种植' },
  { key: 'Smile', label: '情绪' },
  { key: 'Zap', label: '专注' },
  { key: 'Trophy', label: '目标' },
];

export const COLOR_OPTIONS = [
  { token: 'orange', hex: '#F98B39' },
  { token: 'red', hex: '#EF4444' },
  { token: 'pink', hex: '#EC4899' },
  { token: 'purple', hex: '#A855F7' },
  { token: 'indigo', hex: '#6366F1' },
  { token: 'blue', hex: '#3B82F6' },
  { token: 'cyan', hex: '#06B6D4' },
  { token: 'teal', hex: '#14B8A6' },
  { token: 'green', hex: '#22C55E' },
  { token: 'lime', hex: '#84CC16' },
  { token: 'yellow', hex: '#EAB308' },
  { token: 'amber', hex: '#F59E0B' },
];

export function getColorHex(token: string): string {
  const found = COLOR_OPTIONS.find((c) => c.token === token);
  return found ? found.hex : '#F98B39';
}
