import { getLast7Days, getDayValue, today, formatDate } from '../utils/habitUtils';
import type { HabitRecord, Habit } from '../types';
import { WEEKDAY_LABELS } from '../utils/habitUtils';
import { getColorHex } from '../utils/habitUtils';

interface WeekStripProps {
  habit?: Habit;
  records?: HabitRecord[];
}

export default function WeekStrip({
  habit = { id: '', groupId: '', name: '', iconKey: 'Star', colorToken: 'orange', mode: 'count', unitLabel: '', targetValue: 1, stepValue: 1, targetCycle: 'day', sortOrder: 0, reminderConfig: { enabled: false }, createdAt: '' },
  records = [],
}: WeekStripProps) {
  const days = getLast7Days();
  const td = today();
  const color = getColorHex(habit.colorToken);
  const target = habit.targetValue;

  return (
    <div data-cmp="WeekStrip" className="flex items-end gap-1.5 mt-2">
      {days.map((date) => {
        const val = getDayValue(records, habit.id, date);
        const pct = target > 0 ? Math.min((val / target) * 100, 100) : 0;
        const isToday = date === td;
        const d = new Date(date + 'T00:00:00');
        const dayLabel = WEEKDAY_LABELS[d.getDay()];

        let barBg = 'bg-muted';
        let barStyle: React.CSSProperties = {};
        if (pct > 0) {
          barStyle = { backgroundColor: color, opacity: pct >= 100 ? 1 : 0.4 + pct / 100 * 0.6 };
          barBg = '';
        }

        return (
          <div key={date} className="flex flex-col items-center gap-0.5" style={{ width: 22 }}>
            <div
              className={`w-full rounded-sm transition-all duration-300 ${barBg}`}
              style={{
                height: 28,
                background: pct > 0 ? barStyle.backgroundColor as string : undefined,
                opacity: pct > 0 ? barStyle.opacity as number : 1,
              }}
            />
            <span
              className="text-[9px] leading-none"
              style={{ color: isToday ? color : '#A2A1A1', fontWeight: isToday ? 700 : 400 }}
            >
              {isToday ? '今' : dayLabel}
            </span>
          </div>
        );
      })}
    </div>
  );
}
