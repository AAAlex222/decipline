import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { Group, Habit, HabitRecord } from '../types';
import HabitItem from './HabitItem';

interface GroupSectionProps {
  group?: Group;
  habits?: Habit[];
  records?: HabitRecord[];
  onNavigate?: (habitId: string) => void;
}

export default function GroupSection({
  group = { id: '', name: '', sortOrder: 0 },
  habits = [],
  records = [],
  onNavigate = () => {},
}: GroupSectionProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [expandedHabit, setExpandedHabit] = useState<string | null>(null);

  if (habits.length === 0) return null;

  function handleToggleExpand(habitId: string) {
    setExpandedHabit((prev) => (prev === habitId ? null : habitId));
  }

  return (
    <div data-cmp="GroupSection" className="mb-4">
      <button
        className="flex items-center gap-1.5 mb-2 px-1"
        onClick={() => setCollapsed((c) => !c)}
      >
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          {group.name}
        </span>
        {collapsed ? (
          <ChevronDown size={13} className="text-muted-foreground" />
        ) : (
          <ChevronUp size={13} className="text-muted-foreground" />
        )}
      </button>

      {!collapsed && (
        <div className="flex flex-col gap-2">
          {habits.map((habit) => (
            <HabitItem
              key={habit.id}
              habit={habit}
              records={records}
              onNavigate={onNavigate}
              expanded={expandedHabit === habit.id}
              onToggleExpand={handleToggleExpand}
            />
          ))}
        </div>
      )}
    </div>
  );
}
