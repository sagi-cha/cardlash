export type ThemeId = 'dark' | 'light' | 'catppuccin' | 'tokyo-night' | 'nord' | 'gruvbox';

export interface ThemeInfo {
  id: ThemeId;
  label: string;
  dark: boolean;
  /** Background, surface and accent, used for the picker preview. */
  swatch: readonly [string, string, string];
}

export const THEMES: readonly ThemeInfo[] = [
  { id: 'dark', label: 'Dark', dark: true, swatch: ['#0b0d12', '#191c25', '#d4a24c'] },
  { id: 'light', label: 'Light', dark: false, swatch: ['#f3efe6', '#fbf8f1', '#95651c'] },
  { id: 'catppuccin', label: 'Catppuccin', dark: true, swatch: ['#1e1e2e', '#313244', '#f9e2af'] },
  { id: 'tokyo-night', label: 'Tokyo Night', dark: true, swatch: ['#1a1b26', '#24283b', '#e0af68'] },
  { id: 'nord', label: 'Nord', dark: true, swatch: ['#2e3440', '#3b4252', '#ebcb8b'] },
  { id: 'gruvbox', label: 'Gruvbox', dark: true, swatch: ['#1d2021', '#3c3836', '#d79921'] },
];

export const DEFAULT_THEME: ThemeId = 'dark';

export function isThemeId(value: string): value is ThemeId {
  return THEMES.some(theme => theme.id === value);
}
