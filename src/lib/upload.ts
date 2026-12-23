import type { StudySession } from '@/types';

import { config, uploadConfigured } from './config';

/**
 * Sends a snapshot of the session to the Supabase table `submissions`
 * (REST API, insert only). Each call adds a row; for analysis take the latest
 * row per session_id, preferring kind "final".
 */
export async function uploadSession(session: StudySession, kind: 'partial' | 'final'): Promise<void> {
  if (!uploadConfigured) throw new Error('Die Übermittlung ist nicht eingerichtet');
  const key = config.supabaseKey!;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Prefer: 'return=minimal',
    apikey: key,
  };
  // Legacy anon keys are JWTs and go in Authorization as well; new publishable keys do not.
  if (!key.startsWith('sb_publishable_')) headers.Authorization = `Bearer ${key}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(`${config.supabaseUrl}/rest/v1/submissions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        participant_id: session.participantId,
        session_id: session.id,
        kind,
        payload: session,
      }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`Server antwortet mit ${res.status}`);
  } catch (e) {
    if (e instanceof Error && e.name === 'AbortError') throw new Error('Zeitüberschreitung bei der Übermittlung');
    throw e instanceof Error ? e : new Error('Übermittlung fehlgeschlagen');
  } finally {
    clearTimeout(timeout);
  }
}
