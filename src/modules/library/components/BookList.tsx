import React, { useState } from 'react';
import { useLibraryStore } from '../store';
import type { Book } from '../types';

interface BookListProps {
  onEdit?: (book: Book) => void;
}

export const BookList: React.FC<BookListProps> = ({ onEdit }) => {
  const { books, filters, setFilters, deleteBook } = useLibraryStore();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBooks = books.filter((book) => {
    if (filters.status && book.status !== filters.status) return false;
    if (filters.category && !book.categories.includes(filters.category)) return false;
    if (filters.author && book.author !== filters.author) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const getStatusStyle = (status: Book['status']) => {
    switch (status) {
      case 'reading': 
        return {
          bg: 'rgba(99, 102, 241, 0.1)',
          color: 'var(--color-primary)',
        };
      case 'completed': 
        return {
          bg: 'rgba(16, 185, 129, 0.1)',
          color: 'var(--color-success)',
        };
      case 'pending': 
        return {
          bg: 'var(--color-surface-hover)',
          color: 'var(--color-text-tertiary)',
        };
    }
  };

  const getStatusLabel = (status: Book['status']) => {
    switch (status) {
      case 'reading': return 'Lendo';
      case 'completed': return 'Concluído';
      case 'pending': return 'Pendente';
    }
  };

  return (
    <div style={{ maxWidth: 'var(--max-content-width)', margin: '0 auto' }}>
      {/* Header com busca e filtros */}
      <div 
        className="card card-flat"
        style={{ marginBottom: 'var(--space-8)' }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {/* Campo de busca */}
          <div>
            <label htmlFor="search" className="sr-only">Buscar livros</label>
            <input
              id="search"
              type="text"
              placeholder="Buscar por título ou autor..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input"
              style={{
                fontSize: 'var(--text-base)',
                padding: 'var(--space-3) var(--space-4)',
              }}
            />
          </div>

          {/* Filtros - Botões diretos */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
            <button
              onClick={() => setFilters({ status: undefined })}
              className={`btn ${!filters.status ? 'btn-primary' : 'btn-ghost'}`}
              style={{
                fontSize: 'var(--text-sm)',
                padding: 'var(--space-2) var(--space-4)',
              }}
            >
              Todos
            </button>
            
            <button
              onClick={() => setFilters({ status: 'reading' })}
              className={`btn ${filters.status === 'reading' ? 'btn-primary' : 'btn-ghost'}`}
              style={{
                fontSize: 'var(--text-sm)',
                padding: 'var(--space-2) var(--space-4)',
              }}
            >
              📖 Lendo
            </button>
            
            <button
              onClick={() => setFilters({ status: 'completed' })}
              className={`btn ${filters.status === 'completed' ? 'btn-primary' : 'btn-ghost'}`}
              style={{
                fontSize: 'var(--text-sm)',
                padding: 'var(--space-2) var(--space-4)',
              }}
            >
              ✓ Concluído
            </button>
            
            <button
              onClick={() => setFilters({ status: 'pending' })}
              className={`btn ${filters.status === 'pending' ? 'btn-primary' : 'btn-ghost'}`}
              style={{
                fontSize: 'var(--text-sm)',
                padding: 'var(--space-2) var(--space-4)',
              }}
            >
              🔖 Quero Ler
            </button>
            
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="btn btn-ghost btn-sm"
                style={{
                  marginLeft: 'auto',
                }}
              >
                ✕ Limpar busca
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Grid de livros */}
      {filteredBooks.length === 0 ? (
        <div 
          className="card"
          style={{ 
            textAlign: 'center', 
            padding: 'var(--space-16) var(--space-6)',
          }}
        >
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
            color: 'var(--color-text-primary)',
            marginBottom: 'var(--space-2)',
          }}>
            Nenhum livro encontrado
          </h3>
          <p style={{ 
            fontSize: 'var(--text-base)', 
            color: 'var(--color-text-secondary)',
          }}>
            {searchQuery || filters.status 
              ? 'Tente ajustar os filtros de busca' 
              : 'Adicione livros à sua biblioteca para começar'}
          </p>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
            gap: 'var(--space-4)',
          }}
        >
          {filteredBooks.map((book) => {
            const statusStyle = getStatusStyle(book.status);
            const progressPercent = book.totalPages > 0 
              ? (book.currentPage / book.totalPages) * 100 
              : 0;

            return (
              <article
                key={book.id}
                className="card card-hover animate-fade-in"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%',
                  position: 'relative',
                  overflow: 'visible',
                }}
              >
                {/* Capa do livro */}
                <div
                  style={{
                    width: '100%',
                    aspectRatio: '3/4',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    marginBottom: 'var(--space-3)',
                    backgroundColor: 'var(--color-surface-hover)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                  }}
                >
                  {book.coverUrl ? (
                    <>
                      <img
                        src={book.coverUrl}
                        alt={`Capa de ${book.title}`}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                      />
                      {/* Badge de status com backdrop blur sobre a imagem */}
                      <div
                        className="badge"
                        style={{
                          position: 'absolute',
                          top: 'var(--space-3)',
                          right: 'var(--space-3)',
                          backgroundColor: statusStyle.color,
                          color: 'white',
                          fontWeight: '700',
                          fontSize: 'var(--text-xs)',
                          backdropFilter: 'blur(8px)',
                          WebkitBackdropFilter: 'blur(8px)',
                          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                          border: '1px solid rgba(255, 255, 255, 0.2)',
                        }}
                      >
                        {getStatusLabel(book.status)}
                      </div>
                    </>
                  ) : (
                    <>
                      <svg
                        style={{
                          width: '48px',
                          height: '48px',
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
                      {/* Badge de status para cards sem imagem */}
                      <div
                        className="badge"
                        style={{
                          position: 'absolute',
                          top: 'var(--space-3)',
                          right: 'var(--space-3)',
                          backgroundColor: statusStyle.bg,
                          color: statusStyle.color,
                          fontWeight: '600',
                        }}
                      >
                        {getStatusLabel(book.status)}
                      </div>
                    </>
                  )}
                </div>

                {/* Info do livro */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h3
                    className="truncate"
                    style={{
                      fontSize: 'var(--text-base)',
                      fontWeight: '700',
                      color: 'var(--color-text-primary)',
                      marginBottom: 'var(--space-1)',
                    }}
                    title={book.title}
                  >
                    {book.title}
                  </h3>
                  <p
                    className="truncate"
                    style={{
                      fontSize: 'var(--text-sm)',
                      color: 'var(--color-text-secondary)',
                      marginBottom: 'var(--space-3)',
                    }}
                    title={book.author}
                  >
                    {book.author}
                  </p>

                  {/* Progresso de leitura */}
                  {book.status === 'reading' && (
                    <div style={{ marginTop: 'auto', marginBottom: 'var(--space-3)' }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: 'var(--space-2)',
                        }}
                      >
                        <span style={{ 
                          fontSize: 'var(--text-xs)', 
                          color: 'var(--color-text-secondary)',
                          fontWeight: '500',
                        }}>
                          {book.currentPage} / {book.totalPages} páginas
                        </span>
                        <span style={{ 
                          fontSize: 'var(--text-xs)', 
                          fontWeight: '700',
                          color: 'var(--color-primary)',
                        }}>
                          {Math.round(progressPercent)}%
                        </span>
                      </div>
                      <div
                        style={{
                          width: '100%',
                          height: '6px',
                          backgroundColor: 'var(--color-surface-hover)',
                          borderRadius: 'var(--radius-full)',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${progressPercent}%`,
                            height: '100%',
                            backgroundColor: 'var(--color-primary)',
                            borderRadius: 'var(--radius-full)',
                            transition: 'width var(--transition-base)',
                          }}
                          role="progressbar"
                          aria-valuenow={book.currentPage}
                          aria-valuemin={0}
                          aria-valuemax={book.totalPages}
                        />
                      </div>
                    </div>
                  )}

                  {/* Categorias */}
                  {book.categories.length > 0 && (
                    <div style={{ 
                      display: 'flex', 
                      flexWrap: 'wrap', 
                      gap: 'var(--space-2)',
                      marginBottom: 'var(--space-4)',
                    }}>
                      {book.categories.slice(0, 3).map((category) => (
                        <span
                          key={category}
                          className="badge badge-secondary"
                          style={{
                            fontSize: 'var(--text-xs)',
                          }}
                        >
                          {category}
                        </span>
                      ))}
                      {book.categories.length > 3 && (
                        <span
                          className="badge badge-secondary"
                          style={{ fontSize: 'var(--text-xs)' }}
                        >
                          +{book.categories.length - 3}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Ações */}
                  <div
                    style={{
                      display: 'flex',
                      gap: 'var(--space-2)',
                      paddingTop: 'var(--space-4)',
                      borderTop: '1px solid var(--color-border-light)',
                      marginTop: 'auto',
                    }}
                  >
                    {onEdit && (
                      <button
                        onClick={() => onEdit(book)}
                        className="btn btn-ghost btn-sm"
                        style={{ flex: 1 }}
                      >
                        <svg
                          width="16"
                          height="16"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                        Editar
                      </button>
                    )}
                    <button
                      onClick={() => {
                        if (window.confirm(`Excluir "${book.title}"?\n\nEsta ação não pode ser desfeita.`)) {
                          deleteBook(book.id);
                        }
                      }}
                      className="btn btn-ghost btn-sm"
                      style={{ 
                        color: 'var(--color-accent)',
                      }}
                    >
                      <svg
                        width="16"
                        height="16"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                      Excluir
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
