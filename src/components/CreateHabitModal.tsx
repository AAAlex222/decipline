import { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import type { Habit, HabitMode, TargetCycle } from '../types';
import HabitIcon from './HabitIcon';
import { ICON_OPTIONS, COLOR_OPTIONS, WEEKDAY_LABELS, getColorHex } from '../utils/habitUtils';
import { habitActions } from '../store/habitStore';

interface CreateHabitModalProps {
  visible?: boolean;
  onClose?: () => void;
  editHabit?: Habit | null;
  groups?: { id: string; name: string }[];
}

const MODE_OPTIONS: { value: HabitMode; label: string }[] = [
  { value: 'binary', label: '完成/未完成' },
  { value: 'count', label: '计次' },
  { value: 'quantity', label: '数量' },
  { value: 'duration', label: '时长' },
];

const CYCLE_OPTIONS: { value: TargetCycle; label: string }[] = [
  { value: 'day', label: '每天' },
  { value: 'week', label: '每周' },
  { value: 'month', label: '每月' },
];

export default function CreateHabitModal({
  visible = false,
  onClose = () => {},
  editHabit = null,
  groups = [],
}: CreateHabitModalProps) {
  const [name, setName] = useState('');
  const [groupId, setGroupId] = useState('');
  const [iconKey, setIconKey] = useState('Star');
  const [colorToken, setColorToken] = useState('orange');
  const [mode, setMode] = useState<HabitMode>('count');
  const [unitLabel, setUnitLabel] = useState('次');
  const [targetValue, setTargetValue] = useState(7);
  const [stepValue, setStepValue] = useState(1);
  const [targetCycle, setTargetCycle] = useState<TargetCycle>('day');
  const [activeWeekdays, setActiveWeekdays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);

  useEffect(() => {
    if (!visible) return;
    if (editHabit) {
      setName(editHabit.name);
      setGroupId(editHabit.groupId);
      setIconKey(editHabit.iconKey);
      setColorToken(editHabit.colorToken);
      setMode(editHabit.mode);
      setUnitLabel(editHabit.unitLabel);
      setTargetValue(editHabit.targetValue);
      setStepValue(editHabit.stepValue);
      setTargetCycle(editHabit.targetCycle);
      setActiveWeekdays(editHabit.activeWeekdays || [0, 1, 2, 3, 4, 5, 6]);
    } else {
      setName('');
      setGroupId(groups[0]?.id || '');
      setIconKey('Star');
      setColorToken('orange');
      setMode('count');
      setUnitLabel('次');
      setTargetValue(7);
      setStepValue(1);
      setTargetCycle('day');
      setActiveWeekdays([0, 1, 2, 3, 4, 5, 6]);
    }
  }, [visible, editHabit, groups]);

  if (!visible) return null;

  const color = getColorHex(colorToken);

  function handleSave() {
    if (!name.trim()) return;
    const gid = groupId || groups[0]?.id || '';
    const data = {
      groupId: gid,
      name: name.trim(),
      iconKey,
      colorToken,
      mode,
      unitLabel,
      targetValue,
      stepValue,
      targetCycle,
      activeWeekdays: targetCycle === 'day' ? activeWeekdays : undefined,
      sortOrder: 0,
      reminderConfig: { enabled: false },
    };
    if (editHabit) {
      habitActions.updateHabit(editHabit.id, data);
    } else {
      habitActions.addHabit(data);
    }
    onClose();
  }

  function toggleWeekday(d: number) {
    setActiveWeekdays((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
    );
  }

  return (
    <div
      data-cmp="CreateHabitModal"
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: 'rgba(0,0,0,0.4)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-card w-full max-w-sm rounded-t-2xl max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border sticky top-0 bg-card z-10">
          <span className="font-semibold text-foreground">{editHabit ? '编辑习惯' : '新建习惯'}</span>
          <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-full bg-muted text-muted-foreground">
            <X size={14} />
          </button>
        </div>

        <div className="px-5 py-4 flex flex-col gap-4">
          {/* Preview */}
          <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: color + '12' }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: color + '20' }}>
              <HabitIcon iconKey={iconKey} size={20} color={color} />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">{name || '习惯名称'}</p>
              <p className="text-xs text-muted-foreground">
                {`${targetValue} ${unitLabel} / ${CYCLE_OPTIONS.find(c => c.value === targetCycle)?.label}`}
              </p>
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">名称</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="习惯名称"
              className="w-full border border-border rounded-xl px-3 py-2.5 text-sm bg-background text-foreground outline-none focus:border-primary"
              maxLength={20}
            />
          </div>

          {/* Group */}
          {groups.length > 0 && (
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">分组</label>
              <div className="flex flex-wrap gap-2">
                {groups.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => setGroupId(g.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${groupId === g.id ? 'border-transparent text-primary-foreground' : 'border-border text-foreground bg-background'}`}
                    style={groupId === g.id ? { background: color, borderColor: color } : {}}
                  >
                    {g.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Icon */}
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">图标</label>
            <div className="flex flex-wrap gap-2">
              {ICON_OPTIONS.map((ic) => (
                <button
                  key={ic.key}
                  onClick={() => setIconKey(ic.key)}
                  className="w-9 h-9 rounded-xl flex items-center justify-center border transition-colors"
                  style={{
                    borderColor: iconKey === ic.key ? color : 'var(--border)',
                    background: iconKey === ic.key ? color + '15' : 'var(--background)',
                  }}
                  title={ic.label}
                >
                  <HabitIcon iconKey={ic.key} size={16} color={iconKey === ic.key ? color : '#A2A1A1'} />
                </button>
              ))}
            </div>
          </div>

          {/* Color */}
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">颜色</label>
            <div className="flex flex-wrap gap-2">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c.token}
                  onClick={() => setColorToken(c.token)}
                  className="w-7 h-7 rounded-full flex items-center justify-center transition-transform active:scale-90"
                  style={{ background: c.hex }}
                >
                  {colorToken === c.token && <Check size={12} color="#fff" strokeWidth={3} />}
                </button>
              ))}
            </div>
          </div>

          {/* Mode */}
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">类型</label>
            <div className="flex gap-2">
              {MODE_OPTIONS.map((m) => (
                <button
                  key={m.value}
                  onClick={() => setMode(m.value)}
                  className="flex-1 py-1.5 rounded-lg text-xs font-medium border transition-colors"
                  style={
                    mode === m.value
                      ? { background: color + '15', borderColor: color, color }
                      : { borderColor: 'var(--border)', color: 'var(--muted-foreground)', background: 'var(--background)' }
                  }
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Unit */}
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="text-xs text-muted-foreground mb-1 block">单位</label>
              <input
                value={unitLabel}
                onChange={(e) => setUnitLabel(e.target.value)}
                placeholder="次、页、分钟…"
                className="w-full border border-border rounded-xl px-3 py-2.5 text-sm bg-background text-foreground outline-none"
                maxLength={6}
              />
            </div>
            <div className="flex-1">
              <label className="text-xs text-muted-foreground mb-1 block">步长</label>
              <input
                type="number"
                value={stepValue}
                onChange={(e) => setStepValue(Math.max(1, Number(e.target.value)))}
                className="w-full border border-border rounded-xl px-3 py-2.5 text-sm bg-background text-foreground outline-none"
                min={1}
              />
            </div>
          </div>

          {/* Target + Cycle */}
          <div className="flex gap-3 items-end">
            <div className="flex-1">
              <label className="text-xs text-muted-foreground mb-1 block">目标值</label>
              <input
                type="number"
                value={targetValue}
                onChange={(e) => setTargetValue(Math.max(1, Number(e.target.value)))}
                className="w-full border border-border rounded-xl px-3 py-2.5 text-sm bg-background text-foreground outline-none"
                min={1}
              />
            </div>
            <div className="flex-1">
              <label className="text-xs text-muted-foreground mb-1 block">周期</label>
              <div className="flex gap-1.5">
                {CYCLE_OPTIONS.map((cy) => (
                  <button
                    key={cy.value}
                    onClick={() => setTargetCycle(cy.value)}
                    className="flex-1 py-2.5 rounded-xl text-xs font-medium border transition-colors"
                    style={
                      targetCycle === cy.value
                        ? { background: color, borderColor: color, color: '#fff' }
                        : { borderColor: 'var(--border)', color: 'var(--muted-foreground)', background: 'var(--background)' }
                    }
                  >
                    {cy.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Active weekdays (only for day cycle) */}
          {targetCycle === 'day' && (
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">指定星期</label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5, 6, 0].map((d) => (
                  <button
                    key={d}
                    onClick={() => toggleWeekday(d)}
                    className="flex-1 py-1.5 rounded-lg text-xs font-medium border transition-colors"
                    style={
                      activeWeekdays.includes(d)
                        ? { background: color + '15', borderColor: color, color }
                        : { borderColor: 'var(--border)', color: 'var(--muted-foreground)', background: 'var(--background)' }
                    }
                  >
                    {WEEKDAY_LABELS[d]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Reminder placeholder */}
          <div className="flex items-center justify-between py-2 border border-border rounded-xl px-3">
            <span className="text-sm text-foreground">提醒</span>
            <span className="text-xs text-muted-foreground">即将上线</span>
          </div>

          {/* Save */}
          <button
            onClick={handleSave}
            disabled={!name.trim()}
            className="w-full h-11 rounded-xl text-primary-foreground font-semibold text-sm transition-all active:scale-95 disabled:opacity-40 mt-1"
            style={{ background: color }}
          >
            {editHabit ? '保存修改' : '创建习惯'}
          </button>
        </div>
      </div>
    </div>
  );
}
