import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { COLORS, TYPE } from '@/theme/tokens';

type Props = {
  children: React.ReactNode;
  title?: string;
  style?: StyleProp<ViewStyle>;
};

const Card: React.FC<Props> = ({ children, title, style }) => (
  <View style={[styles.card, style]}>
    {title ? <Text style={styles.title}>{title}</Text> : null}
    {children}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  title: { ...TYPE.label, color: COLORS.primary, marginBottom: 6 },
});

export default Card;
