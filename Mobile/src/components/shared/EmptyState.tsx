import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '@/theme/tokens';
import Button from './Button';

type Props = {
  message: string; // elenco vuoto
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
};

export default function EmptyState({ message, loading, error, onRetry }: Props) {
  return (
    <View style={styles.container}>
      {loading ? <ActivityIndicator color={COLORS.primary} /> : null}
      <Text style={[styles.text, !loading && error ? { color: COLORS.red } : null]}>
        {loading ? 'Caricamento…' : error || message}
      </Text>
      {!loading && error && onRetry ? <Button title="Riprova" variant="outline" onPress={onRetry} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', padding: 20, gap: 12 },
  text: { color: COLORS.muted, textAlign: 'center' },
});
