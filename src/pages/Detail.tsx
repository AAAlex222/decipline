import { useState } from 'react';
import { ArrowLeft, Edit3, Trash2, Bell } from 'lucide-react';
import { useHabitStore, habitActions } from '../store/habitStore';
import RingProgress from '../components/RingProgress';
import HabitIcon from '../components/HabitIcon';
import MonthCalendar from '../components/MonthCalendar';
import WeekStrip from '../components/WeekStrip';
import AdjustPanel from '../components/AdjustPanel';
import CreateHabitModal from '../components/CreateHabitModal';
import { useDayRollover } from '../hooks/useDayRollover';
import { computeCycleProgress, computeStreak, cycleLabelFull, cycleLabel, getColorHex, getDayValue, today } from '../utils/habitUtils';

interface DetailProps {
  habitId?: string;
  onBack?: () => void;
}

export default function Detail({ habitId = '', onBack = () => {} }: DetailProps) {
  const { habits, records, groups } = useHabitStore();
  useDayRollover();
  const [adjustVisible, setAdjustVisible] = useState(false);
  const [editVisible, setEditVisible] = useState(false);

  const habit = habits.find((h) => h.id === habitId);

  if (!habit) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">未找到该习惯</p>
          <button onClick={onBack} className="mt-3 text-primary text-sm font-semibold">
            返回
          </button>
        </div>
      </div>
    );
  }

  const color = getColorHex(habit.colorToken);
  const td = today();
  const progress = computeCycleProgress(habit, records);
  const streak = computeStreak(habit, records);
  const dayValue = getDayValue(records, habit.id, td);

  const cycleCompletionRate = progress.rawPercent;

  function handleRingClick() {
    if (habit.mode === 'binary') {
      const newVal = dayValue >= habit.targetValue ? 0 : habit.targetValue;
      habitActions.setValue(habit.id, td, newVal);
    } else {
      habitActions.addValue(habit.id, td, habit.stepValue);
    }
  }

  function handleDelete() {
    if (confirm(`确认删除"${habit.name}"？此操作不可撤销。`)) {
      habitActions.deleteHabit(habit.id);
      onBack();
    }
  }

  const statItems = [
    {
      label: `连续完成${cycleLabel(habit.targetCycle)}`,
      value: streak.current,
      suffix: cycleLabel(habit.targetCycle),
    },
    {
      label: `最佳连续`,
      value: streak.best,
      suffix: cycleLabel(habit.targetCycle),
    },
    {
      label: `${cycleLabelFull(habit.targetCycle)}完成率`,
      value: Math.round(cycleCompletionRate),
      suffix: '%',
    },
    {
      label: `${cycleLabelFull(habit.targetCycle)}累计`,
      value: progress.current,
      suffix: habit.unitLabel,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full max-w-[1440px] mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-4 pt-5 pb-3">
          <button
            onClick={onBack}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-muted text-muted-foreground"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setEditVisible(true)}
              className="w-9 h-9 flex items-center justify-center rounded-full bg-muted text-muted-foreground"
            >
              <Edit3 size={16} />
            </button>
            <button
              onClick={handleDelete}
              className="w-9 h-9 flex items-center justify-center rounded-full bg-muted text-muted-foreground"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        <div className="px-4 pb-16 flex flex-col gap-4">
          {/* Hero card */}
          <div
            className="rounded-2xl p-5 flex flex-col items-center"
            style={{ background: color + '12' }}
          >
            <div className="flex items-center gap-2 mb-4">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center"
                style={{ background: color + '25' }}
              >
                <HabitIcon iconKey={habit.iconKey} size={20} color={color} />
              </div>
              <div>
                <h2 className="text-base font-bold text-foreground">{habit.name}</h2>
                <p className="text-xs text-muted-foreground">
                  {`${habit.targetValue} ${habit.unitLabel} / ${cycleLabelFull(habit.targetCycle)}`}
                </p>
              </div>
            </div>

            {/* Big ring */}
            <button
              onClick={handleRingClick}
              className="relative active:scale-95 transition-transform"
            >
              <RingProgress
                percent={progress.percent}
                size={140}
                strokeWidth={10}
                color={color}
                trackColor="rgba(0,0,0,0.08)"
                completed={progress.isCompleted}
                label={`${progress.current}`}
                sublabel={`/ ${progress.target} ${habit.unitLabel}`}
                animate
              />
              {progress.rawPercent > 100 && (
                <div
                  className="absolute -top-1 -right-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full text-primary-foreground"
                  style={{ background: color }}
                >
                  {`+${Math.round(progress.rawPercent - 100)}%`}
                </div>
              )}
            </button>

            <p className="mt-3 text-sm font-medium" style={{ color }}>
              {progress.isCompleted
                ? `🎉 ${cycleLabelFull(habit.targetCycle)}目标已完成！`
                : `${cycleLabelFull(habit.targetCycle)}进度 ${Math.round(progress.rawPercent)}%`}
            </p>

            {/* Adjust button */}
            <button
              onClick={() => setAdjustVisible(true)}
              className="mt-3 text-xs px-4 py-1.5 rounded-full border font-medium transition-colors"
              style={{ borderColor: color, color }}
            >
              精确调整今日记录
            </button>
          </div>

          {/* Stats */}
          <div className="flex gap-3">
            {statItems.map((item) => (
              <div
                key={item.label}
                className="flex-1 bg-card border border-border rounded-2xl p-3 flex flex-col items-center gap-0.5"
              >
                <div className="flex items-baseline gap-0.5">
                  <span className="text-xl font-bold text-foreground">{item.value}</span>
                  <span className="text-xs text-muted-foreground">{item.suffix}</span>
                </div>
                <span className="text-[10px] text-muted-foreground text-center leading-tight">{item.label}</span>
              </div>
            ))}
          </div>

          {/* Week strip */}
          <div className="bg-card border border-border rounded-2xl p-4">
            <p className="text-xs font-semibold text-muted-foreground mb-1">最近 7 天</p>
            <WeekStrip habit={habit} records={records} />
          </div>

          {/* Month calendar */}
          <MonthCalendar habit={habit} records={records} />

          {/* Reminder placeholder */}
          <div className="bg-card border border-border rounded-2xl px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell size={16} className="text-muted-foreground" />
              <span className="text-sm text-foreground">提醒设置</span>
            </div>
            <span className="text-xs bg-muted px-2 py-1 rounded-full text-muted-foreground">即将上线</span>
          </div>
        </div>
      </div>

      <AdjustPanel
        habit={habit}
        currentValue={dayValue}
        onConfirm={(val) => habitActions.setValue(habit.id, td, val)}
        onClose={() => setAdjustVisible(false)}
        visible={adjustVisible}
      />

      <CreateHabitModal
        visible={editVisible}
        onClose={() => setEditVisible(false)}
        editHabit={habit}
        groups={groups}
      />
    </div>
  );
}
