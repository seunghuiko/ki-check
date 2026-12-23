import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { useStudy } from '@/state/study';
import { spacing, type } from '@/theme';

export default function EndScreen() {
  const study = useStudy();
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
