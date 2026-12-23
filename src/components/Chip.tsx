import { StyleSheet, Text, View } from 'react-native';

import { radius, spacing } from '@/theme';

export function Chip({ label, background, color }: { label: string; background: string; color: string }) {
  return (
    <View style={[styles.chip, { backgroundColor: background }]}>
      <Text style={[styles.label, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { alignSelf: 'flex-start', borderRadius: radius.round, paddingHorizontal: spacing.s + 2, paddingVertical: 3 },
  label: { fontSize: 12, fontWeight: '600', letterSpacing: 0.2 },
});
