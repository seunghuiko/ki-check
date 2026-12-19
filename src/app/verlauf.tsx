import { FlatList, StyleSheet, Text, View } from 'react-native';

import { useSession } from '@/state/session';
import { colors, spacing } from '@/theme';
import type { Decision } from '@/types';

const DECISION_LABEL: Record<Decision, string> = {
  send: 'Gesendet',
  send_anonymized: 'Anonymisiert gesendet',
  edit: 'Bearbeitet',
  self_research: 'Selbst recherchiert',
};

/** Screen 4 – Verlauf: what was sent and what was removed. Log export comes in step 5. */
export default function HistoryScreen() {
  const { history } = useSession();

  return (
    <FlatList
      data={history}
      keyExtractor={(e) => e.id}
      contentContainerStyle={styles.container}
      ListEmptyComponent={<Text style={styles.empty}>Noch keine Einträge.</Text>}
      renderItem={({ item }) => (
        <View style={styles.item}>
          <View style={styles.row}>
            <Text style={styles.decision}>{DECISION_LABEL[item.decision]}</Text>
            <Text style={styles.time}>
              {new Date(item.createdAt).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
          <Text style={styles.text} numberOfLines={3}>
            {item.sent ?? item.original}
          </Text>
          {item.trust !== undefined && <Text style={styles.meta}>Vertrauen: {item.trust}/5</Text>}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.m, gap: spacing.s },
  empty: { color: colors.muted, textAlign: 'center', marginTop: spacing.l },
  item: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.m,
    gap: spacing.xs,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  decision: { fontWeight: '700', color: colors.text },
  time: { color: colors.muted },
  text: { color: colors.text },
  meta: { color: colors.muted, fontSize: 13 },
});
