import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { useSession } from '@/state/session';
import { colors, spacing } from '@/theme';

/** Screen 2 – Prüfkarte (core): personal data, question type, trust hint, four choices. */
export default function CheckCardScreen() {
  const { draft, decide, reset } = useSession();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card title="Ihre Frage">
        <Text style={styles.body}>{draft}</Text>
      </Card>

      {/* Step 2: dummy findings; step 4: regex + LLM classification. */}
      <Card title="Persönliche Daten">
        <Text style={styles.placeholder}>Noch keine Prüfung – Platzhalter.</Text>
      </Card>

      {/* Step 2: question type + trust hint, e.g. "Faktenfrage → Quelle prüfen". */}
      <Card title="Fragetyp und Vertrauenshinweis">
        <Text style={styles.placeholder}>Noch keine Einschätzung – Platzhalter.</Text>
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
  body: { fontSize: 16, color: colors.text },
  placeholder: { fontSize: 15, color: colors.muted, fontStyle: 'italic' },
  actions: { gap: spacing.s, marginTop: spacing.s },
});
