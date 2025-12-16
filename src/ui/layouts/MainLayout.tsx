import React from 'react';
import { useLayoutStore } from '../../modules/layout/store';

interface MainLayoutProps {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children, sidebar }) => {
  const { sidebarVisible, sidebarPosition, mode } = useLayoutStore();

  const isFullscreen = mode === 'fullscreen' || mode === 'focus';
  const showSidebar = sidebarVisible && !isFullscreen && sidebar;

  return (
    <div 
      style={{ 
        minHeight: '100vh',
        width: '100%',
        backgroundColor: 'var(--color-background)', 
        color: 'var(--color-text-primary)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Sidebar Left */}
        {showSidebar && sidebarPosition === 'left' && (
          <aside
            style={{
              width: 'var(--sidebar-width)',
              flexShrink: 0,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
            role="complementary"
            aria-label="Barra lateral"
          >
            {sidebar}
          </aside>
        )}

        {/* Main Content */}
        <main
          style={{
            flex: 1,
            overflow: 'auto',
            position: 'relative',
          }}
          className="scrollbar-custom"
          role="main"
        >
          <div 
            style={{
              padding: 'var(--space-8) var(--space-6)',
              maxWidth: mode === 'minimal' ? 'var(--max-reading-width)' : 'var(--max-content-width)',
              margin: '0 auto',
              width: '100%',
            }}
          >
            {children}
          </div>
        </main>

        {/* Sidebar Right */}
        {showSidebar && sidebarPosition === 'right' && (
          <aside
            style={{
              width: 'var(--sidebar-width)',
              flexShrink: 0,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
            role="complementary"
            aria-label="Barra lateral"
          >
            {sidebar}
          </aside>
        )}
      </div>
    </div>
  );
};
