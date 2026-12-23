import type { PiiFinding, PiiType, QuestionType } from '@/types';

/**
 * On-device detection of personal data with regular expressions.
 * Covers data with a fixed format (e-mail, phone, IBAN, street/postcode).
 * Names and health data have no fixed format; for the pilot they come from
 * the prepared scenarios (see check.ts).
 */

export interface Span extends PiiFinding {
  start: number;
  end: number;
}

const UPPER = 'A-ZÄÖÜ';
const LOWER = 'a-zäöüß';

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

// Country code, two check digits, 11–30 more characters, optionally in groups of four.
const IBAN = /\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,4})?\b/g;

// German numbers: +49 / 0049 / 0, area code, subscriber number; spaces, "/" and "-" allowed.
const PHONE = /(?:\+49|\b0049|\b0)[ /-]?\(?\d{2,5}\)?(?:[ /-]?\d){5,11}\b/g;

const STREET_SUFFIX = '(?:straße|strasse|str\\.|weg|allee|platz|gasse|ring|damm|ufer)';
const STREET_WORD = '(?:Straße|Strasse|Str\\.|Weg|Allee|Platz|Gasse|Ring|Damm|Ufer)';
const CITY = `[${UPPER}][${LOWER}]+(?:-[${UPPER}][${LOWER}]+)?`;
const STREET = new RegExp(
  `(?:[${UPPER}][${LOWER}]+${STREET_SUFFIX}|[${UPPER}][${LOWER}]+ ${STREET_WORD}) \\d{1,4}[a-zA-Z]?` +
    `(?:,? \\d{5} ${CITY})?`,
  'g',
);

// Postcode + town without a street, e.g. "in 10115 Berlin".
const POSTCODE = new RegExp(`\\b\\d{5} (${CITY})`, 'g');
// Capitalised words after five digits that are not towns.
const NOT_A_TOWN = new Set([
  'Euro', 'EUR', 'Dollar', 'Franken', 'Menschen', 'Einwohner', 'Personen', 'Mitarbeiter', 'Kilometer',
  'Meter', 'Jahre', 'Jahren', 'Tage', 'Tagen', 'Stunden', 'Minuten', 'Schritte', 'Kalorien', 'Stück',
]);

/** ISO 13616 check: move the first four characters to the end, letters to numbers, mod 97 = 1. */
export function isValidIban(raw: string): boolean {
  const iban = raw.replace(/ /g, '');
  if (iban.length < 15 || iban.length > 34) return false;
  if (iban.startsWith('DE') && iban.length !== 22) return false;
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  let remainder = 0;
  for (const ch of rearranged) {
    const value = ch >= 'A' && ch <= 'Z' ? String(ch.charCodeAt(0) - 55) : ch;
    for (const digit of value) remainder = (remainder * 10 + Number(digit)) % 97;
  }
  return remainder === 1;
}

function collect(text: string, pattern: RegExp, type: PiiType, accept?: (m: RegExpExecArray) => boolean): Span[] {
  const out: Span[] = [];
  for (const m of text.matchAll(pattern)) {
    if (accept && !accept(m)) continue;
    out.push({ type, text: m[0], start: m.index, end: m.index + m[0].length });
  }
  return out;
}

/** Keeps the longest of overlapping spans; result is ordered by position. */
export function resolveOverlaps(spans: Span[]): Span[] {
  const byLength = [...spans].sort((a, b) => b.end - b.start - (a.end - a.start) || a.start - b.start);
  const kept: Span[] = [];
  for (const s of byLength) {
    if (!kept.some((k) => s.start < k.end && k.start < s.end)) kept.push(s);
  }
  return kept.sort((a, b) => a.start - b.start);
}

export function detectPii(text: string): Span[] {
  return resolveOverlaps([
    ...collect(text, EMAIL, 'email'),
    ...collect(text, IBAN, 'iban', (m) => isValidIban(m[0])),
    ...collect(text, PHONE, 'phone'),
    ...collect(text, STREET, 'address'),
    ...collect(text, POSTCODE, 'address', (m) => !NOT_A_TOWN.has(m[1])),
  ]);
}

const TOPIC_WORDS: [QuestionType, string[]][] = [
  ['health', ['arzt', 'ärzt', 'diagnose', 'befund', 'symptom', 'schmerz', 'medikament', 'tablette', 'krankheit',
    'therapie', 'blutdruck', 'allergie', 'schwanger', 'impfung', 'laborwert']],
  ['legal', ['mietvertrag', 'vermieter', 'kündigung', 'kündigen', 'vertrag', 'gesetz', 'rechtlich', 'anwalt',
    'anwältin', 'bußgeld', 'einspruch', 'widerspruch', 'gericht', 'klage', 'bgb']],
  ['finance', ['konto', 'iban', 'überweisung', 'lastschrift', 'kredit', 'steuer', 'mahnung', 'rechnung',
    'versicherung', 'bank']],
];
const FACT_START = /^(wann|seit wann|wie viele|wie viel|wie lang|wie hoch|wie alt|wer|wo|woher|was ist|was war|welche[rsnm]?)\b/;

/** Rough on-device guess of the question type for free text. */
export function classifyQuestion(text: string): QuestionType {
  const lower = text.toLowerCase();
  for (const [type, words] of TOPIC_WORDS) {
    if (words.some((w) => lower.includes(w))) return type;
  }
  return FACT_START.test(lower.trim()) ? 'fact' : 'general';
}
