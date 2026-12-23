import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { QuestionInput } from '@/components/QuestionInput';
import { isComplete, QUESTIONNAIRE } from '@/data/questionnaire';
import { uploadSession } from '@/lib/upload';
import { routeForPhase } from '@/state/session';
import { useStudy } from '@/state/study';
import { colors, spacing, type } from '@/theme';

/** Online study: questionnaire part A, B, C or D, whichever is due. */
export default function QuestionnaireScreen() {
  const study = useStudy();
  const part = study.questionnairePart;
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  // Set on submit: the phase changes right away, but this screen navigates itself.
  const [leaving, setLeaving] = useState(false);

  if (!study.loaded) return null;
  if (leaving) return <SendingNote />;
  if (study.phase !== 'questionnaire' || !part) return <Redirect href={routeForPhase(study.phase)} />;

  const page = QUESTIONNAIRE[part];
  // Answers of this screen only; keys carry the part, so a new part starts empty.
  const own = Object.fromEntries(Object.entries(answers).filter(([k]) => k.startsWith(`${part}_`)));
  const complete = isComplete(page, own);

  async function submit() {
    const cleaned = Object.fromEntries(
      Object.entries(own).filter(([, v]) => !(typeof v === 'string' && v.trim() === '')),
    );
    setLeaving(true);
    const updated = study.submitQuestionnaire(part!, cleaned);
    // Upload after part 1 (partial, in case someone stops) and at the end (final).
    if (updated && (part === 'B' || part === 'D')) {
      const kind = part === 'D' ? 'final' : 'partial';
      try {
        await uploadSession(updated, kind);
        study.recordUpload({ kind, at: new Date().toISOString(), ok: true });
      } catch (e) {
        study.recordUpload({ kind, at: new Date().toISOString(), ok: false, error: e instanceof Error ? e.message : String(e) });
      }
    }
    if (part === 'D') router.replace('/ende');
    else router.dismissTo('/');
  }

  return (
    <ScrollView contentContainerStyle={styles.container} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled">
      <View style={styles.intro}>
        <Text style={type.title}>{page.title}</Text>
        {page.intro && <Text style={type.subtitle}>{page.intro}</Text>}
      </View>
      {page.questions.map((q) => (
        <Card key={q.id}>
          <QuestionInput
            question={q}
            value={own[`${part}_${q.id}`]}
            onChange={(v) => setAnswers((prev) => ({ ...prev, [`${part}_${q.id}`]: v }))}
          />
        </Card>
      ))}
      {!complete && <Text style={[type.small, styles.note]}>Bitte beantworten Sie alle Fragen ohne „freiwillig“.</Text>}
      <Button label="Weiter" disabled={!complete} onPress={submit} />
    </ScrollView>
  );
}

function SendingNote() {
  return (
    <View style={styles.container}>
      <Text style={type.subtitle}>Einen Moment …</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.m, gap: spacing.m, paddingBottom: spacing.xl },
  intro: { gap: spacing.xs, marginTop: spacing.s },
  note: { textAlign: 'center', color: colors.muted },
});
