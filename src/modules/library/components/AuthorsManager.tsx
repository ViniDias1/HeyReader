import React, { useState } from 'react';
import { useAuthorsStore } from '../store/authorsStore';
import { useLibraryStore } from '../store';
import type { Author } from '../types/author';

export const AuthorsManager: React.FC = () => {
  const { authors, getAllAuthors, deleteAuthor, updateAuthor } = useAuthorsStore();
  const { books } = useLibraryStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAuthor, setSelectedAuthor] = useState<Author | null>(null);
  const [editingAuthor, setEditingAuthor] = useState<Author | null>(null);
  const [editName, setEditName] = useState('');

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

  const handleEditAuthor = (author: Author) => {
    setEditingAuthor(author);
    setEditName(author.name);
  };

  const handleSaveEdit = () => {
    if (!editingAuthor || !editName.trim()) return;

    const trimmedName = editName.trim();
    
    // Check if new name already exists (different author)
    const existingAuthor = allAuthors.find(
      (a) => a.name.toLowerCase() === trimmedName.toLowerCase() && a.id !== editingAuthor.id
    );
    
    if (existingAuthor) {
      alert('Já existe um autor com este nome.');
      return;
    }

    // Update author name
    updateAuthor(editingAuthor.id, trimmedName);
    
    // Update all books with this author
    const authorBooks = books.filter((b) => b.author === editingAuthor.name);
    authorBooks.forEach((book) => {
      useLibraryStore.getState().updateBook(book.id, { ...book, author: trimmedName });
    });

    setEditingAuthor(null);
    setEditName('');
  };

  const handleCancelEdit = () => {
    setEditingAuthor(null);
    setEditName('');
  };

  const toggleAuthorExpanded = (authorId: string) => {
    setSelectedAuthor(selectedAuthor?.id === authorId ? null : allAuthors.find((a) => a.id === authorId) || null);
  };

  return (
    <div className="space-y-6">
      {/* Header e Busca */}
      <div className="card" style={{ padding: '1.5rem' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
            Gerenciar Autores
          </h2>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            {allAuthors.length} autor(es) cadastrado(s)
            {searchQuery && ` • ${filteredAuthors.length} resultado(s) encontrado(s)`}
          </p>
        </div>

        {/* Busca */}
        <div style={{ position: 'relative' }}>
          <input
            type="text"
            className="input"
            placeholder="Buscar autor pelo nome..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Buscar autores"
            style={{
              width: '100%',
              paddingRight: searchQuery ? '2.5rem' : '0.75rem',
            }}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="search-clear-button"
              style={{
                position: 'absolute',
                right: '0.5rem',
                top: '50%',
                transform: 'translateY(-50%)',
                backgroundColor: 'transparent',
                border: 'none',
                cursor: 'pointer',
                padding: '0.25rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '0.25rem',
                transition: 'background-color 150ms ease-in-out',
              }}
              title="Limpar busca"
              aria-label="Limpar campo de busca"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                <path
                  d="M12 4L4 12M4 4L12 12"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          )}
        </div>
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
            const isExpanded = selectedAuthor?.id === author.id;
            const isEditing = editingAuthor?.id === author.id;

            return (
              <div
                key={author.id}
                className="card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                }}
              >
                {/* Author Header */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '1rem',
                  }}
                >
                  <div 
                    style={{ 
                      flex: 1, 
                      cursor: authorBooks.length > 0 ? 'pointer' : 'default' 
                    }}
                    onClick={() => authorBooks.length > 0 && toggleAuthorExpanded(author.id)}
                  >
                    {isEditing ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <input
                          type="text"
                          className="input"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          autoFocus
                          style={{
                            fontSize: '1.125rem',
                            fontWeight: '600',
                            padding: '0.25rem 0.5rem',
                          }}
                        />
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                        <img 
                          src="https://img.icons8.com/?size=100&id=mj4zUKpD4IjJ&format=png&color=FFFFFF" 
                          alt="Autor"
                          style={{ 
                            width: '24px', 
                            height: '24px',
                            opacity: 0.7
                          }}
                        />
                        <h3 style={{ fontSize: '1.125rem', fontWeight: '600' }}>
                          {author.name}
                        </h3>
                      </div>
                    )}
                    <div
                      style={{
                        display: 'flex',
                        gap: '1.5rem',
                        fontSize: '0.875rem',
                        color: 'var(--color-text-secondary)',
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <img 
                          src="https://img.icons8.com/?size=100&id=48365&format=png&color=FFFFFF" 
                          alt="Livros"
                          style={{ 
                            width: '16px', 
                            height: '16px',
                            opacity: 0.6
                          }}
                        />
                        {author.booksCount} livro{author.booksCount !== 1 ? 's' : ''}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <img 
                          src="https://img.icons8.com/?size=100&id=6902&format=png&color=FFFFFF" 
                          alt="Último uso"
                          style={{ 
                            width: '16px', 
                            height: '16px',
                            opacity: 0.6
                          }}
                        />
                        Último uso: {formatDate(author.lastUsed)}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    {isEditing ? (
                      <>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSaveEdit();
                          }}
                          style={{
                            padding: '0.5rem',
                            backgroundColor: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                          title="Salvar"
                        >
                          <img 
                            src="https://img.icons8.com/?size=100&id=82769&format=png&color=22C55E" 
                            alt="Salvar"
                            style={{ 
                              width: '20px', 
                              height: '20px',
                              opacity: 0.8
                            }}
                          />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCancelEdit();
                          }}
                          style={{
                            padding: '0.5rem',
                            backgroundColor: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                          title="Cancelar"
                        >
                          <img 
                            src="https://img.icons8.com/?size=100&id=83149&format=png&color=EF4444" 
                            alt="Cancelar"
                            style={{ 
                              width: '20px', 
                              height: '20px',
                              opacity: 0.8
                            }}
                          />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditAuthor(author);
                          }}
                          style={{
                            padding: '0.5rem',
                            backgroundColor: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                          title="Editar autor"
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
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteAuthor(author.id);
                          }}
                          disabled={!canDelete}
                          style={{
                            padding: '0.5rem',
                            backgroundColor: 'transparent',
                            border: 'none',
                            cursor: canDelete ? 'pointer' : 'not-allowed',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            opacity: canDelete ? 1 : 0.3,
                          }}
                          title={
                            canDelete
                              ? 'Excluir autor'
                              : 'Não é possível excluir autores com livros cadastrados'
                          }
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
                      </>
                    )}
                  </div>
                </div>

                {/* Expanded Books List */}
                {isExpanded && authorBooks.length > 0 && (
                  <div
                    style={{
                      borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                      paddingTop: '1rem',
                      marginTop: '0.5rem',
                    }}
                  >
                    <h4 style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.75rem', color: 'var(--color-text-secondary)' }}>
                      Livros deste autor:
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {authorBooks.map((book) => (
                        <div
                          key={book.id}
                          style={{
                            padding: '0.75rem',
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            borderRadius: '0.5rem',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: '500', marginBottom: '0.25rem' }}>{book.title}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                              Status: {book.status === 'reading' ? 'Lendo' : book.status === 'completed' ? 'Concluído' : 'Não iniciado'}
                              {book.status === 'reading' && book.currentPage && book.totalPages && 
                                ` • ${book.currentPage}/${book.totalPages} páginas (${Math.round((book.currentPage / book.totalPages) * 100)}%)`
                              }
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
