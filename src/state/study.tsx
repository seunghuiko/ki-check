import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { findScenario } from '@/data/scenarios';
import { createSession } from '@/lib/study';
import type { PlannedTask, StudyEvent, StudySession, Trial } from '@/types';

const STORAGE_KEY = 'kicheck.study.v1';

interface Stored {
  sessions: StudySession[];
  activeId?: string;
  /** True while the participant waits between block 1 and 2. */
  paused?: boolean;
  /** When the current task was shown (set when a task becomes current). */
  taskStartedAt?: string;
}

export type Phase = 'idle' | 'task' | 'pause' | 'done';

interface StudyValue {
  loaded: boolean;
  sessions: StudySession[];
  active: StudySession | undefined;
  phase: Phase;
  /** Index of the current task in active.plan. */
  taskIndex: number;
  currentTask: PlannedTask | undefined;
  taskStartedAt: string | undefined;
  start: (participantId: string) => StudySession | undefined;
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

export function StudyProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useState<Stored>({ sessions: [] });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => raw && setStored(JSON.parse(raw) as Stored))
      .catch((e) => console.warn('Could not load study data', e))
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(stored)).catch((e) => console.warn('Could not save study data', e));
  }, [stored, loaded]);

  const active = stored.sessions.find((s) => s.id === stored.activeId);
  const taskIndex = active?.trials.length ?? 0;
  const currentTask = active?.plan[taskIndex];
  const phase: Phase = !active ? 'idle' : !currentTask ? 'done' : stored.paused ? 'pause' : 'task';

  const updateActive = useCallback((fn: (s: StudySession) => StudySession, extra?: Partial<Stored>) => {
    setStored((prev) => ({
      ...prev,
      ...extra,
      sessions: prev.sessions.map((s) => (s.id === prev.activeId ? fn(s) : s)),
    }));
  }, []);

  const start = useCallback((participantId: string) => {
    const created = createSession(participantId);
    if (!created) return undefined;
    const at = now();
    const session = { ...created, events: [startEvent(created, 0, at)] };
    setStored((prev) => ({ sessions: [...prev.sessions, session], activeId: session.id, paused: false, taskStartedAt: at }));
    return session;
  }, []);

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
      const at = now();
      updateActive(
        (s) => ({
          ...s,
          trials: [...s.trials, trial],
          events: [
            ...s.events,
            { at, taskIndex: trial.taskIndex, type: 'task_end' },
            ...(startsNow ? [startEvent(s, trial.taskIndex + 1, at)] : []),
          ],
          finishedAt: next ? undefined : at,
        }),
        { paused: blockEnds, taskStartedAt: startsNow ? at : undefined },
      );
      return !next ? 'done' : blockEnds ? 'pause' : 'task';
    },
    [active, updateActive],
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
      phase,
      taskIndex,
      currentTask,
      taskStartedAt: stored.taskStartedAt,
      start,
      logEvent,
      finishTask,
      continueAfterPause,
      end,
      clearAll,
    }),
    [loaded, stored.sessions, stored.taskStartedAt, active, phase, taskIndex, currentTask, start, logEvent, finishTask, continueAfterPause, end, clearAll],
  );

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error('useStudy must be used inside StudyProvider');
  return ctx;
}
