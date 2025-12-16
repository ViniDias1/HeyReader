import React, { useState } from 'react';
import { useLibraryStore } from '../store';
import { useAuthorsStore } from '../store/authorsStore';
import { AuthorSelector } from './AuthorSelector';
import type { Book } from '../types';

interface BookFormProps {
  book?: Book;
  onClose: () => void;
}

export const BookForm: React.FC<BookFormProps> = ({ book, onClose }) => {
  const { addBook, updateBook } = useLibraryStore();
  const { getOrCreateAuthor, incrementAuthorUsage, decrementAuthorUsage } = useAuthorsStore();
  
  const [formData, setFormData] = useState({
    title: book?.title || '',
    author: book?.author || '',
    isbn: book?.isbn || '',
    coverUrl: book?.coverUrl || '',
    totalPages: book?.totalPages || 0,
    status: book?.status || 'pending' as Book['status'],
    categories: book?.categories.join(', ') || '',
    notes: book?.notes || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Registra ou atualiza autor
    const author = getOrCreateAuthor(formData.author);
    
    const bookData = {
      ...formData,
      categories: formData.categories.split(',').map(c => c.trim()).filter(Boolean),
      currentPage: book?.currentPage || 0,
    };

    if (book) {
      // Se mudou o autor, atualiza contadores
      if (book.author !== formData.author) {
        const oldAuthor = getOrCreateAuthor(book.author);
        decrementAuthorUsage(oldAuthor.id);
        incrementAuthorUsage(author.id);
      }
      updateBook(book.id, bookData);
    } else {
      // Novo livro
      addBook(bookData);
      incrementAuthorUsage(author.id);
    }

    onClose();
  };

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card max-w-2xl w-full max-h-[90vh] overflow-y-auto" role="dialog" aria-labelledby="book-form-title">
        <h2 id="book-form-title" className="text-2xl font-bold mb-6">
          {book ? 'Editar Livro' : 'Adicionar Novo Livro'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Título */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium mb-2">
              Título <span className="text-red-500">*</span>
            </label>
            <input
              id="title"
              type="text"
              required
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              className="input"
              placeholder="Digite o título do livro"
            />
          </div>

          {/* Autor */}
          <div>
            <label htmlFor="author" className="block text-sm font-medium mb-2">
              Autor <span className="text-red-500">*</span>
            </label>
            <AuthorSelector
              value={formData.author}
              onChange={(value) => handleChange('author', value)}
              required
              placeholder="Digite ou selecione um autor"
            />
          </div>

          {/* ISBN */}
          <div>
            <label htmlFor="isbn" className="block text-sm font-medium mb-2">
              ISBN
            </label>
            <input
              id="isbn"
              type="text"
              value={formData.isbn}
              onChange={(e) => handleChange('isbn', e.target.value)}
              className="input"
              placeholder="978-3-16-148410-0"
            />
          </div>

          {/* URL da Capa */}
          <div>
            <label htmlFor="coverUrl" className="block text-sm font-medium mb-2">
              URL da Capa
            </label>
            <input
              id="coverUrl"
              type="url"
              value={formData.coverUrl}
              onChange={(e) => handleChange('coverUrl', e.target.value)}
              className="input"
              placeholder="https://exemplo.com/capa.jpg"
            />
          </div>

          {/* Total de Páginas */}
          <div>
            <label htmlFor="totalPages" className="block text-sm font-medium mb-2">
              Total de Páginas <span className="text-red-500">*</span>
            </label>
            <input
              id="totalPages"
              type="number"
              required
              min="1"
              value={formData.totalPages}
              onChange={(e) => handleChange('totalPages', parseInt(e.target.value))}
              className="input"
              placeholder="300"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium mb-3">
              Status
            </label>
            <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => handleChange('status', 'pending')}
                className={`btn ${formData.status === 'pending' ? 'btn-primary' : 'btn-ghost'}`}
                style={{
                  fontSize: 'var(--text-sm)',
                  padding: 'var(--space-2) var(--space-4)',
                }}
              >
                🔖 Quero Ler
              </button>
              
              <button
                type="button"
                onClick={() => handleChange('status', 'reading')}
                className={`btn ${formData.status === 'reading' ? 'btn-primary' : 'btn-ghost'}`}
                style={{
                  fontSize: 'var(--text-sm)',
                  padding: 'var(--space-2) var(--space-4)',
                }}
              >
                📖 Lendo
              </button>
              
              <button
                type="button"
                onClick={() => handleChange('status', 'completed')}
                className={`btn ${formData.status === 'completed' ? 'btn-primary' : 'btn-ghost'}`}
                style={{
                  fontSize: 'var(--text-sm)',
                  padding: 'var(--space-2) var(--space-4)',
                }}
              >
                ✓ Concluído
              </button>
            </div>
          </div>

          {/* Categorias */}
          <div>
            <label htmlFor="categories" className="block text-sm font-medium mb-2">
              Categorias
            </label>
            <input
              id="categories"
              type="text"
              value={formData.categories}
              onChange={(e) => handleChange('categories', e.target.value)}
              className="input"
              placeholder="Ficção, Romance, Clássico (separados por vírgula)"
            />
            <p className="text-xs text-text-secondary mt-1">
              Separe múltiplas categorias com vírgulas
            </p>
          </div>

          {/* Notas */}
          <div>
            <label htmlFor="notes" className="block text-sm font-medium mb-2">
              Notas
            </label>
            <textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              className="input min-h-[100px]"
              placeholder="Adicione suas notas sobre o livro..."
            />
          </div>

          {/* Botões */}
          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              className="btn btn-primary flex-1"
            >
              {book ? 'Salvar Alterações' : 'Adicionar Livro'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
