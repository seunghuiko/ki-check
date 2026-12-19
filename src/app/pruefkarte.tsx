import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { MarkedText } from '@/components/MarkedText';
import { PII_LABEL, QUESTION_INFO } from '@/lib/check';
import { useSession } from '@/state/session';
import { colors, highlight, spacing } from '@/theme';

/** Screen 2 – Prüfkarte (core): personal data, question type, trust hint, four choices. */
export default function CheckCardScreen() {
  const { draft, check, decide, reset } = useSession();
  const info = QUESTION_INFO[check.questionType];
  const risk = highlight.risk[info.risk];
  const hasPii = check.findings.length > 0;
  const types = [...new Set(check.findings.map((f) => f.type))];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card title="Ihre Frage">
        <MarkedText text={draft} findings={check.findings} />
      </Card>

      <Card title="Persönliche Daten">
        {hasPii ? (
          <>
            <Text style={styles.body}>
              {check.findings.length === 1
                ? '1 persönliche Angabe gefunden:'
                : `${check.findings.length} persönliche Angaben gefunden:`}
            </Text>
            <View style={styles.chips}>
              {types.map((t) => (
                <Chip key={t} label={PII_LABEL[t]} background={highlight.piiBackground} color={highlight.piiText} />
              ))}
            </View>
          </>
        ) : (
          <Text style={styles.body}>Keine persönlichen Daten gefunden.</Text>
        )}
      </Card>

      <Card title="Fragetyp und Vertrauenshinweis">
        <View style={styles.chips}>
          <Chip label={info.label} background={risk.background} color={risk.text} />
        </View>
        <Text style={styles.body}>{info.hint}</Text>
      </Card>

      <View style={styles.actions}>
        <Button
          label="Senden"
          onPress={() => {
            decide('send');
            router.replace('/antwort');
          }}
        />
        <Button
          label="Anonymisiert senden"
          disabled={!hasPii}
          onPress={() => {
            decide('send_anonymized');
            router.replace('/antwort');
          }}
        />
        <Button
          label="Bearbeiten"
          variant="secondary"
          onPress={() => {
            decide('edit');
            router.back();
          }}
        />
        <Button
          label="Selbst recherchieren"
          variant="secondary"
          onPress={() => {
            decide('self_research');
            reset();
            router.dismissTo('/');
          }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.m, gap: spacing.m },
  body: { fontSize: 15, lineHeight: 22, color: colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s },
  actions: { gap: spacing.s, marginTop: spacing.s },
});
