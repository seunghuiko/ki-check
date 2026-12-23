import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { buildExport } from '@/lib/study';
import { exportFileName, shareJson } from '@/lib/export';
import { uploadSession } from '@/lib/upload';
import { useStudy } from '@/state/study';
import { colors, spacing, type } from '@/theme';

export default function EndScreen() {
  const study = useStudy();
  const [sending, setSending] = useState(false);
  const session = study.active;

  if (study.online && session) {
    const last = session.uploads?.filter((u) => u.kind === 'final').slice(-1)[0];
    const ok = last?.ok === true;

    async function retry() {
      if (!session) return;
      setSending(true);
      try {
        await uploadSession(session, 'final');
        study.recordUpload({ kind: 'final', at: new Date().toISOString(), ok: true });
      } catch (e) {
        study.recordUpload({ kind: 'final', at: new Date().toISOString(), ok: false, error: e instanceof Error ? e.message : String(e) });
      } finally {
        setSending(false);
      }
    }

    return (
      <View style={styles.container}>
        <Text style={type.title}>Vielen Dank!</Text>
        {ok ? (
          <Text style={type.subtitle}>Ihre Antworten wurden übermittelt. Sie können diese Seite jetzt schließen.</Text>
        ) : (
          <>
            <Text style={type.subtitle}>
              Ihre Antworten konnten noch nicht übermittelt werden{last?.error ? ` (${last.error})` : ''}. Bitte prüfen Sie
              die Internetverbindung und versuchen Sie es erneut.
            </Text>
            <View style={styles.spacer} />
            <Button label={sending ? 'Wird gesendet …' : 'Erneut senden'} disabled={sending} onPress={retry} />
            <Button
              label="Stattdessen als Datei speichern"
              variant="secondary"
              onPress={() => shareJson(`${session.participantId}-${exportFileName()}`, buildExport([session]))}
            />
            <Text style={[type.small, { color: colors.muted }]}>
              Falls es gar nicht klappt: Datei speichern und an die Studienleitung schicken.
            </Text>
          </>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={type.title}>Vielen Dank!</Text>
      <Text style={type.subtitle}>Sie haben alle Aufgaben bearbeitet. Bitte geben Sie das Gerät an die Studienleitung zurück.</Text>
      <View style={styles.spacer} />
      <Button
        label="Zur Studienleitung"
        variant="secondary"
        onPress={() => {
          study.end(false);
          router.replace('/studie');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.m, paddingTop: spacing.xl, gap: spacing.s },
  spacer: { flex: 1 },
});
