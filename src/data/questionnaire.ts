/**
 * Questionnaire for the online study, same items as docs/pilot/03-fragebogen.md.
 * Part A before the tasks, B after part 1, C after part 2 (same items as B), D at the end.
 * Answers are stored under `<part>_<item id>`, e.g. "B_K1".
 */

export type QuestionnairePart = 'A' | 'B' | 'C' | 'D';

export type Question =
  | { id: string; kind: 'likert5'; text: string }
  | { id: string; kind: 'semantic7'; left: string; right: string }
  | { id: string; kind: 'choice'; text: string; options: string[] }
  | { id: string; kind: 'text'; text: string; optional: true };

export interface QuestionnairePage {
  part: QuestionnairePart;
  title: string;
  intro?: string;
  questions: Question[];
}

const AFTER_PART: Question[] = [
  { id: 'K1', kind: 'likert5', text: 'Ich hatte das Gefühl, selbst zu entscheiden, welche Informationen ich weitergebe.' },
  { id: 'K2', kind: 'likert5', text: 'Ich wusste, welche persönlichen Daten in meinen Fragen enthalten waren.' },
  { id: 'K3', kind: 'likert5', text: 'Ich hatte Kontrolle darüber, was mit meinen Angaben passiert.' },
  { id: 'V1', kind: 'likert5', text: 'Ich konnte gut einschätzen, wann ich den Antworten vertrauen kann.' },
  { id: 'V2', kind: 'likert5', text: 'Ich habe die Antworten kritisch geprüft.' },
  { id: 'V3', kind: 'likert5', text: 'Ich würde mich auf solche Antworten verlassen.' },
  { id: 'W1', kind: 'likert5', text: 'Das Bearbeiten der Aufgaben war aufwendig.' },
  { id: 'W2', kind: 'likert5', text: 'Die Schritte vor dem Senden haben mich aufgehalten.' },
  // UEQ-S (Schrepp, Hinderks & Thomaschewski, 2017); check wording against the official German version.
  { id: 'UEQ1', kind: 'semantic7', left: 'behindernd', right: 'unterstützend' },
  { id: 'UEQ2', kind: 'semantic7', left: 'kompliziert', right: 'einfach' },
  { id: 'UEQ3', kind: 'semantic7', left: 'ineffizient', right: 'effizient' },
  { id: 'UEQ4', kind: 'semantic7', left: 'verwirrend', right: 'übersichtlich' },
  { id: 'UEQ5', kind: 'semantic7', left: 'langweilig', right: 'spannend' },
  { id: 'UEQ6', kind: 'semantic7', left: 'uninteressant', right: 'interessant' },
  { id: 'UEQ7', kind: 'semantic7', left: 'konventionell', right: 'originell' },
  { id: 'UEQ8', kind: 'semantic7', left: 'herkömmlich', right: 'neuartig' },
];

export const QUESTIONNAIRE: Record<QuestionnairePart, QuestionnairePage> = {
  A: {
    part: 'A',
    title: 'Ein paar Fragen vorab',
    questions: [
      { id: 'A1', kind: 'choice', text: 'Wie alt sind Sie?', options: ['18–24', '25–34', '35–44', '45–59', '60 oder älter', 'keine Angabe'] },
      {
        id: 'A2',
        kind: 'choice',
        text: 'Wie oft nutzen Sie KI-Chatbots (z. B. ChatGPT, Claude, Gemini, Copilot)?',
        options: ['nie', 'seltener als einmal im Monat', 'mehrmals im Monat', 'mehrmals pro Woche', 'täglich'],
      },
      { id: 'A3', kind: 'likert5', text: 'Ich mache mir Sorgen, was mit meinen Daten passiert, wenn ich KI-Chatbots nutze.' },
      { id: 'A4', kind: 'likert5', text: 'Ich achte darauf, keine persönlichen Daten in KI-Chatbots einzugeben.' },
      { id: 'A5', kind: 'likert5', text: 'Bei Fragen zu Gesundheit oder Recht verlasse ich mich auf Antworten von KI-Chatbots.' },
    ],
  },
  B: {
    part: 'B',
    title: 'Fragen zu Teil 1',
    intro: 'Bitte beziehen Sie sich nur auf den gerade beendeten Teil.',
    questions: AFTER_PART,
  },
  C: {
    part: 'C',
    title: 'Fragen zu Teil 2',
    intro: 'Bitte beziehen Sie sich nur auf den gerade beendeten Teil.',
    questions: AFTER_PART,
  },
  D: {
    part: 'D',
    title: 'Zum Schluss',
    intro: 'In einem der beiden Teile erschien vor dem Senden eine Prüfkarte („Bevor Sie senden“).',
    questions: [
      { id: 'D1', kind: 'likert5', text: 'Die Prüfkarte hat mir persönliche Daten gezeigt, die ich sonst übersehen hätte.' },
      { id: 'D2', kind: 'likert5', text: 'Die Hinweise, worauf ich bei der Antwort achten sollte, waren hilfreich.' },
      { id: 'D3', kind: 'likert5', text: 'Die Prüfkarte hat mich gestört.' },
      { id: 'D4', kind: 'likert5', text: 'Ich würde eine solche Prüfkarte auch im Alltag nutzen.' },
      { id: 'D5', kind: 'choice', text: 'Welche Version würden Sie lieber nutzen?', options: ['ohne Prüfkarte', 'mit Prüfkarte', 'egal'] },
      { id: 'D6', kind: 'text', text: 'Was würden Sie an der Prüfkarte ändern?', optional: true },
      // Online only, in place of the short interview of the lab version.
      { id: 'O1', kind: 'text', text: 'Woran haben Sie gedacht, bevor Sie eine Frage abgeschickt haben?', optional: true },
      { id: 'O2', kind: 'text', text: 'Was müsste eine Prüfkarte können, damit Sie sie im Alltag nutzen? Was dürfte sie auf keinen Fall?', optional: true },
    ],
  },
};

export function isComplete(page: QuestionnairePage, answers: Record<string, string | number>): boolean {
  return page.questions.every((q) => q.kind === 'text' || answers[`${page.part}_${q.id}`] !== undefined);
}
