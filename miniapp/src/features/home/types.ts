export type HomeHabitMode = 'binary' | 'count' | 'quantity' | 'duration';
export type HomeTargetCycle = 'day' | 'week' | 'month';

export type HomeDayState = 'empty' | 'partial' | 'complete' | 'disabled';

export interface HomeHabitDay {
  date: string;
  label: string;
  state: HomeDayState;
  value?: number;
}

export interface HomeHabit {
  id: string;
  name: string;
  icon: string;
  color: string;
  mode: HomeHabitMode;
  unitLabel: string;
  currentValue: number;
  targetValue: number;
  cycle: HomeTargetCycle;
  days: HomeHabitDay[];
  archived?: boolean;
}

export interface HomeGroup {
  id: string;
  name: string;
  habits: HomeHabit[];
}
