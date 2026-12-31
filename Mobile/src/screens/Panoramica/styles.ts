import { StyleSheet } from 'react-native';
import { COLORS } from '@/theme/tokens';

export { COLORS };

export const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: COLORS.bg },
    content: { padding: 12, gap: 12 },
    header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    headerBtn: {
        minHeight: 36,
        minWidth: 36,
        paddingHorizontal: 8,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 8,
    },
    monthLabel: { flex: 1, color: COLORS.text, fontSize: 18, fontWeight: '700', textAlign: 'center' },
    grid: { gap: 4 },
    weekRow: { flexDirection: 'row', gap: 4 },
    weekDay: { flex: 1, color: COLORS.muted, fontSize: 11, fontWeight: '600', textAlign: 'center' },
    dayCell: {
        flex: 1,
        height: 50,
        padding: 4,
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 6,
    },
    dayLabel: { color: COLORS.text, fontSize: 12 },
    bars: { flexDirection: 'row', width: '100%', gap: 2, alignItems: 'flex-end' },
    barIn: { flex: 1, backgroundColor: COLORS.green, borderRadius: 2 },
    barOut: { flex: 1, backgroundColor: COLORS.red, borderRadius: 2 },
    today: { borderWidth: 2, borderColor: COLORS.primary, padding: 3 },
    outMonth: { opacity: 0.3 },
    totals: { flexDirection: 'row', gap: 8 },
    totalCard: {
        flex: 1,
        minWidth: 0,
        padding: 10,
        gap: 4,
        alignItems: 'center',
        backgroundColor: COLORS.card,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 12,
    },
    totalLabel: { color: COLORS.muted, fontSize: 12 },
    totalValue: { fontSize: 14, fontWeight: '800' },
    card: {
        padding: 12,
        backgroundColor: COLORS.card,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 12,
    },
    cardTitle: { color: COLORS.primary, fontSize: 14, fontWeight: '700' },
    empty: { color: COLORS.muted, textAlign: 'center', paddingVertical: 16 },
});

export default styles;
