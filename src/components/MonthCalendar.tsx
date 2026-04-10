import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Habit, HabitRecord } from '../types';
import { getMonthDays, getDayValue, today, canEditDate, formatDate, WEEKDAY_LABELS, getColorHex } from '../utils/habitUtils';
import { habitActions } from '../store/habitStore';
import { useDayRollover } from '../hooks/useDayRollover';

interface MonthCalendarProps {
  habit?: Habit;
  records?: HabitRecord[];
}

export default function MonthCalendar({
  habit = { id: '', groupId: '', name: '', iconKey: 'Star', colorToken: 'orange', mode: 'count', unitLabel: '', targetValue: 1, stepValue: 1, targetCycle: 'day', sortOrder: 0, reminderConfig: { enabled: false }, createdAt: '' },
  records = [],
}: MonthCalendarProps) {
  const dayTick = useDayRollover();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [editDate, setEditDate] = useState<string | null>(null);
  const [editVal, setEditVal] = useState(0);

  const color = getColorHex(habit.colorToken);
  const td = today();
  const days = getMonthDays(year, month);

  useEffect(() => {
    const current = new Date();
    setYear(current.getFullYear());
    setMonth(current.getMonth() + 1);
  }, [dayTick]);

  // Determine first day of week offset (Monday = 0)
  const firstDay = new Date(year, month - 1, 1).getDay(); // 0=Sun
  const offset = (firstDay + 6) % 7; // Monday-based offset

  function prevMonth() {
    if (month === 1) { setMonth(12); setYear((y) => y - 1); }
    else setMonth((m) => m - 1);
  }

  function nextMonth() {
    if (month === 12) { setMonth(1); setYear((y) => y + 1); }
    else setMonth((m) => m + 1);
  }

  function handleDayClick(date: string) {
    if (!canEditDate(date)) return;
    if (date > td) return;
    setEditDate(date);
    setEditVal(getDayValue(records, habit.id, date));
  }

  function confirmEdit() {
    if (!editDate) return;
    habitActions.setValue(habit.id, editDate, editVal, editDate === td ? 'manual' : 'retro');
    setEditDate(null);
  }

  // compute max value in month for relative color intensity
  const monthValues = days.map((d) => getDayValue(records, habit.id, d));
  const maxVal = Math.max(...monthValues, habit.targetValue);

  return (
    <div data-cmp="MonthCalendar" className="bg-card rounded-2xl border border-border p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <button onClick={prevMonth} className="w-7 h-7 flex items-center justify-center rounded-full bg-muted text-muted-foreground">
          <ChevronLeft size={14} />
        </button>
        <span className="text-sm font-semibold text-foreground">
          {`${year}年${month}月`}
        </span>
        <button onClick={nextMonth} className="w-7 h-7 flex items-center justify-center rounded-full bg-muted text-muted-foreground">
          <ChevronRight size={14} />
        </button>
      </div>

      {/* Weekday headers */}
      <div className="flex mb-1">
        {['一', '二', '三', '四', '五', '六', '日'].map((d) => (
          <div key={d} className="flex-1 text-center text-[10px] text-muted-foreground font-medium py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="flex flex-wrap">
        {/* Offset cells */}
        {Array.from({ length: offset }).map((_, i) => (
          <div key={`off-${i}`} style={{ width: '14.2857%' }} />
        ))}
        {days.map((date) => {
          const val = getDayValue(records, habit.id, date);
          const isToday = date === td;
          const isFuture = date > td;
          const canEdit = canEditDate(date) && !isFuture;
          const pct = maxVal > 0 ? val / maxVal : 0;
          const isCompleted = val >= habit.targetValue;

          let bgStyle: React.CSSProperties = {};
          if (val > 0) {
            bgStyle = {
              backgroundColor: color,
              opacity: isCompleted ? 1 : 0.25 + pct * 0.75,
            };
          }

          const dayNum = parseInt(date.split('-')[2]);

          return (
            <div
              key={date}
              style={{ width: '14.2857%', padding: '2px' }}
              onClick={() => handleDayClick(date)}
            >
              <div
                className={`relative flex flex-col items-center justify-center rounded-lg
                  ${canEdit ? 'cursor-pointer' : 'cursor-default'}
                  ${isToday ? 'ring-1' : ''}
                `}
                style={{
                  height: 40,
                  ringColor: isToday ? color : undefined,
                  outline: isToday ? `1.5px solid ${color}` : undefined,
                  background: val > 0 ? bgStyle.backgroundColor as string : undefined,
                  opacity: isFuture ? 0.3 : val > 0 ? bgStyle.opacity as number : 1,
                }}
              >
                <span
                  className="text-[11px] font-medium leading-none"
                  style={{ color: val > 0 && isCompleted ? '#fff' : '#333' }}
                >
                  {dayNum}
                </span>
                {val > 0 && (
                  <span
                    className="text-[8px] leading-none mt-0.5"
                    style={{ color: isCompleted ? 'rgba(255,255,255,0.8)' : color }}
                  >
                    {val}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit popover */}
      {editDate && (
        <div className="mt-3 pt-3 border-t border-border flex items-center gap-3">
          <span className="text-xs text-muted-foreground flex-shrink-0">{editDate}</span>
          <input
            type="number"
            value={editVal}
            onChange={(e) => setEditVal(Math.max(0, Number(e.target.value)))}
            className="flex-1 border border-border rounded-lg px-2 py-1 text-sm text-center bg-background text-foreground outline-none"
            min={0}
          />
          <span className="text-xs text-muted-foreground">{habit.unitLabel}</span>
          <button
            onClick={confirmEdit}
            className="text-xs font-semibold px-3 py-1 rounded-lg text-primary-foreground"
            style={{ background: color }}
          >
            保存
          </button>
          <button
            onClick={() => setEditDate(null)}
            className="text-xs text-muted-foreground"
          >
            取消
          </button>
        </div>
      )}
    </div>
  );
}
