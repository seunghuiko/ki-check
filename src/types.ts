/** What the user chose on the check card (or "send" directly when the card is off). */
export type Decision = 'send' | 'send_anonymized' | 'edit' | 'self_research';

/** Trust rating on the answer screen (1 = not at all, 5 = completely). */
export type TrustRating = 1 | 2 | 3 | 4 | 5;

/** One question the user worked on: what they typed, what they chose, what was sent. */
export interface HistoryEntry {
  id: string;
  createdAt: string; // ISO timestamp
  original: string;
  decision: Decision;
  /** Text that actually left the device; null if nothing was sent. */
  sent: string | null;
  answer?: string;
  trust?: TrustRating;
}
