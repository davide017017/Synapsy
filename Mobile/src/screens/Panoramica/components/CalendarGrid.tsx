import React from 'react';
import { Text, View } from 'react-native';
import { styles } from '../styles';
import type { Day } from '../utils/calendar';
import { dayKey } from '@/utils/format';
import DayCell from './DayCell';

const WEEK_DAYS = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];

interface Props {
    weeks: Day[][];
    data: Record<string, { in: number; out: number }>;
    max: number;
    onPressDay: (d: Date) => void;
}

export default function CalendarGrid({ weeks, data, max, onPressDay }: Props) {
    return (
        <View style={styles.grid}>
            <View style={styles.weekRow}>
                {WEEK_DAYS.map((d) => (
                    <Text key={d} style={styles.weekDay}>
                        {d}
                    </Text>
                ))}
            </View>
            {weeks.map((w, i) => (
                <View key={i} style={styles.weekRow}>
                    {w.map((day) => {
                        const key = dayKey(day.date);
                        const val = data[key] || { in: 0, out: 0 };
                        return (
                            <DayCell
                                key={key}
                                day={day}
                                income={val.in}
                                expense={val.out}
                                max={max}
                                onPress={onPressDay}
                            />
                        );
                    })}
                </View>
            ))}
        </View>
    );
}
