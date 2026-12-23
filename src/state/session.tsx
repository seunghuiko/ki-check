import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { findScenario } from '@/data/scenarios';
import { anonymize, checkQuestion } from '@/lib/check';
import type { CheckResult, Decision, HistoryEntry, Scenario, TrustRating } from '@/types';

interface SessionValue {
  /** Text in the input field; kept when the user goes back to edit. */
  draft: string;
  setDraft: (text: string) => void;
  /** Prepared task the draft started from, if any. */
  scenario: Scenario | undefined;
  startScenario: (id: string) => void;
  /** Check result for the current draft. */
  check: CheckResult;
  /** Study condition: true = check card shown before sending (A/B toggle comes in step 5). */
  checkCardEnabled: boolean;
  history: HistoryEntry[];
  /** Entry currently shown on the answer screen. */
  current: HistoryEntry | undefined;
  /** Records the decision for the current draft and returns the new entry. */
  decide: (decision: Decision) => HistoryEntry;
  rateTrust: (id: string, trust: TrustRating) => void;
  /** Clears the draft and task after a question is finished. */
  reset: () => void;
}

const SessionContext = createContext<SessionValue | null>(null);

// The pilot has no live AI: answers are prepared per task, so free questions get this note.
const FREE_TEXT_ANSWER =
  'In dieser Studienversion gibt es Antworten nur für die vorbereiteten Aufgaben. Bitte wählen Sie eine Aufgabe aus der Liste.';

export function SessionProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState('');
  const [scenarioId, setScenarioId] = useState<string | undefined>();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [currentId, setCurrentId] = useState<string | undefined>();

  const scenario = findScenario(scenarioId);
  const check = useMemo(() => checkQuestion(draft, scenario), [draft, scenario]);

  const startScenario = useCallback((id: string) => {
    const s = findScenario(id);
    if (!s) return;
    setScenarioId(id);
    setDraft(s.prompt);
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
      return entry;
    },
    [draft, check, scenario],
  );

  const rateTrust = useCallback((id: string, trust: TrustRating) => {
    setHistory((prev) => prev.map((e) => (e.id === id ? { ...e, trust } : e)));
  }, []);

  const reset = useCallback(() => {
    setDraft('');
    setScenarioId(undefined);
    setCurrentId(undefined);
  }, []);

  const value = useMemo<SessionValue>(
    () => ({
      draft,
      setDraft,
      scenario,
      startScenario,
      check,
      checkCardEnabled: true,
      history,
      current: history.find((e) => e.id === currentId),
      decide,
      rateTrust,
      reset,
    }),
    [draft, scenario, startScenario, check, history, currentId, decide, rateTrust, reset],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside SessionProvider');
  return ctx;
}
