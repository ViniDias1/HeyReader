import React, { useState, useEffect } from 'react';
import { useReadingStore } from '../store';
import { useLibraryStore } from '../../library/store';

export const ReadingSession: React.FC = () => {
  const { 
    activeSession, 
    startSession, 
    finishSession,
    updateProgress,
    getProgress,
    getBookLogs,
  } = useReadingStore();

  const { books, updateBook } = useLibraryStore();
  const [selectedBookId, setSelectedBookId] = useState('');
  const [pageInput, setPageInput] = useState('');
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const readingBooks = books.filter((b) => b.status === 'reading');
  const progress = getProgress();
  
  // SEMPRE mostra todos os logs do livro (sessão ativa ou selecionado)
  const currentBookId = activeSession?.bookId || selectedBookId;
  const allLogs = currentBookId ? getBookLogs(currentBookId) : [];
  
  // Paginação - 7 logs por página
  const LOGS_PER_PAGE = 7;
  const totalPages = Math.ceil(allLogs.length / LOGS_PER_PAGE);
  const startIndex = (currentPage - 1) * LOGS_PER_PAGE;
  const displayLogs = allLogs.slice(startIndex, startIndex + LOGS_PER_PAGE);

  useEffect(() => {
    if (activeSession) {
      setPageInput(activeSession.paginaAtual.toString());
    }
  }, [activeSession]);

  // Reseta paginação quando mudar de livro
  useEffect(() => {
    setCurrentPage(1);
  }, [currentBookId]);

  const handleStartSession = (bookId: string) => {
    try {
      setError('');
      const book = books.find((b) => b.id === bookId);
      
      if (!book) {
        setError('Livro não encontrado.');
        return;
      }

      setSelectedBookId(bookId); // Mantém seleção para mostrar logs
      startSession(book.id, book.title, book.totalPages, book.currentPage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao iniciar sessão');
    }
  };

  const handleUpdateProgress = () => {
    try {
      setError('');
      const newPage = parseInt(pageInput);

      if (isNaN(newPage)) {
        setError('Digite um número válido.');
        return;
      }

      updateProgress(newPage);

      // Atualiza o livro na biblioteca
      if (activeSession) {
        updateBook(activeSession.bookId, { currentPage: newPage });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar progresso');
    }
  };

  const handleFinish = () => {
    try {
      setError('');
      
      if (!activeSession) return;

      // Atualiza livro como concluído
      updateBook(activeSession.bookId, { 
        status: 'completed',
        currentPage: activeSession.totalPages 
      });

      finishSession();
      setPageInput('');
      // NÃO limpa selectedBookId para manter os logs visíveis
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao concluir livro');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleUpdateProgress();
    }
  };

  // Sem sessão ativa - Mostrar livros disponíveis
  if (!activeSession) {
    return (
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>
          Iniciar Sessão de Leitura
        </h2>

        {error && (
          <div
            style={{
              padding: '1rem',
              marginBottom: '1rem',
              backgroundColor: '#fee',
              color: '#c00',
              borderRadius: 'var(--border-radius)',
              border: '1px solid #fcc',
            }}
            role="alert"
          >
            {error}
          </div>
        )}

        {readingBooks.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
              Você não tem livros marcados como "Lendo".
            </p>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
              Vá até a Biblioteca e marque um livro como "Lendo" para iniciar uma sessão.
            </p>
          </div>
        ) : (
          <div>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
              Selecione um livro para iniciar a sessão:
            </p>
            <div style={{ display: 'grid', gap: '1rem' }}>
              {readingBooks.map((book) => {
                const progress = book.totalPages > 0 
                  ? Math.round((book.currentPage / book.totalPages) * 100)
                  : 0;
                
                return (
                  <div
                    key={book.id}
                    className="card"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '1rem',
                      cursor: 'pointer',
                      transition: 'transform 0.15s, box-shadow 0.15s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                        {book.title}
                      </h3>
                      <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '0.75rem' }}>
                        {book.author}
                      </p>
                      <div style={{ marginBottom: '0.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                          <span style={{ color: 'var(--color-text-secondary)' }}>
                            Página {book.currentPage} de {book.totalPages}
                          </span>
                          <span style={{ fontWeight: '600' }}>{progress}%</span>
                        </div>
                        <div
                          style={{
                            width: '100%',
                            height: '6px',
                            backgroundColor: 'var(--color-surface)',
                            borderRadius: '3px',
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              height: '100%',
                              width: `${progress}%`,
                              backgroundColor: 'var(--color-primary)',
                              transition: 'width 0.3s ease',
                            }}
                          />
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleStartSession(book.id)}
                      className="btn btn-primary"
                      style={{ minWidth: '120px' }}
                    >
                      ▶️ Iniciar
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Sessão ativa - Interface de progresso
  return (
    <div style={{ maxWidth: '700px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
          📖 {activeSession.bookTitle}
        </h2>
        <p style={{ color: 'var(--color-text-secondary)' }}>
          Total: {activeSession.totalPages} páginas
        </p>
      </div>

      {error && (
        <div
          style={{
            padding: '1rem',
            marginBottom: '1rem',
            backgroundColor: '#fee',
            color: '#c00',
            borderRadius: 'var(--border-radius)',
            border: '1px solid #fcc',
          }}
          role="alert"
        >
          {error}
        </div>
      )}

      {/* Progresso */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
              Progresso
            </span>
            <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>
              {progress?.porcentagem}%
            </span>
          </div>
          <div
            style={{
              width: '100%',
              height: '12px',
              backgroundColor: 'var(--color-surface)',
              borderRadius: '6px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${progress?.porcentagem}%`,
                backgroundColor: 'var(--color-primary)',
                transition: 'width 0.3s ease',
              }}
              role="progressbar"
              aria-valuenow={progress?.porcentagem}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: '0.25rem' }}>
              Você está na página
            </p>
            <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--color-primary)' }}>
              {activeSession?.paginaAtual}
            </p>
            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>
              de {activeSession?.totalPages}
            </p>
          </div>
          <div>
            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: '0.25rem' }}>
              Faltam para terminar
            </p>
            <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
              {progress?.paginasRestantes}
            </p>
            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>
              páginas
            </p>
          </div>
        </div>
      </div>

      {/* Atualizar Página */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <label
          htmlFor="page-input"
          style={{
            display: 'block',
            fontWeight: '600',
            marginBottom: '0.5rem',
          }}
        >
          Atualizar Página Atual
        </label>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            id="page-input"
            type="number"
            className="input"
            value={pageInput}
            onChange={(e) => setPageInput(e.target.value)}
            onKeyPress={handleKeyPress}
            min={activeSession.paginaAtual}
            max={activeSession.totalPages}
            placeholder="Digite a página"
            style={{ flex: 1 }}
            aria-label="Número da página atual"
          />
          <button
            onClick={handleUpdateProgress}
            className="btn btn-primary"
            style={{ minWidth: '120px' }}
          >
            Atualizar
          </button>
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '0.5rem' }}>
          Última atualização: página {activeSession.paginaAtual}
        </p>
      </div>

      {/* Botão de Concluir Livro (apenas 100%) */}
      {progress?.porcentagem === 100 && (
        <div style={{ marginBottom: '1.5rem' }}>
          <button
            onClick={handleFinish}
            className="btn"
            style={{ 
              width: '100%', 
              backgroundColor: '#10b981', 
              color: 'white',
              fontSize: '1rem',
              padding: '0.75rem',
              fontWeight: '600'
            }}
          >
            🎉 Concluir Livro
          </button>
        </div>
      )}

      {/* Logs do Livro - SEMPRE VISÍVEIS */}
      <div className="card">
        <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem' }}>
          Histórico de Leitura {allLogs.length > 0 && `(${allLogs.length} registros)`}
        </h3>
        {allLogs.length === 0 ? (
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', textAlign: 'center', padding: '1rem' }}>
            Atualize a página para criar o primeiro registro de progresso
          </p>
        ) : (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
              {displayLogs.map((log) => (
                <div
                  key={log.id}
                  style={{
                    padding: '0.75rem',
                    backgroundColor: 'var(--color-background)',
                    borderRadius: 'var(--border-radius)',
                    fontSize: '0.875rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>
                      Página {log.paginaInicial} → {log.paginaFinal}
                    </span>
                    <span style={{ color: 'var(--color-primary)', fontWeight: '600' }}>
                      +{log.paginasLidas} páginas
                    </span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>
                    {new Date(log.createdAt).toLocaleString('pt-BR')}
                  </div>
                </div>
              ))}
            </div>

            {/* Paginação */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', paddingTop: '1rem', borderTop: '1px solid var(--color-surface)' }}>
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="btn"
                  style={{ 
                    padding: '0.5rem 0.75rem',
                    fontSize: '0.875rem',
                    opacity: currentPage === 1 ? 0.5 : 1,
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
                  }}
                >
                  ← Anterior
                </button>
                
                <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                  Página {currentPage} de {totalPages}
                </span>
                
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="btn"
                  style={{ 
                    padding: '0.5rem 0.75rem',
                    fontSize: '0.875rem',
                    opacity: currentPage === totalPages ? 0.5 : 1,
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer'
                  }}
                >
                  Próxima →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
