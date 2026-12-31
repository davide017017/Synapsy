import { StyleSheet } from 'react-native';
import { COLORS, TYPE } from '@/theme/tokens';

export { COLORS };

export const styles = StyleSheet.create({
    listWrap: { flexGrow: 1, padding: 12 },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        gap: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderColor: COLORS.border,
    },
    leadIconWrap: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    rowTexts: { flex: 1, minWidth: 0, gap: 2 },
    rowTitle: { color: COLORS.text, fontSize: 15, fontWeight: '600' },
    rowMeta: { color: COLORS.muted, fontSize: 12 },
    rowDate: { ...TYPE.mono, fontSize: 11 },
    amount: { ...TYPE.mono, fontSize: 13, fontWeight: '700' },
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
