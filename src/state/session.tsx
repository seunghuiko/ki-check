import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';

import { findScenario } from '@/data/scenarios';
import { anonymize, checkQuestion } from '@/lib/check';
import { detectPii } from '@/lib/detect';
import type { CheckResult, Decision, HistoryEntry, Scenario, Trial, TrustRating } from '@/types';

import { useStudy, type Phase } from './study';

interface SessionValue {
  /** Text in the input field; kept when the user goes back to edit. */
  draft: string;
  setDraft: (text: string) => void;
  /** Prepared task the draft started from, if any. */
  scenario: Scenario | undefined;
  startScenario: (id: string) => void;
  /** Check result for the current draft. */
  check: CheckResult;
  /** False in study condition A (no check card); true otherwise. */
  checkCardEnabled: boolean;
  history: HistoryEntry[];
  /** Entry currently shown on the answer screen. */
  current: HistoryEntry | undefined;
  /** Records the decision for the current draft and returns the new entry. */
  decide: (decision: Decision) => HistoryEntry;
  rateTrust: (id: string, trust: TrustRating) => void;
  /** Free mode: clears the draft and task after a question is finished. */
  reset: () => void;
  /** Study mode: saves the finished task and returns what comes next. */
  completeTask: (trust: TrustRating | null) => Phase;
}

const SessionContext = createContext<SessionValue | null>(null);

// The pilot has no live AI: answers are prepared per task, so free questions get this note.
const FREE_TEXT_ANSWER =
  'In dieser Studienversion gibt es Antworten nur für die vorbereiteten Aufgaben. Bitte wählen Sie eine Aufgabe aus der Liste.';

interface FinalDecision {
  decision: Decision;
  sent: string | null;
  at: Date;
}

interface TaskMeta {
  key: string;
  edits: number;
  final?: FinalDecision;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const study = useStudy();
  const [freeDraft, setFreeDraft] = useState('');
  const [scenarioId, setScenarioId] = useState<string | undefined>();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [currentId, setCurrentId] = useState<string | undefined>();

  // Study mode: the draft belongs to the current task and starts as its prompt.
  const inStudy = study.phase === 'task' && study.currentTask !== undefined;
  const taskKey = inStudy ? `${study.active?.id}:${study.taskIndex}` : undefined;
  const [taskDraft, setTaskDraft] = useState<{ key?: string; text: string }>({ text: '' });

  const scenario = findScenario(inStudy ? study.currentTask?.scenarioId : scenarioId);
  const draft = !inStudy ? freeDraft : taskDraft.key === taskKey ? taskDraft.text : (scenario?.prompt ?? '');
  const setDraft = useCallback(
    (text: string) => (taskKey ? setTaskDraft({ key: taskKey, text }) : setFreeDraft(text)),
    [taskKey],
  );
  const check = useMemo(() => checkQuestion(draft, scenario), [draft, scenario]);
  const checkCardEnabled = inStudy ? study.currentTask?.condition === 'B' : true;

  // Per-task measurements, read right after being set within one handler.
  const meta = useRef<TaskMeta>({ key: '', edits: 0 });
  const metaFor = useCallback((key: string) => {
    if (meta.current.key !== key) meta.current = { key, edits: 0 };
    return meta.current;
  }, []);
  const { logEvent } = study;

  const startScenario = useCallback((id: string) => {
    const s = findScenario(id);
    if (!s) return;
    setScenarioId(id);
    setFreeDraft(s.prompt);
  }, []);

  const decide = useCallback(
    (decision: Decision) => {
      const isSend = decision === 'send' || decision === 'send_anonymized';
      const sent = !isSend ? null : decision === 'send_anonymized' ? anonymize(draft, check.findings) : draft;
      // Prepared answer; an anonymized question gets an anonymized answer.
      const answer = !isSend
        ? undefined
        : scenario
          ? decision === 'send_anonymized'
            ? (scenario.answerAnonymized ?? anonymize(scenario.answer, scenario.pii))
            : scenario.answer
          : FREE_TEXT_ANSWER;
      const entry: HistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        createdAt: new Date().toISOString(),
        scenarioId: scenario?.id,
        original: draft,
        decision,
        findings: check.findings,
        sent,
        answer,
      };
      setHistory((prev) => [entry, ...prev]);
      if (isSend) setCurrentId(entry.id);

      if (taskKey) {
        logEvent({ type: 'decision', decision, text: draft });
        const m = metaFor(taskKey);
        if (decision === 'edit') m.edits += 1;
        else m.final = { decision, sent, at: new Date() };
      }
      return entry;
    },
    [draft, check, scenario, taskKey, logEvent, metaFor],
  );

  const rateTrust = useCallback((id: string, trust: TrustRating) => {
    setHistory((prev) => prev.map((e) => (e.id === id ? { ...e, trust } : e)));
  }, []);

  const reset = useCallback(() => {
    setFreeDraft('');
    setScenarioId(undefined);
    setCurrentId(undefined);
  }, []);

  const { active, currentTask, taskIndex, taskStartedAt, finishTask } = study;
  const completeTask = useCallback(
    (trust: TrustRating | null): Phase => {
      const m = taskKey ? metaFor(taskKey) : undefined;
      const fd = m?.final;
      const s = findScenario(currentTask?.scenarioId);
      if (!active || !currentTask || !m || !fd || !s) return study.phase;
      const startedAt = taskStartedAt ? new Date(taskStartedAt) : fd.at;

      const sent = fd.sent;
      const sentGroundTruth = sent === null ? [] : s.pii.filter((p) => sent.includes(p.text));
      const added =
        sent === null ? [] : detectPii(sent).filter((d) => !s.pii.some((p) => p.text === d.text));
      const trial: Trial = {
        participantId: active.participantId,
        taskIndex,
        block: currentTask.block,
        condition: currentTask.condition,
        cardShown: currentTask.condition === 'B',
        scenarioId: s.id,
        pair: s.pair,
        questionType: s.questionType,
        originalPrompt: s.prompt,
        sentText: sent,
        finalDecision: fd.decision,
        editCount: m.edits,
        textChanged: sent !== null && sent !== s.prompt,
        piiTotal: s.pii.length,
        piiSent: sentGroundTruth.length,
        piiSentTypes: [...new Set(sentGroundTruth.map((p) => p.type))],
        piiAdded: added.length,
        startedAt: startedAt.toISOString(),
        decidedAt: fd.at.toISOString(),
        durationMs: fd.at.getTime() - startedAt.getTime(),
        trust,
      };
      return finishTask(trial);
    },
    [taskKey, metaFor, active, currentTask, taskIndex, taskStartedAt, finishTask, study.phase],
  );

  const value = useMemo<SessionValue>(
    () => ({
      draft,
      setDraft,
      scenario,
      startScenario,
      check,
      checkCardEnabled,
      history,
      current: history.find((e) => e.id === currentId),
      decide,
      rateTrust,
      reset,
      completeTask,
    }),
    [draft, setDraft, scenario, startScenario, check, checkCardEnabled, history, currentId, decide, rateTrust, reset, completeTask],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside SessionProvider');
  return ctx;
}

/** Screen for each study phase. */
export function routeForPhase(phase: Phase) {
  switch (phase) {
    case 'consent':
      return '/teilnahme' as const;
    case 'questionnaire':
      return '/fragebogen' as const;
    case 'pause':
      return '/pause' as const;
    case 'done':
      return '/ende' as const;
    default:
      return '/' as const;
  }
}
