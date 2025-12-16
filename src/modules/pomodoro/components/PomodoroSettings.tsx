import React, { useState } from 'react';
import { usePomodoroStore } from '../store';
import type { PomodoroConfig } from '../types';

interface PomodoroSettingsProps {
  onClose?: () => void;
}

export const PomodoroSettings: React.FC<PomodoroSettingsProps> = ({ onClose }) => {
  const { config, updateConfig, resetPomodoro } = usePomodoroStore();
  const [localConfig, setLocalConfig] = useState<PomodoroConfig>(config);

  const handleSave = () => {
    updateConfig(localConfig);
    onClose?.();
  };

  const handleCancel = () => {
    setLocalConfig(config);
    onClose?.();
  };

  const handleReset = () => {
    if (confirm('Deseja resetar todo o histórico do Pomodoro?\n\nIsso irá limpar todas as sessões e recomeçar do zero. Esta ação não pode ser desfeita.')) {
      resetPomodoro();
      alert('Pomodoro resetado! Agora você pode começar do zero.');
      onClose?.();
    }
  };

  const handleChange = (key: keyof PomodoroConfig, value: any) => {
    setLocalConfig((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div role="region" aria-label="Configurações do Pomodoro">
      
      <div className="space-y-6">
        {/* Tempos */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Duração das Sessões</h3>
          
          <div className="space-y-4">
            <div>
              <label htmlFor="focusTime" className="block text-sm font-medium mb-2">
                Tempo de Foco (minutos)
              </label>
              <input
                id="focusTime"
                type="number"
                min="1"
                max="60"
                value={localConfig.focusTime}
                onChange={(e) => handleChange('focusTime', parseInt(e.target.value))}
                className="input"
                aria-describedby="focusTime-description"
              />
              <p id="focusTime-description" className="text-xs text-text-secondary mt-1">
                Tempo dedicado ao foco e trabalho
              </p>
            </div>

            <div>
              <label htmlFor="shortBreak" className="block text-sm font-medium mb-2">
                Pausa Curta (minutos)
              </label>
              <input
                id="shortBreak"
                type="number"
                min="1"
                max="30"
                value={localConfig.shortBreak}
                onChange={(e) => handleChange('shortBreak', parseInt(e.target.value))}
                className="input"
              />
            </div>

            <div>
              <label htmlFor="longBreak" className="block text-sm font-medium mb-2">
                Pausa Longa (minutos)
              </label>
              <input
                id="longBreak"
                type="number"
                min="1"
                max="60"
                value={localConfig.longBreak}
                onChange={(e) => handleChange('longBreak', parseInt(e.target.value))}
                className="input"
              />
            </div>

            <div>
              <label htmlFor="cyclesUntilLongBreak" className="block text-sm font-medium mb-2">
                Ciclos até Pausa Longa
              </label>
              <input
                id="cyclesUntilLongBreak"
                type="number"
                min="2"
                max="10"
                value={localConfig.cyclesUntilLongBreak}
                onChange={(e) => handleChange('cyclesUntilLongBreak', parseInt(e.target.value))}
                className="input"
              />
            </div>
          </div>
        </div>

        {/* Comportamento */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Comportamento</h3>
          
          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={localConfig.autoStartBreaks}
                onChange={(e) => handleChange('autoStartBreaks', e.target.checked)}
                className="w-5 h-5 text-primary focus:ring-2 focus:ring-primary"
              />
              <span>Iniciar pausas automaticamente</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={localConfig.autoStartPomodoros}
                onChange={(e) => handleChange('autoStartPomodoros', e.target.checked)}
                className="w-5 h-5 text-primary focus:ring-2 focus:ring-primary"
              />
              <span>Iniciar pomodoros automaticamente</span>
            </label>
          </div>
        </div>

        {/* Sons e Notificações */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Sons e Notificações</h3>
          
          <div className="space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={localConfig.soundEnabled}
                onChange={(e) => handleChange('soundEnabled', e.target.checked)}
                className="w-5 h-5 text-primary focus:ring-2 focus:ring-primary"
              />
              <span>Habilitar sons</span>
            </label>

            {localConfig.soundEnabled && (
              <div>
                <label htmlFor="soundVolume" className="block text-sm font-medium mb-2">
                  Volume do Som
                </label>
                <input
                  id="soundVolume"
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={localConfig.soundVolume}
                  onChange={(e) => handleChange('soundVolume', parseFloat(e.target.value))}
                  className="w-full"
                  aria-valuemin={0}
                  aria-valuemax={1}
                  aria-valuenow={localConfig.soundVolume}
                />
                <div className="flex justify-between text-xs text-text-secondary mt-1">
                  <span>Mudo</span>
                  <span>{Math.round(localConfig.soundVolume * 100)}%</span>
                </div>
              </div>
            )}

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={localConfig.notificationsEnabled}
                onChange={(e) => handleChange('notificationsEnabled', e.target.checked)}
                className="w-5 h-5 text-primary focus:ring-2 focus:ring-primary"
              />
              <span>Habilitar notificações do sistema</span>
            </label>
          </div>
        </div>

        {/* Resetar Pomodoro */}
        <div style={{ 
          borderTop: '1px solid var(--color-border)', 
          paddingTop: '1.5rem',
          marginTop: '1rem' 
        }}>
          <h3 className="text-lg font-semibold mb-3" style={{ color: 'var(--color-text-primary)' }}>
            Zona de Perigo
          </h3>
          <p style={{ 
            fontSize: '0.875rem', 
            color: 'var(--color-text-secondary)',
            marginBottom: '1rem' 
          }}>
            Resetar irá limpar todo o histórico de sessões e recomeçar os ciclos do zero.
          </p>
          <button
            onClick={handleReset}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: 'var(--border-radius)',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: '500',
              transition: 'opacity 150ms ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.9')}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
          >
            Resetar Histórico
          </button>
        </div>

        {/* Ações */}
        <div className="flex gap-4 pt-4">
          <button
            onClick={handleSave}
            className="btn btn-primary flex-1"
          >
            Salvar Configurações
          </button>
          {onClose && (
            <button
              onClick={handleCancel}
              className="btn btn-secondary"
            >
              Cancelar
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
