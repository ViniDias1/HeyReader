import { useState, useEffect } from 'react';
import { BookList } from './modules/library/components/BookList';
import { BookForm } from './modules/library/components/BookForm';
import { AuthorsManager } from './modules/library/components/AuthorsManager';
import { ReadingSession } from './modules/reading/components/ReadingSession';
import { PomodoroTimer } from './modules/pomodoro/components/PomodoroTimer';
import { PomodoroSettings } from './modules/pomodoro/components/PomodoroSettings';
import { ThemeSelector } from './modules/themes/components/ThemeSelector';
import { useThemeStore } from './modules/themes/store';
import './styles/globals.css';

export type View = 'library' | 'authors' | 'reading' | 'pomodoro' | 'settings';

function App() {
  const [currentView, setCurrentView] = useState<View>('library');
  const [showBookForm, setShowBookForm] = useState(false);
  const [editingBook, setEditingBook] = useState<any>(null);
  const { currentTheme, applyTheme } = useThemeStore();

  useEffect(() => {
    try {
      applyTheme(currentTheme);
      if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
      }
    } catch (error) {
      console.error('Erro ao aplicar tema:', error);
    }
  }, [applyTheme, currentTheme]);

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: 'var(--color-background)',
      color: 'var(--color-text-primary)',
      padding: '2rem'
    }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '2rem' }}>HeyReader</h1>
      
      <nav style={{ marginBottom: '2rem' }}>
        <button 
          onClick={() => setCurrentView('library')}
          style={{
            marginRight: '1rem',
            padding: '0.5rem 1rem',
            backgroundColor: currentView === 'library' ? '#3b82f6' : '#e5e7eb',
            color: currentView === 'library' ? 'white' : 'black',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Biblioteca
        </button>
        <button 
          onClick={() => setCurrentView('reading')}
          style={{
            marginRight: '1rem',
            padding: '0.5rem 1rem',
            backgroundColor: currentView === 'reading' ? '#3b82f6' : '#e5e7eb',
            color: currentView === 'reading' ? 'white' : 'black',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Leitura
        </button>
        <button 
          onClick={() => setCurrentView('authors')}
          style={{
            marginRight: '1rem',
            padding: '0.5rem 1rem',
            backgroundColor: currentView === 'authors' ? '#3b82f6' : '#e5e7eb',
            color: currentView === 'authors' ? 'white' : 'black',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Autores
        </button>
        <button 
          onClick={() => setCurrentView('pomodoro')}
          style={{
            marginRight: '1rem',
            padding: '0.5rem 1rem',
            backgroundColor: currentView === 'pomodoro' ? '#3b82f6' : '#e5e7eb',
            color: currentView === 'pomodoro' ? 'white' : 'black',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Pomodoro
        </button>
        <button 
          onClick={() => setCurrentView('settings')}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: currentView === 'settings' ? '#3b82f6' : '#e5e7eb',
            color: currentView === 'settings' ? 'white' : 'black',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Configurações
        </button>
      </nav>

      <main>
        {currentView === 'library' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Minha Biblioteca</h2>
                <p style={{ color: 'var(--color-text-secondary)' }}>Gerencie seus livros e acompanhe suas leituras</p>
              </div>
              <button
                onClick={() => setShowBookForm(true)}
                className="btn btn-primary"
                aria-label="Adicionar novo livro"
              >
                + Adicionar Livro
              </button>
            </div>
            <BookList onEdit={(book) => { setEditingBook(book); setShowBookForm(true); }} />
            {showBookForm && (
              <BookForm 
                book={editingBook} 
                onClose={() => { 
                  setShowBookForm(false); 
                  setEditingBook(null); 
                }} 
              />
            )}
          </div>
        )}

        {currentView === 'authors' && <AuthorsManager />}

        {currentView === 'reading' && <ReadingSession />}
        
        {currentView === 'pomodoro' && (
          <div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Timer Pomodoro</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <PomodoroTimer />
              <PomodoroSettings />
            </div>
          </div>
        )}
        
        {currentView === 'settings' && (
          <div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Configurações</h2>
            <ThemeSelector />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
