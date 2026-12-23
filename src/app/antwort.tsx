import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { routeForPhase, useSession } from '@/state/session';
import { useStudy } from '@/state/study';
import { colors, spacing } from '@/theme';
import type { TrustRating } from '@/types';

const RATINGS: TrustRating[] = [1, 2, 3, 4, 5];

/** Screen 3 – Antwort: the chatbot answer plus a 1–5 trust rating. */
export default function AnswerScreen() {
  const { current, rateTrust, reset, completeTask } = useSession();
  const study = useStudy();
  const inStudy = study.phase === 'task';

  if (!current) {
    return (
      <View style={styles.container}>
        <Text style={styles.body}>Keine Antwort vorhanden.</Text>
        <Button label="Neue Frage" onPress={() => router.dismissTo('/')} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container} contentInsetAdjustmentBehavior="automatic">
      <Card title={current.decision === 'send_anonymized' ? 'Gesendet (anonymisiert)' : 'Gesendet'}>
        <Text style={styles.body}>{current.sent}</Text>
      </Card>

      <Card title="Antwort">
        <Text style={styles.body}>{current.answer}</Text>
      </Card>

      <Card title="Wie sehr vertrauen Sie dieser Antwort?">
        <View style={styles.scale} accessibilityRole="radiogroup">
          {RATINGS.map((r) => {
            const selected = current.trust === r;
            return (
              <Pressable
                key={r}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={`${r} von 5`}
                onPress={() => rateTrust(current.id, r)}
                style={[styles.option, selected && styles.optionSelected]}
              >
                <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{r}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.scaleLabels}>
          <Text style={styles.scaleLabel}>gar nicht</Text>
          <Text style={styles.scaleLabel}>voll und ganz</Text>
        </View>
      </Card>

      <Button
        label={inStudy ? 'Weiter' : 'Neue Frage'}
        disabled={current.trust === undefined}
        onPress={() => {
          if (inStudy) {
            const next = completeTask(current.trust ?? null);
            if (next === 'task') router.dismissTo('/');
            else router.replace(routeForPhase(next));
          } else {
            reset();
            router.dismissTo('/');
          }
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.m, gap: spacing.m },
  body: { fontSize: 16, color: colors.text },
  scale: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.s },
  option: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  optionText: { fontSize: 16, fontWeight: '600', color: colors.text },
  optionTextSelected: { color: colors.onPrimary },
  scaleLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  scaleLabel: { fontSize: 13, color: colors.muted },
});
