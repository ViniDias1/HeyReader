import React from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { PomodoroConfig, PomodoroSession, PomodoroState, PomodoroStats } from '../types';

interface PomodoroStore extends PomodoroState {
  config: PomodoroConfig;
  sessions: PomodoroSession[];
  
  // Actions - Timer
  startTimer: () => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  stopTimer: () => void;
  tick: () => void;
  completeSession: () => void;
  resetPomodoro: () => void;
  
  // Actions - Config
  updateConfig: (config: Partial<PomodoroConfig>) => void;
  
  // Actions - Sessions
  getStats: () => PomodoroStats;
  getSessionsForToday: () => PomodoroSession[];
  getSessionsForBook: (bookId: string) => PomodoroSession[];
}

const DEFAULT_CONFIG: PomodoroConfig = {
  focusTime: 25,
  shortBreak: 5,
  longBreak: 15,
  cyclesUntilLongBreak: 4,
  autoStartBreaks: false,
  autoStartPomodoros: false,
  soundEnabled: true,
  soundVolume: 0.5,
  notificationsEnabled: true,
};

export const usePomodoroStore = create<PomodoroStore>()(
  persist(
    (set, get) => ({
      isRunning: false,
      isPaused: false,
      currentSession: undefined,
      timeRemaining: 0,
      currentCycle: 0,
      totalCycles: 0,
      config: DEFAULT_CONFIG,
      sessions: [],

      startTimer: () => {
        const { config, currentCycle, totalCycles, sessions } = get();
        
        // Verifica qual foi a última sessão completada
        const lastCompletedSession = sessions.filter(s => s.completed).slice(-1)[0];
        
        let sessionType: PomodoroSession['type'] = 'focus';
        let duration = config.focusTime;

        // Se a última sessão completada foi de foco, inicia uma pausa
        if (lastCompletedSession && lastCompletedSession.type === 'focus') {
          // Verifica se deve ser pausa longa ou curta
          if (currentCycle > 0 && currentCycle % config.cyclesUntilLongBreak === 0) {
            sessionType = 'long-break';
            duration = config.longBreak;
          } else {
            sessionType = 'short-break';
            duration = config.shortBreak;
          }
        }
        // Caso contrário, inicia sessão de foco (padrão)

        const newSession: PomodoroSession = {
          id: crypto.randomUUID(),
          type: sessionType,
          duration,
          completed: false,
          startTime: new Date(),
        };

        set({
          isRunning: true,
          isPaused: false,
          currentSession: newSession,
          timeRemaining: duration * 60, // converter para segundos
          totalCycles: totalCycles + 1,
        });
      },

      pauseTimer: () => {
        set({ isPaused: true, isRunning: false });
      },

      resumeTimer: () => {
        set({ isPaused: false, isRunning: true });
      },

      stopTimer: () => {
        set({
          isRunning: false,
          isPaused: false,
          currentSession: undefined,
          timeRemaining: 0,
        });
      },

      tick: () => {
        const { timeRemaining, isRunning } = get();
        
        if (!isRunning || timeRemaining <= 0) return;

        const newTimeRemaining = timeRemaining - 1;

        if (newTimeRemaining <= 0) {
          get().completeSession();
        } else {
          set({ timeRemaining: newTimeRemaining });
        }
      },

      completeSession: () => {
        const { currentSession, currentCycle, config, sessions } = get();
        
        if (!currentSession) return;

        const completedSession: PomodoroSession = {
          ...currentSession,
          completed: true,
          endTime: new Date(),
        };

        const newSessions = [...sessions, completedSession];
        const newCycle = currentSession.type === 'focus' ? currentCycle + 1 : currentCycle;

        set({
          sessions: newSessions,
          currentSession: undefined,
          isRunning: false,
          isPaused: false,
          timeRemaining: 0,
          currentCycle: newCycle,
        });

        // Auto-start próxima sessão se configurado
        if (
          (currentSession.type === 'focus' && config.autoStartBreaks) ||
          (currentSession.type !== 'focus' && config.autoStartPomodoros)
        ) {
          setTimeout(() => get().startTimer(), 1000);
        }

        // Notificação
        if (config.notificationsEnabled && 'Notification' in window) {
          if (Notification.permission === 'granted') {
            new Notification('Pomodoro', {
              body: currentSession.type === 'focus' 
                ? 'Sessão de foco concluída! Hora de descansar.' 
                : 'Descanso concluído! Pronto para focar?',
            });
          }
        }
      },

      updateConfig: (configUpdates) => {
        set((state) => ({
          config: { ...state.config, ...configUpdates },
        }));
      },

      resetPomodoro: () => {
        set({
          isRunning: false,
          isPaused: false,
          currentSession: undefined,
          timeRemaining: 0,
          currentCycle: 0,
          totalCycles: 0,
          sessions: [],
        });
      },

      getStats: () => {
        const { sessions } = get();
        const focusSessions = sessions.filter((s) => s.type === 'focus' && s.completed);
        
        const totalSessions = focusSessions.length;
        const totalFocusTime = focusSessions.reduce((total, s) => total + s.duration, 0);

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const todaySessions = focusSessions.filter(
          (s) => new Date(s.startTime) >= today
        );
        
        const sessionsToday = todaySessions.length;
        const focusTimeToday = todaySessions.reduce((total, s) => total + s.duration, 0);

        // Calcular média e streak (simplificado)
        const averageSessionsPerDay = totalSessions / Math.max(1, 
          Math.ceil((Date.now() - new Date(sessions[0]?.startTime || Date.now()).getTime()) / (1000 * 60 * 60 * 24))
        );

        return {
          totalSessions,
          totalFocusTime,
          sessionsToday,
          focusTimeToday,
          averageSessionsPerDay,
          longestStreak: 0, // TODO: Implementar cálculo de streak
        };
      },

      getSessionsForToday: () => {
        const { sessions } = get();
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        return sessions.filter((s) => new Date(s.startTime) >= today);
      },

      getSessionsForBook: (bookId) => {
        return get().sessions.filter((s) => s.bookId === bookId);
      },
    }),
    {
      name: 'pomodoro-storage',
      partialize: (state) => ({
        config: state.config,
        sessions: state.sessions,
        currentCycle: state.currentCycle,
        totalCycles: state.totalCycles,
      }),
    }
  )
);

// Hook para sincronizar timer
export const usePomodoroTimer = () => {
  const tick = usePomodoroStore((state) => state.tick);
  const isRunning = usePomodoroStore((state) => state.isRunning);

  React.useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      tick();
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, tick]);
};
