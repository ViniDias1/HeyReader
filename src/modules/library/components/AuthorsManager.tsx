import React, { useState } from 'react';
import { useAuthorsStore } from '../store/authorsStore';
import { useLibraryStore } from '../store';

export const AuthorsManager: React.FC = () => {
  const { authors, getAllAuthors, deleteAuthor } = useAuthorsStore();
  const { books } = useLibraryStore();
  const [searchQuery, setSearchQuery] = useState('');

  const allAuthors = getAllAuthors();
  
  const filteredAuthors = searchQuery
    ? allAuthors.filter((a) => 
        a.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : allAuthors;

  const handleDeleteAuthor = (authorId: string) => {
    const author = authors.find((a) => a.id === authorId);
    if (!author) return;

    const hasBooks = books.some((b) => b.author === author.name);
    
    if (hasBooks) {
      alert(
        `Não é possível excluir "${author.name}" pois existem livros cadastrados deste autor.`
      );
      return;
    }

    if (confirm(`Deseja realmente excluir o autor "${author.name}"?`)) {
      deleteAuthor(authorId);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
          Gerenciar Autores
        </h2>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
          {allAuthors.length} autor(es) cadastrado(s)
        </p>
      </div>

      {/* Busca */}
      <div>
        <input
          type="text"
          className="input"
          placeholder="Buscar autor..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Buscar autores"
        />
      </div>

      {/* Lista de Autores */}
      {filteredAuthors.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            {searchQuery
              ? 'Nenhum autor encontrado'
              : 'Nenhum autor cadastrado ainda. Adicione livros para começar!'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {filteredAuthors.map((author) => {
            const authorBooks = books.filter((b) => b.author === author.name);
            const canDelete = authorBooks.length === 0;

            return (
              <div
                key={author.id}
                className="card"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                }}
              >
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                    {author.name}
                  </h3>
                  <div
                    style={{
                      display: 'flex',
                      gap: '1.5rem',
                      fontSize: '0.875rem',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    <span>
                      📚 {author.booksCount} livro{author.booksCount !== 1 ? 's' : ''}
                    </span>
                    <span>
                      🕒 Último uso: {formatDate(author.lastUsed)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteAuthor(author.id)}
                  disabled={!canDelete}
                  className="btn"
                  style={{
                    padding: '0.5rem 1rem',
                    backgroundColor: canDelete ? '#ef4444' : '#9ca3af',
                    color: 'white',
                    opacity: canDelete ? 1 : 0.5,
                    cursor: canDelete ? 'pointer' : 'not-allowed',
                  }}
                  title={
                    canDelete
                      ? 'Excluir autor'
                      : 'Não é possível excluir autores com livros cadastrados'
                  }
                  aria-label={`Excluir autor ${author.name}`}
                >
                  Excluir
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
