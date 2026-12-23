import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { confirm } from '@/lib/confirm';
import { exportFileName, shareJson } from '@/lib/export';
import { assignment, buildExport, CONDITION_LABEL, participantNumber } from '@/lib/study';
import { useSession } from '@/state/session';
import { useStudy } from '@/state/study';
import { colors, radius, spacing, type } from '@/theme';

/** For the researcher: start a session for a participant, export or delete the data. */
export default function StudyScreen() {
  const study = useStudy();
  const { reset } = useSession();
  const nextNumber = study.sessions.length + 1;
  const [participantId, setParticipantId] = useState(`P${String(nextNumber).padStart(2, '0')}`);
  const [message, setMessage] = useState<string | undefined>();

  const n = participantNumber(participantId);
  const plan = n === undefined ? undefined : assignment(n);
  const usedBefore = study.sessions.some((s) => s.participantId === participantId.trim());
  const finished = study.sessions.filter((s) => s.finishedAt && !s.aborted).length;

  async function start() {
    if (usedBefore && !(await confirm('ID schon vergeben', `${participantId} hat bereits eine Sitzung. Trotzdem starten?`, 'Starten'))) return;
    reset();
    study.start(participantId);
    router.dismissTo('/');
  }

  async function abort() {
    if (!(await confirm('Sitzung abbrechen?', 'Die bisherigen Daten bleiben gespeichert und werden als abgebrochen markiert.', 'Abbrechen'))) return;
    study.end(true);
    reset();
  }

  async function exportData() {
    try {
      await shareJson(exportFileName(), buildExport(study.sessions));
      setMessage(undefined);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Export fehlgeschlagen.');
    }
  }

  async function clearAll() {
    if (!(await confirm('Alle Daten löschen?', 'Exportieren Sie die Daten vorher. Das Löschen kann nicht rückgängig gemacht werden.', 'Löschen'))) return;
    study.clearAll();
    reset();
  }

  return (
    <ScrollView contentContainerStyle={styles.container} contentInsetAdjustmentBehavior="automatic">
      {study.active ? (
        <Card title="Laufende Sitzung">
          <Text style={type.body}>
            {study.active.participantId} · Aufgabe {Math.min(study.taskIndex + 1, study.active.plan.length)} von{' '}
            {study.active.plan.length}
          </Text>
          <Text style={type.small}>
            Reihenfolge: {study.active.order === 'AB' ? 'erst A, dann B' : 'erst B, dann A'} · Aufgabensatz{' '}
            {study.active.taskSet + 1}
          </Text>
          <View style={styles.actions}>
            <Button label="Sitzung fortsetzen" onPress={() => router.dismissTo('/')} />
            <Button label="Sitzung abbrechen" variant="secondary" onPress={abort} />
          </View>
        </Card>
      ) : (
        <Card title="Neue Sitzung">
          <Text style={type.small}>Teilnehmer-ID (nur ein Kürzel, kein Name)</Text>
          <TextInput
            style={styles.input}
            value={participantId}
            onChangeText={setParticipantId}
            autoCapitalize="characters"
            autoCorrect={false}
            accessibilityLabel="Teilnehmer-ID"
          />
          {plan ? (
            <Text style={type.small}>
              Reihenfolge: {CONDITION_LABEL[plan.order[0] as 'A' | 'B']}, dann {CONDITION_LABEL[plan.order[1] as 'A' | 'B']} ·
              Aufgabensatz {plan.taskSet + 1} · 12 Aufgaben
            </Text>
          ) : (
            <Text style={[type.small, { color: colors.warning }]}>Die ID braucht eine Nummer, z. B. P01.</Text>
          )}
          <Button label="Studie starten" onPress={start} disabled={!plan} />
        </Card>
      )}

      <Card title="Gespeicherte Daten">
        <Text style={type.body}>
          {study.sessions.length} {study.sessions.length === 1 ? 'Sitzung' : 'Sitzungen'}, davon {finished} vollständig
        </Text>
        <Text style={type.small}>Die Daten liegen nur auf diesem Gerät, bis Sie sie exportieren.</Text>
        <View style={styles.actions}>
          <Button label="Daten exportieren (JSON)" onPress={exportData} disabled={study.sessions.length === 0} />
          <Button label="Alle Daten löschen" variant="secondary" onPress={clearAll} disabled={study.sessions.length === 0 || !!study.active} />
        </View>
        {message && <Text style={[type.small, { color: colors.warning }]}>{message}</Text>}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.m, gap: spacing.m },
  actions: { gap: spacing.s, marginTop: spacing.s },
  input: {
    minHeight: 50,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.m,
    paddingHorizontal: spacing.m,
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
});
