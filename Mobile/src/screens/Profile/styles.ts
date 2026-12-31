import { StyleSheet } from 'react-native';
import { COLORS } from '@/theme/tokens';

export { COLORS };

export const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: COLORS.bg },
    content: { padding: 16, gap: 16 },
    title: { color: COLORS.primary, fontSize: 22, fontWeight: '800', textAlign: 'center' },
    banner: { padding: 12, borderRadius: 12, backgroundColor: '#fef9c3' },
    bannerText: { color: '#854d0e', textAlign: 'center', fontSize: 14, fontWeight: '600' },
    avatarBtn: {
        alignSelf: 'center',
        width: 88,
        height: 88,
        borderRadius: 44,
        borderWidth: 2,
        borderColor: COLORS.primary,
        backgroundColor: COLORS.greenSoft,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: { color: COLORS.primary, fontSize: 38, fontWeight: '800' },
    section: {
        paddingHorizontal: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.card,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderColor: COLORS.border,
    },
    rowLabel: { width: 90, color: COLORS.muted, fontSize: 14 },
    rowValue: { flex: 1, color: COLORS.text, fontSize: 15 },
    rowInput: {
        flex: 1,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 6,
        backgroundColor: COLORS.bg,
        color: COLORS.text,
        fontSize: 14,
    },
    rowActions: { flexDirection: 'row', gap: 6, marginLeft: 8 },
});

export default styles;
