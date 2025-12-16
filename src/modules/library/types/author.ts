export interface Author {
  id: string;
  name: string;
  booksCount: number;
  lastUsed: string; // ISO date
  createdAt: string;
}

export interface AuthorFilters {
  search?: string;
}
