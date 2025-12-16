import React from 'react';
import { useLibraryStore } from '../../modules/library/store';
import type { View } from '../../App';

interface SidebarProps {
  activeView: View;
  onViewChange: (view: View) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeView, onViewChange }) => {
  const libraryStats = useLibraryStore((state) => state.getStats());

  const navItems = [
    {
      id: 'library' as View,
      label: 'Biblioteca',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
      count: libraryStats.total,
    },
    {
      id: 'reading' as View,
      label: 'Leituras',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      count: libraryStats.reading,
    },
    {
      id: 'pomodoro' as View,
      label: 'Pomodoro',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      id: 'settings' as View,
      label: 'Configurações',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
  ];

  return (
    <div 
      className="h-full flex flex-col scrollbar-custom"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderRight: '1px solid var(--color-border)',
      }}
    >
      {/* Brand — Limpo e elegante */}
      <div 
        style={{ 
          padding: 'var(--space-8) var(--space-6)',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <h1 
          style={{
            fontSize: 'var(--text-2xl)',
            fontWeight: '800',
            color: 'var(--color-primary)',
            margin: 0,
            letterSpacing: '-0.02em',
          }}
        >
          HeyReader
        </h1>
        <p 
          style={{
            fontSize: 'var(--text-sm)',
            color: 'var(--color-text-tertiary)',
            margin: 'var(--space-1) 0 0 0',
            fontWeight: '500',
          }}
        >
          Sua jornada de leitura
        </p>
      </div>

      {/* Navigation — Minimalista e clara */}
      <nav 
        className="flex-1 scrollbar-custom"
        style={{ 
          padding: 'var(--space-4) var(--space-3)',
          overflowY: 'auto',
        }}
        aria-label="Navegação principal"
      >
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            
            return (
              <li key={item.id} style={{ marginBottom: 'var(--space-1)' }}>
                <button
                  onClick={() => onViewChange(item.id)}
                  className="hover-lift"
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-3)',
                    padding: 'var(--space-3) var(--space-4)',
                    borderRadius: 'var(--radius-lg)',
                    border: 'none',
                    backgroundColor: isActive ? 'var(--color-primary)' : 'transparent',
                    color: isActive ? 'white' : 'var(--color-text-secondary)',
                    fontSize: 'var(--text-sm)',
                    fontWeight: isActive ? '600' : '500',
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                    textAlign: 'left',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)';
                      e.currentTarget.style.color = 'var(--color-text-primary)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.color = 'var(--color-text-secondary)';
                    }
                  }}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span style={{ display: 'flex', flexShrink: 0 }}>
                    {item.icon}
                  </span>
                  <span style={{ flex: 1 }}>{item.label}</span>
                  {item.count !== undefined && item.count > 0 && (
                    <span
                      className="badge"
                      style={{
                        backgroundColor: isActive 
                          ? 'rgba(255, 255, 255, 0.2)' 
                          : 'var(--color-surface-hover)',
                        color: isActive 
                          ? 'white' 
                          : 'var(--color-text-secondary)',
                        padding: 'var(--space-1) var(--space-2)',
                        borderRadius: 'var(--radius-full)',
                        fontSize: 'var(--text-xs)',
                        fontWeight: '600',
                        minWidth: '20px',
                        textAlign: 'center',
                      }}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer Stats — Discreto */}
      <div
        style={{
          padding: 'var(--space-6)',
          borderTop: '1px solid var(--color-border)',
        }}
      >
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column',
          gap: 'var(--space-3)',
        }}>
          <div>
            <div style={{ 
              fontSize: 'var(--text-xs)',
              color: 'var(--color-text-tertiary)',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              marginBottom: 'var(--space-2)',
            }}>
              Estatísticas
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                  Concluídos
                </span>
                <span style={{ 
                  fontSize: 'var(--text-sm)', 
                  fontWeight: '700',
                  color: 'var(--color-success)',
                }}>
                  {libraryStats.completed}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
