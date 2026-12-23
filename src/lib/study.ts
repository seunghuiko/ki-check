import { scenarios } from '@/data/scenarios';
import type { Condition, PlannedTask, StudySession } from '@/types';

/**
 * Within-subjects plan with counterbalancing by participant number:
 * - order: odd numbers start without check card (A), even numbers with it (B);
 * - task set: which task of each matched pair is used in block 1 alternates every two participants;
 * - task order within a block is shuffled with the participant number as seed.
 * So P01–P04 cover all four combinations of order and task set.
 */

export function participantNumber(id: string): number | undefined {
  const digits = id.match(/\d+/)?.[0];
  const n = digits ? Number(digits) : NaN;
  return Number.isInteger(n) && n > 0 ? n : undefined;
}

export function assignment(n: number): { order: 'AB' | 'BA'; taskSet: 0 | 1 } {
  return { order: n % 2 === 1 ? 'AB' : 'BA', taskSet: Math.floor((n - 1) / 2) % 2 === 0 ? 0 : 1 };
}

/** Small deterministic PRNG (mulberry32), so a participant's plan can be rebuilt. */
function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], seed: number): T[] {
  const out = [...items];
  const next = random(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function buildPlan(n: number): PlannedTask[] {
  const { order, taskSet } = assignment(n);
  const pairs = [...new Set(scenarios.map((s) => s.pair))];
  const plan: PlannedTask[] = [];
  ([1, 2] as const).forEach((block) => {
    const condition = order[block - 1] as Condition;
    const member = block === 1 ? taskSet : 1 - taskSet;
    for (const pair of shuffle(pairs, n * 10 + block)) {
      const scenario = scenarios.filter((s) => s.pair === pair)[member];
      plan.push({ scenarioId: scenario.id, pair, block, condition });
    }
  });
  return plan;
}

export function createSession(participantId: string, mode: StudySession['mode'] = 'lab'): StudySession | undefined {
  const n = participantNumber(participantId);
  if (n === undefined) return undefined;
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    participantId: participantId.trim(),
    mode,
    ...assignment(n),
    plan: buildPlan(n),
    trials: [],
    events: [],
    startedAt: new Date().toISOString(),
  };
}

export const CONDITION_LABEL: Record<Condition, string> = {
  A: 'A – ohne Prüfkarte',
  B: 'B – mit Prüfkarte',
};

/** Everything needed for analysis in one JSON document (read in R with jsonlite::fromJSON). */
export function buildExport(sessions: StudySession[]) {
  return {
    app: 'ki-check',
    schemaVersion: 2,
    exportedAt: new Date().toISOString(),
    sessions,
  };
}
