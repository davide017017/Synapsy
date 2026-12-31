import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { useTransactions } from '@/context/TransactionsContext';
import RowItem from '../Liste/components/RowItem';
import Card from '@/components/shared/Card';
import EmptyState from '@/components/shared/EmptyState';
import Screen from '@/components/shared/Screen';
import { dayKey, formatDate, formatEur } from '@/utils/format';
import CalendarGrid from './components/CalendarGrid';
import Header from './components/Header';
import { styles, COLORS } from './styles';
import { monthMatrix } from './utils/calendar';

function Total({ label, value, color }: { label: string; value: number; color: string }) {
    return (
        <Card style={styles.totalCard}>
            <Text style={styles.totalLabel}>{label}</Text>
            <Text style={[styles.totalValue, { color }]} numberOfLines={1} adjustsFontSizeToFit>
                {formatEur(value)}
            </Text>
        </Card>
    );
}

export default function Panoramica() {
    const { items, loading, error, refresh } = useTransactions();
    const [current, setCurrent] = useState(new Date());

    const year = current.getFullYear();
    const month = current.getMonth();
    const weeks = useMemo(() => monthMatrix(year, month), [year, month]);

    const { monthItems, data, max, totalIn, totalOut } = useMemo(() => {
        // Le date arrivano dal backend come YYYY-MM-DD…: si confronta il giorno testuale, senza fusi orari
        const prefix = dayKey(new Date(year, month, 1)).slice(0, 7);
        const inMonth = items
            .filter((tx) => tx.date.startsWith(prefix))
            .sort((a, b) => b.date.localeCompare(a.date));

        const days: Record<string, { in: number; out: number }> = {};
        let sumIn = 0;
        let sumOut = 0;
        inMonth.forEach((tx) => {
            const key = tx.date.slice(0, 10);
            if (!days[key]) days[key] = { in: 0, out: 0 };
            if (tx.type === 'entrata') {
                days[key].in += tx.amount;
                sumIn += tx.amount;
            } else {
                days[key].out += tx.amount;
                sumOut += tx.amount;
            }
        });
        const maxVal = Math.max(0, ...Object.values(days).flatMap((v) => [v.in, v.out]));
        return { monthItems: inMonth, data: days, max: maxVal, totalIn: sumIn, totalOut: sumOut };
    }, [items, month, year]);

    const monthName = new Date(year, month, 1).toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
    const label = monthName.charAt(0).toUpperCase() + monthName.slice(1);

    const changeMonth = (delta: number) => setCurrent(new Date(year, month + delta, 1));

    const showDay = (d: Date) => {
        const val = data[dayKey(d)] ?? { in: 0, out: 0 };
        Alert.alert(formatDate(dayKey(d)), `Entrate: ${formatEur(val.in)}\nSpese: ${formatEur(val.out)}`);
    };

    return (
        <Screen>
            <ScrollView contentContainerStyle={styles.content}>
                <Header
                    label={label}
                    onPrev={() => changeMonth(-1)}
                    onNext={() => changeMonth(1)}
                    onToday={() => setCurrent(new Date())}
                />
                <CalendarGrid weeks={weeks} data={data} max={max} onPressDay={showDay} />

                <View style={styles.totals}>
                    <Total label="Entrate" value={totalIn} color={COLORS.green} />
                    <Total label="Spese" value={totalOut} color={COLORS.red} />
                    <Total label="Saldo" value={totalIn - totalOut} color={COLORS.text} />
                </View>

                <Card title="Transazioni del mese">
                    {monthItems.length ? (
                        monthItems.map((tx, i) => (
                            <RowItem
                                key={`${tx.type}-${tx.id}`}
                                item={tx}
                                style={i === monthItems.length - 1 ? styles.lastRow : undefined}
                            />
                        ))
                    ) : (
                        <EmptyState
                            message="Nessuna transazione questo mese"
                            loading={loading}
                            error={error}
                            onRetry={refresh}
                        />
                    )}
                </Card>
            </ScrollView>
        </Screen>
    );
}
