import { StyleSheet } from 'react-native';
import { COLORS, TYPE } from '@/theme/tokens';

export { COLORS };

export const styles = StyleSheet.create({
    content: { padding: 16, gap: 16 },
    title: { color: COLORS.primary, fontSize: 22, fontWeight: '800', textAlign: 'center' },
    subtitle: { ...TYPE.mono, color: COLORS.muted, fontSize: 11, textAlign: 'center', marginTop: 4 },
    banner: { padding: 12, borderRadius: 12, backgroundColor: '#fef9c3' },
    bannerText: { color: '#854d0e', textAlign: 'center', fontSize: 14, fontWeight: '600' },
    avatar: {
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
        paddingVertical: 0,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderColor: COLORS.border,
    },
    rowLabel: { ...TYPE.label, width: 96 },
    rowValue: { flex: 1, color: COLORS.text, fontSize: 15 },
});

export default styles;
