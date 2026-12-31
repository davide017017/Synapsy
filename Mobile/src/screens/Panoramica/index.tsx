import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTransactions } from '@/context/TransactionsContext';
import RowItem from '../Liste/components/RowItem';
import { eur } from '../Liste/utils';
import CalendarGrid from './components/CalendarGrid';
import Header from './components/Header';
import { styles, COLORS } from './styles';
import { dayKey, monthMatrix } from './utils/calendar';

function Total({ label, value, color }: { label: string; value: number; color: string }) {
    return (
        <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>{label}</Text>
            <Text style={[styles.totalValue, { color }]} numberOfLines={1} adjustsFontSizeToFit>
                {eur(value)}
            </Text>
        </View>
    );
}

export default function Panoramica() {
    const { items } = useTransactions();
    const insets = useSafeAreaInsets();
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
        Alert.alert(d.toLocaleDateString('it-IT'), `Entrate: ${eur(val.in)}\nSpese: ${eur(val.out)}`);
    };

    return (
        <View style={[styles.root, { paddingTop: insets.top }]}>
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

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Transazioni del mese</Text>
                    {monthItems.length ? (
                        monthItems.map((tx) => <RowItem key={`${tx.type}-${tx.id}`} item={tx} />)
                    ) : (
                        <Text style={styles.empty}>Nessuna transazione questo mese</Text>
                    )}
                </View>
            </ScrollView>
        </View>
    );
}
