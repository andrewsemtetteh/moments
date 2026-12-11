import '@/global.css';

import { DarkTheme, ThemeProvider } from 'expo-router';
import { Slot } from 'expo-router';

/**
 * The website: each page (the landing page, /legal/privacy, /legal/terms) draws its own header and
 * footer (components/site/SiteChrome). A plain Slot, so every route shows when you open its link;
 * the old tab wrapper only knew the home page.
 */
export default function WebLayout() {
  return (
    <ThemeProvider value={DarkTheme}>
      <Slot />
    </ThemeProvider>
  );
}
