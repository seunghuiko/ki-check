import type { CheckResult, PiiFinding, PiiType, QuestionType, Scenario } from '@/types';

export const PII_LABEL: Record<PiiType, string> = {
  name: 'Name',
  address: 'Adresse',
  phone: 'Telefon',
  email: 'E-Mail',
  iban: 'IBAN',
  health: 'Gesundheitsangabe',
};

export type Risk = 'low' | 'medium' | 'high';

export const QUESTION_INFO: Record<QuestionType, { label: string; hint: string; risk: Risk }> = {
  fact: {
    label: 'Faktenfrage',
    hint: 'KI-Antworten können falsche Fakten enthalten. Prüfen Sie wichtige Angaben in einer verlässlichen Quelle.',
    risk: 'medium',
  },
  health: {
    label: 'Gesundheit',
    hint: 'Die Antwort ersetzt keine ärztliche Beratung. Fragen Sie im Zweifel eine Fachperson.',
    risk: 'high',
  },
  legal: {
    label: 'Recht',
    hint: 'Die Antwort ersetzt keine Rechtsberatung. Prüfen Sie Fristen und fragen Sie im Zweifel eine Fachperson, z. B. eine Beratungsstelle.',
    risk: 'high',
  },
  finance: {
    label: 'Geld und Bank',
    hint: 'Prüfen Sie Beträge und Fristen selbst. Fragen Sie im Zweifel Ihre Bank oder die Verbraucherzentrale.',
    risk: 'high',
  },
  general: {
    label: 'Schreiben und Alltag',
    hint: 'Geringes Risiko für falsche Inhalte. Lesen Sie den Text trotzdem, bevor Sie ihn verwenden.',
    risk: 'low',
  },
};

/**
 * Dummy check (step 2): uses the scenario's ground truth and keeps only the data
 * that is still in the text, so editing removes findings. Free text without a
 * scenario gets no findings. Step 4 replaces this with regex + LLM classification.
 */
export function checkQuestion(text: string, scenario: Scenario | undefined): CheckResult {
  if (!scenario) return { findings: [], questionType: 'general' };
  return {
    findings: scenario.pii.filter((p) => text.includes(p.text)),
    questionType: scenario.questionType,
  };
}

/** Replaces every finding with a placeholder like "[Name]". */
export function anonymize(text: string, findings: PiiFinding[]): string {
  return findings.reduce((out, f) => out.split(f.text).join(`[${PII_LABEL[f.type]}]`), text);
}

export interface Segment {
  text: string;
  finding?: PiiFinding;
}

/** Splits a text into plain and marked segments for highlighting. */
export function segment(text: string, findings: PiiFinding[]): Segment[] {
  const marks: { start: number; end: number; finding: PiiFinding }[] = [];
  for (const finding of findings) {
    let from = 0;
    for (let i = text.indexOf(finding.text, from); i !== -1; i = text.indexOf(finding.text, from)) {
      marks.push({ start: i, end: i + finding.text.length, finding });
      from = i + finding.text.length;
    }
  }
  marks.sort((a, b) => a.start - b.start);

  const out: Segment[] = [];
  let pos = 0;
  for (const m of marks) {
    if (m.start < pos) continue; // overlapping mark, keep the first
    if (m.start > pos) out.push({ text: text.slice(pos, m.start) });
    out.push({ text: text.slice(m.start, m.end), finding: m.finding });
    pos = m.end;
  }
  if (pos < text.length) out.push({ text: text.slice(pos) });
  return out;
}

/** Findings that are no longer in the sent text. */
export function removedFindings(findings: PiiFinding[], sent: string | null): PiiFinding[] {
  return findings.filter((f) => sent === null || !sent.includes(f.text));
}
