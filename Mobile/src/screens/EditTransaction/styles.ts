import { StyleSheet } from 'react-native';
import { COLORS } from '@/theme/tokens';

export { COLORS };

export const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: COLORS.bg, padding: 12 },
    card: {
        backgroundColor: COLORS.card,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 12,
        padding: 14,
        gap: 10,
    },

    title: { color: COLORS.text, fontWeight: '800', fontSize: 18 },
    subtitle: { color: COLORS.muted, fontSize: 12 },

    headerRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
    categoryBadge: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },

    label: { color: COLORS.muted, fontSize: 12, marginTop: 2 },

    input: {
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 10,
        backgroundColor: COLORS.bg,
        color: COLORS.text,
        fontSize: 14,
    },

    selectBtn: {
        height: 44,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.bg,
        paddingHorizontal: 12,
        alignItems: 'center',
        flexDirection: 'row',
        gap: 10,
    },
    selectText: { color: COLORS.text, flex: 1 },

    catRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 10,
        paddingHorizontal: 4,
        borderRadius: 10,
    },
});

export default styles;
