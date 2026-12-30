import { currentTheme as currentVizTheme, refreshTheme } from 'devextreme/viz/themes';
import { current } from 'devextreme/ui/themes';
import { ref } from 'vue';

const themes = ['light', 'dark'] as const;
const storageKey = 'app-theme';
const themePrefix = 'theme-';

type Theme = typeof themes[number];

function getNextTheme(theme?: Theme): Theme {
  return themes[themes.indexOf(theme as Theme) + 1] || themes[0];
}

function getCurrentTheme(): Theme {
  return window.localStorage[storageKey] || getNextTheme();
}

const prefixes = ['theme-dx-', 'variables-'];

const loadStylesImports = async (): Promise<void> => {
  await Promise.all([
    ...prefixes.flatMap((prefix) => [
      import(`./styles/${prefix}dark.scss`),
      import(`./styles/${prefix}light.scss`),
    ]),
  ]);
};

function isThemeStyleSheet(styleSheet: CSSStyleSheet, theme: Theme): boolean {
  const themeMarker = `${themePrefix}${theme}`;
  if (import.meta.env.PROD) {
    return !!styleSheet?.href?.includes(`${themeMarker}`);
  }
  try {
    const rules = Array.from(styleSheet.cssRules || []);
    return !!rules.find((rule) => (rule as CSSStyleRule)?.selectorText?.includes(`.${themeMarker}`));
  } catch {
    return false;
  }
}

function switchThemeStyleSheets(enabledTheme: Theme): void {
  const disabledTheme = getNextTheme(enabledTheme);

  Array.from<CSSStyleSheet>(document.styleSheets).forEach((styleSheet) => {
    styleSheet.disabled = isThemeStyleSheet(styleSheet, disabledTheme);
  });
}

export function isFluent(): boolean {
  return current().includes('fluent');
}

class ThemeService {
  private isLoaded = false;

  currentTheme = ref<Theme>(getCurrentTheme());

  async loadThemes(): Promise<void> {
    if (!this.isLoaded) {
      await loadStylesImports();
      this.isLoaded = true;
    }
  }

  async setAppTheme(theme = this.currentTheme.value): Promise<void> {
    await this.loadThemes();

    switchThemeStyleSheets(theme);

    this.currentTheme.value = theme;
    const regexTheme = new RegExp(`\\.(${themes.join('|')})`, 'g');
    currentVizTheme(currentVizTheme().replace(regexTheme, `.${theme}`));
    refreshTheme();
  }

  switchAppTheme(): void {
    const newTheme = getNextTheme(this.currentTheme.value);
    void this.setAppTheme(newTheme);
    window.localStorage[storageKey] = newTheme;
  }
}

export const themeService = new ThemeService();
