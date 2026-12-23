/**
 * Build-time settings for the online study, set as EXPO_PUBLIC_* variables
 * (locally in .env, for the website as GitHub repository variables).
 * They end up in the public web bundle, so they must contain nothing secret:
 * the Supabase key is the public "anon"/"publishable" key, and the table only
 * allows inserts (see docs/pilot/06-online.md).
 */
export const config = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL?.replace(/\/$/, ''),
  supabaseKey: process.env.EXPO_PUBLIC_SUPABASE_KEY,
  /** Shown in the consent text, e.g. "Name, Hochschule, E-Mail". */
  contact: process.env.EXPO_PUBLIC_STUDY_CONTACT || '[Kontakt der Studienleitung]',
  /** Date by which the data are deleted or fully anonymized, e.g. "31.12.2027". */
  deleteBy: process.env.EXPO_PUBLIC_STUDY_DELETE_BY || '[Datum]',
};

export const uploadConfigured = Boolean(config.supabaseUrl && config.supabaseKey);
