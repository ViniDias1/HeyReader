import React from 'react';
import { useThemeStore } from '../store';
import type { ThemeName } from '../types';

export const ThemeSelector: React.FC = () => {
  const { currentTheme, setTheme, followSystemTheme, toggleSystemTheme } = useThemeStore();

  const themes: { name: ThemeName; label: string; description: string }[] = [
    { name: 'light', label: 'Claro', description: 'Tema claro padrão' },
    { name: 'dark', label: 'Escuro', description: 'Tema escuro padrão' },
    { name: 'solarized-light', label: 'Solarized Light', description: 'Cores suaves inspiradas no Solarized' },
    { name: 'solarized-dark', label: 'Solarized Dark', description: 'Versão escura do Solarized' },
    { name: 'focus', label: 'Foco', description: 'Cores neutras para máxima concentração' },
    { name: 'minimal', label: 'Minimalista', description: 'Preto e branco, design ultra-clean' },
  ];

  return (
    <div className="card" role="region" aria-label="Seletor de tema">
      <h2 className="text-2xl font-bold mb-6">Aparência</h2>

      {/* Seguir tema do sistema */}
      <div className="mb-6 p-4 bg-surface rounded-lg">
        <label className="flex items-center justify-between cursor-pointer">
          <div>
            <span className="font-medium">Seguir tema do sistema</span>
            <p className="text-sm text-text-secondary mt-1">
              Alterna automaticamente entre claro e escuro
            </p>
          </div>
          <input
            type="checkbox"
            checked={followSystemTheme}
            onChange={toggleSystemTheme}
            className="w-5 h-5 text-primary focus:ring-2 focus:ring-primary"
            aria-label="Seguir tema do sistema operacional"
          />
        </label>
      </div>

      {/* Seletor de Temas */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold mb-4">Escolher Tema</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {themes.map((theme) => (
            <button
              key={theme.name}
              onClick={() => setTheme(theme.name)}
              disabled={followSystemTheme && (theme.name === 'light' || theme.name === 'dark')}
              className={`
                p-4 rounded-lg border-2 transition-all text-left
                ${currentTheme === theme.name 
                  ? 'border-primary bg-primary bg-opacity-10' 
                  : 'border-surface hover:border-primary hover:border-opacity-50'
                }
                ${followSystemTheme && (theme.name === 'light' || theme.name === 'dark')
                  ? 'opacity-50 cursor-not-allowed'
                  : 'cursor-pointer'
                }
              `}
              aria-pressed={currentTheme === theme.name}
              aria-label={`Tema ${theme.label}`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">{theme.label}</span>
                {currentTheme === theme.name && (
                  <svg
                    className="w-5 h-5 text-primary"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </div>
              <p className="text-sm text-text-secondary">{theme.description}</p>
              
              {/* Preview de cores */}
              <div className="flex gap-2 mt-3">
                <div className={`w-6 h-6 rounded-full ${getThemePreviewColor(theme.name, 'primary')}`} aria-hidden="true" />
                <div className={`w-6 h-6 rounded-full ${getThemePreviewColor(theme.name, 'secondary')}`} aria-hidden="true" />
                <div className={`w-6 h-6 rounded-full ${getThemePreviewColor(theme.name, 'accent')}`} aria-hidden="true" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Tema Customizado (placeholder) */}
      <div className="mt-6 p-4 bg-surface rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-medium">Tema Personalizado</span>
            <p className="text-sm text-text-secondary mt-1">
              Crie seu próprio tema com cores customizadas
            </p>
          </div>
          <button className="btn btn-secondary text-sm">
            Personalizar
          </button>
        </div>
      </div>
    </div>
  );
};

// Helper para cores de preview
function getThemePreviewColor(theme: ThemeName, type: 'primary' | 'secondary' | 'accent'): string {
  const colors: Record<string, Record<string, string>> = {
    light: { primary: 'bg-blue-500', secondary: 'bg-purple-500', accent: 'bg-pink-500' },
    dark: { primary: 'bg-blue-400', secondary: 'bg-purple-400', accent: 'bg-pink-400' },
    'solarized-light': { primary: 'bg-[#268bd2]', secondary: 'bg-[#2aa198]', accent: 'bg-[#d33682]' },
    'solarized-dark': { primary: 'bg-[#268bd2]', secondary: 'bg-[#2aa198]', accent: 'bg-[#d33682]' },
    focus: { primary: 'bg-emerald-600', secondary: 'bg-cyan-600', accent: 'bg-amber-500' },
    minimal: { primary: 'bg-black', secondary: 'bg-gray-600', accent: 'bg-gray-400' },
    custom: { primary: 'bg-gray-500', secondary: 'bg-gray-500', accent: 'bg-gray-500' },
  };

  return colors[theme]?.[type] || 'bg-gray-500';
}
