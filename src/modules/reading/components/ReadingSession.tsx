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
  
  const currentBookId = activeSession?.bookId || selectedBookId;
  const allLogs = currentBookId ? getBookLogs(currentBookId) : [];
  
  const LOGS_PER_PAGE = 8;
  const totalPages = Math.ceil(allLogs.length / LOGS_PER_PAGE);
  const startIndex = (currentPage - 1) * LOGS_PER_PAGE;
  const displayLogs = allLogs.slice(startIndex, startIndex + LOGS_PER_PAGE);

  useEffect(() => {
    if (activeSession) {
      setPageInput(activeSession.paginaAtual.toString());
    }
  }, [activeSession]);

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

      setSelectedBookId(bookId);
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

      updateBook(activeSession.bookId, { 
        status: 'completed',
        currentPage: activeSession.totalPages 
      });

      finishSession();
      setPageInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao concluir livro');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleUpdateProgress();
    }
  };

  // Sem sessão ativa
  if (!activeSession) {
    return (
      <div className="container container-narrow" style={{ paddingTop: 'var(--space-8)' }}>
        <div style={{ marginBottom: 'var(--space-8)', textAlign: 'center' }}>
          <h2 style={{ 
            fontSize: 'var(--text-3xl)', 
            fontWeight: '800',
            marginBottom: 'var(--space-3)',
          }}>
            Iniciar Sessão de Leitura
          </h2>
          <p style={{ 
            fontSize: 'var(--text-base)', 
            color: 'var(--color-text-secondary)',
          }}>
            Escolha um livro para começar a registrar seu progresso
          </p>
        </div>

        {error && (
          <div
            className="card animate-fade-in"
            style={{
              padding: 'var(--space-4)',
              marginBottom: 'var(--space-6)',
              backgroundColor: 'rgba(244, 63, 94, 0.1)',
              border: '1px solid var(--color-accent)',
              color: 'var(--color-accent)',
            }}
            role="alert"
          >
            {error}
          </div>
        )}

        {readingBooks.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 'var(--space-16)' }}>
            <svg
              style={{
                width: '64px',
                height: '64px',
                margin: '0 auto var(--space-4)',
                color: 'var(--color-text-muted)',
              }}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
            <h3 style={{ 
              fontSize: 'var(--text-xl)', 
              fontWeight: '600',
              marginBottom: 'var(--space-2)',
            }}>
              Nenhum livro em leitura
            </h3>
            <p style={{ fontSize: 'var(--text-base)', color: 'var(--color-text-secondary)' }}>
              Vá até a Biblioteca e marque um livro como "Lendo" para iniciar
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {readingBooks.map((book) => {
              const progressPercent = book.totalPages > 0 
                ? Math.round((book.currentPage / book.totalPages) * 100)
                : 0;
              
              return (
                <div
                  key={book.id}
                  className="card card-hover animate-fade-in"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-4)',
                  }}
                >
                  <div style={{ display: 'flex', gap: 'var(--space-4)', alignItems: 'flex-start' }}>
                    <div
                      style={{
                        width: '80px',
                        height: '120px',
                        borderRadius: 'var(--radius-md)',
                        overflow: 'hidden',
                        flexShrink: 0,
                        backgroundColor: 'var(--color-surface-hover)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {book.coverUrl ? (
                        <img
                          src={book.coverUrl}
                          alt={`Capa de ${book.title}`}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <svg
                          style={{ width: '32px', height: '32px', color: 'var(--color-text-muted)' }}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                          />
                        </svg>
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3 style={{ 
                        fontSize: 'var(--text-xl)', 
                        fontWeight: '700',
                        marginBottom: 'var(--space-1)',
                      }}>
                        {book.title}
                      </h3>
                      <p style={{ 
                        fontSize: 'var(--text-sm)', 
                        color: 'var(--color-text-secondary)',
                        marginBottom: 'var(--space-4)',
                      }}>
                        {book.author}
                      </p>
                      <div>
                        <div style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center',
                          marginBottom: 'var(--space-2)',
                        }}>
                          <span style={{ 
                            fontSize: 'var(--text-sm)', 
                            color: 'var(--color-text-secondary)',
                          }}>
                            Página {book.currentPage} de {book.totalPages}
                          </span>
                          <span style={{ 
                            fontSize: 'var(--text-sm)', 
                            fontWeight: '700',
                            color: 'var(--color-primary)',
                          }}>
                            {progressPercent}%
                          </span>
                        </div>
                        <div
                          style={{
                            width: '100%',
                            height: '8px',
                            backgroundColor: 'var(--color-surface-hover)',
                            borderRadius: 'var(--radius-full)',
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              height: '100%',
                              width: `${progressPercent}%`,
                              backgroundColor: 'var(--color-primary)',
                              transition: 'width var(--transition-base)',
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleStartSession(book.id)}
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                  >
                    <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M3 1.713a.7.7 0 0 1 1.05-.607l10.89 6.288a.7.7 0 0 1 0 1.212L4.05 14.894A.7.7 0 0 1 3 14.288V1.713z"/>
                    </svg>
                    Iniciar Sessão
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Sessão ativa — Interface focada
  return (
    <div className="container container-narrow" style={{ paddingTop: 'var(--space-8)' }}>
      {/* Header */}
      <div style={{ marginBottom: 'var(--space-8)', textAlign: 'center' }}>
        <div 
          className="badge"
          style={{
            backgroundColor: 'rgba(99, 102, 241, 0.1)',
            color: 'var(--color-primary)',
            marginBottom: 'var(--space-4)',
          }}
        >
          Sessão Ativa
        </div>
        <h2 style={{ 
          fontSize: 'var(--text-3xl)', 
          fontWeight: '800',
          marginBottom: 'var(--space-2)',
        }}>
          {activeSession.bookTitle}
        </h2>
        <p style={{ 
          fontSize: 'var(--text-base)', 
          color: 'var(--color-text-secondary)',
        }}>
          {activeSession.totalPages} páginas no total
        </p>
      </div>

      {error && (
        <div
          className="card animate-fade-in"
          style={{
            padding: 'var(--space-4)',
            marginBottom: 'var(--space-6)',
            backgroundColor: 'rgba(244, 63, 94, 0.1)',
            border: '1px solid var(--color-accent)',
            color: 'var(--color-accent)',
          }}
          role="alert"
        >
          {error}
        </div>
      )}

      {/* Card de progresso — Destaque visual */}
      <div 
        className="card"
        style={{ 
          marginBottom: 'var(--space-6)',
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, rgba(99, 102, 241, 0.02) 100%)',
        }}
      >
        <div style={{ marginBottom: 'var(--space-6)' }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: 'var(--space-3)',
          }}>
            <span style={{ 
              fontSize: 'var(--text-sm)', 
              fontWeight: '600',
              color: 'var(--color-text-secondary)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}>
              Progresso
            </span>
            <span style={{ 
              fontSize: 'var(--text-2xl)', 
              fontWeight: '800',
              color: 'var(--color-primary)',
            }}>
              {progress?.porcentagem}%
            </span>
          </div>
          <div
            style={{
              width: '100%',
              height: '12px',
              backgroundColor: 'var(--color-surface-hover)',
              borderRadius: 'var(--radius-full)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${progress?.porcentagem}%`,
                background: 'linear-gradient(90deg, var(--color-primary) 0%, var(--color-primary-light) 100%)',
                transition: 'width var(--transition-slow)',
              }}
              role="progressbar"
              aria-valuenow={progress?.porcentagem}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
        </div>

        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '1fr 1fr', 
          gap: 'var(--space-6)',
        }}>
          <div>
            <p style={{ 
              fontSize: 'var(--text-xs)', 
              color: 'var(--color-text-tertiary)',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              marginBottom: 'var(--space-2)',
            }}>
              Página Atual
            </p>
            <p style={{ 
              fontSize: 'var(--text-4xl)', 
              fontWeight: '800',
              color: 'var(--color-text-primary)',
              lineHeight: 1,
            }}>
              {activeSession?.paginaAtual}
            </p>
            <p style={{ 
              fontSize: 'var(--text-sm)', 
              color: 'var(--color-text-secondary)',
              marginTop: 'var(--space-1)',
            }}>
              de {activeSession?.totalPages}
            </p>
          </div>
          <div>
            <p style={{ 
              fontSize: 'var(--text-xs)', 
              color: 'var(--color-text-tertiary)',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              marginBottom: 'var(--space-2)',
            }}>
              Páginas Restantes
            </p>
            <p style={{ 
              fontSize: 'var(--text-4xl)', 
              fontWeight: '800',
              color: 'var(--color-text-primary)',
              lineHeight: 1,
            }}>
              {progress?.paginasRestantes}
            </p>
            <p style={{ 
              fontSize: 'var(--text-sm)', 
              color: 'var(--color-text-secondary)',
              marginTop: 'var(--space-1)',
            }}>
              para concluir
            </p>
          </div>
        </div>
      </div>

      {/* Atualizar progresso */}
      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <label
          htmlFor="page-input"
          style={{
            display: 'block',
            fontSize: 'var(--text-sm)',
            fontWeight: '600',
            marginBottom: 'var(--space-3)',
          }}
        >
          Atualizar Progresso
        </label>
        <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
          <input
            id="page-input"
            type="number"
            className="input"
            value={pageInput}
            onChange={(e) => setPageInput(e.target.value)}
            onKeyPress={handleKeyPress}
            min={activeSession.paginaAtual}
            max={activeSession.totalPages}
            placeholder={`Digite a página (${activeSession.paginaAtual}-${activeSession.totalPages})`}
            style={{ flex: 1 }}
          />
          <button
            onClick={handleUpdateProgress}
            className="btn btn-primary"
            style={{ minWidth: '120px' }}
          >
            Salvar
          </button>
        </div>
      </div>

      {/* Botão concluir — Apenas em 100% */}
      {progress?.porcentagem === 100 && (
        <button
          onClick={handleFinish}
          className="btn animate-fade-in"
          style={{ 
            width: '100%', 
            backgroundColor: 'var(--color-success)', 
            color: 'white',
            marginBottom: 'var(--space-6)',
            padding: 'var(--space-4)',
            fontSize: 'var(--text-lg)',
            fontWeight: '700',
          }}
        >
          <svg width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
            <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zm-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z"/>
          </svg>
          Concluir Livro
        </button>
      )}

      {/* Histórico — Discreto mas sempre visível */}
      <div className="card card-flat">
        <h3 style={{ 
          fontSize: 'var(--text-base)', 
          fontWeight: '700',
          marginBottom: 'var(--space-4)',
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-2)',
        }}>
          <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
            <path d="M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71V3.5z"/>
            <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0z"/>
          </svg>
          Histórico de Leitura
          {allLogs.length > 0 && (
            <span className="badge badge-secondary" style={{ marginLeft: 'auto' }}>
              {allLogs.length}
            </span>
          )}
        </h3>
        
        {allLogs.length === 0 ? (
          <p style={{ 
            fontSize: 'var(--text-sm)', 
            color: 'var(--color-text-tertiary)',
            textAlign: 'center',
            padding: 'var(--space-8)',
          }}>
            Atualize a página para criar o primeiro registro
          </p>
        ) : (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {displayLogs.map((log) => (
                <div
                  key={log.id}
                  style={{
                    padding: 'var(--space-3)',
                    backgroundColor: 'var(--color-background)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border-light)',
                  }}
                >
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}>
                    <span style={{ 
                      fontSize: 'var(--text-sm)', 
                      color: 'var(--color-text-secondary)',
                    }}>
                      Pág. {log.paginaInicial} → {log.paginaFinal}
                    </span>
                    <span style={{ 
                      fontSize: 'var(--text-sm)', 
                      fontWeight: '700',
                      color: 'var(--color-primary)',
                    }}>
                      +{log.paginasLidas}
                    </span>
                  </div>
                  <div style={{ 
                    fontSize: 'var(--text-xs)', 
                    color: 'var(--color-text-tertiary)',
                    marginTop: 'var(--space-1)',
                  }}>
                    {new Date(log.createdAt).toLocaleString('pt-BR')}
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div style={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                gap: 'var(--space-3)',
                marginTop: 'var(--space-4)',
                paddingTop: 'var(--space-4)',
                borderTop: '1px solid var(--color-border-light)',
              }}>
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="btn btn-ghost btn-sm"
                >
                  ← Anterior
                </button>
                
                <span style={{ 
                  fontSize: 'var(--text-sm)', 
                  color: 'var(--color-text-secondary)',
                }}>
                  {currentPage} / {totalPages}
                </span>
                
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="btn btn-ghost btn-sm"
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
