import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { styles, COLORS } from '../styles';

interface Props {
    label: string;
    onPrev: () => void;
    onNext: () => void;
    onToday: () => void;
}

export default function Header({ label, onPrev, onNext, onToday }: Props) {
    return (
        <View style={styles.header}>
            <Pressable onPress={onPrev} style={styles.headerBtn} accessibilityLabel="Mese precedente">
                <Ionicons name="chevron-back" size={20} color={COLORS.text} />
            </Pressable>
            <Text style={styles.monthLabel}>{label}</Text>
            <Pressable onPress={onNext} style={styles.headerBtn} accessibilityLabel="Mese successivo">
                <Ionicons name="chevron-forward" size={20} color={COLORS.text} />
            </Pressable>
            <Pressable onPress={onToday} style={styles.headerBtn}>
                <Text style={{ color: COLORS.muted, fontSize: 12 }}>Oggi</Text>
            </Pressable>
        </View>
    );
}
