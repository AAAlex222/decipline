import { useState, useEffect } from 'react';
import { X, Minus, Plus } from 'lucide-react';
import type { Habit } from '../types';
import HabitIcon from './HabitIcon';
import { getColorHex } from '../utils/habitUtils';

interface AdjustPanelProps {
  habit?: Habit;
  currentValue?: number;
  onConfirm?: (value: number) => void;
  onClose?: () => void;
  visible?: boolean;
}

export default function AdjustPanel({
  habit = { id: '', groupId: '', name: '', iconKey: 'Star', colorToken: 'orange', mode: 'count', unitLabel: '', targetValue: 1, stepValue: 1, targetCycle: 'day', sortOrder: 0, reminderConfig: { enabled: false }, createdAt: '' },
  currentValue = 0,
  onConfirm = () => {},
  onClose = () => {},
  visible = false,
}: AdjustPanelProps) {
  const [val, setVal] = useState(currentValue);
  const color = getColorHex(habit.colorToken);

  useEffect(() => {
    setVal(currentValue);
  }, [currentValue, visible]);

  if (!visible) return null;

  const step = habit.stepValue;

  function handleMinus() {
    setVal((v) => Math.max(0, v - step));
  }

  function handlePlus() {
    setVal((v) => v + step);
  }

  function handleInput(e: React.ChangeEvent<HTMLInputElement>) {
    const n = parseFloat(e.target.value);
    if (!isNaN(n) && n >= 0) setVal(n);
  }

  return (
    <div
      data-cmp="AdjustPanel"
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: 'rgba(0,0,0,0.35)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="bg-card rounded-t-2xl w-full max-w-sm px-6 pt-5 pb-8 shadow-custom"
        style={{ transform: 'translateY(0)' }}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ background: color + '20' }}
            >
              <HabitIcon iconKey={habit.iconKey} size={16} color={color} />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">{habit.name}</p>
              <p className="text-xs text-muted-foreground">{`目标：${habit.targetValue} ${habit.unitLabel}`}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-full bg-muted text-muted-foreground"
          >
            <X size={14} />
          </button>
        </div>

        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={handleMinus}
            className="w-10 h-10 rounded-full flex items-center justify-center border border-border text-foreground active:scale-95 transition-transform"
          >
            <Minus size={18} />
          </button>
          <div className="flex-1 flex items-baseline justify-center gap-1">
            <input
              type="number"
              value={val}
              onChange={handleInput}
              className="text-3xl font-bold text-center bg-transparent border-b-2 outline-none w-24"
              style={{ borderColor: color, color: '#202020' }}
              min={0}
            />
            <span className="text-sm text-muted-foreground">{habit.unitLabel}</span>
          </div>
          <button
            onClick={handlePlus}
            className="w-10 h-10 rounded-full flex items-center justify-center text-primary-foreground active:scale-95 transition-transform"
            style={{ background: color }}
          >
            <Plus size={18} />
          </button>
        </div>

        <button
          onClick={() => { onConfirm(val); onClose(); }}
          className="w-full h-11 rounded-xl text-primary-foreground font-semibold text-sm active:scale-95 transition-transform"
          style={{ background: color }}
        >
          确认
        </button>
      </div>
    </div>
  );
}
