import { StyleSheet } from 'react-native';
import { COLORS } from '@/theme/tokens';

export { COLORS };

export const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: COLORS.bg },
    listWrap: { flexGrow: 1, padding: 12 },
    row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: COLORS.border },
    leadIconWrap: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    rowTexts: { flex: 1 },
    rowTitle: { color: COLORS.text, fontWeight: '600' },
    rowMeta: { color: COLORS.muted, fontSize: 12 },
    amountPill: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 999,
        minWidth: 70,
        alignItems: 'center',
    },
    amountText: { fontWeight: '700' },
    editBtn: { padding: 6 },

    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderRadius: 12,
        borderWidth: 1,
    },
});

export default styles;
