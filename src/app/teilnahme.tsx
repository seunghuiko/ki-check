import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { config } from '@/lib/config';
import { useStudy } from '@/state/study';
import { colors, radius, spacing, type } from '@/theme';

function Check({ checked, onToggle, label }: { checked: boolean; onToggle: () => void; label: string }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onToggle}
      style={styles.check}
      hitSlop={4}
    >
      <View style={[styles.box, checked && styles.boxChecked]}>{checked && <Text style={styles.tick}>✓</Text>}</View>
      <Text style={[type.body, styles.flex]}>{label}</Text>
    </Pressable>
  );
}

/** Online study: information and consent (short version of docs/pilot/02-information-einwilligung.md). */
export default function ConsentScreen() {
  const study = useStudy();
  const [agree, setAgree] = useState(false);
  const [adult, setAdult] = useState(false);
  const [leaving, setLeaving] = useState(false);

  if (!study.loaded || leaving) return null;
  if (study.phase !== 'consent' || !study.active) return <Redirect href="/" />;

  return (
    <ScrollView contentContainerStyle={styles.container} contentInsetAdjustmentBehavior="automatic">
      <View style={styles.intro}>
        <Text style={type.title}>Willkommen bei KI-Check</Text>
        <Text style={type.subtitle}>
          Eine Studie dazu, wie Menschen entscheiden, was sie einem KI-Assistenten schicken. Dauer: etwa 30–40 Minuten,
          am besten auf dem Smartphone.
        </Text>
      </View>

      <Card title="Was passiert?">
        <Text style={type.body}>
          Sie bearbeiten 12 kurze Aufgaben, bei denen Sie einen KI-Assistenten um Hilfe bitten, und füllen dazwischen
          kurze Fragebögen aus.
        </Text>
        <Text style={type.body}>
          Alle Personen, Adressen, Nummern und Gesundheitsangaben in den Aufgaben sind erfunden. Bitte geben Sie keine
          echten Daten über sich oder andere ein. Die Antworten in der App sind vorbereitet und kommen nicht von einer
          echten KI.
        </Text>
      </Card>

      <Card title="Welche Daten werden gespeichert?">
        <Text style={type.body}>
          Ihre Entscheidungen in der App (z. B. senden oder bearbeiten), der Text der fiktiven Fragen, Zeitpunkte, Ihre
          Bewertungen und Fragebogenantworten sowie die Bildschirmgröße. Kein Name, keine E-Mail-Adresse.
        </Text>
        <Text style={type.body}>
          Die Daten tragen nur Ihr Kürzel ({study.active.participantId}) und werden in einer Datenbank des Anbieters
          Supabase mit Servern in der EU gespeichert, nur für diese Studie verwendet und bis spätestens {config.deleteBy}{' '}
          gelöscht oder vollständig anonymisiert. Ein Zwischenstand wird nach Teil 1 übermittelt, der Rest am Ende.
          Ergebnisse werden nur zusammengefasst veröffentlicht.
        </Text>
      </Card>

      <Card title="Ihre Rechte">
        <Text style={type.body}>
          Die Teilnahme ist freiwillig. Sie können jederzeit abbrechen, indem Sie die Seite schließen. Sie können Ihre
          Einwilligung jederzeit widerrufen; nennen Sie dazu Ihr Kürzel. Sie haben das Recht auf Auskunft, Berichtigung,
          Löschung und Beschwerde bei einer Datenschutz-Aufsichtsbehörde. Rechtsgrundlage ist Ihre Einwilligung (Art. 6
          Abs. 1 lit. a DSGVO).
        </Text>
        <Text style={type.body}>Kontakt: {config.contact}</Text>
      </Card>

      <View style={styles.checks}>
        <Check checked={adult} onToggle={() => setAdult(!adult)} label="Ich bin mindestens 18 Jahre alt." />
        <Check
          checked={agree}
          onToggle={() => setAgree(!agree)}
          label="Ich habe die Informationen gelesen und bin mit der Teilnahme und der Verarbeitung meiner Daten einverstanden."
        />
      </View>

      <Button
        label="Teilnehmen"
        disabled={!agree || !adult}
        onPress={() => {
          setLeaving(true);
          study.giveConsent();
          router.replace('/fragebogen');
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.m, gap: spacing.m, paddingBottom: spacing.xl },
  intro: { gap: spacing.xs, marginTop: spacing.s },
  checks: { gap: spacing.m, marginTop: spacing.s },
  check: { flexDirection: 'row', gap: spacing.m, alignItems: 'flex-start' },
  flex: { flex: 1 },
  box: {
    width: 26,
    height: 26,
    borderRadius: radius.s,
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  boxChecked: { backgroundColor: colors.primary },
  tick: { color: colors.onPrimary, fontSize: 16, fontWeight: '700' },
});
