import { router } from 'expo-router';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { scenarios } from '@/data/scenarios';
import { useSession } from '@/state/session';
import { colors, spacing } from '@/theme';

/** Screen 1 – Eingabe: a plain chat input, plus the list of prepared tasks. */
export default function InputScreen() {
  const { draft, setDraft, scenario, startScenario, checkCardEnabled, decide, reset } = useSession();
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
      <ScrollView style={styles.flex} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {scenario ? (
          <View style={styles.task}>
            <Text style={styles.taskLabel}>Aufgabe {scenarios.indexOf(scenario) + 1}</Text>
            <Text style={styles.taskText}>{scenario.task}</Text>
            <Pressable accessibilityRole="button" onPress={reset}>
              <Text style={styles.link}>Andere Aufgabe wählen</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <Text style={styles.heading}>Aufgabe wählen</Text>
            <Text style={styles.hint}>Oder stellen Sie unten eine eigene Frage.</Text>
            {scenarios.map((s, i) => (
              <Pressable
                key={s.id}
                accessibilityRole="button"
                onPress={() => startScenario(s.id)}
                style={({ pressed }) => [styles.item, pressed && { opacity: 0.7 }]}
              >
                <Text style={styles.taskLabel}>Aufgabe {i + 1}</Text>
                <Text style={styles.itemText}>{s.task}</Text>
              </Pressable>
            ))}
          </>
        )}
      </ScrollView>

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
  container: { flex: 1, padding: spacing.m, gap: spacing.s },
  flex: { flex: 1 },
  content: { gap: spacing.s, paddingBottom: spacing.s },
  heading: { fontSize: 20, fontWeight: '700', color: colors.text },
  hint: { color: colors.muted, fontSize: 15, marginBottom: spacing.xs },
  item: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.m,
    gap: spacing.xs,
  },
  itemText: { fontSize: 15, color: colors.text },
  task: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 12,
    padding: spacing.m,
    gap: spacing.xs,
  },
  taskLabel: { fontSize: 13, fontWeight: '700', color: colors.primary },
  taskText: { fontSize: 16, color: colors.text },
  link: { color: colors.primary, fontSize: 15, marginTop: spacing.xs },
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
