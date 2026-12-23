/**
 * Calm, neutral palette: warm paper background, ink text, colour only for
 * warnings. Choices on the check card share one neutral style so the design
 * does not nudge study participants towards any option.
 */
export const colors = {
  background: '#F5F3EE',
  surface: '#FFFFFF',
  sunken: '#EDEAE3',
  text: '#1F2633',
  muted: '#6B7180',
  border: '#E2DED5',
  primary: '#24324A',
  onPrimary: '#FFFFFF',
  warning: '#8A2F22',
};

export const spacing = { xs: 4, s: 8, m: 16, l: 24, xl: 32 };

export const radius = { s: 8, m: 14, round: 999 };

export const type = {
  title: { fontSize: 24, fontWeight: '700' as const, color: colors.text, letterSpacing: -0.3 },
  subtitle: { fontSize: 15, lineHeight: 21, color: colors.muted },
  section: { fontSize: 13, fontWeight: '600' as const, color: colors.muted, letterSpacing: 0.2 },
  body: { fontSize: 16, lineHeight: 24, color: colors.text },
  small: { fontSize: 13, lineHeight: 18, color: colors.muted },
};

/** Marker colours for personal data and risk levels. */
export const highlight = {
  piiBackground: '#F8E3B5',
  piiText: '#5C3B00',
  risk: {
    low: { background: '#E4EFE7', text: '#2F5D3A', bar: '#5E9B6E' },
    medium: { background: '#F7ECD6', text: '#7A5212', bar: '#C9932F' },
    high: { background: '#F6E1DC', text: '#8A2F22', bar: '#C2553F' },
  },
};
