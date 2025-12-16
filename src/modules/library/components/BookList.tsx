import React, { useState } from 'react';
import { useLibraryStore } from '../store';
import type { Book } from '../types';

interface BookListProps {
  onEdit?: (book: Book) => void;
}

export const BookList: React.FC<BookListProps> = ({ onEdit }) => {
  const { books, filters, setFilters, selectBook, deleteBook } = useLibraryStore();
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

  const getStatusColor = (status: Book['status']) => {
    switch (status) {
      case 'reading': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'completed': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'pending': return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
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
    <div className="space-y-6" role="region" aria-label="Lista de livros">
      {/* Barra de Pesquisa e Filtros */}
      <div className="card">
        <div className="space-y-4">
          <div>
            <label htmlFor="search" className="sr-only">Buscar livros</label>
            <input
              id="search"
              type="text"
              placeholder="Buscar por título ou autor..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input"
              aria-label="Campo de busca de livros"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <select
              value={filters.status || ''}
              onChange={(e) => setFilters({ status: e.target.value as Book['status'] || undefined })}
              className="input w-auto"
              aria-label="Filtrar por status"
            >
              <option value="">Todos os status</option>
              <option value="reading">Lendo</option>
              <option value="pending">Pendente</option>
              <option value="completed">Concluído</option>
            </select>
          </div>
        </div>
      </div>

      {/* Lista de Livros */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredBooks.length === 0 ? (
          <div className="col-span-full text-center py-12 text-text-secondary">
            <p className="text-lg">Nenhum livro encontrado</p>
            <p className="text-sm mt-2">Adicione livros à sua biblioteca para começar</p>
          </div>
        ) : (
          filteredBooks.map((book) => (
            <article
              key={book.id}
              className="card hover:shadow-lg transition-all"
              role="article"
              aria-label={`Livro: ${book.title} por ${book.author}`}
            >
              <div className="flex gap-4">
                {/* Capa do Livro */}
                <div className="flex-shrink-0">
                  {book.coverUrl ? (
                    <img
                      src={book.coverUrl}
                      alt={`Capa de ${book.title}`}
                      className="w-24 h-32 object-cover rounded"
                    />
                  ) : (
                    <div className="w-24 h-32 bg-surface rounded flex items-center justify-center">
                      <svg
                        className="w-12 h-12 text-text-secondary"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                        />
                      </svg>
                    </div>
                  )}
                </div>

                {/* Informações do Livro */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg truncate mb-1">{book.title}</h3>
                  <p className="text-text-secondary text-sm truncate mb-2">{book.author}</p>
                  
                  <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${getStatusColor(book.status)}`}>
                    {getStatusLabel(book.status)}
                  </span>

                  {/* Progresso */}
                  {book.status === 'reading' && (
                    <div className="mt-3">
                      <div className="flex justify-between text-xs text-text-secondary mb-1">
                        <span>{book.currentPage} de {book.totalPages} páginas</span>
                        <span>{Math.round((book.currentPage / book.totalPages) * 100)}%</span>
                      </div>
                      <div className="w-full bg-surface rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all"
                          style={{ width: `${(book.currentPage / book.totalPages) * 100}%` }}
                          role="progressbar"
                          aria-valuenow={book.currentPage}
                          aria-valuemin={0}
                          aria-valuemax={book.totalPages}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Botões de Ação */}
              <div className="mt-4 pt-4 border-t border-surface flex justify-end gap-2">
                {onEdit && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(book);
                    }}
                    style={{ 
                      padding: '0.5rem',
                      backgroundColor: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      lineHeight: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    title="Editar livro"
                    aria-label="Editar livro"
                  >
                    <img 
                      src="https://img.icons8.com/?size=100&id=HIm1yQqzPuwk&format=png&color=FFFFFF" 
                      alt="Editar"
                      style={{ 
                        width: '20px', 
                        height: '20px',
                        opacity: 0.6
                      }}
                    />
                  </button>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm(`Tem certeza que deseja excluir o livro "${book.title}"?\n\nEsta ação não pode ser desfeita.`)) {
                      deleteBook(book.id);
                    }
                  }}
                  style={{ 
                    padding: '0.5rem',
                    backgroundColor: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    lineHeight: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  title="Excluir livro"
                  aria-label="Excluir livro"
                >
                  <img 
                    src="https://img.icons8.com/?size=100&id=99933&format=png&color=FA5252" 
                    alt="Excluir"
                    style={{ 
                      width: '20px', 
                      height: '20px',
                      opacity: 0.8
                    }}
                  />
                </button>
              </div>

              {/* Categorias */}
              {book.categories.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {book.categories.map((category) => (
                    <span
                      key={category}
                      className="text-xs px-2 py-1 bg-surface rounded"
                    >
                      {category}
                    </span>
                  ))}
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
};
