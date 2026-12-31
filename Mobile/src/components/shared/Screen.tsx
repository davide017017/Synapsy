import React from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '@/theme/tokens';

const CELL = 56; // stesso passo della griglia "Terminal Grid" della PWA

export const GridBackground = React.memo(function GridBackground() {
  const { width, height } = useWindowDimensions();
  const lines = (size: number) => Array.from({ length: Math.floor(size / CELL) }, (_, i) => (i + 1) * CELL);
  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} pointerEvents="none">
      {lines(width).map((left) => (
        <View key={`v${left}`} style={[styles.line, { left, top: 0, bottom: 0, width: 1 }]} />
      ))}
      {lines(height).map((top) => (
        <View key={`h${top}`} style={[styles.line, { top, left: 0, right: 0, height: 1 }]} />
      ))}
    </View>
  );
});

// safeTop={false} quando la schermata ha già un header
export default function Screen({ children, safeTop = true }: React.PropsWithChildren<{ safeTop?: boolean }>) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <GridBackground />
      <View style={{ flex: 1, paddingTop: safeTop ? insets.top : 0 }}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  line: { position: 'absolute', backgroundColor: 'rgba(255,255,255,0.04)' },
});
