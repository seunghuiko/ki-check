import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, radius, spacing } from '@/theme';

interface Props {
  label: string;
  /** Short note on what happens, e.g. "Nichts wird gesendet". */
  detail: string;
  onPress: () => void;
  disabled?: boolean;
}

/** One of the four equally weighted choices on the check card. */
export function ChoiceButton({ label, detail, onPress, disabled }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}. ${detail}`}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.base, pressed && styles.pressed, disabled && { opacity: 0.35 }]}
    >
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.detail}>{detail}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexBasis: '47%',
    flexGrow: 1,
    minHeight: 76,
    backgroundColor: colors.surface,
    borderRadius: radius.m,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.m,
    gap: 2,
    justifyContent: 'center',
  },
  pressed: { backgroundColor: colors.sunken, borderColor: colors.primary },
  label: { fontSize: 16, fontWeight: '600', color: colors.text },
  detail: { fontSize: 13, color: colors.muted },
});
