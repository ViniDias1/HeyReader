export type ThemeName = 
  | 'light' 
  | 'dark' 
  | 'solarized-light' 
  | 'solarized-dark' 
  | 'focus' 
  | 'minimal'
  | 'custom';

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  textPrimary: string;
  textSecondary: string;
}

export interface ThemeTypography {
  fontSans: string;
  fontSerif: string;
  fontMono: string;
  baseFontSize: number;
}

export interface ThemeSpacing {
  density: 'compact' | 'normal' | 'relaxed';
}

export interface CustomTheme {
  name: string;
  colors: ThemeColors;
  typography: ThemeTypography;
  spacing: ThemeSpacing;
}

export interface ThemePreferences {
  currentTheme: ThemeName;
  customTheme?: CustomTheme;
  followSystemTheme: boolean;
}
