import React, { useEffect } from 'react';
import { usePomodoroStore } from '../store';

export const PomodoroTimer: React.FC = () => {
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
        return 'Sessão de Foco';
      case 'short-break':
        return 'Pausa Curta';
      case 'long-break':
        return 'Pausa Longa';
    }
  };

  const getProgressPercentage = () => {
    if (!currentSession) return 0;
    const totalSeconds = currentSession.duration * 60;
    return ((totalSeconds - timeRemaining) / totalSeconds) * 100;
  };

  return (
    <div className="card max-w-md mx-auto" role="region" aria-label="Timer Pomodoro">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">{getSessionLabel()}</h2>
        <p className="text-text-secondary mb-6">Ciclo {currentCycle}</p>
        
        {/* Timer Display */}
        <div className="relative mb-8">
          <svg className="w-64 h-64 mx-auto" viewBox="0 0 200 200">
            {/* Background circle */}
            <circle
              cx="100"
              cy="100"
              r="90"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              className="text-surface"
            />
            {/* Progress circle */}
            <circle
              cx="100"
              cy="100"
              r="90"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
              className="text-primary transition-all duration-1000"
              strokeDasharray={`${2 * Math.PI * 90}`}
              strokeDashoffset={`${2 * Math.PI * 90 * (1 - getProgressPercentage() / 100)}`}
              transform="rotate(-90 100 100)"
            />
          </svg>
          
          {/* Time display */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-6xl font-bold" aria-live="polite">
              {formatTime(timeRemaining)}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-center gap-4">
          {!isRunning && !isPaused && (
            <button
              onClick={startTimer}
              className="btn btn-primary px-8 py-3 text-lg"
              aria-label="Iniciar timer"
            >
              Iniciar
            </button>
          )}
          
          {isRunning && (
            <button
              onClick={pauseTimer}
              className="btn btn-secondary px-8 py-3 text-lg"
              aria-label="Pausar timer"
            >
              Pausar
            </button>
          )}
          
          {isPaused && (
            <>
              <button
                onClick={resumeTimer}
                className="btn btn-primary px-8 py-3 text-lg"
                aria-label="Retomar timer"
              >
                Retomar
              </button>
              <button
                onClick={stopTimer}
                className="btn bg-red-500 text-white px-8 py-3 text-lg hover:bg-red-600"
                aria-label="Parar timer"
              >
                Parar
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
