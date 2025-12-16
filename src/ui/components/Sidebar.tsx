import React from 'react';
import { useLibraryStore } from '../../modules/library/store';
import { usePomodoroStore } from '../../modules/pomodoro/store';
import { useLayoutStore } from '../../modules/layout/store';
import type { View } from '../../App';

interface SidebarProps {
  activeView: View;
  onViewChange: (view: View) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeView, onViewChange }) => {
  const libraryStats = useLibraryStore((state) => state.getStats());
  const pomodoroStats = usePomodoroStore((state) => state.getStats());
  const { mode, setMode } = useLayoutStore();

  return (
    <div className="h-full flex flex-col">
      {/* Logo / Brand */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h1 className="text-2xl font-bold text-primary">HeyReader</h1>
        <p className="text-sm text-text-secondary mt-1">Sua biblioteca pessoal</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4" aria-label="Navegação principal">
        <ul className="space-y-2">
          <li>
            <button
              onClick={() => onViewChange('library')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                activeView === 'library'
                  ? 'bg-primary text-white'
                  : 'hover:bg-surface'
              }`}
              aria-current={activeView === 'library' ? 'page' : undefined}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <span>Biblioteca</span>
              <span className="ml-auto text-sm">{libraryStats.total}</span>
            </button>
          </li>

          <li>
            <button
              onClick={() => onViewChange('reading')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                activeView === 'reading'
                  ? 'bg-primary text-white'
                  : 'hover:bg-surface'
              }`}
              aria-current={activeView === 'reading' ? 'page' : undefined}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>Leituras</span>
              <span className="ml-auto text-sm">{libraryStats.reading}</span>
            </button>
          </li>

          <li>
            <button
              onClick={() => onViewChange('pomodoro')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                activeView === 'pomodoro'
                  ? 'bg-primary text-white'
                  : 'hover:bg-surface'
              }`}
              aria-current={activeView === 'pomodoro' ? 'page' : undefined}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Pomodoro</span>
            </button>
          </li>

          <li>
            <button
              onClick={() => onViewChange('settings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                activeView === 'settings'
                  ? 'bg-primary text-white'
                  : 'hover:bg-surface'
              }`}
              aria-current={activeView === 'settings' ? 'page' : undefined}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>Configurações</span>
            </button>
          </li>
        </ul>
      </nav>

      {/* Stats Summary */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-text-secondary">Sessões hoje</span>
            <span className="font-medium">{pomodoroStats.sessionsToday}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-secondary">Tempo de foco</span>
            <span className="font-medium">{pomodoroStats.focusTimeToday}min</span>
          </div>
        </div>
      </div>

      {/* Layout Mode Toggle */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <select
          value={mode}
          onChange={(e) => setMode(e.target.value as any)}
          className="w-full input text-sm"
          aria-label="Modo de visualização"
        >
          <option value="default">Padrão</option>
          <option value="minimal">Minimalista</option>
          <option value="focus">Foco</option>
          <option value="fullscreen">Tela Cheia</option>
        </select>
      </div>
    </div>
  );
};
