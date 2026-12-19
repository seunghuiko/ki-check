import { router } from 'expo-router';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { useSession } from '@/state/session';
import { colors, spacing } from '@/theme';

/** Screen 1 – Eingabe: a plain chat input. */
export default function InputScreen() {
  const { draft, setDraft, checkCardEnabled, decide } = useSession();
  const empty = draft.trim().length === 0;

  function submit() {
    if (checkCardEnabled) {
      router.push('/pruefkarte');
    } else {
      decide('send');
      router.push('/antwort');
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={100}
    >
      <View style={styles.spacer}>
        <Text style={styles.hint}>Stellen Sie dem KI-Assistenten eine Frage.</Text>
      </View>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={draft}
          onChangeText={setDraft}
          placeholder="Ihre Frage …"
          placeholderTextColor={colors.muted}
          multiline
          accessibilityLabel="Frage eingeben"
        />
        <Button label="Senden" onPress={submit} disabled={empty} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.m },
  spacer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  hint: { color: colors.muted, fontSize: 16, textAlign: 'center' },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.s },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 160,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: spacing.m,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
});
