import { useState, useCallback, useEffect } from 'react';
import type { Group, Habit, HabitRecord } from '../types';
import { generateId, today, formatDate } from '../utils/habitUtils';

const STORAGE_KEYS = {
  groups: 'px_habit_groups',
  habits: 'px_habit_habits',
  records: 'px_habit_records',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    console.log('[habitStore] load error for key:', key);
  }
  return fallback;
}

function saveToStorage<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    console.log('[habitStore] save error for key:', key);
  }
}

// Seed data
function createSeedData(): { groups: Group[]; habits: Habit[]; records: HabitRecord[] } {
  const now = new Date().toISOString();
  const td = today();

  const groups: Group[] = [
    { id: 'g1', name: '健康', sortOrder: 0 },
    { id: 'g2', name: '学习', sortOrder: 1 },
    { id: 'g3', name: '创作', sortOrder: 2 },
  ];

  const habits: Habit[] = [
    {
      id: 'h1',
      groupId: 'g1',
      name: '喝水',
      iconKey: 'Droplets',
      colorToken: 'blue',
      mode: 'count',
      unitLabel: '杯',
      targetValue: 8,
      stepValue: 1,
      targetCycle: 'day',
      activeWeekdays: [0, 1, 2, 3, 4, 5, 6],
      sortOrder: 0,
      reminderConfig: { enabled: false },
      createdAt: now,
    },
    {
      id: 'h2',
      groupId: 'g1',
      name: '锻炼',
      iconKey: 'Dumbbell',
      colorToken: 'orange',
      mode: 'binary',
      unitLabel: '次',
      targetValue: 5,
      stepValue: 1,
      targetCycle: 'week',
      sortOrder: 1,
      reminderConfig: { enabled: false },
      createdAt: now,
    },
    {
      id: 'h3',
      groupId: 'g2',
      name: '读书',
      iconKey: 'BookOpen',
      colorToken: 'teal',
      mode: 'quantity',
      unitLabel: '页',
      targetValue: 100,
      stepValue: 10,
      targetCycle: 'month',
      sortOrder: 0,
      reminderConfig: { enabled: false },
      createdAt: now,
    },
    {
      id: 'h4',
      groupId: 'g2',
      name: '英语',
      iconKey: 'Globe',
      colorToken: 'indigo',
      mode: 'duration',
      unitLabel: '分钟',
      targetValue: 30,
      stepValue: 10,
      targetCycle: 'day',
      activeWeekdays: [1, 2, 3, 4, 5],
      sortOrder: 1,
      reminderConfig: { enabled: false },
      createdAt: now,
    },
    {
      id: 'h5',
      groupId: 'g3',
      name: '写作',
      iconKey: 'Pen',
      colorToken: 'purple',
      mode: 'quantity',
      unitLabel: '字',
      targetValue: 5000,
      stepValue: 500,
      targetCycle: 'week',
      sortOrder: 0,
      reminderConfig: { enabled: false },
      createdAt: now,
    },
    {
      id: 'h6',
      groupId: 'g3',
      name: '发视频',
      iconKey: 'Video',
      colorToken: 'pink',
      mode: 'count',
      unitLabel: '条',
      targetValue: 4,
      stepValue: 1,
      targetCycle: 'month',
      sortOrder: 1,
      reminderConfig: { enabled: false },
      createdAt: now,
    },
  ];

  // Some seed records
  const records: HabitRecord[] = [];
  const addRecord = (habitId: string, date: string, value: number) => {
    records.push({
      id: generateId(),
      habitId,
      date,
      value,
      updatedAt: now,
      source: 'manual',
    });
  };

  // Today's records
  addRecord('h1', td, 3); // 3/8 cups today
  addRecord('h3', td, 20); // 20/100 pages this month

  // This week records for h2 (workout)
  const d = new Date();
  const mon = new Date(d);
  mon.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  addRecord('h2', formatDate(mon), 1);
  const tue = new Date(mon); tue.setDate(mon.getDate() + 1);
  addRecord('h2', formatDate(tue), 1);

  // Last few days for h4 (English)
  for (let i = 1; i <= 3; i++) {
    const dd = new Date();
    dd.setDate(dd.getDate() - i);
    if ([1, 2, 3, 4, 5].includes(dd.getDay())) {
      addRecord('h4', formatDate(dd), 30);
    }
  }

  // This week for h5 (writing)
  addRecord('h5', formatDate(mon), 1500);

  // This month for h6 (video)
  const m1 = new Date(d.getFullYear(), d.getMonth(), 3);
  addRecord('h6', formatDate(m1), 1);
  const m2 = new Date(d.getFullYear(), d.getMonth(), 8);
  if (formatDate(m2) <= td) addRecord('h6', formatDate(m2), 1);

  return { groups, habits, records };
}

// Global store using React state + localStorage
let _groups: Group[] = [];
let _habits: Habit[] = [];
let _records: HabitRecord[] = [];

function initStore() {
  const storedGroups = loadFromStorage<Group[] | null>(STORAGE_KEYS.groups, null);
  const storedHabits = loadFromStorage<Habit[] | null>(STORAGE_KEYS.habits, null);
  const storedRecords = loadFromStorage<HabitRecord[] | null>(STORAGE_KEYS.records, null);

  if (!storedGroups || !storedHabits) {
    const seed = createSeedData();
    _groups = seed.groups;
    _habits = seed.habits;
    _records = seed.records;
    saveToStorage(STORAGE_KEYS.groups, _groups);
    saveToStorage(STORAGE_KEYS.habits, _habits);
    saveToStorage(STORAGE_KEYS.records, _records);
    console.log('[habitStore] initialized with seed data');
  } else {
    _groups = storedGroups;
    _habits = storedHabits;
    _records = storedRecords || [];
    console.log('[habitStore] loaded from storage', { groups: _groups.length, habits: _habits.length, records: _records.length });
  }
}

initStore();

type Listener = () => void;
const listeners: Set<Listener> = new Set();

function subscribe(fn: Listener) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notify() {
  listeners.forEach((fn) => fn());
}

function persistAll() {
  saveToStorage(STORAGE_KEYS.groups, _groups);
  saveToStorage(STORAGE_KEYS.habits, _habits);
  saveToStorage(STORAGE_KEYS.records, _records);
}

// Store actions
export const habitActions = {
  getGroups: () => _groups.filter((g) => !g.archivedAt).sort((a, b) => a.sortOrder - b.sortOrder),
  getHabits: () => _habits.filter((h) => !h.archivedAt).sort((a, b) => a.sortOrder - b.sortOrder),
  getRecords: () => _records,

  addGroup: (name: string) => {
    const g: Group = { id: generateId(), name, sortOrder: _groups.length };
    _groups = [..._groups, g];
    persistAll();
    notify();
    return g;
  },

  updateGroup: (id: string, updates: Partial<Group>) => {
    _groups = _groups.map((g) => (g.id === id ? { ...g, ...updates } : g));
    persistAll();
    notify();
  },

  deleteGroup: (id: string) => {
    _groups = _groups.map((g) => (g.id === id ? { ...g, archivedAt: new Date().toISOString() } : g));
    persistAll();
    notify();
  },

  addHabit: (habit: Omit<Habit, 'id' | 'createdAt'>) => {
    const h: Habit = { ...habit, id: generateId(), createdAt: new Date().toISOString() };
    _habits = [..._habits, h];
    persistAll();
    notify();
    return h;
  },

  updateHabit: (id: string, updates: Partial<Habit>) => {
    _habits = _habits.map((h) => (h.id === id ? { ...h, ...updates } : h));
    persistAll();
    notify();
  },

  deleteHabit: (id: string) => {
    _habits = _habits.map((h) => (h.id === id ? { ...h, archivedAt: new Date().toISOString() } : h));
    persistAll();
    notify();
  },

  addValue: (habitId: string, date: string, delta: number) => {
    const existing = _records.find((r) => r.habitId === habitId && r.date === date);
    if (existing) {
      _records = _records.map((r) =>
        r.id === existing.id ? { ...r, value: Math.max(0, r.value + delta), updatedAt: new Date().toISOString() } : r
      );
    } else {
      const newRec: HabitRecord = {
        id: generateId(),
        habitId,
        date,
        value: Math.max(0, delta),
        updatedAt: new Date().toISOString(),
        source: 'manual',
      };
      _records = [..._records, newRec];
    }
    persistAll();
    notify();
    console.log('[habitStore] addValue', habitId, date, delta);
  },

  setValue: (habitId: string, date: string, value: number, source: 'manual' | 'retro' = 'manual') => {
    const existing = _records.find((r) => r.habitId === habitId && r.date === date);
    if (existing) {
      if (value <= 0) {
        _records = _records.filter((r) => r.id !== existing.id);
      } else {
        _records = _records.map((r) =>
          r.id === existing.id ? { ...r, value, updatedAt: new Date().toISOString(), source } : r
        );
      }
    } else if (value > 0) {
      const newRec: HabitRecord = {
        id: generateId(),
        habitId,
        date,
        value,
        updatedAt: new Date().toISOString(),
        source,
      };
      _records = [..._records, newRec];
    }
    persistAll();
    notify();
    console.log('[habitStore] setValue', habitId, date, value);
  },
};

// React hook
export function useHabitStore() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const unsub = subscribe(() => setTick((t) => t + 1));
    return unsub;
  }, []);

  const groups = habitActions.getGroups();
  const habits = habitActions.getHabits();
  const records = habitActions.getRecords();

  return { groups, habits, records, tick };
}
