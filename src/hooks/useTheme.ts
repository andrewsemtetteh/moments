import { createContext, useContext, useMemo } from 'react';

import { resolveThemeColors, type AppTheme, type ThemeColors } from '@/constants/design-system';
import { useUIStore } from '@/stores';

/**
 * Fixed colours for one part of the app, whatever theme is saved: the signed-out screens
 * use the welcome's wine (constants/design-system LAUNCH_COLORS). Everything inside reads
 * these through useTheme as usual; outside it, the saved theme.
 */
export const ThemeOverride = createContext<ThemeColors | null>(null);

export function useTheme() {
  const theme = useUIStore((s) => s.theme);
  const setTheme = useUIStore((s) => s.setTheme);
  const override = useContext(ThemeOverride);
  const colors = useMemo(() => override ?? resolveThemeColors(theme), [theme, override]);

  return { theme, setTheme, colors };
}

export function useThemeColors(themeOverride?: AppTheme) {
  const theme = useUIStore((s) => s.theme);
  const override = useContext(ThemeOverride);
  return useMemo(
    () => (themeOverride ? resolveThemeColors(themeOverride) : override ?? resolveThemeColors(theme)),
    [theme, themeOverride, override],
  );
}
