import type { CheckResult, PiiFinding, PiiType, QuestionType, Scenario } from '@/types';

import { classifyQuestion, detectPii, resolveOverlaps, type Span } from './detect';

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
 * Check on the device only: regex detection (e-mail, phone, IBAN, address) plus
 * the scenario's stored data (names, health) that is still in the text, so
 * editing removes findings. Nothing leaves the device.
 */
export function checkQuestion(text: string, scenario: Scenario | undefined): CheckResult {
  const fromScenario: Span[] = [];
  for (const p of scenario?.pii ?? []) {
    const start = text.indexOf(p.text);
    if (start !== -1) fromScenario.push({ ...p, start, end: start + p.text.length });
  }
  const spans = resolveOverlaps([...fromScenario, ...detectPii(text)]);

  const seen = new Set<string>();
  const findings: PiiFinding[] = [];
  for (const { type, text: value } of spans) {
    const key = `${type}:${value}`;
    if (seen.has(key)) continue;
    seen.add(key);
    findings.push({ type, text: value });
  }
  return { findings, questionType: scenario?.questionType ?? classifyQuestion(text) };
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
