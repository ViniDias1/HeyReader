import React, { useState, useEffect, useRef } from 'react';
import { useAuthorsStore } from '../store/authorsStore';
import type { Author } from '../types/author';

interface AuthorSelectorProps {
  value: string;
  onChange: (authorName: string) => void;
  placeholder?: string;
  required?: boolean;
}

export const AuthorSelector: React.FC<AuthorSelectorProps> = ({
  value,
  onChange,
  placeholder = 'Digite o nome do autor...',
  required = false,
}) => {
  const [inputValue, setInputValue] = useState(value);
  const [isOpen, setIsOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<Author[]>([]);
  const { searchAuthors, getRecentAuthors } = useAuthorsStore();
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    // Fecha dropdown ao clicar fora
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    onChange(newValue);

    if (newValue.trim()) {
      const results = searchAuthors(newValue);
      setSuggestions(results);
    } else {
      // Mostra autores recentes quando vazio
      setSuggestions(getRecentAuthors());
    }
    setIsOpen(true);
  };

  const handleFocus = () => {
    if (!inputValue.trim()) {
      setSuggestions(getRecentAuthors());
    } else {
      setSuggestions(searchAuthors(inputValue));
    }
    setIsOpen(true);
  };

  const handleSelectAuthor = (author: Author) => {
    setInputValue(author.name);
    onChange(author.name);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div ref={wrapperRef} style={{ position: 'relative', width: '100%' }}>
      <input
        type="text"
        className="input"
        value={inputValue}
        onChange={handleInputChange}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        required={required}
        autoComplete="off"
        aria-label="Nome do autor"
        aria-autocomplete="list"
        aria-controls="author-suggestions"
        aria-expanded={isOpen}
      />

      {isOpen && suggestions.length > 0 && (
        <div
          id="author-suggestions"
          role="listbox"
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            marginTop: '0.25rem',
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-text-secondary)',
            borderRadius: 'var(--border-radius)',
            boxShadow: 'var(--shadow-lg)',
            maxHeight: '250px',
            overflowY: 'auto',
            zIndex: 50,
          }}
        >
          {inputValue.trim() && suggestions.length > 0 && (
            <div
              style={{
                padding: '0.5rem 1rem',
                fontSize: '0.75rem',
                color: 'var(--color-text-secondary)',
                borderBottom: '1px solid var(--color-text-secondary)',
              }}
            >
              {suggestions.length === getRecentAuthors().length && !searchAuthors(inputValue).length
                ? 'Autores recentes'
                : `${suggestions.length} autor(es) encontrado(s)`}
            </div>
          )}

          {!inputValue.trim() && (
            <div
              style={{
                padding: '0.5rem 1rem',
                fontSize: '0.75rem',
                color: 'var(--color-text-secondary)',
                borderBottom: '1px solid var(--color-text-secondary)',
              }}
            >
              Autores usados recentemente
            </div>
          )}

          {suggestions.map((author) => (
            <button
              key={author.id}
              type="button"
              role="option"
              onClick={() => handleSelectAuthor(author)}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                textAlign: 'left',
                border: 'none',
                backgroundColor: 'transparent',
                cursor: 'pointer',
                transition: 'background-color 0.15s',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--color-background)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <span style={{ color: 'var(--color-text-primary)' }}>
                {author.name}
              </span>
              <span
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--color-text-secondary)',
                }}
              >
                {author.booksCount} livro{author.booksCount !== 1 ? 's' : ''}
              </span>
            </button>
          ))}
        </div>
      )}

      {isOpen && suggestions.length === 0 && inputValue.trim() && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            marginTop: '0.25rem',
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-text-secondary)',
            borderRadius: 'var(--border-radius)',
            boxShadow: 'var(--shadow-lg)',
            padding: '1rem',
            zIndex: 50,
            textAlign: 'center',
          }}
        >
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '0.5rem' }}>
            Nenhum autor encontrado
          </p>
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
            Pressione Enter para cadastrar "<strong>{inputValue}</strong>"
          </p>
        </div>
      )}
    </div>
  );
};
