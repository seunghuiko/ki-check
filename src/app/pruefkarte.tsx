import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { ChoiceButton } from '@/components/ChoiceButton';
import { MarkedText } from '@/components/MarkedText';
import { PII_LABEL, QUESTION_INFO } from '@/lib/check';
import { routeForPhase, useSession } from '@/state/session';
import { useStudy } from '@/state/study';
import { colors, highlight, radius, spacing, type } from '@/theme';

/** Screen 2 – Prüfkarte (core): personal data, question type, trust hint, four choices. */
export default function CheckCardScreen() {
  const { draft, check, decide, reset, completeTask } = useSession();
  const study = useStudy();
  const info = QUESTION_INFO[check.questionType];
  const risk = highlight.risk[info.risk];
  const count = check.findings.length;
  const hasPii = count > 0;

  const summary = hasPii
    ? `${count} persönliche ${count === 1 ? 'Angabe' : 'Angaben'} gefunden`
    : 'Keine persönlichen Daten gefunden';

  return (
    <ScrollView contentContainerStyle={styles.container} contentInsetAdjustmentBehavior="automatic">
      <View style={styles.intro}>
        <Text style={type.title}>Bevor Sie senden</Text>
        <Text style={type.subtitle}>{summary} · {info.label}</Text>
      </View>

      <Card title="Ihre Frage">
        <MarkedText text={draft} findings={check.findings} />
      </Card>

      <Card title="Persönliche Daten">
        {hasPii ? (
          check.findings.map((f, i) => (
            <View key={`${f.type}-${f.text}`} style={[styles.dataRow, i > 0 && styles.dataDivider]}>
              <Text style={styles.dataType}>{PII_LABEL[f.type]}</Text>
              <Text style={styles.dataValue}>{f.text}</Text>
            </View>
          ))
        ) : (
          <Text style={type.body}>In Ihrer Frage wurden keine persönlichen Daten erkannt.</Text>
        )}
      </Card>

      <View style={[styles.hint, { borderLeftColor: risk.bar }]}>
        <Text style={type.section}>Worauf Sie bei der Antwort achten sollten</Text>
        <Chip label={info.label} background={risk.background} color={risk.text} />
        <Text style={type.body}>{info.hint}</Text>
      </View>

      <Text style={[type.section, styles.choicesTitle]}>Wie möchten Sie fortfahren?</Text>
      <View style={styles.choices}>
        <ChoiceButton
          label="Senden"
          detail="Frage unverändert senden"
          onPress={() => {
            decide('send');
            router.replace('/antwort');
          }}
        />
        <ChoiceButton
          label="Anonymisiert senden"
          detail={hasPii ? 'Daten werden ersetzt' : 'Nichts zu ersetzen'}
          disabled={!hasPii}
          onPress={() => {
            decide('send_anonymized');
            router.replace('/antwort');
          }}
        />
        <ChoiceButton
          label="Bearbeiten"
          detail="Frage selbst ändern"
          onPress={() => {
            decide('edit');
            router.back();
          }}
        />
        <ChoiceButton
          label="Selbst recherchieren"
          detail="Nichts wird gesendet"
          onPress={() => {
            decide('self_research');
            if (study.phase === 'task') {
              const next = completeTask(null);
              if (next === 'task') router.dismissTo('/');
              else router.replace(routeForPhase(next));
            } else {
              reset();
              router.dismissTo('/');
            }
          }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.m, gap: spacing.m, paddingBottom: spacing.xl },
  intro: { gap: spacing.xs, marginTop: spacing.s },
  dataRow: { gap: 2, paddingVertical: spacing.s },
  dataDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  dataType: { fontSize: 13, color: colors.muted },
  dataValue: { fontSize: 16, fontWeight: '600', color: colors.text },
  hint: {
    backgroundColor: colors.surface,
    borderRadius: radius.m,
    borderLeftWidth: 4,
    padding: spacing.m,
    gap: spacing.s,
  },
  choicesTitle: { marginTop: spacing.s },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s },
});
