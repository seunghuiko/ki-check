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

/** Study condition: A = without check card, B = with check card. */
export type Condition = 'A' | 'B';

export interface PlannedTask {
  scenarioId: string;
  pair: number;
  block: 1 | 2;
  condition: Condition;
}

/** Every action with a timestamp, for process analysis. */
export interface StudyEvent {
  at: string; // ISO timestamp
  taskIndex: number;
  type: 'task_start' | 'decision' | 'task_end';
  decision?: Decision;
  /** Question text at the moment of the event. */
  text?: string;
}

/** One row per task: the unit of analysis (FF1/FF2). */
export interface Trial {
  participantId: string;
  taskIndex: number; // 0-based position in the session
  block: 1 | 2;
  condition: Condition;
  cardShown: boolean;
  scenarioId: string;
  pair: number;
  questionType: QuestionType;
  originalPrompt: string;
  /** Text that left the device; null if nothing was sent (self research). */
  sentText: string | null;
  finalDecision: Decision;
  /** How often "Bearbeiten" was chosen on the check card. */
  editCount: number;
  /** Whether the text was changed before it was sent (by editing or anonymizing). */
  textChanged: boolean;
  /** Personal data in the prepared prompt (ground truth). */
  piiTotal: number;
  /** Ground-truth items still contained in the sent text. */
  piiSent: number;
  piiSentTypes: PiiType[];
  /** Personal data in the sent text that was not in the prompt (added by the participant). */
  piiAdded: number;
  startedAt: string;
  decidedAt: string;
  /** Task start → final decision, in milliseconds. */
  durationMs: number;
  trust: TrustRating | null;
}

/** One upload attempt of the online study. */
export interface UploadRecord {
  kind: 'partial' | 'final';
  at: string;
  ok: boolean;
  error?: string;
}

export interface StudySession {
  id: string;
  participantId: string;
  /** lab: researcher runs the session on the study phone; online: participant opens a personal link. */
  mode: 'lab' | 'online';
  /** Online only: when consent was given. */
  consentAt?: string;
  /** Online only: questionnaire answers, keyed "<part>_<item>", e.g. "B_K1". */
  answers?: Record<string, string | number>;
  /** Online only: completed questionnaire parts. */
  questionnaires?: ('A' | 'B' | 'C' | 'D')[];
  /** Online only: screen size and platform, to tell phones from desktops. */
  client?: { platform: string; width: number; height: number };
  uploads?: UploadRecord[];
  /** AB = first without check card, then with it. */
  order: 'AB' | 'BA';
  /** Which task of each pair goes into block 1 (0 or 1). */
  taskSet: 0 | 1;
  plan: PlannedTask[];
  trials: Trial[];
  events: StudyEvent[];
  startedAt: string;
  finishedAt?: string;
  aborted?: boolean;
}
