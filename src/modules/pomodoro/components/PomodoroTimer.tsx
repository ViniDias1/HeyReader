import React, { useEffect, useState } from 'react';
import { usePomodoroStore } from '../store';
import { Modal } from '../../../components/Modal';
import { PomodoroSettings } from './PomodoroSettings';

export const PomodoroTimer: React.FC = () => {
  const [showSettings, setShowSettings] = useState(false);
  const {
    isRunning,
    isPaused,
    timeRemaining,
    currentSession,
    currentCycle,
    startTimer,
    pauseTimer,
    resumeTimer,
    stopTimer,
    tick,
  } = usePomodoroStore();

  useEffect(() => {
    if (!isRunning || isPaused) return;

    const interval = setInterval(() => {
      tick();
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, isPaused, tick]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getSessionLabel = () => {
    if (!currentSession) return 'Pronto para começar';
    
    switch (currentSession.type) {
      case 'focus':
        return 'Foco';
      case 'short-break':
        return 'Pausa Curta';
      case 'long-break':
        return 'Pausa Longa';
    }
  };

  const getSessionColor = () => {
    if (!currentSession) return 'var(--color-text-tertiary)';
    
    switch (currentSession.type) {
      case 'focus':
        return 'var(--color-primary)';
      case 'short-break':
        return 'var(--color-success)';
      case 'long-break':
        return 'var(--color-info)';
    }
  };

  const getProgressPercentage = () => {
    if (!currentSession) return 0;
    const totalSeconds = currentSession.duration * 60;
    const elapsed = totalSeconds - timeRemaining;
    const progress = (elapsed / totalSeconds) * 100;
    return Math.min(Math.round(progress), 99.5);
  };

  const progress = getProgressPercentage();
  
  // Configuração dos tracinhos ao redor do círculo
  const totalDashes = 60; // Número de tracinhos
  const radius = 90;
  const centerX = 100;
  const centerY = 100;

  // Calcula quantos tracinhos devem estar preenchidos
  const filledDashes = Math.floor((progress / 100) * totalDashes);

  // Gera os tracinhos
  const renderDashes = () => {
    const dashes = [];
    for (let i = 0; i < totalDashes; i++) {
      const angle = (i / totalDashes) * 2 * Math.PI;
      const x1 = centerX + (radius - 8) * Math.cos(angle);
      const y1 = centerY + (radius - 8) * Math.sin(angle);
      const x2 = centerX + radius * Math.cos(angle);
      const y2 = centerY + radius * Math.sin(angle);
      
      const isFilled = i < filledDashes;
      
      dashes.push(
        <line
          key={i}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={isFilled ? getSessionColor() : 'var(--color-border)'}
          strokeWidth="3"
          strokeLinecap="round"
          opacity={isFilled ? 1 : 0.2}
          style={{
            transition: 'stroke 0.3s ease, opacity 0.3s ease',
          }}
        />
      );
    }
    return dashes;
  };

  return (
    <>
      {/* Interface do Timer — Foco Total */}
      <div 
        className="container" 
        style={{ 
          maxWidth: '600px',
          paddingTop: 'var(--space-16)',
          textAlign: 'center',
        }}
      >
        {/* Botão de configurações — Discreto no canto */}
        <div style={{ 
          position: 'fixed',
          top: 'var(--space-6)',
          right: 'var(--space-6)',
          zIndex: 10,
        }}>
          <button
            onClick={() => setShowSettings(true)}
            className="btn btn-ghost"
            style={{
              width: '48px',
              height: '48px',
              padding: 0,
              borderRadius: 'var(--radius-full)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: 0.4,
              transition: 'opacity var(--transition-fast)',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = '0.4')}
            aria-label="Configurações"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="3"/>
              <path d="M12 1v6m0 6v6m5.196-11.196l-4.243 4.243m-6 6l-4.243 4.243m11.486 0l-4.243-4.243m-6-6L2.804 2.804"/>
            </svg>
          </button>
        </div>

        {/* Ciclo e Tipo de Sessão */}
        <div style={{ marginBottom: 'var(--space-8)' }}>
          <div 
            className="badge"
            style={{
              backgroundColor: `${getSessionColor()}20`,
              color: getSessionColor(),
              fontSize: 'var(--text-sm)',
              fontWeight: '700',
              marginBottom: 'var(--space-3)',
            }}
          >
            Ciclo {currentCycle}
          </div>
          <h2 style={{ 
            fontSize: 'var(--text-2xl)', 
            fontWeight: '700',
            color: 'var(--color-text-primary)',
          }}>
            {getSessionLabel()}
          </h2>
        </div>

        {/* Timer Circular com Tracinhos — Design Moderno */}
        <div 
          style={{ 
            position: 'relative',
            width: '320px',
            height: '320px',
            margin: '0 auto var(--space-12)',
          }}
        >
          <svg 
            style={{
              width: '100%',
              height: '100%',
              transform: 'rotate(-90deg)',
            }}
            viewBox="0 0 200 200"
          >
            {renderDashes()}
          </svg>
          
          {/* Tempo no centro */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center',
            }}
          >
            <div style={{ 
              fontSize: 'var(--text-6xl)', 
              fontWeight: '800',
              fontFamily: 'var(--font-mono)',
              color: 'var(--color-text-primary)',
              lineHeight: 1,
              letterSpacing: '-0.02em',
            }}>
              {formatTime(timeRemaining)}
            </div>
          </div>
        </div>

        {/* Controles — Minimalistas */}
        <div style={{ 
          display: 'flex', 
          gap: 'var(--space-4)',
          justifyContent: 'center',
          alignItems: 'center',
        }}>
          {!isRunning ? (
            <button
              onClick={startTimer}
              className="btn btn-primary btn-lg"
              style={{
                minWidth: '160px',
                fontSize: 'var(--text-lg)',
                fontWeight: '700',
              }}
            >
              <svg width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                <path d="M3 1.713a.7.7 0 0 1 1.05-.607l10.89 6.288a.7.7 0 0 1 0 1.212L4.05 14.894A.7.7 0 0 1 3 14.288V1.713z"/>
              </svg>
              Iniciar
            </button>
          ) : isPaused ? (
            <>
              <button
                onClick={resumeTimer}
                className="btn btn-primary btn-lg"
                style={{ minWidth: '140px' }}
              >
                <svg width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M3 1.713a.7.7 0 0 1 1.05-.607l10.89 6.288a.7.7 0 0 1 0 1.212L4.05 14.894A.7.7 0 0 1 3 14.288V1.713z"/>
                </svg>
                Retomar
              </button>
              <button
                onClick={stopTimer}
                className="btn btn-ghost btn-lg"
                style={{ minWidth: '140px' }}
              >
                <svg width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M5.5 3.5A1.5 1.5 0 0 1 7 5v6a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5zm5 0A1.5 1.5 0 0 1 12 5v6a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5z"/>
                </svg>
                Parar
              </button>
            </>
          ) : (
            <>
              <button
                onClick={pauseTimer}
                className="btn btn-secondary btn-lg"
                style={{ minWidth: '140px' }}
              >
                <svg width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M5.5 3.5A1.5 1.5 0 0 1 7 5v6a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5zm5 0A1.5 1.5 0 0 1 12 5v6a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5z"/>
                </svg>
                Pausar
              </button>
              <button
                onClick={stopTimer}
                className="btn btn-ghost btn-lg"
                style={{ minWidth: '140px' }}
              >
                <svg width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M5 3.5h6A1.5 1.5 0 0 1 12.5 5v6a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 11V5A1.5 1.5 0 0 1 5 3.5z"/>
                </svg>
                Parar
              </button>
            </>
          )}
        </div>

        {/* Progresso textual sutil */}
        {isRunning && (
          <div 
            className="animate-fade-in"
            style={{ 
              marginTop: 'var(--space-8)',
              fontSize: 'var(--text-sm)',
              color: 'var(--color-text-tertiary)',
            }}
          >
            {progress}% concluído
          </div>
        )}
      </div>

      {/* Modal de Configurações */}
      <Modal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        title="Configurações do Pomodoro"
        size="md"
      >
        <PomodoroSettings />
      </Modal>
    </>
  );
};

