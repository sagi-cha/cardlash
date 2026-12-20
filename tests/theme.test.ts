import { describe, expect, it } from 'vitest';

import { DEFAULT_THEME, isThemeId, THEMES } from '../shared/themes';

describe('themes', () => {
  it('has unique ids and a default that exists', () => {
    const ids = THEMES.map(theme => theme.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain(DEFAULT_THEME);
  });

  it('has a background, surface and accent swatch per theme', () => {
    for (const theme of THEMES) {
      expect(theme.label.length).toBeGreaterThan(0);
      expect(theme.swatch).toHaveLength(3);
      for (const color of theme.swatch) expect(color).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it('only accepts known theme ids', () => {
    expect(isThemeId('light')).toBe(true);
    expect(isThemeId('tokyo-night')).toBe(true);
    expect(isThemeId('solarized')).toBe(false);
    expect(isThemeId('')).toBe(false);
  });
});
