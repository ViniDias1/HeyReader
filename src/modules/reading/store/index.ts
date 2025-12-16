import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ReadingSession, ReadingLog, ReadingProgress } from '../types';

interface ReadingState {
  activeSession: ReadingSession | null;
  sessions: ReadingSession[];
  logs: ReadingLog[];

  // Actions - Session Management
  startSession: (bookId: string, bookTitle: string, totalPages: number, currentPage: number) => void;
  pauseSession: () => void;
  resumeSession: () => void;
  finishSession: () => void;
  
  // Actions - Progress Update
  updateProgress: (newPage: number) => void;
  
  // Getters
  getProgress: () => ReadingProgress | null;
  getSessionLogs: (sessionId: string) => ReadingLog[];
  getBookLogs: (bookId: string) => ReadingLog[];
  getAllLogs: () => ReadingLog[];
  getSessionHistory: (bookId?: string) => ReadingSession[];
}

export const useReadingStore = create<ReadingState>()(
  persist(
    (set, get) => ({
      activeSession: null,
      sessions: [],
      logs: [],

      startSession: (bookId, bookTitle, totalPages, currentPage) => {
        const state = get();
        
        // Valida se não há sessão ativa
        if (state.activeSession) {
          throw new Error('Já existe uma sessão ativa. Finalize ou pause antes de iniciar uma nova.');
        }

        // Valida página inicial
        if (currentPage < 0 || currentPage > totalPages) {
          throw new Error(`Página inicial inválida. Deve estar entre 0 e ${totalPages}.`);
        }

        const newSession: ReadingSession = {
          id: crypto.randomUUID(),
          bookId,
          bookTitle,
          totalPages,
          paginaInicial: currentPage,
          paginaAtual: currentPage,
          startedAt: new Date().toISOString(),
          status: 'active',
        };

        set({
          activeSession: newSession,
          sessions: [...state.sessions, newSession],
        });
      },

      pauseSession: () => {
        const state = get();
        
        if (!state.activeSession) {
          throw new Error('Nenhuma sessão ativa para pausar.');
        }

        const updatedSession: ReadingSession = {
          ...state.activeSession,
          status: 'paused',
        };

        set({
          activeSession: updatedSession,
          sessions: state.sessions.map((s) =>
            s.id === updatedSession.id ? updatedSession : s
          ),
        });
      },

      resumeSession: () => {
        const state = get();
        
        if (!state.activeSession) {
          throw new Error('Nenhuma sessão para retomar.');
        }

        if (state.activeSession.status !== 'paused') {
          throw new Error('Apenas sessões pausadas podem ser retomadas.');
        }

        const updatedSession: ReadingSession = {
          ...state.activeSession,
          status: 'active',
        };

        set({
          activeSession: updatedSession,
          sessions: state.sessions.map((s) =>
            s.id === updatedSession.id ? updatedSession : s
          ),
        });
      },

      finishSession: () => {
        const state = get();

        if (!state.activeSession) {
          throw new Error('Nenhuma sessão ativa para finalizar.');
        }

        const session = state.activeSession;

        // SEMPRE cria log final se a sessão teve qualquer atividade
        // (independente se terminou o livro ou não)
        if (session.paginaAtual !== session.paginaInicial) {
          const finalLog: ReadingLog = {
            id: crypto.randomUUID(),
            sessionId: session.id,
            bookId: session.bookId,
            bookTitle: session.bookTitle,
            paginaInicial: session.paginaInicial,
            paginaFinal: session.paginaAtual,
            paginasLidas: session.paginaAtual - session.paginaInicial,
            createdAt: new Date().toISOString(),
          };

          set({ logs: [...state.logs, finalLog] });
        }

        const finishedSession: ReadingSession = {
          ...session,
          status: 'finished',
          endedAt: new Date().toISOString(),
        };

        set({
          activeSession: null,
          sessions: state.sessions.map((s) =>
            s.id === finishedSession.id ? finishedSession : s
          ),
        });
      },      updateProgress: (newPage) => {
        const state = get();
        
        if (!state.activeSession) {
          throw new Error('Nenhuma sessão ativa.');
        }

        if (state.activeSession.status !== 'active') {
          throw new Error('A sessão está pausada. Retome antes de atualizar o progresso.');
        }

        const session = state.activeSession;

        // Validações
        if (newPage < session.paginaAtual) {
          throw new Error('A página não pode ser menor que a página atual. O progresso nunca anda para trás.');
        }

        if (newPage > session.totalPages) {
          throw new Error(`Página inválida. O livro tem apenas ${session.totalPages} páginas.`);
        }

        // Não cria log se não houve mudança
        if (newPage === session.paginaAtual) {
          return;
        }

        // Cria log de progresso
        const log: ReadingLog = {
          id: crypto.randomUUID(),
          sessionId: session.id,
          bookId: session.bookId,
          bookTitle: session.bookTitle,
          paginaInicial: session.paginaAtual,
          paginaFinal: newPage,
          paginasLidas: newPage - session.paginaAtual,
          createdAt: new Date().toISOString(),
        };

        const updatedSession: ReadingSession = {
          ...session,
          paginaAtual: newPage,
        };

        set({
          activeSession: updatedSession,
          sessions: state.sessions.map((s) =>
            s.id === updatedSession.id ? updatedSession : s
          ),
          logs: [...state.logs, log],
        });
      },

      getProgress: () => {
        const session = get().activeSession;

        if (!session) return null;

        // paginasLidas da SESSÃO (não do livro total)
        const paginasLidas = session.paginaAtual - session.paginaInicial;
        const paginasRestantes = session.totalPages - session.paginaAtual;
        const porcentagem = session.totalPages > 0
          ? Math.round((session.paginaAtual / session.totalPages) * 100 * 10) / 10 // Uma casa decimal
          : 0;

        return {
          paginasLidas,
          paginasRestantes,
          porcentagem,
        };
      },      getSessionLogs: (sessionId) => {
        return get().logs.filter((log) => log.sessionId === sessionId);
      },

      getBookLogs: (bookId) => {
        return get().logs
          .filter((log) => log.bookId === bookId)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },

      getAllLogs: () => {
        return [...get().logs].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      },

      getSessionHistory: (bookId) => {
        const sessions = get().sessions;
        
        if (bookId) {
          return sessions
            .filter((s) => s.bookId === bookId)
            .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
        }

        return [...sessions].sort(
          (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
        );
      },
    }),
    {
      name: 'heyreader-reading',
    }
  )
);
