// ─── PowerAlert NG Design Tokens ──────────────────────────────────────────
// Inspired by Nigeria's green-white-green flag + electricity amber

export const Colors = {
  // Power status — the core semantic colours
  powerOn:      '#1D9E75',   // teal-green: power is on
  powerOff:     '#D85A30',   // coral-red: power is off
  powerUnknown: '#888780',   // neutral gray: no data

  // Brand
  primary:      '#1D9E75',
  primaryDark:  '#0F6E56',
  primaryLight: '#E1F5EE',

  // Alert / prediction
  alertAmber:   '#BA7517',
  alertAmberBg: '#FAEEDA',

  // Neutrals
  bg:           '#F8F8F6',
  surface:      '#FFFFFF',
  border:       'rgba(0,0,0,0.10)',
  borderStrong: 'rgba(0,0,0,0.20)',

  // Text
  textPrimary:   '#1A1A18',
  textSecondary: '#5F5E5A',
  textTertiary:  '#888780',
  textInverse:   '#FFFFFF',

  // Map overlays (semi-transparent fills)
  mapOn:         'rgba(29,158,117,0.18)',
  mapOff:        'rgba(216,90,48,0.22)',
  mapUnknown:    'rgba(136,135,128,0.12)',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const Typography = {
  h1: { fontSize: 24, fontWeight: '600' as const, color: Colors.textPrimary },
  h2: { fontSize: 20, fontWeight: '600' as const, color: Colors.textPrimary },
  h3: { fontSize: 16, fontWeight: '600' as const, color: Colors.textPrimary },
  body: { fontSize: 15, fontWeight: '400' as const, color: Colors.textPrimary, lineHeight: 22 },
  bodySmall: { fontSize: 13, fontWeight: '400' as const, color: Colors.textSecondary, lineHeight: 19 },
  label: { fontSize: 12, fontWeight: '500' as const, color: Colors.textTertiary, letterSpacing: 0.5 },
  mono: { fontSize: 13, fontFamily: 'monospace' as const },
} as const;
