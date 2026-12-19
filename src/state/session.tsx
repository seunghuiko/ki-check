import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import type { Decision, HistoryEntry, TrustRating } from '@/types';

interface SessionValue {
  /** Text in the input field; kept when the user goes back to edit. */
  draft: string;
  setDraft: (text: string) => void;
  /** Study condition: true = check card shown before sending (A/B toggle comes in step 5). */
  checkCardEnabled: boolean;
  history: HistoryEntry[];
  /** Entry currently shown on the answer screen. */
  current: HistoryEntry | undefined;
  /** Records the decision for the current draft and returns the new entry. */
  decide: (decision: Decision) => HistoryEntry;
  rateTrust: (id: string, trust: TrustRating) => void;
  /** Clears the draft after a question is finished. */
  reset: () => void;
}

const SessionContext = createContext<SessionValue | null>(null);

const SENDS: Decision[] = ['send', 'send_anonymized'];

// Placeholders until step 2 (dummy data) and step 3 (server + Claude API).
function placeholderAnonymize(text: string) {
  return text;
}
function placeholderAnswer() {
  return 'Platzhalter-Antwort. Die echte Antwort kommt später über den Server.';
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState('');
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [currentId, setCurrentId] = useState<string | undefined>();

  const decide = useCallback(
    (decision: Decision) => {
      const isSend = SENDS.includes(decision);
      const sent = !isSend ? null : decision === 'send_anonymized' ? placeholderAnonymize(draft) : draft;
      const entry: HistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        createdAt: new Date().toISOString(),
        original: draft,
        decision,
        sent,
        answer: isSend ? placeholderAnswer() : undefined,
      };
      setHistory((prev) => [entry, ...prev]);
      if (isSend) setCurrentId(entry.id);
      return entry;
    },
    [draft],
  );

  const rateTrust = useCallback((id: string, trust: TrustRating) => {
    setHistory((prev) => prev.map((e) => (e.id === id ? { ...e, trust } : e)));
  }, []);

  const reset = useCallback(() => {
    setDraft('');
    setCurrentId(undefined);
  }, []);

  const value = useMemo<SessionValue>(
    () => ({
      draft,
      setDraft,
      checkCardEnabled: true,
      history,
      current: history.find((e) => e.id === currentId),
      decide,
      rateTrust,
      reset,
    }),
    [draft, history, currentId, decide, rateTrust, reset],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside SessionProvider');
  return ctx;
}
