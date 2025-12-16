import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ThemeName, ThemePreferences, CustomTheme } from '../types';

interface ThemeState extends ThemePreferences {
  // Actions
  setTheme: (theme: ThemeName) => void;
  setCustomTheme: (theme: CustomTheme) => void;
  toggleSystemTheme: () => void;
  applyTheme: (themeName: ThemeName) => void;
}

const DEFAULT_PREFERENCES: ThemePreferences = {
  currentTheme: 'light',
  followSystemTheme: true,
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_PREFERENCES,

      setTheme: (theme) => {
        set({ currentTheme: theme });
        get().applyTheme(theme);
      },

      setCustomTheme: (theme) => {
        set({ customTheme: theme, currentTheme: 'custom' });
        applyCustomTheme(theme);
      },

      toggleSystemTheme: () => {
        const newValue = !get().followSystemTheme;
        set({ followSystemTheme: newValue });
        
        if (newValue) {
          const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches 
            ? 'dark' 
            : 'light';
          get().setTheme(systemTheme);
        }
      },

      applyTheme: (themeName) => {
        const root = document.documentElement;
        
        // Remove todas as classes de tema
        root.classList.remove('dark', 'theme-solarized-light', 'theme-solarized-dark', 'theme-focus', 'theme-minimal');
        
        // Aplica o tema selecionado
        if (themeName === 'dark') {
          root.classList.add('dark');
        } else if (themeName !== 'light' && themeName !== 'custom') {
          root.classList.add(`theme-${themeName}`);
        }
        
        // Se for tema custom, aplica variáveis CSS
        if (themeName === 'custom') {
          const customTheme = get().customTheme;
          if (customTheme) {
            applyCustomTheme(customTheme);
          }
        }
      },
    }),
    {
      name: 'theme-storage',
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Aplicar tema ao carregar
          state.applyTheme(state.currentTheme);
          
          // Setup listener para mudanças de tema do sistema
          if (state.followSystemTheme) {
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
              state.setTheme(e.matches ? 'dark' : 'light');
            });
          }
        }
      },
    }
  )
);

function applyCustomTheme(theme: CustomTheme) {
  const root = document.documentElement;
  const { colors, typography, spacing } = theme;

  // Aplicar cores
  root.style.setProperty('--color-primary', colors.primary);
  root.style.setProperty('--color-secondary', colors.secondary);
  root.style.setProperty('--color-accent', colors.accent);
  root.style.setProperty('--color-background', colors.background);
  root.style.setProperty('--color-surface', colors.surface);
  root.style.setProperty('--color-text-primary', colors.textPrimary);
  root.style.setProperty('--color-text-secondary', colors.textSecondary);

  // Aplicar tipografia
  root.style.setProperty('--font-sans', typography.fontSans);
  root.style.setProperty('--font-serif', typography.fontSerif);
  root.style.setProperty('--font-mono', typography.fontMono);
  root.style.fontSize = `${typography.baseFontSize}px`;

  // Aplicar densidade
  const densityValues = {
    compact: '0.5rem',
    normal: '1rem',
    relaxed: '1.5rem',
  };
  root.style.setProperty('--spacing-density-compact', densityValues[spacing.density]);
}
