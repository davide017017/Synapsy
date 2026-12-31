import React from "react";
import { Pressable, Text, StyleSheet, StyleProp, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/theme/tokens";

type Props = {
    title: string;
    onPress: () => void;
    icon?: React.ComponentProps<typeof Ionicons>["name"];
    variant?: "primary" | "outline" | "success" | "danger";
    disabled?: boolean;
    style?: StyleProp<ViewStyle>;
};

const VARIANTS = {
    primary: { label: COLORS.onPrimary, border: COLORS.greenBorder, bg: [COLORS.primary, COLORS.primaryDark] },
    outline: { label: COLORS.text, border: COLORS.border, bg: [COLORS.card, COLORS.card] },
    success: { label: COLORS.green, border: COLORS.greenBorder, bg: [COLORS.greenSoft, COLORS.greenSoft] },
    danger: { label: COLORS.red, border: COLORS.redBorder, bg: [COLORS.redSoft, COLORS.redSoft] },
} as const;

export default function Button({ title, onPress, icon, variant = "primary", disabled, style }: Props) {
    const { label, border, bg } = VARIANTS[variant];

    return (
        <Pressable
            onPress={onPress}
            disabled={disabled}
            style={({ pressed }) => [{ opacity: disabled ? 0.6 : pressed ? 0.85 : 1 }, style]}
            accessibilityRole="button"
            accessibilityLabel={title}
            accessibilityState={{ disabled }}
        >
            <LinearGradient colors={bg} style={[styles.btn, { borderColor: border }]}>
                {icon ? <Ionicons name={icon} size={18} color={label} /> : null}
                <Text style={[styles.label, { color: label }]}>{title}</Text>
            </LinearGradient>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    btn: {
        minHeight: 46,
        paddingHorizontal: 16,
        borderRadius: 12,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        gap: 8,
    },
    label: { fontWeight: "700", fontSize: 14 },
});
