export interface ReadingSession {
  id: string;
  bookId: string;
  bookTitle: string;
  totalPages: number;
  paginaInicial: number;
  paginaAtual: number;
  startedAt: string; // ISO date
  endedAt?: string; // ISO date
  status: 'active' | 'paused' | 'finished';
}

export interface ReadingLog {
  id: string;
  sessionId: string;
  bookId: string;
  bookTitle: string;
  paginaInicial: number;
  paginaFinal: number;
  paginasLidas: number;
  createdAt: string; // ISO date
}

export interface ReadingProgress {
  paginasLidas: number;
  paginasRestantes: number;
  porcentagem: number;
}
