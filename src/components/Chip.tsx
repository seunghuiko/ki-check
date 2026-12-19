import { StyleSheet, Text, View } from 'react-native';

import { spacing } from '@/theme';

export function Chip({ label, background, color }: { label: string; background: string; color: string }) {
  return (
    <View style={[styles.chip, { backgroundColor: background }]}>
      <Text style={[styles.label, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { borderRadius: 999, paddingHorizontal: spacing.s + 2, paddingVertical: spacing.xs },
  label: { fontSize: 13, fontWeight: '600' },
});
