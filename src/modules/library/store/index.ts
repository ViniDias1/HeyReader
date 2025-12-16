import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Book, BookFilters, BookStats } from '../types';

interface LibraryState {
  books: Book[];
  filters: BookFilters;
  selectedBook: Book | null;
  
  // Actions
  addBook: (book: Omit<Book, 'id' | 'dateAdded'>) => void;
  updateBook: (id: string, updates: Partial<Book>) => void;
  deleteBook: (id: string) => void;
  setFilters: (filters: Partial<BookFilters>) => void;
  selectBook: (book: Book | null) => void;
  getStats: () => BookStats;
  searchBooks: (query: string) => Book[];
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set, get) => ({
      books: [],
      filters: {},
      selectedBook: null,

      addBook: (bookData) => {
        const newBook: Book = {
          ...bookData,
          id: crypto.randomUUID(),
          dateAdded: new Date(),
          currentPage: 0,
        };
        set((state) => ({ books: [...state.books, newBook] }));
      },

      updateBook: (id, updates) => {
        set((state) => ({
          books: state.books.map((book) =>
            book.id === id ? { ...book, ...updates } : book
          ),
        }));
      },

      deleteBook: (id) => {
        set((state) => ({
          books: state.books.filter((book) => book.id !== id),
          selectedBook: state.selectedBook?.id === id ? null : state.selectedBook,
        }));
      },

      setFilters: (filters) => {
        set((state) => ({
          filters: { ...state.filters, ...filters },
        }));
      },

      selectBook: (book) => {
        set({ selectedBook: book });
      },

      getStats: () => {
        const { books } = get();
        return {
          total: books.length,
          reading: books.filter((b) => b.status === 'reading').length,
          completed: books.filter((b) => b.status === 'completed').length,
          pending: books.filter((b) => b.status === 'pending').length,
        };
      },

      searchBooks: (query) => {
        const { books } = get();
        const lowerQuery = query.toLowerCase();
        return books.filter(
          (book) =>
            book.title.toLowerCase().includes(lowerQuery) ||
            book.author.toLowerCase().includes(lowerQuery) ||
            book.categories.some((cat) => cat.toLowerCase().includes(lowerQuery))
        );
      },
    }),
    {
      name: 'library-storage',
    }
  )
);
