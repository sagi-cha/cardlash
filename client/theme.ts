import { DEFAULT_THEME, isThemeId, THEMES, type ThemeId } from '../shared/themes';

export { THEMES, type ThemeId };

const THEME_KEY = 'cardlash.theme';

export function loadTheme(): ThemeId {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    return stored && isThemeId(stored) ? stored : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

export function applyTheme(id: ThemeId): void {
  const theme = THEMES.find(entry => entry.id === id) ?? THEMES[0];
  document.documentElement.dataset.theme = theme.id;
  document.documentElement.style.colorScheme = theme.dark ? 'dark' : 'light';
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = theme.swatch[0];
}

export function saveTheme(id: ThemeId): void {
  try {
    localStorage.setItem(THEME_KEY, id);
  } catch {
    // Storage can be unavailable in private modes; the theme still applies for this visit.
  }
}

export function setTheme(id: ThemeId): void {
  saveTheme(id);
  applyTheme(id);
}
