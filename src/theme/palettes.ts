export type AppearanceMode = 'light' | 'dark';

export type ColorPaletteId = 'light' | 'cool' | 'bubblegum';

export type ThemeColors = {
  /** Accent used for headings, links, and selection outlines. */
  primary: string;
  /** Text/icon color on top of `primary`. */
  primaryContrast: string;
  headerBackground: string;
  headerTint: string;
  /** Background of filled buttons such as "Save" and "Post Review". */
  button: string;
  buttonText: string;
  background: string;
  /** Cards, inputs, and other raised surfaces. */
  surface: string;
  /** Banners, pills, and other tinted surfaces. */
  surfaceSubtle: string;
  /** Pressed-state tint for tappable surfaces. */
  surfacePressed: string;
  border: string;
  inputBorder: string;
  text: string;
  /** Body copy inside cards. */
  textSecondary: string;
  /** Labels, locations, and secondary messages. */
  textMuted: string;
  /** Dates, placeholders, and hints. */
  textFaint: string;
  star: string;
  starEmpty: string;
  starPressed: string;
  danger: string;
  success: string;
};

export type PaletteOption = {
  id: ColorPaletteId;
  label: string;
  description: string;
  /** Three preview swatches shown in the settings screen. */
  swatches: [string, string, string];
};

export type ModeOption = {
  id: AppearanceMode;
  label: string;
  glyph: string;
  description: string;
};

export const MODE_OPTIONS: ModeOption[] = [
  { id: 'light', label: 'Light', glyph: '☀', description: 'Bright surfaces' },
  { id: 'dark', label: 'Dark', glyph: '☾', description: 'Dimmed surfaces' },
];

export const PALETTE_OPTIONS: PaletteOption[] = [
  {
    id: 'light',
    label: 'Light',
    description: 'Kean blue with neutral grays',
    swatches: ['#0033A0', '#E8EDFB', '#F59E0B'],
  },
  {
    id: 'cool',
    label: 'Cool',
    description: 'Calm teal and cyan tones',
    swatches: ['#0E7490', '#E0F2FE', '#F59E0B'],
  },
  {
    id: 'bubblegum',
    label: 'Bubblegum',
    description: 'Playful pinks and magenta',
    swatches: ['#BE185D', '#FCE7F3', '#DB2777'],
  },
];

const LIGHT_BASE: ThemeColors = {
  primary: '#0033A0',
  primaryContrast: '#FFFFFF',
  headerBackground: '#0033A0',
  headerTint: '#FFFFFF',
  button: '#0033A0',
  buttonText: '#FFFFFF',
  background: '#F3F4F6',
  surface: '#FFFFFF',
  surfaceSubtle: '#E8EDFB',
  surfacePressed: '#E8EDFB',
  border: '#E5E7EB',
  inputBorder: '#D1D5DB',
  text: '#111827',
  textSecondary: '#374151',
  textMuted: '#6B7280',
  textFaint: '#9CA3AF',
  star: '#F59E0B',
  starEmpty: '#D1D5DB',
  starPressed: '#FEF3C7',
  danger: '#DC2626',
  success: '#059669',
};

const DARK_BASE: ThemeColors = {
  primary: '#93C5FD',
  primaryContrast: '#0B1220',
  headerBackground: '#0A1633',
  headerTint: '#F3F4F6',
  button: '#2563EB',
  buttonText: '#FFFFFF',
  background: '#0B1220',
  surface: '#151E2F',
  surfaceSubtle: '#1B2A45',
  surfacePressed: '#22304A',
  border: '#263449',
  inputBorder: '#334155',
  text: '#F3F4F6',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  textFaint: '#64748B',
  star: '#FBBF24',
  starEmpty: '#3F4D63',
  starPressed: '#352D16',
  danger: '#F87171',
  success: '#34D399',
};

function withOverrides(base: ThemeColors, overrides: Partial<ThemeColors>): ThemeColors {
  return { ...base, ...overrides };
}

export const THEMES: Record<AppearanceMode, Record<ColorPaletteId, ThemeColors>> = {
  light: {
    light: LIGHT_BASE,
    cool: withOverrides(LIGHT_BASE, {
      primary: '#0E7490',
      headerBackground: '#0B4F5C',
      button: '#0E7490',
      background: '#F0F7F9',
      surfaceSubtle: '#E0F2FE',
      surfacePressed: '#D9F1F5',
      border: '#D9E6EA',
      inputBorder: '#BFD4DA',
      text: '#0F172A',
      textSecondary: '#334155',
      textMuted: '#5B7280',
      textFaint: '#8AA0A9',
      star: '#F59E0B',
      starEmpty: '#C9D8DD',
      success: '#047857',
    }),
    bubblegum: withOverrides(LIGHT_BASE, {
      primary: '#BE185D',
      headerBackground: '#9D174D',
      button: '#BE185D',
      background: '#FDF2F8',
      surfaceSubtle: '#FCE7F3',
      surfacePressed: '#FBD5E8',
      border: '#F5D0E5',
      inputBorder: '#F0BFD8',
      text: '#2B0B19',
      textSecondary: '#4A2436',
      textMuted: '#8A6377',
      textFaint: '#B08CA0',
      star: '#DB2777',
      starEmpty: '#EBC7DA',
      starPressed: '#FCE7F3',
    }),
  },
  dark: {
    light: DARK_BASE,
    cool: withOverrides(DARK_BASE, {
      primary: '#5EEAD4',
      headerBackground: '#031A1F',
      headerTint: '#E6FFFB',
      button: '#0F766E',
      background: '#061A1F',
      surface: '#0C262D',
      surfaceSubtle: '#10333C',
      surfacePressed: '#164049',
      border: '#17414B',
      inputBorder: '#24545F',
      text: '#ECFEFF',
      textSecondary: '#CBE7EA',
      textMuted: '#8FB6BB',
      textFaint: '#5F868C',
      star: '#FBBF24',
      starEmpty: '#2C4A50',
      danger: '#F87171',
      success: '#34D399',
    }),
    bubblegum: withOverrides(DARK_BASE, {
      primary: '#F9A8D4',
      primaryContrast: '#1A0A13',
      headerBackground: '#12060D',
      headerTint: '#FDF2F8',
      button: '#BE185D',
      background: '#1A0A13',
      surface: '#26101C',
      surfaceSubtle: '#351625',
      surfacePressed: '#421B2F',
      border: '#4A2033',
      inputBorder: '#612A45',
      text: '#FDF2F8',
      textSecondary: '#F3D3E5',
      textMuted: '#C99AB0',
      textFaint: '#9A7286',
      star: '#F472B6',
      starEmpty: '#573349',
      starPressed: '#3A1B2B',
      danger: '#FB7185',
      success: '#34D399',
    }),
  },
};

/** Returns the color tokens for a mode + palette combination. */
export function getTheme(mode: AppearanceMode, palette: ColorPaletteId): ThemeColors {
  return THEMES[mode][palette];
}
