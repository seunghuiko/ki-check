import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Dimensions, Platform } from 'react-native';

import { findScenario } from '@/data/scenarios';
import type { QuestionnairePart } from '@/data/questionnaire';
import { createSession, participantNumber } from '@/lib/study';
import type { PlannedTask, StudyEvent, StudySession, Trial, UploadRecord } from '@/types';

const STORAGE_KEY = 'kicheck.study.v1';

interface Stored {
  sessions: StudySession[];
  activeId?: string;
  /** Lab only: true while the participant waits between block 1 and 2. */
  paused?: boolean;
  /** When the current task was shown (set when a task becomes current). */
  taskStartedAt?: string;
}

export type Phase = 'idle' | 'consent' | 'questionnaire' | 'task' | 'pause' | 'done';

interface StudyValue {
  loaded: boolean;
  sessions: StudySession[];
  active: StudySession | undefined;
  /** True when the app was opened with a personal study link. */
  online: boolean;
  phase: Phase;
  /** Online only: questionnaire part due now. */
  questionnairePart: QuestionnairePart | undefined;
  /** Index of the current task in active.plan. */
  taskIndex: number;
  currentTask: PlannedTask | undefined;
  taskStartedAt: string | undefined;
  start: (participantId: string) => StudySession | undefined;
  giveConsent: () => void;
  /** Saves a questionnaire part and returns the updated session (for upload). */
  submitQuestionnaire: (part: QuestionnairePart, answers: Record<string, string | number>) => StudySession | undefined;
  recordUpload: (record: UploadRecord) => void;
  logEvent: (event: Omit<StudyEvent, 'at' | 'taskIndex'>) => void;
  /** Saves the trial and moves on; returns the phase that follows. */
  finishTask: (trial: Trial) => Phase;
  continueAfterPause: () => void;
  /** Ends the session; aborted sessions stay in the data, marked as aborted. */
  end: (aborted: boolean) => void;
  clearAll: () => void;
}

const StudyContext = createContext<StudyValue | null>(null);

function now() {
  return new Date().toISOString();
}

function startEvent(session: StudySession, taskIndex: number, at: string): StudyEvent {
  return { at, taskIndex, type: 'task_start', text: findScenario(session.plan[taskIndex]?.scenarioId)?.prompt };
}

function blockSize(session: StudySession) {
  return session.plan.filter((t) => t.block === 1).length;
}

/** Where a session stands, derived from its data. */
function phaseOf(session: StudySession | undefined, paused: boolean): { phase: Phase; part?: QuestionnairePart } {
  if (!session) return { phase: 'idle' };
  const done = session.trials.length;
  if (session.mode === 'lab') {
    if (done >= session.plan.length) return { phase: 'done' };
    return { phase: paused ? 'pause' : 'task' };
  }
  const q = session.questionnaires ?? [];
  if (!session.consentAt) return { phase: 'consent' };
  if (!q.includes('A')) return { phase: 'questionnaire', part: 'A' };
  if (done < blockSize(session)) return { phase: 'task' };
  if (!q.includes('B')) return { phase: 'questionnaire', part: 'B' };
  if (done < session.plan.length) return { phase: 'task' };
  if (!q.includes('C')) return { phase: 'questionnaire', part: 'C' };
  if (!q.includes('D')) return { phase: 'questionnaire', part: 'D' };
  return { phase: 'done' };
}

/** Participant code from a personal link (…?pid=P03), web only. */
function linkParticipantId(): string | undefined {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return undefined;
  const pid = new URLSearchParams(window.location.search).get('pid')?.trim().toUpperCase();
  return pid && participantNumber(pid) !== undefined ? pid : undefined;
}

function clientInfo(): StudySession['client'] {
  const { width, height } = Dimensions.get('window');
  return { platform: Platform.OS, width: Math.round(width), height: Math.round(height) };
}

export function StudyProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useState<Stored>({ sessions: [] });
  const [loaded, setLoaded] = useState(false);
  const [linkPid] = useState(linkParticipantId);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        let data: Stored = raw ? (JSON.parse(raw) as Stored) : { sessions: [] };
        if (linkPid) {
          // Resume this participant's online session, or start one.
          const existing = [...data.sessions].reverse().find((s) => s.mode === 'online' && s.participantId === linkPid);
          if (existing) data = { ...data, activeId: existing.id };
          else {
            const created = createSession(linkPid, 'online');
            if (created) {
              const session = { ...created, client: clientInfo(), answers: {}, questionnaires: [] };
              data = { sessions: [...data.sessions, session], activeId: session.id, paused: false };
            }
          }
        }
        setStored(data);
      })
      .catch((e) => console.warn('Could not load study data', e))
      .finally(() => setLoaded(true));
  }, [linkPid]);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(stored)).catch((e) => console.warn('Could not save study data', e));
  }, [stored, loaded]);

  const active = stored.sessions.find((s) => s.id === stored.activeId);
  const taskIndex = active?.trials.length ?? 0;
  const currentTask = active?.plan[taskIndex];
  const { phase, part: questionnairePart } = phaseOf(active, !!stored.paused);

  const updateActive = useCallback((fn: (s: StudySession) => StudySession, extra?: Partial<Stored>) => {
    setStored((prev) => ({
      ...prev,
      ...extra,
      sessions: prev.sessions.map((s) => (s.id === prev.activeId ? fn(s) : s)),
    }));
  }, []);

  const start = useCallback((participantId: string) => {
    const created = createSession(participantId, 'lab');
    if (!created) return undefined;
    const at = now();
    const session = { ...created, events: [startEvent(created, 0, at)] };
    setStored((prev) => ({ sessions: [...prev.sessions, session], activeId: session.id, paused: false, taskStartedAt: at }));
    return session;
  }, []);

  const giveConsent = useCallback(() => updateActive((s) => ({ ...s, consentAt: now() })), [updateActive]);

  const submitQuestionnaire = useCallback(
    (part: QuestionnairePart, answers: Record<string, string | number>) => {
      if (!active) return undefined;
      const at = now();
      const done = [...(active.questionnaires ?? []), part];
      // Parts A and B lead into a block of tasks: the next task starts now.
      const startsTask = part === 'A' || part === 'B';
      const updated: StudySession = {
        ...active,
        answers: { ...active.answers, ...answers },
        questionnaires: done,
        events: startsTask ? [...active.events, startEvent(active, active.trials.length, at)] : active.events,
        finishedAt: part === 'D' ? at : active.finishedAt,
      };
      setStored((prev) => ({
        ...prev,
        taskStartedAt: startsTask ? at : prev.taskStartedAt,
        sessions: prev.sessions.map((s) => (s.id === updated.id ? updated : s)),
      }));
      return updated;
    },
    [active],
  );

  const recordUpload = useCallback(
    (record: UploadRecord) => updateActive((s) => ({ ...s, uploads: [...(s.uploads ?? []), record] })),
    [updateActive],
  );

  const logEvent = useCallback(
    (event: Omit<StudyEvent, 'at' | 'taskIndex'>) => {
      updateActive((s) => ({ ...s, events: [...s.events, { ...event, at: now(), taskIndex: s.trials.length }] }));
    },
    [updateActive],
  );

  const finishTask = useCallback(
    (trial: Trial): Phase => {
      if (!active) return 'idle';
      const next = active.plan[trial.taskIndex + 1];
      const blockEnds = next !== undefined && next.block !== active.plan[trial.taskIndex].block;
      const startsNow = next !== undefined && !blockEnds;
      const lab = active.mode === 'lab';
      const at = now();
      const updated: StudySession = {
        ...active,
        trials: [...active.trials, trial],
        events: [
          ...active.events,
          { at, taskIndex: trial.taskIndex, type: 'task_end' },
          ...(startsNow ? [startEvent(active, trial.taskIndex + 1, at)] : []),
        ],
        finishedAt: lab && !next ? at : active.finishedAt,
      };
      setStored((prev) => ({
        ...prev,
        paused: lab && blockEnds,
        taskStartedAt: startsNow ? at : undefined,
        sessions: prev.sessions.map((s) => (s.id === updated.id ? updated : s)),
      }));
      return phaseOf(updated, lab && blockEnds).phase;
    },
    [active],
  );

  const continueAfterPause = useCallback(() => {
    const at = now();
    updateActive((s) => ({ ...s, events: [...s.events, startEvent(s, s.trials.length, at)] }), {
      paused: false,
      taskStartedAt: at,
    });
  }, [updateActive]);

  const end = useCallback((aborted: boolean) => {
    setStored((prev) => ({
      sessions: prev.sessions.map((s) =>
        s.id === prev.activeId ? { ...s, aborted: aborted || undefined, finishedAt: s.finishedAt ?? now() } : s,
      ),
      activeId: undefined,
      paused: false,
    }));
  }, []);

  const clearAll = useCallback(() => setStored({ sessions: [] }), []);

  const value = useMemo<StudyValue>(
    () => ({
      loaded,
      sessions: stored.sessions,
      active,
      online: active?.mode === 'online',
      phase,
      questionnairePart,
      taskIndex,
      currentTask,
      taskStartedAt: stored.taskStartedAt,
      start,
      giveConsent,
      submitQuestionnaire,
      recordUpload,
      logEvent,
      finishTask,
      continueAfterPause,
      end,
      clearAll,
    }),
    [
      loaded, stored.sessions, stored.taskStartedAt, active, phase, questionnairePart, taskIndex, currentTask, start,
      giveConsent, submitQuestionnaire, recordUpload, logEvent, finishTask, continueAfterPause, end, clearAll,
    ],
  );

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error('useStudy must be used inside StudyProvider');
  return ctx;
}
