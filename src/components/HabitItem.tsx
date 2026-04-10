import { useState, useRef, useCallback } from 'react';
import type { Habit, HabitRecord } from '../types';
import RingProgress from './RingProgress';
import HabitIcon from './HabitIcon';
import WeekStrip from './WeekStrip';
import AdjustPanel from './AdjustPanel';
import { computeCycleProgress, getDayValue, today, cycleLabelFull, getColorHex } from '../utils/habitUtils';
import { habitActions } from '../store/habitStore';
import { ChevronRight } from 'lucide-react';

interface HabitItemProps {
  habit?: Habit;
  records?: HabitRecord[];
  onNavigate?: (habitId: string) => void;
  expanded?: boolean;
  onToggleExpand?: (habitId: string) => void;
}

export default function HabitItem({
  habit = { id: '', groupId: '', name: '', iconKey: 'Star', colorToken: 'orange', mode: 'count', unitLabel: '', targetValue: 1, stepValue: 1, targetCycle: 'day', sortOrder: 0, reminderConfig: { enabled: false }, createdAt: '' },
  records = [],
  onNavigate = () => {},
  expanded = false,
  onToggleExpand = () => {},
}: HabitItemProps) {
  const [adjustVisible, setAdjustVisible] = useState(false);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressTriggered = useRef(false);

  const color = getColorHex(habit.colorToken);
  const td = today();
  const dayValue = getDayValue(records, habit.id, td);
  const progress = computeCycleProgress(habit, records);

  const isBinary = habit.mode === 'binary';

  function handleTap() {
    if (longPressTriggered.current) return;
    if (isBinary) {
      // toggle 0 / targetValue
      const newVal = dayValue >= habit.targetValue ? 0 : habit.targetValue;
      habitActions.setValue(habit.id, td, newVal);
    } else {
      habitActions.addValue(habit.id, td, habit.stepValue);
    }
  }

  function handlePressStart() {
    longPressTriggered.current = false;
    longPressTimer.current = setTimeout(() => {
      longPressTriggered.current = true;
      setAdjustVisible(true);
    }, 500);
  }

  function handlePressEnd() {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }

  const handleConfirmAdjust = useCallback((value: number) => {
    habitActions.setValue(habit.id, td, value);
  }, [habit.id, td]);

  const displayLabel = isBinary
    ? (progress.isCompleted ? '✓' : '')
    : `${progress.current}`;
  const displaySub = isBinary
    ? (progress.isCompleted ? '完成' : '')
    : `/${progress.target}`;

  return (
    <div data-cmp="HabitItem" className="relative">
      <div
        className="flex items-center gap-3 px-4 py-3 rounded-xl bg-card border border-border cursor-pointer select-none"
        onClick={() => onToggleExpand(habit.id)}
      >
        {/* Icon */}
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: color + '18' }}
        >
          <HabitIcon iconKey={habit.iconKey} size={18} color={color} />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-semibold text-foreground truncate">{habit.name}</span>
            <span className="text-xs text-muted-foreground flex-shrink-0">
              {cycleLabelFull(habit.targetCycle)}
            </span>
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">
            {`${progress.current} / ${progress.target} ${habit.unitLabel}`}
            {progress.isCompleted && (
              <span className="ml-1 font-semibold" style={{ color }}>✓</span>
            )}
          </div>
        </div>

        {/* Ring */}
        <div
          className="flex-shrink-0"
          onMouseDown={handlePressStart}
          onMouseUp={handlePressEnd}
          onMouseLeave={handlePressEnd}
          onTouchStart={handlePressStart}
          onTouchEnd={(e) => { e.preventDefault(); handlePressEnd(); handleTap(); }}
          onClick={(e) => { e.stopPropagation(); handleTap(); }}
        >
          <RingProgress
            percent={progress.percent}
            size={52}
            strokeWidth={5}
            color={color}
            trackColor="var(--muted)"
            completed={progress.isCompleted}
            label={displayLabel}
            sublabel={isBinary ? displaySub : displaySub}
          />
        </div>

        {/* Navigate */}
        <button
          className="flex-shrink-0 text-muted-foreground ml-0.5"
          onClick={(e) => { e.stopPropagation(); onNavigate(habit.id); }}
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Expanded week strip */}
      {expanded && (
        <div className="px-4 pb-3 pt-0 rounded-b-xl bg-card border-x border-b border-border -mt-1">
          <WeekStrip habit={habit} records={records} />
        </div>
      )}

      <AdjustPanel
        habit={habit}
        currentValue={dayValue}
        onConfirm={handleConfirmAdjust}
        onClose={() => setAdjustVisible(false)}
        visible={adjustVisible}
      />
    </div>
  );
}
