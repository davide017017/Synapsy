import React from 'react';
import { View, Text } from 'react-native';
import { styles } from '../styles';

interface Props {
    label: string;
    value?: string;
    last?: boolean;
}

export default function Row({ label, value, last }: Props) {
    return (
        <View style={[styles.row, last && { borderBottomWidth: 0 }]}>
            <Text style={styles.rowLabel}>{label}</Text>
            <Text style={styles.rowValue}>{value || '—'}</Text>
        </View>
    );
}
