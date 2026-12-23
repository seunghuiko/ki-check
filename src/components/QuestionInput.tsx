import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import type { Question } from '@/data/questionnaire';
import { colors, radius, spacing, type } from '@/theme';

interface Props {
  question: Question;
  value: string | number | undefined;
  onChange: (value: string | number) => void;
}

function Scale({ count, value, onChange, label }: { count: number; value?: number; onChange: (v: number) => void; label: string }) {
  return (
    <View style={styles.scale} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {Array.from({ length: count }, (_, i) => i + 1).map((n) => {
        const selected = value === n;
        return (
          <Pressable
            key={n}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={`${label}: ${n} von ${count}`}
            onPress={() => onChange(n)}
            style={[styles.option, selected && styles.selected]}
          >
            <Text style={[styles.optionText, selected && styles.selectedText]}>{n}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** One questionnaire item: 5-point agreement, 7-point word pair, single choice or free text. */
export function QuestionInput({ question, value, onChange }: Props) {
  switch (question.kind) {
    case 'likert5':
      return (
        <View style={styles.block}>
          <Text style={type.body}>{question.text}</Text>
          <Scale count={5} value={value as number | undefined} onChange={onChange} label={question.text} />
          <View style={styles.ends}>
            <Text style={type.small}>trifft gar nicht zu</Text>
            <Text style={type.small}>trifft voll zu</Text>
          </View>
        </View>
      );
    case 'semantic7':
      return (
        <View style={styles.block}>
          <View style={styles.ends}>
            <Text style={styles.word}>{question.left}</Text>
            <Text style={styles.word}>{question.right}</Text>
          </View>
          <Scale
            count={7}
            value={value as number | undefined}
            onChange={onChange}
            label={`${question.left} bis ${question.right}`}
          />
        </View>
      );
    case 'choice':
      return (
        <View style={styles.block}>
          <Text style={type.body}>{question.text}</Text>
          <View style={styles.choices} accessibilityRole="radiogroup">
            {question.options.map((option) => {
              const selected = value === option;
              return (
                <Pressable
                  key={option}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => onChange(option)}
                  style={[styles.choice, selected && styles.selected]}
                >
                  <Text style={[styles.choiceText, selected && styles.selectedText]}>{option}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      );
    case 'text':
      return (
        <View style={styles.block}>
          <Text style={type.body}>
            {question.text} <Text style={type.small}>(freiwillig)</Text>
          </Text>
          <TextInput
            style={styles.input}
            value={(value as string | undefined) ?? ''}
            onChangeText={onChange}
            multiline
            accessibilityLabel={question.text}
            placeholder="Ihre Antwort …"
            placeholderTextColor={colors.muted}
          />
        </View>
      );
  }
}

const styles = StyleSheet.create({
  block: { gap: spacing.s },
  scale: { flexDirection: 'row', gap: 6 },
  option: {
    flex: 1,
    height: 44,
    borderRadius: radius.s,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  optionText: { fontSize: 15, fontWeight: '600', color: colors.text },
  selectedText: { color: colors.onPrimary },
  ends: { flexDirection: 'row', justifyContent: 'space-between' },
  word: { fontSize: 15, fontWeight: '600', color: colors.text },
  choices: { gap: spacing.xs },
  choice: {
    minHeight: 44,
    borderRadius: radius.s,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.m,
    justifyContent: 'center',
  },
  choiceText: { fontSize: 15, color: colors.text },
  input: {
    minHeight: 88,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.m,
    padding: spacing.m,
    fontSize: 16,
    color: colors.text,
    textAlignVertical: 'top',
  },
});
