import { Redirect, router, Stack, useIsFocused } from 'expo-router';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { HeaderLink } from '@/components/HeaderLink';
import { scenarios } from '@/data/scenarios';
import { QUESTION_INFO } from '@/lib/check';
import { routeForPhase, useSession } from '@/state/session';
import { useStudy } from '@/state/study';
import { colors, radius, spacing, type } from '@/theme';

/** Screen 1 – Eingabe: a plain chat input, plus the list of prepared tasks. */
export default function InputScreen() {
  const { draft, setDraft, scenario, startScenario, checkCardEnabled, decide, reset } = useSession();
  const study = useStudy();
  const empty = draft.trim().length === 0;
  const inStudy = study.phase !== 'idle';
  const focused = useIsFocused();

  if (!study.loaded) return null;
  // Only the visible screen redirects; a hidden one below would navigate a second time.
  if (study.phase !== 'idle' && study.phase !== 'task') return focused ? <Redirect href={routeForPhase(study.phase)} /> : null;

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
      <Stack.Screen
        options={{
          // Participants see no history and no task list; the researcher reaches the study screen via "⋯".
          // Online participants get no researcher access at all.
          headerLeft: inStudy ? undefined : () => <HeaderLink href="/studie" label="Studie" />,
          headerRight: study.online
            ? undefined
            : inStudy
              ? () => <HeaderLink href="/studie" label="⋯" accessibilityLabel="Studienleitung" />
              : () => <HeaderLink href="/verlauf" label="Verlauf" />,
        }}
      />
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
      >
        {inStudy && study.active ? (
          <View style={styles.task}>
            <Text style={type.section}>
              Teil {study.currentTask?.block} · Aufgabe {study.taskIndex + 1} von {study.active.plan.length}
            </Text>
            <Text style={type.body}>{scenario?.task}</Text>
            <Text style={type.small}>Passen Sie die Frage unten an, wenn Sie möchten, und tippen Sie auf „Senden“.</Text>
          </View>
        ) : scenario ? (
          <View style={styles.task}>
            <Text style={type.section}>Aufgabe {scenarios.indexOf(scenario) + 1}</Text>
            <Text style={type.body}>{scenario.task}</Text>
            <Text style={type.small}>Passen Sie die Frage unten an, wenn Sie möchten, und tippen Sie auf „Senden“.</Text>
            <Pressable accessibilityRole="button" onPress={reset} hitSlop={8}>
              <Text style={styles.link}>Andere Aufgabe wählen</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.intro}>
              <Text style={type.title}>Aufgabe wählen</Text>
              <Text style={type.subtitle}>Alle Personen und Daten in den Aufgaben sind erfunden.</Text>
            </View>
            <View style={styles.list}>
              {scenarios.map((s, i) => (
                <Pressable
                  key={s.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Aufgabe ${i + 1}: ${s.task}`}
                  onPress={() => startScenario(s.id)}
                  style={({ pressed }) => [
                    styles.row,
                    i > 0 && styles.rowDivider,
                    pressed && { backgroundColor: colors.sunken },
                  ]}
                >
                  <View style={styles.number}>
                    <Text style={styles.numberText}>{i + 1}</Text>
                  </View>
                  <View style={styles.rowText}>
                    <Text style={styles.rowTitle}>{s.task}</Text>
                    <Text style={type.small}>{QUESTION_INFO[s.questionType].label}</Text>
                  </View>
                  <Text style={styles.chevron}>›</Text>
                </Pressable>
              ))}
            </View>
            <Text style={[type.small, styles.footnote]}>Oder stellen Sie unten eine eigene Frage.</Text>
          </>
        )}
      </ScrollView>

      <View style={styles.inputBar}>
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
  container: { flex: 1 },
  flex: { flex: 1 },
  content: { padding: spacing.m, gap: spacing.m },
  intro: { gap: spacing.xs, marginTop: spacing.s },
  list: {
    backgroundColor: colors.surface,
    borderRadius: radius.m,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.m, paddingVertical: 14, paddingHorizontal: spacing.m },
  rowDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  number: {
    width: 28,
    height: 28,
    borderRadius: radius.round,
    backgroundColor: colors.sunken,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberText: { fontSize: 13, fontWeight: '700', color: colors.primary },
  rowText: { flex: 1, gap: 2 },
  rowTitle: { fontSize: 15, lineHeight: 21, color: colors.text },
  chevron: { fontSize: 22, color: colors.muted },
  footnote: { textAlign: 'center' },
  task: {
    backgroundColor: colors.surface,
    borderRadius: radius.m,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    padding: spacing.m,
    gap: spacing.s,
    marginTop: spacing.s,
  },
  link: { color: colors.primary, fontSize: 15, fontWeight: '600', textDecorationLine: 'underline' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.s,
    padding: spacing.m,
    paddingTop: spacing.s,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  input: {
    flex: 1,
    minHeight: 50,
    maxHeight: 160,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.m,
    paddingHorizontal: spacing.m,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.text,
  },
});
