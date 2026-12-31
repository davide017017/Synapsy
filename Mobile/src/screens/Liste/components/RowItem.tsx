import React from 'react';
import { Pressable, StyleProp, Text, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Transaction } from '@/features/transactions/types';
import { renderCategoryIcon } from '@/utils/categoryIcons';
import { readableColor, withAlpha } from '@/utils/color';
import { formatDate, formatSigned } from '@/utils/format';
import { styles, COLORS } from '../styles';

interface Props {
    item: Transaction;
    onPress?: () => void;
    onActions?: () => void;
    style?: StyleProp<ViewStyle>;
}

const RowItem = React.memo(({ item, onPress, onActions, style }: Props) => {
    const isExpense = item.type === 'spesa';
    const typeColor = isExpense ? COLORS.red : COLORS.green;
    const color = readableColor(item.category?.color, typeColor);
    const content = (
        <>
            <View style={[styles.leadIconWrap, { backgroundColor: withAlpha(color, 0.15) }]}>
                {renderCategoryIcon(item.category?.icon, { size: 18, color, nameHint: item.category?.name })}
            </View>
            <View style={styles.rowTexts}>
                <Text style={styles.rowTitle} numberOfLines={1}>
                    {item.description || (isExpense ? 'Spesa' : 'Entrata')}
                </Text>
                <Text style={styles.rowMeta} numberOfLines={1}>
                    <Text style={styles.rowDate}>{formatDate(item.date)}</Text> · {item.category?.name || '—'}
                </Text>
            </View>
            <Text style={[styles.amount, { color: typeColor }]} numberOfLines={1}>
                {formatSigned(item.type, item.amount)}
            </Text>
            {onActions ? (
                <Pressable
                    onPress={onActions}
                    style={styles.editBtn}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel="Azioni"
                >
                    <Ionicons name="ellipsis-vertical" size={16} color={COLORS.muted} />
                </Pressable>
            ) : null}
        </>
    );

    // Senza onPress la riga non è un pulsante: così "Azioni" resta raggiungibile da VoiceOver
    if (!onPress) return <View style={[styles.row, style]}>{content}</View>;
    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [styles.row, style, pressed && { opacity: 0.8 }]}
            accessibilityRole="button"
        >
            {content}
        </Pressable>
    );
});

export default RowItem;
