import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Author } from '../types/author';

interface AuthorsState {
  authors: Author[];
  
  // Actions
  getOrCreateAuthor: (name: string) => Author;
  incrementAuthorUsage: (authorId: string) => void;
  decrementAuthorUsage: (authorId: string) => void;
  searchAuthors: (query: string) => Author[];
  getRecentAuthors: (limit?: number) => Author[];
  getAllAuthors: () => Author[];
  deleteAuthor: (authorId: string) => void;
  updateAuthor: (authorId: string, newName: string) => void;
}

export const useAuthorsStore = create<AuthorsState>()(
  persist(
    (set, get) => ({
      authors: [],

      getOrCreateAuthor: (name: string) => {
        const trimmedName = name.trim();
        if (!trimmedName) {
          throw new Error('Nome do autor não pode estar vazio');
        }

        const state = get();
        const existing = state.authors.find(
          (a) => a.name.toLowerCase() === trimmedName.toLowerCase()
        );

        if (existing) {
          // Atualiza lastUsed
          set({
            authors: state.authors.map((a) =>
              a.id === existing.id
                ? { ...a, lastUsed: new Date().toISOString() }
                : a
            ),
          });
          return existing;
        }

        // Cria novo autor
        const newAuthor: Author = {
          id: crypto.randomUUID(),
          name: trimmedName,
          booksCount: 0,
          lastUsed: new Date().toISOString(),
          createdAt: new Date().toISOString(),
        };

        set({ authors: [...state.authors, newAuthor] });
        return newAuthor;
      },

      incrementAuthorUsage: (authorId: string) => {
        set({
          authors: get().authors.map((a) =>
            a.id === authorId
              ? { 
                  ...a, 
                  booksCount: a.booksCount + 1,
                  lastUsed: new Date().toISOString() 
                }
              : a
          ),
        });
      },

      decrementAuthorUsage: (authorId: string) => {
        const state = get();
        const author = state.authors.find((a) => a.id === authorId);
        
        if (!author) return;

        if (author.booksCount <= 1) {
          // Remove autor se não tiver mais livros
          set({ authors: state.authors.filter((a) => a.id !== authorId) });
        } else {
          set({
            authors: state.authors.map((a) =>
              a.id === authorId
                ? { ...a, booksCount: Math.max(0, a.booksCount - 1) }
                : a
            ),
          });
        }
      },

      searchAuthors: (query: string) => {
        const trimmedQuery = query.trim().toLowerCase();
        if (!trimmedQuery) return [];

        return get().authors
          .filter((a) => a.name.toLowerCase().includes(trimmedQuery))
          .sort((a, b) => {
            // Prioriza matches exatos no início
            const aStartsWith = a.name.toLowerCase().startsWith(trimmedQuery);
            const bStartsWith = b.name.toLowerCase().startsWith(trimmedQuery);
            
            if (aStartsWith && !bStartsWith) return -1;
            if (!aStartsWith && bStartsWith) return 1;
            
            // Depois por uso mais recente
            return new Date(b.lastUsed).getTime() - new Date(a.lastUsed).getTime();
          });
      },

      getRecentAuthors: (limit = 5) => {
        return [...get().authors]
          .sort((a, b) => new Date(b.lastUsed).getTime() - new Date(a.lastUsed).getTime())
          .slice(0, limit);
      },

      getAllAuthors: () => {
        return [...get().authors].sort((a, b) => a.name.localeCompare(b.name));
      },

      deleteAuthor: (authorId: string) => {
        set({ authors: get().authors.filter((a) => a.id !== authorId) });
      },

      updateAuthor: (authorId: string, newName: string) => {
        const trimmedName = newName.trim();
        if (!trimmedName) {
          throw new Error('Nome do autor não pode estar vazio');
        }

        set({
          authors: get().authors.map((a) =>
            a.id === authorId
              ? { ...a, name: trimmedName, lastUsed: new Date().toISOString() }
              : a
          ),
        });
      },
    }),
    {
      name: 'heyreader-authors',
    }
  )
);
