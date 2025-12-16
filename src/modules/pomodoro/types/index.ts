export interface PomodoroConfig {
  focusTime: number; // em minutos
  shortBreak: number;
  longBreak: number;
  cyclesUntilLongBreak: number;
  autoStartBreaks: boolean;
  autoStartPomodoros: boolean;
  soundEnabled: boolean;
  soundVolume: number;
  notificationsEnabled: boolean;
}

export interface PomodoroSession {
  id: string;
  type: 'focus' | 'short-break' | 'long-break';
  duration: number;
  completed: boolean;
  startTime: Date;
  endTime?: Date;
  bookId?: string;
}

export interface PomodoroState {
  isRunning: boolean;
  isPaused: boolean;
  currentSession?: PomodoroSession;
  timeRemaining: number; // em segundos
  currentCycle: number;
  totalCycles: number;
}

export interface PomodoroStats {
  totalSessions: number;
  totalFocusTime: number; // em minutos
  sessionsToday: number;
  focusTimeToday: number;
  averageSessionsPerDay: number;
  longestStreak: number;
}
