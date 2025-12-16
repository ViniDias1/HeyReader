export interface Book {
  id: string;
  title: string;
  author: string;
  isbn?: string;
  coverUrl?: string;
  totalPages: number;
  currentPage: number;
  status: 'reading' | 'pending' | 'completed';
  categories: string[];
  dateAdded: Date;
  dateStarted?: Date;
  dateCompleted?: Date;
  rating?: number;
  notes?: string;
}

export interface BookFilters {
  status?: Book['status'];
  category?: string;
  author?: string;
  searchQuery?: string;
}

export interface BookStats {
  total: number;
  reading: number;
  completed: number;
  pending: number;
}
