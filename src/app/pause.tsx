import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { CONDITION_LABEL } from '@/lib/study';
import { useStudy } from '@/state/study';
import { spacing, type } from '@/theme';

/** Between block 1 and 2: the researcher can hand out the questionnaire for part 1. */
export default function PauseScreen() {
  const study = useStudy();
  const [leaving, setLeaving] = useState(false);
  if (leaving) return null;
  if (study.phase !== 'pause') return <Redirect href="/" />;

  return (
    <View style={styles.container}>
      <Text style={type.title}>Teil 1 geschafft</Text>
      <Text style={type.subtitle}>Bitte geben Sie das Gerät an die Studienleitung zurück.</Text>
      <View style={styles.spacer} />
      <Text style={type.small}>Für die Studienleitung: Als Nächstes folgt {CONDITION_LABEL[study.currentTask!.condition]}.</Text>
      <Button
        label="Weiter mit Teil 2"
        onPress={() => {
          setLeaving(true);
          study.continueAfterPause();
          router.dismissTo('/');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.m, paddingTop: spacing.xl, gap: spacing.s },
  spacer: { flex: 1 },
});
