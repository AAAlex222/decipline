import { View, Text } from '@tarojs/components';
import type { HomeDayState } from '../types';
import { hexToRgba } from '@/shared/color';
import styles from './WeekStrip.module.scss';

interface WeekStripItem {
  label: string;
  state: HomeDayState;
  value?: number;
}

interface WeekStripProps {
  days: WeekStripItem[];
  color: string;
  habitId?: string;
  onDayPress?: (index: number) => void;
}

function getCellStateClass(state: HomeDayState) {
  if (state === 'complete') return styles.complete;
  if (state === 'partial') return styles.partial;
  if (state === 'disabled') return styles.disabled;
  return styles.empty;
}

export function WeekStrip({ days, color, habitId, onDayPress }: WeekStripProps) {
  return (
    <View className={styles.row}>
      {days.map((day, index) => {
        const isToday = index === days.length - 1;

        return (
          <View key={`${day.label}-${index}`} className={styles.cellWrap}>
            <View
              className={[styles.cell, getCellStateClass(day.state)].join(' ')}
              data-testid={habitId ? `habit-day-${habitId}-${index}` : `habit-day-${index}`}
              style={
                day.state !== 'empty'
                  ? {
                      backgroundColor:
                        day.state === 'complete'
                          ? hexToRgba(color, 0.9)
                          : day.state === 'partial'
                            ? hexToRgba(color, 0.18)
                            : hexToRgba(color, 0.08),
                      borderColor:
                        day.state === 'complete'
                          ? hexToRgba(color, 0.28)
                          : day.state === 'partial'
                            ? hexToRgba(color, 0.2)
                            : 'rgba(255, 255, 255, 0.38)',
                    }
                  : undefined
              }
              onClick={
                isToday
                  ? (event) => {
                      event.stopPropagation()
                      onDayPress?.(index)
                    }
                  : undefined
              }
            >
              <Text className={styles.dayLabel}>{day.label}</Text>
              {day.value !== undefined ? <Text className={styles.value}>{day.value}</Text> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}
