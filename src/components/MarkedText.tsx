import { StyleSheet, Text } from 'react-native';

import { PII_LABEL, segment } from '@/lib/check';
import { colors, highlight } from '@/theme';
import type { PiiFinding } from '@/types';

/** Text with personal data highlighted. */
export function MarkedText({ text, findings }: { text: string; findings: PiiFinding[] }) {
  return (
    <Text style={styles.body}>
      {segment(text, findings).map((s, i) =>
        s.finding ? (
          <Text key={i} style={styles.mark} accessibilityLabel={`${PII_LABEL[s.finding.type]}: ${s.text}`}>
            {s.text}
          </Text>
        ) : (
          <Text key={i}>{s.text}</Text>
        ),
      )}
    </Text>
  );
}

const styles = StyleSheet.create({
  body: { fontSize: 16, lineHeight: 24, color: colors.text },
  mark: { backgroundColor: highlight.piiBackground, color: highlight.piiText, fontWeight: '600', borderRadius: 4 },
});
