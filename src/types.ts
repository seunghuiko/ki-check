/** What the user chose on the check card (or "send" directly when the card is off). */
export type Decision = 'send' | 'send_anonymized' | 'edit' | 'self_research';

/** Trust rating on the answer screen (1 = not at all, 5 = completely). */
export type TrustRating = 1 | 2 | 3 | 4 | 5;

/** Kinds of personal data the check card marks (see docs/konzept.md). */
export type PiiType = 'name' | 'address' | 'phone' | 'email' | 'iban' | 'health';

/** One piece of personal data found in a text, by its exact wording. */
export interface PiiFinding {
  type: PiiType;
  text: string;
}

export type QuestionType = 'fact' | 'health' | 'legal' | 'finance' | 'general';

/** What the check card shows for a question. */
export interface CheckResult {
  findings: PiiFinding[];
  questionType: QuestionType;
}

/** A prepared, fictional task for the pilot study. */
export interface Scenario {
  id: string;
  /** Scenarios with the same pair are matched (same data types, same question type) for A/B. */
  pair: number;
  /** Short task description shown to the participant. */
  task: string;
  /** Question text put into the input field; the participant may change it. */
  prompt: string;
  /** Ground truth: all personal data contained in the prompt. */
  pii: PiiFinding[];
  questionType: QuestionType;
  /** Dummy answer until the Claude API is connected (step 3). */
  answer: string;
  /** Dummy answer to the anonymized prompt, where removing data changes what can be answered. */
  answerAnonymized?: string;
}

/** One question the user worked on: what they typed, what they chose, what was sent. */
export interface HistoryEntry {
  id: string;
  createdAt: string; // ISO timestamp
  scenarioId?: string;
  original: string;
  decision: Decision;
  /** Personal data found in the original text. */
  findings: PiiFinding[];
  /** Text that actually left the device; null if nothing was sent. */
  sent: string | null;
  answer?: string;
  trust?: TrustRating;
}
